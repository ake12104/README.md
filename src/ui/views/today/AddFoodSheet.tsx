// Lebensmittel suchen (Meine Lebensmittel + Katalog), Menge wählen, eintragen.
import { useState } from 'preact/hooks';
import type { ISODate, MealSlot } from '../../../types';
import { MEAL_LABELS } from '../../../core/constants';
import { defaultPortion, hitFromFood, type EntryAmount, type FoodSearchHit } from '../../../core/foods';
import { roundNutrients, scaleNutrients } from '../../../core/nutrition';
import { logFoods, setEntriesDeleted } from '../../../data/store';
import { toastUndo } from '../../dialogs';
import { fmtInt, fmtNum } from '../../format';
import { AmountEditor } from '../../components/AmountEditor';
import { FoodEditor } from '../../components/FoodEditor';
import { FoodPicker } from '../../components/FoodPicker';
import { Icon } from '../../components/Icons';
import { LabelScan } from '../../components/LabelScan';
import { OffSearchSheet } from '../../components/OffSearchSheet';
import { MacroLine } from '../../components/MacroBars';
import { MealSelect } from '../../components/MealSelect';
import { Sheet } from '../../components/Sheet';

export interface AddFoodSheetProps {
  open: boolean;
  onClose: () => void;
  date: ISODate;
  meal: MealSlot;
  preselect?: FoodSearchHit | null;
}

export function AddFoodSheet(props: AddFoodSheetProps) {
  return (
    <Sheet open={props.open} onClose={props.onClose} title={`Zu ${MEAL_LABELS[props.meal]} hinzufügen`}>
      <AddFoodBody {...props} />
    </Sheet>
  );
}

function AddFoodBody({ onClose, date, meal: initialMeal, preselect }: AddFoodSheetProps) {
  const [hit, setHit] = useState<FoodSearchHit | null>(preselect ?? null);
  const [amt, setAmt] = useState<EntryAmount>(() => (preselect ? defaultPortion(preselect) : { amount: 100, unit: 'g', grams: 100 }));
  const [meal, setMeal] = useState(initialMeal);
  const [creating, setCreating] = useState<string | null>(null);
  const [off, setOff] = useState(false);

  const pick = (h: FoodSearchHit) => {
    setHit(h);
    setAmt(defaultPortion(h));
  };

  if (!hit) {
    return (
      <>
        <FoodPicker
          autofocus
          onPick={pick}
          onCreate={(name) => setCreating(name)}
          actions={
            <>
              <button type="button" class="btn small" onClick={() => setOff(true)}>
                <Icon.globe /> Websuche (Marken)
              </button>
              <LabelScan class="btn small" onSaved={(food) => pick(hitFromFood(food))}>
                <Icon.camera /> Etikett-Foto
              </LabelScan>
            </>
          }
        />
        <OffSearchSheet open={off} onClose={() => setOff(false)} onSaved={(food) => pick(hitFromFood(food))} />
        <FoodEditor
          open={creating !== null}
          onClose={() => setCreating(null)}
          initial={{ name: creating ?? '' }}
          onSaved={(food) => pick(hitFromFood(food))}
        />
      </>
    );
  }

  const n = roundNutrients(scaleNutrients(hit.per100, amt.grams));
  const add = () => {
    if (!(amt.grams > 0)) return;
    const ref = hit.source === 'mine' ? { mine: hit.id } : { catalog: hit.id };
    const [entry] = logFoods(date, meal, [{ food: ref, ...amt }]);
    if (entry) toastUndo(`${entry.name} → ${MEAL_LABELS[meal]}`, () => setEntriesDeleted([entry.id], true));
    onClose();
  };

  return (
    <>
      <div class="row">
        <button type="button" class="icon-btn" aria-label="Zurück zur Suche" onClick={() => setHit(null)}>
          <Icon.chevronLeft />
        </button>
        <div class="grow">
          <strong>{hit.name}</strong>
          <div class="muted" style={{ fontSize: '0.85rem' }}>
            {fmtInt(hit.per100.kcal)} kcal / 100 {hit.baseUnit}
            {hit.source === 'catalog' && ' · aus dem Grundkatalog, wird in „Meine Lebensmittel“ übernommen'}
          </div>
        </div>
      </div>
      <AmountEditor food={hit} value={amt} onChange={setAmt} autofocus onEnter={add} />
      <div class="note">
        <div class="grow">
          <p>
            <strong>{fmtInt(n.kcal)} kcal</strong> · {fmtNum(amt.grams, 1)} {hit.baseUnit}
          </p>
          <MacroLine n={n} />
        </div>
      </div>
      <MealSelect value={meal} onChange={setMeal} />
      <button type="button" class="btn primary block" onClick={add} disabled={!(amt.grams > 0)}>
        <Icon.plus /> Hinzufügen
      </button>
    </>
  );
}
