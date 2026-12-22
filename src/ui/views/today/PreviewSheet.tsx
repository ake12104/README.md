// Vorschau der Universal-Eingabe: lokal erkennen, bei Bedarf mit KI ergänzen, prüfen und eintragen (CLAUDE.md §5).
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ActivityEntry, ActivityRole, ISODate, MealSlot } from '../../../types';
import type { Intensity } from '../../../types';
import { ACTIVITIES, activityName, getActivity, INTENSITIES, INTENSITY_LABELS, metFor, netActivityKcal } from '../../../core/activities';
import { CATALOG } from '../../../core/catalog';
import { lastPortions } from '../../../core/foods';
import { parseFreeText } from '../../../core/parser';
import {
  previewFromAi, previewFromParse, previewIsConfident, previewNutrients, previewRoles, setActivityDuration, setActivityIntensity, setFoodRef, toLogItems,
  unresolvedCount, type FoodInfo, type PreviewActivity, type PreviewContext, type PreviewFood, type PreviewItem, type PreviewSteps,
} from '../../../core/preview';
import { calcWeight, dayRecordOn, dayTypeFor, defaultPlan, sessionsFor, stepBaseFor } from '../../../core/targets';
import { getDayRecord, logActivities, logFoods, setEntriesDeleted, setSteps } from '../../../data/store';
import { aiModel, withAi } from '../../ai';
import { toast, toastUndo } from '../../dialogs';
import { fmtInt, fmtNum } from '../../format';
import { navigate, useData, useOnline, useStore } from '../../hooks';
import { AmountEditor } from '../../components/AmountEditor';
import { NumberInput } from '../../components/Fields';
import { FoodEditor } from '../../components/FoodEditor';
import { FoodPicker } from '../../components/FoodPicker';
import { Icon } from '../../components/Icons';
import { MacroLine } from '../../components/MacroBars';
import { MealSelect } from '../../components/MealSelect';
import { Sheet } from '../../components/Sheet';
import { ROLE_OPTIONS } from './ActivitySheet';

export interface PreviewSheetProps {
  open: boolean;
  onClose: () => void;
  text: string;
  date: ISODate;
  defaultMeal: MealSlot;
  /** Nach dem Eintragen (z. B. Eingabefeld leeren) */
  onLogged: () => void;
}

export function PreviewSheet(props: PreviewSheetProps) {
  return (
    <Sheet open={props.open} onClose={props.onClose} title="Erkannt" wide>
      <PreviewBody {...props} />
    </Sheet>
  );
}

const ORIGIN: Record<FoodInfo['origin'], string> = { mine: 'Meine', catalog: 'Katalog', new: 'Neu', ai: 'KI-Schätzung' };

/** Schritte erkennt nur der lokale Parser – beim Übernehmen des KI-Ergebnisses bleiben sie erhalten. */
const withSteps = (aiItems: PreviewItem[], current: PreviewItem[]): PreviewItem[] => [...aiItems, ...current.filter((i) => i.kind === 'steps')];

function PreviewBody({ text, date, defaultMeal, onLogged }: PreviewSheetProps) {
  const data = useData();
  const hasKey = useStore((s) => s.hasApiKey);
  const online = useOnline();
  const plan = data.plan ?? defaultPlan(0);
  const weightKg = data.profile ? calcWeight({ profile: data.profile, weighIns: data.weighIns }, date) : 75;
  const dayType = dayTypeFor(date, plan, data.days);
  const sessions = sessionsFor(date, dayType, plan);
  const pctx: PreviewContext = useMemo(() => ({ foods: data.foods.filter((f) => !f.deleted), catalog: CATALOG, weightKg }), [data.foods, weightKg]);

  // Lokal erkennen – einmal beim Öffnen
  const initial = useMemo(() => {
    const res = parseFreeText(text, { foods: pctx.foods, catalog: CATALOG, weightKg, sessions, lastPortions: lastPortions(data.entries) });
    return { items: previewFromParse(res, pctx), meal: res.mealHint };
  }, []);

  const [items, setItems] = useState<PreviewItem[]>(initial.items);
  const [meal, setMeal] = useState<MealSlot>(initial.meal ?? defaultMeal);
  const [ai, setAi] = useState<'idle' | 'running' | 'done' | 'failed'>('idle');
  const [pendingAi, setPendingAi] = useState<PreviewItem[] | null>(null);
  const [picking, setPicking] = useState<PreviewFood | null>(null);
  const [editing, setEditing] = useState<PreviewFood | null>(null);
  const dirty = useRef(false);
  const abort = useRef<AbortController | null>(null);

  const update = (next: PreviewItem) => {
    dirty.current = true;
    setItems((list) => list.map((i) => (i.key === next.key ? next : i)));
  };

  const runAi = async () => {
    abort.current?.abort();
    const ac = new AbortController();
    abort.current = ac;
    setAi('running');
    const res = await withAi(
      (m) => m.parseFreeTextAi(text, { foods: pctx.foods, dayType, plannedSessions: sessions.map((s) => activityName(s.activityId)), model: aiModel(), signal: ac.signal }),
      ac.signal,
    );
    if (ac.signal.aborted) return;
    if (!res) return setAi('failed');
    const next = previewFromAi(res, pctx);
    setAi('done');
    if (!next.length) return void toast('Die KI hat darin weder Essen noch Sport erkannt.');
    if (dirty.current) setPendingAi(next);
    else setItems((cur) => withSteps(next, cur));
  };

  // KI automatisch, wenn lokal etwas unklar bleibt (nur mit eigenem Key und online)
  useEffect(() => {
    if (hasKey && online && (!initial.items.length || !previewIsConfident(initial.items))) void runAi();
    return () => abort.current?.abort();
  }, []);

  const activities = items.filter((i): i is PreviewActivity => i.kind === 'activity' && i.include);
  const existing = data.entries.filter((e): e is ActivityEntry => e.kind === 'activity' && e.date === date && !e.deleted);
  const roles = previewRoles(activities, existing, sessions, dayRecordOn(data.days, date)?.skipped ?? []);
  const foodKcal = items.reduce((s, i) => s + (i.kind === 'food' && i.include ? previewNutrients(i)?.kcal ?? 0 : 0), 0);
  const sportKcal = activities.reduce((s, a) => s + (roles.get(a.key) ? 0 : a.kcal), 0);
  const unresolved = unresolvedCount(items);
  const { foods: logF, activities: logA, steps: logSteps } = toLogItems(items);
  const count = logF.length + logA.length + (logSteps != null ? 1 : 0);
  const hasFoods = items.some((i) => i.kind === 'food' && i.include);

  const confirm = () => {
    if (!count || unresolved) return;
    const fe = logFoods(date, meal, logF);
    const ae = logActivities(date, logA);
    const stepsBefore = getDayRecord(date)?.steps ?? null;
    if (logSteps != null) setSteps(date, logSteps);
    const parts: string[] = [];
    if (fe.length) parts.push(`${fe.length} Lebensmittel`);
    if (ae.length) parts.push(`${ae.length} ${ae.length === 1 ? 'Aktivität' : 'Aktivitäten'}`);
    if (logSteps != null) parts.push(`${fmtInt(logSteps)} Schritte`);
    const ids = [...fe, ...ae].map((e) => e.id);
    toastUndo(`${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} und ${parts[parts.length - 1]}` : parts[0]} eingetragen`, () => {
      setEntriesDeleted(ids, true);
      if (logSteps != null) setSteps(date, stepsBefore);
    });
    onLogged();
  };

  return (
    <>
      <p class="raw muted">„{text}“</p>

      {ai === 'running' && (
        <div class="note" role="status">
          <span class="spinner" aria-hidden="true" />
          <p class="grow">KI erkennt und ergänzt die Werte …</p>
          <button type="button" class="btn small ghost" onClick={() => { abort.current?.abort(); setAi('idle'); }}>
            Abbrechen
          </button>
        </div>
      )}
      {pendingAi && (
        <div class="note">
          <Icon.bolt />
          <p class="grow">Das KI-Ergebnis ist da. Deine Änderungen ersetzen?</p>
          <button type="button" class="btn small" onClick={() => setPendingAi(null)}>
            Behalten
          </button>
          <button type="button" class="btn small primary" onClick={() => { setItems((cur) => withSteps(pendingAi, cur)); setPendingAi(null); dirty.current = false; }}>
            KI übernehmen
          </button>
        </div>
      )}
      {!items.length && ai !== 'running' && (
        <div class="empty">
          <p>Nichts erkannt. Versuch es z. B. mit „150 g Skyr, 1 Banane und 30 min Rad“.</p>
        </div>
      )}

      <div class="stack-sm">
        {items.map((it) =>
          it.kind === 'food' ? (
            <FoodItem key={it.key} item={it} onChange={update} onPick={() => setPicking(it)} onEdit={() => setEditing(it)} ctx={pctx} />
          ) : it.kind === 'steps' ? (
            <StepsItem key={it.key} item={it} onChange={update} base={data.profile ? stepBaseFor(data.profile) : 6500} previous={dayRecordOn(data.days, date)?.steps ?? null} />
          ) : (
            <ActivityItem key={it.key} item={it} countsAsMain={roles.get(it.key) ?? false} onChange={update} weightKg={weightKg} />
          ),
        )}
      </div>

      {ai !== 'running' && (
        <AiHint hasKey={hasKey} online={online} unresolved={unresolved} uncertain={!previewIsConfident(items)} tried={ai !== 'idle'} onRun={runAi} />
      )}

      {hasFoods && <MealSelect value={meal} onChange={setMeal} />}

      <div class="sheet-foot sticky">
        <div class="grow">
          <strong>{fmtInt(foodKcal)} kcal</strong>
          {sportKcal > 0 && <span class="muted"> · Sport +{fmtInt(sportKcal)}</span>}
        </div>
        <button type="button" class="btn primary" onClick={confirm} disabled={!count || unresolved > 0}>
          <Icon.check /> {unresolved ? `${unresolved} unbekannt` : 'Eintragen'}
        </button>
      </div>

      <Sheet open={!!picking} onClose={() => setPicking(null)} title="Lebensmittel wählen">
        {picking && (
          <FoodPicker
            autofocus
            initialQuery={picking.query}
            onPick={(h) => {
              update(setFoodRef(picking, h.source === 'mine' ? { mine: h.id } : { catalog: h.id }, pctx));
              setPicking(null);
            }}
            onCreate={(name) => {
              const p = picking;
              setPicking(null);
              setEditing({ ...p, query: name || p.query, ref: null, info: null });
            }}
          />
        )}
      </Sheet>
      <FoodEditor
        open={!!editing}
        onClose={() => setEditing(null)}
        draftOnly
        title="Werte eingeben"
        source={editing?.info?.origin === 'ai' ? 'ai' : 'manual'}
        initial={editing ? draftFromItem(editing) : undefined}
        note="Wird beim Eintragen unter „Meine Lebensmittel“ gespeichert – beim nächsten Mal sofort da."
        onDraft={(d) => {
          if (editing) update(setFoodRef(editing, { draft: d }, pctx));
          setEditing(null);
        }}
      />
    </>
  );
}

function draftFromItem(it: PreviewFood) {
  if (!it.info || it.info.origin === 'mine') return { name: capitalize(it.query) };
  const { name, brand, baseUnit, per100, servings, defaultServing } = it.info;
  const plain = brand && name.endsWith(` (${brand})`) ? name.slice(0, -(brand.length + 3)) : name;
  return { name: plain, brand, baseUnit, per100, servings, defaultServing };
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function FoodItem({ item, onChange, onPick, onEdit, ctx }: { item: PreviewFood; onChange: (i: PreviewFood) => void; onPick: () => void; onEdit: () => void; ctx: PreviewContext }) {
  const n = previewNutrients(item);
  const toggle = () => onChange({ ...item, include: !item.include });
  return (
    <div class={`preview-item${item.include ? '' : ' excluded'}`}>
      <div class="head">
        <label class="check-wrap">
          <input type="checkbox" checked={item.include} onChange={toggle} aria-label={`${item.info?.name ?? item.query} übernehmen`} />
        </label>
        <div class="grow">
          <strong>{item.info?.name ?? capitalize(item.query)}</strong>
          {n ? (
            <span class="facts">
              <span>{fmtInt(n.kcal)} kcal</span>
              <MacroLine n={n} />
            </span>
          ) : (
            <span class="status">
              <Icon.alert class="icon-warn" /> Nicht gefunden – suchen oder Werte eingeben
            </span>
          )}
        </div>
        {item.info && <span class={`badge${item.info.origin === 'ai' ? ' strong' : ''}`}>{ORIGIN[item.info.origin]}</span>}
      </div>
      {item.include && (
        <>
          {item.info && (
            <AmountEditor
              food={item.info}
              value={{ amount: item.amount, unit: item.unit, grams: item.grams }}
              onChange={(v) => onChange({ ...item, ...v, estimated: item.estimated && v.unit === item.unit })}
            />
          )}
          {item.info && item.estimated && (
            <p class="field-hint">
              <Icon.info size={14} /> Menge geschätzt (≈ {fmtNum(item.grams, 0)} {item.info.baseUnit}) – bitte kurz prüfen.
            </p>
          )}
          {item.fromLast && (
            <p class="field-hint">
              <Icon.repeat size={14} /> Menge wie zuletzt – ohne Mengenangabe übernommen.
            </p>
          )}
          {item.alternatives.length > 0 && item.confidence !== 'high' && (
            <div class="chips wrap" aria-label="Meintest du">
              <span class="muted" style={{ fontSize: '0.85rem', alignSelf: 'center' }}>
                Meintest du:
              </span>
              {item.alternatives.map((a) => (
                <button type="button" class="chip" key={`${a.source}:${a.id}`} onClick={() => onChange(setFoodRef(item, a.source === 'mine' ? { mine: a.id } : { catalog: a.id }, ctx))}>
                  {a.name}
                </button>
              ))}
            </div>
          )}
          <div class="chips wrap">
            <button type="button" class="chip" onClick={onPick}>
              <Icon.search /> {item.ref ? 'Anderes wählen' : 'Suchen'}
            </button>
            {item.info?.origin !== 'mine' && (
              <button type="button" class="chip" onClick={onEdit}>
                <Icon.edit /> {item.info ? 'Werte anpassen' : 'Werte eingeben'}
              </button>
            )}
          </div>
        </>
      )}
      {item.raw && (item.confidence !== 'high' || !item.ref) && <span class="raw">Eingabe: „{item.raw}“</span>}
    </div>
  );
}

function ActivityItem({ item, countsAsMain, onChange, weightKg }: { item: PreviewActivity; countsAsMain: boolean; onChange: (i: PreviewActivity) => void; weightKg: number }) {
  const setActivity = (id: string) => {
    const def = getActivity(id);
    if (!def) return;
    const met = metFor(def.id, item.intensity);
    onChange({ ...item, activityId: def.id, name: def.name, met, known: true, kcal: Math.round(netActivityKcal(met, weightKg, item.durationMin)), kcalManual: false });
  };
  return (
    <div class={`preview-item${item.include ? '' : ' excluded'}`}>
      <div class="head">
        <label class="check-wrap">
          <input type="checkbox" checked={item.include} onChange={() => onChange({ ...item, include: !item.include })} aria-label={`${item.name} übernehmen`} />
        </label>
        <div class="grow">
          <strong>{item.name}</strong>
          <span class="facts">
            {fmtInt(item.kcal)} kcal netto{item.kcalManual ? ' (Uhr-Wert aus dem Plan)' : ''} · {countsAsMain ? 'ersetzt die geplante Einheit, zählt nicht doppelt' : 'Extra-Sport, kommt obendrauf'}
          </span>
        </div>
        <span class="badge">{countsAsMain ? <Icon.dumbbell /> : <Icon.flame />}Sport</span>
      </div>
      {item.include && (
        <>
          <div class="amount">
            <NumberInput label="Dauer" value={item.durationMin} digits={0} min={1} max={600} suffix="min" onChange={(n) => n && onChange(setActivityDuration(item, n, weightKg))} />
            <select class="select" aria-label="Aktivität" value={item.known ? item.activityId : ''} onChange={(e) => setActivity(e.currentTarget.value)}>
              {!item.known && <option value="">{item.name} (unbekannt)</option>}
              {ACTIVITIES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          {item.known && (
            <select class="select" aria-label="Intensität" value={item.intensity} onChange={(e) => onChange(setActivityIntensity(item, e.currentTarget.value as Intensity, weightKg))}>
              {INTENSITIES.map((i) => (
                <option key={i} value={i}>
                  Intensität: {INTENSITY_LABELS[i]}
                </option>
              ))}
            </select>
          )}
          <select class="select" aria-label="Zählt als" value={item.role} onChange={(e) => onChange({ ...item, role: e.currentTarget.value as ActivityRole })}>
            {ROLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                Zählt als: {o.label}
              </option>
            ))}
          </select>
          {item.estimated && (
            <p class="field-hint">
              <Icon.info size={14} /> Dauer geschätzt – bitte prüfen.
            </p>
          )}
        </>
      )}
      {item.raw && !item.known && <span class="raw">Eingabe: „{item.raw}“</span>}
    </div>
  );
}

function StepsItem({ item, onChange, base, previous }: { item: PreviewSteps; onChange: (i: PreviewSteps) => void; base: number; previous: number | null }) {
  const over = item.steps - base;
  return (
    <div class={`preview-item${item.include ? '' : ' excluded'}`}>
      <div class="head">
        <label class="check-wrap">
          <input type="checkbox" checked={item.include} onChange={() => onChange({ ...item, include: !item.include })} aria-label="Schritte übernehmen" />
        </label>
        <div class="grow">
          <strong>{fmtInt(item.steps)} Schritte</strong>
          <span class="facts">
            {over > 0 ? `${fmtInt(over)} über deiner Basis (${fmtInt(base)}) → Extra-kcal` : `unter deiner Basis (${fmtInt(base)}) – keine Extra-kcal`}
            {previous != null && previous !== item.steps ? ` · ersetzt ${fmtInt(previous)}` : ''}
          </span>
        </div>
        <span class="badge">
          <Icon.steps />
          Schritte
        </span>
      </div>
      {item.include && (
        <div class="amount">
          <NumberInput label="Schritte" value={item.steps} digits={0} min={1} max={199999} suffix="Schritte" onChange={(n) => n && onChange({ ...item, steps: Math.round(n) })} />
        </div>
      )}
    </div>
  );
}

function AiHint({ hasKey, online, unresolved, uncertain, tried, onRun }: { hasKey: boolean; online: boolean; unresolved: number; uncertain: boolean; tried: boolean; onRun: () => void }) {
  if (!hasKey) {
    if (!unresolved) return null;
    return (
      <div class="note">
        <Icon.key />
        <p class="grow">
          Mit eigenem Anthropic-API-Key ergänzt die KI unbekannte Lebensmittel automatisch.{' '}
          <button type="button" class="btn small ghost" onClick={() => navigate('profil', { s: 'ki' })}>
            Einrichten
          </button>
        </p>
      </div>
    );
  }
  if (!online) {
    return (
      <div class="note">
        <Icon.info />
        <p>Offline – nur lokale Erkennung. Die KI kann ergänzen, sobald du wieder online bist.</p>
      </div>
    );
  }
  if (!uncertain && tried) return null;
  return (
    <button type="button" class="btn ghost" onClick={onRun}>
      <Icon.bolt /> {tried ? 'Mit KI neu erkennen' : unresolved || uncertain ? 'Mit KI ergänzen' : 'Mit KI prüfen'}
    </button>
  );
}
