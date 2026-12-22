// Aufschlüsselung des Tagesziels: BMR → Erhaltung → Phase → Autopilot → Sicherheitsgrenze → Extra-Sport (CLAUDE.md §4).
import type { DayTargets } from '../../../types';
import { getActivity } from '../../../core/activities';
import { PHASES } from '../../../core/targets';
import { fmtFixed, fmtInt, fmtKg, fmtNum, fmtSigned } from '../../format';
import { navigate, useData } from '../../hooks';
import { Icon } from '../../components/Icons';
import { Sheet } from '../../components/Sheet';

export function TargetSheet({ targets, onClose }: { targets: DayTargets | null; onClose: () => void }) {
  return (
    <Sheet open={!!targets} onClose={onClose} title={targets?.dayType === 'training' ? 'Ziel am Trainingstag' : 'Ziel am Ruhetag'}>
      {targets && <TargetBody t={targets} onClose={onClose} />}
    </Sheet>
  );
}

function TargetBody({ t, onClose }: { t: DayTargets; onClose: () => void }) {
  const { profile, goals, plan, weighIns } = useData();
  if (!profile || !goals || !plan) return null;
  const formula = profile.bmrFormula === 'katch' && profile.bodyFatPct != null ? 'Katch-McArdle' : 'Mifflin-St Jeor';
  // Aus den gerundeten Endwerten abgeleitet, damit die Zeilen exakt aufaddieren
  const maintenanceRest = t.maintenance - (t.dayType === 'training' ? t.trainingBonus : 0);
  const session = getActivity(plan.session.activityId);
  const phase = PHASES[goals.phase];
  const kcal = (n: number) => `${fmtInt(n)} kcal`;
  const signed = (n: number) => `${fmtSigned(Math.round(n))} kcal`;
  const hasWeighIns = weighIns.some((w) => !w.deleted);

  return (
    <>
      <table class="data breakdown">
        <tbody>
          <tr>
            <td>Grundumsatz ({formula})</td>
            <td>{kcal(t.bmr)}</td>
          </tr>
          <tr>
            <td>× Alltagsaktivität (PAL {fmtFixed(t.pal, 2)})</td>
            <td>{kcal(maintenanceRest)}</td>
          </tr>
          {t.dayType === 'training' && (
            <tr>
              <td>
                + Trainings-Bonus
                <br />
                <small class="muted">
                  {goals.trainingKcalOverride != null ? 'manuell festgelegt' : `${session?.name ?? 'Training'}, ${plan.session.durationMin} min (Netto-kcal)`}
                </small>
              </td>
              <td>{signed(t.trainingBonus)}</td>
            </tr>
          )}
          <tr class="total">
            <td>Erhaltung heute</td>
            <td>{kcal(t.maintenance)}</td>
          </tr>
          <tr>
            <td>
              Phase {phase.label} ({fmtSigned(goals.kcalOffsetPct)} %)
            </td>
            <td>{signed(t.phaseOffsetKcal)}</td>
          </tr>
          {t.autopilotKcal !== 0 && (
            <tr>
              <td>Gewichts-Autopilot</td>
              <td>{signed(t.autopilotKcal)}</td>
            </tr>
          )}
          {t.floorActive && (
            <tr>
              <td>
                Sicherheitsgrenze angehoben
                <br />
                <small class="muted">Minimum {kcal(t.floorKcal)} (max. 35 % unter Erhaltung)</small>
              </td>
              <td>
                <Icon.alert size={16} class="icon-warn" title="aktiv" />
              </td>
            </tr>
          )}
          <tr class="total">
            <td>Basisziel</td>
            <td>{kcal(t.baseKcal)}</td>
          </tr>
          {t.extraActivityKcal > 0 && (
            <tr>
              <td>
                + Extra-Sport
                {goals.extraActivityCreditPct !== 100 && <small class="muted"> ({goals.extraActivityCreditPct} % angerechnet)</small>}
              </td>
              <td>{signed(t.extraActivityKcal)}</td>
            </tr>
          )}
          <tr class="total">
            <td>Tagesziel</td>
            <td>{kcal(t.kcal)}</td>
          </tr>
        </tbody>
      </table>

      <h3 class="section-title">Makros</h3>
      <table class="data breakdown">
        <tbody>
          <tr>
            <td>
              Protein <small class="muted">{fmtNum(goals.proteinPerKg, 1)} g/kg – an jedem Tag gleich</small>
            </td>
            <td>{fmtInt(t.protein)} g</td>
          </tr>
          <tr>
            <td>
              Fett <small class="muted">{fmtNum(goals.fatPerKg, 1)} g/kg{t.dayType === 'training' || t.extraActivityKcal > 0 ? ' + Anteil der Mehr-kcal' : ''}</small>
            </td>
            <td>{fmtInt(t.fat)} g</td>
          </tr>
          <tr>
            <td>
              Kohlenhydrate <small class="muted">Rest der Kalorien{t.dayType === 'training' ? `, ${goals.trainingExtraCarbPct} % der Mehr-kcal` : ''}</small>
            </td>
            <td>{fmtInt(t.carbs)} g</td>
          </tr>
          <tr class="sub">
            <td>Rechengewicht ({hasWeighIns ? 'Trendgewicht' : 'Startgewicht'})</td>
            <td>{fmtKg(t.weightKg)}</td>
          </tr>
        </tbody>
      </table>

      {t.warnings.map((w) => (
        <div class="note" key={w}>
          <Icon.alert class="icon-warn" />
          <p>{w}</p>
        </div>
      ))}

      <button
        type="button"
        class="btn"
        onClick={() => {
          onClose();
          navigate('profil');
        }}
      >
        <Icon.target /> Ziele und Trainingsplan anpassen
      </button>
    </>
  );
}
