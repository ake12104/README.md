// Sport erfassen/bearbeiten: Aktivität, Dauer, Rolle (Haupttraining vs. Extra, CLAUDE.md §4.6).
import { useMemo, useState } from 'preact/hooks';
import type { ActivityEntry, ActivityRole, ISODate } from '../../../types';
import { ACTIVITIES, CUSTOM_ACTIVITY_ID, getActivity, netActivityKcal, type ActivityCategory } from '../../../core/activities';
import { previewRoles } from '../../../core/preview';
import { calcWeight, dayTypeFor } from '../../../core/targets';
import { logActivities, setEntriesDeleted, updateActivity } from '../../../data/store';
import { toastUndo } from '../../dialogs';
import { fmtInt } from '../../format';
import { useData } from '../../hooks';
import { Field, NumberField, Segmented } from '../../components/Fields';
import { Icon } from '../../components/Icons';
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
}

export function ActivitySheet(props: ActivitySheetProps) {
  return (
    <Sheet open={props.open} onClose={props.onClose} title={props.entry ? 'Sport bearbeiten' : 'Sport eintragen'}>
      <ActivityBody {...props} />
    </Sheet>
  );
}

function ActivityBody({ onClose, date, entry }: ActivitySheetProps) {
  const data = useData();
  const [activityId, setActivityId] = useState(entry?.activityId ?? data.plan?.session.activityId ?? 'krafttraining');
  const [customName, setCustomName] = useState(entry && entry.activityId === CUSTOM_ACTIVITY_ID ? entry.name : '');
  const [duration, setDuration] = useState<number | null>(entry?.durationMin ?? data.plan?.session.durationMin ?? 60);
  const [customKcal, setCustomKcal] = useState<number | null>(entry && entry.activityId === CUSTOM_ACTIVITY_ID ? entry.kcal : null);
  const [role, setRole] = useState<ActivityRole>(entry?.role ?? 'auto');

  const weightKg = data.profile ? calcWeight({ profile: data.profile, weighIns: data.weighIns }, date) : 75;
  const def = getActivity(activityId);
  const isCustom = activityId === CUSTOM_ACTIVITY_ID;
  const kcal = isCustom ? Math.max(0, Math.round(customKcal ?? 0)) : def && duration ? Math.round(netActivityKcal(def.met, weightKg, duration)) : 0;
  const name = isCustom ? customName.trim() || 'Eigene Aktivität' : def?.name ?? activityId;

  // Wie würde der Eintrag gezählt? (ohne den bearbeiteten Eintrag selbst)
  const countsAsMain = useMemo(() => {
    if (!data.plan) return false;
    const dayType = dayTypeFor(date, data.plan, data.days);
    const existing = data.entries.filter((e): e is ActivityEntry => e.kind === 'activity' && e.date === date && !e.deleted && e.id !== entry?.id);
    const item = { kind: 'activity' as const, key: 'x', raw: '', activityId, name, durationMin: duration ?? 0, met: def?.met ?? 0, kcal, role, include: true, known: !!def, estimated: false };
    return previewRoles([item], existing, dayType, data.plan.session).get('x') ?? false;
  }, [data, date, activityId, duration, kcal, role, entry?.id]);

  const credit = data.goals?.extraActivityCreditPct ?? 100;
  const valid = (duration ?? 0) > 0 && (!isCustom || (customKcal ?? -1) >= 0);

  const save = () => {
    if (!valid) return;
    const draft = { activityId, name, durationMin: Math.round(duration ?? 0), met: def?.met, kcal, role };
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
      <div class="grid-2">
        <NumberField label="Dauer" value={duration} onChange={setDuration} digits={0} min={1} max={600} suffix="min" onEnter={save} />
        {isCustom ? (
          <NumberField label="Netto-kcal" value={customKcal} onChange={setCustomKcal} digits={0} min={0} max={5000} suffix="kcal" onEnter={save} />
        ) : (
          <div class="field">
            <span class="field-label">Netto-kcal</span>
            <div class="input num" aria-live="polite">
              {fmtInt(kcal)} kcal
            </div>
          </div>
        )}
      </div>
      <p class="field-hint">
        {isCustom
          ? 'Netto = nur der Verbrauch über dem Grundumsatz (z. B. aus der Sportuhr minus ca. 1,2 kcal je kg und Stunde).'
          : `Geschätzt: (MET ${String(def?.met ?? 0).replace('.', ',')} − 1) × ${fmtInt(weightKg)} kg × Stunden – der Grundumsatz ist schon abgezogen.`}
      </p>
      <Segmented showLabel label="Zählt als" value={role} onChange={setRole} options={ROLE_OPTIONS} />
      <div class="note">
        {countsAsMain ? <Icon.dumbbell /> : <Icon.flame />}
        <p>
          {countsAsMain
            ? 'Zählt als Haupttraining: ist im Trainingstag-Ziel schon enthalten, kommt also nicht doppelt dazu.'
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
