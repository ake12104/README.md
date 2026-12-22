// KI-Module erst bei Bedarf laden (eigenes Bundle) und Fehler einheitlich als Hinweis zeigen.
import { getState } from '../data/store';
import { toast } from './dialogs';

export type AiModule = typeof import('../ai/features');

export const loadAi = (): Promise<AiModule> => import('../ai/features');

export const aiModel = (): string | undefined => getState().data.settings?.aiModel || undefined;

/**
 * Führt eine KI-Funktion aus. Bei Fehlern erscheint ein verständlicher Hinweis und es kommt null zurück;
 * abgebrochene Anfragen (Sheet geschlossen) bleiben still.
 */
export async function withAi<T>(fn: (ai: AiModule) => Promise<T>, signal?: AbortSignal): Promise<T | null> {
  try {
    const ai = await loadAi();
    const res = await fn(ai);
    return signal?.aborted ? null : res;
  } catch (e) {
    if (signal?.aborted || (e instanceof Error && 'code' in e && e.code === 'aborted')) return null;
    const msg = e instanceof Error ? e.message : 'Die KI-Anfrage ist fehlgeschlagen.';
    toast(/dynamically imported module|Failed to fetch dynamically/i.test(msg) ? 'KI-Modul konnte nicht geladen werden (offline?).' : msg, { tone: 'error' });
    return null;
  }
}
