// Reiter „Training“: animierte Übungen je Muskelgruppe, Filter nach Ausrüstung, „Heute gemacht“
// und Wochen-Abdeckung (welche Partien fehlen noch?). Wird per dynamic import() geladen (app.tsx).
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Equipment } from '../../types';
import { getActivity } from '../../core/activities';
import { addDays, startOfWeek, WEEKDAY_SHORT, weekdayIndex } from '../../core/dates';
import {
  EQUIPMENT_LABELS, EQUIPMENT_ORDER, MUSCLE_GROUPS, NECK_TIP, PART_COUNT, PART_NAMES, equipmentLabel, exercisesForGroup, firstOpenGroup,
  knownExerciseIds, newlyCoveredParts, partLabel, strengthActivityFor, suggestForPart, weekCoverage,
  type Coverage, type Exercise, type MuscleGroupId,
} from '../../core/exercises';
import { computeDayTargets } from '../../core/targets';
import { getDayRecord, setTrainingEquipment, toggleExerciseDone } from '../../data/store';
import { toastUndo } from '../dialogs';
import { fmtDayMonth } from '../format';
import { useData, useTargetContext, useToday } from '../hooks';
import { ExerciseFigure, REDUCED_MOTION } from '../components/ExerciseFigure';
import { FIGURES } from '../components/figure-data';
import { Segmented } from '../components/Fields';
import { Icon } from '../components/Icons';
import { ActivitySheet } from './today/ActivitySheet';

/** Gewählte Muskelgruppe bleibt beim Reiterwechsel erhalten */
let lastGroup: MuscleGroupId | null = null;

const scrollBehavior = (): ScrollBehavior => (REDUCED_MOTION ? 'auto' : 'smooth');
const videoUrl = (ex: Exercise) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${ex.name} Übung richtig ausführen`)}`;
const isStrength = (activityId: string) => getActivity(activityId)?.category === 'strength';

export function Training() {
  const data = useData();
  const ctx = useTargetContext();
  const today = useToday();
  const equipment: Equipment = data.settings?.trainingEquipment ?? 'gym';
  const weekStart = startOfWeek(today);
  const coverage = useMemo(() => weekCoverage(data.days, weekStart, today), [data.days, weekStart, today]);
  const todayExercises = knownExerciseIds(data.days.find((d) => d.date === today && !d.deleted)?.exercises);

  const [groupId, setGroupId] = useState<MuscleGroupId>(() => lastGroup ?? firstOpenGroup(coverage));
  const [flash, setFlash] = useState<string | null>(null);
  const [sessionSheet, setSessionSheet] = useState(false);
  useEffect(() => {
    lastGroup = groupId;
  }, [groupId]);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 1600);
    return () => clearTimeout(t);
  }, [flash]);

  const group = MUSCLE_GROUPS.find((g) => g.id === groupId) ?? MUSCLE_GROUPS[0];
  const list = useMemo(() => exercisesForGroup(group.id, equipment), [group.id, equipment]);
  const next = MUSCLE_GROUPS[(MUSCLE_GROUPS.indexOf(group) + 1) % MUSCLE_GROUPS.length];

  // Übungen abgehakt, aber keine Krafteinheit an diesem Tag → Kalorien fehlen
  const needsSession = useMemo(() => {
    if (!todayExercises.length || !ctx) return false;
    const t = computeDayTargets(ctx, today);
    if (t.sessions.some((s) => s.status !== 'skipped' && isStrength(s.session.activityId))) return false;
    return !ctx.entries.some((e) => e.kind === 'activity' && !e.deleted && e.date === today && isStrength(e.activityId));
  }, [ctx, today, todayExercises.length]);

  const jumpTo = (exerciseId: string) => {
    document.getElementById(`x-${exerciseId}`)?.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
    setFlash(exerciseId);
  };
  const selectGroup = (id: MuscleGroupId, scroll = false) => {
    setGroupId(id);
    if (scroll) requestAnimationFrame(() => document.getElementById('t-group')?.scrollIntoView({ block: 'start', behavior: scrollBehavior() }));
  };
  const toggleDone = (ex: Exercise) => {
    const before = coverage;
    if (!toggleExerciseDone(today, ex.id)) return;
    const fresh = newlyCoveredParts(ex, before).map((p) => PART_NAMES.get(p) ?? p);
    toastUndo(fresh.length ? `Neu abgedeckt: ${fresh.join(', ')}` : `${ex.name} abgehakt`, () => {
      if (getDayRecord(today)?.exercises?.includes(ex.id)) toggleExerciseDone(today, ex.id);
    });
  };

  return (
    <main class="view training">
      <header class="view-head">
        <h1>Training</h1>
      </header>
      <p class="muted lead">Übungen als Animation für jede Muskelgruppe. Hake ab, was du gemacht hast – dann siehst du, welche Partien diese Woche noch fehlen.</p>

      {needsSession && (
        <div class="note" role="status">
          <Icon.info />
          <div class="grow">
            <p>Deine Übungen zählen für die Abdeckung. Damit die Kalorien stimmen, trag heute auch die Trainingseinheit ein.</p>
            <button type="button" class="btn small primary" onClick={() => setSessionSheet(true)}>
              Einheit eintragen
            </button>
          </div>
        </div>
      )}

      <Segmented
        label="Ausrüstung"
        value={equipment}
        onChange={setTrainingEquipment}
        options={EQUIPMENT_ORDER.map((e) => ({ value: e, label: EQUIPMENT_LABELS[e] }))}
      />

      <CoverageCard
        coverage={coverage}
        selected={group.id}
        onSelect={(id) => selectGroup(id)}
        weekStart={weekStart}
        todayCount={todayExercises.length}
      />

      <section id="t-group" class="group-section" aria-labelledby="t-group-h">
        <div class="group-head">
          <h2 id="t-group-h">{group.name}</h2>
          <GroupStatus done={group.parts.filter((p) => coverage.has(p.id)).length} total={group.parts.length} />
        </div>
        <ul class="part-list">
          {group.parts.map((p) => {
            const date = coverage.get(p.id);
            if (date) {
              return (
                <li key={p.id} class="part on">
                  <span class="part-dot">
                    <Icon.check size={16} />
                  </span>
                  <span class="part-name">{p.name}</span>
                  <span class="part-day">{date === today ? 'heute' : WEEKDAY_SHORT[weekdayIndex(date)]}</span>
                </li>
              );
            }
            const suggestions = suggestForPart(p.id, list, coverage);
            return (
              <li key={p.id} class="part">
                <span class="part-dot" />
                <span class="part-name">
                  {p.name}
                  <small>
                    Fehlt noch
                    {suggestions.length > 0 && (
                      <>
                        {' · z. B. '}
                        {suggestions.map((e, i) => (
                          <span key={e.id}>
                            {i > 0 && ' oder '}
                            <button type="button" class="text-link" onClick={() => jumpTo(e.id)}>
                              {e.name}
                            </button>
                          </span>
                        ))}
                      </>
                    )}
                  </small>
                </span>
              </li>
            );
          })}
        </ul>
        <p class="fig-legend">
          <i aria-hidden="true" />
          Farbig markiert sind die Muskeln, die arbeiten. Tippe auf eine Animation, um sie anzuhalten.
        </p>
      </section>

      <div class="exercise-grid">
        {list.map((ex) => (
          <ExerciseCard key={ex.id} ex={ex} coverage={coverage} done={todayExercises.includes(ex.id)} flash={flash === ex.id} onToggle={() => toggleDone(ex)} />
        ))}
        <button type="button" class="btn block next-group" onClick={() => selectGroup(next.id, true)}>
          Weiter mit {next.name}
          <Icon.chevronRight />
        </button>
      </div>

      <ActivitySheet open={sessionSheet} onClose={() => setSessionSheet(false)} date={today} initialActivityId={strengthActivityFor(todayExercises)} />
    </main>
  );
}

function GroupStatus({ done, total }: { done: number; total: number }) {
  return <span class="muted">{done === total ? 'Diese Woche komplett abgedeckt' : `${done} von ${total} Partien diese Woche`}</span>;
}

function CoverageCard({ coverage, selected, onSelect, weekStart, todayCount }: {
  coverage: Coverage;
  selected: MuscleGroupId;
  onSelect: (id: MuscleGroupId) => void;
  weekStart: string;
  todayCount: number;
}) {
  return (
    <section class="card coverage" aria-labelledby="t-cov">
      <div class="coverage-head">
        <b class="coverage-num">
          {coverage.size}
          <small>/{PART_COUNT}</small>
        </b>
        <span id="t-cov">
          Muskelpartien diese Woche trainiert
          <small>
            {fmtDayMonth(weekStart)} bis {fmtDayMonth(addDays(weekStart, 6))}
            {todayCount > 0 && ` · heute ${todayCount} ${todayCount === 1 ? 'Übung' : 'Übungen'} abgehakt`}
          </small>
        </span>
      </div>
      <div class="group-tiles">
        {MUSCLE_GROUPS.map((g) => {
          const count = g.parts.filter((p) => coverage.has(p.id)).length;
          const full = count === g.parts.length;
          return (
            <button
              type="button"
              key={g.id}
              class={`group-tile${full ? ' full' : ''}`}
              aria-pressed={g.id === selected}
              aria-label={`${g.name}: ${count} von ${g.parts.length} Partien`}
              onClick={() => onSelect(g.id)}
            >
              <b>{g.name}</b>
              <span class="group-tile-row">
                <span class="segs" aria-hidden="true">
                  {g.parts.map((p) => (
                    <i key={p.id} class={coverage.has(p.id) ? 'on' : undefined} />
                  ))}
                </span>
                <span class="group-tile-count">
                  {full && <Icon.check size={15} />}
                  {count}/{g.parts.length}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ExerciseCard({ ex, coverage, done, flash, onToggle }: { ex: Exercise; coverage: Coverage; done: boolean; flash: boolean; onToggle: () => void }) {
  return (
    <article id={`x-${ex.id}`} class={`exercise${flash ? ' flash' : ''}`} aria-labelledby={`x-${ex.id}-h`}>
      <ExerciseFigure id={ex.id} name={ex.name} anim={FIGURES[ex.id]} note={ex.note} />
      <div class="exercise-body">
        <h3 id={`x-${ex.id}-h`}>{ex.name}</h3>
        <div class="exercise-tags">
          {ex.parts.map((p) => (
            <span key={p} class={`tag${coverage.has(p) ? ' on' : ''}`}>
              {coverage.has(p) && <Icon.check size={13} />}
              {partLabel(ex, p)}
            </span>
          ))}
          <span class="tag outline">{equipmentLabel(ex)}</span>
        </div>
        <p class="exercise-reps">
          Empfehlung <b>{ex.reps}</b>
        </p>
        <ul class="exercise-cues">
          {ex.cues.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        {ex.alt && <p class="muted exercise-alt">{ex.alt}</p>}
        {ex.neckTip && (
          <div class="note warn">
            <Icon.alert />
            <p>{NECK_TIP}</p>
          </div>
        )}
        <div class="exercise-actions">
          <button type="button" class={`btn${done ? ' primary' : ''}`} aria-pressed={done} onClick={onToggle}>
            <Icon.check />
            Heute gemacht
          </button>
          <a class="btn" href={videoUrl(ex)} target="_blank" rel="noopener noreferrer">
            <Icon.video />
            Video ansehen
          </a>
        </div>
      </div>
    </article>
  );
}
