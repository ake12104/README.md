import { describe, expect, it } from 'vitest';
import { suggestMeals, mealsLeft, defaultMealForTime } from '../src/core/coach';
import { CATALOG } from '../src/core/catalog';
import { MEAL_TEMPLATES } from '../src/core/meal-templates';
import { foodEntry, TODAY } from './helpers';

const targets = { kcal: 2000, protein: 160, carbs: 200, fat: 60 };

describe('Coach „Was soll ich noch essen?“', () => {
  it('liefert 3 verschiedene Vorschläge, die die Lücke schließen', () => {
    const res = suggestMeals({ targets, eaten: { kcal: 1200, protein: 80, carbs: 120, fat: 40 }, foods: [], catalog: CATALOG, templates: MEAL_TEMPLATES, slot: 'dinner', mode: 'rest', mealsLeft: 1 });
    expect(res.gap).toMatchObject({ kcal: 800, protein: 80, carbs: 80, fat: 20 });
    expect(res.suggestions).toHaveLength(3);
    expect(new Set(res.suggestions.map((s) => s.id)).size).toBe(3);
    for (const s of res.suggestions) {
      expect(s.totals.kcal).toBeLessThanOrEqual(850);
      expect(s.totals.protein).toBeGreaterThan(40);
      expect(s.items.length).toBeGreaterThan(0);
    }
  });

  it('Modus „nächste Mahlzeit“ teilt die Lücke', () => {
    const res = suggestMeals({ targets, eaten: { kcal: 400, protein: 30, carbs: 50, fat: 10 }, foods: [], catalog: CATALOG, templates: MEAL_TEMPLATES, slot: 'lunch', mode: 'next', mealsLeft: 2 });
    expect(res.gap.kcal).toBe(800);
    expect(res.suggestions[0].totals.kcal).toBeLessThanOrEqual(850);
  });

  it('Ziel erreicht → kein Vorschlag, freundlicher Hinweis', () => {
    const res = suggestMeals({ targets, eaten: { kcal: 2100, protein: 170, carbs: 210, fat: 70 }, foods: [], catalog: CATALOG, templates: MEAL_TEMPLATES, slot: 'dinner', mode: 'rest', mealsLeft: 1 });
    expect(res.suggestions).toHaveLength(0);
    expect(res.note).toContain('über deinem Ziel');
  });

  it('Mahlzeiten-Zeitfenster', () => {
    expect(defaultMealForTime(8 * 60)).toBe('breakfast');
    expect(defaultMealForTime(12 * 60)).toBe('lunch');
    expect(defaultMealForTime(16 * 60)).toBe('snacks');
    expect(defaultMealForTime(19 * 60)).toBe('dinner');
    expect(mealsLeft([foodEntry(TODAY, 400, 30, 0, 0, 'breakfast')], 9 * 60)).toBe(2);
    expect(mealsLeft([], 22 * 60)).toBe(1);
  });
});
