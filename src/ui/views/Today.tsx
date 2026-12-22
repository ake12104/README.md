// Heute: Datum + Tagestyp, Kalorien-Ring, Makro-Balken, Schnell-Chips, Mahlzeiten, Sport, Universal-Eingabe.
import { useMemo, useState } from 'preact/hooks';
import type { ActivityEntry, AutopilotAdjustment, DayTargets, DayType, Food, FoodEntry, Goals, ISODate, MealSlot, TrainingPlan } from '../../types';
import { getActivity, resolveActivityRoles } from '../../core/activities';
import { MEAL_LABELS, MEAL_SLOTS } from '../../core/constants';
import { defaultMealForTime, eatenNutrients } from '../../core/coach';
import { addDays, isISODate, weekdayIndex } from '../../core/dates';
import { defaultPortion, hitFromFood, type FoodSearchHit } from '../../core/foods';
import { scaleNutrients, sumNutrients } from '../../core/nutrition';
import { computeDayTargets } from '../../core/targets';
import { copyMeal, dismissAutopilotNotice, quickAdd, setDayType, setEntriesDeleted, undoAutopilot } from '../../data/store';
import { toastUndo } from '../dialogs';
import { dayLabel, fmtAmount, fmtDateLong, fmtInt, fmtSigned } from '../format';
import { navigate, useData, useMinutes, useStore, useTargetContext, useToday } from '../hooks';
import { Segmented } from '../components/Fields';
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

  if (!ctx || !targets) return null;
  const foods = dayEntries.filter((e): e is FoodEntry => e.kind === 'food');
  const acts = dayEntries.filter((e): e is ActivityEntry => e.kind === 'activity');
  const eaten = eatenNutrients(foods);
  const defaultMeal = defaultMealForTime(minutes);
  const setDate = (d: ISODate) => (d === today ? navigate('heute') : navigate('heute', { d }));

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
                  <small class="muted">Sport</small>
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
            <QuickChips foods={data.foods} onAdd={(f) => {
              const entry = quickAdd(f.id, date, defaultMeal);
              if (entry) toastUndo(`${entry.name} → ${MEAL_LABELS[defaultMeal]}`, () => setEntriesDeleted([entry.id], true));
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
              />
            ))}
            <SportCard
              date={date}
              acts={acts}
              targets={targets}
              plan={ctx.plan}
              goals={ctx.goals}
              onAdd={() => setActivity({ entry: null })}
              onEdit={(entry) => setActivity({ entry })}
            />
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
            placeholder="z. B. 2 Eier, 100 g Skyr, 30 min Joggen"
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
  const planType: DayType = plan.weekdays[weekdayIndex(date)] ? 'training' : 'rest';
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

function QuickChips({ foods, onAdd }: { foods: Food[]; onAdd: (f: Food) => void }) {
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
          const portion = defaultPortion(f);
          const kcal = scaleNutrients(f.per100, portion.grams).kcal;
          return (
            <button type="button" class="chip" key={f.id} onClick={() => onAdd(f)} title={`${fmtAmount(portion.amount, portion.unit)} hinzufügen`}>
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

function MealCard({ meal, date, entries, yesterday, foodsById, onAdd, onEdit }: {
  meal: MealSlot;
  date: ISODate;
  entries: FoodEntry[];
  yesterday: FoodEntry[];
  foodsById: Map<string, Food>;
  onAdd: () => void;
  onEdit: (e: FoodEntry) => void;
}) {
  const sum = sumNutrients(entries.map((e) => e.nutrients));
  const yKcal = yesterday.reduce((s, e) => s + e.nutrients.kcal, 0);
  const label = MEAL_LABELS[meal];
  const id = `meal-${meal}`;
  return (
    <section class="card meal-card" aria-labelledby={id}>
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
              <li key={e.id}>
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

function SportCard({ date, acts, targets, plan, goals, onAdd, onEdit }: {
  date: ISODate;
  acts: ActivityEntry[];
  targets: DayTargets;
  plan: TrainingPlan;
  goals: Goals;
  onAdd: () => void;
  onEdit: (e: ActivityEntry) => void;
}) {
  const resolved = resolveActivityRoles(acts, targets.dayType, plan.session);
  const credit = goals.extraActivityCreditPct / 100;
  const strengthOnRest = targets.dayType === 'rest' && acts.some((a) => getActivity(a.activityId)?.category === 'strength');
  const sessionName = getActivity(plan.session.activityId)?.name ?? 'Training';
  return (
    <section class="card meal-card" aria-labelledby="sport-h">
      <div class="card-head">
        <div class="grow">
          <h2 id="sport-h">Sport</h2>
          {targets.extraActivityKcal > 0 && (
            <div class="meal-sum">
              <strong>+{fmtInt(targets.extraActivityKcal)} kcal</strong>
              <span>aufs Tagesziel</span>
            </div>
          )}
        </div>
        <button type="button" class="icon-btn soft" aria-label="Sport eintragen" onClick={onAdd}>
          <Icon.plus />
        </button>
      </div>
      {resolved.length > 0 ? (
        <ul class="list meal-entries">
          {resolved.map((r) => (
            <li key={r.entry.id}>
              <button type="button" class="list-item" onClick={() => onEdit(r.entry)}>
                <span class="grow">
                  <span class="title">{r.entry.name}</span>
                  <span class="sub">
                    {fmtInt(r.entry.durationMin)} min · {fmtInt(r.entry.kcal)} kcal netto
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
      ) : (
        <p class="meal-empty muted">
          {targets.dayType === 'training'
            ? `Das Haupttraining (${sessionName}) ist im Ziel schon eingerechnet. Extra-Sport wie Joggen hier oder im Eingabefeld eintragen.`
            : 'Ruhetag. Extra-Sport (z. B. Joggen, Radfahren) kommt obendrauf.'}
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
