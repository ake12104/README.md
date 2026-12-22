import { describe, expect, it } from 'vitest';
import { parseFreeText, type ParsedActivity, type ParsedFood } from '../src/core/parser';
import { CATALOG } from '../src/core/catalog';
import type { Food } from '../src/types';
import { plan } from './helpers';

const ctx = (over = {}) => ({ foods: [] as Food[], catalog: CATALOG, weightKg: 80, dayType: 'training' as const, plan: plan(), ...over });
const parse = (t: string, over = {}) => parseFreeText(t, ctx(over));
const food = (t: string, over = {}) => parse(t, over).items[0] as ParsedFood;
const act = (t: string) => parse(t).items[0] as ParsedActivity;

describe('Freitext-Parser', () => {
  it('Beispiel aus dem Steckbrief', () => {
    const r = parse('100g Mozzarella, 2 Eier und 45 min Joggen');
    expect(r.items).toHaveLength(3);
    const [m, e, j] = r.items as [ParsedFood, ParsedFood, ParsedActivity];
    expect(m.match?.name).toBe('Mozzarella');
    expect(m.grams).toBe(100);
    expect(Math.round(m.nutrients!.kcal)).toBe(240);
    expect(e.match?.name).toBe('Ei (Hühnerei)');
    expect(e.amount).toBe(2);
    expect(e.unit).toBe('Stück');
    expect(e.grams).toBe(120);
    expect(j.kind).toBe('activity');
    expect(j.activityId).toBe('joggen');
    expect(j.durationMin).toBe(45);
    expect(j.kcal).toBe(420); // (8 − 1) × 80 kg × 0,75 h
    expect(j.likelyMain).toBe(false);
  });

  it.each([
    ['Mozzarella 125 g', 'Mozzarella', 125],
    ['eine Banane', 'Banane', 120],
    ['1/2 Avocado', 'Avocado', 70],
    ['eine halbe Avocado', 'Avocado', 70],
    ['2 EL Olivenöl', 'Olivenöl', 20],
    ['1,5 l Wasser', 'Wasser', 1500],
    ['5 Mandeln', 'Mandeln', 6],
    ['Handvoll Mandeln', 'Mandeln', 30],
    ['halbe Pizza', 'Pizza Margherita (TK)', 175],
    ['2 Stück Pizza', 'Pizza Margherita (TK)', 180],
    ['2x Toast', 'Toastbrot', 50],
    ['Skyr 250g', 'Skyr natur', 250],
    ['200 g Reis', 'Reis (gekocht)', 200],
    ['Mozarella', 'Mozzarella', 125],
    ['Magerquark von Aldi', 'Magerquark', 250],
  ])('%s → %s (%d g)', (text, name, grams) => {
    const f = food(text);
    expect(f.match?.name).toBe(name);
    expect(f.grams).toBeCloseTo(grams, 5);
  });

  it('trennt an „mit“ und erkennt die Mahlzeit', () => {
    const r = parse('zum Frühstück 50g Haferflocken mit 200ml Milch und Heidelbeeren');
    expect(r.mealHint).toBe('breakfast');
    expect(r.items.map((i) => (i as ParsedFood).match?.name)).toEqual(['Haferflocken', 'Milch (1,5 %)', 'Heidelbeeren']);
  });

  it.each([
    ['1h Krafttraining', 'krafttraining', 60, true],
    ['5 km joggen', 'joggen', 30, false],
    ['eine Stunde Yoga', 'yoga', 60, false],
    ['eine halbe Stunde spazieren', 'gehen', 30, false],
    ['Laufen 10km', 'laufen', 50, false],
    ['30min Rad', 'radfahren', 30, false],
    ['Training', 'krafttraining', 60, true],
  ])('%s → %s %d min (Haupttraining: %s)', (text, id, minutes, main) => {
    const a = act(text);
    expect(a.kind).toBe('activity');
    expect(a.activityId).toBe(id);
    expect(a.durationMin).toBe(minutes);
    expect(a.likelyMain).toBe(main);
  });

  it('Ruhetag: Krafttraining ist kein Haupttraining', () => {
    const a = parse('1h Krafttraining', { dayType: 'rest' }).items[0] as ParsedActivity;
    expect(a.likelyMain).toBe(false);
  });

  it('Meine Lebensmittel haben Vorrang und liefern immer gleiche Werte', () => {
    const mine: Food = {
      id: 'my-mozz', createdAt: 1, updatedAt: 1, name: 'Mozzarella', aliases: ['mozzarella'], baseUnit: 'g',
      per100: { kcal: 250, protein: 19, carbs: 1, fat: 19 }, servings: [{ label: 'Kugel', grams: 125 }], defaultServing: 'Kugel',
      source: 'catalog', catalogId: 'mozzarella', favorite: false, useCount: 3,
    };
    const f = food('100g Mozzarella', { foods: [mine] });
    expect(f.match).toMatchObject({ source: 'mine', id: 'my-mozz' });
    expect(f.nutrients?.kcal).toBe(250);
  });

  it('Unbekanntes bleibt unbekannt, Unsicheres wird markiert', () => {
    expect(food('200g Xylofantasie').match).toBeNull();
    expect(food('Quinoa-Salat').confidence).toBe('medium');
  });

  it('h-Milch ist kein Sport', () => {
    expect(parse('1 h-milch').items[0].kind).toBe('food');
  });
});
