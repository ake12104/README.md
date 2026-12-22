// Menge + Einheit (Portionen des Lebensmittels oder g/ml) mit Umrechnung in Gramm.
import type { BaseUnit, Serving } from '../../types';
import { convertAmount, gramsPerUnit, unitOptions, type EntryAmount } from '../../core/foods';
import { fmtNum } from '../format';
import { NumberInput } from './Fields';

export interface AmountFood {
  servings: Serving[];
  baseUnit: BaseUnit;
}

export function AmountEditor({ food, value, onChange, autofocus, onEnter }: {
  food: AmountFood;
  value: EntryAmount;
  onChange: (v: EntryAmount) => void;
  autofocus?: boolean;
  onEnter?: () => void;
}) {
  const units = unitOptions(food, value.unit);
  const perUnit = gramsPerUnit(food, value.unit) ?? (value.amount > 0 ? value.grams / value.amount : 1);
  return (
    <div class="grid-2">
      <NumberInput
        label="Menge"
        value={value.amount}
        digits={2}
        min={0}
        autofocus={autofocus}
        onEnter={onEnter}
        onChange={(n) => {
          const amount = n ?? 0;
          onChange({ amount, unit: value.unit, grams: amount * perUnit });
        }}
      />
      <select
        class="select"
        aria-label="Einheit"
        value={value.unit}
        onChange={(e) => {
          const unit = e.currentTarget.value;
          onChange(convertAmount(food, value.grams, unit));
        }}
      >
        {units.map((u) => {
          const g = gramsPerUnit(food, u);
          return (
            <option key={u} value={u}>
              {g && g !== 1 ? `${u} (${fmtNum(g, 1)} ${food.baseUnit})` : u}
            </option>
          );
        })}
      </select>
    </div>
  );
}
