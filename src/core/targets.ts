// BMR, TDEE, Phasen und Tagesziele für Trainings- und Ruhetage (CLAUDE.md §4.2–4.5).
import type {
  ActivityLevel,
  AutopilotState,
  DayRecord,
  DayTargets,
  DayType,
  Goals,
  ISODate,
  LogEntry,
  PhaseId,
  Profile,
  TrainingPlan,
  WeighIn,
  ActivityEntry,
} from '../types';
import { ageOn, weekdayIndex } from './dates';
import { resolveActivityRoles, sessionKcal } from './activities';
import { trendWeightOn } from './weight';

export interface PhaseDef {
  id: PhaseId;
  label: string;
  short: string;
  description: string;
  kcalOffsetPct: number;
  targetRatePctPerWeek: number;
  proteinPerKg: number;
  fatPerKg: number;
}

export const PHASES: Record<PhaseId, PhaseDef> = {
  diet: {
    id: 'diet', label: 'Diät', short: 'Fett verlieren',
    description: 'Moderates Defizit, viel Protein – Fett verlieren, Muskeln halten.',
    kcalOffsetPct: -20, targetRatePctPerWeek: -0.6, proteinPerKg: 2.2, fatPerKg: 0.8,
  },
  recomp: {
    id: 'recomp', label: 'Recomp', short: 'Umbau',
    description: 'Leichtes Defizit, hohes Protein – Fett ab, Muskeln auf, Gewicht fast stabil.',
    kcalOffsetPct: -5, targetRatePctPerWeek: -0.1, proteinPerKg: 2.2, fatPerKg: 0.9,
  },
  maintain: {
    id: 'maintain', label: 'Erhaltung', short: 'Halten',
    description: 'Kalorien auf Erhaltung – Gewicht halten, Leistung aufbauen.',
    kcalOffsetPct: 0, targetRatePctPerWeek: 0, proteinPerKg: 1.8, fatPerKg: 1.0,
  },
  lean_bulk: {
    id: 'lean_bulk', label: 'Lean Bulk', short: 'Sauber aufbauen',
    description: 'Kleiner Überschuss – Muskelaufbau mit wenig Fettzuwachs.',
    kcalOffsetPct: 8, targetRatePctPerWeek: 0.25, proteinPerKg: 2.0, fatPerKg: 1.0,
  },
  bulk: {
    id: 'bulk', label: 'Bulk / Masse', short: 'Masse',
    description: 'Deutlicher Überschuss – schneller Aufbau, mehr Fettzuwachs.',
    kcalOffsetPct: 15, targetRatePctPerWeek: 0.5, proteinPerKg: 1.8, fatPerKg: 1.0,
  },
};

export const PHASE_ORDER: PhaseId[] = ['diet', 'recomp', 'maintain', 'lean_bulk', 'bulk'];

export const ACTIVITY_LEVELS: Record<ActivityLevel, { pal: number; label: string; description: string }> = {
  sedentary: { pal: 1.2, label: 'Überwiegend sitzend', description: 'Büro/Homeoffice, < 5.000 Schritte' },
  light: { pal: 1.35, label: 'Leicht aktiv', description: 'Büro + Wege zu Fuß, 5–8.000 Schritte' },
  moderate: { pal: 1.5, label: 'Mäßig aktiv', description: 'Viel Stehen/Gehen, 8–12.000 Schritte' },
  active: { pal: 1.65, label: 'Aktiv', description: 'Körperliche Arbeit, > 12.000 Schritte' },
  very_active: { pal: 1.8, label: 'Sehr aktiv', description: 'Schwere körperliche Arbeit' },
};

export const ACTIVITY_LEVEL_ORDER: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active'];

export const MIN_KCAL = { male: 1500, female: 1200 } as const;
/** Ziel nie unter 65 % der Erhaltung (max. 35 % Defizit). */
export const MAX_DEFICIT_FACTOR = 0.65;

export function defaultGoals(phase: PhaseId, today: ISODate, now: number): Goals {
  return applyPhaseDefaults(
    {
      phase,
      phaseStartDate: today,
      kcalOffsetPct: 0,
      targetRatePctPerWeek: 0,
      proteinPerKg: 2,
      fatPerKg: 1,
      trainingKcalOverride: null,
      trainingExtraCarbPct: 100,
      extraActivityCreditPct: 100,
      updatedAt: now,
    },
    phase,
    today,
    now,
  );
}

/** Phase wechseln: Standardwerte übernehmen, Phasenstart = heute. Andere Einstellungen bleiben. */
export function applyPhaseDefaults(goals: Goals, phase: PhaseId, today: ISODate, now: number): Goals {
  const p = PHASES[phase];
  return {
    ...goals,
    phase,
    phaseStartDate: today,
    kcalOffsetPct: p.kcalOffsetPct,
    targetRatePctPerWeek: p.targetRatePctPerWeek,
    proteinPerKg: p.proteinPerKg,
    fatPerKg: p.fatPerKg,
    updatedAt: now,
  };
}

export function defaultPlan(now: number): TrainingPlan {
  // Mo, Mi, Fr Training
  return { weekdays: [true, false, true, false, true, false, false], session: { activityId: 'krafttraining', durationMin: 60 }, updatedAt: now };
}

export function defaultAutopilot(now: number): AutopilotState {
  return { enabled: true, adjustKcal: 0, lastCheckDate: null, history: [], updatedAt: now };
}

export function calcBmr(profile: Profile, weightKg: number, date: ISODate): number {
  if (profile.bmrFormula === 'katch' && profile.bodyFatPct != null && profile.bodyFatPct > 0 && profile.bodyFatPct < 70) {
    const lbm = weightKg * (1 - profile.bodyFatPct / 100);
    return 370 + 21.6 * lbm;
  }
  const age = ageOn(profile.birthDate, date);
  const base = 10 * weightKg + 6.25 * profile.heightCm - 5 * age;
  return profile.sex === 'male' ? base + 5 : base - 161;
}

export function dayTypeFor(date: ISODate, plan: TrainingPlan, days: DayRecord[]): DayType {
  const rec = days.find((d) => d.date === date && !d.deleted);
  if (rec?.dayType) return rec.dayType;
  return plan.weekdays[weekdayIndex(date)] ? 'training' : 'rest';
}

export interface TargetContext {
  profile: Profile;
  goals: Goals;
  plan: TrainingPlan;
  autopilot: AutopilotState | null;
  weighIns: WeighIn[];
  days: DayRecord[];
  entries: LogEntry[];
}

/** Rechengewicht: Trendgewicht am Tag, sonst Profilgewicht. */
export function calcWeight(ctx: Pick<TargetContext, 'profile' | 'weighIns'>, date: ISODate): number {
  return trendWeightOn(ctx.weighIns, date) ?? ctx.profile.weightKg;
}

export interface KcalBase {
  weightKg: number;
  bmr: number;
  pal: number;
  maintenanceRest: number;
  trainingBonus: number;
  floorKcal: number;
  restRaw: number;
  trainingRaw: number;
  restKcal: number;
  trainingKcal: number;
}

/**
 * Autopilot-Korrektur, die an einem Tag galt (CLAUDE.md §4.8): Eine Prüfung wirkt ab ihrem Datum.
 * Für vergangene Tage zählt der Stand vor der ersten späteren Prüfung (rückgängig gemachte Anpassungen
 * gelten als nie angewendet), sonst der aktuelle Wert. So werden alte Tage gegen ihr damaliges Ziel bewertet.
 */
export function adjustKcalOn(autopilot: AutopilotState | null | undefined, date: ISODate): number {
  if (!autopilot) return 0;
  for (const h of autopilot.history) {
    if (h.date > date && !(h.type === 'adjust' && h.undone)) return h.adjustBefore;
  }
  return autopilot.adjustKcal;
}

/** kcal-Grundgerüst beider Tagestypen (ohne Extra-Sport). */
export function computeKcalBase(ctx: Omit<TargetContext, 'entries' | 'days'>, date: ISODate): KcalBase {
  const { profile, goals, plan, autopilot } = ctx;
  const weightKg = calcWeight(ctx, date);
  const bmr = calcBmr(profile, weightKg, date);
  const pal = ACTIVITY_LEVELS[profile.activityLevel]?.pal ?? 1.35;
  const maintenanceRest = bmr * pal;
  const trainingBonus = goals.trainingKcalOverride ?? sessionKcal(plan.session, weightKg);
  const factor = 1 + goals.kcalOffsetPct / 100;
  const adjust = adjustKcalOn(autopilot, date);
  // Sicherheitsgrenze: absolute Mindestzufuhr bzw. höchstens 35 % unter der Erhaltung (Ruhetag)
  const floorKcal = Math.max(MIN_KCAL[profile.sex], maintenanceRest * MAX_DEFICIT_FACTOR);
  const restRaw = maintenanceRest * factor + adjust;
  const trainingRaw = (maintenanceRest + trainingBonus) * factor + adjust;
  return {
    weightKg, bmr, pal, maintenanceRest, trainingBonus, floorKcal, restRaw, trainingRaw,
    restKcal: Math.max(floorKcal, restRaw),
    trainingKcal: Math.max(floorKcal, trainingRaw),
  };
}

const clampPct = (v: number) => Math.min(100, Math.max(0, Number.isFinite(v) ? v : 100));

export function computeDayTargets(ctx: TargetContext, date: ISODate, forceDayType?: DayType): DayTargets {
  const { goals, plan } = ctx;
  const base = computeKcalBase(ctx, date);
  const dayType = forceDayType ?? dayTypeFor(date, plan, ctx.days);
  const warnings: string[] = [];

  const baseKcal = dayType === 'training' ? base.trainingKcal : base.restKcal;
  const raw = dayType === 'training' ? base.trainingRaw : base.restRaw;
  const floorActive = raw < base.floorKcal;
  if (floorActive) warnings.push('Sicherheitsgrenze aktiv: Das Ziel wurde auf die Mindestzufuhr angehoben.');

  const carbShare = clampPct(goals.trainingExtraCarbPct) / 100;
  const creditShare = clampPct(goals.extraActivityCreditPct) / 100;

  const protein = goals.proteinPerKg * base.weightKg;
  let fat = goals.fatPerKg * base.weightKg;
  if (dayType === 'training') {
    const extraTraining = Math.max(0, base.trainingKcal - base.restKcal);
    fat += (extraTraining * (1 - carbShare)) / 9;
  }

  const activities = ctx.entries.filter((e): e is ActivityEntry => e.kind === 'activity' && e.date === date && !e.deleted);
  const resolved = resolveActivityRoles(activities, dayType, plan.session);
  const extraActivityKcal = resolved.reduce((s, r) => s + r.extraKcal, 0) * creditShare;
  fat += (extraActivityKcal * (1 - carbShare)) / 9;

  const kcal = baseKcal + extraActivityKcal;
  let carbs = (kcal - 4 * protein - 9 * fat) / 4;
  if (carbs < 0) {
    carbs = 0;
    fat = Math.max(0, (kcal - 4 * protein) / 9);
    warnings.push('Kalorien reichen nicht für Protein- und Fettziel – Fett wurde reduziert.');
  }

  const maintenance = dayType === 'training' ? base.maintenanceRest + base.trainingBonus : base.maintenanceRest;
  return {
    date,
    dayType,
    weightKg: base.weightKg,
    bmr: Math.round(base.bmr),
    pal: base.pal,
    maintenance: Math.round(maintenance),
    trainingBonus: Math.round(base.trainingBonus),
    phaseOffsetKcal: Math.round(maintenance * (goals.kcalOffsetPct / 100)),
    autopilotKcal: adjustKcalOn(ctx.autopilot, date),
    floorKcal: Math.round(base.floorKcal),
    floorActive,
    baseKcal: Math.round(baseKcal / 10) * 10,
    extraActivityKcal: Math.round(extraActivityKcal),
    kcal: Math.round(kcal / 10) * 10,
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fat: Math.round(fat),
    warnings,
  };
}
