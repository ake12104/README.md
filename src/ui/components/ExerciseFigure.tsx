// Animierte Strichfigur einer Übung. Läuft nur, solange die Karte sichtbar ist (≈ 30 Bilder/s),
// bei „Bewegung reduzieren“ zunächst als Standbild. Antippen hält an bzw. spielt ab.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { FLOOR_Y, animOffset, figureShapes, poseAt, type FigureAnim, type Shape } from './figure';
import { Icon } from './Icons';

export const REDUCED_MOTION = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Ein gemeinsamer IntersectionObserver für alle Karten
const watchers = new Map<Element, (visible: boolean) => void>();
let observer: IntersectionObserver | null = null;

function watchVisibility(el: Element, cb: (visible: boolean) => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    cb(true);
    return () => undefined;
  }
  observer ??= new IntersectionObserver(
    (list) => {
      for (const en of list) watchers.get(en.target)?.(en.isIntersecting);
    },
    { rootMargin: '120px 0px' },
  );
  watchers.set(el, cb);
  observer.observe(el);
  return () => {
    watchers.delete(el);
    observer?.unobserve(el);
  };
}

function pointList(pts: number[]): string {
  const out: string[] = [];
  for (let i = 0; i < pts.length; i += 2) out.push(`${pts[i]},${pts[i + 1]}`);
  return out.join(' ');
}

function Shapes({ list }: { list: Shape[] }) {
  return (
    <>
      {list.map((s, i) =>
        s.t === 'line' ? (
          <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} class={s.c} stroke-width={s.w} />
        ) : s.t === 'circle' ? (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} class={s.c} />
        ) : s.t === 'rect' ? (
          <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} class={s.c} />
        ) : (
          <polygon key={i} points={pointList(s.pts)} class={s.c} />
        ),
      )}
    </>
  );
}

function Zoom({ z, children }: { z?: number; children: ComponentChildren }) {
  if (!z) return <>{children}</>;
  return <g transform={`translate(120 ${FLOOR_Y}) scale(${z}) translate(-120 -${FLOOR_Y})`}>{children}</g>;
}

export function ExerciseFigure({ id, name, anim, note }: { id: string; name: string; anim: FigureAnim; note?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(!REDUCED_MOTION);
  const [, setFrame] = useState(0);
  // pos = Animationszeit beim letzten Anhalten/Starten, since = Startzeitpunkt, moved = schon einmal gelaufen
  const clock = useRef({ pos: animOffset(id), since: performance.now(), moved: !REDUCED_MOTION });

  useEffect(() => (ref.current ? watchVisibility(ref.current, setVisible) : undefined), []);

  useEffect(() => {
    if (!playing || !visible) return;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      if (now - last >= 32) {
        last = now;
        setFrame(now);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, visible]);

  const c = clock.current;
  const toggle = () => {
    const now = performance.now();
    if (playing) c.pos += now - c.since;
    else c.since = now;
    c.moved = true;
    setPlaying(!playing);
  };

  let figure;
  if (c.moved) {
    const ms = playing ? c.pos + performance.now() - c.since : c.pos;
    figure = <Shapes list={figureShapes(anim, poseAt(anim, ms))} />;
  } else {
    // Standbild: Start- und Endhaltung übereinander
    figure = (
      <>
        <g opacity="0.28">
          <Shapes list={figureShapes(anim, anim.frames[0])} />
        </g>
        <Shapes list={figureShapes(anim, anim.frames[1] ?? anim.frames[0])} />
      </>
    );
  }

  return (
    <button type="button" ref={ref} class="exercise-fig" onClick={toggle} aria-label={`Animation ${name} ${playing ? 'anhalten' : 'abspielen'}`}>
      <svg viewBox="0 0 240 180" class="fig" aria-hidden="true" focusable="false">
        {!anim.noFloor && <line x1="0" y1={FLOOR_Y} x2="240" y2={FLOOR_Y} class="fl" />}
        <Zoom z={anim.zoom}>
          {anim.props && <Shapes list={anim.props} />}
          <g>{figure}</g>
        </Zoom>
      </svg>
      <span class="fig-play" aria-hidden="true">
        {playing ? <Icon.pause size={16} /> : <Icon.play size={16} />}
      </span>
      {note && <span class="fig-note">{note}</span>}
    </button>
  );
}
