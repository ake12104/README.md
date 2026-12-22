// UI-Hooks: Store-Anbindung, „heute“, Uhrzeit, Routing, Online-Status.
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'preact/hooks';
import type { DayTargets, ISODate } from '../types';
import { todayISO } from '../core/dates';
import { computeDayTargets, type TargetContext } from '../core/targets';
import { getState, subscribe, type StoreState } from '../data/store';

/** Ausschnitt des Store-States; rendert nur neu, wenn sich der Ausschnitt ändert (Object.is). */
export function useStore<T>(select: (s: StoreState) => T): T {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const selectRef = useRef(select);
  selectRef.current = select;
  const value = select(getState());
  const valueRef = useRef(value);
  valueRef.current = value;
  useLayoutEffect(() => {
    const check = () => {
      const next = selectRef.current(getState());
      if (!Object.is(next, valueRef.current)) rerender(0);
    };
    const unsubscribe = subscribe(check);
    // Änderungen zwischen Rendern und Abo nicht verpassen (z. B. Store fertig geladen, bevor das Abo stand)
    check();
    return unsubscribe;
  }, []);
  return value;
}

export const useData = () => useStore((s) => s.data);

/** Aktuelles Datum; springt nach Mitternacht bzw. beim Zurückkehren in die App um. */
export function useToday(): ISODate {
  const [today, setToday] = useState(todayISO());
  useEffect(() => {
    const check = () => setToday(todayISO());
    const id = window.setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return today;
}

/** Minuten seit Mitternacht (minütlich aktualisiert) – für die Standard-Mahlzeit. */
export function useMinutes(): number {
  const get = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  };
  const [m, setM] = useState(get);
  useEffect(() => {
    const id = window.setInterval(() => setM(get()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return m;
}

/** Rechenkontext für Tagesziele (null bis das Onboarding erledigt ist). */
export function useTargetContext(): TargetContext | null {
  const data = useData();
  return useMemo(() => {
    const { profile, goals, plan, autopilot, weighIns, days, entries } = data;
    if (!profile || !goals || !plan) return null;
    return { profile, goals, plan, autopilot, weighIns, days, entries };
  }, [data]);
}

export function useDayTargets(date: ISODate): DayTargets | null {
  const ctx = useTargetContext();
  return useMemo(() => (ctx ? computeDayTargets(ctx, date) : null), [ctx, date]);
}

// ---------------------------------------------------------------- Hash-Routing

export type Route = 'heute' | 'essen' | 'training' | 'gewicht' | 'coach' | 'profil';
export const ROUTES: Route[] = ['heute', 'essen', 'training', 'gewicht', 'coach', 'profil'];

function parseHash(): { route: Route; params: URLSearchParams } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const route = (ROUTES as string[]).includes(path) ? (path as Route) : 'heute';
  return { route, params: new URLSearchParams(query) };
}

export function useRoute(): { route: Route; params: URLSearchParams } {
  const [r, setR] = useState(parseHash);
  useEffect(() => {
    const on = () => setR(parseHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}

export function navigate(route: Route, params?: Record<string, string>): void {
  const q = params ? `?${new URLSearchParams(params).toString()}` : '';
  window.location.hash = `#/${route}${q}`;
}

export function useOnline(): boolean {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(navigator.onLine);
    window.addEventListener('online', on);
    window.addEventListener('offline', on);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', on);
    };
  }, []);
  return online;
}

/** Wert verzögert übernehmen (z. B. Suche während der Eingabe). */
export function useDebounced<T>(value: T, ms = 200): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}
