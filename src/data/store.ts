// App-State + Actions + Persistenz. Einzige Schreibstelle für Nutzerdaten (CLAUDE.md §2, Regel 6).
// Jede Action aktualisiert den State unveränderlich und speichert die geänderten Datensätze sofort.
import type {
  ActivityEntry, AppData, AutopilotAdjustment, AutopilotState, DayRecord, DayType, Equipment, Food, FoodEntry,
  Goals, ISODate, LogEntry, MealSlot, PhaseId, PlannedSession, Profile, Settings, SyncMeta, TrainingPlan, WeighIn,
} from '../types';
import { todayISO } from '../core/dates';
import { uuid } from '../core/ids';
import { getCatalogFood } from '../core/catalog';
import { DEFAULT_AI_MODEL } from '../core/constants';
import { createDemoData } from '../core/demo';
import {
  copyCatalogFood, lastPortions, makeFoodEntry, newFood, nutritionChanged, recalcEntryFromFood, quickPortion, recipeToDraft, rescaleEntry,
  cleanFoodDraft, type EntryAmount, type FoodDraft, type FoodLogItem, type FoodRef, type RecipeDraft,
} from '../core/foods';
import { activityName, metFor, plannedSessionKcal, type ActivityDraft } from '../core/activities';
import { applyPhaseDefaults, calcWeight, dayTypeFor, defaultAutopilot, defaultGoals, defaultPlan, planDayType } from '../core/targets';
import { resetAutopilot, runAutopilot, undoLastAdjustment } from '../core/autopilot';
import { buildExport, EMPTY_DATA, mergeAppData, replaceAppData, upgradeData, type ExportFile, type ImportSummary } from '../core/sync';
import { COLLECTIONS, DOCS, MemoryAdapter, openStorage, type StorageAdapter, type StorageKind, type WriteBatch } from './db';
import { hasApiKey, saveApiKey } from './secrets';

export interface StoreState {
  ready: boolean;
  data: AppData;
  storage: StorageKind;
  /** navigator.storage.persisted(): null = unbekannt/nicht unterstützt. */
  persisted: boolean | null;
  hasApiKey: boolean;
  saveError: string | null;
  /** Ergebnis des Autopilot-Checks beim Start (Hinweis auf „Heute“), bis er weggeklickt wird. */
  autopilotNotice: AutopilotAdjustment | null;
}

type Listener = () => void;

let state: StoreState = {
  ready: false,
  data: { ...EMPTY_DATA },
  storage: 'memory',
  persisted: null,
  hasApiKey: false,
  saveError: null,
  autopilotNotice: null,
};
const listeners = new Set<Listener>();
let adapter: StorageAdapter = new MemoryAdapter();
let queue: Promise<void> = Promise.resolve();
let channel: BroadcastChannel | null = null;
const tabId = uuid();

/** Uhr – in Tests austauschbar. */
export const clock = {
  now: (): number => Date.now(),
  today: (): ISODate => todayISO(),
};

export const getState = (): StoreState => state;

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function setState(patch: Partial<StoreState>): void {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

function enqueue(job: () => Promise<void>): Promise<void> {
  queue = queue
    .then(job)
    .then(() => {
      if (state.saveError) setState({ saveError: null });
      channel?.postMessage({ type: 'changed', from: tabId });
    })
    .catch((e: unknown) => {
      console.error('Speichern fehlgeschlagen', e);
      setState({ saveError: e instanceof Error ? e.message : String(e) });
    });
  return queue;
}

/** Wartet, bis alle ausstehenden Schreibvorgänge erledigt sind (Tests, vor Export). */
export const flush = (): Promise<void> => queue;

// ---------------------------------------------------------------- Änderungen anwenden

type Changes = Partial<{ foods: Food[]; entries: LogEntry[]; weighIns: WeighIn[]; days: DayRecord[] }> &
  Partial<{ profile: Profile | null; goals: Goals | null; plan: TrainingPlan | null; autopilot: AutopilotState | null; settings: Settings | null }>;

function upsert<T extends SyncMeta>(list: T[], changed: T[] | undefined): T[] {
  if (!changed?.length) return list;
  const byId = new Map(changed.map((r) => [r.id, r]));
  const out = list.map((r) => byId.get(r.id) ?? r);
  const known = new Set(list.map((r) => r.id));
  for (const r of byId.values()) if (!known.has(r.id)) out.push(r);
  return out;
}

function commit(changes: Changes, extra: Partial<StoreState> = {}): void {
  const d = state.data;
  const has = (k: keyof Changes) => Object.prototype.hasOwnProperty.call(changes, k);
  const data: AppData = {
    foods: upsert(d.foods, changes.foods),
    entries: upsert(d.entries, changes.entries),
    weighIns: upsert(d.weighIns, changes.weighIns),
    days: upsert(d.days, changes.days),
    profile: has('profile') ? changes.profile ?? null : d.profile,
    goals: has('goals') ? changes.goals ?? null : d.goals,
    plan: has('plan') ? changes.plan ?? null : d.plan,
    autopilot: has('autopilot') ? changes.autopilot ?? null : d.autopilot,
    settings: has('settings') ? changes.settings ?? null : d.settings,
  };
  const batch: WriteBatch = { records: {}, docs: {} };
  for (const c of COLLECTIONS) if (changes[c]?.length) batch.records![c] = changes[c];
  for (const k of DOCS) if (has(k)) batch.docs![k] = changes[k] ?? null;
  setState({ data, ...extra });
  void enqueue(() => adapter.write(batch));
}

function replaceEverything(data: AppData, extra: Partial<StoreState> = {}): Promise<void> {
  setState({ data, ...extra });
  return enqueue(() => adapter.replaceAll(data));
}

// ---------------------------------------------------------------- Start

export interface InitOptions {
  adapter?: StorageAdapter;
  /** Autopilot-Check beim Start (Standard: ja). */
  autopilot?: boolean;
}

export async function initStore(opts: InitOptions = {}): Promise<void> {
  adapter = opts.adapter ?? (await openStorage());
  let data: AppData;
  try {
    data = await adapter.loadAll();
  } catch (e) {
    console.error('Laden fehlgeschlagen', e);
    data = { ...EMPTY_DATA };
    state = { ...state, saveError: 'Gespeicherte Daten konnten nicht geladen werden.' };
  }
  // Ältere gespeicherte Formate (z. B. Wochenplan aus Schema 1) einmalig umwandeln und zurückschreiben
  const upgraded = upgradeData(data);
  if (upgraded.changed.length) {
    data = upgraded.data;
    const docs: WriteBatch['docs'] = {};
    for (const k of upgraded.changed) docs[k] = data[k] as never;
    void enqueue(() => adapter.write({ docs }));
  }
  setState({ ready: true, data, storage: adapter.kind, hasApiKey: hasApiKey() });

  if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined' && !channel) {
    channel = new BroadcastChannel('makropilot');
    channel.onmessage = (ev: MessageEvent) => {
      if (ev.data?.type === 'changed' && ev.data.from !== tabId) void reloadFromStorage();
    };
  }
  if (typeof navigator !== 'undefined' && navigator.storage?.persisted) {
    navigator.storage.persisted().then((p) => setState({ persisted: p }), () => undefined);
  }
  if (opts.autopilot !== false) checkAutopilot();
}

/** Daten neu laden (z. B. nachdem ein anderer Tab gespeichert hat). */
export function reloadFromStorage(): Promise<void> {
  return enqueue(async () => {
    const data = upgradeData(await adapter.loadAll()).data;
    setState({ data });
  });
}

/** Browser bitten, die Daten nicht automatisch zu löschen. */
export async function requestPersistence(): Promise<boolean | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) return null;
  try {
    const ok = await navigator.storage.persist();
    setState({ persisted: ok });
    return ok;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- Onboarding & Profil

export interface OnboardingInput {
  profile: Omit<Profile, 'updatedAt'>;
  phase: PhaseId;
  plan?: Omit<TrainingPlan, 'updatedAt'>;
}

export function completeOnboarding(input: OnboardingInput): void {
  const now = clock.now();
  const today = clock.today();
  commit({
    profile: { ...input.profile, updatedAt: now },
    goals: defaultGoals(input.phase, today, now),
    plan: input.plan ? { ...input.plan, updatedAt: now } : defaultPlan(now),
    autopilot: state.data.autopilot ?? defaultAutopilot(now),
    settings: { onboardingDone: true, aiModel: state.data.settings?.aiModel ?? DEFAULT_AI_MODEL, updatedAt: now },
  });
  void requestPersistence();
}

export function loadDemoData(): Promise<void> {
  const data = createDemoData(clock.today(), clock.now());
  return replaceEverything(data, { autopilotNotice: null });
}

export function updateProfile(patch: Partial<Omit<Profile, 'updatedAt'>>): void {
  const cur = state.data.profile;
  if (!cur) return;
  commit({ profile: { ...cur, ...patch, updatedAt: clock.now() } });
}

export function updateGoals(patch: Partial<Omit<Goals, 'updatedAt'>>): void {
  const cur = state.data.goals;
  if (!cur) return;
  commit({ goals: { ...cur, ...patch, updatedAt: clock.now() } });
}

/** Phasenwechsel: Standardwerte der Phase, Startdatum heute; Autopilot-Korrektur bleibt (CLAUDE.md §4.4). */
export function changePhase(phase: PhaseId): void {
  const cur = state.data.goals ?? defaultGoals(phase, clock.today(), clock.now());
  commit({ goals: applyPhaseDefaults(cur, phase, clock.today(), clock.now()) });
}

export function updatePlan(patch: Partial<Omit<TrainingPlan, 'updatedAt'>>): void {
  const cur = state.data.plan ?? defaultPlan(clock.now());
  commit({ plan: { ...cur, ...patch, updatedAt: clock.now() } });
}

/** Tages-Datensatz (id = Datum) anlegen bzw. ändern. */
function patchDay(date: ISODate, patch: (cur: DayRecord) => Partial<DayRecord>): void {
  const now = clock.now();
  const existing = state.data.days.find((d) => d.id === date);
  const base: DayRecord = existing ? { ...existing, deleted: undefined } : { id: date, date, createdAt: now, updatedAt: now };
  commit({ days: [{ ...base, ...patch(base), updatedAt: now }] });
}

export const getDayRecord = (date: ISODate): DayRecord | undefined => state.data.days.find((d) => d.id === date && !d.deleted);

/** Tagestyp für ein Datum umschalten. Entspricht er wieder dem Plan, wird die Ausnahme entfernt. */
export function setDayType(date: ISODate, dayType: DayType): void {
  const plan = state.data.plan;
  if (!plan) return;
  const value = dayType === planDayType(plan, date) ? undefined : dayType;
  patchDay(date, () => ({ dayType: value }));
}

/** Geplante Einheit fällt an diesem Tag aus („Fällt aus“) bzw. findet doch statt („Doch machen“). */
export function setSessionSkipped(date: ISODate, sessionId: string, skipped: boolean): void {
  patchDay(date, (cur) => {
    const list = new Set(cur.skipped ?? []);
    if (skipped) list.add(sessionId);
    else list.delete(sessionId);
    return { skipped: list.size ? [...list] : undefined };
  });
}

/** „Erledigt“: geplante Einheit als Training eintragen (ersetzt die geplante Einheit, zählt nicht doppelt). */
export function completePlannedSession(date: ISODate, session: PlannedSession): ActivityEntry | null {
  const { profile, weighIns } = state.data;
  const weightKg = profile ? calcWeight({ profile, weighIns }, date) : 75;
  const [entry] = logActivities(date, [{
    activityId: session.activityId,
    name: activityName(session.activityId),
    durationMin: session.durationMin,
    met: metFor(session.activityId, session.intensity),
    intensity: session.intensity,
    kcal: plannedSessionKcal(session, weightKg),
    kcalManual: session.kcal != null || undefined,
    role: 'main',
    planSessionId: session.id,
  }]);
  if (entry && getDayRecord(date)?.skipped?.includes(session.id)) setSessionSkipped(date, session.id, false);
  return entry ?? null;
}

/** Schritte des Tages setzen (null = entfernen). */
export function setSteps(date: ISODate, steps: number | null): void {
  const value = steps != null && Number.isFinite(steps) && steps > 0 ? Math.min(199999, Math.round(steps)) : undefined;
  patchDay(date, () => ({ steps: value }));
}

/** Übung an einem Tag abhaken bzw. wieder entfernen (Training-Reiter). Liefert den neuen Zustand. */
export function toggleExerciseDone(date: ISODate, exerciseId: string): boolean {
  let done = false;
  patchDay(date, (cur) => {
    const list = new Set(cur.exercises ?? []);
    done = !list.has(exerciseId);
    if (done) list.add(exerciseId);
    else list.delete(exerciseId);
    return { exercises: list.size ? [...list] : undefined };
  });
  return done;
}

export function toggleDayType(date: ISODate): DayType | null {
  const plan = state.data.plan;
  if (!plan) return null;
  const next: DayType = dayTypeFor(date, plan, state.data.days) === 'training' ? 'rest' : 'training';
  setDayType(date, next);
  return next;
}

function patchSettings(patch: Partial<Omit<Settings, 'updatedAt'>>): void {
  const cur = state.data.settings ?? { onboardingDone: false, aiModel: DEFAULT_AI_MODEL, updatedAt: 0 };
  commit({ settings: { ...cur, ...patch, updatedAt: clock.now() } });
}

export const setAiModel = (aiModel: string): void => patchSettings({ aiModel });
export const setTrainingEquipment = (trainingEquipment: Equipment): void => patchSettings({ trainingEquipment });
export const setCoachPrefs = (text: string): void => patchSettings({ coachPrefs: text.trim().slice(0, 500) || undefined });

export function setApiKey(key: string | null): boolean {
  const ok = saveApiKey(key);
  setState({ hasApiKey: hasApiKey() });
  return ok;
}

// ---------------------------------------------------------------- Meine Lebensmittel

export const activeFoods = (): Food[] => state.data.foods.filter((f) => !f.deleted);

export function getFood(id: string): Food | undefined {
  return state.data.foods.find((f) => f.id === id);
}

export function createFood(draft: FoodDraft): Food {
  const food = newFood(draft, clock.now());
  commit({ foods: [food] });
  return food;
}

export interface UpdateFoodOptions {
  /** Bestehende Einträge mit den neuen Werten neu berechnen (CLAUDE.md §2, Regel 7). */
  recalcEntries?: boolean;
}

/** Wie viele aktive Einträge nutzen dieses Lebensmittel? */
export function entryCountForFood(foodId: string): number {
  return state.data.entries.filter((e) => e.kind === 'food' && e.foodId === foodId && !e.deleted).length;
}

export function updateFood(id: string, patch: Partial<FoodDraft>, opts: UpdateFoodOptions = {}): Food | null {
  const cur = getFood(id);
  if (!cur) return null;
  const now = clock.now();
  const merged = cleanFoodDraft({ ...cur, ...patch } as Food & FoodDraft);
  const next: Food = { ...cur, ...merged, aliases: merged.aliases ?? [], servings: merged.servings ?? [], id: cur.id, createdAt: cur.createdAt, updatedAt: now };
  const changes: Changes = { foods: [next] };

  if (nutritionChanged(cur, next)) {
    // Rezepte, die dieses Lebensmittel enthalten, neu berechnen (gleiche Werte überall).
    const foodsById = new Map(state.data.foods.map((f) => [f.id, f]));
    foodsById.set(next.id, next);
    const recipes: Food[] = [];
    for (const r of state.data.foods) {
      if (r.deleted || !r.recipe || r.id === next.id || !r.recipe.ingredients.some((i) => i.foodId === next.id)) continue;
      const d = recipeToDraft({ name: r.name, ingredients: r.recipe.ingredients, totalGrams: r.recipe.totalGrams, portions: r.recipe.portions, favorite: r.favorite, aliases: r.aliases }, foodsById);
      recipes.push({ ...r, per100: cleanFoodDraft(d).per100, updatedAt: now });
    }
    if (recipes.length) changes.foods = [next, ...recipes];
    if (opts.recalcEntries) {
      const updated = new Map(changes.foods!.map((f) => [f.id, f]));
      changes.entries = state.data.entries
        .filter((e): e is FoodEntry => e.kind === 'food' && !e.deleted && updated.has(e.foodId))
        .map((e) => recalcEntryFromFood(e, updated.get(e.foodId)!, now));
    }
  }
  commit(changes);
  return next;
}

export function setFoodDeleted(id: string, deleted: boolean): void {
  const cur = getFood(id);
  if (!cur) return;
  commit({ foods: [{ ...cur, deleted: deleted || undefined, updatedAt: clock.now() }] });
}

export function toggleFavorite(id: string): void {
  const cur = getFood(id);
  if (!cur) return;
  commit({ foods: [{ ...cur, favorite: !cur.favorite, updatedAt: clock.now() }] });
}

/** Eigene Kopie eines Katalogeintrags (existierende Kopie wird wiederverwendet). */
function findCatalogCopy(catalogId: string, foods: Food[] = state.data.foods): Food | undefined {
  return foods.find((f) => !f.deleted && f.catalogId === catalogId);
}

export function adoptCatalogFood(catalogId: string): Food | null {
  const existing = findCatalogCopy(catalogId);
  if (existing) return existing;
  const cat = getCatalogFood(catalogId);
  if (!cat) return null;
  const food = copyCatalogFood(cat, clock.now());
  commit({ foods: [food] });
  return food;
}

export function saveRecipe(draft: RecipeDraft, existingId?: string): Food {
  const foodsById = new Map(state.data.foods.map((f) => [f.id, f]));
  const fd = recipeToDraft(draft, foodsById);
  if (existingId) {
    const cur = getFood(existingId);
    if (cur) return updateFood(existingId, { ...fd, source: cur.source === 'recipe' ? 'recipe' : cur.source })!;
  }
  return createFood(fd);
}

// ---------------------------------------------------------------- Tagebuch

/** Mehrere Einträge auf einmal (Vorschau, Coach-Vorschlag). Neue Lebensmittel landen in „Meine Lebensmittel“. */
export function logFoods(date: ISODate, meal: MealSlot, items: FoodLogItem[]): FoodEntry[] {
  const now = clock.now();
  const foods = new Map(state.data.foods.map((f) => [f.id, f]));
  const touched = new Map<string, Food>();
  const entries: FoodEntry[] = [];

  const resolve = (ref: FoodRef): Food | null => {
    if ('mine' in ref) return touched.get(ref.mine) ?? foods.get(ref.mine) ?? null;
    if ('catalog' in ref) {
      const copy = [...touched.values()].find((f) => f.catalogId === ref.catalog) ?? findCatalogCopy(ref.catalog);
      if (copy) return touched.get(copy.id) ?? copy;
      const cat = getCatalogFood(ref.catalog);
      return cat ? copyCatalogFood(cat, now) : null;
    }
    return newFood(ref.draft, now);
  };

  for (const item of items) {
    const food = resolve(item.food);
    if (!food || !(item.grams > 0)) continue;
    const bumped: Food = { ...food, useCount: (food.useCount ?? 0) + 1, lastUsedAt: now, updatedAt: now };
    touched.set(food.id, bumped);
    entries.push(makeFoodEntry(bumped, date, meal, item, now));
  }
  if (entries.length) commit({ foods: [...touched.values()], entries });
  return entries;
}

/** „Mit einem Tipp“: Menge wie zuletzt eintragen (beim ersten Mal die Standardportion). */
export function quickAdd(foodId: string, date: ISODate, meal: MealSlot): FoodEntry | null {
  const food = getFood(foodId);
  if (!food || food.deleted) return null;
  const { amount, unit, grams } = quickPortion(food, lastPortions(state.data.entries).get(foodId));
  return logFoods(date, meal, [{ food: { mine: foodId }, amount, unit, grams }])[0] ?? null;
}

export function updateFoodEntry(id: string, patch: Partial<EntryAmount> & { meal?: MealSlot; date?: ISODate }): void {
  const cur = state.data.entries.find((e): e is FoodEntry => e.id === id && e.kind === 'food');
  if (!cur) return;
  const now = clock.now();
  let next: FoodEntry = cur;
  if (patch.grams != null || patch.amount != null || patch.unit != null) {
    next = rescaleEntry(cur, { amount: patch.amount ?? cur.amount, unit: patch.unit ?? cur.unit, grams: patch.grams ?? cur.grams }, now);
  }
  next = { ...next, meal: patch.meal ?? next.meal, date: patch.date ?? next.date, updatedAt: now };
  commit({ entries: [next] });
}

export function logActivities(date: ISODate, items: ActivityDraft[]): ActivityEntry[] {
  const now = clock.now();
  const entries: ActivityEntry[] = items
    .filter((a) => a.durationMin > 0)
    .map((a, i) => ({
      id: uuid(), createdAt: now + i, updatedAt: now + i, kind: 'activity', date,
      activityId: a.activityId, name: a.name.trim() || 'Aktivität', durationMin: Math.round(a.durationMin),
      met: a.met, intensity: a.intensity, kcal: Math.max(0, Math.round(a.kcal)), kcalManual: a.kcalManual || undefined,
      role: a.role, planSessionId: a.planSessionId,
    }));
  if (entries.length) commit({ entries });
  return entries;
}

export function updateActivity(id: string, patch: Partial<ActivityDraft>): void {
  const cur = state.data.entries.find((e): e is ActivityEntry => e.id === id && e.kind === 'activity');
  if (!cur) return;
  const next: ActivityEntry = { ...cur, ...patch, kind: 'activity', updatedAt: clock.now() };
  next.kcal = Math.max(0, Math.round(next.kcal));
  next.durationMin = Math.max(1, Math.round(next.durationMin));
  commit({ entries: [next] });
}

/** Einträge löschen (Tombstone) bzw. wiederherstellen (für „Rückgängig“). */
export function setEntriesDeleted(ids: string[], deleted: boolean): void {
  const set = new Set(ids);
  const now = clock.now();
  const changed = state.data.entries.filter((e) => set.has(e.id)).map((e) => ({ ...e, deleted: deleted || undefined, updatedAt: now }));
  if (changed.length) commit({ entries: changed });
}

/** Eine Mahlzeit von einem Tag auf einen anderen kopieren. */
export function copyMeal(fromDate: ISODate, meal: MealSlot, toDate: ISODate, toMeal: MealSlot = meal): FoodEntry[] {
  const now = clock.now();
  const source = state.data.entries.filter((e): e is FoodEntry => e.kind === 'food' && !e.deleted && e.date === fromDate && e.meal === meal);
  const copies = source.map((e, i) => ({ ...e, id: uuid(), date: toDate, meal: toMeal, createdAt: now + i, updatedAt: now + i }));
  if (copies.length) commit({ entries: copies });
  return copies;
}

// ---------------------------------------------------------------- Gewicht

/** Höchstens eine Wiegung pro Tag: gleiche Datum ersetzt (CLAUDE.md §3.4). */
export function saveWeighIn(date: ISODate, weightKg: number, note?: string): WeighIn {
  const now = clock.now();
  const existing = state.data.weighIns.find((w) => w.date === date && !w.deleted);
  const w: WeighIn = existing
    ? { ...existing, weightKg, note: note?.trim() || undefined, updatedAt: now }
    : { id: uuid(), createdAt: now, updatedAt: now, date, weightKg, note: note?.trim() || undefined };
  commit({ weighIns: [w] });
  return w;
}

export function setWeighInDeleted(id: string, deleted: boolean): void {
  const cur = state.data.weighIns.find((w) => w.id === id);
  if (!cur) return;
  if (!deleted && state.data.weighIns.some((w) => w.id !== id && w.date === cur.date && !w.deleted)) return;
  commit({ weighIns: [{ ...cur, deleted: deleted || undefined, updatedAt: clock.now() }] });
}

// ---------------------------------------------------------------- Autopilot

/** Wöchentlicher Check (beim Start). Liefert die neue Anpassung, falls eine protokolliert wurde. */
export function checkAutopilot(): AutopilotAdjustment | null {
  const { profile, goals, plan, autopilot, weighIns, settings } = state.data;
  if (!profile || !goals || !plan || !autopilot || !settings?.onboardingDone) return null;
  const res = runAutopilot({ profile, goals, plan, autopilot, weighIns, today: clock.today() }, clock.now());
  if (res.state !== autopilot) commit({ autopilot: res.state }, { autopilotNotice: res.applied });
  return res.applied;
}

export function setAutopilotEnabled(enabled: boolean): void {
  const cur = state.data.autopilot ?? defaultAutopilot(clock.now());
  commit({ autopilot: { ...cur, enabled, updatedAt: clock.now() } });
  if (enabled) checkAutopilot();
}

export function undoAutopilot(): void {
  const cur = state.data.autopilot;
  if (!cur) return;
  const next = undoLastAdjustment(cur, clock.now());
  if (next !== cur) commit({ autopilot: next }, { autopilotNotice: null });
}

export function resetAutopilotCorrection(): void {
  const cur = state.data.autopilot;
  if (!cur) return;
  commit({ autopilot: resetAutopilot(cur, clock.today(), clock.now()) }, { autopilotNotice: null });
}

export function dismissAutopilotNotice(): void {
  setState({ autopilotNotice: null });
}

// ---------------------------------------------------------------- Export / Import

export function exportData(): ExportFile {
  return buildExport(state.data, clock.now());
}

export type ImportMode = 'merge' | 'replace';

export async function importData(file: ExportFile, mode: ImportMode): Promise<ImportSummary | null> {
  const now = clock.now();
  if (mode === 'replace') {
    await replaceEverything(replaceAppData(file.data, now), { autopilotNotice: null });
    checkAutopilot(); // fällige Wochenprüfung wie beim App-Start
    return null;
  }
  const { data, summary } = mergeAppData(state.data, file.data, now);
  await replaceEverything(data);
  checkAutopilot();
  return summary;
}

/** Alles löschen (danach erscheint wieder das Onboarding). */
export function resetAllData(): Promise<void> {
  return replaceEverything({ ...EMPTY_DATA }, { autopilotNotice: null });
}

/** Nur für Tests: Zustand zurücksetzen. */
export function __resetForTests(): void {
  state = { ready: false, data: { ...EMPTY_DATA }, storage: 'memory', persisted: null, hasApiKey: false, saveError: null, autopilotNotice: null };
  listeners.clear();
  adapter = new MemoryAdapter();
  queue = Promise.resolve();
}
