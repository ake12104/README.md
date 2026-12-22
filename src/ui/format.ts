// Zahlen und Daten im deutschen Format; tolerantes Einlesen von Dezimalzahlen (CLAUDE.md §2, Regel 13).
import type { ISODate } from '../types';
import { addDays, fromISODate } from '../core/dates';

const cache = new Map<string, Intl.NumberFormat>();
function nf(min: number, max: number, sign = false): Intl.NumberFormat {
  const key = `${min}-${max}-${sign}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat('de-DE', { minimumFractionDigits: min, maximumFractionDigits: max, signDisplay: sign ? 'exceptZero' : 'auto' });
    cache.set(key, f);
  }
  return f;
}

/** 1234 → „1.234“ */
export const fmtInt = (n: number): string => nf(0, 0).format(Math.round(n) || 0);
/** Bis zu `digits` Nachkommastellen, ohne überflüssige Nullen: 0,5 · 12 · 1,25 */
export const fmtNum = (n: number, digits = 1): string => nf(0, digits).format(n);
/** Feste Nachkommastellen: 80,0 */
export const fmtFixed = (n: number, digits = 1): string => nf(digits, digits).format(n);
/** Mit Vorzeichen: +150 / −0,3 */
export const fmtSigned = (n: number, digits = 0): string => nf(digits, digits, true).format(n).replace('-', '−');

export const fmtKcal = (n: number): string => `${fmtInt(n)} kcal`;
export const fmtGrams = (n: number): string => `${fmtInt(n)} g`;
export const fmtKg = (n: number, digits = 1): string => `${fmtFixed(n, digits)} kg`;

// Mehrzahl der Portions-Einheiten („2 Scheiben“); nicht aufgeführte bleiben gleich (Stück, Becher, EL …)
const UNIT_PLURAL: Record<string, string> = {
  Scheibe: 'Scheiben', Tasse: 'Tassen', Dose: 'Dosen', Packung: 'Packungen', Portion: 'Portionen', Kugel: 'Kugeln',
  Flasche: 'Flaschen', Tafel: 'Tafeln', Glas: 'Gläser', Scoop: 'Scoops', Zehe: 'Zehen', Prise: 'Prisen',
  Schale: 'Schalen', Schüssel: 'Schüsseln', Tüte: 'Tüten', Stange: 'Stangen', Knolle: 'Knollen', Waffel: 'Waffeln',
};

/** Menge mit Einheit: „2 Scheiben“, „150 g“, „0,5 l“ */
export function fmtAmount(amount: number, unit: string): string {
  return `${fmtNum(amount, 2)} ${amount !== 1 ? (UNIT_PLURAL[unit] ?? unit) : unit}`;
}

const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const WEEKDAYS_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MONTHS_SHORT = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];

/** „Montag, 21. Dezember“ */
export function fmtDateLong(iso: ISODate): string {
  const d = fromISODate(iso);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}`;
}

/** „21.12.“ */
export function fmtDateShort(iso: ISODate): string {
  const [, m, d] = iso.split('-');
  return `${d}.${m}.`;
}

/** „Mo, 21.12.“ */
export function fmtDateMedium(iso: ISODate): string {
  return `${WEEKDAYS_SHORT[fromISODate(iso).getDay()]}, ${fmtDateShort(iso)}`;
}

/** „21.12.2026“ */
export function fmtDateFull(iso: ISODate): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

/** „Dez. 2026“ / „21. Dez.“ für Achsen */
export function fmtMonthShort(iso: ISODate): string {
  const d = fromISODate(iso);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}
export function fmtDayMonth(iso: ISODate): string {
  const d = fromISODate(iso);
  return `${d.getDate()}. ${MONTHS_SHORT[d.getMonth()]}`;
}

export function weekdayShort(iso: ISODate): string {
  return WEEKDAYS_SHORT[fromISODate(iso).getDay()];
}

/** „Heute“, „Gestern“, „Morgen“ oder „Mo, 21.12.“ */
export function dayLabel(iso: ISODate, today: ISODate): string {
  if (iso === today) return 'Heute';
  if (iso === addDays(today, -1)) return 'Gestern';
  if (iso === addDays(today, 1)) return 'Morgen';
  return fmtDateMedium(iso);
}

/** „vor 3 Tagen“ */
export function relativeDays(days: number): string {
  if (days === 0) return 'heute';
  if (days === 1) return 'gestern';
  if (days === -1) return 'morgen';
  return days > 0 ? `vor ${days} Tagen` : `in ${-days} Tagen`;
}

/**
 * Dezimalzahl aus Nutzereingabe: „1,5“, „1.5“, „1.234,5“, „ 80 “ → Zahl; sonst null.
 * Ein einzelner Punkt gilt als Dezimaltrenner (Gewichte, Mengen).
 */
export function parseDecimal(input: string | number | null | undefined): number | null {
  if (input == null) return null;
  if (typeof input === 'number') return Number.isFinite(input) ? input : null;
  let s = input.trim().replace(/\s+/g, '').replace(/[−–]/g, '-');
  if (!s) return null;
  if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
  else s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Zahl für ein Eingabefeld (deutsches Komma, ohne Tausenderpunkte). */
export function toInputString(n: number | null | undefined, digits = 1): string {
  if (n == null || !Number.isFinite(n)) return '';
  const r = Math.round(n * 10 ** digits) / 10 ** digits;
  return String(r).replace('.', ',');
}
