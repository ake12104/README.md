// Export-Format, Migration und Zusammenführen (Last-Write-Wins + Tombstones) – CLAUDE.md §7.
import type { AppData, DayRecord, Food, Goals, LogEntry, PlannedSession, SyncMeta, TrainingPlan, WeighIn } from '../types';
import { toISODate } from './dates';

export const APP_ID = 'makropilot';
/** 2: Wochenplan mit Einheiten je Wochentag (statt ein Haupttraining für alle Trainingstage). */
export const SCHEMA_VERSION = 2;

export interface ExportFile {
  app: typeof APP_ID;
  schemaVersion: number;
  exportedAt: string;
  data: Partial<AppData>;
}

export const EMPTY_DATA: AppData = {
  foods: [], entries: [], weighIns: [], days: [],
  profile: null, goals: null, plan: null, autopilot: null, settings: null,
};

export function buildExport(data: AppData, now: number): ExportFile {
  return { app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: new Date(now).toISOString(), data: structuredCloneSafe(data) };
}

export function exportFileName(now: number): string {
  return `makropilot-${toISODate(new Date(now))}.json`;
}

function structuredCloneSafe<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

/** Wochenplan aus Schema 1: ein Haupttraining für alle markierten Wochentage. */
export interface LegacyPlan {
  weekdays: boolean[];
  session: { activityId: string; durationMin: number };
  updatedAt: number;
}

export function isLegacyPlan(plan: unknown): plan is LegacyPlan {
  return !!plan && typeof plan === 'object' && Array.isArray((plan as LegacyPlan).weekdays) && !Array.isArray((plan as TrainingPlan).days);
}

/**
 * Schema 1 → 2: jeder Trainingstag bekommt das bisherige Haupttraining als Einheit (Intensität „Normal“).
 * Ein manueller Trainings-Bonus (goals.trainingKcalOverride) wird zum Uhr-Wert jeder Einheit.
 * Die ids sind deterministisch, damit zwei Geräte beim Upgrade denselben Plan erzeugen.
 */
export function migrateLegacyPlan(plan: LegacyPlan, kcalOverride: number | null = null): TrainingPlan {
  const days: PlannedSession[][] = Array.from({ length: 7 }, (_, wd) =>
    plan.weekdays[wd]
      ? [{ id: `plan-${wd}-1`, activityId: plan.session.activityId, durationMin: plan.session.durationMin, intensity: 'normal', kcal: kcalOverride }]
      : [],
  );
  return { days, updatedAt: plan.updatedAt };
}

type LegacyGoals = Goals & { trainingKcalOverride?: number | null };

/** Gespeicherte oder importierte Daten aufs aktuelle Format bringen (idempotent, erkennt alte Formen am Aufbau). */
export function upgradeData<T extends Partial<AppData>>(data: T): { data: T; changed: ('plan' | 'goals')[] } {
  const changed: ('plan' | 'goals')[] = [];
  const out: T = { ...data };
  const goals = data.goals as LegacyGoals | null | undefined;
  const override = goals?.trainingKcalOverride ?? null;
  if (isLegacyPlan(data.plan)) {
    out.plan = migrateLegacyPlan(data.plan, override);
    changed.push('plan');
  }
  if (goals && 'trainingKcalOverride' in goals) {
    const { trainingKcalOverride: _dropped, ...rest } = goals;
    out.goals = rest;
    changed.push('goals');
  }
  return { data: out, changed };
}

/** Ältere Exportversionen ins aktuelle Format bringen. */
export function migrateExport(file: ExportFile): ExportFile {
  if (file.schemaVersion > SCHEMA_VERSION) {
    throw new Error(`Die Datei stammt aus einer neueren App-Version (Schema ${file.schemaVersion}). Bitte App aktualisieren.`);
  }
  if (file.schemaVersion === SCHEMA_VERSION && !isLegacyPlan(file.data.plan)) return file;
  return { ...file, schemaVersion: SCHEMA_VERSION, data: upgradeData(file.data).data };
}

export interface MergeStats {
  added: number;
  updated: number;
  unchanged: number;
}

/** Pro id gewinnt das neuere updatedAt (Gleichstand: lokal bleibt). */
export function mergeById<T extends SyncMeta>(local: T[], incoming: T[] | undefined): { merged: T[]; stats: MergeStats } {
  const stats: MergeStats = { added: 0, updated: 0, unchanged: 0 };
  if (!incoming?.length) return { merged: local, stats };
  const map = new Map(local.map((r) => [r.id, r]));
  for (const r of incoming) {
    const cur = map.get(r.id);
    if (!cur) {
      map.set(r.id, r);
      stats.added++;
    } else if (r.updatedAt > cur.updatedAt) {
      map.set(r.id, r);
      stats.updated++;
    } else stats.unchanged++;
  }
  return { merged: [...map.values()], stats };
}

export function mergeDoc<T extends { updatedAt: number }>(local: T | null, incoming: T | null | undefined): T | null {
  if (!incoming) return local;
  if (!local) return incoming;
  return incoming.updatedAt > local.updatedAt ? incoming : local;
}

/** Höchstens eine aktive Wiegung pro Datum: neueste gewinnt, ältere werden zu Tombstones. */
export function dedupeWeighIns(list: WeighIn[], now: number): WeighIn[] {
  const winner = new Map<string, WeighIn>();
  for (const w of list) {
    if (w.deleted) continue;
    const cur = winner.get(w.date);
    if (!cur || w.updatedAt > cur.updatedAt) winner.set(w.date, w);
  }
  return list.map((w) => (w.deleted || winner.get(w.date)?.id === w.id ? w : { ...w, deleted: true, updatedAt: now }));
}

export interface ImportSummary {
  foods: MergeStats;
  entries: MergeStats;
  weighIns: MergeStats;
  days: MergeStats;
  docs: string[];
}

export function mergeAppData(local: AppData, incoming: Partial<AppData>, now: number): { data: AppData; summary: ImportSummary } {
  const foods = mergeById<Food>(local.foods, incoming.foods);
  const entries = mergeById<LogEntry>(local.entries, incoming.entries);
  const weighIns = mergeById<WeighIn>(local.weighIns, incoming.weighIns);
  const days = mergeById<DayRecord>(local.days, incoming.days);
  const docs: string[] = [];
  const doc = <K extends 'profile' | 'goals' | 'plan' | 'autopilot' | 'settings'>(k: K): AppData[K] => {
    const merged = mergeDoc(local[k] as { updatedAt: number } | null, incoming[k] as { updatedAt: number } | null | undefined) as AppData[K];
    if (merged !== local[k]) docs.push(k);
    return merged;
  };
  const data: AppData = {
    foods: foods.merged,
    entries: entries.merged,
    weighIns: dedupeWeighIns(weighIns.merged, now),
    days: days.merged,
    profile: doc('profile'),
    goals: doc('goals'),
    plan: doc('plan'),
    autopilot: doc('autopilot'),
    settings: doc('settings'),
  };
  return { data, summary: { foods: foods.stats, entries: entries.stats, weighIns: weighIns.stats, days: days.stats, docs } };
}

export function replaceAppData(incoming: Partial<AppData>, now: number): AppData {
  return {
    ...EMPTY_DATA,
    ...incoming,
    foods: incoming.foods ?? [],
    entries: incoming.entries ?? [],
    weighIns: dedupeWeighIns(incoming.weighIns ?? [], now),
    days: incoming.days ?? [],
  };
}
