import { describe, expect, it } from 'vitest';
import { metFor, plannedSessionKcal, resolveDayActivities } from '../src/core/activities';
import { addDays } from '../src/core/dates';
import { lastPortions, quickPortion } from '../src/core/foods';
import { parseExportText } from '../src/core/import-schema';
import { buildExport, EMPTY_DATA, migrateExport, SCHEMA_VERSION, upgradeData, type ExportFile } from '../src/core/sync';
import {
  computeDayTargets, dayTypeFor, emptyPlanDays, planWeekTargets, sessionsFor, STEP_BASE_BY_LEVEL, stepBaseFor, stepsKcal,
} from '../src/core/targets';
import type { DayRecord, Food, PlannedSession, TrainingPlan } from '../src/types';
import { activity, ctx, foodEntry, NOW, plan, profile, TODAY } from './helpers';

// TODAY = Montag. Rechenbasis (Mann, 32 J., 180 cm, 80 kg, PAL 1,35, Diät −20 %):
// BMR 1.770 → Erhaltung Ruhetag 2.389,5 kcal; Krafttraining 60 min normal = (5 − 1) × 80 × 1 = 320 kcal netto
const TUESDAY = addDays(TODAY, 1);

const session = (over: Partial<PlannedSession> = {}): PlannedSession => ({ id: 's1', activityId: 'krafttraining', durationMin: 60, intensity: 'normal', kcal: null, ...over });
const planWith = (monday: PlannedSession[]): TrainingPlan => {
  const days = emptyPlanDays();
  days[0] = monday;
  return { days, updatedAt: NOW };
};
const day = (date: string, over: Partial<DayRecord> = {}): DayRecord => ({ id: date, date, createdAt: NOW, updatedAt: NOW, ...over });

describe('Intensität & geplante Einheiten', () => {
  it('Intensität skaliert den MET-Wert (Locker 0,8 · Normal 1,0 · Hart 1,2)', () => {
    expect(metFor('joggen', 'light')).toBe(6.4);
    expect(metFor('joggen', 'normal')).toBe(8);
    expect(metFor('joggen', 'hard')).toBe(9.6);
  });

  it('kcal laut Uhr ersetzt die Schätzung', () => {
    expect(plannedSessionKcal(session(), 80)).toBe(320);
    expect(plannedSessionKcal(session({ kcal: 450 }), 80)).toBe(450);
  });

  it('mehrere Einheiten an einem Tag summieren sich zum Trainings-Bonus', () => {
    // Joggen 30 min hart: (9,6 − 1) × 80 × 0,5 = 344 kcal
    const c = ctx({ plan: planWith([session(), session({ id: 's2', activityId: 'joggen', durationMin: 30, intensity: 'hard' })]) });
    const t = computeDayTargets(c, TODAY);
    expect(t.trainingBonus).toBe(664);
    expect(t.sessions.map((s) => s.status)).toEqual(['planned', 'planned']);
    expect(t.kcal).toBe(2440); // (2.389,5 + 664) × 0,8
  });

  it('Uhr-Wert der Einheit fließt ins Ziel', () => {
    expect(computeDayTargets(ctx({ plan: planWith([session({ kcal: 450 })]) }), TODAY).kcal).toBe(2270);
  });

  it('Wochentag ohne Einheit ist Ruhetag; umgeschaltet gilt die Vorlage (erster Trainingstag)', () => {
    const c = ctx();
    expect(dayTypeFor(TUESDAY, c.plan, [])).toBe('rest');
    expect(sessionsFor(TUESDAY, 'rest', c.plan)).toEqual([]);
    expect(sessionsFor(TUESDAY, 'training', c.plan).map((s) => s.activityId)).toEqual(['krafttraining']);
    const t = computeDayTargets({ ...c, days: [day(TUESDAY, { dayType: 'training' })] }, TUESDAY);
    expect(t.dayType).toBe('training');
    expect(t.trainingBonus).toBe(320);
    expect(t.kcal).toBe(2170);
  });

  it('„Fällt aus“: Einheit zählt 0, der Tag bleibt Trainingstag', () => {
    const c = ctx({ plan: planWith([session()]), days: [day(TODAY, { skipped: ['s1'] })] });
    const t = computeDayTargets(c, TODAY);
    expect(t.dayType).toBe('training');
    expect(t.sessions[0].status).toBe('skipped');
    expect(t.trainingBonus).toBe(0);
    expect(t.kcal).toBe(1910); // 2.389,5 × 0,8
  });

  it('eingetragenes Training ersetzt die Planung (zählt nicht doppelt), weiteres kommt als Extra dazu', () => {
    const c = ctx({ plan: planWith([session()]) }, [activity(TODAY, 'krafttraining', 400, 1), activity(TODAY, 'krafttraining', 300, 2)]);
    const t = computeDayTargets(c, TODAY);
    expect(t.sessions[0].status).toBe('done');
    expect(t.sessions[0].kcal).toBe(400);
    expect(t.trainingBonus).toBe(400);
    expect(t.extraActivityKcal).toBe(300);
    expect(t.kcal).toBe(2530); // (2.389,5 + 400) × 0,8 + 300
  });

  it('Push/Pull/Beine zählen als gleiche Art wie Krafttraining; Joggen bleibt Extra', () => {
    const res = resolveDayActivities([activity(TODAY, 'joggen', 300, 1), activity(TODAY, 'kraft_beine', 350, 2)], [session()]);
    expect(res.activities.map((r) => r.sessionId)).toEqual([null, 's1']);
    expect(res.trainingBonus).toBe(350);
  });

  it('„Erledigt“ (planSessionId) bindet fest an die Einheit – auch bei anderer Sportart', () => {
    const done = { ...activity(TODAY, 'schwimmen', 280, 1, 'main'), planSessionId: 's2' };
    const res = resolveDayActivities([done], [session(), session({ id: 's2', activityId: 'joggen' })]);
    expect(res.sessions.map((s) => s.status)).toEqual(['planned', 'done']);
    expect(res.sessions[1].kcal).toBe(280);
  });

  it('ausgefallene Einheit doch eingetragen → gilt als erledigt; freie Einheiten haben Vorrang', () => {
    const two = [session(), session({ id: 's2' })];
    const res = resolveDayActivities([activity(TODAY, 'krafttraining', 300, 1)], two, ['s1']);
    expect(res.sessions.map((s) => s.status)).toEqual(['skipped', 'done']);
    const only = resolveDayActivities([activity(TODAY, 'krafttraining', 300, 1)], [session()], ['s1']);
    expect(only.sessions[0].status).toBe('done');
  });

  it('Krafttraining am Ruhetag zählt als Extra-Sport', () => {
    const t = computeDayTargets(ctx({}, [activity(TUESDAY, 'krafttraining', 300)]), TUESDAY);
    expect(t.sessions).toEqual([]);
    expect(t.extraActivityKcal).toBe(300);
  });

  it('Wochenvorschau: ein Ziel je Wochentag (Index 0 = Montag)', () => {
    const week = planWeekTargets(ctx(), TODAY);
    expect(week.map((t) => t.dayType)).toEqual(['training', 'rest', 'training', 'rest', 'training', 'rest', 'rest']);
    expect(week[0].kcal).toBe(2170);
    expect(week[1].kcal).toBe(1910);
  });
});

describe('Schritte', () => {
  it('Basis aus der Aktivitätsstufe oder eigener Wert', () => {
    expect(stepBaseFor(profile())).toBe(STEP_BASE_BY_LEVEL.light);
    expect(stepBaseFor(profile({ stepBase: 8000 }))).toBe(8000);
    expect(stepsKcal(10500, 6500, 80)).toBeCloseTo(128, 5); // 4.000 × 0,0004 × 80
    expect(stepsKcal(5000, 6500, 80)).toBe(0);
  });

  it('Schritte über der Basis kommen wie Extra-Sport obendrauf (Anteil, KH-Split)', () => {
    const c = ctx({ days: [day(TUESDAY, { steps: 10500 })] });
    const t = computeDayTargets(c, TUESDAY);
    expect(t.steps).toBe(10500);
    expect(t.stepsKcal).toBe(128);
    expect(t.extraActivityKcal).toBe(128);
    expect(t.kcal).toBe(2040); // 1.911,6 + 128
    const half = computeDayTargets({ ...c, goals: { ...c.goals, extraActivityCreditPct: 50 } }, TUESDAY);
    expect(half.extraActivityKcal).toBe(64);
    expect(t.carbs - computeDayTargets(ctx(), TUESDAY).carbs).toBe(32); // 128 kcal / 4
  });
});

describe('Menge wie zuletzt', () => {
  const mozz: Food = {
    id: 'm', createdAt: 1, updatedAt: 1, name: 'Mozzarella', aliases: [], baseUnit: 'g', per100: { kcal: 250, protein: 19, carbs: 1, fat: 19 },
    servings: [{ label: 'Kugel', grams: 125 }], defaultServing: 'Kugel', source: 'catalog', favorite: true, useCount: 3,
  };

  it('jüngster, nicht gelöschter Eintrag gewinnt', () => {
    const old = { ...foodEntry(TODAY, 100, 5), foodId: 'm', amount: 1, unit: 'Kugel', grams: 125, createdAt: 1 };
    const newer = { ...foodEntry(TODAY, 100, 5), foodId: 'm', amount: 80, unit: 'g', grams: 80, createdAt: 5 };
    const deleted = { ...foodEntry(TODAY, 100, 5), foodId: 'm', amount: 300, unit: 'g', grams: 300, createdAt: 9, deleted: true };
    expect(lastPortions([old, newer, deleted]).get('m')).toEqual({ amount: 80, unit: 'g', grams: 80, at: 5 });
  });

  it('rechnet mit der aktuellen Portionsgröße; ohne Verlauf Standardportion', () => {
    expect(quickPortion(mozz, { amount: 2, unit: 'Kugel', grams: 240, at: 1 })).toEqual({ amount: 2, unit: 'Kugel', grams: 250, fromLast: true });
    expect(quickPortion(mozz, undefined)).toEqual({ amount: 1, unit: 'Kugel', grams: 125, fromLast: false });
  });
});

describe('Migration Schema 1 → 2', () => {
  const v1Plan = { weekdays: [true, false, true, false, true, false, false], session: { activityId: 'joggen', durationMin: 45 }, updatedAt: 7 };
  const v1Goals = { ...ctx().goals, trainingKcalOverride: 400 };

  it('Export-Datei: Wochenplan wird zu Einheiten je Wochentag, der manuelle Bonus zum Uhr-Wert', () => {
    const file = { app: 'makropilot', schemaVersion: 1, exportedAt: '2026-01-01T00:00:00.000Z', data: { plan: v1Plan, goals: v1Goals } } as unknown as ExportFile;
    const res = parseExportText(JSON.stringify(file));
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.file.schemaVersion).toBe(SCHEMA_VERSION);
    const p = res.file.data.plan!;
    expect(p.days.map((d) => d.length)).toEqual([1, 0, 1, 0, 1, 0, 0]);
    expect(p.days[0][0]).toEqual({ id: 'plan-0-1', activityId: 'joggen', durationMin: 45, intensity: 'normal', kcal: 400 });
    expect(p.updatedAt).toBe(7);
    expect(res.file.data.goals && 'trainingKcalOverride' in res.file.data.goals).toBe(false);
  });

  it('gespeicherte Daten: idempotent, aktuelle Daten bleiben unverändert', () => {
    const legacy = { ...EMPTY_DATA, plan: v1Plan, goals: v1Goals } as never;
    const once = upgradeData(legacy);
    expect(once.changed).toEqual(['plan', 'goals']);
    const twice = upgradeData(once.data);
    expect(twice.changed).toEqual([]);
    expect(twice.data).toEqual(once.data);
    // deterministische IDs: zwei Geräte erzeugen beim Upgrade denselben Plan
    expect(upgradeData(legacy).data).toEqual(once.data);
  });

  it('aktueller Export läuft unverändert durch die Prüfung', () => {
    const file = buildExport({ ...EMPTY_DATA, plan: plan(), days: [day(TODAY, { steps: 9000, skipped: ['x'], exercises: ['e1'] })] }, NOW);
    const res = parseExportText(JSON.stringify(file));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.file.data.plan).toEqual(plan());
      expect(res.file.data.days?.[0]).toMatchObject({ steps: 9000, skipped: ['x'], exercises: ['e1'] });
    }
    expect(migrateExport(file)).toBe(file);
  });
});
