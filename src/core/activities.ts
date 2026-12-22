// MET-Tabelle, Intensität, Netto-kcal und die Regel „Haupttraining zählt nicht doppelt“ (CLAUDE.md §4.6).
import type { ActivityEntry, ActivityRole, Intensity, PlannedSession, SessionState } from '../types';

export type ActivityCategory = 'strength' | 'cardio' | 'sport' | 'mobility' | 'everyday';

export interface ActivityDef {
  id: string;
  name: string;
  aliases: string[];
  met: number;
  category: ActivityCategory;
  /** Richtgeschwindigkeit für Distanzangaben („5 km joggen“). */
  kmh?: number;
}

export const ACTIVITIES: ActivityDef[] = [
  { id: 'krafttraining', name: 'Krafttraining', met: 5.0, category: 'strength', aliases: ['kraft', 'krafttraining', 'kraftsport', 'gym', 'fitnessstudio', 'fitness', 'gewichte', 'pumpen', 'bodybuilding', 'hanteln', 'ganzkoerper', 'ganzkoerpertraining'] },
  { id: 'kraft_push', name: 'Kraft Push', met: 4.8, category: 'strength', aliases: ['push', 'pushday', 'push day', 'push training', 'brusttraining', 'brust schulter trizeps'] },
  { id: 'kraft_pull', name: 'Kraft Pull', met: 4.8, category: 'strength', aliases: ['pull', 'pullday', 'pull day', 'pull training', 'rueckentraining', 'ruecken bizeps'] },
  { id: 'kraft_beine', name: 'Kraft Beine', met: 5.5, category: 'strength', aliases: ['beine', 'beintraining', 'legday', 'leg day', 'unterkoerper', 'unterkoerpertraining'] },
  { id: 'kraft_oberkoerper', name: 'Kraft Oberkörper', met: 4.8, category: 'strength', aliases: ['oberkoerper', 'oberkoerpertraining', 'upper body'] },
  { id: 'kraft_arme', name: 'Kraft Arme & Schultern', met: 4.2, category: 'strength', aliases: ['armtraining', 'arm day', 'armday', 'bizeps trizeps', 'schultertraining'] },
  { id: 'joggen', name: 'Joggen', met: 8.0, category: 'cardio', kmh: 10, aliases: ['joggen', 'jogging', 'gejoggt', 'dauerlauf'] },
  { id: 'laufen', name: 'Laufen', met: 9.0, category: 'cardio', kmh: 12, aliases: ['laufen', 'lauf', 'rennen', 'running', 'lauftraining', 'gelaufen', 'intervalllauf'] },
  { id: 'gehen', name: 'Gehen', met: 3.5, category: 'everyday', kmh: 5, aliases: ['gehen', 'spazieren', 'spaziergang', 'spazierengehen', 'walking', 'zu fuss', 'gassi'] },
  { id: 'nordic_walking', name: 'Nordic Walking', met: 4.8, category: 'cardio', kmh: 6, aliases: ['nordic walking', 'nordicwalking'] },
  { id: 'wandern', name: 'Wandern', met: 6.0, category: 'cardio', kmh: 4.5, aliases: ['wandern', 'wanderung', 'hiking', 'bergwandern'] },
  { id: 'radfahren', name: 'Radfahren', met: 7.0, category: 'cardio', kmh: 18, aliases: ['radfahren', 'rad', 'fahrrad', 'radeln', 'fahrradfahren', 'radtour', 'biken', 'mtb', 'mountainbike'] },
  { id: 'rennrad', name: 'Rennrad', met: 10.0, category: 'cardio', kmh: 27, aliases: ['rennrad', 'roadbike'] },
  { id: 'ergometer', name: 'Ergometer / Spinning', met: 8.5, category: 'cardio', aliases: ['ergometer', 'spinning', 'indoor cycling', 'heimtrainer', 'indoorcycling'] },
  { id: 'schwimmen', name: 'Schwimmen', met: 7.0, category: 'cardio', kmh: 2.5, aliases: ['schwimmen', 'geschwommen', 'bahnen', 'kraulen'] },
  { id: 'hiit', name: 'HIIT', met: 8.0, category: 'cardio', aliases: ['hiit', 'intervalltraining', 'tabata', 'zirkeltraining', 'circuit', 'crossfit', 'functional'] },
  { id: 'crosstrainer', name: 'Crosstrainer', met: 5.0, category: 'cardio', aliases: ['crosstrainer', 'ellipsentrainer', 'elliptical'] },
  { id: 'rudern', name: 'Rudern', met: 7.0, category: 'cardio', kmh: 12, aliases: ['rudern', 'rudergeraet', 'rowing'] },
  { id: 'seilspringen', name: 'Seilspringen', met: 11.0, category: 'cardio', aliases: ['seilspringen', 'springseil', 'seil springen'] },
  { id: 'stepper', name: 'Stepper / Treppen', met: 8.0, category: 'cardio', aliases: ['stepper', 'treppensteigen', 'treppen', 'stairmaster'] },
  { id: 'yoga', name: 'Yoga', met: 2.5, category: 'mobility', aliases: ['yoga', 'hatha', 'vinyasa'] },
  { id: 'pilates', name: 'Pilates', met: 3.0, category: 'mobility', aliases: ['pilates'] },
  { id: 'dehnen', name: 'Dehnen / Mobility', met: 2.3, category: 'mobility', aliases: ['dehnen', 'stretching', 'mobility', 'mobilitaet'] },
  { id: 'fussball', name: 'Fußball', met: 7.0, category: 'sport', aliases: ['fussball', 'kicken', 'soccer'] },
  { id: 'basketball', name: 'Basketball', met: 6.5, category: 'sport', aliases: ['basketball'] },
  { id: 'handball', name: 'Handball', met: 8.0, category: 'sport', aliases: ['handball'] },
  { id: 'volleyball', name: 'Volleyball', met: 4.0, category: 'sport', aliases: ['volleyball', 'beachvolleyball'] },
  { id: 'tennis', name: 'Tennis', met: 7.0, category: 'sport', aliases: ['tennis'] },
  { id: 'padel', name: 'Padel', met: 6.0, category: 'sport', aliases: ['padel', 'padeltennis'] },
  { id: 'badminton', name: 'Badminton', met: 5.5, category: 'sport', aliases: ['badminton', 'federball'] },
  { id: 'tischtennis', name: 'Tischtennis', met: 4.0, category: 'sport', aliases: ['tischtennis', 'pingpong'] },
  { id: 'tanzen', name: 'Tanzen', met: 5.0, category: 'sport', aliases: ['tanzen', 'zumba', 'tanz'] },
  { id: 'bouldern', name: 'Bouldern / Klettern', met: 7.0, category: 'sport', aliases: ['bouldern', 'klettern', 'kletterhalle'] },
  { id: 'boxen', name: 'Boxen', met: 7.5, category: 'sport', aliases: ['boxen', 'kickboxen', 'sandsack'] },
  { id: 'kampfsport', name: 'Kampfsport', met: 10.0, category: 'sport', aliases: ['kampfsport', 'karate', 'judo', 'jiu jitsu', 'bjj', 'taekwondo', 'mma', 'muay thai'] },
  { id: 'skifahren', name: 'Skifahren', met: 7.0, category: 'sport', aliases: ['skifahren', 'ski', 'snowboard', 'snowboarden'] },
  { id: 'langlauf', name: 'Skilanglauf', met: 9.0, category: 'cardio', aliases: ['langlauf', 'skilanglauf'] },
  { id: 'inlineskaten', name: 'Inlineskaten', met: 7.5, category: 'cardio', kmh: 15, aliases: ['inlineskaten', 'inliner', 'skaten', 'rollschuh'] },
  { id: 'gartenarbeit', name: 'Gartenarbeit', met: 4.0, category: 'everyday', aliases: ['gartenarbeit', 'garten'] },
];

export const CUSTOM_ACTIVITY_ID = 'custom';

const byId = new Map(ACTIVITIES.map((a) => [a.id, a]));

export function getActivity(id: string): ActivityDef | undefined {
  return byId.get(id);
}

/** Netto-kcal (über dem Grundumsatz): max(0, MET − 1) × kg × Stunden. */
export function netActivityKcal(met: number, weightKg: number, durationMin: number): number {
  return Math.max(0, met - 1) * weightKg * (durationMin / 60);
}

// ---------------------------------------------------------------- Intensität

export const INTENSITIES: Intensity[] = ['light', 'normal', 'hard'];
export const INTENSITY_LABELS: Record<Intensity, string> = { light: 'Locker', normal: 'Normal', hard: 'Hart' };
/** Faktor auf den MET-Wert: Locker 0,8 · Normal 1,0 · Hart 1,2. */
export const INTENSITY_FACTOR: Record<Intensity, number> = { light: 0.8, normal: 1, hard: 1.2 };
/** MET für unbekannte/eigene Aktivitäten. */
export const DEFAULT_MET = 5;

export function metFor(activityId: string, intensity: Intensity = 'normal'): number {
  const base = getActivity(activityId)?.met ?? DEFAULT_MET;
  return Math.round(base * (INTENSITY_FACTOR[intensity] ?? 1) * 10) / 10;
}

/** Netto-kcal einer geplanten Einheit: Wert laut Sportuhr, sonst MET-Schätzung. */
export function plannedSessionKcal(session: PlannedSession, weightKg: number): number {
  if (session.kcal != null && Number.isFinite(session.kcal) && session.kcal >= 0) return session.kcal;
  return netActivityKcal(metFor(session.activityId, session.intensity), weightKg, session.durationMin);
}

export function activityName(activityId: string): string {
  return getActivity(activityId)?.name ?? 'Training';
}

/** Dauer aus Distanz über die Richtgeschwindigkeit. */
export function durationFromDistance(def: ActivityDef, km: number): number | null {
  if (!def.kmh) return null;
  return (km / def.kmh) * 60;
}

/** Gleiche Art von Training? Gleiche Aktivität oder beides Krafttraining (Push, Beine, Ganzkörper …). */
export function sameTrainingKind(a: string, b: string): boolean {
  if (a === b) return true;
  return getActivity(a)?.category === 'strength' && getActivity(b)?.category === 'strength';
}

/** Eingabe für eine neue Aktivität (Store: logActivities). kcal = Netto-kcal. */
export interface ActivityDraft {
  activityId: string;
  name: string;
  durationMin: number;
  met?: number;
  intensity?: Intensity;
  kcal: number;
  kcalManual?: boolean;
  role: ActivityRole;
  planSessionId?: string;
}

export interface ResolvedActivity {
  entry: ActivityEntry;
  /** Haupttraining: ersetzt eine geplante Einheit (bzw. Rolle „Haupttraining“) und kommt nicht obendrauf. */
  countsAsMain: boolean;
  /** Ersetzte Einheit des Plans, falls zugeordnet. */
  sessionId: string | null;
  /** kcal, die als Extra-Sport obendrauf kommen (vor dem Anteil extraActivityCreditPct). */
  extraKcal: number;
}

export interface DayActivities {
  sessions: SessionState[];
  /** Eingetragene Aktivitäten in Erfassungsreihenfolge. */
  activities: ResolvedActivity[];
  /** Summe der Einheiten: eingetragen ersetzt geplant, ausgefallen zählt 0. */
  trainingBonus: number;
}

/**
 * Einheiten des Tages und eingetragene Aktivitäten zusammenführen (CLAUDE.md §4.6):
 * 1. „Erledigt“ (planSessionId) gehört fest zu seiner Einheit.
 * 2. Sonst wird in Erfassungsreihenfolge zugeordnet: 'auto' an eine freie Einheit gleicher Art
 *    (gleiche Sportart oder beides Kraft), 'main' bevorzugt gleiche Art, sonst irgendeine freie Einheit.
 *    Nicht ausgefallene Einheiten zuerst; trägt man eine ausgefallene doch ein, gilt sie als erledigt.
 * 3. Zugeordnete Einträge ersetzen die geplanten kcal (kein Doppelzählen). Alles andere ist Extra-Sport.
 */
export function resolveDayActivities(
  activities: ActivityEntry[],
  sessions: PlannedSession[],
  skipped: readonly string[] = [],
  weightKg = 0,
): DayActivities {
  const sorted = activities.filter((a) => !a.deleted).sort((a, b) => a.createdAt - b.createdAt);
  const skip = new Set(skipped);
  const sessionById = new Map(sessions.map((s) => [s.id, s]));
  const bySession = new Map<string, ActivityEntry>();
  const sessionOf = new Map<string, string>();
  const link = (e: ActivityEntry, s: PlannedSession) => {
    bySession.set(s.id, e);
    sessionOf.set(e.id, s.id);
  };

  for (const e of sorted) {
    if (e.role === 'extra' || !e.planSessionId) continue;
    const s = sessionById.get(e.planSessionId);
    if (s && !bySession.has(s.id)) link(e, s);
  }
  for (const e of sorted) {
    if (sessionOf.has(e.id) || e.role === 'extra') continue;
    const free = sessions.filter((s) => !bySession.has(s.id));
    const prefer = (list: PlannedSession[]) => list.find((s) => !skip.has(s.id)) ?? list[0];
    const same = prefer(free.filter((s) => sameTrainingKind(e.activityId, s.activityId)));
    const pick = same ?? (e.role === 'main' ? prefer(free) : undefined);
    if (pick) link(e, pick);
  }

  const states: SessionState[] = sessions.map((session) => {
    const plannedKcal = plannedSessionKcal(session, weightKg);
    const entry = bySession.get(session.id) ?? null;
    const status = entry ? 'done' : skip.has(session.id) ? 'skipped' : 'planned';
    return { session, status, plannedKcal, entry, kcal: entry ? Math.max(0, entry.kcal) : status === 'skipped' ? 0 : plannedKcal };
  });
  const resolved: ResolvedActivity[] = sorted.map((entry) => {
    const sessionId = sessionOf.get(entry.id) ?? null;
    const countsAsMain = sessionId != null || entry.role === 'main';
    return { entry, countsAsMain, sessionId, extraKcal: countsAsMain ? 0 : Math.max(0, entry.kcal) };
  });
  return { sessions: states, activities: resolved, trainingBonus: states.reduce((sum, x) => sum + x.kcal, 0) };
}
