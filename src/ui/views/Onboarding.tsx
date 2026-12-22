// Einrichtung: Körperdaten → Alltag → Phase → Trainingsplan → Zusammenfassung. Alternativ Beispieldaten oder Backup.
import { useMemo, useState } from 'preact/hooks';
import type { ActivityLevel, PhaseId } from '../../types';
import { addDays } from '../../core/dates';
import { computeDayTargets, defaultGoals, defaultPlan, PHASES, planWeekTargets } from '../../core/targets';
import { readExportFile } from '../../data/backup';
import { completeOnboarding, importData, loadDemoData } from '../../data/store';
import { toast } from '../dialogs';
import { fmtInt } from '../format';
import { useToday } from '../hooks';
import { Icon } from '../components/Icons';
import { ActivityLevelPicker, BodyFields, bodyErrors, PhasePicker, type BodyDraft } from '../components/ProfileForms';
import { PlanEditor, PlanWeekPreview, type PlanDays } from '../components/PlanEditor';

const STEPS = ['Körperdaten', 'Alltag', 'Phase', 'Training', 'Fertig'] as const;

export function Onboarding() {
  const today = useToday();
  const [step, setStep] = useState(-1);
  const [body, setBody] = useState<BodyDraft>({ sex: 'male', birthDate: addDays(today, -30 * 365 - 7), heightCm: null, weightKg: null, bodyFatPct: null, bmrFormula: 'mifflin' });
  const [level, setLevel] = useState<ActivityLevel>('light');
  const [phase, setPhase] = useState<PhaseId>('maintain');
  const [plan, setPlan] = useState<PlanDays>(() => defaultPlan(0).days);
  const [busy, setBusy] = useState(false);
  const errors = bodyErrors(body, today);
  const [showErrors, setShowErrors] = useState(false);

  const profile = useMemo(
    () => ({
      sex: body.sex, birthDate: body.birthDate, heightCm: body.heightCm ?? 175, weightKg: body.weightKg ?? 75,
      activityLevel: level, bodyFatPct: body.bodyFatPct, bmrFormula: body.bodyFatPct != null ? body.bmrFormula : ('mifflin' as const),
    }),
    [body, level],
  );

  const preview = useMemo(() => {
    if (step < 4) return null;
    const ctx = {
      profile: { ...profile, updatedAt: 0 }, goals: defaultGoals(phase, today, 0), plan: { days: plan, updatedAt: 0 },
      autopilot: null, weighIns: [], days: [], entries: [],
    };
    return { rest: computeDayTargets(ctx, today, 'rest'), training: computeDayTargets(ctx, today, 'training'), week: planWeekTargets(ctx, today) };
  }, [step, profile, phase, plan, today]);

  const next = () => {
    if (step === 0 && errors.length) return setShowErrors(true);
    if (step < STEPS.length - 1) setStep(step + 1);
    else completeOnboarding({ profile, phase, plan: { days: plan } });
    window.scrollTo({ top: 0 });
  };

  const demo = async () => {
    setBusy(true);
    await loadDemoData();
    toast('Beispieldaten geladen – alles lässt sich unter Profil wieder löschen.');
  };

  const restore = async (file: File) => {
    setBusy(true);
    const res = await readExportFile(file);
    if (!res.ok) {
      setBusy(false);
      return void toast(res.error, { tone: 'error' });
    }
    await importData(res.file, 'replace');
    setBusy(false);
    toast('Backup wiederhergestellt.');
  };

  if (step < 0) {
    return (
      <main class="onboarding">
        <div class="brand">
          <img src="icons/icon-192.png" alt="" width={52} height={52} />
          <div>
            <h1>MakroPilot</h1>
            <p class="muted">Ernährung & Training – privat auf deinem Gerät</p>
          </div>
        </div>
        <ul class="feature-list">
          <li>
            <Icon.send />
            <span>
              <strong>Ein Eingabefeld für alles:</strong> „100 g Mozzarella, 2 Eier und 45 min Joggen“ – wird erkannt und landet in „Meine Lebensmittel“.
            </span>
          </li>
          <li>
            <Icon.target />
            <span>
              <strong>Ziele nach Phase:</strong> Diät, Recomp, Erhaltung, Lean Bulk oder Masse – alles anpassbar.
            </span>
          </li>
          <li>
            <Icon.dumbbell />
            <span>
              <strong>Trainings- & Ruhetage:</strong> mehr Kohlenhydrate am Trainingstag, Extra-Sport kommt obendrauf.
            </span>
          </li>
          <li>
            <Icon.scale />
            <span>
              <strong>Gewichts-Autopilot:</strong> passt die Kalorien wöchentlich an dein echtes Tempo an – mit Rückgängig.
            </span>
          </li>
          <li>
            <Icon.database />
            <span>
              <strong>Privat:</strong> Daten bleiben auf dem Gerät, Abgleich per Export/Import. KI nur mit eigenem Key.
            </span>
          </li>
        </ul>
        <div class="stack-sm" style={{ marginTop: 'auto' }}>
          <button type="button" class="btn primary block" onClick={() => setStep(0)} disabled={busy}>
            Los geht's
          </button>
          <button type="button" class="btn block" onClick={demo} disabled={busy}>
            Mit Beispieldaten ausprobieren
          </button>
          <label class="btn ghost block">
            <Icon.upload /> Backup importieren
            <input
              type="file"
              accept="application/json,.json"
              class="sr-only"
              disabled={busy}
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                e.currentTarget.value = '';
                if (f) void restore(f);
              }}
            />
          </label>
        </div>
      </main>
    );
  }

  return (
    <main class="onboarding">
      <div class="steps" aria-hidden="true">
        {STEPS.map((s, i) => (
          <span key={s} class={i <= step ? 'on' : ''} />
        ))}
      </div>
      <p class="muted">
        Schritt {step + 1} von {STEPS.length}
      </p>

      {step === 0 && (
        <>
          <h1>Über dich</h1>
          <p class="muted">Daraus berechnen wir Grundumsatz und Erhaltungsbedarf.</p>
          <BodyFields value={body} onChange={setBody} today={today} />
          {showErrors &&
            errors.map((e) => (
              <p class="field-error" key={e}>
                <Icon.alert /> {e}
              </p>
            ))}
        </>
      )}
      {step === 1 && (
        <>
          <h1>Dein Alltag</h1>
          <p class="muted">Wie aktiv bist du außerhalb des Trainings?</p>
          <ActivityLevelPicker value={level} onChange={setLevel} />
        </>
      )}
      {step === 2 && (
        <>
          <h1>Deine Phase</h1>
          <p class="muted">Bestimmt Kalorien-Plus/-Minus und Makros. Später jederzeit änderbar.</p>
          <PhasePicker value={phase} onChange={setPhase} />
        </>
      )}
      {step === 3 && (
        <>
          <h1>Trainingsplan</h1>
          <p class="muted">Fester Wochenplan mit einer oder mehreren Einheiten pro Tag. Einzelne Tage schaltest du später auf „Heute“ um.</p>
          <PlanEditor value={plan} onChange={setPlan} weightKg={profile.weightKg} />
        </>
      )}
      {step === 4 && preview && (
        <>
          <h1>Deine Ziele</h1>
          <p class="muted">
            Phase {PHASES[phase].label}. Der Autopilot prüft ab jetzt wöchentlich dein Gewicht und passt die Kalorien bei Bedarf an.
          </p>
          <div class="grid-2">
            <TargetTile title="Ruhetag" t={preview.rest} />
            <TargetTile title="Trainingstag" t={preview.training} />
          </div>
          <PlanWeekPreview targets={preview.week} />
          <div class="note">
            <Icon.info />
            <p>Tipp: 2–3× pro Woche morgens nüchtern wiegen. Je mehr Wiegungen, desto genauer der Autopilot.</p>
          </div>
        </>
      )}

      <div class="actions">
        <button type="button" class="btn" onClick={() => setStep(step - 1)}>
          <Icon.chevronLeft /> Zurück
        </button>
        <button type="button" class="btn primary" onClick={next}>
          {step === STEPS.length - 1 ? 'Starten' : 'Weiter'} <Icon.chevronRight />
        </button>
      </div>
    </main>
  );
}

function TargetTile({ title, t }: { title: string; t: { kcal: number; protein: number; carbs: number; fat: number } }) {
  return (
    <div class="tile">
      <div class="label">{title}</div>
      <div class="value">
        {fmtInt(t.kcal)} <small>kcal</small>
      </div>
      <div class="delta">
        P {fmtInt(t.protein)} · KH {fmtInt(t.carbs)} · F {fmtInt(t.fat)} g
      </div>
    </div>
  );
}
