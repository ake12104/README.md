import { describe, expect, it } from 'vitest';
import { CATALOG } from '../src/core/catalog';
import { parseFreeText } from '../src/core/parser';
import { aiFoodToPreview, previewFromParse, previewNutrients, previewRoles, setFoodAmount, setFoodRef, toLogItems, unresolvedCount, type PreviewActivity, type PreviewFood } from '../src/core/preview';
import type { Food } from '../src/types';
import { sessionsFor } from '../src/core/targets';
import { activity, plan, TODAY } from './helpers';

const mozz: Food = {
  id: 'my-mozz', createdAt: 1, updatedAt: 1, name: 'Mozzarella', aliases: [], baseUnit: 'g',
  per100: { kcal: 250, protein: 19, carbs: 1, fat: 19 }, servings: [{ label: 'Kugel', grams: 125 }], defaultServing: 'Kugel',
  source: 'catalog', catalogId: 'mozzarella', favorite: false, useCount: 4,
};
const ctx = { foods: [mozz], catalog: CATALOG, weightKg: 80 };
const sessions = sessionsFor(TODAY, 'training', plan());
const parse = (t: string) => previewFromParse(parseFreeText(t, { ...ctx, sessions }), ctx);

describe('Vorschau der Universal-Eingabe', () => {
  it('Steckbrief-Beispiel → 2 Lebensmittel + 1 Aktivität, bereit zum Eintragen', () => {
    const items = parse('100g Mozzarella, 2 Eier und 45 min Joggen');
    expect(unresolvedCount(items)).toBe(0);
    const { foods, activities } = toLogItems(items);
    expect(foods.map((f) => f.food)).toEqual([{ mine: 'my-mozz' }, { catalog: 'ei' }]);
    expect(previewNutrients(items[0] as PreviewFood)?.kcal).toBe(250);
    expect(activities).toEqual([{ activityId: 'joggen', name: 'Joggen', durationMin: 45, met: 8, intensity: 'normal', kcal: 420, role: 'auto' }]);
  });

  it('Menge und Einheit ändern', () => {
    const [m] = parse('Mozzarella') as PreviewFood[];
    expect(m).toMatchObject({ amount: 1, unit: 'Kugel', grams: 125 });
    expect(setFoodAmount(m, 2, 'Kugel').grams).toBe(250);
    expect(setFoodAmount(m, 80, 'g').grams).toBe(80);
  });

  it('Unbekanntes Lebensmittel bleibt offen, bis es ergänzt wird', () => {
    const items = parse('200 g Xylofantasie');
    expect(unresolvedCount(items)).toBe(1);
    expect(toLogItems(items).foods).toHaveLength(0);
    const fixed = setFoodRef(items[0] as PreviewFood, { draft: { name: 'Xylofantasie', baseUnit: 'g', per100: { kcal: 100, protein: 10, carbs: 10, fat: 2 }, source: 'manual' } }, ctx);
    expect(fixed.grams).toBe(200);
    expect(previewNutrients(fixed)?.kcal).toBe(200);
  });

  it('KI-Treffer mit matchedFoodId nutzt die gespeicherten Werte', () => {
    const p = aiFoodToPreview({
      original: '1 Kugel Mozzarella', name: 'Mozzarella', brand: null, amount: 1, unit: 'Kugel', grams: 120, matchedFoodId: 'my-mozz',
      baseUnit: 'g', per100: { kcal: 999, protein: 0, carbs: 0, fat: 0 }, servingLabel: null, servingGrams: null, confidence: 'high',
    }, ctx);
    expect(p.ref).toEqual({ mine: 'my-mozz' });
    expect(p.grams).toBe(125);
    expect(previewNutrients(p)?.kcal).toBe(313);
  });

  it('KI-Schätzung ohne Treffer wird ein Entwurf (source ai)', () => {
    const p = aiFoodToPreview({
      original: 'Bounty', name: 'Bounty Riegel', brand: 'Mars', amount: 1, unit: 'Riegel', grams: 57, matchedFoodId: 'erfunden',
      baseUnit: 'g', per100: { kcal: 487, protein: 3.7, carbs: 58.9, fat: 25.8 }, servingLabel: 'Riegel', servingGrams: 28.5, confidence: 'medium',
    }, ctx);
    expect(p.ref && 'draft' in p.ref ? p.ref.draft.source : null).toBe('ai');
    expect(p.estimated).toBe(true);
  });

  it('Haupttraining zählt nicht doppelt: zweites Krafttraining wird Extra', () => {
    const items = parse('1h Krafttraining') as PreviewActivity[];
    const already = [activity(TODAY, 'krafttraining', 320)];
    expect(previewRoles(items, [], sessions).get(items[0].key)).toBe(true);
    expect(previewRoles(items, already, sessions).get(items[0].key)).toBe(false);
    expect(previewRoles(items, [], []).get(items[0].key)).toBe(false);
  });
});
