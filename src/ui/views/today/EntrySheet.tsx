// Eintrag bearbeiten: Menge, Mahlzeit, löschen (mit Rückgängig).
import { useState } from 'preact/hooks';
import type { FoodEntry, MealSlot } from '../../../types';
import type { EntryAmount } from '../../../core/foods';
import { roundNutrients } from '../../../core/nutrition';
import { getFood, setEntriesDeleted, updateFoodEntry } from '../../../data/store';
import { toastUndo } from '../../dialogs';
import { fmtInt, fmtNum } from '../../format';
import { navigate } from '../../hooks';
import { AmountEditor } from '../../components/AmountEditor';
import { Icon } from '../../components/Icons';
import { MacroLine } from '../../components/MacroBars';
import { MealSelect } from '../../components/MealSelect';
import { Sheet } from '../../components/Sheet';

export function EntrySheet({ entry, onClose }: { entry: FoodEntry | null; onClose: () => void }) {
  return (
    <Sheet open={!!entry} onClose={onClose} title={entry?.name ?? ''}>
      {entry && <EntryBody entry={entry} onClose={onClose} />}
    </Sheet>
  );
}

function EntryBody({ entry, onClose }: { entry: FoodEntry; onClose: () => void }) {
  const food = getFood(entry.foodId);
  const amountFood = food && !food.deleted ? food : { servings: [], baseUnit: 'g' as const };
  const [amt, setAmt] = useState<EntryAmount>({ amount: entry.amount, unit: entry.unit, grams: entry.grams });
  const [meal, setMeal] = useState<MealSlot>(entry.meal);
  const f = entry.grams > 0 ? amt.grams / entry.grams : 0;
  const n = roundNutrients({ kcal: entry.nutrients.kcal * f, protein: entry.nutrients.protein * f, carbs: entry.nutrients.carbs * f, fat: entry.nutrients.fat * f });

  const save = () => {
    updateFoodEntry(entry.id, { ...amt, meal });
    onClose();
  };
  const remove = () => {
    setEntriesDeleted([entry.id], true);
    toastUndo(`${entry.name} gelöscht`, () => setEntriesDeleted([entry.id], false));
    onClose();
  };

  return (
    <>
      <AmountEditor food={amountFood} value={amt} onChange={setAmt} onEnter={save} />
      <div class="note">
        <div class="grow">
          <p>
            <strong>{fmtInt(n.kcal)} kcal</strong> · {fmtNum(amt.grams, 1)} {amountFood.baseUnit}
          </p>
          <MacroLine n={n} />
        </div>
      </div>
      <MealSelect value={meal} onChange={setMeal} />
      {food && !food.deleted && (
        <button
          type="button"
          class="btn ghost"
          onClick={() => {
            onClose();
            navigate('essen', { food: food.id });
          }}
        >
          <Icon.edit /> Werte von „{food.name}“ korrigieren
        </button>
      )}
      <div class="row">
        <button type="button" class="btn danger" onClick={remove}>
          <Icon.trash /> Löschen
        </button>
        <button type="button" class="btn primary grow" onClick={save} disabled={!(amt.grams > 0)}>
          <Icon.check /> Speichern
        </button>
      </div>
    </>
  );
}
