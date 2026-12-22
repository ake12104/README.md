// Reine Helfer rund um „Meine Lebensmittel“ und Einträge (Kopien, Bereinigung, Snapshots).
import type { BaseUnit, CatalogFood, Food, FoodEntry, FoodSource, ISODate, LogEntry, MealSlot, Nutrients, RecipeIngredient, RecipeInfo, Serving } from '../types';
import { uuid } from './ids';
import { buildFoodCandidates, matchCandidates, normalizeText } from './matching';
import { recipePer100, resolveAmountToGrams, round, roundNutrients, scaleNutrients } from './nutrition';

/** Eingabe zum Anlegen eines Lebensmittels (Metadaten ergänzt der Store). */
export interface FoodDraft {
  name: string;
  brand?: string;
  aliases?: string[];
  baseUnit: BaseUnit;
  per100: Nutrients;
  servings?: Serving[];
  defaultServing?: string;
  source: FoodSource;
  catalogId?: string;
  barcode?: string;
  favorite?: boolean;
  recipe?: RecipeInfo;
}

const nonNeg = (x: number | undefined): number | undefined => (x == null || !Number.isFinite(x) ? undefined : Math.max(0, x));

export function cleanPer100(n: Nutrients): Nutrients {
  const out: Nutrients = {
    kcal: round(nonNeg(n.kcal) ?? 0, 0),
    protein: round(nonNeg(n.protein) ?? 0, 1),
    carbs: round(nonNeg(n.carbs) ?? 0, 1),
    fat: round(nonNeg(n.fat) ?? 0, 1),
  };
  const fiber = nonNeg(n.fiber);
  const sugar = nonNeg(n.sugar);
  const salt = nonNeg(n.salt);
  if (fiber != null) out.fiber = round(fiber, 1);
  if (sugar != null) out.sugar = round(sugar, 1);
  if (salt != null) out.salt = round(salt, 2);
  return out;
}

/** Leere/ungültige Portionen entfernen, doppelte Bezeichnungen zusammenfassen. */
export function cleanServings(servings: Serving[] | undefined): Serving[] {
  const seen = new Set<string>();
  const out: Serving[] = [];
  for (const s of servings ?? []) {
    const label = s.label.trim();
    const grams = round(Number(s.grams), 1);
    const key = normalizeText(label);
    if (!label || !(grams > 0) || seen.has(key)) continue;
    seen.add(key);
    out.push({ label, grams });
  }
  return out;
}

export function cleanAliases(aliases: string[] | undefined, name: string): string[] {
  const own = normalizeText(name);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const a of aliases ?? []) {
    const v = a.trim().toLowerCase();
    const key = normalizeText(v);
    if (!v || key === own || seen.has(key)) continue;
    seen.add(key);
    out.push(v);
  }
  return out;
}

/** Felder eines Entwurfs bereinigen (Name, Werte, Portionen, Standardportion). */
export function cleanFoodDraft<T extends FoodDraft>(d: T): T {
  const name = d.name.trim().replace(/\s+/g, ' ') || 'Unbenannt';
  const servings = cleanServings(d.servings);
  const defaultServing = d.defaultServing && servings.some((s) => s.label === d.defaultServing) ? d.defaultServing : undefined;
  const brand = d.brand?.trim() || undefined;
  const barcode = d.barcode?.trim() || undefined;
  return { ...d, name, brand, barcode, per100: cleanPer100(d.per100), servings, defaultServing, aliases: cleanAliases(d.aliases, name) };
}

export function newFood(draft: FoodDraft, now: number): Food {
  const d = cleanFoodDraft(draft);
  return {
    id: uuid(),
    createdAt: now,
    updatedAt: now,
    name: d.name,
    brand: d.brand,
    aliases: d.aliases ?? [],
    baseUnit: d.baseUnit,
    per100: d.per100,
    servings: d.servings ?? [],
    defaultServing: d.defaultServing,
    source: d.source,
    catalogId: d.catalogId,
    barcode: d.barcode,
    favorite: d.favorite ?? false,
    recipe: d.recipe,
    useCount: 0,
  };
}

/** Katalogeintrag als eigene, korrigierbare Kopie übernehmen. */
export function copyCatalogFood(cat: CatalogFood, now: number): Food {
  return newFood({
    name: cat.name,
    aliases: [...cat.aliases],
    baseUnit: cat.baseUnit,
    per100: { ...cat.per100 },
    servings: cat.servings.map((s) => ({ ...s })),
    defaultServing: cat.defaultServing,
    source: 'catalog',
    catalogId: cat.id,
  }, now);
}

/** Hauptportion: Standardportion, sonst erste Portion. */
export function mainServing(food: Pick<Food, 'servings' | 'defaultServing'>): Serving | undefined {
  return (food.defaultServing && food.servings.find((s) => s.label === food.defaultServing)) || food.servings[0];
}

/** Menge für „mit einem Tipp hinzufügen“: 1 Portion, sonst 100 g/ml. */
export function defaultPortion(food: Pick<Food, 'servings' | 'defaultServing' | 'baseUnit'>): { amount: number; unit: string; grams: number } {
  const s = mainServing(food);
  return s ? { amount: 1, unit: s.label, grams: s.grams } : { amount: 100, unit: food.baseUnit, grams: 100 };
}

/** Zuletzt eingetragene Menge eines Lebensmittels („Menge wie zuletzt“). */
export interface LastPortion {
  amount: number;
  unit: string;
  grams: number;
  /** createdAt des Eintrags */
  at: number;
}

/** Jüngster Eintrag je Lebensmittel (nachträglich korrigierte Mengen zählen, gelöschte nicht). */
export function lastPortions(entries: readonly LogEntry[]): Map<string, LastPortion> {
  const out = new Map<string, LastPortion>();
  for (const e of entries) {
    if (e.kind !== 'food' || e.deleted || !(e.grams > 0)) continue;
    const cur = out.get(e.foodId);
    if (!cur || e.createdAt > cur.at) out.set(e.foodId, { amount: e.amount, unit: e.unit, grams: e.grams, at: e.createdAt });
  }
  return out;
}

/** Menge fürs Schnell-Hinzufügen: wie zuletzt (mit den aktuellen Portionsgrößen), sonst Standardportion. */
export function quickPortion(food: Pick<Food, 'servings' | 'defaultServing' | 'baseUnit'>, last?: LastPortion | null): EntryAmount & { fromLast: boolean } {
  if (last && last.amount > 0) {
    const per = gramsPerUnit(food, last.unit);
    return { amount: last.amount, unit: last.unit, grams: per != null ? last.amount * per : last.grams, fromLast: true };
  }
  return { ...defaultPortion(food), fromLast: false };
}

/** Ein Lebensmittel für einen Eintrag: vorhandenes eigenes, Katalog (wird beim Eintragen kopiert) oder neuer Entwurf. */
export type FoodRef = { mine: string } | { catalog: string } | { draft: FoodDraft };

export interface FoodLogItem {
  food: FoodRef;
  amount: number;
  unit: string;
  grams: number;
}

export interface EntryAmount {
  amount: number;
  unit: string;
  grams: number;
}

export function makeFoodEntry(food: Food, date: ISODate, meal: MealSlot, amt: EntryAmount, now: number): FoodEntry {
  return {
    id: uuid(),
    createdAt: now,
    updatedAt: now,
    kind: 'food',
    date,
    meal,
    foodId: food.id,
    name: food.brand ? `${food.name} (${food.brand})` : food.name,
    amount: amt.amount,
    unit: amt.unit,
    grams: round(amt.grams, 1),
    nutrients: roundNutrients(scaleNutrients(food.per100, amt.grams)),
  };
}

/** Menge eines Eintrags ändern: Snapshot proportional skalieren (Werte bleiben die beim Eintragen gültigen). */
export function rescaleEntry(entry: FoodEntry, amt: EntryAmount, now: number): FoodEntry {
  const f = entry.grams > 0 ? amt.grams / entry.grams : 0;
  const n = entry.nutrients;
  const scaled: Nutrients = { kcal: n.kcal * f, protein: n.protein * f, carbs: n.carbs * f, fat: n.fat * f };
  if (n.fiber != null) scaled.fiber = n.fiber * f;
  if (n.sugar != null) scaled.sugar = n.sugar * f;
  if (n.salt != null) scaled.salt = n.salt * f;
  return { ...entry, amount: amt.amount, unit: amt.unit, grams: round(amt.grams, 1), nutrients: roundNutrients(scaled), updatedAt: now };
}

/** Eintrag mit den aktuellen Werten des Lebensmittels neu berechnen (nach einer Korrektur). */
export function recalcEntryFromFood(entry: FoodEntry, food: Food, now: number): FoodEntry {
  const grams = resolveAmountToGrams(food, entry.amount, entry.unit) ?? entry.grams;
  const name = food.brand ? `${food.name} (${food.brand})` : food.name;
  return { ...entry, name, grams: round(grams, 1), nutrients: roundNutrients(scaleNutrients(food.per100, grams)), updatedAt: now };
}

/** Hat sich etwas geändert, das die Nährwerte von Einträgen beeinflusst? */
export function nutritionChanged(a: Food, b: Food): boolean {
  const keys: (keyof Nutrients)[] = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'salt'];
  if (keys.some((k) => (a.per100[k] ?? null) !== (b.per100[k] ?? null))) return true;
  const sa = JSON.stringify(a.servings);
  const sb = JSON.stringify(b.servings);
  return sa !== sb || a.name !== b.name || a.brand !== b.brand;
}

export interface RecipeDraft {
  name: string;
  ingredients: RecipeIngredient[];
  /** Gesamtgewicht nach dem Zubereiten; leer = Summe der Zutaten. */
  totalGrams?: number | null;
  portions: number;
  favorite?: boolean;
  aliases?: string[];
}

/** Rezept als Food-Entwurf: per100 aus den Zutaten, Portion = Gesamtgewicht / Portionen. */
export function recipeToDraft(r: RecipeDraft, foodsById: Map<string, Pick<Food, 'per100'>>): FoodDraft {
  const ingredients = r.ingredients.filter((i) => i.grams > 0);
  const sum = ingredients.reduce((s, i) => s + i.grams, 0);
  const totalGrams = r.totalGrams && r.totalGrams > 0 ? r.totalGrams : sum;
  const portions = Math.max(1, Math.round(r.portions || 1));
  const per100 = recipePer100(ingredients, foodsById, totalGrams);
  const portionGrams = totalGrams / portions;
  return {
    name: r.name,
    aliases: r.aliases ?? [],
    baseUnit: 'g',
    per100,
    servings: portionGrams > 0 ? [{ label: 'Portion', grams: round(portionGrams, 1) }] : [],
    defaultServing: portionGrams > 0 ? 'Portion' : undefined,
    source: 'recipe',
    favorite: r.favorite ?? true,
    recipe: { ingredients: ingredients.map((i) => ({ ...i, grams: round(i.grams, 1) })), totalGrams: round(totalGrams, 1), portions },
  };
}

// ---------------------------------------------------------------- Suche (Meine Lebensmittel + Grundkatalog)

export interface FoodSearchHit {
  source: 'mine' | 'catalog';
  id: string;
  name: string;
  brand?: string;
  baseUnit: BaseUnit;
  per100: Nutrients;
  servings: Serving[];
  defaultServing?: string;
  isRecipe: boolean;
  favorite: boolean;
  score: number;
}

export const hitFromFood = (f: Food, score = 1): FoodSearchHit => ({
  source: 'mine', id: f.id, name: f.name, brand: f.brand, baseUnit: f.baseUnit, per100: f.per100,
  servings: f.servings, defaultServing: f.defaultServing, isRecipe: !!f.recipe, favorite: f.favorite, score,
});

export const hitFromCatalog = (c: CatalogFood, score = 1): FoodSearchHit => ({
  source: 'catalog', id: c.id, name: c.name, baseUnit: c.baseUnit, per100: c.per100,
  servings: c.servings, defaultServing: c.defaultServing, isRecipe: false, favorite: false, score,
});

/** Suchliste: ohne Begriff Favoriten/Zuletzt genutzt, sonst Fuzzy-Treffer (Meine Lebensmittel vor Katalog). */
export function searchFoods(foods: Food[], catalog: CatalogFood[], query: string, limit = 40): FoodSearchHit[] {
  const mine = foods.filter((f) => !f.deleted);
  if (!query.trim()) {
    const sorted = [...mine].sort(
      (a, b) => Number(b.favorite) - Number(a.favorite) || (b.lastUsedAt ?? 0) - (a.lastUsedAt ?? 0) || b.useCount - a.useCount || a.name.localeCompare(b.name, 'de'),
    );
    const out = sorted.slice(0, limit).map((f) => hitFromFood(f, 1));
    if (out.length < limit) {
      const copied = new Set(mine.map((f) => f.catalogId).filter(Boolean));
      for (const c of catalog) {
        if (out.length >= limit) break;
        if (!copied.has(c.id)) out.push(hitFromCatalog(c, 0));
      }
    }
    return out;
  }
  const byId = new Map(mine.map((f) => [f.id, f]));
  const catById = new Map(catalog.map((c) => [c.id, c]));
  const q = normalizeText(query);
  const candidates = buildFoodCandidates(foods, catalog);
  // Fuzzy-Treffer (ganze Wörter, Tippfehler) kombiniert mit Präfix-Treffern beim Tippen („mozz“ → Mozzarella)
  const fuzzy = new Map(matchCandidates(query, candidates, candidates.length).map((m) => [`${m.source}:${m.id}`, m.score]));
  return candidates
    .map((c) => {
      const bonus = c.source === 'mine' ? 0.03 : 0;
      const score = Math.max(prefixScore(q, c.terms) + (prefixScore(q, c.terms) > 0 ? bonus : 0), fuzzy.get(`${c.source}:${c.id}`) ?? 0);
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.c.name.length - b.c.name.length)
    .slice(0, limit)
    .map(({ c, score }) => {
      if (c.source === 'mine') {
        const f = byId.get(c.id);
        return f ? hitFromFood(f, score) : null;
      }
      const cat = catById.get(c.id);
      return cat ? hitFromCatalog(cat, score) : null;
    })
    .filter((h): h is FoodSearchHit => h !== null);
}

/** Präfix-/Teilwort-Treffer für die Suche beim Tippen (0 = kein Treffer). */
function prefixScore(q: string, terms: { text: string; weight: number }[]): number {
  if (q.length < 2) return 0;
  let best = 0;
  for (const t of terms) {
    let s = 0;
    if (t.text === q) s = 1;
    else if (t.text.startsWith(q)) s = 0.9;
    else if (t.text.split(' ').some((w) => w.startsWith(q))) s = 0.86;
    else if (q.length >= 3 && t.text.includes(q)) s = 0.75;
    best = Math.max(best, s * t.weight);
  }
  return best;
}

/** Einheiten-Auswahl für ein Lebensmittel: Portionen + Basiseinheit (+ aktuelle, falls unbekannt). */
export function unitOptions(food: Pick<Food, 'servings' | 'baseUnit'>, current?: string): string[] {
  const units = [...food.servings.map((s) => s.label), food.baseUnit];
  if (current && !units.some((u) => u.toLowerCase() === current.toLowerCase())) units.push(current);
  return units;
}

/** Gramm pro Einheit (Portion, g/ml) – null, wenn unbekannt. */
export function gramsPerUnit(food: Pick<Food, 'servings' | 'baseUnit'>, unit: string): number | null {
  return resolveAmountToGrams(food, 1, unit);
}

/** Einheit wechseln und die Menge so umrechnen, dass die Grammzahl gleich bleibt. */
export function convertAmount(food: Pick<Food, 'servings' | 'baseUnit'>, grams: number, unit: string): EntryAmount {
  const per = gramsPerUnit(food, unit);
  if (!per) return { amount: round(grams, 0), unit: food.baseUnit, grams };
  const isBase = per === 1;
  const amount = isBase ? round(grams, 0) : Math.max(0.25, Math.round((grams / per) * 4) / 4);
  return { amount, unit, grams: amount * per };
}

// ---------------------------------------------------------------- Etikett (KI-Vertrag NutritionLabel, CLAUDE.md §8)

export interface LabelLike {
  name: string;
  brand: string | null;
  baseUnit: BaseUnit;
  per100: { kcal: number; protein: number; carbs: number; fat: number; fiber: number | null; sugar: number | null; salt: number | null };
  servingLabel: string | null;
  servingGrams: number | null;
}

export function draftFromLabel(l: LabelLike): FoodDraft {
  const opt = (v: number | null) => (v == null ? undefined : v);
  const hasServing = !!(l.servingLabel && l.servingGrams && l.servingGrams > 0);
  return {
    name: l.name,
    brand: l.brand ?? undefined,
    baseUnit: l.baseUnit,
    per100: { kcal: l.per100.kcal, protein: l.per100.protein, carbs: l.per100.carbs, fat: l.per100.fat, fiber: opt(l.per100.fiber), sugar: opt(l.per100.sugar), salt: opt(l.per100.salt) },
    servings: hasServing ? [{ label: l.servingLabel!, grams: l.servingGrams! }] : [],
    defaultServing: hasServing ? l.servingLabel! : undefined,
    source: 'label',
  };
}
