// Eigene Rezepte (z. B. Proteinshake): Zutaten mit Gramm, Gesamtgewicht, Portionen → ein Lebensmittel mit „Portion“.
import { useMemo, useState } from 'preact/hooks';
import type { Food, RecipeIngredient } from '../../types';
import { defaultPortion, recipeToDraft } from '../../core/foods';
import { roundNutrients, scaleNutrients } from '../../core/nutrition';
import { adoptCatalogFood, getFood, saveRecipe, setFoodDeleted } from '../../data/store';
import { confirmDialog, toast, toastUndo } from '../dialogs';
import { fmtInt, fmtNum } from '../format';
import { useData } from '../hooks';
import { Field, NumberField, NumberInput, Switch } from './Fields';
import { FoodPicker } from './FoodPicker';
import { Icon } from './Icons';
import { MacroLine } from './MacroBars';
import { Sheet } from './Sheet';

export function RecipeEditor({ open, onClose, foodId, onSaved }: { open: boolean; onClose: () => void; foodId?: string | null; onSaved?: (f: Food) => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={foodId ? 'Rezept bearbeiten' : 'Neues Rezept'} persistent wide>
      <RecipeBody onClose={onClose} foodId={foodId ?? undefined} onSaved={onSaved} />
    </Sheet>
  );
}

function RecipeBody({ onClose, foodId, onSaved }: { onClose: () => void; foodId?: string; onSaved?: (f: Food) => void }) {
  const data = useData();
  const existing = foodId ? getFood(foodId) : undefined;
  const [name, setName] = useState(existing?.name ?? '');
  const [items, setItems] = useState<RecipeIngredient[]>(existing?.recipe?.ingredients.map((i) => ({ ...i })) ?? []);
  const [portions, setPortions] = useState<number | null>(existing?.recipe?.portions ?? 1);
  const [total, setTotal] = useState<number | null>(() => {
    const r = existing?.recipe;
    if (!r) return null;
    const sum = r.ingredients.reduce((s, i) => s + i.grams, 0);
    return Math.abs(r.totalGrams - sum) > 0.5 ? r.totalGrams : null;
  });
  const [favorite, setFavorite] = useState(existing?.favorite ?? true);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const foodsById = useMemo(() => new Map(data.foods.map((f) => [f.id, f])), [data.foods]);
  const sum = items.reduce((s, i) => s + (i.grams > 0 ? i.grams : 0), 0);
  const draft = recipeToDraft({ name: name.trim() || 'Rezept', ingredients: items, totalGrams: total, portions: portions ?? 1, favorite }, foodsById);
  const portionGrams = draft.servings?.[0]?.grams ?? 0;
  const perPortion = roundNutrients(scaleNutrients(draft.per100, portionGrams));

  const setGrams = (idx: number, grams: number | null) => setItems((list) => list.map((it, i) => (i === idx ? { ...it, grams: grams ?? 0 } : it)));

  const save = () => {
    if (!name.trim()) return setError('Bitte einen Namen eingeben.');
    if (!items.some((i) => i.grams > 0)) return setError('Bitte mindestens eine Zutat mit Menge hinzufügen.');
    const food = saveRecipe({ name: name.trim(), ingredients: items, totalGrams: total, portions: portions ?? 1, favorite }, existing?.id);
    toast(existing ? 'Rezept gespeichert' : `„${food.name}“ gespeichert${food.favorite ? ' – mit einem Tipp auf „Heute“ eintragbar' : ''}`);
    onSaved?.(food);
    onClose();
  };

  const remove = async () => {
    if (!existing) return;
    const ok = await confirmDialog({ title: `„${existing.name}“ löschen?`, message: 'Bereits erfasste Einträge bleiben erhalten.', confirmLabel: 'Löschen', danger: true });
    if (!ok) return;
    setFoodDeleted(existing.id, true);
    toastUndo(`„${existing.name}“ gelöscht`, () => setFoodDeleted(existing.id, false));
    onClose();
  };

  return (
    <>
      <Field label="Name" error={error && !name.trim() ? error : null}>
        <input class="input" value={name} placeholder="z. B. Proteinshake" autocomplete="off" onInput={(e) => setName(e.currentTarget.value)} />
      </Field>

      <div class="section-title">Zutaten</div>
      {items.length > 0 ? (
        <ul class="list card flush">
          {items.map((it, idx) => {
            const f = foodsById.get(it.foodId);
            const kcal = f ? scaleNutrients(f.per100, it.grams).kcal : 0;
            return (
              <li key={`${it.foodId}-${idx}`} class="list-item">
                <span class="grow">
                  <span class="title">{it.name}</span>
                  <span class="sub">{f ? `${fmtInt(kcal)} kcal` : 'Lebensmittel gelöscht – Werte fehlen'}</span>
                </span>
                <span style={{ width: '120px' }}>
                  <NumberInput value={it.grams} onChange={(g) => setGrams(idx, g)} digits={1} min={0} suffix={f?.baseUnit ?? 'g'} label={`Menge ${it.name}`} />
                </span>
                <button type="button" class="icon-btn" aria-label={`${it.name} entfernen`} onClick={() => setItems((list) => list.filter((_, i) => i !== idx))}>
                  <Icon.close />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p class="empty">Noch keine Zutaten.</p>
      )}
      <button type="button" class="btn" onClick={() => setPicking(true)}>
        <Icon.plus /> Zutat hinzufügen
      </button>
      {error && name.trim() && (
        <p class="field-error">
          <Icon.alert /> {error}
        </p>
      )}

      <div class="grid-2">
        <NumberField label="Portionen" value={portions} onChange={setPortions} digits={0} min={1} max={100} />
        <NumberField label="Gesamtgewicht (fertig)" value={total} onChange={setTotal} digits={0} min={0} suffix="g" placeholder={sum > 0 ? fmtInt(sum) : '–'} />
      </div>
      <p class="field-hint">Gesamtgewicht leer lassen = Summe der Zutaten. Beim Kochen verdunstet Wasser – dann das fertige Gewicht wiegen.</p>

      <div class="note">
        <Icon.book />
        <div class="grow">
          <p>
            <strong>1 Portion = {fmtNum(portionGrams, 0)} g · {fmtInt(perPortion.kcal)} kcal</strong>
          </p>
          <MacroLine n={perPortion} />
        </div>
      </div>
      <Switch checked={favorite} onChange={setFavorite} label="Als Schnell-Chip auf „Heute“" description="Ein Tipp trägt 1 Portion ein." />

      <div class="row">
        {existing && (
          <button type="button" class="btn danger" onClick={remove}>
            <Icon.trash /> Löschen
          </button>
        )}
        <button type="button" class="btn primary grow" onClick={save}>
          <Icon.check /> Rezept speichern
        </button>
      </div>

      <Sheet open={picking} onClose={() => setPicking(false)} title="Zutat wählen">
        <FoodPicker
          autofocus
          onPick={(h) => {
            const food = h.source === 'mine' ? getFood(h.id) : adoptCatalogFood(h.id);
            if (!food) return;
            const grams = defaultPortion(food).grams;
            setItems((list) => [...list, { foodId: food.id, name: food.brand ? `${food.name} (${food.brand})` : food.name, grams: Math.round(grams) || 100 }]);
            setPicking(false);
          }}
        />
      </Sheet>
    </>
  );
}
