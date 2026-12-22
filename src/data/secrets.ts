// Anthropic-API-Key: ausschließlich in localStorage, nie exportiert, nie geloggt (CLAUDE.md §2, Regel 8).
const KEY = 'makropilot.apiKey';

export function getApiKey(): string | null {
  try {
    return localStorage.getItem(KEY) || null;
  } catch {
    return null;
  }
}

/** Speichert (oder entfernt bei leerem Wert) den Key. Gibt false zurück, wenn localStorage fehlt. */
export function saveApiKey(key: string | null): boolean {
  try {
    const v = key?.trim();
    if (v) localStorage.setItem(KEY, v);
    else localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}

export function hasApiKey(): boolean {
  return !!getApiKey();
}

/** Für die Anzeige: „sk-ant-…a1b2“. */
export function maskApiKey(key: string): string {
  return key.length <= 12 ? '••••' : `${key.slice(0, 7)}…${key.slice(-4)}`;
}
