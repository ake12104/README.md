// Coach: „Was soll ich noch essen?“ – 3 Vorschläge, die die Makro-Lücke schließen (CLAUDE.md §6).
import type { CatalogFood, DayTargets, Food, LogEntry, MealSlot, Nutrients } from '../types';
import { ZERO, scaleNutrients, sumNutrients, roundNutrients } from './nutrition';
import type { MealTemplate } from './meal-templates';

export type CoachMode = 'next' | 'rest';

export interface SuggestionItem {
  ref: { source: 'mine' | 'catalog'; id: string };
  name: string;
  grams: number;
  baseUnit: 'g' | 'ml';
  nutrients: Nutrients;
}

export interface MealSuggestion {
  id: string;
  title: string;
  minutes: number;
  items: SuggestionItem[];
  totals: Nutrients;
  remainingAfter: Nutrients;
  score: number;
}

export interface CoachResult {
  gap: Nutrients;
  mode: CoachMode;
  mealsLeft: number;
  suggestions: MealSuggestion[];
  note: string | null;
}

/** Ende der Zeitfenster der Hauptmahlzeiten (Minuten seit Mitternacht). */
const MEAL_WINDOWS: [MealSlot, number][] = [['breakfast', 10 * 60 + 30], ['lunch', 14 * 60 + 30], ['dinner', 21 * 60 + 30]];

export function defaultMealForTime(minutes: number): MealSlot {
  if (minutes < 10 * 60 + 30) return 'breakfast';
  if (minutes < 14 * 60 + 30) return 'lunch';
  if (minutes < 17 * 60 + 30) return 'snacks';
  if (minutes < 21 * 60 + 30) return 'dinner';
  return 'snacks';
}

/** Noch offene Hauptmahlzeiten (ohne Einträge und Zeitfenster nicht vorbei), mindestens 1. */
export function mealsLeft(entries: LogEntry[], minutes: number): number {
  const used = new Set(entries.filter((e) => e.kind === 'food' && !e.deleted).map((e) => (e.kind === 'food' ? e.meal : null)));
  const open = MEAL_WINDOWS.filter(([slot, end]) => !used.has(slot) && minutes < end).length;
  return Math.max(1, open);
}

export function eatenNutrients(entries: LogEntry[]): Nutrients {
  return sumNutrients(entries.filter((e) => e.kind === 'food' && !e.deleted).map((e) => (e.kind === 'food' ? e.nutrients : ZERO)));
}

export function remaining(targets: Pick<DayTargets, 'kcal' | 'protein' | 'carbs' | 'fat'>, eaten: Nutrients): Nutrients {
  return { kcal: targets.kcal - eaten.kcal, protein: targets.protein - eaten.protein, carbs: targets.carbs - eaten.carbs, fat: targets.fat - eaten.fat };
}

function positive(n: Nutrients): Nutrients {
  return { kcal: Math.max(0, n.kcal), protein: Math.max(0, n.protein), carbs: Math.max(0, n.carbs), fat: Math.max(0, n.fat) };
}

/** Fehlerfunktion: normierte Abweichungen, Überschreitung bzw. Protein-Unterschreitung ×1,5. */
export function fitError(t: Nutrients, gap: Nutrients): number {
  const kcalTol = Math.max(50, gap.kcal * 0.05);
  if (t.kcal > gap.kcal + kcalTol) return Number.POSITIVE_INFINITY;
  const rel = (v: number, target: number, scale: number) => (v - target) / Math.max(target, scale);
  let ep = rel(t.protein, gap.protein, 20);
  if (ep < 0) ep *= 1.5;
  let ec = rel(t.carbs, gap.carbs, 30);
  if (ec > 0) ec *= 1.5;
  let ef = rel(t.fat, gap.fat, 10);
  if (ef > 0) ef *= 1.5;
  let ek = rel(t.kcal, gap.kcal, 200);
  if (ek > 0) ek *= 1.5;
  return 2 * ep * ep + ec * ec + ef * ef + 1.5 * ek * ek;
}

interface ResolvedItem {
  ref: SuggestionItem['ref'];
  name: string;
  baseUnit: 'g' | 'ml';
  per100: Nutrients;
  values: number[];
}

function rangeValues(min: number, max: number, step: number): number[] {
  const out: number[] = [];
  const s = step > 0 ? step : 1;
  for (let v = min; v <= max + 1e-9; v += s) out.push(Math.round(v * 10) / 10);
  return out.length ? out : [min];
}

export interface CoachInput {
  targets: Pick<DayTargets, 'kcal' | 'protein' | 'carbs' | 'fat'>;
  eaten: Nutrients;
  foods: Food[];
  catalog: CatalogFood[];
  templates: MealTemplate[];
  slot: MealSlot;
  mode: CoachMode;
  mealsLeft: number;
  count?: number;
}

export function suggestMeals(input: CoachInput): CoachResult {
  const { foods, catalog, templates, slot, mode } = input;
  const left = Math.max(1, input.mealsLeft);
  const rest = remaining(input.targets, input.eaten);
  const divisor = mode === 'next' ? left : 1;
  const gap = positive({ kcal: rest.kcal / divisor, protein: rest.protein / divisor, carbs: rest.carbs / divisor, fat: rest.fat / divisor });
  const base = { gap: roundNutrients(gap), mode, mealsLeft: left };

  if (rest.kcal < 150) {
    const note = rest.kcal < -50
      ? `Du liegst ${Math.round(-rest.kcal)} kcal über deinem Ziel – für heute ist nichts mehr nötig. Wasser, Tee oder ein Spaziergang tun gut.`
      : rest.protein > 15
        ? `Fast am Ziel. Wenn noch Hunger da ist: etwas Proteinreiches mit wenig Kalorien (noch ${Math.round(rest.protein)} g Protein offen).`
        : 'Du hast dein Tagesziel praktisch erreicht – gut gemacht!';
    if (rest.kcal < 0 || rest.protein <= 15) return { ...base, suggestions: [], note };
  }

  const mineByCatalog = new Map<string, Food>();
  for (const f of foods) if (!f.deleted && f.catalogId && !mineByCatalog.has(f.catalogId)) mineByCatalog.set(f.catalogId, f);
  const catalogById = new Map(catalog.map((c) => [c.id, c]));

  type Candidate = { id: string; title: string; minutes: number; slots: MealSlot[]; items: ResolvedItem[]; primary: string };
  const candidates: Candidate[] = [];

  for (const t of templates) {
    const items: ResolvedItem[] = [];
    let ok = true;
    for (const it of t.items) {
      const mine = mineByCatalog.get(it.catalogId);
      const cat = catalogById.get(it.catalogId);
      if (!mine && !cat) {
        ok = false;
        break;
      }
      const src = mine ?? cat!;
      items.push({
        ref: mine ? { source: 'mine', id: mine.id } : { source: 'catalog', id: cat!.id },
        name: src.name,
        baseUnit: src.baseUnit,
        per100: src.per100,
        values: rangeValues(it.min, it.max, it.step),
      });
    }
    if (ok) candidates.push({ id: t.id, title: t.title, minutes: t.minutes, slots: t.slots, items, primary: t.items[0].catalogId });
  }

  // Eigene Rezepte und Favoriten als Ein-Zutat-Vorschläge
  const own = foods
    .filter((f) => !f.deleted && (f.recipe || f.favorite))
    .sort((a, b) => b.useCount - a.useCount)
    .slice(0, 8);
  for (const f of own) {
    const portion = f.recipe ? f.recipe.totalGrams / Math.max(1, f.recipe.portions) : (f.servings.find((s) => s.label === f.defaultServing) ?? f.servings[0])?.grams;
    if (!portion) continue;
    candidates.push({
      id: `own_${f.id}`,
      title: f.name,
      minutes: 2,
      slots: ['breakfast', 'lunch', 'dinner', 'snacks'],
      primary: `own_${f.id}`,
      items: [{ ref: { source: 'mine', id: f.id }, name: f.name, baseUnit: f.baseUnit, per100: f.per100, values: [0.5, 1, 1.5, 2].map((m) => Math.round(m * portion)) }],
    });
  }

  const scored: MealSuggestion[] = [];
  for (const cand of candidates) {
    let best: { score: number; grams: number[]; totals: Nutrients } | null = null;
    const per = cand.items.map((it) => it.values.map((g) => scaleNutrients(it.per100, g)));
    const idx = new Array(cand.items.length).fill(0);
    // Gitter-Suche über alle Mengenkombinationen
    for (;;) {
      const totals = sumNutrients(idx.map((k, j) => per[j][k]));
      const score = fitError(totals, gap);
      if (Number.isFinite(score) && totals.kcal > 0 && (!best || score < best.score)) {
        best = { score, grams: idx.map((k, j) => cand.items[j].values[k]), totals };
      }
      let j = 0;
      while (j < idx.length) {
        idx[j]++;
        if (idx[j] < cand.items[j].values.length) break;
        idx[j] = 0;
        j++;
      }
      if (j === idx.length) break;
    }
    if (!best) continue;
    const slotPenalty = cand.slots.includes(slot) ? 1 : 1.3;
    const items: SuggestionItem[] = cand.items
      .map((it, j) => ({ ref: it.ref, name: it.name, grams: best!.grams[j], baseUnit: it.baseUnit, nutrients: roundNutrients(scaleNutrients(it.per100, best!.grams[j])) }))
      .filter((it) => it.grams > 0);
    const totals = roundNutrients(best.totals);
    scored.push({
      id: cand.id,
      title: cand.title,
      minutes: cand.minutes,
      items,
      totals,
      remainingAfter: roundNutrients(remaining(input.targets, { kcal: input.eaten.kcal + totals.kcal, protein: input.eaten.protein + totals.protein, carbs: input.eaten.carbs + totals.carbs, fat: input.eaten.fat + totals.fat })),
      score: best.score * slotPenalty,
    });
  }

  scored.sort((a, b) => a.score - b.score);
  const picked: MealSuggestion[] = [];
  const usedPrimary = new Set<string>();
  const primaryOf = new Map(candidates.map((c) => [c.id, c.primary]));
  for (const s of scored) {
    const p = primaryOf.get(s.id) ?? s.id;
    if (usedPrimary.has(p)) continue;
    usedPrimary.add(p);
    picked.push(s);
    if (picked.length >= (input.count ?? 3)) break;
  }
  return { ...base, suggestions: picked, note: null };
}
