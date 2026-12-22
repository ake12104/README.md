import type { MealSlot } from '../../types';
import { MEAL_SLOTS } from '../../core/constants';
import { Segmented } from './Fields';

const SHORT: Record<MealSlot, string> = { breakfast: 'Frühstück', lunch: 'Mittag', dinner: 'Abend', snacks: 'Snacks' };

export function MealSelect({ value, onChange }: { value: MealSlot; onChange: (m: MealSlot) => void }) {
  return <Segmented showLabel label="Mahlzeit" value={value} onChange={onChange} options={MEAL_SLOTS.map((m) => ({ value: m, label: SHORT[m] }))} />;
}
