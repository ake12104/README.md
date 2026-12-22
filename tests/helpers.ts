import type { AutopilotState, Goals, LogEntry, Profile, TrainingPlan, WeighIn, ActivityEntry, FoodEntry } from '../src/types';
import { addDays } from '../src/core/dates';
import { applyPhaseDefaults, defaultGoals, defaultPlan, type TargetContext } from '../src/core/targets';

export const TODAY = '2026-12-21'; // Montag
export const NOW = new Date(2026, 11, 21, 12, 0, 0).getTime();

export function profile(over: Partial<Profile> = {}): Profile {
  return { sex: 'male', birthDate: '1994-01-01', heightCm: 180, weightKg: 80, activityLevel: 'light', bodyFatPct: null, bmrFormula: 'mifflin', updatedAt: NOW, ...over };
}

export function goals(phase: Goals['phase'] = 'diet', startOffsetDays = -40, over: Partial<Goals> = {}): Goals {
  const start = addDays(TODAY, startOffsetDays);
  return { ...applyPhaseDefaults(defaultGoals(phase, start, NOW), phase, start, NOW), ...over };
}

export function plan(over: Partial<TrainingPlan> = {}): TrainingPlan {
  return { ...defaultPlan(NOW), ...over };
}

export function autopilot(over: Partial<AutopilotState> = {}): AutopilotState {
  return { enabled: true, adjustKcal: 0, lastCheckDate: null, history: [], updatedAt: NOW, ...over };
}

let n = 0;
const id = () => `id-${++n}`;

export function weighIn(date: string, weightKg: number, updatedAt = NOW): WeighIn {
  return { id: id(), createdAt: updatedAt, updatedAt, date, weightKg };
}

/** Lineare Gewichtsreihe: alle `every` Tage über `days` Tage bis heute. */
export function linearWeights(startKg: number, kgPerWeek: number, days = 21, every = 2): WeighIn[] {
  const out: WeighIn[] = [];
  for (let i = days - 1; i >= 0; i -= every) {
    const date = addDays(TODAY, -i);
    const elapsed = days - 1 - i;
    out.push(weighIn(date, startKg + (kgPerWeek / 7) * elapsed));
  }
  return out;
}

export function activity(date: string, activityId: string, kcal: number, createdAt = NOW, role: ActivityEntry['role'] = 'auto'): ActivityEntry {
  return { id: id(), createdAt, updatedAt: createdAt, kind: 'activity', date, activityId, name: activityId, durationMin: 45, kcal, role };
}

export function foodEntry(date: string, kcal: number, protein: number, carbs = 0, fat = 0, meal: FoodEntry['meal'] = 'lunch'): FoodEntry {
  return { id: id(), createdAt: NOW, updatedAt: NOW, kind: 'food', date, meal, foodId: 'f', name: 'Test', amount: 100, unit: 'g', grams: 100, nutrients: { kcal, protein, carbs, fat } };
}

export function ctx(over: Partial<TargetContext> = {}, entries: LogEntry[] = []): TargetContext {
  return { profile: profile(), goals: goals(), plan: plan(), autopilot: autopilot(), weighIns: [], days: [], entries, ...over };
}
