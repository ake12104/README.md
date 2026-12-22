// Deterministische Beispieldaten: 5 Wochen Diät-Phase mit Wiegungen, Mahlzeiten, Training und Autopilot-Historie.
import type { ActivityEntry, AppData, AutopilotState, DayRecord, Food, FoodEntry, ISODate, MealSlot, TrainingPlan, WeighIn } from '../types';
import { addDays, dateRange, fromISODate, weekdayIndex } from './dates';
import { getCatalogFood } from './catalog';
import { uuid } from './ids';
import { findServing, recipePer100, roundNutrients, scaleNutrients } from './nutrition';
import { netActivityKcal, getActivity } from './activities';
import { applyPhaseDefaults, DEFAULT_SESSION, defaultGoals, emptyPlanDays } from './targets';
import { runAutopilot } from './autopilot';
import { DEFAULT_AI_MODEL } from './constants';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function at(date: ISODate, hour: number, minute = 0): number {
  const d = fromISODate(date);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
}

type Item = [catalogId: string, amount: number, unit?: string];

const BREAKFASTS: Item[][] = [
  [['haferflocken', 60], ['skyr', 300], ['beeren_tk', 100]],
  [['vollkornbrot', 2, 'Scheibe'], ['ei', 2, 'Stück'], ['putenaufschnitt', 80]],
  [['magerquark', 250], ['haferflocken', 50], ['banane', 1, 'Stück']],
];
const LUNCHES: Item[][] = [
  [['haehnchenbrust', 220], ['reis_gekocht', 260], ['brokkoli', 200]],
  [['nudeln_gekocht', 260], ['thunfisch', 150], ['passierte_tomaten', 150]],
  [['lachs', 175], ['kartoffeln', 380], ['brokkoli', 200]],
];
const DINNERS: Item[][] = [
  [['vollkornbrot', 3, 'Scheibe'], ['magerquark', 250], ['putenaufschnitt', 80]],
  [['ei', 3, 'Stück'], ['vollkornbrot', 2, 'Scheibe'], ['huettenkaese', 200], ['tomate', 2, 'Stück']],
  [['haehnchenbrust', 200], ['reis_gekocht', 200], ['olivenoel', 1, 'EL']],
];

/** Im Reiter „Training“ abgehakte Übungen je Einheit (IDs aus core/exercises.ts) */
const DEMO_EXERCISES: Record<string, string[]> = {
  kraft_push: ['bankdruecken', 'kh-schraeg', 'seitheben', 'pushdown'],
  kraft_pull: ['klimmzug', 'kabelrudern', 'hammer', 'face-pull'],
  kraft_beine: ['plank', 'kabel-crunch'],
};

export function createDemoData(today: ISODate, now: number): AppData {
  const rand = rng(20240611);
  const start = addDays(today, -35);
  const profile = { sex: 'male' as const, birthDate: '1992-04-18', heightCm: 181, weightKg: 86, activityLevel: 'light' as const, bodyFatPct: null, bmrFormula: 'mifflin' as const, updatedAt: now };
  const goals = { ...applyPhaseDefaults(defaultGoals('diet', start, now), 'diet', start, now) };
  // Wochenplan: Push (Mo), Pull (Mi), Beine (Fr) – je 60 min
  const planDays = emptyPlanDays();
  planDays[0] = [{ ...DEFAULT_SESSION, id: 'demo-mo', activityId: 'kraft_push' }];
  planDays[2] = [{ ...DEFAULT_SESSION, id: 'demo-mi', activityId: 'kraft_pull' }];
  planDays[4] = [{ ...DEFAULT_SESSION, id: 'demo-fr', activityId: 'kraft_beine' }];
  const plan: TrainingPlan = { days: planDays, updatedAt: now };

  // Eigene Lebensmittel als Kopien aus dem Katalog
  const foods = new Map<string, Food>();
  const ensure = (catalogId: string): Food => {
    const existing = foods.get(catalogId);
    if (existing) return existing;
    const c = getCatalogFood(catalogId);
    if (!c) throw new Error(`Demo: Katalog-ID fehlt: ${catalogId}`);
    const f: Food = {
      id: uuid(), createdAt: at(start, 8), updatedAt: at(start, 8), name: c.name, aliases: [...c.aliases], baseUnit: c.baseUnit,
      per100: { ...c.per100 }, servings: c.servings.map((s) => ({ ...s })), defaultServing: c.defaultServing,
      source: 'catalog', catalogId: c.id, favorite: false, useCount: 0,
    };
    foods.set(catalogId, f);
    return f;
  };

  // Rezept: Proteinshake mit einem Tipp
  const shakeParts: Item[] = [['whey', 30], ['milch_fettarm', 300], ['banane', 1, 'Stück']];
  const shakeIngredients = shakeParts.map(([id, amount, unit]) => {
    const f = ensure(id);
    const grams = unit ? amount * (findServing(f.servings, unit)?.grams ?? 100) : amount;
    return { foodId: f.id, name: f.name, grams };
  });
  const shakeTotal = shakeIngredients.reduce((s, i) => s + i.grams, 0);
  const byId = new Map([...foods.values()].map((f) => [f.id, f]));
  const shake: Food = {
    id: uuid(), createdAt: at(start, 9), updatedAt: at(start, 9), name: 'Proteinshake (Whey, Milch, Banane)', aliases: ['proteinshake', 'shake', 'mein shake'],
    baseUnit: 'g', per100: recipePer100(shakeIngredients, byId, shakeTotal), servings: [{ label: 'Portion', grams: shakeTotal }], defaultServing: 'Portion',
    source: 'recipe', favorite: true, recipe: { ingredients: shakeIngredients, totalGrams: shakeTotal, portions: 1 }, useCount: 0,
  };

  const entries: (FoodEntry | ActivityEntry)[] = [];
  // Nach der ersten Autopilot-Korrektur fallen die Beilagen kleiner aus (Protein bleibt gleich)
  const SIDES = new Set(['reis_gekocht', 'nudeln_gekocht', 'kartoffeln', 'haferflocken']);
  let portion = 1;
  const addFood = (date: ISODate, meal: MealSlot, hour: number, item: Item | { food: Food; amount: number; unit: string }) => {
    let food: Food;
    let amount: number;
    let unit: string;
    if (Array.isArray(item)) {
      food = ensure(item[0]);
      amount = !item[2] && SIDES.has(item[0]) ? Math.round((item[1] * portion) / 10) * 10 : item[1];
      unit = item[2] ?? food.baseUnit;
    } else ({ food, amount, unit } = item);
    const serving = findServing(food.servings, unit);
    const grams = serving ? amount * serving.grams : amount;
    food.useCount++;
    food.lastUsedAt = at(date, hour);
    entries.push({
      id: uuid(), createdAt: at(date, hour, entries.length % 50), updatedAt: at(date, hour, entries.length % 50), kind: 'food', date, meal,
      foodId: food.id, name: food.name, amount, unit, grams, nutrients: roundNutrients(scaleNutrients(food.per100, grams)),
    });
  };
  const addActivity = (date: ISODate, hour: number, activityId: string, durationMin: number, weightKg: number) => {
    const def = getActivity(activityId)!;
    entries.push({
      id: uuid(), createdAt: at(date, hour), updatedAt: at(date, hour), kind: 'activity', date, activityId, name: def.name,
      durationMin, met: def.met, intensity: 'normal', kcal: Math.round(netActivityKcal(def.met, weightKg, durationMin)), role: 'auto',
    });
  };
  const dayRecords: DayRecord[] = [];

  // Wiegungen Mo/Mi/Sa: erst ≈ 0,3 kg/Woche (zu langsam für die Diät → Autopilot korrigiert),
  // ab der Korrektur vor 2 Wochen ≈ 0,55 kg/Woche (im Zielkorridor)
  const weighIns: WeighIn[] = [];
  const days = dateRange(addDays(today, -34), today);
  const turn = 20; // Tag-Index der Korrektur (heute − 14)
  for (const date of days) {
    const idx = days.indexOf(date);
    const wd = weekdayIndex(date);
    const expected = 86 - (0.3 / 7) * Math.min(idx, turn) - (0.55 / 7) * Math.max(0, idx - turn);
    if ([0, 2, 5].includes(wd)) {
      const noise = (rand() - 0.5) * 0.3 + (wd === 0 ? 0.1 : 0);
      weighIns.push({ id: uuid(), createdAt: at(date, 7, 15), updatedAt: at(date, 7, 15), date, weightKg: Math.round((expected + noise) * 10) / 10 });
    }

    portion = idx >= turn ? 0.75 : 1;
    const isToday = date === today;
    const session = plan.days[wd][0];
    const training = !!session;
    const v = idx % 3;
    const weekend = wd >= 5;
    BREAKFASTS[v].forEach((it) => addFood(date, 'breakfast', 8, it));
    if (isToday) {
      addFood(date, 'snacks', 10, ['cappuccino', 1, 'Tasse']);
      dayRecords.push({ id: date, date, steps: 5400, createdAt: at(date, 9), updatedAt: at(date, 9) });
      continue;
    }
    LUNCHES[(v + 1) % 3].forEach((it) => addFood(date, 'lunch', 13, it));
    DINNERS[(v + 2) % 3].forEach((it) => addFood(date, 'dinner', 19, it));
    if (training) {
      addFood(date, 'snacks', 17, { food: shake, amount: 1, unit: 'Portion' });
      addActivity(date, 18, session.activityId, session.durationMin, expected);
      const exercises = DEMO_EXERCISES[session.activityId];
      if (exercises) dayRecords.push({ id: date, date, exercises, createdAt: at(date, 19, 30), updatedAt: at(date, 19, 30) });
    } else {
      addFood(date, 'snacks', 16, ['apfel', 1, 'Stück']);
      addFood(date, 'snacks', 16, ['skyr', 250]);
    }
    if (weekend) {
      addFood(date, 'snacks', 15, ['cappuccino', 1, 'Tasse']);
      addFood(date, 'snacks', 21, ['vollmilchschokolade', 6, 'Stück']);
      if (wd === 5) addActivity(date, 10, 'joggen', 40, expected);
      if (wd === 6) addActivity(date, 15, 'gehen', 60, expected);
    }
    // Anfangs etwas großzügiger genascht (Wochen vor der ersten Autopilot-Korrektur)
    const nuts = rand() < 0.25;
    if (idx < 14 || nuts) addFood(date, 'snacks', 11, ['mandeln', 1, 'Handvoll']);
  }

  // Autopilot-Historie: wöchentliche Prüfungen vor 14 und 7 Tagen sowie heute
  let autopilot: AutopilotState = { enabled: true, adjustKcal: 0, lastCheckDate: null, history: [], updatedAt: now };
  for (const offset of [-14, -7, 0]) {
    const day = addDays(today, offset);
    const res = runAutopilot({ profile, goals, plan, autopilot, weighIns: weighIns.filter((w) => w.date <= day), today: day }, at(day, 7, 30), true);
    autopilot = res.state;
  }

  return {
    foods: [...foods.values(), shake],
    entries,
    weighIns,
    days: dayRecords,
    profile,
    goals,
    plan,
    autopilot,
    settings: { onboardingDone: true, aiModel: DEFAULT_AI_MODEL, updatedAt: now },
  };
}
