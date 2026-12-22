// Einträge per Ziehen zwischen Mahlzeiten verschieben (Pointer Events: Maus, Stift und Touch).
// Ablageziele tragen data-drop="<Wert>"; ein Tipp ohne Bewegung zählt als Klick (z. B. Menü „Verschieben nach …“).

const MOVE_THRESHOLD = 6;
const EDGE = 90;

let lastDragEnd = 0;

/** true, wenn gerade ein Ziehen endete – der folgende Klick auf den Griff soll dann nichts tun. */
export const dragJustEnded = (): boolean => Date.now() - lastDragEnd < 400;

export interface DragOptions {
  /** Element, das als „Geist“ mitwandert (wird geklont, Original wird abgeblendet). */
  source: HTMLElement;
  /** Ablageziel des Ursprungs – dort abgelegt passiert nichts. */
  origin: string;
  onDrop: (target: string) => void;
}

export function startDrag(ev: PointerEvent, { source, origin, onDrop }: DragOptions): void {
  if (ev.button !== 0) return;
  const handle = ev.currentTarget as HTMLElement;
  const startX = ev.clientX;
  const startY = ev.clientY;
  let ghost: HTMLElement | null = null;
  let over: HTMLElement | null = null;
  let x = startX;
  let y = startY;
  let raf = 0;
  try {
    handle.setPointerCapture(ev.pointerId);
  } catch {
    /* ältere Browser: ohne Capture weiter */
  }

  const begin = () => {
    const rect = source.getBoundingClientRect();
    ghost = source.cloneNode(true) as HTMLElement;
    ghost.removeAttribute('id');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.add('drag-ghost');
    Object.assign(ghost.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px` });
    document.body.appendChild(ghost);
    source.classList.add('drag-source');
    document.body.classList.add('dragging');
    tick();
  };

  const targetAt = (cx: number, cy: number): HTMLElement | null => {
    const el = document.elementFromPoint(cx, cy);
    return (el?.closest('[data-drop]') as HTMLElement | null) ?? null;
  };

  // Rand-Scrollen, solange gezogen wird
  const tick = () => {
    if (!ghost) return;
    if (y < EDGE) window.scrollBy(0, -Math.ceil((EDGE - y) / 6));
    else if (y > window.innerHeight - EDGE) window.scrollBy(0, Math.ceil((y - (window.innerHeight - EDGE)) / 6));
    setOver(targetAt(x, y));
    raf = requestAnimationFrame(tick);
  };

  const setOver = (el: HTMLElement | null) => {
    if (el === over) return;
    over?.classList.remove('drop-over');
    over = el && el.dataset.drop !== origin ? el : null;
    over?.classList.add('drop-over');
  };

  const move = (e: PointerEvent) => {
    if (e.pointerId !== ev.pointerId) return;
    x = e.clientX;
    y = e.clientY;
    if (!ghost && Math.hypot(x - startX, y - startY) < MOVE_THRESHOLD) return;
    e.preventDefault();
    if (!ghost) begin();
    if (ghost) ghost.style.transform = `translate(${x - startX}px, ${y - startY}px) rotate(-1deg)`;
  };

  const finish = (drop: boolean) => {
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('pointerup', up);
    handle.removeEventListener('pointercancel', cancel);
    window.removeEventListener('keydown', key, true);
    cancelAnimationFrame(raf);
    if (!ghost) return;
    const target = over?.dataset.drop;
    over?.classList.remove('drop-over');
    ghost.remove();
    ghost = null;
    source.classList.remove('drag-source');
    document.body.classList.remove('dragging');
    lastDragEnd = Date.now();
    if (drop && target && target !== origin) onDrop(target);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId === ev.pointerId) finish(true);
  };
  const cancel = () => finish(false);
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && ghost) {
      e.preventDefault();
      e.stopPropagation();
      finish(false);
    }
  };

  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', up);
  handle.addEventListener('pointercancel', cancel);
  window.addEventListener('keydown', key, true);
}
