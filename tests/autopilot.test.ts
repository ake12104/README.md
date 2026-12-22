import { describe, expect, it } from 'vitest';
import { evaluateAutopilot, isAutopilotDue, lastUndoableAdjustment, resetAutopilot, runAutopilot, undoLastAdjustment } from '../src/core/autopilot';
import { addDays } from '../src/core/dates';
import { adjustKcalOn, computeDayTargets } from '../src/core/targets';
import type { AutopilotAdjustment } from '../src/types';
import { autopilot, ctx, goals, linearWeights, NOW, plan, profile, TODAY, weighIn } from './helpers';

const base = (over = {}) => ({ profile: profile(), goals: goals('diet'), plan: plan(), autopilot: autopilot(), weighIns: linearWeights(80.4, -0.2), today: TODAY, ...over });

describe('Gewichts-Autopilot', () => {
  it('zu langsame Abnahme → Kalorien runter (gedämpft, auf 10 gerundet)', () => {
    const ev = evaluateAutopilot(base());
    expect(ev.status).toBe('ok');
    if (ev.status !== 'ok') return;
    expect(ev.type).toBe('adjust');
    expect(ev.actualKgPerWeek).toBeCloseTo(-0.2, 5);
    expect(ev.targetKgPerWeek).toBeCloseTo(-0.48, 1);
    expect(ev.deltaKcal).toBe(-150);
  });

  it('im Zielkorridor → hold', () => {
    const ev = evaluateAutopilot(base({ weighIns: linearWeights(80.9, -0.45) }));
    expect(ev.status === 'ok' && ev.type).toBe('hold');
  });

  it('Bulk zu schnell → maximal −200 kcal', () => {
    const ev = evaluateAutopilot(base({ goals: goals('bulk'), weighIns: linearWeights(79, 0.9) }));
    expect(ev.status === 'ok' && ev.deltaKcal).toBe(-200);
  });

  it('zu schnelle Abnahme → Kalorien rauf', () => {
    const ev = evaluateAutopilot(base({ weighIns: linearWeights(81.5, -1.0) }));
    expect(ev.status === 'ok' && ev.deltaKcal).toBeGreaterThan(0);
  });

  it('zu wenige Wiegungen → insufficient, nichts passiert', () => {
    const input = base({ weighIns: [weighIn(addDays(TODAY, -3), 80), weighIn(TODAY, 79.8)] });
    expect(evaluateAutopilot(input).status).toBe('insufficient');
    const run = runAutopilot(input, NOW);
    expect(run.applied).toBeNull();
    expect(run.state.lastCheckDate).toBeNull();
  });

  it('erste Phasenwoche wird abgewartet', () => {
    const ev = evaluateAutopilot(base({ goals: goals('diet', -3) }));
    expect(ev.status).toBe('insufficient');
  });

  it('läuft nur einmal pro Woche', () => {
    expect(isAutopilotDue(autopilot({ lastCheckDate: addDays(TODAY, -6) }), TODAY)).toBe(false);
    expect(isAutopilotDue(autopilot({ lastCheckDate: addDays(TODAY, -7) }), TODAY)).toBe(true);
    const notDue = runAutopilot(base({ autopilot: autopilot({ lastCheckDate: addDays(TODAY, -2) }) }), NOW);
    expect(notDue.applied).toBeNull();
  });

  it('anwenden, rückgängig machen, zurücksetzen', () => {
    const run = runAutopilot(base(), NOW);
    expect(run.applied?.deltaKcal).toBe(-150);
    expect(run.state.adjustKcal).toBe(-150);
    expect(run.state.lastCheckDate).toBe(TODAY);
    expect(lastUndoableAdjustment(run.state)?.id).toBe(run.applied?.id);

    const undone = undoLastAdjustment(run.state, NOW + 1);
    expect(undone.adjustKcal).toBe(0);
    expect(undone.history[0].undone).toBe(true);
    expect(lastUndoableAdjustment(undone)).toBeNull();
    expect(undone.lastCheckDate).toBe(TODAY);

    const reset = resetAutopilot({ ...run.state, adjustKcal: -300 }, TODAY, NOW + 2);
    expect(reset.adjustKcal).toBe(0);
    expect(reset.history.at(-1)?.type).toBe('reset');
  });

  it('Sicherheitsgrenze begrenzt Senkungen', () => {
    // Kleine Frau, Ziel liegt schon nahe der Untergrenze
    const p = profile({ sex: 'female', weightKg: 55, heightCm: 160, birthDate: '1980-01-01', activityLevel: 'sedentary' });
    const ev = evaluateAutopilot(base({ profile: p, weighIns: linearWeights(55.2, 0) }));
    expect(ev.status).toBe('ok');
    if (ev.status === 'ok') {
      expect(ev.floorLimited).toBe(true);
      expect(ev.deltaKcal).toBeGreaterThanOrEqual(-200);
    }
  });

  it('deaktiviert → disabled', () => {
    expect(evaluateAutopilot(base({ autopilot: autopilot({ enabled: false }) })).status).toBe('disabled');
  });

  describe('Korrektur, die an einem Tag galt', () => {
    const adj = (date: string, before: number, after: number, undone = false): AutopilotAdjustment => ({
      id: date, date, type: 'adjust', actualKgPerWeek: -0.2, targetKgPerWeek: -0.48, deltaKcal: after - before,
      adjustBefore: before, adjustAfter: after, dataPoints: 6, message: '', undone,
    });
    const d1 = addDays(TODAY, -14);
    const d2 = addDays(TODAY, -7);
    const state = autopilot({ adjustKcal: -250, lastCheckDate: d2, history: [adj(d1, 0, -150), adj(d2, -150, -250)] });

    it('vergangene Tage nutzen den damaligen Stand, ab dem Prüfdatum den neuen', () => {
      expect(adjustKcalOn(state, addDays(d1, -1))).toBe(0);
      expect(adjustKcalOn(state, d1)).toBe(-150);
      expect(adjustKcalOn(state, addDays(d2, -1))).toBe(-150);
      expect(adjustKcalOn(state, d2)).toBe(-250);
      expect(adjustKcalOn(state, TODAY)).toBe(-250);
      expect(adjustKcalOn(null, TODAY)).toBe(0);
    });

    it('rückgängig gemachte Anpassungen gelten als nie angewendet', () => {
      const undone = autopilot({ adjustKcal: -150, lastCheckDate: d2, history: [adj(d1, 0, -150), adj(d2, -150, -250, true)] });
      expect(adjustKcalOn(undone, d2)).toBe(-150);
      expect(adjustKcalOn(undone, addDays(d1, -1))).toBe(0);
    });

    it('Tagesziele vergangener Tage werden gegen das damalige Ziel gerechnet', () => {
      const c = ctx({ autopilot: state });
      const before = computeDayTargets(c, addDays(d1, -1), 'rest');
      const now = computeDayTargets(c, TODAY, 'rest');
      expect(before.autopilotKcal).toBe(0);
      expect(now.autopilotKcal).toBe(-250);
      expect(before.kcal - now.kcal).toBeGreaterThanOrEqual(240);
    });
  });
});
