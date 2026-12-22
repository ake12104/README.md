// Trendgewicht (zeitgewichtete Glättung) und Tempo per Regression (CLAUDE.md §4.7).
import type { ISODate, WeighIn } from '../types';
import { daysBetween } from './dates';

export const TREND_TAU_DAYS = 7;

export interface TrendPoint {
  date: ISODate;
  weightKg: number;
  trendKg: number;
}

/** Gültige Wiegungen, nach Datum sortiert, max. eine pro Tag (neueste updatedAt gewinnt). */
export function cleanWeighIns(weighIns: WeighIn[]): WeighIn[] {
  const byDate = new Map<ISODate, WeighIn>();
  for (const w of weighIns) {
    if (w.deleted || !(w.weightKg > 0)) continue;
    const prev = byDate.get(w.date);
    if (!prev || w.updatedAt > prev.updatedAt) byDate.set(w.date, w);
  }
  return [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function trendSeries(weighIns: WeighIn[]): TrendPoint[] {
  const list = cleanWeighIns(weighIns);
  const out: TrendPoint[] = [];
  let trend = 0;
  let prevDate: ISODate | null = null;
  for (const w of list) {
    if (prevDate === null) trend = w.weightKg;
    else {
      const dt = Math.max(1, daysBetween(prevDate, w.date));
      const alpha = 1 - Math.exp(-dt / TREND_TAU_DAYS);
      trend = trend + alpha * (w.weightKg - trend);
    }
    prevDate = w.date;
    out.push({ date: w.date, weightKg: w.weightKg, trendKg: trend });
  }
  return out;
}

/** Trendgewicht am Stichtag (letzter Trendpunkt ≤ date) oder null. */
export function trendWeightOn(weighIns: WeighIn[], date: ISODate): number | null {
  const series = trendSeries(weighIns);
  let last: TrendPoint | null = null;
  for (const p of series) {
    if (p.date <= date) last = p;
    else break;
  }
  return last ? last.trendKg : null;
}

export interface Regression {
  slopeKgPerDay: number;
  kgPerWeek: number;
  points: number;
  spanDays: number;
}

/** Lineare Regression (kleinste Quadrate) der Wiegungen im Fenster [from, to]. */
export function weightRegression(weighIns: WeighIn[], from: ISODate, to: ISODate): Regression | null {
  const pts = cleanWeighIns(weighIns).filter((w) => w.date >= from && w.date <= to);
  if (pts.length < 2) return null;
  const xs = pts.map((p) => daysBetween(from, p.date));
  const ys = pts.map((p) => p.weightKg);
  const n = pts.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  if (den === 0) return null;
  const slope = num / den;
  return { slopeKgPerDay: slope, kgPerWeek: slope * 7, points: n, spanDays: xs[n - 1] - xs[0] };
}
