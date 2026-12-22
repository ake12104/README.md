// Normalisierung und Fuzzy-Matching für Lebensmittel- und Aktivitätsnamen (CLAUDE.md §5).
import type { CatalogFood, Food } from '../types';

const STOPWORDS = new Set([
  'von', 'vom', 'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines',
  'etwas', 'bisschen', 'paar', 'noch', 'ca', 'circa', 'etwa', 'ungefaehr', 'so', 'mal', 'nochmal', 'frisch',
  'frische', 'frischer', 'frisches', 'leckere', 'lecker', 'zum', 'zur', 'am', 'im', 'aus', 'fuer', 'meine', 'mein',
  // Handelsketten/Eigenmarken-Hinweise („Magerquark von Aldi“) sagen nichts über das Lebensmittel
  'aldi', 'lidl', 'rewe', 'edeka', 'penny', 'netto', 'kaufland', 'globus', 'real', 'dm', 'rossmann', 'spar', 'billa', 'hofer', 'migros', 'coop',
]);

/** Kleinschreibung, Umlaute → ae/oe/ue, ß → ss, Satzzeichen weg, Dezimalkomma → Punkt. */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[éèê]/g, 'e')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/[^a-z0-9.%\s]/g, ' ')
    .replace(/(?<!\d)\.|\.(?!\d)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Grobe deutsche Plural-/Endungs-Reduktion für Vergleiche. */
export function stem(token: string): string {
  if (/^\d/.test(token)) return token;
  if (token.length > 5 && token.endsWith('en')) return token.slice(0, -2);
  if (token.length > 4 && /[nes]$/.test(token)) return token.slice(0, -1);
  return token;
}

export function tokens(normalized: string): string[] {
  return normalized.split(' ').filter((t) => t && !STOPWORDS.has(t));
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = new Array(b.length + 1);
  let cur = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[b.length];
}

export function similarity(a: string, b: string): number {
  const max = Math.max(a.length, b.length);
  if (max === 0) return 1;
  return 1 - levenshtein(a, b) / max;
}

/** Ähnlichkeit zwischen Suchbegriff und einem Namen/Alias (beide bereits normalisiert). */
export function termScore(query: string, term: string): number {
  if (!query || !term) return 0;
  if (query === term) return 1;
  const q = tokens(query).map(stem);
  const t = tokens(term).map(stem);
  if (!q.length || !t.length) return 0;
  const qj = q.join(' ');
  const tj = t.join(' ');
  if (qj === tj) return 0.98;
  let best = similarity(qj, tj) * 0.95;
  const tSet = new Set(t);
  const qSet = new Set(q);
  if (q.every((x) => tSet.has(x))) best = Math.max(best, Math.max(0.8, 0.92 - 0.02 * (t.length - q.length)));
  else if (t.every((x) => qSet.has(x))) best = Math.max(best, Math.max(0.66, 0.8 - 0.04 * (q.length - t.length)));
  // Zusammengesetzte Wörter: „putenbrustaufschnitt“ ↔ „putenbrust aufschnitt“
  if (qj.replace(/ /g, '') === tj.replace(/ /g, '')) best = Math.max(best, 0.96);
  return best;
}

export interface MatchTerm {
  text: string;
  /** Gewicht 1 für Name/Aliase, < 1 für abgeleitete Kurzformen. */
  weight: number;
}

export interface MatchCandidate {
  source: 'mine' | 'catalog';
  id: string;
  name: string;
  /** Normalisierte Suchbegriffe (Name + Aliase). */
  terms: MatchTerm[];
  useCount: number;
}

export interface MatchResult {
  source: 'mine' | 'catalog';
  id: string;
  name: string;
  score: number;
}

export const MATCH_THRESHOLD = 0.8;
export const MATCH_UNCERTAIN = 0.65;

export function foodTerms(name: string, aliases: string[], brand?: string): MatchTerm[] {
  const map = new Map<string, number>();
  const add = (text: string, weight: number) => {
    if (text && (map.get(text) ?? 0) < weight) map.set(text, weight);
  };
  add(normalizeText(name), 1);
  for (const a of aliases) add(normalizeText(a), 1);
  if (brand) add(normalizeText(`${brand} ${name}`), 1);
  // Name ohne Klammerzusatz („Reis (roh)“ → „reis“) – leicht abgewertet, damit Aliase Vorrang haben
  add(normalizeText(name.replace(/\(.*?\)/g, '')), 0.97);
  return [...map].map(([text, weight]) => ({ text, weight }));
}

/** Kandidaten: eigene Lebensmittel + Katalog (ohne bereits übernommene Katalog-Einträge). */
export function buildFoodCandidates(foods: Food[], catalog: CatalogFood[]): MatchCandidate[] {
  const mine = foods.filter((f) => !f.deleted);
  const copied = new Set(mine.map((f) => f.catalogId).filter(Boolean));
  return [
    ...mine.map((f) => ({ source: 'mine' as const, id: f.id, name: f.name, terms: foodTerms(f.name, f.aliases, f.brand), useCount: f.useCount })),
    ...catalog.filter((f) => !copied.has(f.id)).map((f) => ({ source: 'catalog' as const, id: f.id, name: f.name, terms: foodTerms(f.name, f.aliases), useCount: 0 })),
  ];
}

/** Beste Treffer absteigend (Meine Lebensmittel bekommen +0,03 Bonus). */
export function matchCandidates(query: string, candidates: MatchCandidate[], limit = 4): MatchResult[] {
  const q = normalizeText(query);
  if (!q) return [];
  const scored: MatchResult[] = [];
  for (const c of candidates) {
    let best = 0;
    for (const term of c.terms) {
      const s = termScore(q, term.text) * term.weight;
      if (s > best) best = s;
      if (best >= 1) break;
    }
    if (best < 0.5) continue;
    const bonus = c.source === 'mine' ? 0.03 + Math.min(0.02, c.useCount * 0.002) : 0;
    scored.push({ source: c.source, id: c.id, name: c.name, score: Math.min(1.05, best + bonus) });
  }
  scored.sort((a, b) => b.score - a.score || a.name.length - b.name.length);
  return scored.slice(0, limit);
}
