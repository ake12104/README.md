import { describe, expect, it } from 'vitest';
import { weeklyReview } from '../src/core/review';
import { buildExport, dedupeWeighIns, mergeAppData, mergeById, EMPTY_DATA } from '../src/core/sync';
import { parseExportText } from '../src/core/import-schema';
import { createDemoData } from '../src/core/demo';
import { addDays } from '../src/core/dates';
import { computeDayTargets } from '../src/core/targets';
import { ctx, foodEntry, NOW, TODAY, weighIn } from './helpers';

describe('Wochen-Auswertung', () => {
  it('Durchschnitt, Trefferquote, erfasste Tage', () => {
    const base = ctx();
    const entries = [];
    for (let i = 0; i < 7; i++) {
      const date = addDays(TODAY, -i);
      if (i === 6) continue; // ein Tag nicht erfasst
      const t = computeDayTargets(base, date);
      const kcal = i < 3 ? t.kcal : t.kcal * 1.3; // 3 Treffer, 3 daneben
      entries.push(foodEntry(date, kcal, t.protein));
    }
    const r = weeklyReview({ ...base, entries }, TODAY);
    expect(r.trackedDays).toBe(6);
    expect(r.kcalHitRate).toBeCloseTo(0.5, 5);
    expect(r.proteinHitRate).toBe(1);
    expect(r.hitRate).toBeCloseTo(0.5, 5);
    expect(r.feedback.length).toBeGreaterThan(0);
    expect(r.feedback.join(' ')).toContain('3 von 6');
  });

  it('leere Woche', () => {
    const r = weeklyReview(ctx(), TODAY);
    expect(r.trackedDays).toBe(0);
    expect(r.feedback[0]).toContain('nichts erfasst');
  });
});

describe('Export / Import / Merge', () => {
  it('Last-Write-Wins pro id inkl. Tombstones', () => {
    const local = [{ id: 'a', createdAt: 1, updatedAt: 5, v: 1 }, { id: 'b', createdAt: 1, updatedAt: 5, v: 1 }];
    const incoming = [{ id: 'a', createdAt: 1, updatedAt: 9, v: 2, deleted: true }, { id: 'b', createdAt: 1, updatedAt: 3, v: 0 }, { id: 'c', createdAt: 1, updatedAt: 1, v: 3 }];
    const { merged, stats } = mergeById(local, incoming);
    expect(stats).toEqual({ added: 1, updated: 1, unchanged: 1 });
    expect(merged.find((r) => r.id === 'a')).toMatchObject({ v: 2, deleted: true });
    expect(merged.find((r) => r.id === 'b')?.v).toBe(1);
  });

  it('eine Wiegung pro Tag nach dem Zusammenführen', () => {
    const list = dedupeWeighIns([weighIn(TODAY, 80, 1), weighIn(TODAY, 79.5, 2)], NOW);
    expect(list.filter((w) => !w.deleted)).toHaveLength(1);
    expect(list.find((w) => !w.deleted)?.weightKg).toBe(79.5);
  });

  it('Demo-Daten: Export ist gültig, Re-Import ist idempotent', () => {
    const demo = createDemoData(TODAY, NOW);
    // Geschichte der Demo: erst Korrektur nach unten, zuletzt (heute) im Zielkorridor
    const history = demo.autopilot?.history ?? [];
    expect(history).toHaveLength(3);
    expect(history[0].type).toBe('adjust');
    expect(history[0].deltaKcal).toBeLessThan(0);
    expect(history[2].type).toBe('hold');
    expect(demo.autopilot?.lastCheckDate).toBe(TODAY);
    const text = JSON.stringify(buildExport(demo, NOW));
    const parsed = parseExportText(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const { data, summary } = mergeAppData(demo, parsed.file.data, NOW);
    expect(summary.entries.added).toBe(0);
    expect(summary.entries.unchanged).toBe(demo.entries.length);
    expect(data.entries).toHaveLength(demo.entries.length);
  });

  it('Teil-Paket in leeren Bestand importieren', () => {
    const demo = createDemoData(TODAY, NOW);
    const { data } = mergeAppData(EMPTY_DATA, { foods: demo.foods }, NOW);
    expect(data.foods).toHaveLength(demo.foods.length);
    expect(data.profile).toBeNull();
  });

  it('ungültige Dateien werden verständlich abgelehnt', () => {
    expect(parseExportText('kein json')).toMatchObject({ ok: false });
    expect(parseExportText('{"app":"andere"}')).toMatchObject({ ok: false, error: 'Das ist keine MakroPilot-Exportdatei.' });
    const bad = parseExportText(JSON.stringify({ app: 'makropilot', schemaVersion: 1, exportedAt: 'x', data: { weighIns: [{ id: 'w', createdAt: 1, updatedAt: 1, date: '21.12.2026', weightKg: 80 }] } }));
    expect(bad.ok).toBe(false);
    const future = parseExportText(JSON.stringify({ app: 'makropilot', schemaVersion: 99, exportedAt: 'x', data: {} }));
    expect(future).toMatchObject({ ok: false });
  });
});
