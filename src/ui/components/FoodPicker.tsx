// Suchliste über „Meine Lebensmittel“ und den Grundkatalog.
import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { CATALOG } from '../../core/catalog';
import { searchFoods, type FoodSearchHit } from '../../core/foods';
import { useStore } from '../hooks';
import { fmtInt } from '../format';
import { Icon } from './Icons';
import { MacroLine } from './MacroBars';

export function FoodHitRow({ hit, onPick, end }: { hit: FoodSearchHit; onPick: (h: FoodSearchHit) => void; end?: ComponentChildren }) {
  return (
    <li>
      <button type="button" class="list-item" onClick={() => onPick(hit)}>
        <span class="grow">
          <span class="title">
            {hit.name}
            {hit.brand && <span class="muted"> · {hit.brand}</span>}
          </span>
          <span class="sub">
            {fmtInt(hit.per100.kcal)} kcal / 100 {hit.baseUnit} · <MacroLine n={hit.per100} unit={false} />
          </span>
        </span>
        {end ?? (
          <span class="end">
            {hit.source === 'catalog' ? <span class="badge">Katalog</span> : hit.isRecipe ? <span class="badge"><Icon.book />Rezept</span> : hit.favorite ? <Icon.starFilled size={18} title="Favorit" /> : null}
          </span>
        )}
      </button>
    </li>
  );
}

export function FoodPicker({ onPick, autofocus, initialQuery = '', limit = 40, placeholder = 'Lebensmittel suchen …', onCreate, actions }: {
  onPick: (h: FoodSearchHit) => void;
  /** Zusätzliche Eingabewege direkt unter dem Suchfeld (Websuche, Etikett …) */
  actions?: ComponentChildren;
  autofocus?: boolean;
  initialQuery?: string;
  limit?: number;
  placeholder?: string;
  /** „Neu anlegen“ mit dem Suchbegriff */
  onCreate?: (name: string) => void;
}) {
  const [q, setQ] = useState(initialQuery);
  const foods = useStore((s) => s.data.foods);
  const hits = useMemo(() => searchFoods(foods, CATALOG, q, limit), [foods, q, limit]);
  return (
    <div class="stack-sm">
      <div class="num-input">
        <input
          class="input"
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autocomplete="off"
          placeholder={placeholder}
          aria-label="Suche"
          value={q}
          autofocus={autofocus}
          onInput={(e) => setQ(e.currentTarget.value)}
        />
      </div>
      {actions && <div class="row wrap">{actions}</div>}
      {!q.trim() && <p class="field-hint">Favoriten und zuletzt genutzt – oder tippen zum Suchen (auch im Grundkatalog).</p>}
      <ul class="list card flush">
        {hits.map((h) => (
          <FoodHitRow key={`${h.source}:${h.id}`} hit={h} onPick={onPick} />
        ))}
        {!hits.length && <li class="empty">Nichts gefunden.</li>}
      </ul>
      {onCreate && (
        <button type="button" class="btn ghost" onClick={() => onCreate(q.trim())}>
          <Icon.plus /> {q.trim() ? `„${q.trim()}“ neu anlegen` : 'Neues Lebensmittel anlegen'}
        </button>
      )}
    </div>
  );
}
