// Vorschau der Universal-Eingabe: erkannte Positionen bearbeiten, KI-Ergebnisse einbinden, in Einträge umwandeln.
// Regel „immer gleiche Werte“: Treffer in „Meine Lebensmittel“ nutzen stets die gespeicherten Werte (CLAUDE.md §8).
import type { ActivityEntry, ActivityRole, BaseUnit, CatalogFood, Food, Intensity, Nutrients, PlannedSession, Serving } from '../types';
import { getActivity, metFor, netActivityKcal, resolveDayActivities, type ActivityDraft } from './activities';
import { cleanFoodDraft, convertAmount, gramsPerUnit, type FoodDraft, type FoodLogItem, type FoodRef } from './foods';
import { buildFoodCandidates, matchCandidates, type MatchResult } from './matching';
import { roundNutrients, scaleNutrients } from './nutrition';
import type { ParsedFood, ParseResult } from './parser';

export interface FoodInfo {
  name: string;
  brand?: string;
  baseUnit: BaseUnit;
  per100: Nutrients;
  servings: Serving[];
  defaultServing?: string;
  /** Herkunft der Werte: eigene Kopie, Grundkatalog (wird übernommen), manuell neu, KI-Schätzung. */
  origin: 'mine' | 'catalog' | 'new' | 'ai';
}

export interface PreviewFood {
  kind: 'food';
  key: string;
  raw: string;
  query: string;
  ref: FoodRef | null;
  info: FoodInfo | null;
  amount: number;
  unit: string;
  grams: number;
  estimated: boolean;
  /** Menge wie beim letzten Eintrag (keine Menge angegeben). */
  fromLast?: boolean;
  confidence: 'high' | 'medium' | 'none';
  alternatives: MatchResult[];
  include: boolean;
}

export interface PreviewActivity {
  kind: 'activity';
  key: string;
  raw: string;
  activityId: string;
  name: string;
  durationMin: number;
  met: number;
  intensity: Intensity;
  kcal: number;
  /** kcal laut Sportuhr (aus dem Plan übernommen) – bleibt beim Ändern der Dauer nicht bestehen. */
  kcalManual: boolean;
  role: ActivityRole;
  include: boolean;
  known: boolean;
  estimated: boolean;
}

/** Schrittzahl des Tages („9500 Schritte“) – ersetzt einen bisherigen Wert. */
export interface PreviewSteps {
  kind: 'steps';
  key: string;
  raw: string;
  steps: number;
  include: boolean;
}

export type PreviewItem = PreviewFood | PreviewActivity | PreviewSteps;

export interface PreviewContext {
  foods: Food[];
  catalog: CatalogFood[];
  weightKg: number;
}

let keySeq = 0;
const nextKey = () => `p${++keySeq}`;

export const infoFromFood = (f: Food): FoodInfo => ({
  name: f.brand ? `${f.name} (${f.brand})` : f.name, baseUnit: f.baseUnit, per100: f.per100, servings: f.servings, defaultServing: f.defaultServing, origin: 'mine',
});

export const infoFromCatalog = (c: CatalogFood): FoodInfo => ({
  name: c.name, baseUnit: c.baseUnit, per100: c.per100, servings: c.servings, defaultServing: c.defaultServing, origin: 'catalog',
});

export function infoFromDraft(d: FoodDraft, origin: 'new' | 'ai'): FoodInfo {
  const c = cleanFoodDraft(d);
  return { name: c.brand ? `${c.name} (${c.brand})` : c.name, baseUnit: c.baseUnit, per100: c.per100, servings: c.servings ?? [], defaultServing: c.defaultServing, origin };
}

export function lookupRef(ref: FoodRef, ctx: PreviewContext): FoodInfo | null {
  if ('mine' in ref) {
    const f = ctx.foods.find((x) => x.id === ref.mine);
    return f ? infoFromFood(f) : null;
  }
  if ('catalog' in ref) {
    const c = ctx.catalog.find((x) => x.id === ref.catalog);
    return c ? infoFromCatalog(c) : null;
  }
  return infoFromDraft(ref.draft, ref.draft.source === 'ai' ? 'ai' : 'new');
}

const refFromMatch = (m: { source: 'mine' | 'catalog'; id: string }): FoodRef => (m.source === 'mine' ? { mine: m.id } : { catalog: m.id });

function fromParsedFood(p: ParsedFood, ctx: PreviewContext): PreviewFood {
  const ref = p.match ? refFromMatch(p.match) : null;
  return {
    kind: 'food', key: nextKey(), raw: p.raw, query: p.query, ref, info: ref ? lookupRef(ref, ctx) : null,
    amount: p.amount, unit: p.unit, grams: p.grams, estimated: p.unitEstimated, fromLast: p.amountFromLast || undefined,
    confidence: p.confidence, alternatives: p.alternatives, include: true,
  };
}

export function previewFromParse(res: ParseResult, ctx: PreviewContext): PreviewItem[] {
  return res.items.map((it): PreviewItem => {
    if (it.kind === 'food') return fromParsedFood(it, ctx);
    if (it.kind === 'steps') return { kind: 'steps', key: nextKey(), raw: it.raw, steps: it.steps, include: true };
    return {
      kind: 'activity', key: nextKey(), raw: it.raw, activityId: it.activityId, name: it.name,
      durationMin: Math.round(it.durationMin), met: it.met, intensity: it.intensity, kcal: Math.round(it.kcal), kcalManual: it.kcalManual,
      role: 'auto', include: true, known: it.known, estimated: it.durationEstimated,
    };
  });
}

/** Nährwerte einer Vorschau-Position (null, solange das Lebensmittel unbekannt ist). */
export function previewNutrients(item: PreviewFood): Nutrients | null {
  return item.info ? roundNutrients(scaleNutrients(item.info.per100, item.grams)) : null;
}

/** Menge/Einheit ändern → Gramm neu bestimmen (unbekannte Einheit: bisherige Gramm pro Einheit). */
export function setFoodAmount(item: PreviewFood, amount: number, unit: string): PreviewFood {
  const food = item.info ?? { servings: [], baseUnit: 'g' as BaseUnit };
  const per = gramsPerUnit(food, unit);
  if (per != null) return { ...item, amount, unit, grams: amount * per, estimated: false, fromLast: undefined };
  const prevPer = item.amount > 0 ? item.grams / item.amount : 100;
  return { ...item, amount, unit, grams: amount * prevPer, fromLast: undefined };
}

/** Anderes Lebensmittel wählen (Alternative, manuell, KI). Menge bleibt, wenn die Einheit passt. */
export function setFoodRef(item: PreviewFood, ref: FoodRef, ctx: PreviewContext): PreviewFood {
  const info = lookupRef(ref, ctx);
  if (!info) return item;
  const per = gramsPerUnit(info, item.unit);
  const next: PreviewFood = { ...item, ref, info, confidence: 'high', alternatives: [] };
  if (per != null) return { ...next, grams: item.amount * per, estimated: false };
  // Einheit unbekannt (z. B. „Stück“ bei einem g-Lebensmittel): Standardportion des neuen Lebensmittels
  const def = (info.defaultServing && info.servings.find((s) => s.label === info.defaultServing)) || info.servings[0];
  if (def && item.amount <= 12) return { ...next, unit: def.label, grams: item.amount * def.grams, estimated: false };
  return { ...next, ...convertAmount(info, item.grams, info.baseUnit), estimated: item.estimated };
}

export function setActivityDuration(item: PreviewActivity, durationMin: number, weightKg: number): PreviewActivity {
  const d = Math.max(1, Math.round(durationMin));
  return { ...item, durationMin: d, kcal: Math.round(netActivityKcal(item.met, weightKg, d)), kcalManual: false, estimated: false };
}

export function setActivityIntensity(item: PreviewActivity, intensity: Intensity, weightKg: number): PreviewActivity {
  const met = item.known ? metFor(item.activityId, intensity) : item.met;
  return { ...item, intensity, met, kcal: Math.round(netActivityKcal(met, weightKg, item.durationMin)), kcalManual: false };
}

/**
 * Welche Aktivitäten zählen als Haupttraining (ersetzen eine geplante Einheit)? Bestehende Einträge
 * des Tages zuerst (§4.6). Liefert pro Vorschau-Position die ersetzte Einheit bzw. null (= Extra-Sport).
 */
export function previewRoles(items: PreviewActivity[], existing: ActivityEntry[], sessions: PlannedSession[], skipped: readonly string[] = []): Map<string, boolean> {
  const fake: ActivityEntry[] = items.map((a, i) => ({
    id: a.key, createdAt: Number.MAX_SAFE_INTEGER - 1000 + i, updatedAt: 0, kind: 'activity', date: '', activityId: a.activityId,
    name: a.name, durationMin: a.durationMin, kcal: a.kcal, role: a.role,
  }));
  const day = resolveDayActivities([...existing.filter((e) => !e.deleted), ...fake], sessions, skipped);
  const keys = new Set(fake.map((f) => f.id));
  return new Map(day.activities.filter((r) => keys.has(r.entry.id)).map((r) => [r.entry.id, r.countsAsMain]));
}

/** Bestätigte Positionen → Store-Eingaben. Unaufgelöste Lebensmittel werden übersprungen. */
export function toLogItems(items: PreviewItem[]): { foods: FoodLogItem[]; activities: ActivityDraft[]; steps: number | null } {
  const foods: FoodLogItem[] = [];
  const activities: ActivityDraft[] = [];
  let steps: number | null = null;
  for (const it of items) {
    if (!it.include) continue;
    if (it.kind === 'food') {
      if (it.ref && it.grams > 0) foods.push({ food: it.ref, amount: it.amount, unit: it.unit, grams: it.grams });
    } else if (it.kind === 'steps') {
      if (it.steps > 0) steps = it.steps;
    } else if (it.durationMin > 0) {
      activities.push({
        activityId: it.activityId, name: it.name, durationMin: it.durationMin, met: it.met, intensity: it.intensity,
        kcal: it.kcal, kcalManual: it.kcalManual || undefined, role: it.role,
      });
    }
  }
  return { foods, activities, steps };
}

export const unresolvedCount = (items: PreviewItem[]): number => items.filter((i) => i.include && i.kind === 'food' && !i.ref).length;

// ---------------------------------------------------------------- KI-Ergebnis einbinden (Vertrag FreeTextParse, §8)

export interface AiFoodLike {
  original: string;
  name: string;
  brand: string | null;
  amount: number;
  unit: string;
  grams: number;
  matchedFoodId: string | null;
  baseUnit: BaseUnit;
  per100: { kcal: number; protein: number; carbs: number; fat: number };
  servingLabel: string | null;
  servingGrams: number | null;
  confidence: 'high' | 'medium' | 'low';
}

export interface AiActivityLike {
  original: string;
  name: string;
  activityId: string;
  durationMin: number;
  met: number;
  kcalNet: number;
}

export function aiFoodToPreview(ai: AiFoodLike, ctx: PreviewContext): PreviewFood {
  const base = {
    kind: 'food' as const, key: nextKey(), raw: ai.original, query: ai.name, alternatives: [], include: true,
    amount: ai.amount > 0 ? ai.amount : ai.grams, unit: ai.unit || ai.baseUnit,
  };
  // 1) Von der KI zugeordnet und wirklich vorhanden → gespeicherte Werte
  let mine = ai.matchedFoodId ? ctx.foods.find((f) => f.id === ai.matchedFoodId && !f.deleted) : undefined;
  // 2) Sicherheitsnetz: eindeutiger lokaler Treffer in „Meine Lebensmittel“
  if (!mine) {
    const best = matchCandidates(ai.brand ? `${ai.brand} ${ai.name}` : ai.name, buildFoodCandidates(ctx.foods, []), 1)[0];
    if (best && best.score >= 0.95) mine = ctx.foods.find((f) => f.id === best.id);
  }
  if (mine) {
    const per = gramsPerUnit(mine, base.unit);
    return { ...base, ref: { mine: mine.id }, info: infoFromFood(mine), grams: per != null ? base.amount * per : ai.grams, estimated: per == null, confidence: 'high' };
  }
  // 3) Katalog mit hoher Sicherheit → Katalogwerte (werden beim Eintragen kopiert)
  const cat = matchCandidates(ai.name, buildFoodCandidates([], ctx.catalog), 1)[0];
  if (cat && cat.score >= 0.98 && !ai.brand) {
    const c = ctx.catalog.find((x) => x.id === cat.id)!;
    const per = gramsPerUnit(c, base.unit);
    return { ...base, ref: { catalog: c.id }, info: infoFromCatalog(c), grams: per != null ? base.amount * per : ai.grams, estimated: per == null, confidence: 'high' };
  }
  // 4) Neu: KI-Schätzung als Entwurf
  const draft: FoodDraft = {
    name: ai.name,
    brand: ai.brand ?? undefined,
    baseUnit: ai.baseUnit,
    per100: { ...ai.per100 },
    servings: ai.servingLabel && ai.servingGrams ? [{ label: ai.servingLabel, grams: ai.servingGrams }] : [],
    defaultServing: ai.servingLabel && ai.servingGrams ? ai.servingLabel : undefined,
    source: 'ai',
  };
  return {
    ...base, ref: { draft }, info: infoFromDraft(draft, 'ai'), grams: ai.grams,
    estimated: ai.confidence !== 'high', confidence: ai.confidence === 'high' ? 'high' : 'medium',
  };
}

export function aiActivityToPreview(ai: AiActivityLike, weightKg: number): PreviewActivity {
  const def = getActivity(ai.activityId);
  const met = def?.met ?? (ai.met > 0 ? ai.met : 4);
  const duration = Math.max(1, Math.round(ai.durationMin));
  return {
    kind: 'activity', key: nextKey(), raw: ai.original, activityId: def ? def.id : 'custom', name: def?.name ?? ai.name,
    durationMin: duration, met, intensity: 'normal', kcal: Math.round(netActivityKcal(met, weightKg, duration)), kcalManual: false,
    role: 'auto', include: true, known: !!def, estimated: false,
  };
}

export function previewFromAi(ai: { foods: AiFoodLike[]; activities: AiActivityLike[] }, ctx: PreviewContext): PreviewItem[] {
  return [...ai.foods.map((f) => aiFoodToPreview(f, ctx)), ...ai.activities.map((a) => aiActivityToPreview(a, ctx.weightKg))];
}

/** Ist das Ergebnis lokal „gut genug“? (alle Lebensmittel sicher erkannt) */
export function previewIsConfident(items: PreviewItem[]): boolean {
  return items.every((i) => i.kind !== 'food' || (i.ref !== null && i.confidence === 'high' && !i.estimated));
}

