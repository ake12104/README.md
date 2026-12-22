// Kleine Helfer für die SVG-Diagramme: Containerbreite, „schöne“ Achsenschritte, Datums-Ticks.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ISODate } from '../../types';
import { addDays, daysBetween, fromISODate, toISODate } from '../../core/dates';

/** Breite eines Elements beobachten (ResizeObserver, mit Fallback). */
export function useElementWidth<T extends HTMLElement>(fallback = 320): [{ current: T | null }, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.max(200, Math.round(el.getBoundingClientRect().width)));
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/** Gleichmäßige Achsenschritte (1, 2, 2,5, 5 × 10^n) über [min, max]. */
export function niceTicks(min: number, max: number, count = 4): { ticks: number[]; min: number; max: number; step: number } {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { ticks: [0, 1], min: 0, max: 1, step: 1 };
  if (max - min < 1e-9) {
    min -= 1;
    max += 1;
  }
  const raw = (max - min) / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm < 1.5 ? 1 : norm < 2.25 ? 2 : norm < 3.5 ? 2.5 : norm < 7.5 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return { ticks, min: lo, max: hi, step };
}

/** Datums-Ticks: Wochenanfänge (kurze Zeiträume) oder Monatsanfänge (lange Zeiträume). */
export function dateTicks(from: ISODate, to: ISODate, maxTicks = 5): ISODate[] {
  const span = Math.max(1, daysBetween(from, to));
  if (span <= 70) {
    const stepWeeks = Math.max(1, Math.ceil(span / 7 / maxTicks));
    const d = fromISODate(from);
    const offset = (8 - (d.getDay() || 7)) % 7; // nächster Montag
    const out: ISODate[] = [];
    for (let x = addDays(from, offset); x <= to; x = addDays(x, 7 * stepWeeks)) out.push(x);
    return out;
  }
  const months = span / 30.4;
  const stepMonths = [1, 2, 3, 6, 12].find((m) => months / m <= maxTicks) ?? 12;
  const start = fromISODate(from);
  const cur = new Date(start.getFullYear(), start.getMonth() + (start.getDate() > 1 ? 1 : 0), 1);
  const out: ISODate[] = [];
  while (toISODate(cur) <= to) {
    if (cur.getMonth() % stepMonths === 0 || stepMonths === 1) out.push(toISODate(cur));
    cur.setMonth(cur.getMonth() + 1);
  }
  return out;
}
