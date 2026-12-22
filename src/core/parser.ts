// Lokaler Freitext-Parser: „100g Mozzarella, 2 Eier und 45 min Joggen“ → Einträge (CLAUDE.md §5).
import type { BaseUnit, CatalogFood, Food, Intensity, MealSlot, Nutrients, PlannedSession, Serving } from '../types';
import { ACTIVITIES, DEFAULT_MET, INTENSITY_FACTOR, durationFromDistance, getActivity, metFor, netActivityKcal, sameTrainingKind, type ActivityDef } from './activities';
import { buildFoodCandidates, matchCandidates, MATCH_THRESHOLD, MATCH_UNCERTAIN, normalizeText, type MatchCandidate, type MatchResult } from './matching';
import { findServing, normalizeUnitLabel, scaleNutrients } from './nutrition';
import { quickPortion, type LastPortion } from './foods';

/** Minimal nötige Lebensmitteldaten (eigene oder Katalog). */
export interface FoodLike {
  ref: { source: 'mine' | 'catalog'; id: string };
  name: string;
  baseUnit: BaseUnit;
  per100: Nutrients;
  servings: Serving[];
  defaultServing?: string;
}

export interface ParsedFood {
  kind: 'food';
  raw: string;
  query: string;
  amount: number;
  unit: string;
  grams: number;
  unitEstimated: boolean;
  amountGiven: boolean;
  /** Ohne Mengenangabe: Menge wie beim letzten Eintrag übernommen. */
  amountFromLast: boolean;
  match: MatchResult | null;
  confidence: 'high' | 'medium' | 'none';
  alternatives: MatchResult[];
  food: FoodLike | null;
  nutrients: Nutrients | null;
}

export interface ParsedActivity {
  kind: 'activity';
  raw: string;
  query: string;
  activityId: string;
  name: string;
  durationMin: number;
  durationEstimated: boolean;
  met: number;
  intensity: Intensity;
  kcal: number;
  /** kcal aus dem Uhr-Wert der geplanten Einheit übernommen. */
  kcalManual: boolean;
  likelyMain: boolean;
  known: boolean;
}

/** „9500 Schritte“ – ersetzt die Schrittzahl des Tages. */
export interface ParsedSteps {
  kind: 'steps';
  raw: string;
  steps: number;
}

export type ParsedItem = ParsedFood | ParsedActivity | ParsedSteps;

export interface ParseResult {
  items: ParsedItem[];
  mealHint: MealSlot | null;
}

export interface ParseContext {
  foods: Food[];
  catalog: CatalogFood[];
  weightKg: number;
  /** Geplante Einheiten des Tages (Ruhetag: leer) – für „Training“ ohne Zusatz und Standarddauern. */
  sessions: PlannedSession[];
  /** Zuletzt eingetragene Mengen je eigenem Lebensmittel – gilt, wenn keine Menge angegeben ist. */
  lastPortions?: Map<string, LastPortion>;
}

// ---------- Zahlen & Einheiten ----------

const NUMBER_WORDS: Record<string, number> = {
  ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eines: 1, eins: 1,
  zwei: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12,
  halb: 0.5, halbe: 0.5, halben: 0.5, halbes: 0.5, halber: 0.5,
  anderthalb: 1.5, eineinhalb: 1.5, viertel: 0.25, dreiviertel: 0.75,
};

const NUM = String.raw`\d+(?:\.\d+)?`;
const WORDNUM = Object.keys(NUMBER_WORDS).sort((a, b) => b.length - a.length).join('|');
const QTY = String.raw`(?:(?:ein|eine|einen|einer)\s+(?:halbe|halben|halbes|halber)|${NUM}|${WORDNUM})`;

const UNIT_WORDS = [
  'kilogramm', 'kg', 'gramm', 'gr', 'g', 'milliliter', 'ml', 'liter', 'l', 'cl',
  'essloeffel', 'el', 'teeloeffel', 'tl', 'stuecke', 'stueck', 'stk', 'st',
  'scheiben', 'scheibe', 'becher', 'glaeser', 'glas', 'tassen', 'tasse', 'dosen', 'dose',
  'packungen', 'packung', 'pck', 'portionen', 'portion', 'handvoll', 'kugeln', 'kugel', 'riegel',
  'flaschen', 'flasche', 'messloeffel', 'scoops', 'scoop', 'tafeln', 'tafel', 'prisen', 'prise',
  'schalen', 'schale', 'schuessel', 'tueten', 'tuete', 'schuss',
];
const UNIT = `(?:${UNIT_WORDS.join('|')})`;

const RE_QTY_FIRST = new RegExp(String.raw`^(${QTY})\s*(?:x\s*)?(${UNIT})?(?=\s|$)\s*(.*)$`);
const RE_QTY_LAST = new RegExp(String.raw`^(.+?)\s+(${NUM})\s*(${UNIT})?$`);
/** „Scheibe Brot“, „Glas Milch“ – Portionseinheit ohne Zahl (keine Gewichts-/Volumeneinheiten). */
const SERVING_UNIT_WORDS = UNIT_WORDS.filter((u) => !['kilogramm', 'kg', 'gramm', 'gr', 'g', 'milliliter', 'ml', 'liter', 'l', 'cl', 'st'].includes(u));
const RE_UNIT_FIRST = new RegExp(String.raw`^(${SERVING_UNIT_WORDS.join('|')})\s+(.+)$`);

const DURATION = new RegExp(String.raw`(?:^|\s)(${QTY}|\d+:\d{2})\s*(stunden|stunde|std|h|minuten|minute|mins|min|m)(?=\s|$)`);
const DISTANCE = new RegExp(String.raw`(?:^|\s)(${NUM})\s*(km|kilometer)(?=\s|$)`);

const MAIN_TRAINING_WORDS = ['training', 'trainiert', 'workout', 'sport', 'einheit', 'haupttraining'];

const LIGHT_WORDS = String.raw`\b(?:locker|lockere|lockerer|lockeres|lockeren|leicht|leichte|leichter|leichtes|leichten|gemuetlich|gemuetliche|gemuetlicher|gemuetliches|ruhig|ruhige|ruhiger|ruhiges|entspannt|entspannte|entspanntes)\b`;
const HARD_WORDS = String.raw`\b(?:hart|harte|harter|hartes|harten|intensiv|intensive|intensiver|intensives|schnell|schnelle|schneller|schnelles|zuegig|zuegige|zuegiger|zuegiges|schwer|schwere|schwerer|schweres)\b`;

/** „9500 Schritte“, „9.500 Schritte“, „9,5k Schritte“, „Schritte 12000“ (Segment ist schon normalisiert). */
const STEPS_NUM = String.raw`(\d{1,3}(?:[.\s]\d{3})+|\d+(?:\.\d+)?\s*k?)`;
const RE_STEPS = new RegExp(String.raw`^(?:${STEPS_NUM}\s*(?:schritte|schritt|steps)|(?:schritte|steps)\s*${STEPS_NUM})(?:\s+(?:gegangen|gelaufen|gesammelt|insgesamt|gesamt|total))*$`);

export function parseSteps(segment: string): number | null {
  const m = segment.trim().match(RE_STEPS);
  if (!m) return null;
  let raw = (m[1] ?? m[2] ?? '').replace(/\s/g, '');
  const thousands = raw.endsWith('k');
  if (thousands) raw = raw.slice(0, -1);
  const value = !thousands && /^\d{1,3}(\.\d{3})+$/.test(raw) ? Number(raw.replace(/\./g, '')) : Number(raw) * (thousands ? 1000 : 1);
  return Number.isFinite(value) && value > 0 && value < 200000 ? Math.round(value) : null;
}

/** Generische Portionsgrößen, wenn das Lebensmittel die Einheit nicht kennt (Gramm/ml). */
const GENERIC_UNITS: Record<string, number> = {
  el: 15, tl: 5, glas: 200, tasse: 150, becher: 150, handvoll: 30, portion: 150, prise: 0.5,
  dose: 400, flasche: 500, scheibe: 25, stueck: 100, packung: 250, kugel: 60, riegel: 50,
  scoop: 30, tafel: 100, schale: 150, tuete: 100, schuss: 30, pizza: 350,
};

function parseQty(raw: string): number | null {
  const s = raw.trim();
  if (/^\d+:\d{2}$/.test(s)) {
    const [h, m] = s.split(':').map(Number);
    return h + m / 60;
  }
  if (/^\d/.test(s)) return Number(s);
  const parts = s.split(/\s+/);
  if (parts.length === 2 && NUMBER_WORDS[parts[1]] === 0.5) return 0.5;
  return NUMBER_WORDS[s] ?? null;
}

/** Brüche (½, 1/2), Spannen (2-3 → 2.5) und Dezimalkomma vereinheitlichen – Trennzeichen bleiben erhalten. */
export function preprocess(text: string): string {
  return text
    .replace(/½/g, ' 0.5 ')
    .replace(/¼/g, ' 0.25 ')
    .replace(/¾/g, ' 0.75 ')
    .replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => (Number(b) ? String(Number(a) / Number(b)) : `${a}`))
    .replace(/(\d+)\s*-\s*(\d+)(?=\s*[a-zA-ZäöüÄÖÜ])/g, (_, a, b) => String((Number(a) + Number(b)) / 2))
    .replace(/(\d),(\d)/g, '$1.$2');
}

const MEAL_PATTERNS: [RegExp, MealSlot][] = [
  [/\b(?:zum|zu|als|beim|fuers)?\s*fruehstueck\b/, 'breakfast'],
  [/\b(?:zum|zu|als|beim|fuers)?\s*(?:mittagessen|mittag)\b/, 'lunch'],
  [/\b(?:zum|zu|als|beim|fuers)?\s*(?:abendessen|abendbrot|abend)\b/, 'dinner'],
  [/\b(?:als|zum|fuer)?\s*(?:snack|zwischendurch|zwischenmahlzeit)\b/, 'snacks'],
];

const FILLER = /\b(?:gegessen|getrunken|genascht|gefruehstueckt|heute|morgens|mittags|abends|nachmittags|gemacht|absolviert|war|bin|hatte|ich|noch|dann|danach|ausserdem|auch)\b/g;

/** Erst an Satzzeichen trennen (vor dem Normalisieren), dann an Bindewörtern. */
function splitSegments(text: string): string[] {
  return text
    .split(/[,;+&\n]+/)
    .flatMap((part) => normalizeText(part).split(/\s*\b(?:und|sowie|mit|dazu|plus)\b\s*/))
    .map((s) => {
      let out = s;
      for (const [re] of MEAL_PATTERNS) out = out.replace(re, ' ');
      return out.replace(FILLER, ' ').replace(/\s+/g, ' ').trim();
    })
    .filter((s) => s.length > 0);
}

// ---------- Lebensmittel-Auflösung ----------

export function toFoodLike(food: Food | CatalogFood, source: 'mine' | 'catalog'): FoodLike {
  return { ref: { source, id: food.id }, name: food.name, baseUnit: food.baseUnit, per100: food.per100, servings: food.servings, defaultServing: food.defaultServing };
}

/** Standardportion: defaultServing, sonst erste Portion. */
export function primaryServing(food: Pick<FoodLike, 'servings' | 'defaultServing'>): Serving | undefined {
  return (food.defaultServing && findServing(food.servings, food.defaultServing)) || food.servings[0];
}

/** Portion für nackte Zahlen („2 Eier“): defaultServing, sonst „Stück“, sonst erste Portion. */
export function countServing(food: Pick<FoodLike, 'servings' | 'defaultServing'>): Serving | undefined {
  return (food.defaultServing && findServing(food.servings, food.defaultServing)) || findServing(food.servings, 'Stück') || food.servings[0];
}

const WEIGHT_UNITS: Record<string, number> = { g: 1, gr: 1, gramm: 1, kg: 1000, kilogramm: 1000, ml: 1, milliliter: 1, l: 1000, liter: 1000, cl: 10 };

export interface AmountResolution {
  amount: number;
  unit: string;
  grams: number;
  estimated: boolean;
}

/** Menge + optionale Einheit → Gramm (bzw. ml). */
export function resolveAmount(food: FoodLike | null, qty: number | null, unitRaw: string | null): AmountResolution {
  const baseUnitLabel = food?.baseUnit ?? 'g';
  if (unitRaw) {
    const u = normalizeUnitLabel(unitRaw);
    const factor = WEIGHT_UNITS[u];
    const amount = qty ?? 1;
    if (factor) {
      const isVolume = ['ml', 'milliliter', 'l', 'liter', 'cl'].includes(u);
      const unit = factor === 1 ? (isVolume ? 'ml' : 'g') : isVolume ? 'l' : 'kg';
      return { amount, unit, grams: amount * factor, estimated: false };
    }
    const serving = food ? findServing(food.servings, u) : undefined;
    if (serving) return { amount, unit: serving.label, grams: amount * serving.grams, estimated: false };
    const generic = GENERIC_UNITS[u] ?? 100;
    return { amount, unit: displayUnit(u), grams: amount * generic, estimated: true };
  }
  if (qty == null) {
    const s = food ? primaryServing(food) : undefined;
    if (s) return { amount: 1, unit: s.label, grams: s.grams, estimated: false };
    return { amount: 100, unit: baseUnitLabel, grams: 100, estimated: true };
  }
  if (qty <= 12) {
    const s = food ? countServing(food) : undefined;
    if (s) return { amount: qty, unit: s.label, grams: qty * s.grams, estimated: false };
    if (!food) return { amount: qty, unit: 'Stück', grams: qty * 100, estimated: true };
  }
  return { amount: qty, unit: baseUnitLabel, grams: qty, estimated: false };
}

const DISPLAY_UNITS: Record<string, string> = {
  el: 'EL', tl: 'TL', glas: 'Glas', tasse: 'Tasse', becher: 'Becher', handvoll: 'Handvoll', portion: 'Portion', prise: 'Prise',
  dose: 'Dose', flasche: 'Flasche', scheibe: 'Scheibe', stueck: 'Stück', packung: 'Packung', kugel: 'Kugel', riegel: 'Riegel',
  scoop: 'Scoop', tafel: 'Tafel', schale: 'Schale', tuete: 'Tüte', schuss: 'Schuss', pizza: 'Pizza',
};

function displayUnit(normalized: string): string {
  return DISPLAY_UNITS[normalized] ?? normalized;
}

function parseFoodSegment(segment: string, candidates: MatchCandidate[], lookup: (m: MatchResult) => FoodLike | null, last?: Map<string, LastPortion>): ParsedFood {
  let qty: number | null = null;
  let unit: string | null = null;
  let name = segment;
  const first = segment.match(RE_QTY_FIRST);
  if (first && first[3] !== undefined && (first[3].trim() || first[2])) {
    qty = parseQty(first[1]);
    unit = first[2] ?? null;
    name = first[3].trim();
  } else {
    const last = segment.match(RE_QTY_LAST);
    const unitFirst = segment.match(RE_UNIT_FIRST);
    if (last) {
      name = last[1].trim();
      qty = Number(last[2]);
      unit = last[3] ?? null;
    } else if (unitFirst) {
      qty = 1;
      unit = unitFirst[1];
      name = unitFirst[2].trim();
    }
  }
  if (!name && unit) {
    // „2 Scheiben“ ohne Namen → Einheit ist vermutlich der Name
    name = unit;
    unit = null;
  }

  const matches = matchCandidates(name, candidates, 4);
  const top = matches[0];
  const match = top && top.score >= MATCH_UNCERTAIN ? top : null;
  const food = match ? lookup(match) : null;
  let res = resolveAmount(food, qty, unit);
  const confidence: ParsedFood['confidence'] = !match ? 'none' : match.score >= MATCH_THRESHOLD ? 'high' : 'medium';
  // Keine Menge genannt + sicherer Treffer in „Meine Lebensmittel“ → Menge wie zuletzt
  const previous = qty == null && unit == null && food && match?.source === 'mine' && confidence === 'high' ? last?.get(match.id) : undefined;
  if (previous && food) {
    const p = quickPortion(food, previous);
    res = { amount: p.amount, unit: p.unit, grams: p.grams, estimated: false };
  }
  return {
    kind: 'food',
    raw: segment,
    query: name,
    amount: res.amount,
    unit: res.unit,
    grams: res.grams,
    unitEstimated: res.estimated,
    amountGiven: qty != null || unit != null,
    amountFromLast: !!previous,
    match,
    confidence,
    alternatives: matches.filter((m) => m !== match),
    food,
    nutrients: food ? scaleNutrients(food.per100, res.grams) : null,
  };
}

// ---------- Aktivitäten ----------

const ACTIVITY_CANDIDATES: MatchCandidate[] = ACTIVITIES.map((a) => ({
  source: 'catalog',
  id: a.id,
  name: a.name,
  terms: [a.name, ...a.aliases].map((t) => ({ text: normalizeText(t), weight: 1 })),
  useCount: 0,
}));

function findActivity(query: string, sessions: PlannedSession[]): { def: ActivityDef; score: number; session?: PlannedSession } | null {
  const q = query.trim();
  if (!q) return null;
  if (MAIN_TRAINING_WORDS.some((w) => q === w || q.split(' ').includes(w))) {
    // „Training“ ohne Zusatz = erste geplante Einheit des Tages
    const session = sessions[0];
    const def = getActivity(session?.activityId ?? 'krafttraining');
    if (def) return { def, score: 1, session };
  }
  const [top] = matchCandidates(q, ACTIVITY_CANDIDATES, 1);
  if (!top || top.score < MATCH_THRESHOLD) return null;
  const def = getActivity(top.id);
  return def ? { def, score: top.score } : null;
}

function parseActivitySegment(segment: string, ctx: ParseContext): ParsedActivity | null {
  const dur = segment.match(DURATION);
  const dist = segment.match(DISTANCE);
  let rest = segment;
  let durationMin: number | null = null;
  if (dur) {
    const q = parseQty(dur[1]) ?? 0;
    durationMin = /^(stunden|stunde|std|h)$/.test(dur[2]) || dur[1].includes(':') ? q * 60 : q;
    rest = rest.replace(dur[0], ' ');
  }
  let km: number | null = null;
  if (dist) {
    km = Number(dist[1]);
    rest = rest.replace(dist[0], ' ');
  }
  rest = rest.replace(/\b(?:lang|gelaufen|gejoggt|geradelt|gefahren|geschwommen|trainiert)\b/g, (m) => (m === 'trainiert' ? 'training' : ' '));
  let intensity: Intensity | null = null;
  if (new RegExp(LIGHT_WORDS).test(rest)) intensity = 'light';
  else if (new RegExp(HARD_WORDS).test(rest)) intensity = 'hard';
  rest = rest.replace(new RegExp(LIGHT_WORDS, 'g'), ' ').replace(new RegExp(HARD_WORDS, 'g'), ' ');
  rest = rest.replace(/\s+/g, ' ').trim();

  const found = findActivity(rest, ctx.sessions);
  const hasMeasure = durationMin != null || km != null;
  if (!found && !hasMeasure) return null;

  const def = found?.def;
  // Passende Einheit aus dem Plan liefert Standarddauer, Intensität und ggf. den Uhr-Wert
  const session = found?.session ?? (def ? ctx.sessions.find((s) => sameTrainingKind(def.id, s.activityId)) : undefined);
  let durationEstimated = false;
  if (durationMin == null && km != null && def) durationMin = durationFromDistance(def, km);
  if (durationMin == null) {
    durationMin = session?.durationMin ?? 30;
    durationEstimated = true;
  }
  const level: Intensity = intensity ?? session?.intensity ?? 'normal';
  const met = def ? metFor(def.id, level) : Math.round(DEFAULT_MET * INTENSITY_FACTOR[level] * 10) / 10;
  const fromWatch = durationEstimated && session?.kcal != null && !!def && session.activityId === def.id;
  const kcal = fromWatch ? session!.kcal! : netActivityKcal(met, ctx.weightKg, durationMin);
  return {
    kind: 'activity',
    raw: segment,
    query: rest,
    activityId: def?.id ?? 'custom',
    name: def?.name ?? (rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : 'Sport'),
    durationMin: Math.round(durationMin),
    durationEstimated,
    met,
    intensity: level,
    kcal: Math.round(kcal),
    kcalManual: fromWatch,
    likelyMain: !!def && ctx.sessions.some((s) => sameTrainingKind(def.id, s.activityId)),
    known: !!def,
  };
}

// ---------- Einstieg ----------

export function detectMealHint(text: string): MealSlot | null {
  for (const [re, slot] of MEAL_PATTERNS) if (re.test(text)) return slot;
  return null;
}

export function parseFreeText(text: string, ctx: ParseContext): ParseResult {
  const prepared = preprocess(text);
  const mealHint = detectMealHint(normalizeText(prepared));

  const candidates = buildFoodCandidates(ctx.foods, ctx.catalog);
  const foodsById = new Map(ctx.foods.map((f) => [f.id, f]));
  const catalogById = new Map(ctx.catalog.map((f) => [f.id, f]));
  const lookup = (m: MatchResult): FoodLike | null => {
    if (m.source === 'mine') {
      const f = foodsById.get(m.id);
      return f ? toFoodLike(f, 'mine') : null;
    }
    const c = catalogById.get(m.id);
    return c ? toFoodLike(c, 'catalog') : null;
  };

  const items: ParsedItem[] = [];
  for (const segment of splitSegments(prepared)) {
    const steps = parseSteps(segment);
    if (steps != null) {
      items.push({ kind: 'steps', raw: segment, steps });
      continue;
    }
    const hasMeasure = DURATION.test(segment) || DISTANCE.test(segment);
    // Aktivität nur, wenn Dauer/Distanz + bekannte Sportart vorliegt – sonst gewinnt ein klarer Lebensmittel-Treffer
    const activity = parseActivitySegment(segment, ctx);
    if (activity && hasMeasure && activity.known) {
      items.push(activity);
      continue;
    }
    const food = parseFoodSegment(segment, candidates, lookup, ctx.lastPortions);
    if (activity) {
      const foodWins = food.match && food.match.score >= (hasMeasure ? MATCH_THRESHOLD : 0.95);
      items.push(foodWins ? food : activity);
      continue;
    }
    items.push(food);
  }
  return { items, mealHint };
}
