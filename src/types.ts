// Zentrale Datenstrukturen von MakroPilot – Single Source of Truth (siehe CLAUDE.md §3).
// Änderungen hier immer auch im Zod-Schema (core/sync.ts), in den Tests und in CLAUDE.md nachziehen.

/** Lokales Kalenderdatum 'YYYY-MM-DD'. */
export type ISODate = string;

/** Gemeinsame Felder aller synchronisierbaren Datensätze. */
export interface SyncMeta {
  id: string;
  createdAt: number;
  updatedAt: number;
  /** Tombstone: gelöscht, bleibt für den Geräte-Abgleich erhalten. */
  deleted?: boolean;
}

/** Nährwerte – je nach Kontext pro 100 g/ml oder absolut für einen Eintrag. */
export interface Nutrients {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  salt?: number;
}

export type MacroKey = 'protein' | 'carbs' | 'fat';

export type BaseUnit = 'g' | 'ml';

export interface Serving {
  label: string;
  /** Menge in der Basiseinheit des Lebensmittels (g oder ml). */
  grams: number;
}

export type FoodSource = 'catalog' | 'manual' | 'ai' | 'label' | 'off' | 'recipe' | 'import';

export interface RecipeIngredient {
  foodId: string;
  name: string;
  grams: number;
}

export interface RecipeInfo {
  ingredients: RecipeIngredient[];
  /** Gesamtgewicht des fertigen Rezepts (Standard: Summe der Zutaten). */
  totalGrams: number;
  portions: number;
}

/** Ein Eintrag in „Meine Lebensmittel“. */
export interface Food extends SyncMeta {
  name: string;
  brand?: string;
  aliases: string[];
  baseUnit: BaseUnit;
  per100: Nutrients;
  servings: Serving[];
  defaultServing?: string;
  source: FoodSource;
  catalogId?: string;
  barcode?: string;
  favorite: boolean;
  recipe?: RecipeInfo;
  useCount: number;
  lastUsedAt?: number;
}

/** Eintrag im schreibgeschützten Grundkatalog. */
export interface CatalogFood {
  id: string;
  name: string;
  aliases: string[];
  baseUnit: BaseUnit;
  per100: Nutrients;
  servings: Serving[];
  defaultServing?: string;
  category: 'dairy' | 'meat' | 'fish' | 'veggie_protein' | 'grains' | 'vegetables' | 'fruit' | 'fats_nuts' | 'sweets' | 'drinks' | 'meals' | 'supplements' | 'other';
}

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface FoodEntry extends SyncMeta {
  kind: 'food';
  date: ISODate;
  meal: MealSlot;
  foodId: string;
  name: string;
  amount: number;
  unit: string;
  grams: number;
  nutrients: Nutrients;
}

export type ActivityRole = 'auto' | 'main' | 'extra';

/** Intensität einer Einheit: Locker / Normal / Hart (skaliert den MET-Wert, CLAUDE.md §4.6). */
export type Intensity = 'light' | 'normal' | 'hard';

export interface ActivityEntry extends SyncMeta {
  kind: 'activity';
  date: ISODate;
  activityId: string;
  name: string;
  durationMin: number;
  met?: number;
  intensity?: Intensity;
  /** Netto-kcal über dem Grundumsatz. */
  kcal: number;
  /** kcal stammen von der Sportuhr (nicht aus MET geschätzt). */
  kcalManual?: boolean;
  role: ActivityRole;
  /** Verknüpfte Einheit aus dem Wochenplan („Erledigt“); sonst automatische Zuordnung. */
  planSessionId?: string;
}

export type LogEntry = FoodEntry | ActivityEntry;

export type DayType = 'training' | 'rest';

/** Pro-Tag-Daten; id = date. */
export interface DayRecord extends SyncMeta {
  date: ISODate;
  /** Manuell umgeschaltet; sonst gilt der Wochenplan. */
  dayType?: DayType;
  /** ids geplanter Einheiten, die an diesem Tag ausfallen („Fällt aus“). */
  skipped?: string[];
  /** Schritte des Tages (über der Alltags-Basis gibt es Extra-kcal, CLAUDE.md §4.5). */
  steps?: number;
  /** An diesem Tag abgehakte Übungen (ids aus core/exercises.ts) – für die Wochen-Abdeckung. */
  exercises?: string[];
}

export interface WeighIn extends SyncMeta {
  date: ISODate;
  weightKg: number;
  note?: string;
}

export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type BmrFormula = 'mifflin' | 'katch';

export interface Profile {
  sex: Sex;
  birthDate: ISODate;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  bodyFatPct: number | null;
  bmrFormula: BmrFormula;
  /** Typische Schritte pro Tag (Alltags-Basis); null/fehlt = aus der Alltagsaktivität. */
  stepBase?: number | null;
  updatedAt: number;
}

export type PhaseId = 'diet' | 'recomp' | 'maintain' | 'lean_bulk' | 'bulk';

export interface Goals {
  phase: PhaseId;
  phaseStartDate: ISODate;
  kcalOffsetPct: number;
  targetRatePctPerWeek: number;
  proteinPerKg: number;
  fatPerKg: number;
  trainingExtraCarbPct: number;
  extraActivityCreditPct: number;
  updatedAt: number;
}

/** Eine geplante Trainingseinheit im Wochenplan. */
export interface PlannedSession {
  /** Stabile id (für „Fällt aus“ und „Erledigt“). */
  id: string;
  activityId: string;
  durationMin: number;
  intensity: Intensity;
  /** Netto-kcal laut Sportuhr statt MET-Schätzung; null = schätzen. */
  kcal: number | null;
}

export interface TrainingPlan {
  /** Länge 7, Index 0 = Montag … 6 = Sonntag; leere Liste = Ruhetag. */
  days: PlannedSession[][];
  updatedAt: number;
}

export type AutopilotEventType = 'adjust' | 'hold' | 'reset';

export interface AutopilotAdjustment {
  id: string;
  date: ISODate;
  type: AutopilotEventType;
  actualKgPerWeek: number | null;
  targetKgPerWeek: number | null;
  deltaKcal: number;
  adjustBefore: number;
  adjustAfter: number;
  dataPoints: number;
  message: string;
  undone: boolean;
}

export interface AutopilotState {
  enabled: boolean;
  adjustKcal: number;
  lastCheckDate: ISODate | null;
  history: AutopilotAdjustment[];
  updatedAt: number;
}

export type Equipment = 'gym' | 'home' | 'body';

export interface Settings {
  onboardingDone: boolean;
  aiModel: string;
  /** Ausrüstungsfilter im Training-Reiter (Studio / Kurzhanteln / ohne Geräte). */
  trainingEquipment?: Equipment;
  /** Vorlieben und No-Gos für KI-Mahlzeitenvorschläge (Freitext, geht nur an die KI-Vorschläge). */
  coachPrefs?: string;
  updatedAt: number;
}

/** Komplette Nutzerdaten (In-Memory-Abbild der Datenbank). */
export interface AppData {
  foods: Food[];
  entries: LogEntry[];
  weighIns: WeighIn[];
  days: DayRecord[];
  profile: Profile | null;
  goals: Goals | null;
  plan: TrainingPlan | null;
  autopilot: AutopilotState | null;
  settings: Settings | null;
}

export type CollectionName = 'foods' | 'entries' | 'weighIns' | 'days';
export type DocName = 'profile' | 'goals' | 'plan' | 'autopilot' | 'settings';

export type SessionStatus = 'planned' | 'done' | 'skipped';

/** Stand einer geplanten Einheit an einem Tag (core/activities.ts). */
export interface SessionState {
  session: PlannedSession;
  status: SessionStatus;
  /** Geplante Netto-kcal (Uhr-Wert oder MET-Schätzung). */
  plannedKcal: number;
  /** Eingetragenes Training, das die Einheit ersetzt (status 'done'). */
  entry: ActivityEntry | null;
  /** kcal, die ins Trainingstag-Ziel eingehen: eingetragen ersetzt geplant, ausgefallen = 0. */
  kcal: number;
}

/** Berechnete Tagesziele (core/targets.ts). */
export interface DayTargets {
  date: ISODate;
  dayType: DayType;
  weightKg: number;
  bmr: number;
  pal: number;
  maintenance: number;
  /** Summe der Einheiten des Tages (geplant bzw. eingetragen, ohne ausgefallene). */
  trainingBonus: number;
  sessions: SessionState[];
  phaseOffsetKcal: number;
  autopilotKcal: number;
  floorKcal: number;
  floorActive: boolean;
  /** Ziel ohne Extra-Sport. */
  baseKcal: number;
  /** Gutgeschriebener Extra-Sport inkl. Schritte (nach Anteil extraActivityCreditPct). */
  extraActivityKcal: number;
  steps: number | null;
  stepBase: number;
  /** Netto-kcal der Schritte über der Basis (vor dem Anteil). */
  stepsKcal: number;
  /** Ziel inkl. Extra-Sport. */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  warnings: string[];
}
