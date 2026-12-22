// Gewichts-Autopilot: einmal pro Woche Kalorien nachjustieren (CLAUDE.md §4.8).
import type { AutopilotAdjustment, AutopilotState, Goals, ISODate, Profile, TrainingPlan, WeighIn } from '../types';
import { addDays, daysBetween, maxDate } from './dates';
import { uuid } from './ids';
import { computeKcalBase } from './targets';
import { weightRegression } from './weight';

export const AUTOPILOT = {
  intervalDays: 7,
  windowDays: 21,
  phaseSettleDays: 7,
  minPoints: 4,
  minSpanDays: 10,
  tolerancePctPerWeek: 0.15,
  kcalPerKg: 7700,
  damping: 0.5,
  maxStepKcal: 200,
  maxTotalKcal: 1000,
} as const;

export interface AutopilotInput {
  profile: Profile;
  goals: Goals;
  plan: TrainingPlan;
  autopilot: AutopilotState;
  weighIns: WeighIn[];
  today: ISODate;
}

export type AutopilotEvaluation =
  | { status: 'disabled' }
  | { status: 'insufficient'; points: number; spanDays: number; windowStart: ISODate; message: string }
  | {
      status: 'ok';
      type: 'adjust' | 'hold';
      windowStart: ISODate;
      points: number;
      spanDays: number;
      actualKgPerWeek: number;
      targetKgPerWeek: number;
      toleranceKgPerWeek: number;
      deltaKcal: number;
      floorLimited: boolean;
      message: string;
    };

// Deutsches Zahlenformat mit typografischem Minus (−0,46 statt -0,46)
const fmt = (n: number, digits = 2) =>
  n.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: 'exceptZero' }).replace('-', '−');

export function isAutopilotDue(state: AutopilotState, today: ISODate): boolean {
  if (!state.enabled) return false;
  if (!state.lastCheckDate) return true;
  return daysBetween(state.lastCheckDate, today) >= AUTOPILOT.intervalDays;
}

export function nextCheckDate(state: AutopilotState, today: ISODate): ISODate {
  if (!state.lastCheckDate) return today;
  const next = addDays(state.lastCheckDate, AUTOPILOT.intervalDays);
  return next < today ? today : next;
}

export function autopilotWindowStart(goals: Goals, today: ISODate): ISODate {
  return maxDate(addDays(today, -(AUTOPILOT.windowDays - 1)), addDays(goals.phaseStartDate, AUTOPILOT.phaseSettleDays));
}

/** Bewertet die aktuelle Lage, ohne etwas zu ändern (auch als Vorschau nutzbar). */
export function evaluateAutopilot(input: AutopilotInput): AutopilotEvaluation {
  const { autopilot, goals, weighIns, today } = input;
  if (!autopilot.enabled) return { status: 'disabled' };

  const windowStart = autopilotWindowStart(goals, today);
  const reg = windowStart <= today ? weightRegression(weighIns, windowStart, today) : null;
  const points = reg?.points ?? weighIns.filter((w) => !w.deleted && w.date >= windowStart && w.date <= today).length;
  const spanDays = reg?.spanDays ?? 0;
  if (!reg || reg.points < AUTOPILOT.minPoints || reg.spanDays < AUTOPILOT.minSpanDays) {
    const message = windowStart > today
      ? `Die erste Woche der Phase wird abgewartet (Wasser/Glykogen). Messfenster startet am ${formatDateShort(windowStart)}.`
      : `Noch zu wenig Daten: mindestens ${AUTOPILOT.minPoints} Wiegungen über ${AUTOPILOT.minSpanDays} Tage seit ${formatDateShort(windowStart)} nötig (aktuell ${points}, Spanne ${spanDays} Tage).`;
    return { status: 'insufficient', points, spanDays, windowStart, message };
  }

  const base = computeKcalBase({ profile: input.profile, goals, plan: input.plan, autopilot, weighIns }, today);
  const weight = base.weightKg;
  const actual = reg.kgPerWeek;
  const target = (goals.targetRatePctPerWeek / 100) * weight;
  const tolerance = (AUTOPILOT.tolerancePctPerWeek / 100) * weight;
  const deviation = actual - target;

  const common = { windowStart, points: reg.points, spanDays: reg.spanDays, actualKgPerWeek: actual, targetKgPerWeek: target, toleranceKgPerWeek: tolerance };
  const tempo = `Tempo ${fmt(actual)} kg/Woche, Ziel ${fmt(target)} kg/Woche`;

  if (Math.abs(deviation) <= tolerance) {
    return { status: 'ok', type: 'hold', ...common, deltaKcal: 0, floorLimited: false, message: `Im Zielkorridor (${tempo}). Kalorien bleiben.` };
  }

  let delta = -deviation * (AUTOPILOT.kcalPerKg / 7) * AUTOPILOT.damping;
  delta = Math.max(-AUTOPILOT.maxStepKcal, Math.min(AUTOPILOT.maxStepKcal, delta));
  // kumulierte Grenze
  const after = Math.max(-AUTOPILOT.maxTotalKcal, Math.min(AUTOPILOT.maxTotalKcal, autopilot.adjustKcal + delta));
  delta = after - autopilot.adjustKcal;
  // Sicherheitsgrenze: Ruhetag-Ziel darf nicht unter die Untergrenze fallen
  let floorLimited = false;
  if (delta < 0 && base.restRaw + delta < base.floorKcal) {
    delta = Math.min(0, base.floorKcal - base.restRaw);
    floorLimited = true;
  }
  delta = Math.round(delta / 10) * 10;

  if (delta === 0) {
    return {
      status: 'ok', type: 'hold', ...common, deltaKcal: 0, floorLimited,
      message: floorLimited
        ? `${tempo}. Keine weitere Senkung möglich – Sicherheitsgrenze erreicht.`
        : `${tempo}. Maximale Gesamtkorrektur erreicht – Kalorien bleiben.`,
    };
  }

  const direction = deviation > 0
    ? (goals.targetRatePctPerWeek < 0 ? 'Du nimmst langsamer ab als geplant' : goals.targetRatePctPerWeek > 0 ? 'Du nimmst schneller zu als geplant' : 'Dein Gewicht steigt')
    : (goals.targetRatePctPerWeek < 0 ? 'Du nimmst schneller ab als geplant' : goals.targetRatePctPerWeek > 0 ? 'Du nimmst langsamer zu als geplant' : 'Dein Gewicht sinkt');
  return {
    status: 'ok', type: 'adjust', ...common, deltaKcal: delta, floorLimited,
    message: `${direction} (${tempo}) → ${delta > 0 ? '+' : '−'}${Math.abs(delta)} kcal pro Tag.${floorLimited ? ' Begrenzt durch die Sicherheitsgrenze.' : ''}`,
  };
}

function formatDateShort(iso: ISODate): string {
  const [, m, d] = iso.split('-');
  return `${d}.${m}.`;
}

export interface AutopilotRunResult {
  state: AutopilotState;
  evaluation: AutopilotEvaluation;
  applied: AutopilotAdjustment | null;
}

/** Führt den wöchentlichen Check aus, wenn er fällig ist (sonst unverändert). */
export function runAutopilot(input: AutopilotInput, now: number, force = false): AutopilotRunResult {
  const state = input.autopilot;
  if (!state.enabled || (!force && !isAutopilotDue(state, input.today))) {
    return { state, evaluation: state.enabled ? evaluateAutopilot(input) : { status: 'disabled' }, applied: null };
  }
  const evaluation = evaluateAutopilot(input);
  if (evaluation.status !== 'ok') return { state, evaluation, applied: null };

  const entry: AutopilotAdjustment = {
    id: uuid(),
    date: input.today,
    type: evaluation.type,
    actualKgPerWeek: round2(evaluation.actualKgPerWeek),
    targetKgPerWeek: round2(evaluation.targetKgPerWeek),
    deltaKcal: evaluation.deltaKcal,
    adjustBefore: state.adjustKcal,
    adjustAfter: state.adjustKcal + evaluation.deltaKcal,
    dataPoints: evaluation.points,
    message: evaluation.message,
    undone: false,
  };
  return {
    state: { ...state, adjustKcal: entry.adjustAfter, lastCheckDate: input.today, history: [...state.history, entry], updatedAt: now },
    evaluation,
    applied: entry,
  };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Letzte wirksame Anpassung (für den Rückgängig-Knopf). */
export function lastUndoableAdjustment(state: AutopilotState): AutopilotAdjustment | null {
  for (let i = state.history.length - 1; i >= 0; i--) {
    const h = state.history[i];
    if (h.type === 'reset') return null;
    if (h.type === 'adjust' && !h.undone) return h;
  }
  return null;
}

export function undoLastAdjustment(state: AutopilotState, now: number): AutopilotState {
  const last = lastUndoableAdjustment(state);
  if (!last) return state;
  return {
    ...state,
    adjustKcal: state.adjustKcal - last.deltaKcal,
    history: state.history.map((h) => (h.id === last.id ? { ...h, undone: true } : h)),
    updatedAt: now,
  };
}

export function resetAutopilot(state: AutopilotState, today: ISODate, now: number): AutopilotState {
  const entry: AutopilotAdjustment = {
    id: uuid(), date: today, type: 'reset', actualKgPerWeek: null, targetKgPerWeek: null,
    deltaKcal: -state.adjustKcal, adjustBefore: state.adjustKcal, adjustAfter: 0, dataPoints: 0,
    message: 'Korrektur zurückgesetzt.', undone: false,
  };
  return { ...state, adjustKcal: 0, history: [...state.history, entry], updatedAt: now };
}
