// Gewichtsverlauf: Trendlinie (Tinte), Wiegungen als graue Punkte, gestrichelte Ziel-Tempo-Linie.
// Fadenkreuz + Tooltip per Zeiger/Touch; die Tabelle der Wiegungen ist die Textalternative.
import { useState } from 'preact/hooks';
import type { ISODate } from '../../types';
import { daysBetween } from '../../core/dates';
import type { TrendPoint } from '../../core/weight';
import { fmtDateMedium, fmtDayMonth, fmtFixed, fmtMonthShort } from '../format';
import { dateTicks, niceTicks, useElementWidth } from './charts';

export interface WeightChartProps {
  points: TrendPoint[];
  from: ISODate;
  to: ISODate;
  /** Ziel-Tempo: Gerade ab (Startdatum, Startgewicht) mit kg/Woche */
  target?: { from: ISODate; startKg: number; kgPerWeek: number } | null;
}

const H = 220;
const M = { top: 12, right: 12, bottom: 26, left: 40 };

export function WeightChart({ points, from, to, target }: WeightChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const visible = points.filter((p) => p.date >= from && p.date <= to);

  const span = Math.max(1, daysBetween(from, to));
  const iw = width - M.left - M.right;
  const ih = H - M.top - M.bottom;
  const x = (d: ISODate) => M.left + (daysBetween(from, d) / span) * iw;

  const tStart = target ? (target.from < from ? from : target.from) : null;
  const tValue = (d: ISODate) => (target ? target.startKg + (target.kgPerWeek * daysBetween(target.from, d)) / 7 : 0);
  const values = visible.flatMap((p) => [p.weightKg, p.trendKg]);
  if (target && tStart && tStart <= to) values.push(tValue(tStart), tValue(to));
  const lo = values.length ? Math.min(...values) : 0;
  const hi = values.length ? Math.max(...values) : 1;
  const pad = Math.max(0.3, (hi - lo) * 0.08);
  const scale = niceTicks(lo - pad, hi + pad, 4);
  const y = (v: number) => M.top + ih - ((v - scale.min) / (scale.max - scale.min)) * ih;

  const trendPath = visible.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(p.trendKg).toFixed(1)}`).join('');
  const ticks = dateTicks(from, to, width < 420 ? 4 : 6);
  const longRange = span > 70;
  const digits = scale.step < 1 ? 1 : 0;

  const first = visible[0];
  const last = visible[visible.length - 1];
  const summary = first && last
    ? `Gewichtsverlauf ${fmtDateMedium(first.date)} bis ${fmtDateMedium(last.date)}: Trend von ${fmtFixed(first.trendKg)} auf ${fmtFixed(last.trendKg)} kg, ${visible.length} Wiegungen.`
    : 'Noch keine Wiegungen in diesem Zeitraum.';

  const onMove = (e: PointerEvent) => {
    if (!visible.length) return;
    const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    let best = 0;
    let bestDist = Infinity;
    visible.forEach((p, i) => {
      const d = Math.abs(x(p.date) - px);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setHover(best);
  };

  const hp = hover != null ? visible[hover] : null;
  const tipLeft = hp ? Math.min(Math.max(x(hp.date) - 70, 0), width - 150) : 0;

  return (
    <div class="chart" ref={ref}>
      <svg
        viewBox={`0 0 ${width} ${H}`}
        height={H}
        role="img"
        aria-label={summary}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <g class="grid">
          {scale.ticks.map((t) => (
            <line key={t} x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} />
          ))}
        </g>
        {scale.ticks.map((t) => (
          <text key={`l${t}`} class="tick" x={M.left - 6} y={y(t) + 4} text-anchor="end">
            {fmtFixed(t, digits)}
          </text>
        ))}
        <line class="baseline" x1={M.left} x2={width - M.right} y1={M.top + ih} y2={M.top + ih} />
        {ticks.map((d) => (
          <text key={d} class="tick" x={x(d)} y={H - 6} text-anchor="middle">
            {longRange ? fmtMonthShort(d).replace(/ \d{4}$/, '') : fmtDayMonth(d)}
          </text>
        ))}

        {target && tStart && tStart <= to && (
          <>
            <line class="ref" x1={x(tStart)} y1={y(tValue(tStart))} x2={x(to)} y2={y(tValue(to))} />
            <text class="ref-label" x={x(to) - 2} y={y(tValue(to)) + (target.kgPerWeek < 0 ? 14 : -6)} text-anchor="end">
              Ziel-Tempo
            </text>
          </>
        )}

        {visible.map((p) => (
          <circle key={p.date} cx={x(p.date)} cy={y(p.weightKg)} r={3} fill="var(--ink-3)" opacity={0.75} />
        ))}
        {visible.length > 1 && <path d={trendPath} fill="none" stroke="var(--c-accent)" stroke-width={2.25} stroke-linejoin="round" stroke-linecap="round" />}

        {hp && (
          <>
            <line class="crosshair" x1={x(hp.date)} x2={x(hp.date)} y1={M.top} y2={M.top + ih} />
            <circle cx={x(hp.date)} cy={y(hp.trendKg)} r={4.5} fill="var(--c-accent)" stroke="var(--surface)" stroke-width={2} />
            <circle cx={x(hp.date)} cy={y(hp.weightKg)} r={4} fill="var(--ink-3)" stroke="var(--surface)" stroke-width={1.5} />
          </>
        )}
      </svg>
      {hp && (
        <div class="chart-tooltip" style={{ left: `${tipLeft}px` }} aria-hidden="true">
          <div class="t-date">{fmtDateMedium(hp.date)}</div>
          <div class="t-row">
            <span class="key dot" style={{ background: 'var(--ink-3)' }} />
            Wiegung <strong>{fmtFixed(hp.weightKg)} kg</strong>
          </div>
          <div class="t-row">
            <span class="key" style={{ background: 'var(--c-accent)' }} />
            Trend <strong>{fmtFixed(hp.trendKg)} kg</strong>
          </div>
          {target && hp.date >= target.from && (
            <div class="t-row">
              <span class="key dash" />
              Ziel <strong>{fmtFixed(tValue(hp.date))} kg</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
