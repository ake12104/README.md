// Bottom-Sheet auf Basis von <dialog> (Fokus-Falle, Escape, oberste Ebene). Inhalt existiert nur, solange es offen ist.
import type { ComponentChildren } from 'preact';
import { useEffect, useId, useRef } from 'preact/hooks';
import { Icon } from './Icons';

let openCount = 0;
function lockScroll(lock: boolean) {
  openCount = Math.max(0, openCount + (lock ? 1 : -1));
  document.documentElement.classList.toggle('modal-open', openCount > 0);
}

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: ComponentChildren;
  children: ComponentChildren;
  footer?: ComponentChildren;
  wide?: boolean;
  /** Schließen per Hintergrund-Tipp verhindern (z. B. bei laufender Eingabe). */
  persistent?: boolean;
  headerExtra?: ComponentChildren;
}

export function Sheet(props: SheetProps) {
  if (!props.open) return null;
  return <SheetInner {...props} />;
}

function SheetInner({ onClose, title, children, footer, wide, persistent, headerExtra }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const previous = document.activeElement as HTMLElement | null;
    try {
      d.showModal();
    } catch {
      d.setAttribute('open', '');
    }
    lockScroll(true);
    return () => {
      lockScroll(false);
      if (d.open) d.close();
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      class="sheet"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        closeRef.current();
      }}
      onClick={(e) => {
        if (!persistent && e.target === ref.current) closeRef.current();
      }}
    >
      <div class={`sheet-panel${wide ? ' wide' : ''}`}>
        <header class="sheet-head">
          <h2 id={titleId}>{title}</h2>
          {headerExtra}
          <button type="button" class="icon-btn" aria-label="Schließen" onClick={() => closeRef.current()}>
            <Icon.close />
          </button>
        </header>
        <div class="sheet-body">{children}</div>
        {footer && <footer class="sheet-foot">{footer}</footer>}
      </div>
    </dialog>
  );
}
