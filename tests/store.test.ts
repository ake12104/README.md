import { beforeEach, describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { IndexedDbAdapter, LocalStorageAdapter, MemoryAdapter, openIndexedDb } from '../src/data/db';
import * as store from '../src/data/store';
import { createDemoData } from '../src/core/demo';
import { buildExport, EMPTY_DATA } from '../src/core/sync';
import { dayTypeFor } from '../src/core/targets';
import type { FoodEntry } from '../src/types';
import { NOW, TODAY } from './helpers';

const profile = { sex: 'male' as const, birthDate: '1990-01-01', heightCm: 180, weightKg: 80, activityLevel: 'light' as const, bodyFatPct: null, bmrFormula: 'mifflin' as const };

async function freshStore(adapter = new MemoryAdapter()) {
  store.__resetForTests();
  store.clock.now = () => NOW;
  store.clock.today = () => TODAY;
  await store.initStore({ adapter, autopilot: false });
  return adapter;
}

describe('Speicher-Adapter', () => {
  it('IndexedDB: schreiben, laden, ersetzen', async () => {
    const db = await openIndexedDb(new IDBFactory(), 'test');
    const a = new IndexedDbAdapter(db);
    const demo = createDemoData(TODAY, NOW);
    await a.replaceAll(demo);
    let loaded = await a.loadAll();
    expect(loaded.entries).toHaveLength(demo.entries.length);
    expect(loaded.profile).toEqual(demo.profile);

    const w = { id: 'w1', createdAt: 1, updatedAt: 2, date: TODAY, weightKg: 79.9 };
    await a.write({ records: { weighIns: [w] }, docs: { settings: null } });
    loaded = await a.loadAll();
    expect(loaded.weighIns.find((x) => x.id === 'w1')).toEqual(w);
    expect(loaded.settings).toBeNull();

    await a.replaceAll({ ...EMPTY_DATA });
    loaded = await a.loadAll();
    expect(loaded.foods).toHaveLength(0);
    expect(loaded.profile).toBeNull();
  });

  it('localStorage-Fallback', async () => {
    const mem = new Map<string, string>();
    (globalThis as Record<string, unknown>).localStorage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
    };
    const a = new LocalStorageAdapter();
    await a.loadAll();
    await a.write({ records: { foods: [{ id: 'f', createdAt: 1, updatedAt: 1 }] }, docs: { plan: { days: [[{ id: 's', activityId: 'x', durationMin: 1, intensity: 'normal', kcal: null }], [], [], [], [], [], []], updatedAt: 1 } } });
    await a.write({ records: { foods: [{ id: 'f', createdAt: 1, updatedAt: 5 }] } });
    const b = new LocalStorageAdapter();
    const loaded = await b.loadAll();
    expect(loaded.foods).toEqual([{ id: 'f', createdAt: 1, updatedAt: 5 }]);
    expect(loaded.plan?.days[0][0].activityId).toBe('x');
    delete (globalThis as Record<string, unknown>).localStorage;
  });
});

describe('Store-Actions', () => {
  beforeEach(async () => {
    await freshStore();
    store.completeOnboarding({ profile, phase: 'diet' });
  });

  it('Onboarding legt Profil, Ziele, Plan, Autopilot und Einstellungen an', () => {
    const d = store.getState().data;
    expect(d.goals?.phase).toBe('diet');
    expect(d.goals?.phaseStartDate).toBe(TODAY);
    expect(d.plan?.days).toHaveLength(7);
    expect(d.autopilot?.enabled).toBe(true);
    expect(d.settings?.onboardingDone).toBe(true);
  });

  it('Katalog-Lebensmittel wird einmal kopiert und danach wiederverwendet', () => {
    store.logFoods(TODAY, 'breakfast', [{ food: { catalog: 'ei' }, amount: 2, unit: 'Stück', grams: 120 }]);
    store.logFoods(TODAY, 'lunch', [{ food: { catalog: 'ei' }, amount: 1, unit: 'Stück', grams: 60 }]);
    const foods = store.activeFoods();
    expect(foods).toHaveLength(1);
    expect(foods[0]).toMatchObject({ catalogId: 'ei', source: 'catalog', useCount: 2 });
    const entries = store.getState().data.entries as FoodEntry[];
    expect(entries.map((e) => e.foodId)).toEqual([foods[0].id, foods[0].id]);
    expect(entries[0].nutrients.kcal).toBe(Math.round(foods[0].per100.kcal * 1.2));
  });

  it('Korrektur mit und ohne Neuberechnung der Einträge', () => {
    const [entry] = store.logFoods(TODAY, 'snacks', [{ food: { catalog: 'skyr' }, amount: 250, unit: 'g', grams: 250 }]);
    const food = store.getFood(entry.foodId)!;
    store.updateFood(food.id, { per100: { ...food.per100, kcal: 70 } });
    expect((store.getState().data.entries[0] as FoodEntry).nutrients.kcal).toBe(entry.nutrients.kcal);
    store.updateFood(food.id, { per100: { ...food.per100, kcal: 80 } }, { recalcEntries: true });
    expect((store.getState().data.entries[0] as FoodEntry).nutrients.kcal).toBe(200);
  });

  it('Rezept: Werte aus Zutaten, Korrektur einer Zutat rechnet das Rezept neu', () => {
    const [milk] = store.logFoods(TODAY, 'snacks', [{ food: { catalog: 'milch_fettarm' }, amount: 300, unit: 'ml', grams: 300 }]);
    const [whey] = store.logFoods(TODAY, 'snacks', [{ food: { catalog: 'whey' }, amount: 30, unit: 'g', grams: 30 }]);
    const recipe = store.saveRecipe({ name: 'Shake', ingredients: [{ foodId: milk.foodId, name: 'Milch', grams: 300 }, { foodId: whey.foodId, name: 'Whey', grams: 30 }], portions: 1 });
    expect(recipe.servings).toEqual([{ label: 'Portion', grams: 330 }]);
    const before = recipe.per100.kcal;
    const wheyFood = store.getFood(whey.foodId)!;
    store.updateFood(wheyFood.id, { per100: { ...wheyFood.per100, kcal: wheyFood.per100.kcal + 100 } });
    expect(store.getFood(recipe.id)!.per100.kcal).toBeGreaterThan(before);
  });

  it('Löschen ist ein Tombstone und rückgängig machbar', () => {
    const [e] = store.logFoods(TODAY, 'snacks', [{ food: { catalog: 'banane' }, amount: 1, unit: 'Stück', grams: 120 }]);
    store.setEntriesDeleted([e.id], true);
    expect(store.getState().data.entries[0].deleted).toBe(true);
    store.setEntriesDeleted([e.id], false);
    expect(store.getState().data.entries[0].deleted).toBeUndefined();
  });

  it('eine Wiegung pro Tag', () => {
    const a = store.saveWeighIn(TODAY, 80.4);
    const b = store.saveWeighIn(TODAY, 80.1);
    expect(b.id).toBe(a.id);
    expect(store.getState().data.weighIns).toHaveLength(1);
    expect(store.getState().data.weighIns[0].weightKg).toBe(80.1);
  });

  it('Tagestyp umschalten und zurück zum Plan', () => {
    const { plan } = store.getState().data;
    const planType = dayTypeFor(TODAY, plan!, []);
    store.toggleDayType(TODAY);
    expect(dayTypeFor(TODAY, plan!, store.getState().data.days)).not.toBe(planType);
    store.toggleDayType(TODAY);
    expect(store.getState().data.days[0].dayType).toBeUndefined();
    expect(dayTypeFor(TODAY, plan!, store.getState().data.days)).toBe(planType);
  });

  it('Phasenwechsel behält die Autopilot-Korrektur', () => {
    store.updateGoals({ proteinPerKg: 2.5 });
    store.changePhase('lean_bulk');
    const g = store.getState().data.goals!;
    expect(g).toMatchObject({ phase: 'lean_bulk', kcalOffsetPct: 8, proteinPerKg: 2, phaseStartDate: TODAY });
  });
});

describe('Persistenz & Import', () => {
  it('alles landet im Adapter', async () => {
    const adapter = await freshStore();
    store.completeOnboarding({ profile, phase: 'maintain' });
    store.logFoods(TODAY, 'lunch', [{ food: { catalog: 'reis_gekocht' }, amount: 200, unit: 'g', grams: 200 }]);
    store.saveWeighIn(TODAY, 80);
    await store.flush();
    const loaded = await adapter.loadAll();
    expect(loaded).toEqual(JSON.parse(JSON.stringify(store.getState().data)));
  });

  it('Demo-Export auf zweitem Gerät zusammenführen', async () => {
    const demo = createDemoData(TODAY, NOW);
    await freshStore(new MemoryAdapter(demo));
    store.saveWeighIn(TODAY, 84.2);
    const file = store.exportData();
    expect(JSON.stringify(file)).not.toContain('apiKey');

    await freshStore();
    store.completeOnboarding({ profile, phase: 'diet' });
    const summary = await store.importData(file, 'merge');
    expect(summary?.entries.added).toBe(demo.entries.length);
    expect(store.getState().data.weighIns.filter((w) => !w.deleted && w.date === TODAY)).toHaveLength(1);
  });

  it('Ersetzen-Import', async () => {
    await freshStore();
    store.completeOnboarding({ profile, phase: 'diet' });
    await store.importData(buildExport(createDemoData(TODAY, NOW), NOW), 'replace');
    expect(store.getState().data.profile?.heightCm).toBe(181);
  });

  it('alter Wochenplan (Schema 1) wird beim Laden umgewandelt und zurückgeschrieben', async () => {
    const legacy = {
      ...EMPTY_DATA,
      plan: { weekdays: [true, false, false, true, false, false, false], session: { activityId: 'krafttraining', durationMin: 50 }, updatedAt: 3 },
      goals: { ...createDemoData(TODAY, NOW).goals!, trainingKcalOverride: 350 },
    };
    const adapter = await freshStore(new MemoryAdapter(legacy as never));
    const plan = store.getState().data.plan!;
    expect(plan.days.map((d) => d.length)).toEqual([1, 0, 0, 1, 0, 0, 0]);
    expect(plan.days[3][0]).toMatchObject({ activityId: 'krafttraining', durationMin: 50, kcal: 350 });
    await store.flush();
    const stored = await adapter.loadAll();
    expect(stored.plan).toEqual(plan);
    expect('trainingKcalOverride' in (stored.goals as object)).toBe(false);
  });
});

describe('Trainingsplan, Schritte, Übungen', () => {
  beforeEach(async () => {
    await freshStore();
    store.completeOnboarding({ profile, phase: 'diet' });
  });

  it('„Erledigt“ trägt die Einheit ein, „Fällt aus“ und „Doch machen“ setzen den Tag', () => {
    const session = store.getState().data.plan!.days[0][0]; // TODAY = Montag
    store.setSessionSkipped(TODAY, session.id, true);
    expect(store.getDayRecord(TODAY)?.skipped).toEqual([session.id]);
    const entry = store.completePlannedSession(TODAY, session)!;
    expect(entry).toMatchObject({ activityId: 'krafttraining', durationMin: 60, role: 'main', planSessionId: session.id, kcal: 320 });
    expect(store.getDayRecord(TODAY)?.skipped).toBeUndefined();
  });

  it('Schritte setzen und entfernen; Übungen abhaken', () => {
    store.setSteps(TODAY, 9876.4);
    expect(store.getDayRecord(TODAY)?.steps).toBe(9876);
    store.setSteps(TODAY, null);
    expect(store.getDayRecord(TODAY)?.steps).toBeUndefined();
    expect(store.toggleExerciseDone(TODAY, 'pushup')).toBe(true);
    expect(store.getDayRecord(TODAY)?.exercises).toEqual(['pushup']);
    expect(store.toggleExerciseDone(TODAY, 'pushup')).toBe(false);
    expect(store.getDayRecord(TODAY)?.exercises).toBeUndefined();
  });

  it('Schnell-Hinzufügen nimmt die Menge wie zuletzt', () => {
    const [first] = store.logFoods(TODAY, 'breakfast', [{ food: { catalog: 'skyr' }, amount: 250, unit: 'g', grams: 250 }]);
    const again = store.quickAdd(first.foodId, TODAY, 'snacks');
    expect(again).toMatchObject({ amount: 250, unit: 'g', grams: 250, meal: 'snacks' });
  });

  it('Eintrag in andere Mahlzeit verschieben', () => {
    const [e] = store.logFoods(TODAY, 'breakfast', [{ food: { catalog: 'ei' }, amount: 2, unit: 'Stück', grams: 120 }]);
    store.updateFoodEntry(e.id, { meal: 'dinner' });
    const moved = store.getState().data.entries.find((x) => x.id === e.id) as FoodEntry;
    expect(moved.meal).toBe('dinner');
    expect(moved.grams).toBe(120);
  });

  it('Coach-Vorlieben und Geräte-Auswahl landen in den Einstellungen', () => {
    store.setCoachPrefs('  vegetarisch, keine Pilze  ');
    store.setTrainingEquipment('home');
    expect(store.getState().data.settings).toMatchObject({ coachPrefs: 'vegetarisch, keine Pilze', trainingEquipment: 'home' });
    store.setCoachPrefs('   ');
    expect(store.getState().data.settings?.coachPrefs).toBeUndefined();
  });
});
