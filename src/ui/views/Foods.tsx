// „Meine Lebensmittel“: suchen, filtern, korrigieren, Favoriten, Rezepte, Markensuche, Etikett, Katalog übernehmen.
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Food, FoodSource } from '../../types';
import { CATALOG } from '../../core/catalog';
import { searchFoods } from '../../core/foods';
import { adoptCatalogFood, getFood, toggleFavorite } from '../../data/store';
import { toast } from '../dialogs';
import { fmtInt } from '../format';
import { useData, useDebounced } from '../hooks';
import { FoodEditor } from '../components/FoodEditor';
import { FoodHitRow } from '../components/FoodPicker';
import { Icon } from '../components/Icons';
import { LabelScan } from '../components/LabelScan';
import { MacroLine } from '../components/MacroBars';
import { OffSearchSheet } from '../components/OffSearchSheet';
import { RecipeEditor } from '../components/RecipeEditor';

type Filter = 'all' | 'fav' | 'recipes';

const SOURCE_BADGE: Partial<Record<FoodSource, string>> = { ai: 'KI', label: 'Etikett', off: 'Web', import: 'Import' };

export function Foods({ params }: { params: URLSearchParams }) {
  const data = useData();
  const [q, setQ] = useState('');
  const query = useDebounced(q, 120);
  const [filter, setFilter] = useState<Filter>('all');
  const [edit, setEdit] = useState<{ id?: string; name?: string } | null>(null);
  const [recipe, setRecipe] = useState<{ id?: string } | null>(null);
  const [off, setOff] = useState(false);

  // #/essen?food=<id> (z. B. aus einem Eintrag „Werte korrigieren“) → direkt öffnen
  useEffect(() => {
    const id = params.get('food');
    if (!id) return;
    const f = getFood(id);
    if (f && !f.deleted) (f.recipe ? setRecipe({ id }) : setEdit({ id }));
    history.replaceState(null, '', '#/essen');
  }, [params]);

  const mine = useMemo(() => data.foods.filter((f) => !f.deleted), [data.foods]);
  const recipes = mine.filter((f) => f.recipe).length;
  const favorites = mine.filter((f) => f.favorite).length;

  const list = useMemo(() => {
    let l = mine;
    if (filter === 'fav') l = l.filter((f) => f.favorite);
    if (filter === 'recipes') l = l.filter((f) => !!f.recipe);
    if (query.trim()) {
      const byId = new Map(l.map((f) => [f.id, f]));
      return searchFoods(l, [], query, 200)
        .map((h) => byId.get(h.id))
        .filter((f): f is Food => !!f);
    }
    return [...l].sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.useCount - a.useCount || a.name.localeCompare(b.name, 'de'));
  }, [mine, filter, query]);

  const catalogHits = useMemo(() => (query.trim() && filter === 'all' ? searchFoods(mine, CATALOG, query, 30).filter((h) => h.source === 'catalog').slice(0, 8) : []), [mine, query, filter]);

  const open = (f: Food) => (f.recipe ? setRecipe({ id: f.id }) : setEdit({ id: f.id }));

  return (
    <main class="view">
      <header class="view-head">
        <h1>Meine Lebensmittel</h1>
        <span class="muted num">{fmtInt(mine.length)}</span>
      </header>

      <div class="action-grid">
        <button type="button" class="action" onClick={() => setEdit({ name: q.trim() })}>
          <Icon.plus />
          Neu
        </button>
        <button type="button" class="action" onClick={() => setRecipe({})}>
          <Icon.book />
          Rezept
        </button>
        <button type="button" class="action" onClick={() => setOff(true)}>
          <Icon.globe />
          Websuche
        </button>
        <LabelScan class="action" onSaved={() => setFilter('all')}>
          <Icon.camera />
          Etikett
        </LabelScan>
      </div>

      <input
        class="input"
        type="search"
        enterKeyHint="search"
        autocomplete="off"
        placeholder="Suchen …"
        aria-label="Meine Lebensmittel durchsuchen"
        value={q}
        onInput={(e) => setQ(e.currentTarget.value)}
      />
      <div class="chips" role="group" aria-label="Filter">
        <button type="button" class="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          Alle
        </button>
        <button type="button" class="chip" aria-pressed={filter === 'fav'} onClick={() => setFilter('fav')}>
          <Icon.star /> Favoriten <span class="kcal">{favorites}</span>
        </button>
        <button type="button" class="chip" aria-pressed={filter === 'recipes'} onClick={() => setFilter('recipes')}>
          <Icon.book /> Rezepte <span class="kcal">{recipes}</span>
        </button>
      </div>

      {list.length > 0 ? (
        <ul class="list card flush">
          {list.map((f) => (
            <li class="list-row" key={f.id}>
              <button type="button" class="list-item" onClick={() => open(f)}>
                <span class="grow">
                  <span class="title">
                    {f.name}
                    {f.brand && <span class="muted"> · {f.brand}</span>}
                  </span>
                  <span class="sub">
                    {fmtInt(f.per100.kcal)} kcal / 100 {f.baseUnit} · <MacroLine n={f.per100} unit={false} />
                  </span>
                </span>
                {f.recipe ? (
                  <span class="badge">
                    <Icon.book />
                    Rezept
                  </span>
                ) : (
                  SOURCE_BADGE[f.source] && <span class="badge">{SOURCE_BADGE[f.source]}</span>
                )}
              </button>
              <button
                type="button"
                class="icon-btn"
                aria-pressed={f.favorite}
                aria-label={`${f.name}: Favorit`}
                title={f.favorite ? 'Favorit (Schnell-Chip auf „Heute“)' : 'Als Favorit markieren'}
                onClick={() => toggleFavorite(f.id)}
              >
                {f.favorite ? <Icon.starFilled /> : <Icon.star />}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div class="card empty">
          {mine.length === 0 ? (
            <p>
              Noch leer. Alles, was du auf „Heute“ einträgst, landet automatisch hier – beim nächsten Mal sofort da, immer mit denselben Werten.
            </p>
          ) : (
            <p>Keine Treffer in deinen Lebensmitteln.</p>
          )}
        </div>
      )}

      {catalogHits.length > 0 && (
        <>
          <h2 class="section-title">Aus dem Grundkatalog</h2>
          <ul class="list card flush">
            {catalogHits.map((h) => (
              <FoodHitRow
                key={h.id}
                hit={h}
                onPick={() => {
                  const f = adoptCatalogFood(h.id);
                  if (f) {
                    toast(`„${f.name}“ übernommen`);
                    setEdit({ id: f.id });
                  }
                }}
                end={
                  <span class="end">
                    <span class="badge">
                      <Icon.plus />
                      Übernehmen
                    </span>
                  </span>
                }
              />
            ))}
          </ul>
        </>
      )}
      {query.trim() && (
        <button type="button" class="btn ghost" onClick={() => setOff(true)}>
          <Icon.globe /> „{query.trim()}“ als Markenprodukt im Web suchen
        </button>
      )}

      <p class="field-hint">Werte antippen zum Korrigieren. Bei Änderungen fragt die App, ob bestehende Einträge neu berechnet werden sollen.</p>

      <FoodEditor open={!!edit} onClose={() => setEdit(null)} foodId={edit?.id} initial={edit?.name ? { name: edit.name } : undefined} />
      <RecipeEditor open={!!recipe} onClose={() => setRecipe(null)} foodId={recipe?.id} />
      <OffSearchSheet open={off} onClose={() => setOff(false)} initialQuery={query.trim()} />
    </main>
  );
}
