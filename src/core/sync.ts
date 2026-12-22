// Export-Format, Migration und Zusammenführen (Last-Write-Wins + Tombstones) – CLAUDE.md §7.
import type { AppData, DayRecord, Food, LogEntry, SyncMeta, WeighIn } from '../types';
import { toISODate } from './dates';

export const APP_ID = 'makropilot';
export const SCHEMA_VERSION = 1;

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

/** Ältere Exportversionen ins aktuelle Format bringen. */
export function migrateExport(file: ExportFile): ExportFile {
  if (file.schemaVersion > SCHEMA_VERSION) {
    throw new Error(`Die Datei stammt aus einer neueren App-Version (Schema ${file.schemaVersion}). Bitte App aktualisieren.`);
  }
  // schemaVersion 1 ist aktuell – künftige Migrationen hier schrittweise ergänzen.
  return file;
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
