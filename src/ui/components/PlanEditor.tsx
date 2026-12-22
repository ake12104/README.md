// Wochenplan: Einheiten je Wochentag mit Sportart, Dauer, Intensität und optional kcal laut Sportuhr (CLAUDE.md §3.3).
import { useState } from 'preact/hooks';
import type { DayTargets, Intensity, PlannedSession } from '../../types';
import { ACTIVITIES, INTENSITIES, INTENSITY_LABELS, activityName, plannedSessionKcal, type ActivityCategory } from '../../core/activities';
import { WEEKDAY_LONG, WEEKDAY_SHORT } from '../../core/dates';
import { uuid } from '../../core/ids';
import { DEFAULT_SESSION } from '../../core/targets';
import { fmtInt } from '../format';
import { Field, NumberField, Segmented } from './Fields';
import { Icon } from './Icons';
import { Sheet } from './Sheet';

export type PlanDays = PlannedSession[][];

const GROUPS: { label: string; category: ActivityCategory }[] = [
  { label: 'Kraft', category: 'strength' },
  { label: 'Ausdauer', category: 'cardio' },
  { label: 'Sport & Spiel', category: 'sport' },
  { label: 'Beweglichkeit', category: 'mobility' },
];

export const DURATION_CHOICES = [30, 45, 60, 75, 90];

export function ActivitySelect({ value, onChange, label = 'Sportart' }: { value: string; onChange: (id: string) => void; label?: string }) {
  return (
    <Field label={label}>
      <select class="select" value={value} onChange={(e) => onChange(e.currentTarget.value)}>
        {GROUPS.map((g) => (
          <optgroup key={g.category} label={g.label}>
            {ACTIVITIES.filter((a) => a.category === g.category).map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </Field>
  );
}

/** Dauer-Schnellwahl (30–90 min) plus freies Feld. */
export function DurationPicker({ value, onChange }: { value: number; onChange: (min: number) => void }) {
  return (
    <div class="field">
      <span class="field-label">Dauer</span>
      <div class="chips wrap" role="group" aria-label="Dauer">
        {DURATION_CHOICES.map((m) => (
          <button type="button" key={m} class="chip" aria-pressed={value === m} onClick={() => onChange(m)}>
            {m} min
          </button>
        ))}
      </div>
      <NumberField label="Eigene Dauer" value={value} onChange={(n) => n != null && n > 0 && onChange(Math.round(n))} digits={0} min={5} max={600} suffix="min" />
    </div>
  );
}

export function IntensityPicker({ value, onChange }: { value: Intensity; onChange: (v: Intensity) => void }) {
  return <Segmented label="Intensität" showLabel value={value} onChange={onChange} options={INTENSITIES.map((i) => ({ value: i, label: INTENSITY_LABELS[i] }))} />;
}

export function sessionLabel(s: PlannedSession): string {
  const parts = [activityName(s.activityId), `${s.durationMin} min`];
  if (s.intensity !== 'normal') parts.push(INTENSITY_LABELS[s.intensity].toLowerCase());
  return parts.join(' · ');
}

interface Editing {
  wd: number;
  index: number | null; // null = neue Einheit
  draft: PlannedSession;
}

export function PlanEditor({ value, onChange, weightKg }: { value: PlanDays; onChange: (v: PlanDays) => void; weightKg: number }) {
  const [editing, setEditing] = useState<Editing | null>(null);
  const trainingDays = value.filter((d) => d.length > 0).length;
  const sessions = value.flat();
  const weekKcal = sessions.reduce((sum, s) => sum + plannedSessionKcal(s, weightKg), 0);

  const add = (wd: number) => {
    const template = value[wd][value[wd].length - 1] ?? value.find((d) => d.length > 0)?.[0] ?? DEFAULT_SESSION;
    setEditing({ wd, index: null, draft: { ...template, id: uuid() } });
  };
  const save = (e: Editing) => {
    const next = value.map((d) => [...d]);
    if (e.index == null) next[e.wd].push(e.draft);
    else next[e.wd][e.index] = e.draft;
    onChange(next);
    setEditing(null);
  };
  const remove = (e: Editing) => {
    if (e.index == null) return setEditing(null);
    onChange(value.map((d, wd) => (wd === e.wd ? d.filter((_, j) => j !== e.index) : d)));
    setEditing(null);
  };

  return (
    <div class="stack">
      <ul class="plan-days" aria-label="Einheiten je Wochentag">
        {WEEKDAY_SHORT.map((short, wd) => (
          <li key={short} class={value[wd].length ? 'plan-day on' : 'plan-day'}>
            <span class="plan-wd" title={WEEKDAY_LONG[wd]}>
              {short}
            </span>
            <div class="plan-sessions">
              {value[wd].length === 0 && <span class="muted plan-rest">Ruhetag</span>}
              {value[wd].map((s, j) => (
                <button type="button" key={s.id} class="chip on" onClick={() => setEditing({ wd, index: j, draft: { ...s } })} aria-label={`${WEEKDAY_LONG[wd]}: ${sessionLabel(s)} – bearbeiten`}>
                  {s.kcal != null && <Icon.watch />}
                  {sessionLabel(s)}
                </button>
              ))}
              <button type="button" class="chip" onClick={() => add(wd)} aria-label={`Einheit am ${WEEKDAY_LONG[wd]} hinzufügen`}>
                <Icon.plus />
                {value[wd].length === 0 ? 'Einheit' : ''}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p class="field-hint">
        {trainingDays === 0
          ? 'Noch keine Trainingstage geplant.'
          : `${trainingDays} Trainingstage, ${sessions.length} ${sessions.length === 1 ? 'Einheit' : 'Einheiten'}, zusammen ≈ ${fmtInt(Math.round(weekKcal / 10) * 10)} kcal pro Woche.`}{' '}
        Die Einheiten kommen an ihrem Tag zur Erhaltung dazu, vor allem als Kohlenhydrate. Protein bleibt gleich.
      </p>
      <SessionSheet editing={editing} weightKg={weightKg} onClose={() => setEditing(null)} onSave={save} onRemove={remove} />
    </div>
  );
}

function SessionSheet({ editing, ...rest }: { editing: Editing | null; weightKg: number; onClose: () => void; onSave: (e: Editing) => void; onRemove: (e: Editing) => void }) {
  if (!editing) return null;
  return <SessionSheetInner key={`${editing.wd}:${editing.draft.id}`} editing={editing} {...rest} />;
}

function SessionSheetInner({ editing, weightKg, onClose, onSave, onRemove }: { editing: Editing; weightKg: number; onClose: () => void; onSave: (e: Editing) => void; onRemove: (e: Editing) => void }) {
  const [d, setDraft] = useState<PlannedSession>(editing.draft);
  const set = (patch: Partial<PlannedSession>) => setDraft({ ...d, ...patch });
  const estimate = plannedSessionKcal({ ...d, kcal: null }, weightKg);
  return (
    <Sheet
      open
      onClose={onClose}
      title={`${editing.index == null ? 'Einheit hinzufügen' : 'Einheit bearbeiten'} · ${WEEKDAY_LONG[editing.wd]}`}
      footer={
        <div class="row between">
          {editing.index != null ? (
            <button type="button" class="btn ghost danger" onClick={() => onRemove(editing)}>
              <Icon.trash /> Entfernen
            </button>
          ) : (
            <span />
          )}
          <button type="button" class="btn primary" onClick={() => onSave({ ...editing, draft: d })}>
            <Icon.check /> Übernehmen
          </button>
        </div>
      }
    >
      <div class="stack">
        <ActivitySelect value={d.activityId} onChange={(activityId) => set({ activityId })} />
        <DurationPicker value={d.durationMin} onChange={(durationMin) => set({ durationMin })} />
        <IntensityPicker value={d.intensity} onChange={(intensity) => set({ intensity })} />
        <NumberField
          label="kcal laut Sportuhr"
          value={d.kcal}
          onChange={(n) => set({ kcal: n == null ? null : Math.max(0, Math.round(n)) })}
          digits={0}
          min={0}
          max={3000}
          suffix="kcal"
          placeholder={`≈ ${fmtInt(Math.round(estimate / 10) * 10)} geschätzt`}
          hint="Optional. Leer = Schätzung aus Sportart, Dauer und Intensität (Netto-kcal über dem Grundumsatz)."
        />
      </div>
    </Sheet>
  );
}

/** Zielvorschau Mo–So nach Plan (Balkenhöhe = kcal). */
export function PlanWeekPreview({ targets }: { targets: DayTargets[] }) {
  if (!targets.length) return null;
  const max = Math.max(...targets.map((t) => t.kcal));
  const rest = targets.find((t) => t.dayType === 'rest');
  return (
    <div class="stack-sm">
      <div class="plan-week" role="img" aria-label={targets.map((t, i) => `${WEEKDAY_LONG[i]} ${fmtInt(t.kcal)} kcal`).join(', ')}>
        {targets.map((t, i) => (
          <div key={i} class={t.dayType === 'training' ? 'pw-day on' : 'pw-day'}>
            <span class="pw-wd">{WEEKDAY_SHORT[i]}</span>
            <b class="num">{fmtInt(t.kcal)}</b>
            <i style={{ height: `${Math.round(16 + (40 * t.kcal) / max)}px` }} />
            <small>{t.dayType === 'training' ? `+${fmtInt(t.trainingBonus)}` : 'Ruhe'}</small>
          </div>
        ))}
      </div>
      {rest && (
        <p class="field-hint">
          Ruhetag: {fmtInt(rest.kcal)} kcal · Protein {fmtInt(rest.protein)} g · KH {fmtInt(rest.carbs)} g · Fett {fmtInt(rest.fat)} g. An Trainingstagen kommen die Mehr-kcal vor allem als Kohlenhydrate dazu.
        </p>
      )}
    </div>
  );
}
