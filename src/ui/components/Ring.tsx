// Kalorien-Ring: Meter „gegessen vs. Tagesziel“, Rest-kcal als Hero-Zahl in der Mitte.
// Füllung in neutraler Tinte, Spur eine hellere Stufe derselben Rampe; Überschreitung in Statusfarbe + Icon + Text.
import { fmtInt } from '../format';
import { Icon } from './Icons';

export function CalorieRing({ target, eaten }: { target: number; eaten: number }) {
  const size = 240;
  const stroke = 16;
  const r = (size - stroke) / 2 - 3;
  const c = 2 * Math.PI * r;
  const center = size / 2;
  const remaining = Math.round(target - eaten);
  const over = remaining < 0;
  const frac = target > 0 ? Math.min(1, Math.max(0, eaten / target)) : 0;
  const overFrac = target > 0 && over ? Math.min(1, -remaining / target) : 0;
  const label = over
    ? `${fmtInt(-remaining)} kcal über dem Tagesziel von ${fmtInt(target)} kcal`
    : `Noch ${fmtInt(remaining)} von ${fmtInt(target)} kcal übrig`;
  const arc = (f: number, color: string, width = stroke) =>
    f >= 0.999 ? (
      <circle cx={center} cy={center} r={r} fill="none" stroke={color} stroke-width={width} />
    ) : (
      <circle
        cx={center}
        cy={center}
        r={r}
        fill="none"
        stroke={color}
        stroke-width={width}
        stroke-linecap="round"
        stroke-dasharray={`${f * c} ${c}`}
        style={{ transition: 'stroke-dasharray 0.45s ease' }}
      />
    );

  return (
    <div class="ring" role="img" aria-label={label}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <g transform={`rotate(-90 ${center} ${center})`}>
          <circle cx={center} cy={center} r={r} fill="none" stroke="var(--c-ring-track)" stroke-width={stroke} />
          {frac > 0 && arc(frac, 'var(--c-accent)')}
          {overFrac > 0 && (
            <>
              {/* 2-px-Ring in Flächenfarbe trennt die Überschreitung von der Füllung */}
              {arc(overFrac, 'var(--surface)', stroke + 4)}
              {arc(overFrac, 'var(--c-over)')}
            </>
          )}
        </g>
      </svg>
      <div class="ring-center">
        <span class="ring-value">{fmtInt(Math.abs(remaining))}</span>
        <span class="ring-label">
          {over && <Icon.alert />}
          {over ? 'kcal über Ziel' : 'kcal übrig'}
        </span>
      </div>
    </div>
  );
}
