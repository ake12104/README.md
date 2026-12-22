// MET-Tabelle, Netto-kcal und die Regel „Haupttraining zählt nicht doppelt“ (CLAUDE.md §4.6).
import type { ActivityEntry, ActivityRole, DayType, TrainingSession } from '../types';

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
  { id: 'krafttraining', name: 'Krafttraining', met: 5.0, category: 'strength', aliases: ['kraft', 'krafttraining', 'kraftsport', 'gym', 'fitnessstudio', 'fitness', 'gewichte', 'pumpen', 'bodybuilding', 'hanteln', 'beintraining', 'oberkoerper', 'ganzkoerper', 'push', 'pull', 'legday', 'leg day'] },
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

export function sessionKcal(session: TrainingSession, weightKg: number): number {
  const def = getActivity(session.activityId);
  return def ? netActivityKcal(def.met, weightKg, session.durationMin) : 0;
}

/** Dauer aus Distanz über die Richtgeschwindigkeit. */
export function durationFromDistance(def: ActivityDef, km: number): number | null {
  if (!def.kmh) return null;
  return (km / def.kmh) * 60;
}

/** Passt eine Aktivität zum Haupttraining des Plans? */
export function matchesMainSession(activityId: string, session: TrainingSession): boolean {
  if (activityId === session.activityId) return true;
  const a = getActivity(activityId);
  const s = getActivity(session.activityId);
  return !!a && !!s && a.category === 'strength' && s.category === 'strength';
}

/** Eingabe für eine neue Aktivität (Store: logActivities). kcal = Netto-kcal. */
export interface ActivityDraft {
  activityId: string;
  name: string;
  durationMin: number;
  met?: number;
  kcal: number;
  role: ActivityRole;
}

export interface ResolvedActivity {
  entry: ActivityEntry;
  countsAsMain: boolean;
  /** kcal, die dem Tagesziel gutgeschrieben werden (vor Credit-Faktor). */
  extraKcal: number;
}

/** Rollen auflösen: Haupttraining (zählt nicht extra) vs. Extra-Sport (kommt obendrauf). */
export function resolveActivityRoles(activities: ActivityEntry[], dayType: DayType, session: TrainingSession): ResolvedActivity[] {
  const sorted = [...activities].sort((a, b) => a.createdAt - b.createdAt);
  let mainUsed = sorted.some((a) => a.role === 'main');
  return sorted.map((entry) => {
    let countsAsMain = false;
    if (entry.role === 'main') countsAsMain = true;
    else if (entry.role === 'auto' && dayType === 'training' && !mainUsed && matchesMainSession(entry.activityId, session)) {
      countsAsMain = true;
      mainUsed = true;
    }
    return { entry, countsAsMain, extraKcal: countsAsMain ? 0 : Math.max(0, entry.kcal) };
  });
}
