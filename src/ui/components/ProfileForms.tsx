// Gemeinsame Formulare für Onboarding und Profil: Körperdaten, Alltagsaktivität, Phase, Trainingsplan.
import type { ActivityLevel, BmrFormula, ISODate, PhaseId, Sex, TrainingSession } from '../../types';
import { ACTIVITIES, sessionKcal } from '../../core/activities';
import { ageOn, isISODate, WEEKDAY_LONG, WEEKDAY_SHORT } from '../../core/dates';
import { ACTIVITY_LEVEL_ORDER, ACTIVITY_LEVELS, PHASE_ORDER, PHASES } from '../../core/targets';
import { fmtFixed, fmtInt, fmtNum, fmtSigned } from '../format';
import { Field, NumberField, Segmented } from './Fields';
import { Icon } from './Icons';

export interface BodyDraft {
  sex: Sex;
  birthDate: ISODate;
  heightCm: number | null;
  weightKg: number | null;
  bodyFatPct: number | null;
  bmrFormula: BmrFormula;
}

export function bodyErrors(d: BodyDraft, today: ISODate): string[] {
  const errors: string[] = [];
  const age = isISODate(d.birthDate) ? ageOn(d.birthDate, today) : -1;
  if (age < 14 || age > 100) errors.push('Bitte ein gültiges Geburtsdatum angeben (14–100 Jahre).');
  if (d.heightCm == null || d.heightCm < 120 || d.heightCm > 230) errors.push('Größe zwischen 120 und 230 cm angeben.');
  if (d.weightKg == null || d.weightKg < 35 || d.weightKg > 300) errors.push('Gewicht zwischen 35 und 300 kg angeben.');
  return errors;
}

export function BodyFields({ value, onChange, today }: { value: BodyDraft; onChange: (v: BodyDraft) => void; today: ISODate }) {
  const set = (patch: Partial<BodyDraft>) => onChange({ ...value, ...patch });
  const age = isISODate(value.birthDate) ? ageOn(value.birthDate, today) : null;
  return (
    <div class="stack">
      <Segmented
        showLabel
        label="Geschlecht"
        value={value.sex}
        onChange={(sex) => set({ sex })}
        options={[
          { value: 'male', label: 'Mann' },
          { value: 'female', label: 'Frau' },
        ]}
      />
      <Field label="Geburtsdatum" hint={age != null && age >= 0 ? `${age} Jahre` : undefined}>
        <input class="input" type="date" value={value.birthDate} max={today} onChange={(e) => set({ birthDate: e.currentTarget.value })} />
      </Field>
      <div class="grid-2">
        <NumberField label="Größe" value={value.heightCm} onChange={(heightCm) => set({ heightCm })} digits={0} min={120} max={230} suffix="cm" />
        <NumberField label="Gewicht" value={value.weightKg} onChange={(weightKg) => set({ weightKg })} digits={1} min={35} max={300} suffix="kg" />
      </div>
      <details class="more">
        <summary>
          Körperfettanteil (optional) <Icon.chevronDown />
        </summary>
        <div class="stack" style={{ marginTop: '10px' }}>
          <NumberField
            label="Körperfett"
            value={value.bodyFatPct}
            onChange={(bodyFatPct) => set({ bodyFatPct, bmrFormula: bodyFatPct == null ? 'mifflin' : value.bmrFormula })}
            digits={1}
            min={3}
            max={60}
            suffix="%"
            placeholder="unbekannt"
          />
          {value.bodyFatPct != null && (
            <Segmented
              showLabel
              label="Formel für den Grundumsatz"
              value={value.bmrFormula}
              onChange={(bmrFormula) => set({ bmrFormula })}
              options={[
                { value: 'mifflin', label: 'Mifflin-St Jeor' },
                { value: 'katch', label: 'Katch-McArdle' },
              ]}
            />
          )}
          <p class="field-hint">Katch-McArdle rechnet mit der fettfreien Masse – sinnvoll, wenn der KFA gut gemessen ist.</p>
        </div>
      </details>
    </div>
  );
}

export function ActivityLevelPicker({ value, onChange }: { value: ActivityLevel; onChange: (v: ActivityLevel) => void }) {
  return (
    <div class="stack-sm">
      <div class="stack-sm" role="radiogroup" aria-label="Alltagsaktivität">
        {ACTIVITY_LEVEL_ORDER.map((l) => {
          const a = ACTIVITY_LEVELS[l];
          return (
            <button type="button" key={l} role="radio" aria-checked={value === l} class="option-card" onClick={() => onChange(l)}>
              <span class="title">
                {a.label}
                <span class="muted num">PAL {fmtFixed(a.pal, 2)}</span>
              </span>
              <small class="muted">{a.description}</small>
            </button>
          );
        })}
      </div>
      <p class="field-hint">Nur der Alltag ohne Training – das Training kommt über den Wochenplan dazu, damit nichts doppelt zählt.</p>
    </div>
  );
}

export function PhasePicker({ value, onChange }: { value: PhaseId; onChange: (v: PhaseId) => void }) {
  return (
    <div class="stack-sm" role="radiogroup" aria-label="Phase">
      {PHASE_ORDER.map((id) => {
        const p = PHASES[id];
        return (
          <button type="button" key={id} role="radio" aria-checked={value === id} class="option-card" onClick={() => onChange(id)}>
            <span class="title">
              {p.label}
              <span class="muted num">{p.kcalOffsetPct === 0 ? '± 0 %' : `${fmtSigned(p.kcalOffsetPct)} %`}</span>
            </span>
            <small class="muted">{p.description}</small>
            <small class="muted">
              Tempo {p.targetRatePctPerWeek === 0 ? '± 0' : fmtSigned(p.targetRatePctPerWeek, 2)} % Körpergewicht/Woche · Protein {fmtNum(p.proteinPerKg, 1)} g/kg
            </small>
          </button>
        );
      })}
    </div>
  );
}

const SESSION_CHOICES = ACTIVITIES.filter((a) => a.category === 'strength' || a.category === 'cardio' || a.category === 'sport');

export interface PlanDraft {
  weekdays: boolean[];
  session: TrainingSession;
}

export function PlanEditor({ value, onChange, weightKg }: { value: PlanDraft; onChange: (v: PlanDraft) => void; weightKg: number }) {
  const bonus = Math.round(sessionKcal(value.session, weightKg) / 10) * 10;
  const count = value.weekdays.filter(Boolean).length;
  return (
    <div class="stack">
      <div class="field">
        <span class="field-label">Trainingstage ({count}× pro Woche)</span>
        <div class="weekdays" role="group" aria-label="Trainingstage">
          {WEEKDAY_SHORT.map((d, i) => (
            <button
              type="button"
              key={d}
              aria-pressed={value.weekdays[i]}
              aria-label={WEEKDAY_LONG[i]}
              onClick={() => onChange({ ...value, weekdays: value.weekdays.map((w, j) => (j === i ? !w : w)) })}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
      <div class="grid-2">
        <Field label="Haupttraining">
          <select class="select" value={value.session.activityId} onChange={(e) => onChange({ ...value, session: { ...value.session, activityId: e.currentTarget.value } })}>
            {SESSION_CHOICES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </Field>
        <NumberField
          label="Dauer"
          value={value.session.durationMin}
          onChange={(n) => n != null && onChange({ ...value, session: { ...value.session, durationMin: Math.round(n) } })}
          digits={0}
          min={10}
          max={300}
          suffix="min"
        />
      </div>
      <p class="field-hint">
        Das Haupttraining verbraucht ≈ {fmtInt(bonus)} kcal netto. Das kommt an Trainingstagen zur Erhaltung dazu – vor allem als Kohlenhydrate, Protein bleibt gleich.
      </p>
    </div>
  );
}
