// Wochen-Auswertung: Durchschnitt, Trefferquote, Gewichtstrend und kurzes Feedback (CLAUDE.md §6).
import type { DayTargets, DayType, FoodEntry, ISODate, Nutrients } from '../types';
import { addDays, dateRange, weekdayIndex } from './dates';
import { ZERO, sumNutrients } from './nutrition';
import { computeDayTargets, type TargetContext } from './targets';
import { trendWeightOn, weightRegression } from './weight';

export interface DayReview {
  date: ISODate;
  dayType: DayType;
  target: DayTargets;
  intake: Nutrients;
  tracked: boolean;
  kcalHit: boolean;
  proteinHit: boolean;
  hit: boolean;
}

export interface WeekReview {
  from: ISODate;
  to: ISODate;
  days: DayReview[];
  trackedDays: number;
  avgIntake: Nutrients;
  avgTarget: Nutrients;
  kcalHitRate: number;
  proteinHitRate: number;
  hitRate: number;
  weekendDeltaKcal: number | null;
  weightStart: number | null;
  weightEnd: number | null;
  rateKgPerWeek: number | null;
  targetRateKgPerWeek: number;
  feedback: string[];
}

export const HIT_KCAL_TOLERANCE = 0.1;
export const HIT_PROTEIN_MIN = 0.9;

const avg = (list: Nutrients[]): Nutrients => {
  if (!list.length) return { ...ZERO };
  const s = sumNutrients(list);
  return { kcal: s.kcal / list.length, protein: s.protein / list.length, carbs: s.carbs / list.length, fat: s.fat / list.length };
};

const de = (n: number, digits = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: digits }).replace('-', '−');

export function weeklyReview(ctx: TargetContext, to: ISODate, length = 7): WeekReview {
  const from = addDays(to, -(length - 1));
  const foodByDate = new Map<ISODate, FoodEntry[]>();
  for (const e of ctx.entries) {
    if (e.kind !== 'food' || e.deleted || e.date < from || e.date > to) continue;
    const list = foodByDate.get(e.date) ?? [];
    list.push(e);
    foodByDate.set(e.date, list);
  }

  const days: DayReview[] = dateRange(from, to).map((date) => {
    const target = computeDayTargets(ctx, date);
    const list = foodByDate.get(date) ?? [];
    const intake = sumNutrients(list.map((e) => e.nutrients));
    const tracked = list.length > 0;
    const kcalHit = tracked && Math.abs(intake.kcal - target.kcal) <= target.kcal * HIT_KCAL_TOLERANCE;
    const proteinHit = tracked && intake.protein >= target.protein * HIT_PROTEIN_MIN;
    return { date, dayType: target.dayType, target, intake, tracked, kcalHit, proteinHit, hit: kcalHit && proteinHit };
  });

  const trackedList = days.filter((d) => d.tracked);
  const n = trackedList.length;
  const avgIntake = avg(trackedList.map((d) => d.intake));
  const avgTarget = avg((n ? trackedList : days).map((d) => d.target));
  const rate = (k: 'kcalHit' | 'proteinHit' | 'hit') => (n ? trackedList.filter((d) => d[k]).length / n : 0);

  const weekend = trackedList.filter((d) => weekdayIndex(d.date) >= 5);
  const weekday = trackedList.filter((d) => weekdayIndex(d.date) < 5);
  const weekendDeltaKcal = weekend.length && weekday.length ? avg(weekend.map((d) => d.intake)).kcal - avg(weekday.map((d) => d.intake)).kcal : null;

  const weightStart = trendWeightOn(ctx.weighIns, from);
  const weightEnd = trendWeightOn(ctx.weighIns, to);
  const reg = weightRegression(ctx.weighIns, addDays(to, -20), to);
  const rateKgPerWeek = reg && reg.points >= 3 && reg.spanDays >= 7 ? reg.kgPerWeek : null;
  const refWeight = weightEnd ?? ctx.profile.weightKg;
  const targetRateKgPerWeek = (ctx.goals.targetRatePctPerWeek / 100) * refWeight;

  const review: WeekReview = {
    from, to, days, trackedDays: n, avgIntake, avgTarget,
    kcalHitRate: rate('kcalHit'), proteinHitRate: rate('proteinHit'), hitRate: rate('hit'),
    weekendDeltaKcal, weightStart, weightEnd, rateKgPerWeek, targetRateKgPerWeek, feedback: [],
  };
  review.feedback = buildFeedback(review, length);
  return review;
}

export function buildFeedback(r: WeekReview, length: number): string[] {
  const out: string[] = [];
  const n = r.trackedDays;
  if (n === 0) return ['Diese Woche wurde nichts erfasst. Schon ein paar Einträge pro Tag machen die Auswertung aussagekräftig.'];

  const hits = Math.round(r.hitRate * n);
  if (r.hitRate >= 0.7) out.push(`Starke Woche: ${hits} von ${n} erfassten Tagen im Ziel.`);
  else if (r.hitRate >= 0.4) out.push(`Solide Basis: ${hits} von ${n} Tagen im Ziel – da geht noch was.`);
  else out.push(`Nur ${hits} von ${n} Tagen im Ziel. Fokus für nächste Woche: ein Hebel nach dem anderen.`);

  if (n < Math.min(5, length)) out.push(`Nur ${n} von ${length} Tagen erfasst – möglichst täglich tracken, auch an „schlechten“ Tagen.`);

  const proteinGap = r.avgTarget.protein - r.avgIntake.protein;
  if (proteinGap > r.avgTarget.protein * 0.1) {
    out.push(`Protein im Schnitt ${de(proteinGap)} g unter Ziel – z. B. 250 g Skyr oder Magerquark als Snack schließen die Lücke.`);
  }

  const kcalDiff = r.avgIntake.kcal - r.avgTarget.kcal;
  if (kcalDiff > r.avgTarget.kcal * HIT_KCAL_TOLERANCE) out.push(`Im Schnitt ${de(kcalDiff)} kcal über Ziel pro Tag.`);
  else if (kcalDiff < -r.avgTarget.kcal * HIT_KCAL_TOLERANCE) out.push(`Im Schnitt ${de(-kcalDiff)} kcal unter Ziel – zu wenig Energie kostet Leistung und Muskeln.`);

  if (r.weekendDeltaKcal != null && r.weekendDeltaKcal > 300) out.push(`Am Wochenende im Schnitt ${de(r.weekendDeltaKcal)} kcal mehr als unter der Woche.`);

  if (r.rateKgPerWeek != null) {
    const diff = r.rateKgPerWeek - r.targetRateKgPerWeek;
    const rate = `${r.rateKgPerWeek > 0 ? '+' : ''}${de(r.rateKgPerWeek, 2)} kg/Woche (Ziel ${r.targetRateKgPerWeek > 0 ? '+' : ''}${de(r.targetRateKgPerWeek, 2)})`;
    if (Math.abs(diff) <= Math.max(0.1, Math.abs(r.targetRateKgPerWeek) * 0.3)) out.push(`Gewichtstrend ${rate} – passt zur Phase.`);
    else out.push(`Gewichtstrend ${rate} – der Autopilot gleicht die Kalorien bei der Wochenprüfung an.`);
  }
  return out.slice(0, 4);
}
