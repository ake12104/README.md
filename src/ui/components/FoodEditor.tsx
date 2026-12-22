// Lebensmittel anlegen/korrigieren (Werte pro 100 g/ml, Portionen, Suchbegriffe, Favorit).
import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import type { BaseUnit, Food, FoodSource } from '../../types';
import { cleanFoodDraft, nutritionChanged, type FoodDraft } from '../../core/foods';
import { kcalFromMacros, validatePer100 } from '../../core/nutrition';
import { createFood, entryCountForFood, getFood, setFoodDeleted, updateFood } from '../../data/store';
import { choose, confirmDialog, toast, toastUndo } from '../dialogs';
import { fmtInt } from '../format';
import { Field, NumberInput, Segmented, Switch } from './Fields';
import { Icon } from './Icons';
import { Sheet } from './Sheet';

interface ServingRow {
  key: number;
  label: string;
  grams: number | null;
}

interface FormState {
  name: string;
  brand: string;
  baseUnit: BaseUnit;
  kcal: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  fiber: number | null;
  sugar: number | null;
  salt: number | null;
  servings: ServingRow[];
  defaultServing: string | null;
  aliases: string;
  favorite: boolean;
  barcode?: string;
}

let rowKey = 0;

function toForm(d: Partial<FoodDraft> | Food | undefined): FormState {
  const p = d?.per100;
  return {
    name: d?.name ?? '',
    brand: d?.brand ?? '',
    baseUnit: d?.baseUnit ?? 'g',
    kcal: p?.kcal ?? null,
    protein: p?.protein ?? null,
    carbs: p?.carbs ?? null,
    fat: p?.fat ?? null,
    fiber: p?.fiber ?? null,
    sugar: p?.sugar ?? null,
    salt: p?.salt ?? null,
    servings: (d?.servings ?? []).map((s) => ({ key: ++rowKey, label: s.label, grams: s.grams })),
    defaultServing: d?.defaultServing ?? null,
    aliases: (d?.aliases ?? []).join(', '),
    favorite: d?.favorite ?? false,
    barcode: d?.barcode,
  };
}

function toDraft(f: FormState, source: FoodSource, base?: Food): FoodDraft {
  const opt = (v: number | null) => (v == null ? undefined : v);
  return {
    ...(base ?? {}),
    name: f.name,
    brand: f.brand,
    baseUnit: f.baseUnit,
    per100: { kcal: f.kcal ?? 0, protein: f.protein ?? 0, carbs: f.carbs ?? 0, fat: f.fat ?? 0, fiber: opt(f.fiber), sugar: opt(f.sugar), salt: opt(f.salt) },
    servings: f.servings.filter((s) => s.label.trim() && s.grams).map((s) => ({ label: s.label.trim(), grams: s.grams! })),
    defaultServing: f.defaultServing ?? undefined,
    aliases: f.aliases.split(/[,;]/).map((a) => a.trim()).filter(Boolean),
    favorite: f.favorite,
    barcode: f.barcode,
    source: base?.source ?? source,
  };
}

export interface FoodEditorProps {
  open: boolean;
  onClose: () => void;
  /** Bestehendes Lebensmittel bearbeiten */
  foodId?: string;
  /** Vorbelegung für neue Lebensmittel */
  initial?: Partial<FoodDraft>;
  source?: FoodSource;
  /** Nur Entwurf zurückgeben (z. B. in der Vorschau), nicht speichern */
  draftOnly?: boolean;
  onSaved?: (food: Food) => void;
  onDraft?: (draft: FoodDraft) => void;
  title?: string;
  note?: ComponentChildren;
}

export function FoodEditor(props: FoodEditorProps) {
  return (
    <Sheet open={props.open} onClose={props.onClose} title={props.title ?? (props.foodId ? 'Lebensmittel bearbeiten' : 'Neues Lebensmittel')} persistent>
      <FoodEditorBody {...props} />
    </Sheet>
  );
}

function FoodEditorBody({ onClose, foodId, initial, source = 'manual', draftOnly, onSaved, onDraft, note }: FoodEditorProps) {
  const existing = foodId ? getFood(foodId) : undefined;
  const [f, setF] = useState<FormState>(() => toForm(existing ?? initial));
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }));

  const warnings = useMemo(() => {
    if (f.kcal == null || f.protein == null || f.carbs == null || f.fat == null) return [];
    return validatePer100({ kcal: f.kcal, protein: f.protein, carbs: f.carbs, fat: f.fat, fiber: f.fiber ?? undefined });
  }, [f.kcal, f.protein, f.carbs, f.fat, f.fiber]);

  const calcKcal = () => {
    const kcal = kcalFromMacros({ protein: f.protein ?? 0, carbs: f.carbs ?? 0, fat: f.fat ?? 0, fiber: f.fiber ?? 0 });
    set('kcal', Math.round(kcal));
  };

  const save = async () => {
    if (!f.name.trim()) return setError('Bitte einen Namen eingeben.');
    if (f.kcal == null && f.protein == null && f.carbs == null && f.fat == null) return setError('Bitte mindestens die Nährwerte pro 100 g/ml eingeben.');
    const draft = toDraft(f, source, existing);
    if (draftOnly) {
      onDraft?.(cleanFoodDraft(draft));
      onClose();
      return;
    }
    if (existing) {
      const after = { ...existing, ...cleanFoodDraft(draft) } as Food;
      const n = entryCountForFood(existing.id);
      let recalc = false;
      if (n > 0 && nutritionChanged(existing, after)) {
        const choice = await choose(
          'Bestehende Einträge anpassen?',
          `${n} ${n === 1 ? 'Eintrag nutzt' : 'Einträge nutzen'} dieses Lebensmittel. Mit den neuen Werten neu berechnen?`,
          [
            { label: 'Ja, alle neu berechnen', value: 'recalc', tone: 'primary' },
            { label: 'Nein, nur für neue Einträge', value: 'keep' },
          ],
        );
        if (choice === null) return;
        recalc = choice === 'recalc';
      }
      const saved = updateFood(existing.id, draft, { recalcEntries: recalc });
      toast(recalc ? 'Gespeichert – Einträge neu berechnet' : 'Gespeichert');
      if (saved) onSaved?.(saved);
    } else {
      const food = createFood(draft);
      toast(`„${food.name}“ in Meine Lebensmittel gespeichert`);
      onSaved?.(food);
    }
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

  const unit = f.baseUnit;
  return (
    <>
      {note}
      <Field label="Name">
        <input class="input" value={f.name} autocomplete="off" placeholder="z. B. Skyr natur" onInput={(e) => set('name', e.currentTarget.value)} />
      </Field>
      <div class="grid-2">
        <Field label="Marke (optional)">
          <input class="input" value={f.brand} autocomplete="off" onInput={(e) => set('brand', e.currentTarget.value)} />
        </Field>
        <Segmented showLabel label="Basis" value={f.baseUnit} onChange={(v) => set('baseUnit', v)} options={[{ value: 'g', label: 'pro 100 g' }, { value: 'ml', label: 'pro 100 ml' }]} />
      </div>

      <div class="section-title">Nährwerte pro 100 {unit}</div>
      <div class="grid-2">
        <Field label="Energie">
          <NumberInput value={f.kcal} onChange={(v) => set('kcal', v)} suffix="kcal" digits={0} min={0} />
        </Field>
        <Field label="Protein">
          <NumberInput value={f.protein} onChange={(v) => set('protein', v)} suffix="g" min={0} />
        </Field>
        <Field label="Kohlenhydrate">
          <NumberInput value={f.carbs} onChange={(v) => set('carbs', v)} suffix="g" min={0} />
        </Field>
        <Field label="Fett">
          <NumberInput value={f.fat} onChange={(v) => set('fat', v)} suffix="g" min={0} />
        </Field>
      </div>
      <div class="row wrap">
        <button type="button" class="btn small" onClick={calcKcal} disabled={f.protein == null && f.carbs == null && f.fat == null}>
          kcal aus Makros berechnen
        </button>
        {f.protein != null && f.carbs != null && f.fat != null && (
          <small class="muted">Makros ergeben ≈ {fmtInt(kcalFromMacros({ protein: f.protein, carbs: f.carbs, fat: f.fat, fiber: f.fiber ?? 0 }))} kcal</small>
        )}
      </div>
      {warnings.length > 0 && (
        <div class="note" role="status">
          <Icon.alert class="icon-warn" />
          <div class="grow">
            {warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        </div>
      )}
      <details class="more">
        <summary>
          <Icon.chevronDown /> Ballaststoffe, Zucker, Salz
        </summary>
        <div class="grid-3">
          <Field label="Ballaststoffe">
            <NumberInput value={f.fiber} onChange={(v) => set('fiber', v)} suffix="g" min={0} />
          </Field>
          <Field label="Zucker">
            <NumberInput value={f.sugar} onChange={(v) => set('sugar', v)} suffix="g" min={0} />
          </Field>
          <Field label="Salz">
            <NumberInput value={f.salt} onChange={(v) => set('salt', v)} suffix="g" digits={2} min={0} />
          </Field>
        </div>
      </details>

      <div class="section-title">Portionen</div>
      <div class="stack-sm">
        {f.servings.map((s, i) => (
          <div class="row" key={s.key}>
            <input
              class="input grow"
              aria-label="Portionsname"
              placeholder="z. B. Stück, Scheibe, Becher"
              value={s.label}
              onInput={(e) => {
                const label = e.currentTarget.value;
                setF((st) => ({
                  ...st,
                  servings: st.servings.map((x, j) => (j === i ? { ...x, label } : x)),
                  defaultServing: st.defaultServing === s.label ? label : st.defaultServing,
                }));
              }}
            />
            <div style={{ width: '120px' }}>
              <NumberInput
                label="Gramm pro Portion"
                value={s.grams}
                suffix={unit}
                min={0}
                onChange={(v) => setF((st) => ({ ...st, servings: st.servings.map((x, j) => (j === i ? { ...x, grams: v } : x)) }))}
              />
            </div>
            <button
              type="button"
              class="icon-btn"
              aria-pressed={f.defaultServing === s.label && !!s.label}
              aria-label="Als Standardportion verwenden"
              title="Standardportion („2 Eier“ = 2 × diese Portion)"
              onClick={() => set('defaultServing', f.defaultServing === s.label ? null : s.label)}
            >
              {f.defaultServing === s.label && s.label ? <Icon.starFilled /> : <Icon.star />}
            </button>
            <button
              type="button"
              class="icon-btn"
              aria-label="Portion entfernen"
              onClick={() => setF((st) => ({ ...st, servings: st.servings.filter((_, j) => j !== i), defaultServing: st.defaultServing === s.label ? null : st.defaultServing }))}
            >
              <Icon.close />
            </button>
          </div>
        ))}
        <button type="button" class="btn small" onClick={() => set('servings', [...f.servings, { key: ++rowKey, label: f.servings.length ? '' : 'Stück', grams: null }])}>
          <Icon.plus /> Portion hinzufügen
        </button>
        <small class="field-hint">Der Stern markiert die Standardportion – sie wird bei „2 Eier“ oder beim Schnell-Hinzufügen verwendet.</small>
      </div>

      <Field label="Suchbegriffe (optional)" hint="Durch Komma getrennt, z. B. Plural oder andere Namen: eier, hühnerei">
        <input class="input" value={f.aliases} autocomplete="off" onInput={(e) => set('aliases', e.currentTarget.value)} />
      </Field>
      <Switch checked={f.favorite} onChange={(v) => set('favorite', v)} label="Favorit" description="Erscheint als Schnell-Chip auf „Heute“" />
      {f.barcode && <small class="muted">Barcode: {f.barcode}</small>}

      {error && (
        <p class="field-error" role="alert">
          <Icon.alert /> {error}
        </p>
      )}
      <div class="row">
        {existing && (
          <button type="button" class="btn danger" onClick={remove}>
            <Icon.trash /> Löschen
          </button>
        )}
        <button type="button" class="btn primary grow" onClick={save}>
          <Icon.check /> {draftOnly ? 'Übernehmen' : 'Speichern'}
        </button>
      </div>
    </>
  );
}
