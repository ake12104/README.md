// Zod-Validierung für Import-Dateien (lazy geladen, damit Zod nicht im Start-Bundle landet).
import { z } from 'zod';
import { APP_ID, migrateExport, type ExportFile } from './sync';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum muss YYYY-MM-DD sein');
const meta = { id: z.string().min(1), createdAt: z.number(), updatedAt: z.number(), deleted: z.boolean().optional() };
const num = z.number().min(0);

const nutrients = z.object({
  kcal: num, protein: num, carbs: num, fat: num,
  fiber: num.optional(), sugar: num.optional(), salt: num.optional(),
});

const serving = z.object({ label: z.string().min(1), grams: z.number().positive() });

const food = z.object({
  ...meta,
  name: z.string().min(1),
  brand: z.string().optional(),
  aliases: z.array(z.string()).default([]),
  baseUnit: z.enum(['g', 'ml']).default('g'),
  per100: nutrients,
  servings: z.array(serving).default([]),
  defaultServing: z.string().optional(),
  source: z.enum(['catalog', 'manual', 'ai', 'label', 'off', 'recipe', 'import']).default('import'),
  catalogId: z.string().optional(),
  barcode: z.string().optional(),
  favorite: z.boolean().default(false),
  recipe: z.object({
    ingredients: z.array(z.object({ foodId: z.string(), name: z.string(), grams: z.number().positive() })),
    totalGrams: z.number().positive(),
    portions: z.number().positive(),
  }).optional(),
  useCount: z.number().default(0),
  lastUsedAt: z.number().optional(),
});

const foodEntry = z.object({
  ...meta,
  kind: z.literal('food'),
  date: isoDate,
  meal: z.enum(['breakfast', 'lunch', 'dinner', 'snacks']),
  foodId: z.string(),
  name: z.string(),
  amount: z.number().min(0),
  unit: z.string(),
  grams: z.number().min(0),
  nutrients,
});

const activityEntry = z.object({
  ...meta,
  kind: z.literal('activity'),
  date: isoDate,
  activityId: z.string(),
  name: z.string(),
  durationMin: z.number().min(0),
  met: z.number().optional(),
  intensity: z.enum(['light', 'normal', 'hard']).optional(),
  kcal: z.number().min(0),
  kcalManual: z.boolean().optional(),
  role: z.enum(['auto', 'main', 'extra']).default('auto'),
  planSessionId: z.string().optional(),
});

const weighIn = z.object({ ...meta, date: isoDate, weightKg: z.number().positive().max(500), note: z.string().optional() });
const day = z.object({
  ...meta,
  date: isoDate,
  dayType: z.enum(['training', 'rest']).optional(),
  skipped: z.array(z.string()).optional(),
  steps: z.number().int().min(0).max(200000).optional(),
  exercises: z.array(z.string()).optional(),
});

const profile = z.object({
  sex: z.enum(['male', 'female']),
  birthDate: isoDate,
  heightCm: z.number().positive(),
  weightKg: z.number().positive(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
  bodyFatPct: z.number().nullable().default(null),
  bmrFormula: z.enum(['mifflin', 'katch']).default('mifflin'),
  stepBase: z.number().int().min(0).max(60000).nullable().optional(),
  updatedAt: z.number(),
});

const goals = z.object({
  phase: z.enum(['diet', 'recomp', 'maintain', 'lean_bulk', 'bulk']),
  phaseStartDate: isoDate,
  kcalOffsetPct: z.number(),
  targetRatePctPerWeek: z.number(),
  proteinPerKg: z.number(),
  fatPerKg: z.number(),
  /** Nur Schema 1 – wird beim Import in die Einheiten des Plans übernommen und entfernt. */
  trainingKcalOverride: z.number().nullable().optional(),
  trainingExtraCarbPct: z.number().default(100),
  extraActivityCreditPct: z.number().default(100),
  updatedAt: z.number(),
});

const plannedSession = z.object({
  id: z.string().min(1),
  activityId: z.string().min(1),
  durationMin: z.number().min(0).max(1440),
  intensity: z.enum(['light', 'normal', 'hard']).default('normal'),
  kcal: z.number().min(0).nullable().default(null),
});

const plan = z.union([
  z.object({ days: z.array(z.array(plannedSession)).length(7), updatedAt: z.number() }),
  // Schema 1: ein Haupttraining für alle Trainingstage (migrateExport wandelt um)
  z.object({
    weekdays: z.array(z.boolean()).length(7),
    session: z.object({ activityId: z.string(), durationMin: z.number().min(0) }),
    updatedAt: z.number(),
  }),
]);

const autopilot = z.object({
  enabled: z.boolean(),
  adjustKcal: z.number(),
  lastCheckDate: isoDate.nullable(),
  history: z.array(z.object({
    id: z.string(), date: isoDate, type: z.enum(['adjust', 'hold', 'reset']),
    actualKgPerWeek: z.number().nullable(), targetKgPerWeek: z.number().nullable(),
    deltaKcal: z.number(), adjustBefore: z.number(), adjustAfter: z.number(),
    dataPoints: z.number(), message: z.string(), undone: z.boolean(),
  })),
  updatedAt: z.number(),
});

const settings = z.object({
  onboardingDone: z.boolean(),
  aiModel: z.string(),
  trainingEquipment: z.enum(['gym', 'home', 'body']).optional(),
  coachPrefs: z.string().max(500).optional(),
  updatedAt: z.number(),
});

export const exportFileSchema = z.object({
  app: z.literal(APP_ID),
  schemaVersion: z.number().int().min(1),
  exportedAt: z.string(),
  data: z.object({
    foods: z.array(food).optional(),
    entries: z.array(z.discriminatedUnion('kind', [foodEntry, activityEntry])).optional(),
    weighIns: z.array(weighIn).optional(),
    days: z.array(day).optional(),
    profile: profile.nullable().optional(),
    goals: goals.nullable().optional(),
    plan: plan.nullable().optional(),
    autopilot: autopilot.nullable().optional(),
    settings: settings.nullable().optional(),
  }),
});

export type ValidationResult = { ok: true; file: ExportFile } | { ok: false; error: string };

/** JSON-Text → geprüfte, migrierte Exportdatei (oder verständliche Fehlermeldung). */
export function parseExportText(text: string): ValidationResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Die Datei ist kein gültiges JSON.' };
  }
  if (!raw || typeof raw !== 'object' || (raw as { app?: unknown }).app !== APP_ID) {
    return { ok: false, error: 'Das ist keine MakroPilot-Exportdatei.' };
  }
  const res = exportFileSchema.safeParse(raw);
  if (!res.success) {
    const first = res.error.issues[0];
    const where = first?.path?.length ? ` (bei ${first.path.join('.')})` : '';
    return { ok: false, error: `Ungültige Daten${where}: ${first?.message ?? 'unbekannter Fehler'}` };
  }
  try {
    return { ok: true, file: migrateExport(res.data as ExportFile) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
