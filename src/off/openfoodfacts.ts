// Markensuche und Barcode-Abfrage über Open Food Facts (öffentliche API, kein Key). Nur online.
import type { FoodDraft } from '../core/foods';

const BASE = 'https://world.openfoodfacts.org';
const FIELDS = 'code,product_name,product_name_de,brands,nutriments,serving_quantity,serving_size,quantity';

export class OffError extends Error {}

export interface OffProduct {
  code: string;
  name: string;
  brand?: string;
  quantity?: string;
  /** Alle vier Kernwerte vorhanden? */
  complete: boolean;
  draft: FoodDraft;
}

const num = (v: unknown): number | undefined => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number.parseFloat(v.replace(',', '.')) : Number.NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

interface RawProduct {
  code?: string;
  product_name?: string;
  product_name_de?: string;
  brands?: string;
  quantity?: string;
  serving_quantity?: number | string;
  serving_size?: string;
  nutriments?: Record<string, unknown>;
}

export function toOffProduct(p: RawProduct): OffProduct | null {
  const name = (p.product_name_de || p.product_name || '').trim();
  if (!name) return null;
  const n = p.nutriments ?? {};
  let kcal = num(n['energy-kcal_100g']);
  if (kcal == null) {
    const kj = num(n['energy-kj_100g']) ?? num(n['energy_100g']);
    if (kj != null) kcal = kj / 4.184;
  }
  const protein = num(n['proteins_100g']);
  const carbs = num(n['carbohydrates_100g']);
  const fat = num(n['fat_100g']);
  const brand = p.brands?.split(',')[0]?.trim() || undefined;
  const isLiquid = /(^|\d|\s)(ml|cl|l|liter)\b/i.test(p.quantity ?? '');
  const servingGrams = num(p.serving_quantity);
  return {
    code: p.code ?? '',
    name,
    brand,
    quantity: p.quantity?.trim() || undefined,
    complete: kcal != null && protein != null && carbs != null && fat != null,
    draft: {
      name,
      brand,
      baseUnit: isLiquid ? 'ml' : 'g',
      per100: { kcal: kcal ?? 0, protein: protein ?? 0, carbs: carbs ?? 0, fat: fat ?? 0, fiber: num(n['fiber_100g']), sugar: num(n['sugars_100g']), salt: num(n['salt_100g']) },
      servings: servingGrams ? [{ label: 'Portion', grams: servingGrams }] : [],
      defaultServing: servingGrams ? 'Portion' : undefined,
      source: 'off',
      barcode: p.code || undefined,
    },
  };
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new OffError('Du bist offline – die Markensuche braucht Internet.');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15_000);
  signal?.addEventListener('abort', () => ctrl.abort(), { once: true });
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (res.status === 429) throw new OffError('Zu viele Suchanfragen – bitte einen Moment warten.');
    if (res.status === 404) return null;
    if (!res.ok) throw new OffError(`Open Food Facts antwortet nicht (${res.status}).`);
    return await res.json();
  } catch (e) {
    if (e instanceof OffError) throw e;
    if ((e as Error).name === 'AbortError') throw new OffError(signal?.aborted ? 'Abgebrochen.' : 'Zeitüberschreitung bei Open Food Facts.');
    throw new OffError('Open Food Facts ist nicht erreichbar.');
  } finally {
    clearTimeout(timer);
  }
}

export async function searchProducts(query: string, signal?: AbortSignal): Promise<OffProduct[]> {
  const q = query.trim();
  if (!q) return [];
  const url = `${BASE}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=24&lc=de&fields=${FIELDS}`;
  const data = (await getJson(url, signal)) as { products?: RawProduct[] } | null;
  const out: OffProduct[] = [];
  for (const p of data?.products ?? []) {
    const prod = toOffProduct(p);
    if (prod) out.push(prod);
  }
  // Vollständige Datensätze zuerst
  return out.sort((a, b) => Number(b.complete) - Number(a.complete));
}

export async function lookupBarcode(code: string, signal?: AbortSignal): Promise<OffProduct | null> {
  const clean = code.replace(/\D/g, '');
  if (clean.length < 6) throw new OffError('Bitte einen gültigen Barcode (EAN) eingeben.');
  const data = (await getJson(`${BASE}/api/v2/product/${clean}.json?fields=${FIELDS}`, signal)) as { status?: number; product?: RawProduct } | null;
  if (!data || data.status !== 1 || !data.product) return null;
  return toOffProduct({ ...data.product, code: data.product.code ?? clean });
}
