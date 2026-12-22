// Coach: „Was soll ich noch essen?“ (3 Vorschläge, optional KI-Ideen) + Wochen-Auswertung mit Autopilot-Vorschlag.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ISODate, MealSlot, Nutrients } from '../../types';
import { evaluateAutopilot } from '../../core/autopilot';
import { CATALOG } from '../../core/catalog';
import { MEAL_LABELS } from '../../core/constants';
import { defaultMealForTime, eatenNutrients, mealsLeft, remaining, suggestMeals, type CoachMode, type MealSuggestion } from '../../core/coach';
import { addDays } from '../../core/dates';
import type { FoodLogItem } from '../../core/foods';
import { MEAL_TEMPLATES } from '../../core/meal-templates';
import { roundNutrients, scaleNutrients, sumNutrients } from '../../core/nutrition';
import { weeklyReview } from '../../core/review';
import { computeDayTargets, defaultAutopilot } from '../../core/targets';
import { logFoods, setCoachPrefs, setEntriesDeleted } from '../../data/store';
import type { MealSuggestionsAi } from '../../ai/features';
import { aiModel, withAi } from '../ai';
import { toastUndo } from '../dialogs';
import { fmtDateShort, fmtInt } from '../format';
import { navigate, useData, useMinutes, useOnline, useStore, useTargetContext, useToday } from '../hooks';
import { Segmented } from '../components/Fields';
import { Icon } from '../components/Icons';
import { MacroLine, MACROS } from '../components/MacroBars';
import { MealSelect } from '../components/MealSelect';
import { WeekBars } from '../components/WeekBars';

export function Coach() {
  const ctx = useTargetContext();
  if (!ctx) return null;
  return (
    <main class="view">
      <header class="view-head">
        <h1>Coach</h1>
      </header>
      <WhatToEat />
      <WeekReviewCard />
    </main>
  );
}

// ---------------------------------------------------------------- Was soll ich noch essen?

function WhatToEat() {
  const ctx = useTargetContext()!;
  const data = useData();
  const today = useToday();
  const minutes = useMinutes();
  const hasKey = useStore((s) => s.hasApiKey);
  const online = useOnline();
  const [mode, setMode] = useState<CoachMode>('next');
  const [slot, setSlot] = useState<MealSlot>(() => defaultMealForTime(minutes));

  const targets = useMemo(() => computeDayTargets(ctx, today), [ctx, today]);
  const todays = useMemo(() => ctx.entries.filter((e) => e.date === today && !e.deleted), [ctx.entries, today]);
  const eaten = eatenNutrients(todays);
  const rest = remaining(targets, eaten);
  const left = mealsLeft(todays, minutes);
  const result = useMemo(
    () => suggestMeals({ targets, eaten, foods: data.foods, catalog: CATALOG, templates: MEAL_TEMPLATES, slot, mode, mealsLeft: left }),
    [targets, eaten.kcal, eaten.protein, eaten.carbs, eaten.fat, data.foods, slot, mode, left],
  );

  const take = (s: MealSuggestion) => {
    const items: FoodLogItem[] = s.items.map((i) => ({
      food: i.ref.source === 'mine' ? { mine: i.ref.id } : { catalog: i.ref.id },
      amount: Math.round(i.grams),
      unit: i.baseUnit,
      grams: Math.round(i.grams),
    }));
    const created = logFoods(today, slot, items);
    toastUndo(`„${s.title}“ → ${MEAL_LABELS[slot]}`, () => setEntriesDeleted(created.map((c) => c.id), true));
  };

  return (
    <section class="card" aria-labelledby="c-what">
      <div class="card-head">
        <h2 id="c-what">Was soll ich noch essen?</h2>
      </div>
      <div class="stack">
        <GapTiles rest={rest} />
        <Segmented
          label="Umfang"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'next', label: left > 1 ? `Nächste Mahlzeit (1/${left})` : 'Nächste Mahlzeit' },
            { value: 'rest', label: 'Rest des Tages' },
          ]}
        />
        <MealSelect value={slot} onChange={setSlot} />
        {mode === 'next' && left > 1 && rest.kcal > 0 && (
          <p class="field-hint">
            Ziel dieser Mahlzeit: ≈ {fmtInt(result.gap.kcal)} kcal · <MacroLine n={result.gap} />
          </p>
        )}
        {result.note && (
          <div class="note">
            <Icon.info />
            <p>{result.note}</p>
          </div>
        )}
        {result.suggestions.map((s, i) => (
          <SuggestionCard key={s.id} s={s} index={i} onTake={() => take(s)} />
        ))}
        {hasKey ? (
          <AiIdeas gap={result.gap} slot={slot} dayType={targets.dayType} minutes={minutes} disabled={!online || rest.kcal < 100} today={today} />
        ) : (
          <p class="field-hint">
            Mit eigenem API-Key gibt es zusätzlich freie KI-Ideen aus deinen Lebensmitteln (Profil → Daten & KI).
          </p>
        )}
      </div>
    </section>
  );
}

function GapTiles({ rest }: { rest: Nutrients }) {
  const over = rest.kcal < 0;
  return (
    <div class="gap-grid">
      <div class="gap-cell">
        <span class="muted">{over ? 'über Ziel' : 'kcal übrig'}</span>
        <strong class="num">{fmtInt(Math.abs(rest.kcal))}</strong>
      </div>
      {MACROS.map((m) => (
        <div class="gap-cell" key={m.key}>
          <span class="muted">
            <span class="swatch" style={{ background: m.color }} aria-hidden="true" /> {m.short}
          </span>
          <strong class="num">{rest[m.key] < 0 ? `+${fmtInt(-rest[m.key])}` : fmtInt(rest[m.key])} g</strong>
        </div>
      ))}
    </div>
  );
}

function SuggestionCard({ s, index, onTake }: { s: MealSuggestion; index: number; onTake: () => void }) {
  return (
    <article class="suggestion">
      <h3>
        <span>
          {index + 1}. {s.title}
        </span>
        {s.minutes > 0 && <small class="muted">{s.minutes} min</small>}
      </h3>
      <ul>
        {s.items.map((i) => (
          <li key={`${i.ref.source}:${i.ref.id}`}>
            <span>{i.name}</span>
            <span class="num">
              {fmtInt(i.grams)} {i.baseUnit}
            </span>
          </li>
        ))}
      </ul>
      <div class="facts">
        <strong>{fmtInt(s.totals.kcal)} kcal</strong>
        <MacroLine n={s.totals} />
      </div>
      <p class="muted" style={{ fontSize: '0.82rem' }}>
        Danach übrig: {fmtInt(Math.max(0, s.remainingAfter.kcal))} kcal · P {fmtInt(Math.max(0, s.remainingAfter.protein))} g
      </p>
      <button type="button" class="btn small primary" onClick={onTake}>
        <Icon.plus /> Übernehmen
      </button>
    </article>
  );
}

function AiIdeas({ gap, slot, dayType, minutes, disabled, today }: { gap: Nutrients; slot: MealSlot; dayType: 'training' | 'rest'; minutes: number; disabled: boolean; today: ISODate }) {
  const data = useData();
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<MealSuggestionsAi | null>(null);
  const savedPrefs = data.settings?.coachPrefs ?? '';
  const [prefs, setPrefs] = useState(savedPrefs);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const mine = useMemo(() => new Map(data.foods.filter((f) => !f.deleted).map((f) => [f.id, f])), [data.foods]);

  const run = async () => {
    abort.current?.abort();
    const ac = new AbortController();
    abort.current = ac;
    setBusy(true);
    const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    if (prefs.trim() !== savedPrefs) setCoachPrefs(prefs);
    const out = await withAi(
      (ai) => ai.suggestMealsAi({ gap, mealLabel: MEAL_LABELS[slot], timeLabel: time, dayType, foods: [...mine.values()], prefs: prefs.trim(), model: aiModel(), signal: ac.signal }),
      ac.signal,
    );
    if (!ac.signal.aborted) {
      setBusy(false);
      if (out) setRes(out);
    }
  };

  // „Immer gleiche Werte“: zugeordnete eigene Lebensmittel nutzen die gespeicherten Werte, nicht die KI-Schätzung
  const resolve = (ing: MealSuggestionsAi['suggestions'][number]['ingredients'][number]) => {
    const f = ing.matchedFoodId ? mine.get(ing.matchedFoodId) : undefined;
    return { food: f, per100: f ? f.per100 : ing.per100, nutrients: roundNutrients(scaleNutrients(f ? f.per100 : ing.per100, ing.grams)) };
  };

  const take = (s: MealSuggestionsAi['suggestions'][number]) => {
    const items: FoodLogItem[] = s.ingredients
      .filter((i) => i.grams > 0)
      .map((i) => {
        const r = resolve(i);
        const grams = Math.round(i.grams);
        return r.food
          ? { food: { mine: r.food.id }, amount: grams, unit: r.food.baseUnit, grams }
          : { food: { draft: { name: i.name, baseUnit: 'g' as const, per100: { ...i.per100 }, source: 'ai' as const } }, amount: grams, unit: 'g', grams };
      });
    const created = logFoods(today, slot, items);
    toastUndo(`„${s.title}“ → ${MEAL_LABELS[slot]}`, () => setEntriesDeleted(created.map((c) => c.id), true));
  };

  return (
    <div class="stack">
      <details class="more" open={!!savedPrefs}>
        <summary>
          Vorlieben & No-Gos{savedPrefs ? `: ${savedPrefs.length > 40 ? `${savedPrefs.slice(0, 40)} …` : savedPrefs}` : ''} <Icon.chevronDown />
        </summary>
        <div class="stack-sm" style={{ marginTop: '8px' }}>
          <textarea
            class="input"
            rows={2}
            maxLength={500}
            value={prefs}
            placeholder="z. B. vegetarisch, keine Pilze, laktosefrei"
            aria-label="Vorlieben und No-Gos für KI-Ideen"
            onInput={(e) => setPrefs(e.currentTarget.value)}
            onBlur={() => prefs.trim() !== savedPrefs && setCoachPrefs(prefs)}
          />
          <p class="field-hint">Gilt für die KI-Ideen und wird nur zusammen mit der Anfrage an die KI geschickt.</p>
        </div>
      </details>
      <button type="button" class="btn" onClick={run} disabled={busy || disabled}>
        {busy ? <span class="spinner" aria-hidden="true" /> : <Icon.bolt />} {res ? 'Neue KI-Ideen' : 'KI-Ideen dazu'}
      </button>
      {res?.suggestions.map((s) => {
        const resolved = s.ingredients.map(resolve);
        const total = sumNutrients(resolved.map((r) => r.nutrients));
        return (
          <article class="suggestion" key={s.title}>
            <h3>
              <span>{s.title}</span>
              <span class="badge strong">KI</span>
            </h3>
            <p class="muted" style={{ fontSize: '0.88rem' }}>
              {s.description}
            </p>
            <ul>
              {s.ingredients.map((i, k) => (
                <li key={`${i.name}-${k}`}>
                  <span>
                    {i.name}
                    {resolved[k].food && <span class="muted"> · Meine</span>}
                  </span>
                  <span class="num">{fmtInt(i.grams)} g</span>
                </li>
              ))}
            </ul>
            <div class="facts">
              <strong>{fmtInt(total.kcal)} kcal</strong>
              <MacroLine n={total} />
            </div>
            <button type="button" class="btn small primary" onClick={() => take(s)}>
              <Icon.plus /> Übernehmen
            </button>
          </article>
        );
      })}
      {res?.tip && (
        <div class="note">
          <Icon.info />
          <p>{res.tip}</p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Wochen-Auswertung

function WeekReviewCard() {
  const ctx = useTargetContext()!;
  const data = useData();
  const today = useToday();
  const [end, setEnd] = useState<ISODate>(addDays(today, -1));
  const [table, setTable] = useState(false);
  const review = useMemo(() => weeklyReview(ctx, end, 7), [ctx, end]);
  const hits = review.days.filter((d) => d.hit).length;

  const ap = data.autopilot ?? defaultAutopilot(0);
  const evaluation = evaluateAutopilot({ profile: ctx.profile, goals: ctx.goals, plan: ctx.plan, autopilot: { ...ap, enabled: true }, weighIns: ctx.weighIns, today });

  return (
    <section class="card" aria-labelledby="c-week">
      <div class="card-head">
        <h2 id="c-week">Wochen-Auswertung</h2>
        <button type="button" class="btn small ghost" aria-pressed={table} onClick={() => setTable(!table)}>
          {table ? 'Diagramm' : 'Tabelle'}
        </button>
      </div>
      <div class="stack">
        <div class="datebar">
          <button type="button" class="icon-btn" aria-label="Vorherige Woche" onClick={() => setEnd(addDays(end, -7))}>
            <Icon.chevronLeft />
          </button>
          <div class="date-btn">
            <strong>
              {fmtDateShort(review.from)} – {fmtDateShort(review.to)}
            </strong>
            <small class="muted">{end === addDays(today, -1) ? 'letzte 7 Tage' : end === today ? 'inkl. heute' : ''}</small>
          </div>
          <button type="button" class="icon-btn" aria-label="Nächste Woche" disabled={end >= today} onClick={() => setEnd(addDays(end, 7) > today ? today : addDays(end, 7))}>
            <Icon.chevronRight />
          </button>
        </div>

        <div class="tiles">
          <div class="tile">
            <div class="label">Ø Kalorien</div>
            <div class="value">{review.trackedDays ? fmtInt(review.avgIntake.kcal) : '–'}</div>
            <div class="delta">Ziel Ø {fmtInt(review.avgTarget.kcal)}</div>
          </div>
          <div class="tile">
            <div class="label">Trefferquote</div>
            <div class="value">
              {review.trackedDays ? fmtInt(review.hitRate * 100) : '–'} <small>%</small>
            </div>
            <div class="delta">
              {hits} von {review.trackedDays} Tagen
            </div>
          </div>
          <div class="tile">
            <div class="label">Ø Protein</div>
            <div class="value">
              {review.trackedDays ? fmtInt(review.avgIntake.protein) : '–'} <small>g</small>
            </div>
            <div class="delta">Ziel {fmtInt(review.avgTarget.protein)} g</div>
          </div>
        </div>

        {table ? (
          <table class="data">
            <thead>
              <tr>
                <th scope="col">Tag</th>
                <th scope="col">kcal</th>
                <th scope="col">Ziel</th>
                <th scope="col">Protein</th>
                <th scope="col">Im Ziel</th>
              </tr>
            </thead>
            <tbody>
              {review.days.map((d) => (
                <tr key={d.date}>
                  <td>{fmtDateShort(d.date)}</td>
                  <td class="num">{d.tracked ? fmtInt(d.intake.kcal) : '–'}</td>
                  <td class="num">{fmtInt(d.target.kcal)}</td>
                  <td class="num">{d.tracked ? `${fmtInt(d.intake.protein)}/${fmtInt(d.target.protein)} g` : '–'}</td>
                  <td>{!d.tracked ? 'nicht erfasst' : d.hit ? 'ja' : d.kcalHit ? 'Protein zu niedrig' : 'kcal daneben'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <WeekBars days={review.days} />
        )}
        {!table && (
          <div class="legend" aria-hidden="true">
            <span>
              <i class="key-bar" />
              Gegessen
            </span>
            <span>
              <i class="key-dash" />
              Tagesziel
            </span>
            <span>
              <Icon.check size={14} class="icon-good" />
              im Ziel (±10 %, Protein ≥ 90 %)
            </span>
          </div>
        )}

        <ul class="feedback">
          {review.feedback.map((f) => (
            <li key={f}>
              <Icon.coach />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <div class="note">
          <Icon.target />
          <div class="grow">
            <p>
              <strong>Autopilot-Empfehlung: </strong>
              {evaluation.status === 'disabled' ? 'Autopilot ist aus.' : evaluation.message}
            </p>
            <p class="muted" style={{ fontSize: '0.85rem' }}>
              {ap.enabled ? 'Der Autopilot wendet das automatisch beim wöchentlichen Check an – mit Rückgängig.' : 'Der Autopilot ist ausgeschaltet – unter „Gewicht“ einschalten.'}
            </p>
            <button type="button" class="btn small ghost" onClick={() => navigate('gewicht')}>
              Zum Gewichts-Autopiloten
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
