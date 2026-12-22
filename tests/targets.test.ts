import { describe, expect, it } from 'vitest';
import { calcBmr, computeDayTargets, dayTypeFor, PHASES } from '../src/core/targets';
import { resolveDayActivities } from '../src/core/activities';
import { activity, ctx, plan, profile, goals, TODAY } from './helpers';
import { addDays } from '../src/core/dates';

const REST_DAY = addDays(TODAY, 1); // Dienstag
// TODAY ist Montag = Trainingstag im Standardplan (Mo/Mi/Fr)

describe('BMR & Tagesziele', () => {
  it('Mifflin-St Jeor für Mann und Frau', () => {
    expect(calcBmr(profile(), 80, TODAY)).toBeCloseTo(1770, 5); // 800 + 1125 − 160 + 5
    expect(calcBmr(profile({ sex: 'female' }), 80, TODAY)).toBeCloseTo(1604, 5);
  });

  it('Katch-McArdle mit Körperfett', () => {
    expect(calcBmr(profile({ bmrFormula: 'katch', bodyFatPct: 20 }), 80, TODAY)).toBeCloseTo(370 + 21.6 * 64, 5);
  });

  it('Diät: Ruhetag vs. Trainingstag – Protein gleich, Mehr-kcal gehen in KH', () => {
    const rest = computeDayTargets(ctx(), REST_DAY);
    const train = computeDayTargets(ctx(), TODAY);
    expect(rest.dayType).toBe('rest');
    expect(train.dayType).toBe('training');
    expect(rest.kcal).toBe(1910); // 1770 × 1,35 × 0,8
    expect(train.kcal).toBe(2170); // (2389,5 + 320) × 0,8
    expect(rest.protein).toBe(176);
    expect(train.protein).toBe(rest.protein);
    expect(train.fat).toBe(rest.fat);
    expect(rest.carbs).toBe(158);
    expect(train.carbs).toBe(222);
    expect(train.trainingBonus).toBe(320);
  });

  it('Phasen haben die dokumentierten Standardwerte', () => {
    expect(PHASES.bulk.kcalOffsetPct).toBe(15);
    expect(PHASES.lean_bulk.targetRatePctPerWeek).toBe(0.25);
    const bulk = computeDayTargets(ctx({ goals: goals('bulk') }), REST_DAY);
    expect(bulk.kcal).toBe(2750); // 2389,5 × 1,15
  });

  it('Trainingstag-Anteil für Fett ist einstellbar', () => {
    const t = computeDayTargets(ctx({ goals: goals('diet', -40, { trainingExtraCarbPct: 50 }) }), TODAY);
    expect(t.fat).toBe(64 + Math.round(256 * 0.5 / 9));
  });

  it('Extra-Sport kommt obendrauf, Haupttraining zählt nicht doppelt', () => {
    const train = computeDayTargets(ctx({}, [activity(TODAY, 'krafttraining', 320, 1), activity(TODAY, 'joggen', 420, 2)]), TODAY);
    expect(train.extraActivityKcal).toBe(420);
    expect(train.kcal).toBe(2590);
    const rest = computeDayTargets(ctx({}, [activity(REST_DAY, 'krafttraining', 320, 1)]), REST_DAY);
    expect(rest.extraActivityKcal).toBe(320); // Krafttraining am Ruhetag = Extra
  });

  it('Gutschrift-Prozent für Extra-Sport', () => {
    const t = computeDayTargets(ctx({ goals: goals('diet', -40, { extraActivityCreditPct: 50 }) }, [activity(REST_DAY, 'joggen', 400)]), REST_DAY);
    expect(t.extraActivityKcal).toBe(200);
  });

  it('Manueller Tagestyp überschreibt den Wochenplan', () => {
    const days = [{ id: REST_DAY, createdAt: 0, updatedAt: 0, date: REST_DAY, dayType: 'training' as const }];
    expect(dayTypeFor(REST_DAY, plan(), days)).toBe('training');
    expect(computeDayTargets(ctx({ days }), REST_DAY).kcal).toBe(2170);
  });

  it('Sicherheitsgrenze greift bei sehr niedrigem Bedarf', () => {
    const p = profile({ sex: 'female', weightKg: 50, heightCm: 160, birthDate: '1966-01-01', activityLevel: 'sedentary' });
    const t = computeDayTargets(ctx({ profile: p }), REST_DAY);
    expect(t.floorActive).toBe(true);
    expect(t.kcal).toBe(1200);
  });

  it('Autopilot-Korrektur wirkt auf beide Tagestypen', () => {
    const c = ctx({ autopilot: { enabled: true, adjustKcal: -150, lastCheckDate: null, history: [], updatedAt: 0 } });
    expect(computeDayTargets(c, REST_DAY).kcal).toBe(1760);
    expect(computeDayTargets(c, TODAY).kcal).toBe(2020);
  });
});

describe('Rollen-Auflösung', () => {
  const sessions = plan().days[0]; // Montag: Krafttraining 60 min
  it('nur die erste passende Aktivität ersetzt die geplante Einheit', () => {
    const res = resolveDayActivities([activity(TODAY, 'krafttraining', 300, 1), activity(TODAY, 'krafttraining', 300, 2)], sessions);
    expect(res.activities.map((r) => r.countsAsMain)).toEqual([true, false]);
  });
  it('explizite Rollen werden respektiert', () => {
    const res = resolveDayActivities([activity(TODAY, 'joggen', 300, 1, 'main'), activity(TODAY, 'krafttraining', 300, 2, 'extra')], sessions);
    expect(res.activities.map((r) => r.extraKcal)).toEqual([0, 300]);
  });
});
