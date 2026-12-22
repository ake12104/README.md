// Wochen-Balken: gegessene kcal pro Tag (Tinte), Tagesziel als gestrichelte Marke, Status-Symbol darunter.
// Tooltip per Zeiger/Tipp; die Tabelle (umschaltbar) ist die Textalternative.
import { useState } from 'preact/hooks';
import type { DayReview } from '../../core/review';
import { fmtDateMedium, fmtInt, weekdayShort } from '../format';
import { niceTicks, useElementWidth } from './charts';
import { Icon } from './Icons';

const H = 190;
const M = { top: 10, right: 8, bottom: 22, left: 40 };

export function WeekBars({ days }: { days: DayReview[] }) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => Math.max(d.intake.kcal, d.target.kcal)));
  const scale = niceTicks(0, max * 1.05, 4);
  const iw = width - M.left - M.right;
  const ih = H - M.top - M.bottom;
  const slot = iw / days.length;
  const bw = Math.min(34, slot * 0.56);
  const y = (v: number) => M.top + ih - (v / scale.max) * ih;
  const cx = (i: number) => M.left + slot * i + slot / 2;
  const tracked = days.filter((d) => d.tracked);
  const summary = `Kalorien pro Tag: ${tracked.length} von ${days.length} Tagen erfasst, ${days.filter((d) => d.hit).length} im Ziel.`;
  const hd = hover != null ? days[hover] : null;
  const tipLeft = hover != null ? Math.min(Math.max(cx(hover) - 75, 0), width - 160) : 0;

  return (
    <div class="chart" ref={ref}>
      <svg viewBox={`0 0 ${width} ${H}`} height={H} role="img" aria-label={summary} onPointerLeave={() => setHover(null)}>
        <g class="grid">
          {scale.ticks.map((t) => (
            <line key={t} x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} />
          ))}
        </g>
        {scale.ticks.map((t) => (
          <text key={`l${t}`} class="tick" x={M.left - 6} y={y(t) + 4} text-anchor="end">
            {fmtInt(t)}
          </text>
        ))}
        {days.map((d, i) => {
          const x0 = cx(i) - bw / 2;
          const top = y(d.intake.kcal);
          return (
            <g key={d.date}>
              {d.tracked && d.intake.kcal > 0 && (
                <path
                  d={`M${x0},${M.top + ih} V${top + 4} Q${x0},${top} ${x0 + 4},${top} H${x0 + bw - 4} Q${x0 + bw},${top} ${x0 + bw},${top + 4} V${M.top + ih} Z`}
                  fill="var(--c-accent)"
                  opacity={hover == null || hover === i ? 1 : 0.45}
                />
              )}
              <line class="ref" x1={x0 - 4} x2={x0 + bw + 4} y1={y(d.target.kcal)} y2={y(d.target.kcal)} />
              <text class="tick" x={cx(i)} y={H - 6} text-anchor="middle" font-weight={hover === i ? 700 : undefined}>
                {weekdayShort(d.date)}
              </text>
              <rect
                x={M.left + slot * i}
                y={M.top}
                width={slot}
                height={ih}
                fill="transparent"
                onPointerEnter={() => setHover(i)}
                onPointerDown={() => setHover(i)}
              />
            </g>
          );
        })}
        <line class="baseline" x1={M.left} x2={width - M.right} y1={M.top + ih} y2={M.top + ih} />
      </svg>
      <div class="bar-status" style={{ paddingLeft: `${M.left}px`, paddingRight: `${M.right}px` }} aria-hidden="true">
        {days.map((d) => (
          <span key={d.date}>
            {!d.tracked ? <span class="muted">–</span> : d.hit ? <Icon.check size={16} class="icon-good" /> : <Icon.alert size={16} class="icon-warn" />}
          </span>
        ))}
      </div>
      {hd && (
        <div class="chart-tooltip" style={{ left: `${tipLeft}px` }} aria-hidden="true">
          <div class="t-date">
            {fmtDateMedium(hd.date)} · {hd.dayType === 'training' ? 'Trainingstag' : 'Ruhetag'}
          </div>
          <div class="t-row">
            <span class="key" style={{ background: 'var(--c-accent)', height: '10px', width: '8px' }} />
            Gegessen <strong>{hd.tracked ? `${fmtInt(hd.intake.kcal)} kcal` : 'nicht erfasst'}</strong>
          </div>
          <div class="t-row">
            <span class="key dash" />
            Ziel <strong>{fmtInt(hd.target.kcal)} kcal</strong>
          </div>
          {hd.tracked && (
            <div class="t-row">
              Protein{' '}
              <strong>
                {fmtInt(hd.intake.protein)} / {fmtInt(hd.target.protein)} g
              </strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
