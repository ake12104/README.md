// Globale Hinweise (Toasts mit „Rückgängig“) und Bestätigungsdialoge.
import { useEffect, useReducer, useRef } from 'preact/hooks';

// ---------------------------------------------------------------- Toasts

interface ToastItem {
  id: number;
  text: string;
  tone: 'info' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

let toasts: ToastItem[] = [];
const toastListeners = new Set<() => void>();
let seq = 0;
const emitToasts = () => toastListeners.forEach((l) => l());

export interface ToastOptions {
  tone?: 'info' | 'error';
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

export function toast(text: string, opts: ToastOptions = {}): number {
  const item: ToastItem = { id: ++seq, text, tone: opts.tone ?? 'info', actionLabel: opts.actionLabel, onAction: opts.onAction };
  toasts = [...toasts.slice(-2), item];
  emitToasts();
  window.setTimeout(() => dismissToast(item.id), opts.duration ?? (opts.onAction ? 7000 : opts.tone === 'error' ? 6000 : 3500));
  return item.id;
}

/** Hinweis mit „Rückgängig“-Knopf. */
export function toastUndo(text: string, undo: () => void): number {
  return toast(text, { actionLabel: 'Rückgängig', onAction: undo });
}

export function dismissToast(id: number): void {
  const before = toasts.length;
  toasts = toasts.filter((t) => t.id !== id);
  if (toasts.length !== before) emitToasts();
}

type PopoverEl = HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void };

export function ToastHost() {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const ref = useRef<PopoverEl>(null);
  useEffect(() => {
    const l = () => rerender(0);
    toastListeners.add(l);
    l(); // Hinweise, die vor dem Abo kamen, sofort zeigen
    return () => void toastListeners.delete(l);
  }, []);
  useEffect(() => {
    // Als Popover in die oberste Ebene holen, damit Hinweise auch über offenen Dialogen liegen.
    const el = ref.current;
    if (!el?.showPopover) return;
    try {
      el.hidePopover?.();
    } catch {
      /* war nicht offen */
    }
    if (toasts.length) {
      try {
        el.showPopover();
      } catch {
        /* ältere Browser */
      }
    }
  });
  return (
    <div ref={ref} class="toasts" {...{ popover: 'manual' }} role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} class={`toast ${t.tone === 'error' ? 'error' : ''}`}>
          <span class="grow">{t.text}</span>
          {t.actionLabel && (
            <button
              type="button"
              onClick={() => {
                t.onAction?.();
                dismissToast(t.id);
              }}
            >
              {t.actionLabel}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- Auswahl- / Bestätigungsdialog

export interface ChoiceOption<T> {
  label: string;
  value: T;
  tone?: 'primary' | 'danger' | 'default';
}

interface PendingChoice {
  title: string;
  message?: string;
  options: ChoiceOption<unknown>[];
  resolve: (v: unknown) => void;
}

let pending: PendingChoice | null = null;
const choiceListeners = new Set<() => void>();

/** Mehrere Optionen; Abbrechen liefert null. */
export function choose<T>(title: string, message: string | undefined, options: ChoiceOption<T>[]): Promise<T | null> {
  pending?.resolve(null);
  return new Promise((resolve) => {
    pending = { title, message, options: options as ChoiceOption<unknown>[], resolve: resolve as (v: unknown) => void };
    choiceListeners.forEach((l) => l());
  });
}

export async function confirmDialog(opts: { title: string; message?: string; confirmLabel?: string; danger?: boolean }): Promise<boolean> {
  const r = await choose(opts.title, opts.message, [{ label: opts.confirmLabel ?? 'OK', value: true, tone: opts.danger ? 'danger' : 'primary' }]);
  return r === true;
}

export function DialogHost() {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const l = () => rerender(0);
    choiceListeners.add(l);
    l(); // Rückfragen, die vor dem Abo kamen, sofort zeigen
    return () => void choiceListeners.delete(l);
  }, []);
  const current = pending;
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (current && !d.open) {
      try {
        d.showModal();
      } catch {
        d.setAttribute('open', '');
      }
    } else if (!current && d.open) d.close();
  });
  const finish = (v: unknown) => {
    const p = pending;
    pending = null;
    rerender(0);
    p?.resolve(v);
  };
  return (
    <dialog
      ref={ref}
      class="alert"
      aria-labelledby="alert-title"
      onCancel={(e) => {
        e.preventDefault();
        finish(null);
      }}
    >
      {current && (
        <>
          <h2 id="alert-title">{current.title}</h2>
          {current.message && <p>{current.message}</p>}
          <div class="actions">
            {current.options.map((o, i) => (
              <button
                key={i}
                type="button"
                class={`btn block ${o.tone === 'primary' ? 'primary' : ''} ${o.tone === 'danger' ? 'danger' : ''}`}
                onClick={() => finish(o.value)}
              >
                {o.label}
              </button>
            ))}
            <button type="button" class="btn ghost block" onClick={() => finish(null)}>
              Abbrechen
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
