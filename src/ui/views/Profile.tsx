// Profil & Ziele: Körperdaten, Alltag, Phase, Feinjustierung, Trainingsplan, Daten & KI (Export/Import, API-Key).
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { DayTargets, Goals, PhaseId } from '../../types';
import { AI_MODELS } from '../../core/constants';
import { computeDayTargets, PHASES, planWeekTargets, STEP_BASE_BY_LEVEL } from '../../core/targets';
import type { ImportSummary } from '../../core/sync';
import { canShareFiles, downloadExport, readExportFile, shareExport } from '../../data/backup';
import { getApiKey, maskApiKey } from '../../data/secrets';
import {
  changePhase, importData, loadDemoData, requestPersistence, resetAllData, setAiModel, setApiKey, updateGoals, updatePlan, updateProfile,
} from '../../data/store';
import { choose, confirmDialog, toast } from '../dialogs';
import { fmtDateMedium, fmtInt } from '../format';
import { useData, useStore, useTargetContext, useToday } from '../hooks';
import { Field, NumberField } from '../components/Fields';
import { Icon } from '../components/Icons';
import { ActivityLevelPicker, BodyFields, bodyErrors, PhasePicker, type BodyDraft } from '../components/ProfileForms';
import { PlanEditor, PlanWeekPreview } from '../components/PlanEditor';

export function Profile({ params }: { params: URLSearchParams }) {
  const ctx = useTargetContext();
  useEffect(() => {
    if (params.get('s') === 'ki') requestAnimationFrame(() => document.getElementById('daten-ki')?.scrollIntoView({ block: 'start' }));
  }, [params]);
  if (!ctx) return null;
  return (
    <main class="view">
      <header class="view-head">
        <h1>Profil & Ziele</h1>
      </header>
      <TargetPreview />
      <BodyCard />
      <PhaseCard />
      <PlanCard />
      <DataCard />
      <AiCard />
      <DangerCard />
      <p class="field-hint" style={{ textAlign: 'center' }}>
        MakroPilot · Daten bleiben auf diesem Gerät · keine Telemetrie
      </p>
    </main>
  );
}

/** Durchschnitt mehrerer Tagesziele (Trainingstage mit unterschiedlichen Einheiten). */
function averageTargets(list: DayTargets[]): Pick<DayTargets, 'baseKcal' | 'protein' | 'carbs' | 'fat'> {
  const avg = (f: (t: DayTargets) => number) => list.reduce((s, t) => s + f(t), 0) / list.length;
  return { baseKcal: Math.round(avg((t) => t.baseKcal) / 10) * 10, protein: Math.round(avg((t) => t.protein)), carbs: Math.round(avg((t) => t.carbs)), fat: Math.round(avg((t) => t.fat)) };
}

function TargetPreview() {
  const ctx = useTargetContext()!;
  const today = useToday();
  const rest = useMemo(() => computeDayTargets(ctx, today, 'rest'), [ctx, today]);
  const week = useMemo(() => planWeekTargets(ctx, today), [ctx, today]);
  const trainingDays = week.filter((t) => t.dayType === 'training');
  const varies = new Set(trainingDays.map((t) => t.baseKcal)).size > 1;
  const training = trainingDays.length ? averageTargets(trainingDays) : computeDayTargets(ctx, today, 'training');
  return (
    <div class="grid-2">
      {[
        { t: rest, label: 'Ruhetag', icon: <Icon.moon /> },
        { t: training, label: varies ? 'Trainingstag (Ø)' : 'Trainingstag', icon: <Icon.dumbbell /> },
      ].map(({ t, label, icon }) => (
        <div class="tile" key={label}>
          <div class="label row" style={{ gap: '6px' }}>
            {icon}
            {label}
          </div>
          <div class="value">
            {fmtInt(t.baseKcal)} <small>kcal</small>
          </div>
          <div class="delta">
            P {fmtInt(t.protein)} · KH {fmtInt(t.carbs)} · F {fmtInt(t.fat)} g
          </div>
        </div>
      ))}
    </div>
  );
}

function BodyCard() {
  const { profile } = useData();
  const today = useToday();
  const [draft, setDraft] = useState<BodyDraft | null>(null);
  if (!profile) return null;
  const value: BodyDraft = draft ?? { ...profile };
  const errors = bodyErrors(value, today);
  const save = () => {
    if (!draft || errors.length) return;
    updateProfile({
      sex: draft.sex, birthDate: draft.birthDate, heightCm: draft.heightCm ?? profile.heightCm, weightKg: draft.weightKg ?? profile.weightKg,
      bodyFatPct: draft.bodyFatPct, bmrFormula: draft.bodyFatPct == null ? 'mifflin' : draft.bmrFormula,
    });
    setDraft(null);
    toast('Körperdaten gespeichert');
  };
  return (
    <section class="card" aria-labelledby="p-body">
      <div class="card-head">
        <h2 id="p-body">Körperdaten</h2>
      </div>
      <div class="stack">
        <BodyFields value={value} onChange={setDraft} today={today} />
        <p class="field-hint">Das Gewicht hier ist nur das Startgewicht – gerechnet wird mit dem Trendgewicht aus deinen Wiegungen.</p>
        {draft && (
          <>
            {errors.map((e) => (
              <p class="field-error" key={e}>
                <Icon.alert /> {e}
              </p>
            ))}
            <div class="row">
              <button type="button" class="btn" onClick={() => setDraft(null)}>
                Verwerfen
              </button>
              <button type="button" class="btn primary grow" onClick={save} disabled={errors.length > 0}>
                <Icon.check /> Speichern
              </button>
            </div>
          </>
        )}
        <div class="section-title">Alltagsaktivität</div>
        <ActivityLevelPicker value={profile.activityLevel} onChange={(activityLevel) => updateProfile({ activityLevel })} />
        <NumberField
          label="Schritte im Alltag (Basis)"
          value={profile.stepBase ?? null}
          onChange={(v) => (v == null || v >= 1000) && updateProfile({ stepBase: v == null ? null : Math.round(v) })}
          digits={0}
          min={1000}
          max={40000}
          suffix="Schritte"
          placeholder={`${fmtInt(STEP_BASE_BY_LEVEL[profile.activityLevel])} laut Alltag`}
          hint="So viele Schritte stecken schon in deiner Alltagsaktivität. Trägst du auf „Heute“ mehr Schritte ein, gibt es dafür Extra-kcal."
        />
      </div>
    </section>
  );
}

function PhaseCard() {
  const { goals } = useData();
  if (!goals) return null;
  const pick = async (id: PhaseId) => {
    if (id === goals.phase) return;
    const p = PHASES[id];
    const ok = await confirmDialog({
      title: `Zu „${p.label}“ wechseln?`,
      message: `Kalorien-Plus/-Minus, Ziel-Tempo und Makros werden auf die Standardwerte gesetzt, die Phase startet heute. Die Autopilot-Korrektur bleibt erhalten.`,
      confirmLabel: 'Phase wechseln',
    });
    if (ok) {
      changePhase(id);
      toast(`Phase: ${p.label}`);
    }
  };
  const set = (patch: Partial<Omit<Goals, 'updatedAt'>>) => updateGoals(patch);
  return (
    <section class="card" aria-labelledby="p-phase">
      <div class="card-head">
        <h2 id="p-phase">Phase</h2>
        <span class="meta">seit {fmtDateMedium(goals.phaseStartDate)}</span>
      </div>
      <div class="stack">
        <PhasePicker value={goals.phase} onChange={pick} />
        <details class="more">
          <summary>
            Ziele feinjustieren <Icon.chevronDown />
          </summary>
          <div class="stack" style={{ marginTop: '12px' }}>
            <div class="grid-2">
              <NumberField label="Kalorien ggü. Erhaltung" value={goals.kcalOffsetPct} onChange={(v) => v != null && set({ kcalOffsetPct: v })} digits={0} min={-35} max={40} suffix="%" />
              <NumberField
                label="Ziel-Tempo"
                value={goals.targetRatePctPerWeek}
                onChange={(v) => v != null && set({ targetRatePctPerWeek: v })}
                digits={2}
                min={-1.5}
                max={1.5}
                suffix="%/Wo."
                hint="% Körpergewicht pro Woche"
              />
              <NumberField label="Protein" value={goals.proteinPerKg} onChange={(v) => v != null && set({ proteinPerKg: v })} digits={1} min={0.8} max={3.5} suffix="g/kg" />
              <NumberField label="Fett" value={goals.fatPerKg} onChange={(v) => v != null && set({ fatPerKg: v })} digits={1} min={0.4} max={2} suffix="g/kg" />
            </div>
            <div class="section-title">Trainingstage & Extra-Sport</div>
            <div class="grid-2">
              <NumberField
                label="Mehr-kcal als KH"
                value={goals.trainingExtraCarbPct}
                onChange={(v) => v != null && set({ trainingExtraCarbPct: Math.round(v) })}
                digits={0}
                min={0}
                max={100}
                suffix="%"
                hint="Rest geht in Fett"
              />
              <NumberField
                label="Extra-Sport & Schritte anrechnen"
                value={goals.extraActivityCreditPct}
                onChange={(v) => v != null && set({ extraActivityCreditPct: Math.round(v) })}
                digits={0}
                min={0}
                max={100}
                suffix="%"
                hint="z. B. 75 %, wenn Uhren eher zu viel schätzen"
              />
            </div>
            <button
              type="button"
              class="btn small ghost"
              onClick={async () => {
                const ok = await confirmDialog({ title: 'Standardwerte wiederherstellen?', message: `Werte der Phase „${PHASES[goals.phase].label}“ übernehmen. Der Phasenstart wird auf heute gesetzt.` });
                if (ok) changePhase(goals.phase);
              }}
            >
              <Icon.repeat /> Standardwerte der Phase
            </button>
          </div>
        </details>
      </div>
    </section>
  );
}

function PlanCard() {
  const ctx = useTargetContext();
  const today = useToday();
  const week = useMemo(() => (ctx ? planWeekTargets(ctx, today) : []), [ctx, today]);
  if (!ctx) return null;
  return (
    <section class="card" aria-labelledby="p-plan">
      <div class="card-head">
        <h2 id="p-plan">Trainingsplan</h2>
      </div>
      <PlanEditor value={ctx.plan.days} onChange={(days) => updatePlan({ days })} weightKg={week[0]?.weightKg ?? ctx.profile.weightKg} />
      <div class="section-title">Ziele je Wochentag</div>
      <PlanWeekPreview targets={week} />
      <p class="field-hint" style={{ marginTop: '10px' }}>
        Einzelne Tage schaltest du auf „Heute“ um. Dort hakst du Einheiten ab oder lässt sie ausfallen.
      </p>
    </section>
  );
}

function DataCard() {
  const storage = useStore((s) => s.storage);
  const persisted = useStore((s) => s.persisted);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const shareable = canShareFiles();

  const doImport = async (file: File) => {
    setBusy(true);
    try {
      const res = await readExportFile(file);
      if (!res.ok) return void toast(res.error, { tone: 'error' });
      const mode = await choose('Backup importieren', `Export vom ${new Date(res.file.exportedAt).toLocaleString('de-DE')}. Wie sollen die Daten übernommen werden?`, [
        { label: 'Zusammenführen (empfohlen)', value: 'merge' as const, tone: 'primary' },
        { label: 'Ersetzen – lokale Daten löschen', value: 'replace' as const, tone: 'danger' },
      ]);
      if (!mode) return;
      if (mode === 'replace') {
        const ok = await confirmDialog({ title: 'Alle lokalen Daten ersetzen?', message: 'Alles auf diesem Gerät wird durch das Backup ersetzt.', confirmLabel: 'Ersetzen', danger: true });
        if (!ok) return;
      }
      const s = await importData(res.file, mode);
      setSummary(s);
      toast(mode === 'merge' ? 'Backup zusammengeführt' : 'Backup wiederhergestellt');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section class="card" aria-labelledby="p-data">
      <div class="card-head">
        <h2 id="p-data">Backup & Abgleich</h2>
      </div>
      <div class="stack">
        <p class="muted">
          Handy ↔ PC: Auf einem Gerät exportieren, auf dem anderen „Zusammenführen“ importieren. Pro Eintrag gewinnt die neuere Änderung, Gelöschtes bleibt gelöscht.
        </p>
        <div class="row wrap">
          <button type="button" class="btn" disabled={busy} onClick={async () => toast(`Gespeichert als ${await downloadExport()}`)}>
            <Icon.download /> Exportieren
          </button>
          {shareable && (
            <button type="button" class="btn" disabled={busy} onClick={() => void shareExport()}>
              <Icon.share /> Teilen
            </button>
          )}
          <label class="btn" aria-disabled={busy}>
            <Icon.upload /> Importieren
            <input
              type="file"
              accept="application/json,.json"
              class="sr-only"
              disabled={busy}
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                e.currentTarget.value = '';
                if (f) void doImport(f);
              }}
            />
          </label>
        </div>
        {summary && (
          <div class="note">
            <Icon.check class="icon-good" />
            <p>
              Neu: {summary.foods.added} Lebensmittel, {summary.entries.added} Einträge, {summary.weighIns.added} Wiegungen · aktualisiert:{' '}
              {summary.foods.updated + summary.entries.updated + summary.weighIns.updated}
            </p>
          </div>
        )}
        <table class="data breakdown">
          <tbody>
            <tr>
              <td>Speicherort</td>
              <td>{storage === 'indexeddb' ? 'IndexedDB (Browser)' : storage === 'localstorage' ? 'localStorage (Fallback)' : 'nur im Arbeitsspeicher!'}</td>
            </tr>
            <tr>
              <td>Vor automatischem Löschen geschützt</td>
              <td>{persisted == null ? 'unbekannt' : persisted ? 'ja' : 'nein'}</td>
            </tr>
          </tbody>
        </table>
        {storage === 'memory' && (
          <div class="note" role="alert">
            <Icon.alert class="icon-warn" />
            <p>Dieser Browser erlaubt keinen dauerhaften Speicher (privater Modus?). Bitte regelmäßig exportieren.</p>
          </div>
        )}
        {persisted === false && (
          <button
            type="button"
            class="btn small ghost"
            onClick={async () => {
              const ok = await requestPersistence();
              toast(ok ? 'Daten sind jetzt geschützt' : 'Der Browser hat abgelehnt – regelmäßige Exporte empfohlen.');
            }}
          >
            <Icon.database /> Dauerhaften Speicher anfragen
          </button>
        )}
      </div>
    </section>
  );
}

function AiCard() {
  const hasKey = useStore((s) => s.hasApiKey);
  const model = useStore((s) => s.data.settings?.aiModel ?? AI_MODELS[0].id);
  const [key, setKey] = useState('');
  const current = hasKey ? getApiKey() : null;
  return (
    <section class="card" aria-labelledby="daten-ki" id="daten-ki-card">
      <div class="card-head">
        <h2 id="daten-ki">Daten & KI</h2>
        <span class="meta">{hasKey ? 'aktiv' : 'optional'}</span>
      </div>
      <div class="stack">
        <p class="muted">
          Mit eigenem Anthropic-API-Key erkennt die KI Freitext genauer, liest Nährwert-Etiketten vom Foto und schlägt freie Mahlzeiten vor. Ohne Key funktioniert alles lokal.
        </p>
        {hasKey && current ? (
          <div class="row between">
            <span>
              <Icon.key size={16} /> <span class="num">{maskApiKey(current)}</span>
            </span>
            <button
              type="button"
              class="btn small ghost"
              onClick={async () => {
                const ok = await confirmDialog({ title: 'API-Key entfernen?', confirmLabel: 'Entfernen', danger: true });
                if (ok) {
                  setApiKey(null);
                  toast('API-Key entfernt');
                }
              }}
            >
              Entfernen
            </button>
          </div>
        ) : (
          <form
            class="row"
            onSubmit={(e) => {
              e.preventDefault();
              const v = key.trim();
              if (!v) return;
              if (!v.startsWith('sk-')) return void toast('Das sieht nicht nach einem Anthropic-API-Key aus (beginnt mit „sk-“).', { tone: 'error' });
              if (setApiKey(v)) {
                setKey('');
                toast('API-Key gespeichert – nur auf diesem Gerät');
              } else toast('Speichern nicht möglich (localStorage gesperrt?).', { tone: 'error' });
            }}
          >
            <input
              class="input grow"
              type="password"
              autocomplete="off"
              spellcheck={false}
              placeholder="sk-ant-…"
              aria-label="Anthropic-API-Key"
              value={key}
              onInput={(e) => setKey(e.currentTarget.value)}
            />
            <button type="submit" class="btn primary" disabled={!key.trim()}>
              Speichern
            </button>
          </form>
        )}
        <Field label="Modell" hint={AI_MODELS.find((m) => m.id === model)?.hint}>
          <select class="select" value={model} onChange={(e) => setAiModel(e.currentTarget.value)}>
            {AI_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </Field>
        <ul class="feedback">
          <li>
            <Icon.database />
            <span>Der Key liegt nur in diesem Browser – nie im Export, nie in Logs.</span>
          </li>
          <li>
            <Icon.send />
            <span>An die KI gehen nur: dein Eingabetext bzw. Foto, Namen/IDs deiner Lebensmittel, Restmakros. Kein Profil, kein Gewicht-Verlauf.</span>
          </li>
          <li>
            <Icon.repeat />
            <span>Lehnt ein Sicherheitsfilter eine Anfrage ab, weichen Opus und Sonnet automatisch auf ein anderes Modell aus.</span>
          </li>
        </ul>
      </div>
    </section>
  );
}

function DangerCard() {
  return (
    <section class="card" aria-labelledby="p-danger">
      <div class="card-head">
        <h2 id="p-danger">Ausprobieren & Zurücksetzen</h2>
      </div>
      <div class="row wrap">
        <button
          type="button"
          class="btn"
          onClick={async () => {
            const ok = await confirmDialog({ title: 'Beispieldaten laden?', message: 'Ersetzt alle aktuellen Daten durch 5 Wochen Beispieldaten. Vorher exportieren, falls du etwas behalten willst.', confirmLabel: 'Laden', danger: true });
            if (ok) {
              await loadDemoData();
              toast('Beispieldaten geladen');
            }
          }}
        >
          <Icon.bolt /> Beispieldaten laden
        </button>
        <button
          type="button"
          class="btn danger"
          onClick={async () => {
            const ok = await confirmDialog({ title: 'Alle Daten löschen?', message: 'Lebensmittel, Einträge, Wiegungen und Einstellungen werden auf diesem Gerät gelöscht. Das kann nicht rückgängig gemacht werden.', confirmLabel: 'Alles löschen', danger: true });
            if (ok) await resetAllData();
          }}
        >
          <Icon.trash /> Alle Daten löschen
        </button>
      </div>
    </section>
  );
}
