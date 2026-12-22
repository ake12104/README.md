// Heute: Datum + Tagestyp, Kalorien-Ring, Makro-Balken, Schnell-Chips, Mahlzeiten, Sport, Universal-Eingabe.
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { ActivityEntry, AutopilotAdjustment, DayRecord, DayTargets, DayType, Food, FoodEntry, Goals, ISODate, MealSlot, SessionState, TrainingPlan } from '../../types';
import { getActivity, INTENSITY_LABELS, resolveDayActivities } from '../../core/activities';
import { MEAL_LABELS, MEAL_SLOTS } from '../../core/constants';
import { defaultMealForTime, eatenNutrients } from '../../core/coach';
import { addDays, isISODate } from '../../core/dates';
import { hitFromFood, lastPortions, quickPortion, type FoodSearchHit, type LastPortion } from '../../core/foods';
import { scaleNutrients, sumNutrients } from '../../core/nutrition';
import { computeDayTargets, dayRecordOn, planDayType } from '../../core/targets';
import {
  completePlannedSession, copyMeal, dismissAutopilotNotice, quickAdd, setDayType, setEntriesDeleted, setSessionSkipped, setSteps, undoAutopilot, updateFoodEntry,
} from '../../data/store';
import { choose, toastUndo } from '../dialogs';
import { dayLabel, fmtAmount, fmtDateLong, fmtInt, fmtSigned } from '../format';
import { navigate, useData, useMinutes, useStore, useTargetContext, useToday } from '../hooks';
import { NumberInput, Segmented } from '../components/Fields';
import { dragJustEnded, startDrag } from '../components/drag';
import { Icon } from '../components/Icons';
import { LabelScan } from '../components/LabelScan';
import { MacroLine, MacroMeters } from '../components/MacroBars';
import { CalorieRing } from '../components/Ring';
import { ActivitySheet } from './today/ActivitySheet';
import { AddFoodSheet } from './today/AddFoodSheet';
import { EntrySheet } from './today/EntrySheet';
import { PreviewSheet } from './today/PreviewSheet';
import { TargetSheet } from './today/TargetSheet';

export function Today({ params }: { params: URLSearchParams }) {
  const today = useToday();
  const minutes = useMinutes();
  const p = params.get('d');
  const date = p && isISODate(p) ? p : today;
  const ctx = useTargetContext();
  const data = useData();
  const notice = useStore((s) => s.autopilotNotice);
  const targets = useMemo(() => (ctx ? computeDayTargets(ctx, date) : null), [ctx, date]);

  const [add, setAdd] = useState<{ meal: MealSlot; preselect?: FoodSearchHit } | null>(null);
  const [editEntry, setEditEntry] = useState<FoodEntry | null>(null);
  const [activity, setActivity] = useState<{ entry: ActivityEntry | null } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [showTarget, setShowTarget] = useState(false);
  const [text, setText] = useState('');

  const dayEntries = useMemo(
    () => data.entries.filter((e) => e.date === date && !e.deleted).sort((a, b) => a.createdAt - b.createdAt),
    [data.entries, date],
  );
  const yesterday = addDays(date, -1);
  const yesterdayFoods = useMemo(
    () => data.entries.filter((e): e is FoodEntry => e.kind === 'food' && e.date === yesterday && !e.deleted),
    [data.entries, yesterday],
  );
  const foodsById = useMemo(() => new Map(data.foods.map((f) => [f.id, f])), [data.foods]);
  const last = useMemo(() => lastPortions(data.entries), [data.entries]);

  if (!ctx || !targets) return null;
  const foods = dayEntries.filter((e): e is FoodEntry => e.kind === 'food');
  const acts = dayEntries.filter((e): e is ActivityEntry => e.kind === 'activity');
  const eaten = eatenNutrients(foods);
  const defaultMeal = defaultMealForTime(minutes);
  const setDate = (d: ISODate) => (d === today ? navigate('heute') : navigate('heute', { d }));
  const moveEntry = (e: FoodEntry, meal: MealSlot) => {
    if (meal === e.meal) return;
    updateFoodEntry(e.id, { meal });
    toastUndo(`${e.name} → ${MEAL_LABELS[meal]}`, () => updateFoodEntry(e.id, { meal: e.meal }));
  };

  return (
    <>
      <main class="view with-composer">
        <DateBar date={date} today={today} onChange={setDate} />
        <DayTypeSwitch date={date} dayType={targets.dayType} plan={ctx.plan} />
        {notice && <AutopilotBanner notice={notice} />}

        <div class="today-grid">
          <div class="col">
            <section class="card hero" aria-label="Kalorien">
              <CalorieRing target={targets.kcal} eaten={eaten.kcal} />
              <div class="hero-stats">
                <button type="button" onClick={() => setShowTarget(true)} aria-label={`Tagesziel ${fmtInt(targets.kcal)} kcal – Aufschlüsselung anzeigen`}>
                  <small class="muted">
                    Ziel <Icon.info size={12} />
                  </small>
                  <strong class="num">{fmtInt(targets.kcal)}</strong>
                </button>
                <div>
                  <small class="muted">Gegessen</small>
                  <strong class="num">{fmtInt(eaten.kcal)}</strong>
                </div>
                <div>
                  <small class="muted">Bewegung</small>
                  <strong class="num">{targets.extraActivityKcal > 0 ? `+${fmtInt(targets.extraActivityKcal)}` : '0'}</strong>
                </div>
              </div>
            </section>
            <section class="card" aria-labelledby="macros-h">
              <div class="card-head">
                <h2 id="macros-h">Makros</h2>
                <span class="meta">{targets.dayType === 'training' ? 'Trainingstag: mehr Kohlenhydrate' : 'Ruhetag'}</span>
              </div>
              <MacroMeters targets={targets} eaten={eaten} />
            </section>
          </div>

          <div class="col">
            <QuickChips foods={data.foods} last={last} onAdd={(f) => {
              const entry = quickAdd(f.id, date, defaultMeal);
              if (entry) toastUndo(`${fmtAmount(entry.amount, entry.unit)} ${entry.name} → ${MEAL_LABELS[defaultMeal]}`, () => setEntriesDeleted([entry.id], true));
            }} />
            {MEAL_SLOTS.map((meal) => (
              <MealCard
                key={meal}
                meal={meal}
                date={date}
                entries={foods.filter((e) => e.meal === meal)}
                yesterday={yesterdayFoods.filter((e) => e.meal === meal)}
                foodsById={foodsById}
                onAdd={() => setAdd({ meal })}
                onEdit={setEditEntry}
                onMove={moveEntry}
              />
            ))}
            <SportCard
              date={date}
              acts={acts}
              targets={targets}
              record={dayRecordOn(data.days, date)}
              goals={ctx.goals}
              onAdd={() => setActivity({ entry: null })}
              onEdit={(entry) => setActivity({ entry })}
            />
            <StepsCard key={date} date={date} targets={targets} />
          </div>
        </div>
      </main>

      <div class="composer">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const t = text.trim();
            if (t) setPreview(t);
          }}
        >
          <input
            value={text}
            onInput={(e) => setText(e.currentTarget.value)}
            placeholder="z. B. 2 Eier, 100 g Skyr, 30 min Joggen, 9000 Schritte"
            aria-label={`Essen oder Sport eintragen (${dayLabel(date, today)})`}
            enterKeyHint="send"
            autocomplete="off"
            autocorrect="off"
            spellcheck={false}
          />
          <LabelScan class="icon-btn" onSaved={(food) => setAdd({ meal: defaultMeal, preselect: hitFromFood(food) })}>
            <Icon.camera />
          </LabelScan>
          <button type="submit" class="icon-btn filled" aria-label="Erkennen" disabled={!text.trim()}>
            <Icon.send />
          </button>
        </form>
      </div>

      <AddFoodSheet open={!!add} onClose={() => setAdd(null)} date={date} meal={add?.meal ?? defaultMeal} preselect={add?.preselect} />
      <EntrySheet entry={editEntry} onClose={() => setEditEntry(null)} />
      <ActivitySheet open={!!activity} onClose={() => setActivity(null)} date={date} entry={activity?.entry} />
      <PreviewSheet
        open={preview !== null}
        onClose={() => setPreview(null)}
        text={preview ?? ''}
        date={date}
        defaultMeal={defaultMeal}
        onLogged={() => {
          setPreview(null);
          setText('');
        }}
      />
      <TargetSheet targets={showTarget ? targets : null} onClose={() => setShowTarget(false)} />
    </>
  );
}

function DateBar({ date, today, onChange }: { date: ISODate; today: ISODate; onChange: (d: ISODate) => void }) {
  return (
    <div class="datebar">
      <button type="button" class="icon-btn" aria-label="Vorheriger Tag" onClick={() => onChange(addDays(date, -1))}>
        <Icon.chevronLeft />
      </button>
      <div class="date-btn">
        <strong>{date === today ? 'Heute' : dayLabel(date, today)}</strong>
        <small class="muted">{fmtDateLong(date)}</small>
        <input
          type="date"
          value={date}
          aria-label="Datum wählen"
          onChange={(e) => {
            const v = e.currentTarget.value;
            if (isISODate(v)) onChange(v);
          }}
        />
      </div>
      <button type="button" class="icon-btn" aria-label="Nächster Tag" onClick={() => onChange(addDays(date, 1))}>
        <Icon.chevronRight />
      </button>
    </div>
  );
}

function DayTypeSwitch({ date, dayType, plan }: { date: ISODate; dayType: DayType; plan: TrainingPlan }) {
  const planType = planDayType(plan, date);
  return (
    <div class="daytype">
      <Segmented
        label="Tagestyp"
        value={dayType}
        onChange={(v) => setDayType(date, v)}
        options={[
          { value: 'training', label: 'Trainingstag' },
          { value: 'rest', label: 'Ruhetag' },
        ]}
      />
      <small class="muted">{dayType === planType ? 'laut Wochenplan' : `abweichend vom Plan (${planType === 'training' ? 'Trainingstag' : 'Ruhetag'})`}</small>
    </div>
  );
}

function AutopilotBanner({ notice }: { notice: AutopilotAdjustment }) {
  const adjusted = notice.type === 'adjust' && notice.deltaKcal !== 0;
  return (
    <div class="banner" role="status">
      <Icon.target />
      <div class="grow">
        <strong>{adjusted ? `Autopilot: ${fmtSigned(notice.deltaKcal)} kcal pro Tag` : 'Autopilot: Wochen-Check'}</strong>
        <p class="muted">{notice.message}</p>
        <div class="actions">
          {adjusted && (
            <button type="button" class="btn small" onClick={undoAutopilot}>
              <Icon.undo /> Rückgängig
            </button>
          )}
          <button type="button" class="btn small ghost" onClick={() => navigate('gewicht')}>
            Details
          </button>
          <button type="button" class="btn small ghost" onClick={dismissAutopilotNotice}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

function QuickChips({ foods, last, onAdd }: { foods: Food[]; last: Map<string, LastPortion>; onAdd: (f: Food) => void }) {
  const quick = useMemo(() => {
    const active = foods.filter((f) => !f.deleted);
    const favs = active.filter((f) => f.favorite).sort((a, b) => b.useCount - a.useCount || a.name.localeCompare(b.name, 'de'));
    const recent = active
      .filter((f) => !f.favorite && f.lastUsedAt)
      .sort((a, b) => (b.lastUsedAt ?? 0) - (a.lastUsedAt ?? 0))
      .slice(0, 6);
    return [...favs, ...recent].slice(0, 14);
  }, [foods]);
  if (!quick.length) return null;
  return (
    <section aria-label="Schnell hinzufügen">
      <div class="chips">
        {quick.map((f) => {
          const portion = quickPortion(f, last.get(f.id));
          const kcal = scaleNutrients(f.per100, portion.grams).kcal;
          const amount = fmtAmount(portion.amount, portion.unit);
          return (
            <button
              type="button"
              class="chip"
              key={f.id}
              onClick={() => onAdd(f)}
              title={portion.fromLast ? `Wie zuletzt: ${amount} hinzufügen` : `${amount} hinzufügen`}
              aria-label={`${f.name}, ${amount}, ${fmtInt(kcal)} kcal hinzufügen`}
            >
              {f.recipe ? <Icon.book /> : f.favorite ? <Icon.starFilled /> : <Icon.repeat />}
              {f.name}
              <span class="kcal">{fmtInt(kcal)} kcal</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function MealCard({ meal, date, entries, yesterday, foodsById, onAdd, onEdit, onMove }: {
  meal: MealSlot;
  date: ISODate;
  entries: FoodEntry[];
  yesterday: FoodEntry[];
  foodsById: Map<string, Food>;
  onAdd: () => void;
  onEdit: (e: FoodEntry) => void;
  onMove: (e: FoodEntry, meal: MealSlot) => void;
}) {
  const sum = sumNutrients(entries.map((e) => e.nutrients));
  const yKcal = yesterday.reduce((s, e) => s + e.nutrients.kcal, 0);
  const label = MEAL_LABELS[meal];
  const id = `meal-${meal}`;
  const moveMenu = async (e: FoodEntry) => {
    if (dragJustEnded()) return;
    const target = await choose(`„${e.name}“ verschieben`, 'In welche Mahlzeit? Tipp: Am Griff kannst du Einträge auch direkt ziehen.', MEAL_SLOTS.filter((m) => m !== e.meal).map((m) => ({ label: MEAL_LABELS[m], value: m })));
    if (target) onMove(e, target);
  };
  return (
    <section class="card meal-card" aria-labelledby={id} data-drop={meal}>
      <div class="card-head">
        <div class="grow">
          <h2 id={id}>{label}</h2>
          {entries.length > 0 && (
            <div class="meal-sum">
              <strong>{fmtInt(sum.kcal)} kcal</strong>
              <MacroLine n={sum} />
            </div>
          )}
        </div>
        <button type="button" class="icon-btn soft" aria-label={`Zu ${label} hinzufügen`} onClick={onAdd}>
          <Icon.plus />
        </button>
      </div>
      {entries.length > 0 ? (
        <ul class="list meal-entries">
          {entries.map((e) => {
            const base = foodsById.get(e.foodId)?.baseUnit ?? 'g';
            const isBase = e.unit === base;
            return (
              <li key={e.id} class="entry-row">
                <button type="button" class="list-item" onClick={() => onEdit(e)}>
                  <span class="grow">
                    <span class="title">{e.name}</span>
                    <span class="sub">
                      {fmtAmount(e.amount, e.unit)}
                      {!isBase && ` · ${fmtInt(e.grams)} ${base}`}
                    </span>
                  </span>
                  <span class="end num">{fmtInt(e.nutrients.kcal)}</span>
                </button>
                <button
                  type="button"
                  class="drag-handle"
                  aria-label={`${e.name} in andere Mahlzeit verschieben`}
                  title="Ziehen zum Verschieben"
                  onPointerDown={(ev) => startDrag(ev, { source: ev.currentTarget.parentElement as HTMLElement, origin: meal, onDrop: (to) => onMove(e, to as MealSlot) })}
                  onClick={() => moveMenu(e)}
                >
                  <Icon.grip />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div class="meal-empty">
          <span class="muted">Noch nichts eingetragen.</span>
          {yesterday.length > 0 && (
            <button
              type="button"
              class="btn small ghost"
              onClick={() => {
                const copied = copyMeal(addDays(date, -1), meal, date);
                if (copied.length) toastUndo(`${label} vom Vortag übernommen`, () => setEntriesDeleted(copied.map((c) => c.id), true));
              }}
            >
              <Icon.repeat /> Wie am Vortag ({fmtInt(yKcal)} kcal)
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function SportCard({ date, acts, targets, record, goals, onAdd, onEdit }: {
  date: ISODate;
  acts: ActivityEntry[];
  targets: DayTargets;
  record: DayRecord | undefined;
  goals: Goals;
  onAdd: () => void;
  onEdit: (e: ActivityEntry) => void;
}) {
  const day = resolveDayActivities(acts, targets.sessions.map((s) => s.session), record?.skipped ?? [], targets.weightKg);
  const credit = goals.extraActivityCreditPct / 100;
  const linked = new Set(targets.sessions.map((s) => s.entry?.id).filter(Boolean));
  const others = day.activities.filter((r) => !linked.has(r.entry.id));
  const strengthOnRest = targets.dayType === 'rest' && acts.some((a) => getActivity(a.activityId)?.category === 'strength');
  const sportKcal = targets.extraActivityKcal - Math.round(targets.stepsKcal * credit);
  return (
    <section class="card meal-card" aria-labelledby="sport-h">
      <div class="card-head">
        <div class="grow">
          <h2 id="sport-h">Sport</h2>
          {targets.dayType === 'training' ? (
            <div class="meal-sum">
              <strong>{fmtInt(targets.trainingBonus)} kcal</strong>
              <span>Training im Ziel</span>
              {sportKcal > 0 && <span>· +{fmtInt(sportKcal)} Extra</span>}
            </div>
          ) : (
            sportKcal > 0 && (
              <div class="meal-sum">
                <strong>+{fmtInt(sportKcal)} kcal</strong>
                <span>aufs Tagesziel</span>
              </div>
            )
          )}
        </div>
        <button type="button" class="icon-btn soft" aria-label="Sport eintragen" onClick={onAdd}>
          <Icon.plus />
        </button>
      </div>
      {(targets.sessions.length > 0 || others.length > 0) && (
        <ul class="list meal-entries">
          {targets.sessions.map((s) => (
            <SessionRow key={s.session.id} date={date} state={s} onEdit={onEdit} />
          ))}
          {others.map((r) => (
            <li key={r.entry.id}>
              <button type="button" class="list-item" onClick={() => onEdit(r.entry)}>
                <span class="grow">
                  <span class="title">{r.entry.name}</span>
                  <span class="sub">
                    {fmtInt(r.entry.durationMin)} min{r.entry.intensity && r.entry.intensity !== 'normal' ? ` · ${INTENSITY_LABELS[r.entry.intensity].toLowerCase()}` : ''} · {fmtInt(r.entry.kcal)} kcal netto
                  </span>
                </span>
                <span class="end">
                  {r.countsAsMain ? (
                    <span class="badge">
                      <Icon.dumbbell />
                      Haupttraining
                    </span>
                  ) : (
                    <span class="badge">
                      <Icon.flame />+{fmtInt(r.extraKcal * credit)}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {targets.sessions.length === 0 && others.length === 0 && (
        <p class="meal-empty muted">
          {targets.dayType === 'training'
            ? 'Trainingstag ohne geplante Einheit. Training hier oder im Eingabefeld eintragen.'
            : 'Ruhetag. Extra-Sport (z. B. Joggen, Radfahren) kommt obendrauf.'}
        </p>
      )}
      {targets.sessions.some((s) => s.status === 'planned') && (
        <p class="field-hint" style={{ marginTop: '10px' }}>
          Geplante Einheiten sind im Ziel schon eingerechnet. Was du einträgst, ersetzt die Planung (zählt nicht doppelt). Extra-Sport wie Joggen kommt obendrauf.
        </p>
      )}
      {strengthOnRest && (
        <div class="note" style={{ marginTop: '12px' }}>
          <Icon.dumbbell />
          <div class="grow">
            <p>Krafttraining an einem Ruhetag zählt als Extra-Sport.</p>
            <button type="button" class="btn small" onClick={() => setDayType(date, 'training')}>
              Heute zum Trainingstag machen
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function SessionRow({ date, state, onEdit }: { date: ISODate; state: SessionState; onEdit: (e: ActivityEntry) => void }) {
  const { session, status, entry } = state;
  const name = getActivity(session.activityId)?.name ?? 'Training';
  if (status === 'done' && entry) {
    return (
      <li>
        <button type="button" class="list-item" onClick={() => onEdit(entry)}>
          <span class="grow">
            <span class="title">{entry.name}</span>
            <span class="sub">
              {fmtInt(entry.durationMin)} min · {fmtInt(entry.kcal)} kcal netto{entry.kcalManual ? ' (Uhr)' : ''}
            </span>
          </span>
          <span class="end">
            <span class="badge strong">
              <Icon.check />
              Erledigt
            </span>
          </span>
        </button>
      </li>
    );
  }
  const plannedLine = `${session.durationMin} min${session.intensity !== 'normal' ? ` · ${INTENSITY_LABELS[session.intensity].toLowerCase()}` : ''} · ≈ ${fmtInt(Math.round(state.plannedKcal / 10) * 10)} kcal${session.kcal != null ? ' (Uhr)' : ''}`;
  if (status === 'skipped') {
    return (
      <li class="session-row skipped">
        <span class="grow">
          <span class="title">{name}</span>
          <span class="sub">Fällt heute aus · zählt nicht ins Ziel</span>
        </span>
        <button type="button" class="btn small ghost" onClick={() => setSessionSkipped(date, session.id, false)}>
          <Icon.undo /> Doch machen
        </button>
      </li>
    );
  }
  return (
    <li class="session-row">
      <span class="grow">
        <span class="title">
          <Icon.dumbbell size={16} /> {name}
        </span>
        <span class="sub">Geplant · {plannedLine}</span>
      </span>
      <span class="session-actions">
        <button
          type="button"
          class="btn small"
          onClick={() => {
            const e = completePlannedSession(date, session);
            if (e) toastUndo(`${e.name} erledigt · ${fmtInt(e.kcal)} kcal`, () => setEntriesDeleted([e.id], true));
          }}
        >
          <Icon.check /> Erledigt
        </button>
        <button
          type="button"
          class="btn small ghost"
          onClick={() => {
            setSessionSkipped(date, session.id, true);
            toastUndo(`${name} fällt aus`, () => setSessionSkipped(date, session.id, false));
          }}
        >
          Fällt aus
        </button>
      </span>
    </li>
  );
}

function StepsCard({ date, targets }: { date: ISODate; targets: DayTargets }) {
  const [value, setValue] = useState<number | null>(targets.steps);
  // Von außen geändert (z. B. „9500 Schritte“ im Eingabefeld) → Feld nachziehen
  useEffect(() => setValue(targets.steps), [targets.steps]);
  const dirty = (value ?? null) !== (targets.steps ?? null);
  const save = () => {
    if (!dirty) return;
    const before = targets.steps;
    setSteps(date, value);
    toastUndo(value ? `${fmtInt(value)} Schritte gespeichert` : 'Schritte entfernt', () => setSteps(date, before));
  };
  const over = targets.steps != null ? targets.steps - targets.stepBase : null;
  return (
    <section class="card meal-card" aria-labelledby="steps-h">
      <div class="card-head">
        <div class="grow">
          <h2 id="steps-h">Schritte</h2>
          <div class="meal-sum">
            {targets.steps != null ? (
              <>
                <strong>{fmtInt(targets.steps)}</strong>
                <span>
                  {over != null && over > 0 ? `+${fmtInt(over)} über der Basis · +${fmtInt(targets.stepsKcal)} kcal` : `Basis ${fmtInt(targets.stepBase)} nicht überschritten`}
                </span>
              </>
            ) : (
              <span>Basis {fmtInt(targets.stepBase)} steckt schon im Alltag</span>
            )}
          </div>
        </div>
        <Icon.steps class="muted" />
      </div>
      <form
        class="row"
        style={{ marginTop: '10px' }}
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div class="grow">
          <NumberInput value={value} onChange={(n) => setValue(n == null ? null : Math.round(n))} digits={0} min={0} max={199999} suffix="Schritte" label="Schritte heute" placeholder="z. B. 9.500" onEnter={save} />
        </div>
        <button type="submit" class="btn" disabled={!dirty}>
          <Icon.check /> Speichern
        </button>
      </form>
      <p class="field-hint" style={{ marginTop: '8px' }}>
        Schritte über der Basis geben Extra-kcal. Spaziergänge deshalb nicht zusätzlich als Sport eintragen.
      </p>
    </section>
  );
}
