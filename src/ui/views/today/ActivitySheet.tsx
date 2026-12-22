// Sport erfassen/bearbeiten: Aktivität, Dauer, Intensität, kcal laut Uhr, Rolle (Plan-Einheit vs. Extra, CLAUDE.md §4.6).
import { useMemo, useState } from 'preact/hooks';
import type { ActivityEntry, ActivityRole, Intensity, ISODate } from '../../../types';
import { ACTIVITIES, CUSTOM_ACTIVITY_ID, getActivity, metFor, netActivityKcal, type ActivityCategory } from '../../../core/activities';
import { previewRoles, type PreviewActivity } from '../../../core/preview';
import { calcWeight, dayTypeFor, sessionsFor } from '../../../core/targets';
import { logActivities, setEntriesDeleted, updateActivity } from '../../../data/store';
import { toastUndo } from '../../dialogs';
import { fmtInt } from '../../format';
import { useData } from '../../hooks';
import { Field, NumberField, Segmented } from '../../components/Fields';
import { Icon } from '../../components/Icons';
import { DURATION_CHOICES, IntensityPicker } from '../../components/PlanEditor';
import { Sheet } from '../../components/Sheet';

const CATEGORY_LABELS: Record<ActivityCategory, string> = {
  strength: 'Kraft',
  cardio: 'Ausdauer',
  sport: 'Sportarten',
  mobility: 'Beweglichkeit',
  everyday: 'Alltag',
};

export const ROLE_OPTIONS: { value: ActivityRole; label: string }[] = [
  { value: 'auto', label: 'Automatisch' },
  { value: 'main', label: 'Haupttraining' },
  { value: 'extra', label: 'Extra-Sport' },
];

export interface ActivitySheetProps {
  open: boolean;
  onClose: () => void;
  date: ISODate;
  /** Bestehender Eintrag; sonst neu */
  entry?: ActivityEntry | null;
  /** Vorauswahl für einen neuen Eintrag (z. B. aus dem Reiter „Training“) */
  initialActivityId?: string;
}

export function ActivitySheet(props: ActivitySheetProps) {
  return (
    <Sheet open={props.open} onClose={props.onClose} title={props.entry ? 'Sport bearbeiten' : 'Sport eintragen'}>
      <ActivityBody {...props} />
    </Sheet>
  );
}

function ActivityBody({ onClose, date, entry, initialActivityId }: ActivitySheetProps) {
  const data = useData();
  const dayType = data.plan ? dayTypeFor(date, data.plan, data.days) : 'rest';
  const sessions = data.plan ? sessionsFor(date, dayType, data.plan) : [];
  const planned = sessions[0];
  const isManualEntry = !!entry && entry.activityId !== CUSTOM_ACTIVITY_ID && !!entry.kcalManual;
  const [activityId, setActivityId] = useState(entry?.activityId ?? initialActivityId ?? planned?.activityId ?? 'krafttraining');
  const [customName, setCustomName] = useState(entry && entry.activityId === CUSTOM_ACTIVITY_ID ? entry.name : '');
  const [duration, setDuration] = useState<number | null>(entry?.durationMin ?? planned?.durationMin ?? 60);
  const [intensity, setIntensity] = useState<Intensity>(entry?.intensity ?? planned?.intensity ?? 'normal');
  const [watchKcal, setWatchKcal] = useState<number | null>(isManualEntry ? entry!.kcal : null);
  const [customKcal, setCustomKcal] = useState<number | null>(entry && entry.activityId === CUSTOM_ACTIVITY_ID ? entry.kcal : null);
  const [role, setRole] = useState<ActivityRole>(entry?.role ?? 'auto');

  const weightKg = data.profile ? calcWeight({ profile: data.profile, weighIns: data.weighIns }, date) : 75;
  const def = getActivity(activityId);
  const isCustom = activityId === CUSTOM_ACTIVITY_ID;
  const met = def ? metFor(def.id, intensity) : undefined;
  const estimate = met != null && duration ? Math.round(netActivityKcal(met, weightKg, duration)) : 0;
  const kcal = isCustom ? Math.max(0, Math.round(customKcal ?? 0)) : watchKcal != null ? Math.max(0, Math.round(watchKcal)) : estimate;
  const name = isCustom ? customName.trim() || 'Eigene Aktivität' : def?.name ?? activityId;
  const restingKcal = Math.round(weightKg * ((duration ?? 0) / 60));

  // Wie würde der Eintrag gezählt? (ohne den bearbeiteten Eintrag selbst)
  const countsAsMain = useMemo(() => {
    const existing = data.entries.filter((e): e is ActivityEntry => e.kind === 'activity' && e.date === date && !e.deleted && e.id !== entry?.id);
    const item: PreviewActivity = {
      kind: 'activity', key: 'x', raw: '', activityId, name, durationMin: duration ?? 0, met: met ?? 0, intensity, kcal, kcalManual: false,
      role, include: true, known: !!def, estimated: false,
    };
    const skipped = data.days.find((d) => d.date === date && !d.deleted)?.skipped ?? [];
    return previewRoles([item], existing, sessions, skipped).get('x') ?? false;
  }, [data, date, activityId, duration, kcal, role, entry?.id, intensity]);

  const credit = data.goals?.extraActivityCreditPct ?? 100;
  const valid = (duration ?? 0) > 0 && (!isCustom || (customKcal ?? -1) >= 0);

  const save = () => {
    if (!valid) return;
    const draft = {
      activityId, name, durationMin: Math.round(duration ?? 0), met, intensity: isCustom ? undefined : intensity, kcal,
      kcalManual: isCustom || watchKcal != null || undefined, role,
    };
    if (entry) updateActivity(entry.id, draft);
    else {
      const [created] = logActivities(date, [draft]);
      if (created) toastUndo(`${created.name} eingetragen`, () => setEntriesDeleted([created.id], true));
    }
    onClose();
  };
  const remove = () => {
    if (!entry) return;
    setEntriesDeleted([entry.id], true);
    toastUndo(`${entry.name} gelöscht`, () => setEntriesDeleted([entry.id], false));
    onClose();
  };

  const groups = (Object.keys(CATEGORY_LABELS) as ActivityCategory[]).map((c) => ({ c, items: ACTIVITIES.filter((a) => a.category === c) }));

  return (
    <>
      <Field label="Aktivität">
        <select class="select" value={activityId} onChange={(e) => setActivityId(e.currentTarget.value)}>
          {groups.map((g) => (
            <optgroup key={g.c} label={CATEGORY_LABELS[g.c]}>
              {g.items.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </optgroup>
          ))}
          <option value={CUSTOM_ACTIVITY_ID}>Eigene Aktivität …</option>
        </select>
      </Field>
      {isCustom && (
        <Field label="Bezeichnung">
          <input class="input" value={customName} placeholder="z. B. Umzug helfen" onInput={(e) => setCustomName(e.currentTarget.value)} />
        </Field>
      )}
      <div class="chips wrap" role="group" aria-label="Dauer wählen">
        {DURATION_CHOICES.map((m) => (
          <button type="button" key={m} class="chip" aria-pressed={duration === m} onClick={() => setDuration(m)}>
            {m} min
          </button>
        ))}
      </div>
      <div class="grid-2">
        <NumberField label="Dauer" value={duration} onChange={setDuration} digits={0} min={1} max={600} suffix="min" onEnter={save} />
        {isCustom ? (
          <NumberField label="Netto-kcal" value={customKcal} onChange={setCustomKcal} digits={0} min={0} max={5000} suffix="kcal" onEnter={save} />
        ) : (
          <NumberField
            label="kcal laut Uhr"
            value={watchKcal}
            onChange={(n) => setWatchKcal(n == null ? null : Math.round(n))}
            digits={0}
            min={0}
            max={5000}
            suffix="kcal"
            placeholder={`≈ ${fmtInt(estimate)} geschätzt`}
            onEnter={save}
          />
        )}
      </div>
      {!isCustom && <IntensityPicker value={intensity} onChange={setIntensity} />}
      <p class="field-hint">
        {isCustom
          ? `Netto = nur der Verbrauch über dem Grundumsatz. Uhren zeigen oft Gesamt-kcal: davon ≈ ${fmtInt(restingKcal)} kcal abziehen.`
          : watchKcal != null
            ? `Wert von der Uhr (netto). Zeigt deine Uhr Gesamt-kcal, zieh ≈ ${fmtInt(restingKcal)} kcal Grundumsatz ab. Leer = Schätzung ${fmtInt(estimate)} kcal.`
            : `Geschätzt: (MET ${String(met ?? 0).replace('.', ',')} − 1) × ${fmtInt(weightKg)} kg × Stunden = ${fmtInt(estimate)} kcal netto. Hast du einen Wert von der Uhr, trag ihn oben ein.`}
      </p>
      <Segmented showLabel label="Zählt als" value={role} onChange={setRole} options={ROLE_OPTIONS} />
      <div class="note">
        {countsAsMain ? <Icon.dumbbell /> : <Icon.flame />}
        <p>
          {countsAsMain
            ? 'Zählt als Training aus dem Plan: ersetzt die geplante Einheit im Tagesziel, kommt also nicht doppelt dazu.'
            : `Zählt als Extra-Sport: ${credit === 100 ? '' : `${credit} % von `}${fmtInt(kcal)} kcal kommen obendrauf.`}
        </p>
      </div>
      <div class="row">
        {entry && (
          <button type="button" class="btn danger" onClick={remove}>
            <Icon.trash /> Löschen
          </button>
        )}
        <button type="button" class="btn primary grow" onClick={save} disabled={!valid}>
          <Icon.check /> {entry ? 'Speichern' : 'Eintragen'}
        </button>
      </div>
    </>
  );
}
