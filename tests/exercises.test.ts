import { describe, expect, it } from 'vitest';
import {
  EXERCISE_BY_ID, EXERCISES, MUSCLE_GROUPS, PART_COUNT, PART_NAMES, exercisesForGroup, firstOpenGroup, fitsEquipment, equipmentLabel,
  knownExerciseIds, newlyCoveredParts, partLabel, strengthActivityFor, suggestForPart, weekCoverage,
} from '../src/core/exercises';
import { getActivity } from '../src/core/activities';
import { createDemoData } from '../src/core/demo';
import { addDays, startOfWeek } from '../src/core/dates';
import { figureShapes, poseAt } from '../src/ui/components/figure';
import { FIGURES } from '../src/ui/components/figure-data';
import type { DayRecord } from '../src/types';
import { NOW, TODAY } from './helpers';

const WEEK = startOfWeek(TODAY); // TODAY ist Montag
const day = (date: string, exercises: string[], over: Partial<DayRecord> = {}): DayRecord => ({ id: date, date, createdAt: NOW, updatedAt: NOW, exercises, ...over });

describe('Übungskatalog', () => {
  it('7 Muskelgruppen, 23 Partien, eindeutige IDs, nur bekannte Partien', () => {
    expect(MUSCLE_GROUPS).toHaveLength(7);
    expect(PART_COUNT).toBe(23);
    expect(EXERCISE_BY_ID.size).toBe(EXERCISES.length);
    for (const e of EXERCISES) {
      expect(e.parts.length).toBeGreaterThan(0);
      expect(e.equipment.length).toBeGreaterThan(0);
      expect(e.cues.length).toBeGreaterThan(0);
      for (const p of e.parts) expect(PART_NAMES.has(p), `${e.id}: ${p}`).toBe(true);
    }
  });

  it('jede Partie ist mit jeder Ausrüstung trainierbar', () => {
    for (const eq of ['gym', 'home', 'body'] as const) {
      for (const g of MUSCLE_GROUPS) {
        const list = exercisesForGroup(g.id, eq);
        expect(list.length, `${g.id}/${eq}`).toBeGreaterThanOrEqual(3);
        for (const p of g.parts) expect(list.some((e) => e.parts.includes(p.id)), `${p.id}/${eq}`).toBe(true);
      }
    }
  });

  it('Ausrüstung: „Kurzhanteln“ schließt Übungen ohne Geräte ein, Hauptpartie zuerst', () => {
    const pushup = EXERCISE_BY_ID.get('liegestuetz')!;
    expect([fitsEquipment(pushup, 'gym'), fitsEquipment(pushup, 'home'), fitsEquipment(pushup, 'body')]).toEqual([false, true, true]);
    expect(equipmentLabel(pushup)).toBe('Ohne Geräte');
    expect(equipmentLabel(EXERCISE_BY_ID.get('bankdruecken')!)).toBe('Studio');
    const trizeps = exercisesForGroup('trizeps', 'gym');
    const firstForeign = trizeps.findIndex((e) => !e.parts[0].startsWith('trizeps.'));
    expect(firstForeign).toBeGreaterThan(0);
    expect(trizeps.slice(firstForeign).every((e) => !e.parts[0].startsWith('trizeps.'))).toBe(true);
  });

  it('Beispieldaten nutzen nur bekannte Übungen', () => {
    const demo = createDemoData(TODAY, NOW);
    const ids = demo.days.flatMap((d) => d.exercises ?? []);
    expect(ids.length).toBeGreaterThan(0);
    expect(knownExerciseIds(ids)).toEqual([...new Set(ids)]);
  });

  it('jede Übung hat eine Animation, die gültige Koordinaten liefert', () => {
    expect(Object.keys(FIGURES).sort()).toEqual(EXERCISES.map((e) => e.id).sort());
    for (const e of EXERCISES) {
      for (const t of [0, 700, 1500, 3000]) {
        const shapes = figureShapes(FIGURES[e.id], poseAt(FIGURES[e.id], t));
        expect(shapes.length).toBeGreaterThan(8);
        for (const s of shapes) {
          const nums = s.t === 'line' ? [s.x1, s.y1, s.x2, s.y2] : s.t === 'circle' ? [s.cx, s.cy, s.r] : s.t === 'poly' ? s.pts : [s.x, s.y, s.w, s.h];
          expect(nums.every(Number.isFinite), `${e.id}@${t}`).toBe(true);
        }
      }
    }
  });
});

describe('Wochen-Abdeckung', () => {
  it('zählt nur die laufende Woche bis heute, späterer Tag gewinnt, Unbekanntes und Gelöschtes zählt nicht', () => {
    const today = addDays(WEEK, 2); // Mittwoch
    const days = [
      day(addDays(WEEK, -1), ['bankdruecken']), // Vorwoche
      day(WEEK, ['klimmzug', 'gibt-es-nicht']),
      day(addDays(WEEK, 1), ['latzug']),
      day(addDays(WEEK, 2), ['plank'], { deleted: true }),
      day(addDays(WEEK, 3), ['crunch']), // Zukunft
    ];
    const cov = weekCoverage(days, WEEK, today);
    expect([...cov.keys()].sort()).toEqual(['ruecken.lat', 'ruecken.ob']);
    expect(cov.get('ruecken.lat')).toBe(addDays(WEEK, 1));
    expect(cov.get('ruecken.ob')).toBe(WEEK);
    expect(knownExerciseIds(['plank', 'plank', 'x'])).toEqual(['plank']);
  });

  it('Vorschläge bevorzugen Übungen, die mehrere fehlende Partien treffen', () => {
    const cov = weekCoverage([day(TODAY, ['hyperext'])], WEEK, TODAY); // unterer Rücken erledigt
    expect(newlyCoveredParts(EXERCISE_BY_ID.get('kabelrudern')!, cov)).toEqual(['ruecken.ob', 'ruecken.lat']);
    const sug = suggestForPart('ruecken.lat', exercisesForGroup('ruecken', 'gym'), cov);
    expect(sug.map((e) => e.id)).toEqual(['klimmzug', 'kabelrudern']); // beide treffen 2 fehlende Partien
    expect(firstOpenGroup(cov)).toBe('ruecken');
    const allBack = weekCoverage([day(TODAY, ['klimmzug', 'hyperext'])], WEEK, TODAY);
    expect(firstOpenGroup(allBack)).toBe('brust');
  });

  it('Etiketten: Arm-Partien in fremden Gruppen bekommen den Gruppennamen', () => {
    expect(partLabel(EXERCISE_BY_ID.get('dips')!, 'trizeps.seit')).toBe('Trizeps · Seitlicher Kopf');
    expect(partLabel(EXERCISE_BY_ID.get('pushdown')!, 'trizeps.seit')).toBe('Seitlicher Kopf');
  });

  it('passende Trainingseinheit zu den abgehakten Übungen', () => {
    expect(strengthActivityFor([])).toBe('krafttraining');
    expect(strengthActivityFor(['plank', 'shrugs'])).toBe('krafttraining');
    expect(strengthActivityFor(['hammer', 'pushdown', 'seitheben'])).toBe('kraft_arme');
    expect(strengthActivityFor(['bankdruecken', 'seitheben', 'pushdown', 'plank'])).toBe('kraft_push');
    expect(strengthActivityFor(['klimmzug', 'hammer'])).toBe('kraft_pull');
    expect(strengthActivityFor(['klimmzug', 'bankdruecken'])).toBe('kraft_oberkoerper');
    for (const id of ['krafttraining', 'kraft_arme', 'kraft_push', 'kraft_pull', 'kraft_oberkoerper']) expect(getActivity(id)?.category).toBe('strength');
  });
});
