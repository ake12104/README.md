// Formular-Bausteine: Zahlen mit Komma oder Punkt, Segment-Schalter, Schalter, Feld-Rahmen.
import type { ComponentChildren } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import { parseDecimal, toInputString } from '../format';
import { Icon } from './Icons';

export function Field({ label, hint, error, children, class: cls }: { label: ComponentChildren; hint?: ComponentChildren; error?: string | null; children: ComponentChildren; class?: string }) {
  return (
    <label class={`field ${cls ?? ''}`}>
      <span class="field-label">{label}</span>
      {children}
      {error ? (
        <small class="field-error">
          <Icon.alert />
          {error}
        </small>
      ) : (
        hint && <small class="field-hint">{hint}</small>
      )}
    </label>
  );
}

export interface NumberInputProps {
  value: number | null | undefined;
  /** null = leer. Ungültige Eingaben (z. B. „1,2,3“) lösen keinen Aufruf aus. */
  onChange: (value: number | null) => void;
  digits?: number;
  suffix?: string;
  placeholder?: string;
  label?: string;
  min?: number;
  max?: number;
  autofocus?: boolean;
  id?: string;
  onEnter?: () => void;
  disabled?: boolean;
}

export function NumberInput({ value, onChange, digits = 1, suffix, placeholder, label, min, max, autofocus, id, onEnter, disabled }: NumberInputProps) {
  const [text, setText] = useState(toInputString(value ?? null, digits));
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setText(toInputString(value ?? null, digits));
  }, [value, digits]);

  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));

  return (
    <div class={`num-input ${suffix ? '' : 'no-suffix'}`}>
      <input
        id={id}
        class="input"
        type="text"
        inputMode="decimal"
        autocomplete="off"
        enterKeyHint="done"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        disabled={disabled}
        autofocus={autofocus}
        onFocus={(e) => {
          focused.current = true;
          const el = e.currentTarget;
          requestAnimationFrame(() => el.select());
        }}
        onBlur={() => {
          focused.current = false;
          const n = parseDecimal(text);
          if (n != null && clamp(n) !== n) onChange(clamp(n));
          setText(toInputString(n == null ? value ?? null : clamp(n), digits));
        }}
        onInput={(e) => {
          const t = e.currentTarget.value;
          setText(t);
          if (!t.trim()) onChange(null);
          else {
            const n = parseDecimal(t);
            if (n != null) onChange(n);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onEnter) {
            e.preventDefault();
            onEnter();
          }
        }}
      />
      {suffix && <span class="suffix">{suffix}</span>}
    </div>
  );
}

/** Zahlenfeld mit sichtbarer Beschriftung (und optionalem Hinweis). */
export function NumberField({ label, hint, error, ...props }: Omit<NumberInputProps, 'label'> & { label: ComponentChildren; hint?: ComponentChildren; error?: string | null }) {
  return (
    <Field label={label} hint={hint} error={error}>
      <NumberInput {...props} />
    </Field>
  );
}

export interface SegmentedProps<T extends string> {
  options: { value: T; label: ComponentChildren }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  /** Beschriftung sichtbar über dem Schalter anzeigen */
  showLabel?: boolean;
}

export function Segmented<T extends string>({ options, value, onChange, label, showLabel }: SegmentedProps<T>) {
  const id = useId();
  const group = (
    <div class="segmented" role="radiogroup" aria-label={showLabel ? undefined : label} aria-labelledby={showLabel ? id : undefined}>
      {options.map((o) => (
        <button type="button" key={o.value} role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
  if (!showLabel) return group;
  return (
    <div class="field">
      <span class="field-label" id={id}>
        {label}
      </span>
      {group}
    </div>
  );
}

export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: ComponentChildren; description?: ComponentChildren }) {
  return (
    <button type="button" role="switch" aria-checked={checked} class="switch-row" onClick={() => onChange(!checked)}>
      <span class="grow">
        <span>{label}</span>
        {description && <small>{description}</small>}
      </span>
      <span class="switch" aria-hidden="true" />
    </button>
  );
}
