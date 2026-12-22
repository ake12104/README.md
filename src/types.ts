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

export interface ActivityEntry extends SyncMeta {
  kind: 'activity';
  date: ISODate;
  activityId: string;
  name: string;
  durationMin: number;
  met?: number;
  /** Netto-kcal über dem Grundumsatz. */
  kcal: number;
  role: ActivityRole;
}

export type LogEntry = FoodEntry | ActivityEntry;

export type DayType = 'training' | 'rest';

/** Pro-Tag-Daten; id = date. */
export interface DayRecord extends SyncMeta {
  date: ISODate;
  dayType?: DayType;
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
  trainingKcalOverride: number | null;
  trainingExtraCarbPct: number;
  extraActivityCreditPct: number;
  updatedAt: number;
}

export interface TrainingSession {
  activityId: string;
  durationMin: number;
}

export interface TrainingPlan {
  /** Index 0 = Montag … 6 = Sonntag. */
  weekdays: boolean[];
  session: TrainingSession;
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

export interface Settings {
  onboardingDone: boolean;
  aiModel: string;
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

/** Berechnete Tagesziele (core/targets.ts). */
export interface DayTargets {
  date: ISODate;
  dayType: DayType;
  weightKg: number;
  bmr: number;
  pal: number;
  maintenance: number;
  trainingBonus: number;
  phaseOffsetKcal: number;
  autopilotKcal: number;
  floorKcal: number;
  floorActive: boolean;
  /** Ziel ohne Extra-Sport. */
  baseKcal: number;
  extraActivityKcal: number;
  /** Ziel inkl. Extra-Sport. */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  warnings: string[];
}
