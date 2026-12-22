// Makro-Meter (Protein, KH, Fett): Name, Balken und Zahl pro Zeile; Farben = Kategorie-Slots 1–3.
import type { MacroKey, Nutrients } from '../../types';
import { fmtInt } from '../format';
import { Icon } from './Icons';

export const MACROS: { key: MacroKey; label: string; short: string; color: string; track: string }[] = [
  { key: 'protein', label: 'Protein', short: 'P', color: 'var(--c-protein)', track: 'var(--c-protein-track)' },
  { key: 'carbs', label: 'Kohlenhydrate', short: 'KH', color: 'var(--c-carbs)', track: 'var(--c-carbs-track)' },
  { key: 'fat', label: 'Fett', short: 'F', color: 'var(--c-fat)', track: 'var(--c-fat-track)' },
];

export function MacroMeters({ targets, eaten }: { targets: Pick<Nutrients, MacroKey>; eaten: Pick<Nutrients, MacroKey> }) {
  return (
    <div class="meters">
      {MACROS.map((m) => {
        const target = Math.max(0, Math.round(targets[m.key]));
        const value = Math.round(eaten[m.key]);
        const pct = target > 0 ? Math.min(100, (value / target) * 100) : value > 0 ? 100 : 0;
        const diff = target - value;
        return (
          <div class="meter-row" key={m.key}>
            <span class="name">
              <span class="swatch" style={{ background: m.color }} aria-hidden="true" />
              {m.label}
            </span>
            <span class="figure">
              <strong>{fmtInt(value)}</strong> / {fmtInt(target)} g
            </span>
            <div class="meter-track" style={{ background: m.track }} aria-hidden="true">
              <div class="meter-fill" style={{ width: `${pct}%`, background: m.color }} />
            </div>
            <span class="rest">
              {diff >= 0 ? (
                diff === 0 || (m.key === 'protein' && diff <= 0) ? (
                  <span class="status good">
                    <Icon.check /> Ziel erreicht
                  </span>
                ) : (
                  `noch ${fmtInt(diff)} g`
                )
              ) : m.key === 'protein' ? (
                <span class="status good">
                  <Icon.check /> Ziel erreicht (+{fmtInt(-diff)} g)
                </span>
              ) : (
                <span class="status over">
                  <Icon.alert /> {fmtInt(-diff)} g über Ziel
                </span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Kompakte Zeile „P 24 · KH 30 · F 9“ mit Farbmarken. */
export function MacroLine({ n, unit = true }: { n: Pick<Nutrients, MacroKey>; unit?: boolean }) {
  return (
    <span class="macro-line">
      {MACROS.map((m) => (
        <span key={m.key}>
          <span class="swatch" style={{ background: m.color }} aria-hidden="true" />
          <span class="sr-only">{m.label}</span>
          <span aria-hidden="true">{m.short}</span> {fmtInt(n[m.key])}
          {unit ? ' g' : ''}
        </span>
      ))}
    </span>
  );
}
