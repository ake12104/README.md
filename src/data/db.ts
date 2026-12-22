// Speicher-Adapter: IndexedDB (Standard) → localStorage (Fallback) → Memory (Tests / letzter Ausweg).
// Der Store hält alle Daten im Speicher; der Adapter persistiert nur Änderungen (CLAUDE.md §2).
import type { AppData, CollectionName, DocName, SyncMeta } from '../types';
import { EMPTY_DATA } from '../core/sync';

export type StorageKind = 'indexeddb' | 'localstorage' | 'memory';

export const COLLECTIONS: CollectionName[] = ['foods', 'entries', 'weighIns', 'days'];
export const DOCS: DocName[] = ['profile', 'goals', 'plan', 'autopilot', 'settings'];

/** Eine Menge von Änderungen, die gemeinsam gespeichert wird. Doc-Wert null = Dokument entfernen. */
export interface WriteBatch {
  records?: Partial<Record<CollectionName, SyncMeta[]>>;
  docs?: Partial<Record<DocName, unknown>>;
}

export interface StorageAdapter {
  readonly kind: StorageKind;
  loadAll(): Promise<AppData>;
  write(batch: WriteBatch): Promise<void>;
  replaceAll(data: AppData): Promise<void>;
}

const emptyData = (): AppData => ({ ...EMPTY_DATA, foods: [], entries: [], weighIns: [], days: [] });

/** Proxy-/Preact-Objekte in reine Daten verwandeln (structuredClone mag keine Funktionen). */
const plain = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));

// ---------------------------------------------------------------- IndexedDB

const DB_NAME = 'makropilot';
const DB_VERSION = 1;
const DOC_STORE = 'docs';

const request = <T>(r: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

const done = (tx: IDBTransaction): Promise<void> =>
  new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Speichern abgebrochen.'));
  });

export function openIndexedDb(factory: IDBFactory = indexedDB, name = DB_NAME): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = factory.open(name, DB_VERSION);
    r.onupgradeneeded = () => {
      const db = r.result;
      for (const c of COLLECTIONS) if (!db.objectStoreNames.contains(c)) db.createObjectStore(c, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(DOC_STORE)) db.createObjectStore(DOC_STORE);
    };
    r.onsuccess = () => {
      const db = r.result;
      // Ein neuerer Tab will upgraden → Verbindung freigeben statt ihn zu blockieren.
      db.onversionchange = () => db.close();
      resolve(db);
    };
    r.onerror = () => reject(r.error ?? new Error('IndexedDB nicht verfügbar.'));
  });
}

export class IndexedDbAdapter implements StorageAdapter {
  readonly kind = 'indexeddb' as const;
  constructor(private readonly db: IDBDatabase) {}

  async loadAll(): Promise<AppData> {
    const tx = this.db.transaction([...COLLECTIONS, DOC_STORE], 'readonly');
    const data = emptyData();
    const lists = await Promise.all(COLLECTIONS.map((c) => request(tx.objectStore(c).getAll())));
    COLLECTIONS.forEach((c, i) => {
      (data[c] as unknown[]) = lists[i] ?? [];
    });
    const docs = await Promise.all(DOCS.map((d) => request(tx.objectStore(DOC_STORE).get(d))));
    DOCS.forEach((d, i) => {
      (data[d] as unknown) = docs[i] ?? null;
    });
    await done(tx);
    return data;
  }

  async write(batch: WriteBatch): Promise<void> {
    const recordStores = COLLECTIONS.filter((c) => batch.records?.[c]?.length);
    const hasDocs = batch.docs && Object.keys(batch.docs).length > 0;
    const stores = [...recordStores, ...(hasDocs ? [DOC_STORE] : [])];
    if (!stores.length) return;
    const tx = this.db.transaction(stores, 'readwrite');
    for (const c of recordStores) {
      const os = tx.objectStore(c);
      for (const r of batch.records![c]!) os.put(plain(r));
    }
    if (hasDocs) {
      const os = tx.objectStore(DOC_STORE);
      for (const [name, value] of Object.entries(batch.docs!)) {
        if (value == null) os.delete(name);
        else os.put(plain(value), name);
      }
    }
    await done(tx);
  }

  async replaceAll(data: AppData): Promise<void> {
    const tx = this.db.transaction([...COLLECTIONS, DOC_STORE], 'readwrite');
    for (const c of COLLECTIONS) {
      const os = tx.objectStore(c);
      os.clear();
      for (const r of data[c]) os.put(plain(r));
    }
    const docStore = tx.objectStore(DOC_STORE);
    docStore.clear();
    for (const d of DOCS) if (data[d] != null) docStore.put(plain(data[d]), d);
    await done(tx);
  }
}

// ---------------------------------------------------------------- localStorage

const LS_PREFIX = 'makropilot.v1.';

export function localStorageAvailable(): boolean {
  try {
    const k = `${LS_PREFIX}probe`;
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

export class LocalStorageAdapter implements StorageAdapter {
  readonly kind = 'localstorage' as const;
  private cache: AppData = emptyData();

  private read<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(LS_PREFIX + key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  private save(key: string, value: unknown): void {
    try {
      if (value == null) localStorage.removeItem(LS_PREFIX + key);
      else localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      throw new Error(`Speicher voll oder nicht verfügbar – bitte Daten exportieren. (${(e as Error).message})`);
    }
  }

  async loadAll(): Promise<AppData> {
    const data = emptyData();
    for (const c of COLLECTIONS) (data[c] as unknown[]) = this.read<unknown[]>(c, []);
    for (const d of DOCS) (data[d] as unknown) = this.read<unknown>(d, null);
    this.cache = data;
    return plain(data);
  }

  async write(batch: WriteBatch): Promise<void> {
    for (const c of COLLECTIONS) {
      const changed = batch.records?.[c];
      if (!changed?.length) continue;
      const list = this.cache[c] as SyncMeta[];
      const index = new Map(list.map((r, i) => [r.id, i]));
      for (const r of changed) {
        const i = index.get(r.id);
        if (i === undefined) {
          index.set(r.id, list.length);
          list.push(plain(r));
        } else list[i] = plain(r);
      }
      this.save(c, list);
    }
    for (const [name, value] of Object.entries(batch.docs ?? {})) {
      (this.cache[name as DocName] as unknown) = value ?? null;
      this.save(name, value ?? null);
    }
  }

  async replaceAll(data: AppData): Promise<void> {
    this.cache = plain(data);
    for (const c of COLLECTIONS) this.save(c, this.cache[c]);
    for (const d of DOCS) this.save(d, this.cache[d]);
  }
}

// ---------------------------------------------------------------- Memory

export class MemoryAdapter implements StorageAdapter {
  readonly kind = 'memory' as const;
  private data: AppData;
  constructor(initial?: AppData) {
    this.data = initial ? plain(initial) : emptyData();
  }
  async loadAll(): Promise<AppData> {
    return plain(this.data);
  }
  async write(batch: WriteBatch): Promise<void> {
    for (const c of COLLECTIONS) {
      const changed = batch.records?.[c];
      if (!changed?.length) continue;
      const map = new Map((this.data[c] as SyncMeta[]).map((r) => [r.id, r]));
      for (const r of changed) map.set(r.id, plain(r));
      (this.data[c] as SyncMeta[]) = [...map.values()];
    }
    for (const [name, value] of Object.entries(batch.docs ?? {})) (this.data[name as DocName] as unknown) = plain(value) ?? null;
  }
  async replaceAll(data: AppData): Promise<void> {
    this.data = plain(data);
  }
}

// ---------------------------------------------------------------- Auswahl

const withTimeout = <T>(p: Promise<T>, ms: number): Promise<T> =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Zeitüberschreitung beim Öffnen der Datenbank.')), ms);
    p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });

/** Bestmöglichen Speicher öffnen. Ohne IndexedDB (z. B. manche Privat-Modi) → localStorage → Memory. */
export async function openStorage(): Promise<StorageAdapter> {
  if (typeof indexedDB !== 'undefined') {
    try {
      return new IndexedDbAdapter(await withTimeout(openIndexedDb(), 5000));
    } catch (e) {
      console.warn('IndexedDB nicht nutzbar, weiche auf localStorage aus.', e);
    }
  }
  if (typeof localStorage !== 'undefined' && localStorageAvailable()) return new LocalStorageAdapter();
  return new MemoryAdapter();
}
