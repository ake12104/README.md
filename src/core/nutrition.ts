// Nährwert-Mathe: Skalieren, Summieren, kcal aus Makros.
import type { Food, Nutrients, RecipeIngredient, Serving } from '../types';

export const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9, fiber: 2 } as const;

export const ZERO: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

const OPTIONAL_KEYS = ['fiber', 'sugar', 'salt'] as const;

export function round(value: number, digits = 0): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

/** Nährwerte pro 100 → für eine Menge in Gramm/ml. */
export function scaleNutrients(per100: Nutrients, grams: number): Nutrients {
  const f = grams / 100;
  const out: Nutrients = {
    kcal: per100.kcal * f,
    protein: per100.protein * f,
    carbs: per100.carbs * f,
    fat: per100.fat * f,
  };
  for (const k of OPTIONAL_KEYS) {
    const v = per100[k];
    if (typeof v === 'number') out[k] = v * f;
  }
  return out;
}

export function addNutrients(a: Nutrients, b: Nutrients): Nutrients {
  const out: Nutrients = {
    kcal: a.kcal + b.kcal,
    protein: a.protein + b.protein,
    carbs: a.carbs + b.carbs,
    fat: a.fat + b.fat,
  };
  for (const k of OPTIONAL_KEYS) {
    if (typeof a[k] === 'number' || typeof b[k] === 'number') out[k] = (a[k] ?? 0) + (b[k] ?? 0);
  }
  return out;
}

export function sumNutrients(list: Nutrients[]): Nutrients {
  return list.reduce(addNutrients, { ...ZERO });
}

/** Für Snapshots: kcal ganzzahlig, Makros eine Nachkommastelle. */
export function roundNutrients(n: Nutrients): Nutrients {
  const out: Nutrients = {
    kcal: round(n.kcal),
    protein: round(n.protein, 1),
    carbs: round(n.carbs, 1),
    fat: round(n.fat, 1),
  };
  for (const k of OPTIONAL_KEYS) {
    const v = n[k];
    if (typeof v === 'number') out[k] = round(v, k === 'salt' ? 2 : 1);
  }
  return out;
}

export function kcalFromMacros(n: Pick<Nutrients, 'protein' | 'carbs' | 'fat'> & { fiber?: number }): number {
  return n.protein * KCAL_PER_G.protein + n.carbs * KCAL_PER_G.carbs + n.fat * KCAL_PER_G.fat + (n.fiber ?? 0) * KCAL_PER_G.fiber;
}

/** Relative Abweichung der angegebenen kcal von der Makro-Rechnung (0.1 = 10 %). */
export function kcalMismatch(n: Nutrients): number {
  const calc = kcalFromMacros(n);
  const ref = Math.max(n.kcal, calc, 1);
  return Math.abs(n.kcal - calc) / ref;
}

/** Plausibilitätsprüfung pro 100 g/ml – liefert deutsche Hinweise. */
export function validatePer100(n: Nutrients): string[] {
  const issues: string[] = [];
  const vals = [n.kcal, n.protein, n.carbs, n.fat];
  if (vals.some((v) => !Number.isFinite(v) || v < 0)) issues.push('Werte müssen Zahlen ≥ 0 sein.');
  if (n.kcal > 900) issues.push('Mehr als 900 kcal pro 100 g sind kaum möglich.');
  if (n.protein + n.carbs + n.fat > 100.5) issues.push('Protein + KH + Fett ergeben mehr als 100 g pro 100 g.');
  if (n.kcal > 20 && kcalMismatch(n) > 0.15)
    issues.push(`kcal passen nicht zu den Makros (Makros ergeben ≈ ${Math.round(kcalFromMacros(n))} kcal).`);
  return issues;
}

/** Portionsgröße per Label finden (tolerant gegenüber Groß-/Kleinschreibung und Plural). */
export function findServing(servings: Serving[], label: string): Serving | undefined {
  const key = normalizeUnitLabel(label);
  return servings.find((s) => normalizeUnitLabel(s.label) === key);
}

const UNIT_SYNONYMS: Record<string, string> = {
  stueck: 'stueck', stk: 'stueck', st: 'stueck', stck: 'stueck', stuecke: 'stueck',
  scheibe: 'scheibe', scheiben: 'scheibe',
  becher: 'becher',
  glas: 'glas', glaeser: 'glas', glaser: 'glas',
  tasse: 'tasse', tassen: 'tasse',
  dose: 'dose', dosen: 'dose',
  packung: 'packung', packungen: 'packung', pck: 'packung', pack: 'packung', pkg: 'packung',
  portion: 'portion', portionen: 'portion',
  handvoll: 'handvoll',
  kugel: 'kugel', kugeln: 'kugel',
  riegel: 'riegel',
  flasche: 'flasche', flaschen: 'flasche',
  messloeffel: 'scoop', scoop: 'scoop', scoops: 'scoop',
  tafel: 'tafel', tafeln: 'tafel',
  el: 'el', essloeffel: 'el',
  tl: 'tl', teeloeffel: 'tl',
  prise: 'prise', prisen: 'prise',
  pizza: 'pizza', pizzen: 'pizza',
  schale: 'schale', schalen: 'schale', schuessel: 'schale',
};

export function normalizeUnitLabel(label: string): string {
  const base = label
    .toLowerCase()
    .trim()
    .replace(/\./g, '')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/\s*\(.*\)\s*/g, '');
  return UNIT_SYNONYMS[base] ?? base;
}

/** Menge (Anzahl + Einheit) eines Lebensmittels → Gramm/ml. null, wenn die Einheit unbekannt ist. */
export function resolveAmountToGrams(food: Pick<Food, 'servings' | 'baseUnit'>, amount: number, unit: string): number | null {
  const u = normalizeUnitLabel(unit);
  if (u === 'g' || u === 'gramm' || u === 'gr' || u === 'ml') return amount;
  if (u === 'kg' || u === 'l' || u === 'liter') return amount * 1000;
  if (u === 'cl') return amount * 10;
  const s = findServing(food.servings, unit);
  return s ? amount * s.grams : null;
}

/** Nährwerte eines Rezepts pro 100 g berechnen. */
export function recipePer100(ingredients: RecipeIngredient[], foodsById: Map<string, Pick<Food, 'per100'>>, totalGrams: number): Nutrients {
  const total = sumNutrients(
    ingredients.map((ing) => {
      const f = foodsById.get(ing.foodId);
      return f ? scaleNutrients(f.per100, ing.grams) : { ...ZERO };
    }),
  );
  const t = totalGrams > 0 ? totalGrams : 1;
  return roundNutrients(scaleNutrients(total, (100 / t) * 100));
}

export function macroKcalShares(n: Nutrients): { protein: number; carbs: number; fat: number } {
  const p = n.protein * 4;
  const c = n.carbs * 4;
  const f = n.fat * 9;
  const sum = p + c + f || 1;
  return { protein: p / sum, carbs: c / sum, fat: f / sum };
}
