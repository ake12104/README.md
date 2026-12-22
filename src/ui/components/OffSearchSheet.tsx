// Markenprodukte über Open Food Facts suchen (Name oder Barcode) → Werte prüfen → in „Meine Lebensmittel“.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Food } from '../../types';
import { lookupBarcode, OffError, searchProducts, type OffProduct } from '../../off/openfoodfacts';
import { fmtInt } from '../format';
import { useOnline } from '../hooks';
import { FoodEditor } from './FoodEditor';
import { Icon } from './Icons';
import { MacroLine } from './MacroBars';
import { Sheet } from './Sheet';

interface BarcodeDetectorLike {
  detect(image: ImageBitmapSource): Promise<{ rawValue: string }[]>;
}
type BarcodeDetectorCtor = new (opts?: { formats?: string[] }) => BarcodeDetectorLike;
const BarcodeDetectorImpl = (globalThis as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;

export function OffSearchSheet({ open, onClose, onSaved, initialQuery = '' }: { open: boolean; onClose: () => void; onSaved?: (f: Food) => void; initialQuery?: string }) {
  return (
    <Sheet open={open} onClose={onClose} title="Markenprodukt suchen">
      <OffBody onClose={onClose} onSaved={onSaved} initialQuery={initialQuery} />
    </Sheet>
  );
}

function OffBody({ onClose, onSaved, initialQuery }: { onClose: () => void; onSaved?: (f: Food) => void; initialQuery: string }) {
  const online = useOnline();
  const [q, setQ] = useState(initialQuery);
  const [state, setState] = useState<{ status: 'idle' | 'loading' | 'done' | 'error'; results: OffProduct[]; error?: string }>({ status: 'idle', results: [] });
  const [chosen, setChosen] = useState<OffProduct | null>(null);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const run = async (query: string) => {
    const t = query.trim();
    if (!t) return;
    abort.current?.abort();
    const ac = new AbortController();
    abort.current = ac;
    setState({ status: 'loading', results: [] });
    try {
      const isCode = /^\d[\d\s]{5,}$/.test(t);
      const results = isCode ? [await lookupBarcode(t, ac.signal)].filter((p): p is OffProduct => !!p) : await searchProducts(t, ac.signal);
      if (!ac.signal.aborted) setState({ status: 'done', results });
    } catch (e) {
      if (ac.signal.aborted) return;
      setState({ status: 'error', results: [], error: e instanceof OffError ? e.message : 'Suche fehlgeschlagen. Bist du online?' });
    }
  };

  const scan = async (file: File) => {
    if (!BarcodeDetectorImpl) return;
    try {
      const detector = new BarcodeDetectorImpl({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
      const codes = await detector.detect(await createImageBitmap(file));
      const code = codes[0]?.rawValue;
      if (!code) return setState({ status: 'error', results: [], error: 'Kein Barcode erkannt. Bitte näher und scharf fotografieren.' });
      setQ(code);
      void run(code);
    } catch {
      setState({ status: 'error', results: [], error: 'Barcode konnte nicht gelesen werden.' });
    }
  };

  return (
    <>
      <form
        class="row"
        onSubmit={(e) => {
          e.preventDefault();
          void run(q);
        }}
      >
        <input
          class="input grow"
          type="search"
          enterKeyHint="search"
          autocomplete="off"
          autofocus
          placeholder="Produktname, Marke oder Barcode"
          aria-label="Produkt suchen"
          value={q}
          onInput={(e) => setQ(e.currentTarget.value)}
        />
        {BarcodeDetectorImpl && (
          <label class="icon-btn soft" aria-label="Barcode fotografieren" title="Barcode fotografieren">
            <Icon.barcode />
            <input
              type="file"
              accept="image/*"
              capture="environment"
              class="sr-only"
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                e.currentTarget.value = '';
                if (f) void scan(f);
              }}
            />
          </label>
        )}
        <button type="submit" class="icon-btn filled" aria-label="Suchen" disabled={!q.trim() || !online}>
          <Icon.search />
        </button>
      </form>
      {!online && (
        <div class="note">
          <Icon.info />
          <p>Die Websuche braucht eine Internetverbindung.</p>
        </div>
      )}
      <p class="field-hint">Quelle: Open Food Facts (offene Datenbank). Gesendet wird nur dein Suchbegriff. Werte vor dem Speichern prüfen.</p>

      {state.status === 'loading' && (
        <div class="note" role="status">
          <span class="spinner" aria-hidden="true" />
          <p>Suche läuft …</p>
        </div>
      )}
      {state.status === 'error' && (
        <div class="note" role="alert">
          <Icon.alert class="icon-warn" />
          <p>{state.error}</p>
        </div>
      )}
      {state.status === 'done' && !state.results.length && <p class="empty">Nichts gefunden. Tipp: Etikett fotografieren oder Werte selbst eingeben.</p>}
      {state.results.length > 0 && (
        <ul class="list card flush">
          {state.results.map((p) => (
            <li key={p.code}>
              <button type="button" class="list-item" onClick={() => setChosen(p)}>
                <span class="grow">
                  <span class="title">{p.name}</span>
                  <span class="sub">
                    {[p.brand, p.quantity].filter(Boolean).join(' · ') || 'ohne Marke'}
                  </span>
                  <span class="sub">
                    {fmtInt(p.draft.per100.kcal)} kcal / 100 {p.draft.baseUnit} · <MacroLine n={p.draft.per100} unit={false} />
                  </span>
                </span>
                {!p.complete && <span class="badge">unvollständig</span>}
              </button>
            </li>
          ))}
        </ul>
      )}

      <FoodEditor
        open={!!chosen}
        onClose={() => setChosen(null)}
        initial={chosen?.draft}
        source="off"
        title="Aus Open Food Facts"
        note={
          <div class="note">
            <Icon.info />
            <p>{chosen?.complete ? 'Bitte kurz mit der Verpackung vergleichen.' : 'Einige Werte fehlen in der Datenbank – bitte von der Verpackung ergänzen.'}</p>
          </div>
        }
        onSaved={(food) => {
          setChosen(null);
          onSaved?.(food);
          onClose();
        }}
      />
    </>
  );
}
