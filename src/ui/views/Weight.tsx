// Gewicht: Wiegung eintragen, Trend & Tempo, Verlaufsdiagramm, Gewichts-Autopilot (CLAUDE.md §4.7–4.8).
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { AutopilotAdjustment, ISODate } from '../../types';
import { evaluateAutopilot, lastUndoableAdjustment, nextCheckDate } from '../../core/autopilot';
import { addDays, isISODate } from '../../core/dates';
import { calcWeight, defaultAutopilot } from '../../core/targets';
import { cleanWeighIns, trendSeries, trendWeightOn, weightRegression } from '../../core/weight';
import { resetAutopilotCorrection, saveWeighIn, setAutopilotEnabled, setWeighInDeleted, undoAutopilot } from '../../data/store';
import { confirmDialog, toast, toastUndo } from '../dialogs';
import { dayLabel, fmtDateMedium, fmtFixed, fmtSigned } from '../format';
import { useData, useToday } from '../hooks';
import { Field, NumberInput, Segmented, Switch } from '../components/Fields';
import { Icon } from '../components/Icons';
import { WeightChart } from '../components/WeightChart';

type Range = '4w' | '3m' | '1y' | 'all';
const RANGE_DAYS: Record<Exclude<Range, 'all'>, number> = { '4w': 28, '3m': 91, '1y': 365 };

export function Weight() {
  const data = useData();
  const today = useToday();
  const { profile, goals, plan } = data;
  const autopilot = data.autopilot ?? defaultAutopilot(0);
  const weighIns = useMemo(() => cleanWeighIns(data.weighIns), [data.weighIns]);
  const series = useMemo(() => trendSeries(data.weighIns), [data.weighIns]);

  const [date, setDate] = useState<ISODate>(today);
  const existing = weighIns.find((w) => w.date === date);
  const [value, setValue] = useState<number | null>(existing?.weightKg ?? null);
  useEffect(() => setValue(existing?.weightKg ?? null), [date, existing?.id, existing?.updatedAt]);
  // Standard: alles, solange die Daten in 3 Monate passen – sonst die letzten 3 Monate
  const [range, setRange] = useState<Range>(() => (weighIns.length && weighIns[0].date >= addDays(today, -90) ? 'all' : '3m'));
  const [showAll, setShowAll] = useState(false);

  if (!profile || !goals || !plan) return null;
  const w = calcWeight({ profile, weighIns: data.weighIns }, today);
  const trendNow = trendWeightOn(data.weighIns, today);
  const trendWeekAgo = trendWeightOn(data.weighIns, addDays(today, -7));
  const reg = weightRegression(data.weighIns, addDays(today, -20), today);
  const targetKgWeek = (goals.targetRatePctPerWeek / 100) * w;
  const last = weighIns[weighIns.length - 1];

  const from = range === 'all' ? (weighIns[0]?.date ?? addDays(today, -28)) : addDays(today, -(RANGE_DAYS[range] - 1));
  const targetFrom = goals.phaseStartDate > from ? goals.phaseStartDate : from;
  const targetStart = trendWeightOn(data.weighIns, targetFrom) ?? series.find((p) => p.date >= targetFrom)?.trendKg ?? null;

  const save = () => {
    if (value == null || value < 30 || value > 350) return toast('Bitte ein Gewicht zwischen 30 und 350 kg eingeben.', { tone: 'error' });
    const replaced = !!existing;
    saveWeighIn(date, Math.round(value * 10) / 10);
    toast(replaced ? `Wiegung vom ${fmtDateMedium(date)} aktualisiert` : `${fmtFixed(value)} kg gespeichert`);
  };

  const evaluation = evaluateAutopilot({ profile, goals, plan, autopilot, weighIns: data.weighIns, today });
  const undoable = lastUndoableAdjustment(autopilot);
  const list = [...weighIns].reverse();
  const trendByDate = new Map(series.map((p) => [p.date, p.trendKg]));

  return (
    <main class="view">
      <header class="view-head">
        <h1>Gewicht</h1>
      </header>

      <section class="card" aria-labelledby="w-input">
        <div class="card-head">
          <h2 id="w-input">Wiegen</h2>
          <span class="meta">{dayLabel(date, today)}</span>
        </div>
        <form
          class="stack"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div class="grid-2">
            <Field label="Gewicht">
              <NumberInput value={value} onChange={setValue} digits={1} min={30} max={350} suffix="kg" placeholder={last ? fmtFixed(last.weightKg) : '–'} onEnter={save} />
            </Field>
            <Field label="Datum">
              <input class="input" type="date" value={date} max={today} onChange={(e) => isISODate(e.currentTarget.value) && setDate(e.currentTarget.value)} />
            </Field>
          </div>
          <button type="submit" class="btn primary block" disabled={value == null}>
            <Icon.check /> {existing ? 'Wiegung aktualisieren' : 'Speichern'}
          </button>
          <p class="field-hint">Am besten 2–3× pro Woche morgens nüchtern wiegen. Pro Tag zählt eine Wiegung.</p>
        </form>
      </section>

      <div class="tiles">
        <div class="tile">
          <div class="label">Trendgewicht</div>
          <div class="value">
            {trendNow != null ? fmtFixed(trendNow) : fmtFixed(profile.weightKg)} <small>kg</small>
          </div>
          <div class="delta">{last ? `zuletzt ${fmtFixed(last.weightKg)} kg` : 'Startgewicht'}</div>
        </div>
        <div class="tile">
          <div class="label">7 Tage</div>
          <div class="value">
            {trendNow != null && trendWeekAgo != null ? fmtSigned(trendNow - trendWeekAgo, 1) : '–'} <small>kg</small>
          </div>
          <div class="delta">Trend-Veränderung</div>
        </div>
        <div class="tile">
          <div class="label">Tempo</div>
          <div class="value">
            {reg && reg.points >= 3 ? fmtSigned(reg.kgPerWeek, 2) : '–'} <small>kg/Wo.</small>
          </div>
          <div class="delta">Ziel {targetKgWeek === 0 ? '± 0' : fmtSigned(targetKgWeek, 2)}</div>
        </div>
      </div>

      <section class="card" aria-labelledby="w-chart">
        <div class="card-head">
          <h2 id="w-chart">Verlauf</h2>
        </div>
        <div class="stack">
          <Segmented
            label="Zeitraum"
            value={range}
            onChange={setRange}
            options={[
              { value: '4w', label: '4 Wo.' },
              { value: '3m', label: '3 Mon.' },
              { value: '1y', label: '1 Jahr' },
              { value: 'all', label: 'Alles' },
            ]}
          />
          {series.length ? (
            <WeightChart
              points={series}
              from={from}
              to={today}
              target={targetStart != null ? { from: targetFrom, startKg: targetStart, kgPerWeek: targetKgWeek } : null}
            />
          ) : (
            <p class="empty">Noch keine Wiegungen. Trag oben dein heutiges Gewicht ein.</p>
          )}
          <div class="legend" aria-hidden="true">
            <span>
              <i class="key-line" />
              Trend
            </span>
            <span>
              <i class="key-dot" />
              Wiegung
            </span>
            <span>
              <i class="key-dash" />
              Ziel-Tempo der Phase
            </span>
          </div>
        </div>
      </section>

      <section class="card" aria-labelledby="w-ap">
        <div class="card-head">
          <h2 id="w-ap">Gewichts-Autopilot</h2>
        </div>
        <div class="stack">
          <Switch
            checked={autopilot.enabled}
            onChange={setAutopilotEnabled}
            label="Kalorien wöchentlich anpassen"
            description="Vergleicht dein echtes Tempo mit dem Ziel der Phase und korrigiert um höchstens 200 kcal pro Woche."
          />
          <table class="data breakdown">
            <tbody>
              <tr>
                <td>Aktuelle Korrektur</td>
                <td>{autopilot.adjustKcal === 0 ? '± 0 kcal' : `${fmtSigned(autopilot.adjustKcal)} kcal/Tag`}</td>
              </tr>
              {autopilot.enabled && (
                <tr>
                  <td>Nächste Prüfung</td>
                  <td>{fmtDateMedium(nextCheckDate(autopilot, today))}</td>
                </tr>
              )}
            </tbody>
          </table>
          {evaluation.status !== 'disabled' && (
            <div class="note">
              {evaluation.status === 'insufficient' ? <Icon.info /> : evaluation.type === 'hold' ? <Icon.check class="icon-good" /> : <Icon.target />}
              <p>
                {evaluation.status === 'ok' && evaluation.type === 'adjust' ? 'Stand heute: ' : ''}
                {evaluation.message}
              </p>
            </div>
          )}
          {(undoable || autopilot.adjustKcal !== 0) && (
            <div class="row wrap">
              {undoable && (
                <button type="button" class="btn small" onClick={() => { undoAutopilot(); toast('Letzte Anpassung rückgängig gemacht'); }}>
                  <Icon.undo /> Letzte Anpassung rückgängig ({fmtSigned(undoable.deltaKcal)} kcal)
                </button>
              )}
              {autopilot.adjustKcal !== 0 && (
                <button
                  type="button"
                  class="btn small ghost"
                  onClick={async () => {
                    const ok = await confirmDialog({ title: 'Korrektur zurücksetzen?', message: 'Die Kalorien gehen zurück auf den berechneten Wert der Phase.', confirmLabel: 'Zurücksetzen' });
                    if (ok) resetAutopilotCorrection();
                  }}
                >
                  <Icon.repeat /> Auf 0 zurücksetzen
                </button>
              )}
            </div>
          )}
          {autopilot.history.length > 0 && (
            <details class="more">
              <summary>
                Verlauf ({autopilot.history.length}) <Icon.chevronDown />
              </summary>
              <ul class="list">
                {[...autopilot.history].reverse().map((h) => (
                  <HistoryRow key={h.id} h={h} />
                ))}
              </ul>
            </details>
          )}
        </div>
      </section>

      {list.length > 0 && (
        <section class="card" aria-labelledby="w-list">
          <div class="card-head">
            <h2 id="w-list">Wiegungen</h2>
            <span class="meta">{list.length}</span>
          </div>
          <table class="data">
            <thead>
              <tr>
                <th scope="col">Datum</th>
                <th scope="col">Gewicht</th>
                <th scope="col">Trend</th>
                <th scope="col">
                  <span class="sr-only">Aktion</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {(showAll ? list : list.slice(0, 10)).map((wi) => (
                <tr key={wi.id}>
                  <td>{fmtDateMedium(wi.date)}</td>
                  <td class="num">{fmtFixed(wi.weightKg)} kg</td>
                  <td class="num muted">{fmtFixed(trendByDate.get(wi.date) ?? wi.weightKg)} kg</td>
                  <td>
                    <button
                      type="button"
                      class="icon-btn"
                      aria-label={`Wiegung vom ${fmtDateMedium(wi.date)} löschen`}
                      onClick={() => {
                        setWeighInDeleted(wi.id, true);
                        toastUndo(`Wiegung vom ${fmtDateMedium(wi.date)} gelöscht`, () => setWeighInDeleted(wi.id, false));
                      }}
                    >
                      <Icon.trash size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length > 10 && (
            <button type="button" class="btn ghost block" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Weniger anzeigen' : `Alle ${list.length} anzeigen`}
            </button>
          )}
        </section>
      )}
    </main>
  );
}

const TYPE_LABEL: Record<AutopilotAdjustment['type'], string> = { adjust: 'Anpassung', hold: 'Gehalten', reset: 'Zurückgesetzt' };

function HistoryRow({ h }: { h: AutopilotAdjustment }) {
  return (
    <li class="list-item" style={{ alignItems: 'flex-start' }}>
      <span class="grow">
        <span class="title">
          {fmtDateMedium(h.date)} · {TYPE_LABEL[h.type]}
          {h.undone && <span class="muted"> (rückgängig)</span>}
        </span>
        <span class="sub" style={{ whiteSpace: 'normal' }}>
          {h.message}
        </span>
      </span>
      {h.type === 'adjust' && <span class={`end num${h.undone ? ' muted' : ''}`}>{fmtSigned(h.deltaKcal)} kcal</span>}
    </li>
  );
}
