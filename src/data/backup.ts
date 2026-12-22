// Datei-Export (Download oder Teilen-Menü) und -Import mit Validierung (CLAUDE.md §7).
import { exportFileName } from '../core/sync';
import type { ValidationResult } from '../core/import-schema';
import { exportData, flush } from './store';

async function buildBlob(): Promise<{ blob: Blob; name: string }> {
  await flush();
  const file = exportData();
  const json = JSON.stringify(file, null, 2);
  return { blob: new Blob([json], { type: 'application/json' }), name: exportFileName(Date.now()) };
}

/** Teilen von Dateien ist nur in sicheren Kontexten (https/localhost) und nicht in allen Browsern möglich. */
export function canShareFiles(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
  try {
    return navigator.canShare({ files: [new File(['{}'], 'test.json', { type: 'application/json' })] });
  } catch {
    return false;
  }
}

export async function downloadExport(): Promise<string> {
  const { blob, name } = await buildBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return name;
}

/** Über das Teilen-Menü senden (z. B. an den PC, in die Cloud). Fällt bei Fehlern auf Download zurück. */
export async function shareExport(): Promise<'shared' | 'cancelled' | 'downloaded'> {
  const { blob, name } = await buildBlob();
  const file = new File([blob], name, { type: 'application/json' });
  if (canShareFiles()) {
    try {
      await navigator.share({ files: [file], title: 'MakroPilot-Backup' });
      return 'shared';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancelled';
    }
  }
  await downloadExport();
  return 'downloaded';
}

/** Datei lesen und prüfen. Zod wird erst hier nachgeladen (kleineres Start-Bundle). */
export async function readExportFile(file: File): Promise<ValidationResult> {
  if (file.size > 50 * 1024 * 1024) return { ok: false, error: 'Die Datei ist zu groß (max. 50 MB).' };
  const text = await file.text();
  const { parseExportText } = await import('../core/import-schema');
  return parseExportText(text);
}
