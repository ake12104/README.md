# CLAUDE.md – MakroPilot (Ernährungs- & Fitness-Tracker)

Persönlicher Ernährungs- und Fitness-Tracker als **lokal-first Single-Page-App** (mobil zuerst, PWA,
Hell/Dunkel folgt dem System). Diese Datei ist die verbindliche Spezifikation: Architektur-Regeln,
Datenstrukturen und Rechenlogik. **Wer Code ändert, hält diese Datei aktuell** (Abschnitt „Pflege“).

Sprache: UI-Texte und Kommentare auf **Deutsch**, Bezeichner (Variablen, Typen, Dateien) auf **Englisch**.

---

## 1. Befehle

```bash
npm install        # einmalig
npm run dev        # Dev-Server (http://localhost:5173), mit --host fürs Handy im WLAN
npm test           # Vitest: alle Unit-Tests in tests/
npm run typecheck  # tsc --noEmit
npm run build      # Typecheck + Produktions-Build nach dist/
npm run preview    # dist/ lokal ausliefern (inkl. Service Worker)
```

Vor jedem Commit: `npm test && npm run build` müssen grün sein.

---

## 2. Stack & Architektur

| Bereich | Wahl | Begründung |
|---|---|---|
| Build | Vite, `base: './'` | statisch hostbar (GitHub Pages, beliebiger Webspace) |
| Sprache | TypeScript (strict) | `src/types.ts` ist die einzige Quelle der Datenstrukturen |
| UI | Preact + Hooks (JSX, `jsxImportSource: preact`) | klein (≈10 KB), React-ähnlich |
| Speicher | IndexedDB (Fallback: localStorage, Tests: Memory) | privat, offline, kein Server |
| KI | `@anthropic-ai/sdk` im Browser, eigener API-Key, lazy geladen | optional; App funktioniert ohne |
| Markensuche | Open Food Facts (öffentliche API, kein Key) | optional, online |
| Tests | Vitest (`tests/*.test.ts`), `fake-indexeddb` | Kernlogik vollständig testbar |

### Ordnerstruktur

```
src/
  types.ts            Alle Datenstrukturen (Single Source of Truth)
  main.tsx            Bootstrap: Store laden, App rendern, Service Worker registrieren
  app.tsx             App-Shell: Hash-Routing, Tab-Leiste, Onboarding-Weiche
  sw.js               Service-Worker-VORLAGE (Vite-Plugin in vite.config.ts füllt Version + Precache-Liste)
  core/               REINE Logik – kein DOM, kein Storage, kein fetch, kein Date.now() ohne Parameter
    dates.ts          Lokale Kalenderdaten (ISODate), Wochentage, Differenzen
    ids.ts            UUID (mit Fallback für unsichere Kontexte)
    constants.ts      Mahlzeiten-Labels, Standard-Mahlzeit nach Uhrzeit, KI-Modelle
    nutrition.ts      Nährwert-Mathe (skalieren, summieren, kcal aus Makros, Rezept-per100)
    activities.ts     MET-Tabelle, Intensität, Netto-kcal, Einträge ↔ geplante Einheiten (zählt nicht doppelt)
    targets.ts        BMR, TDEE, Phasen, Tagesziele (Trainings-/Ruhetag), Schritte, Wochenvorschau, Autopilot-Korrektur je Tag
    weight.ts         Trendgewicht, Regression (kg/Woche)
    autopilot.ts      Wöchentliche Kalorienanpassung inkl. Rückgängig
    catalog.ts        Grundkatalog (~90 Lebensmittel, Richtwerte pro 100 g/ml)
    matching.ts       Normalisierung + Fuzzy-Matching (Meine Lebensmittel > Katalog)
    foods.ts          Lebensmittel-Suche (Präfix + Fuzzy), Entwürfe (Katalog, Etikett, Rezept)
    parser.ts         Lokaler Freitext-Parser („100g Mozzarella, 2 Eier und 45 min Joggen“)
    preview.ts        Parser-/KI-Ergebnis → bearbeitbare Vorschau (Zuordnung, Konfidenz)
    coach.ts          „Was soll ich noch essen?“ – 3 Vorschläge per Gitter-Optimierung
    meal-templates.ts Mahlzeiten-Vorlagen für den Coach
    review.ts         Wochen-Auswertung (Durchschnitt, Trefferquote, Feedback)
    exercises.ts      Übungskatalog (7 Muskelgruppen, 23 Partien, 64 Übungen), Ausrüstung, Wochen-Abdeckung
    sync.ts           Export-Format, Validierung, Merge (Last-Write-Wins, Tombstones), Migration Schema 1 → 2
    import-schema.ts  Zod-Schema der Exportdatei (lazy geladen beim Import)
    demo.ts           Deterministische Beispieldaten (Onboarding → „Beispieldaten laden“)
  data/
    db.ts             StorageAdapter: IndexedDB / localStorage / Memory
    store.ts          App-State + Actions + Persistenz + subscribe()
    secrets.ts        API-Key in localStorage (nie im Export)
    backup.ts         Datei-Export (Download/Teilen) und -Import
  ai/                 Nur per dynamic import() laden (Bundle-Splitting)
    client.ts         Anthropic-Client, Modellwahl, Fehler → AiError
    schemas.ts        Zod-Schemas der KI-Antworten (= Vertrag, siehe §8)
    prompts.ts        System-Prompts (Deutsch)
    features.ts       parseFreeText, parseNutritionLabel, suggestMealsAi, prepareImage
  off/openfoodfacts.ts  Markensuche + Barcode-Abfrage
  ui/
    hooks.ts          useStore(), useToday(), useTargetContext(), navigate() …
    format.ts         Zahlen/Datum/Mengen im deutschen Format
    dialogs.tsx       Toasts (mit „Rückgängig“), confirmDialog(), choose()
    ai.ts             withAi(): lädt das KI-Modul lazy, Fehler → Toast
    components/       Ring, MacroBars, Sheet, Fields, Icons, FoodPicker, AmountEditor, FoodEditor,
                      RecipeEditor, LabelScan, OffSearchSheet, ProfileForms, PlanEditor, MealSelect,
                      WeightChart, WeekBars, charts.ts (Achsen/Ticks), drag.ts (Ziehen zwischen Mahlzeiten),
                      ExerciseFigure + figure.ts (Figuren-Geometrie) + figure-data.ts (Haltungen je Übung)
    views/            Today (+ today/: Vorschau-, Hinzufügen-, Eintrags-, Sport-, Ziel-Sheet),
                      Foods, Training (lazy geladen), Weight, Coach, Profile, Onboarding
  styles/app.css      Design-Tokens (CSS-Variablen), Hell/Dunkel, Layout
public/               manifest.webmanifest, favicon.svg, icons/
tests/                Vitest-Tests der Kernlogik und der Datenschicht
.claude/agents/       Subagenten: ernaehrungs-parser, makro-coach
daten/                (gitignored) private Exporte für die Subagenten – NIE committen
```

### Architektur-Regeln (verbindlich)

1. **Schichten:** `ui → data → core`. `core/` importiert nichts aus `ui/`, `data/`, `ai/`, `off/`.
   Jede Rechenregel lebt in `core/` und ist dort getestet; die UI zeigt nur an.
2. **Reine Funktionen in `core/`:** „heute“ und Zeitstempel werden als Parameter übergeben
   (`today: ISODate`, `now: number`), damit Tests deterministisch sind.
3. **Datum = lokales Kalenderdatum** `YYYY-MM-DD` (`ISODate`) via `core/dates.ts`.
   Nie `toISOString().slice(0, 10)` (UTC-Fehler nach Mitternacht).
4. **Einheiten:** Gewicht kg, Größe cm, Energie kcal, Makros g, Mengen in g bzw. ml (1 ml ≈ 1 g,
   wenn ein Lebensmittel auf g basiert). Nährwerte immer **pro 100 g/ml** gespeichert.
5. **Alle Datensätze** tragen `id`, `createdAt`, `updatedAt` (ms) und optional `deleted`
   (Tombstone). Löschen = `deleted: true` + neues `updatedAt`, niemals hartes Entfernen
   (sonst bricht der Geräte-Abgleich). Die UI filtert `deleted` heraus.
6. **Store ist die einzige Schreibstelle:** Views rufen Actions aus `data/store.ts` auf; Actions
   aktualisieren den In-Memory-State unveränderlich (neue Arrays/Objekte) und persistieren sofort.
   Lesen nur über `useStore(selector)`; das Abo prüft beim Einrichten sofort den aktuellen Stand
   (sonst geht z. B. „Store fertig geladen“ verloren, wenn es vor dem Abo passiert → App hängt beim Laden).
7. **Einträge speichern Nährwert-Snapshots.** Wird ein Lebensmittel korrigiert, fragt die UI,
   ob bestehende Einträge neu berechnet werden sollen (`store.updateFood(…, { recalcEntries })`).
8. **Privatsphäre:** Keine Telemetrie, keine externen Fonts/CDNs. Netzwerk nur für (a) KI-Aufrufe
   an `api.anthropic.com` mit dem Key des Nutzers, (b) Open-Food-Facts-Suche. Der API-Key liegt
   ausschließlich in `localStorage` (`makropilot.apiKey`), wird **nie exportiert** und nie geloggt.
   An die KI gehen nur die nötigen Daten (Eingabetext, Namen/IDs aus „Meine Lebensmittel“, Restmakros).
9. **Offline zuerst:** Lokaler Parser und lokaler Coach funktionieren ohne Netz. KI ist ein
   optionaler Verbesserungspfad, nie Voraussetzung.
10. **Unsichere Kontexte** (Handy über `http://192.168…`): `crypto.randomUUID`, Service Worker,
    `navigator.share` und Clipboard sind dort nicht verfügbar → immer mit Feature-Check/Fallback.
11. **XSS:** Nutzertexte nur als JSX-Text rendern, nie `dangerouslySetInnerHTML`.
12. **Design:** Farben/Abstände nur über CSS-Variablen aus `styles/app.css`; Hell/Dunkel über
    `prefers-color-scheme` (kein manueller Schalter nötig). Touch-Ziele ≥ 44 px, Safe-Area beachten.
13. **Zahlen-Eingaben** akzeptieren Komma und Punkt (`parseDecimal` in `ui/format.ts`),
    Anzeige im deutschen Format (`1.234 kcal`, `0,5 kg`).

---

## 3. Datenstrukturen (Kurzfassung von `src/types.ts`)

```ts
type ISODate = string;        // 'YYYY-MM-DD', lokale Zeit
interface SyncMeta { id: string; createdAt: number; updatedAt: number; deleted?: boolean }

interface Nutrients {          // Makro-Kern + optionale Details
  kcal: number; protein: number; carbs: number; fat: number;
  fiber?: number; sugar?: number; salt?: number;
}
```

### 3.1 Lebensmittel („Meine Lebensmittel“) – Store `foods`

```ts
type FoodSource = 'catalog' | 'manual' | 'ai' | 'label' | 'off' | 'recipe' | 'import';
interface Serving { label: string; grams: number }          // z. B. { label: 'Stück', grams: 60 }

interface Food extends SyncMeta {
  name: string; brand?: string;
  aliases: string[];            // Suchbegriffe/Plurale für den Parser („eier“, „hühnerei“)
  baseUnit: 'g' | 'ml';
  per100: Nutrients;            // pro 100 g bzw. 100 ml
  servings: Serving[];          // Portionsgrößen; grams in Basiseinheit
  defaultServing?: string;      // Label aus servings, genutzt bei „2 Eier“ (Zahl ohne Einheit)
  source: FoodSource;
  catalogId?: string;           // gesetzt, wenn aus dem Grundkatalog übernommen
  barcode?: string;
  favorite: boolean;            // erscheint als Schnell-Hinzufügen-Chip
  recipe?: {                    // nur bei Rezepten (source 'recipe')
    ingredients: { foodId: string; name: string; grams: number }[];
    totalGrams: number;         // Gesamtgewicht (Standard: Summe der Zutaten)
    portions: number;
  };
  useCount: number; lastUsedAt?: number;
}
```

Regeln: Jedes erkannte Lebensmittel (Katalog, KI, Etikett, Websuche) wird beim ersten Eintragen
als eigene Kopie in `foods` angelegt. Ab dann gewinnt immer diese Kopie (gleiche Werte, korrigierbar).
Der Grundkatalog (`core/catalog.ts`) ist schreibgeschützt und dient nur als Vorschlagsquelle.
Rezepte sind `Food`s mit `recipe`; `per100` wird aus den Zutaten berechnet, Portion = `totalGrams/portions`.

### 3.2 Mahlzeiten-Einträge (Tagebuch) – Store `entries`

```ts
type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snacks';   // Frühstück, Mittag, Abend, Snacks

interface FoodEntry extends SyncMeta {
  kind: 'food'; date: ISODate; meal: MealSlot;
  foodId: string; name: string;  // name = Snapshot für die Anzeige
  amount: number; unit: string;  // Eingabe, z. B. 2 + 'Stück' oder 100 + 'g'
  grams: number;                 // aufgelöst in Basiseinheit
  nutrients: Nutrients;          // Snapshot = per100 × grams / 100
}

type ActivityRole = 'auto' | 'main' | 'extra';
interface ActivityEntry extends SyncMeta {
  kind: 'activity'; date: ISODate;
  activityId: string;            // ID aus core/activities.ts oder 'custom'
  name: string; durationMin: number; met?: number;
  intensity?: Intensity;         // §3.3; Standard 'normal'
  kcal: number;                  // NETTO-kcal (über Grundumsatz hinaus), siehe §4.6
  kcalManual?: boolean;          // kcal laut Sportuhr statt Schätzung
  planSessionId?: string;        // per „Erledigt“ aus dieser geplanten Einheit entstanden
  role: ActivityRole;            // 'auto' wird zur Laufzeit aufgelöst (§4.6)
}
type LogEntry = FoodEntry | ActivityEntry;
```

Standard-Mahlzeit nach Uhrzeit: < 10:30 Frühstück, < 14:30 Mittag, < 17:30 Snacks, < 21:30 Abend, sonst Snacks.

### 3.3 Trainingsplan & Tagestyp – Doc `plan`, Store `days`

```ts
type Intensity = 'light' | 'normal' | 'hard';   // Locker × 0,8 · Normal × 1,0 · Hart × 1,2 auf den MET-Wert
interface PlannedSession {
  id: string; activityId: string; durationMin: number; intensity: Intensity;
  kcal: number | null;           // Netto-kcal laut Sportuhr; null = Schätzung (§4.6)
}
interface TrainingPlan {
  days: PlannedSession[][];      // Länge 7, Index 0 = Montag … 6 = Sonntag; leer = Ruhetag, mehrere Einheiten möglich
  updatedAt: number;
}
interface DayRecord extends SyncMeta {   // id = date
  date: ISODate;
  dayType?: 'training' | 'rest'; // manuell umgeschaltet
  skipped?: string[];            // IDs geplanter Einheiten, die an diesem Tag ausfallen („Fällt aus“)
  steps?: number;                // Schritte des Tages
  exercises?: string[];          // im Reiter „Training“ abgehakte Übungen (IDs aus core/exercises.ts)
}
```

Tagestyp(d) = `days[d].dayType` (manuell umgeschaltet) ?? (`plan.days[wochentag(d)]` nicht leer ? Training : Ruhe).
Einheiten(d): Ruhetag → keine; Trainingstag → `plan.days[wochentag(d)]`; ist der Wochentag leer (manuell zum
Trainingstag gemacht), gilt die Vorlage = Einheiten des ersten Trainingstags im Plan (sonst Krafttraining 60 min).
Abgehakte Übungen zählen nur für die Wochen-Abdeckung (§6), nicht für Kalorien.

### 3.4 Gewichtsverlauf – Store `weighIns`

```ts
interface WeighIn extends SyncMeta { date: ISODate; weightKg: number; note?: string }
```

Höchstens **eine Wiegung pro Tag** (neue Eingabe am selben Tag ersetzt die alte). Empfehlung: 2–3×/Woche
morgens nüchtern.

### 3.5 Profil, Ziele, Autopilot, Einstellungen – Docs (Singletons)

```ts
interface Profile {
  sex: 'male' | 'female'; birthDate: ISODate; heightCm: number;
  weightKg: number;              // Startgewicht, Fallback ohne Wiegungen
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  bodyFatPct: number | null; bmrFormula: 'mifflin' | 'katch';
  stepBase?: number | null;      // Schritte im Alltag (Basis, §4.5); leer = aus activityLevel
  updatedAt: number;
}
type PhaseId = 'diet' | 'recomp' | 'maintain' | 'lean_bulk' | 'bulk';
interface Goals {
  phase: PhaseId; phaseStartDate: ISODate;
  kcalOffsetPct: number;          // Kalorien-Plus/-Minus relativ zur Erhaltung
  targetRatePctPerWeek: number;   // Soll-Tempo in % Körpergewicht pro Woche (negativ = Abnahme)
  proteinPerKg: number; fatPerKg: number;
  trainingExtraCarbPct: number;   // Anteil der Mehr-kcal an Trainingstagen, der in KH geht (Rest Fett)
  extraActivityCreditPct: number; // Anteil der Extra-Sport- und Schritt-kcal, der gutgeschrieben wird
  updatedAt: number;
}
interface AutopilotAdjustment {
  id: string; date: ISODate; type: 'adjust' | 'hold' | 'reset';
  actualKgPerWeek: number | null; targetKgPerWeek: number | null;
  deltaKcal: number; adjustBefore: number; adjustAfter: number;
  dataPoints: number; message: string; undone: boolean;
}
interface AutopilotState {
  enabled: boolean; adjustKcal: number;   // kumulierte Korrektur, wirkt auf alle Tage
  lastCheckDate: ISODate | null; history: AutopilotAdjustment[]; updatedAt: number;
}
interface Settings {
  onboardingDone: boolean; aiModel: string;
  trainingEquipment?: 'gym' | 'home' | 'body';  // Filter im Reiter „Training“
  coachPrefs?: string;           // Vorlieben/No-Gos für KI-Mahlzeitenideen (max. 500 Zeichen)
  updatedAt: number;
}
```

---

## 4. Berechnungslogik

Alle Formeln in `core/targets.ts`, `core/activities.ts`, `core/weight.ts`, `core/autopilot.ts`.
Rundung erst am Ende: kcal auf 10, Makros auf 1 g.

### 4.1 Rechengewicht
`w` = Trendgewicht am betrachteten Tag (§4.7) aus den Wiegungen; ohne Wiegungen `profile.weightKg`.

### 4.2 Grundumsatz (BMR)
- **Mifflin-St Jeor** (Standard): `BMR = 10·w + 6,25·cm − 5·Alter + 5` (Mann) bzw. `− 161` (Frau)
- **Katch-McArdle** (wenn KFA bekannt und gewählt): `BMR = 370 + 21,6 · w · (1 − KFA/100)`
- Alter in vollen Jahren aus `birthDate` am betrachteten Tag.

### 4.3 Erhaltungsbedarf (TDEE)
Alltagsaktivität (PAL) **ohne** Training – das Training kommt separat über den Trainings-Bonus,
damit nichts doppelt zählt:

| activityLevel | PAL | Beschreibung |
|---|---|---|
| sedentary | 1,20 | überwiegend sitzend, < 5.000 Schritte |
| light | 1,35 | Büro + Wege zu Fuß, 5–8.000 Schritte |
| moderate | 1,50 | viel Stehen/Gehen, 8–12.000 Schritte |
| active | 1,65 | körperliche Arbeit, > 12.000 Schritte |
| very_active | 1,80 | schwere körperliche Arbeit |

- `Erhaltung_Ruhetag = BMR · PAL`
- `Trainings-Bonus(d) = Σ Einheiten(d)`: erledigt → kcal des Eintrags; fällt aus → 0;
  geplant → `kcal` laut Uhr ?? Netto-kcal(Sportart, Dauer, Intensität) (§4.6)
- `Erhaltung_Trainingstag = Erhaltung_Ruhetag + Trainings-Bonus(d)`
- Beispiel: 80 kg, Krafttraining 60 min Normal = (5 − 1) · 80 · 1 = 320 kcal; dazu Joggen 30 min Hart
  = (9,6 − 1) · 80 · 0,5 = 344 kcal → Trainings-Bonus 664 kcal.

### 4.4 Phasen (Standardwerte, alles anpassbar)

| Phase | kcalOffsetPct | Soll-Tempo %KG/Woche | Protein g/kg | Fett g/kg |
|---|---|---|---|---|
| Diät (`diet`) | −20 | −0,60 | 2,2 | 0,8 |
| Recomp (`recomp`) | −5 | −0,10 | 2,2 | 0,9 |
| Erhaltung (`maintain`) | 0 | 0,00 | 1,8 | 1,0 |
| Lean Bulk (`lean_bulk`) | +8 | +0,25 | 2,0 | 1,0 |
| Bulk/Masse (`bulk`) | +15 | +0,50 | 1,8 | 1,0 |

Phasenwechsel setzt die vier Werte auf die Standardwerte der Phase und `phaseStartDate = heute`.
Die Autopilot-Korrektur bleibt erhalten (sie bildet den echten Verbrauch ab) – Zurücksetzen ist manuell möglich.

### 4.5 Tagesziele (Trainings- vs. Ruhetag)
```
Basis(t)   = Erhaltung(t) · (1 + kcalOffsetPct/100) + Autopilot-Korrektur(Tag)   → §4.8 Punkt 10
Untergrenze = max(1500 Mann / 1200 Frau, 0,65 · Erhaltung_Ruhetag)   → Sicherheitsgrenze (max. 35 % Defizit), wird angezeigt
kcal(t)    = max(Untergrenze, Basis(t))                  t ∈ {Ruhetag, Trainingstag}
Protein    = proteinPerKg · w                            → an BEIDEN Tagestypen gleich
Fett_Ruhe  = fatPerKg · w
Mehr       = kcal(Training) − kcal(Ruhe)
Fett_Train = Fett_Ruhe + Mehr · (1 − trainingExtraCarbPct/100) / 9
KH(t)      = (kcal(t) − 4·Protein − 9·Fett(t)) / 4       → Trainingstage: vor allem mehr KH
```
Wird KH < 0, wird KH = 0 gesetzt und Fett auf den Rest reduziert (Warnhinweis `warnings`).

**Extra-Sport und Schritte** des Tages (nach der Zuordnung, §4.6) werden obendrauf gutgeschrieben:
`Schritt-kcal = max(0, Schritte − Basis) · 0,0004 · w`, Basis = `profile.stepBase` ?? nach Alltagsaktivität
(sedentary 4.000, light 6.500, moderate 10.000, active 13.000, very_active 15.000) – die Basis steckt schon im PAL.
`Extra = (Σ kcal(extra) + Schritt-kcal) · extraActivityCreditPct/100`; Tagesziel `kcal += Extra`,
`KH += Extra · trainingExtraCarbPct/100 / 4`, `Fett += Extra · (1 − trainingExtraCarbPct/100) / 9`, Protein unverändert.

Beispiel Schritte: 10.500 bei Basis 6.500 und 80 kg → 4.000 · 0,0004 · 80 = 128 kcal (davon KH +32 g bei 100 % KH-Anteil).

Rest-Kalorien (Ring) = Tagesziel inkl. Extra − Σ kcal der Food-Einträge.

### 4.6 Aktivitäten & „Haupttraining zählt nicht doppelt“
- Netto-kcal = `max(0, MET − 1) · w · Stunden` (Grundumsatz-Anteil abgezogen). MET-Tabelle in
  `core/activities.ts` (Krafttraining 5,0; Push/Pull/Oberkörper 4,8; Beine 5,5; Arme 4,2; Joggen 8,0; Laufen 9,0;
  Radfahren 7,0; Schwimmen 7,0; Gehen 3,5 …). Intensität: MET · 0,8 (Locker) / 1,0 / 1,2 (Hart), auf 0,1 gerundet.
- kcal laut Sportuhr (`kcalManual`, bei Einheiten `kcal`) ersetzen die Schätzung.
- Distanzangaben werden über Richtgeschwindigkeiten in Dauer umgerechnet (Joggen 10, Laufen 12, Gehen 5,
  Nordic Walking 6, Wandern 4,5, Radfahren 18, Rennrad 27, Schwimmen 2,5, Rudern 12, Inlineskaten 15 km/h).
- Zuordnung pro Tag (`resolveDayActivities`): (1) Einträge mit `planSessionId` gehören fest zu ihrer Einheit.
  (2) Übrige Einträge in Erfassungsreihenfolge: `extra` → Extra; `auto` → erste freie Einheit derselben Art
  (gleiche `activityId` oder beide Kategorie `strength`), nicht ausgefallene zuerst; `main` → wie `auto`, sonst
  irgendeine freie Einheit. Ohne passende Einheit → Extra.
  (3) Status je Einheit: **erledigt** (kcal des Eintrags ersetzen die Planung), **fällt aus** (`DayRecord.skipped`,
  0 kcal, Tag bleibt Trainingstag), **geplant** (Plan-kcal). Die Planung ist schon im Ziel; ein Eintrag ersetzt sie
  nur – so zählt das Haupttraining nie doppelt. Ein ausgefallener Termin, der doch eingetragen wird, gilt als erledigt.
- Krafttraining an einem Ruhetag zählt als Extra; die UI bietet „Heute zum Trainingstag machen“ an.

### 4.7 Trendgewicht & Tempo
- Trend: zeitgewichtete exponentielle Glättung, `α = 1 − e^(−Δt/τ)`, τ = 7 Tage, Start = erste Wiegung.
- Tempo: lineare Regression (kleinste Quadrate) der Wiegungen im Fenster → kg/Tag × 7 = kg/Woche.

### 4.8 Gewichts-Autopilot (`core/autopilot.ts`)
1. **Fällig**, wenn aktiviert und `lastCheckDate` null ist oder ≥ 7 Tage zurückliegt (Prüfung beim App-Start,
   nach einem Import und beim Einschalten).
2. **Fenster:** Wiegungen von `max(heute − 20 Tage, phaseStartDate + 7 Tage)` bis heute
   (erste Phasenwoche wird wegen Wasser/Glykogen ignoriert).
3. **Datenlage:** mind. 4 Wiegungen über mind. 10 Tage, sonst Status `insufficient` (nichts wird geändert,
   `lastCheckDate` bleibt → nächster App-Start prüft erneut).
4. `ist = Regression(kg/Woche)`, `soll = targetRatePctPerWeek/100 · w`, `Toleranz = 0,15 % · w` pro Woche.
5. `|ist − soll| ≤ Toleranz` → Eintrag `hold` („im Zielkorridor“).
6. Sonst `delta = −(ist − soll) · 7700/7 · 0,5` (Dämpfung 50 %), gerundet auf 10, begrenzt auf **±200 kcal**
   pro Woche, kumuliert begrenzt auf **±1000 kcal**. Das Ruhetag-Ziel darf die Untergrenze (§4.5) nicht
   unterschreiten (delta wird ggf. gekürzt; bei 0 → `hold` mit Hinweis „Sicherheitsgrenze“).
7. Ergebnis wird als `AutopilotAdjustment` protokolliert, `adjustKcal += delta`, `lastCheckDate = heute`.
8. **Rückgängig:** letzte nicht rückgängig gemachte `adjust`-Anpassung → `adjustKcal −= delta`,
   `undone = true`. `lastCheckDate` bleibt (keine sofortige Neuberechnung).
9. **Zurücksetzen:** `adjustKcal = 0`, Eintrag `reset`.
10. **Korrektur je Tag** (`adjustKcalOn` in `core/targets.ts`): Eine Prüfung wirkt ab ihrem Datum. Vergangene
   Tage werden mit der Korrektur gerechnet, die damals galt (`adjustBefore` der ersten späteren Prüfung;
   rückgängig gemachte Anpassungen zählen als nie angewendet), heute/Zukunft mit `adjustKcal`. So bewertet die
   Wochen-Auswertung jeden Tag gegen sein damaliges Ziel.

Beispiel: Diät, 80 kg, Soll −0,48 kg/Woche, Ist −0,20 → Abweichung +0,28 → delta = −0,28·1100·0,5 ≈ −150 kcal.

---

## 5. Freitext-Parser (lokal, `core/parser.ts` + `core/matching.ts`)

- Normalisieren: Kleinschreibung, `½ ¼ ¾` und `1/2` → Dezimal, Dezimalkomma `1,5` → `1.5`.
- Trennen an `,` `;` `+` `&` Zeilenumbruch und den Wörtern `und`, `sowie`, `mit`, `dazu`, `plus`.
- Segment = **Schritte**, wenn eine Zahl mit „Schritte“ vorkommt („9500 Schritte“, „9.500“, „9,5k Schritte“,
  „Schritte 12000“) → setzt die Schritte des Tages (ersetzt den bisherigen Wert, mit Rückgängig).
- Segment = **Aktivität**, wenn Dauer (`min`, `minuten`, `h`, `std`, `stunde(n)`) oder Distanz (`km`)
  vorkommt und der Rest einer Aktivität aus der MET-Tabelle entspricht (Zahlwörter wie „eine Stunde“ erlaubt).
  „Training“ ohne Zusatz = erste geplante Einheit des Tages (mit deren Dauer, Intensität und Uhr-kcal), sonst Krafttraining.
  Intensitätswörter: locker/leicht/gemütlich/ruhig/entspannt → Locker; hart/intensiv/schnell/zügig/schwer → Hart.
- Sonst **Lebensmittel**: `Menge [Einheit] Name` oder `Name Menge [Einheit]`; ohne Menge → **wie zuletzt**
  (jüngster Eintrag dieses Lebensmittels, nur bei sicherem Treffer in „Meine Lebensmittel“; Gramm mit der aktuellen
  Portionsgröße neu gerechnet), sonst 1 Standardportion. Schnell-Chips nutzen dieselbe Regel (`quickPortion`).
  Zahlwörter (ein/eine/zwei…/halbe/anderthalb), `2x`, Einheiten g/kg/ml/l/cl/EL/TL/Stück/Scheibe/Becher/
  Glas/Tasse/Dose/Packung/Portion/Handvoll/Kugel/Riegel/Flasche/Messlöffel/Scoop/Tafel.
- Zahl ohne Einheit: ≤ 12 und Standardportion vorhanden → Anzahl Portionen („2 Eier“), sonst Gramm („150 Skyr“).
- Portionseinheit unbekannt → generische Größe (EL 15 g, TL 5 g, Glas 200 ml, Tasse 150 ml, Handvoll 30 g …),
  markiert als geschätzt (`unitEstimated`).
- **Matching-Reihenfolge:** Meine Lebensmittel (Bonus +0,03) > Grundkatalog. Score: exakter Name/Alias 1,0;
  alle Such-Tokens enthalten 0,92; sonst Levenshtein-Ähnlichkeit · 0,95 (Tippfehler wie „Mozarella“).
  ≥ 0,80 = Treffer, 0,65–0,80 = unsicher (Alternativen anzeigen), darunter = unbekannt.
- **Suche in der UI** (`core/foods.ts` `searchFoods`): zusätzlich Präfix-Treffer beim Tippen
  (exakt 1,0; Namensanfang 0,9; Wortanfang 0,86; Teilstring ab 3 Zeichen 0,75), damit „mozz“ schon „Mozzarella“ findet.
- Unbekannte Lebensmittel: in der Vorschau manuell ergänzen oder „Mit KI ergänzen“ (wenn Key hinterlegt).
  Mit Key und online startet die KI **automatisch**, sobald der lokale Parser etwas nicht oder nur unsicher erkennt;
  hat der Nutzer die Vorschau schon bearbeitet, wird das KI-Ergebnis nur angeboten („KI übernehmen“/„Behalten“).
- Nach dem Bestätigen: neue Lebensmittel → `foods`, Einträge → `entries`, `useCount/lastUsedAt` erhöhen.

## 6. Coach (`core/coach.ts`, `core/review.ts`)

**„Was soll ich noch essen?“** – Lücke = Ziel − Gegessen (je kcal, P, KH, F; negative Werte = 0).
Modus „Nächste Mahlzeit“ (Lücke / Anzahl verbleibender Hauptmahlzeiten) oder „Rest des Tages“.
Kandidaten: Vorlagen aus `meal-templates.ts` (Zutaten mit min/max/Schrittweite, Werte aus Meine
Lebensmittel falls vorhanden, sonst Katalog) + eigene Rezepte/Favoriten. Gitter-Suche über die Mengen,
Fehlerfunktion (normiert, Überschreitung ×1,5, Protein-Unterschreitung ×1,5):
`2·e_P² + e_KH² + e_F² + 1,5·e_kcal²`; kcal-Überschreitung > max(50, 5 %) ist ausgeschlossen.
Top 3 mit unterschiedlicher Hauptzutat; Mahlzeiten-Slot passend zur Tageszeit wird bevorzugt.
Optionale **Vorlieben & No-Gos** (`settings.coachPrefs`) gehen nur an die KI-Ideen, nicht in die lokale Suche.

**Wochen-Abdeckung (Reiter Training, `core/exercises.ts`):** Partie gilt als trainiert, wenn in der laufenden Woche
(Montag bis heute) eine abgehakte Übung sie trifft. Filter Ausrüstung: Studio = `gym`, Kurzhanteln = `home` oder `body`,
Ohne Geräte = `body`. Vorschläge für fehlende Partien: Übungen, die die meisten noch fehlenden Partien treffen.
„Einheit eintragen“ schlägt die passende Krafteinheit vor (nur Arme → Kraft Arme, Brust/Schulter/Trizeps → Push,
Rücken/Bizeps → Pull, gemischt → Oberkörper, nur Core/Nacken → Krafttraining).

**Wochen-Auswertung** (7 Tage): Ø kcal/Makros vs. Ø Ziel, erfasste Tage (Tag mit ≥ 1 Food-Eintrag),
Trefferquote = Anteil erfasster Tage mit |kcal − Ziel| ≤ 10 % **und** Protein ≥ 90 % des Ziels,
Gewichtstempo vs. Soll, Wochenende-vs.-Werktag-Vergleich, 2–4 kurze Feedback-Sätze (regelbasiert;
optional KI-Text).

## 7. Export / Import / Geräte-Abgleich (`core/sync.ts`, `data/backup.ts`)

```ts
interface ExportFile {
  app: 'makropilot'; schemaVersion: 2; exportedAt: string;  // ISO-Zeitstempel
  data: {
    foods?: Food[]; entries?: LogEntry[]; weighIns?: WeighIn[]; days?: DayRecord[];
    profile?: Profile | null; goals?: Goals | null; plan?: TrainingPlan | null;
    autopilot?: AutopilotState | null; settings?: Settings | null;
  };
}
```
- Export enthält Tombstones und **nie** den API-Key. Dateiname `makropilot-YYYY-MM-DD.json`.
- Import validiert per Zod, Modi: **Zusammenführen** (pro `id` gewinnt das neuere `updatedAt`, Docs ebenso;
  danach Wiegungen pro Datum deduplizieren) oder **Ersetzen** (lokale Daten vorher löschen).
- Teil-Pakete sind erlaubt (z. B. nur `foods` + `entries` aus dem Subagenten `ernaehrungs-parser`).
- Abgleich Handy ↔ PC heute: Export auf Gerät A → Import „Zusammenführen“ auf Gerät B (Teilen-Menü am Handy).
  Das Datenmodell (IDs, `updatedAt`, Tombstones) ist bereits für eine spätere automatische Synchronisation
  (z. B. eigener WebDAV/Cloud-Ordner oder kleiner Sync-Server) ausgelegt – ohne Formatänderung.
- `schemaVersion` erhöhen + Migration in `core/sync.ts` (`migrateExport`) schreiben, sobald sich Typen inkompatibel ändern.
- **Schema 1 → 2** (`upgradeData`): `plan.weekdays` + `plan.session` → `plan.days` (je Trainingstag eine Einheit mit
  ID `plan-<Wochentag>-1`, Intensität Normal, `kcal = goals.trainingKcalOverride`), `trainingKcalOverride` entfällt.
  Deterministische IDs, damit zwei Geräte beim Upgrade denselben Plan erzeugen. Läuft beim Import und einmalig beim
  App-Start auf gespeicherten Daten (danach zurückgeschrieben).

## 8. KI-Integration (`src/ai/`)

- Aktiv, sobald unter Profil → „Daten & KI“ ein Anthropic-API-Key hinterlegt ist. Standardmodell `claude-opus-5-5`,
  wählbar: `claude-sonnet-5-5`, `claude-haiku-5-5`.
- Aufruf über `client.beta.messages.parse()` mit Structured Outputs (`output_config.format` =
  `betaZodOutputFormat(schema)`), `effort: 'low'` für Parser/Etikett, `'medium'` für den Coach.
  Für Opus/Sonnet zusätzlich `betas: ['server-side-fallback-2026-07-01']` + `fallbacks: 'default'`
  (bei Haiku weglassen). Immer `stop_reason` prüfen (`refusal`, `max_tokens`) bevor `parsed_output` gelesen wird.
- Browser-Zugriff: `dangerouslyAllowBrowser: true` – vertretbar, weil persönlicher Key auf eigenem Gerät.
- Gesendet wird nur: Eingabetext bzw. Etikett-Foto (verkleinert, JPEG), aus „Meine Lebensmittel“ je Eintrag
  `id`, Name, Marke, Basiseinheit, Portionen, bis zu 6 Aliase; beim Parser Tagestyp und Namen der geplanten Einheiten;
  beim Coach Restmakros, Mahlzeit, Uhrzeit, Tagestyp und die Vorlieben/No-Gos. Kein Profil, keine Gewichte, keine
  Historie (Sport-kcal aus KI-Ergebnissen rechnet die App lokal mit dem eigenen Gewicht neu). Fehler/Abbruch → `AiError` → deutscher Toast (`ui/ai.ts`).
- Verträge (Zod in `ai/schemas.ts`), identisch mit den Subagenten in `.claude/agents/`:
  - `FreeTextParse`: `{ foods: [{ original, name, brand, amount, unit, grams, matchedFoodId, baseUnit,
    per100 {kcal, protein, carbs, fat}, servingLabel, servingGrams, confidence }],
    activities: [{ original, name, activityId, durationMin, met, kcalNet }] }`
  - `NutritionLabel`: `{ name, brand, baseUnit, per100 {kcal, protein, carbs, fat, fiber, sugar, salt},
    servingLabel, servingGrams, confidence, notes }`
  - `MealSuggestions`: `{ suggestions: [{ title, description, ingredients: [{ name, matchedFoodId, grams,
    per100 {kcal, protein, carbs, fat} }] }], tip }`
- Regel „immer gleiche Werte“: liefert die KI `matchedFoodId`, werden die gespeicherten Werte aus
  „Meine Lebensmittel“ verwendet, nicht die KI-Werte.

## 9. Subagenten (`.claude/agents/`)

| Agent | Zweck | Ein-/Ausgabe |
|---|---|---|
| `ernaehrungs-parser` | Freitext → Lebensmittel, Mengen, Makros, Sport-kcal; Abgleich mit „Meine Lebensmittel“ | liest `daten/*.json` (Export), schreibt Import-Paket `daten/import-<datum>.json` (Format §7) + Zusammenfassung |
| `makro-coach` | Restmakros, 3 Mahlzeiten-Ideen, Wochen-Auswertung, Autopilot-Empfehlung | liest den neuesten Export aus `daten/`, rechnet nach §4–§6, antwortet als Bericht |

Wenn sich §4–§8 ändern, beide Agenten-Dateien mit anpassen.

## 10. UI-Konventionen

- Tabs (Hash-Routing): `#/heute`, `#/essen` (Meine Lebensmittel), `#/training`, `#/gewicht`, `#/coach`, `#/profil`.
- Heute: Datumsleiste mit Tagestyp-Schalter, Kalorien-Ring (Rest-kcal), Makro-Balken (P/KH/F),
  Schnell-Chips (Favoriten/Rezepte/Zuletzt, Menge wie zuletzt), Mahlzeiten-Karten (Einträge per Griff zwischen
  Mahlzeiten ziehen oder per Tipp auf den Griff verschieben, mit Rückgängig), Sport-Karte (geplante Einheiten mit
  „Erledigt“/„Fällt aus“/„Doch machen“), Schritte-Karte, Universal-Eingabe unten fixiert
  (Text, Etikett-Foto, Enter → Vorschau-Sheet).
- Training (`views/Training.tsx`, per `import()` nachgeladen): Ausrüstung, Wochen-Abdeckung je Muskelgruppe,
  Übungskarten mit Animation (`ExerciseFigure`: SVG aus `figure.ts`, nur sichtbare Karten laufen, ≈ 30 Bilder/s,
  bei `prefers-reduced-motion` Standbild bis zum Antippen), „Heute gemacht“, Link „Video ansehen“
  (YouTube-Suche, öffnet nur auf Klick in neuem Tab, `rel="noopener noreferrer"` – die App selbst lädt nichts von dort).
  Muskel-Markierung `--c-muscle` (violett, bewusst nicht Orange = Kohlenhydrate).
- Farben: Protein `--c-protein`, KH `--c-carbs`, Fett `--c-fat` (einzige „bunte“ Datenfarben, CVD-geprüft);
  Ring/Akzent `--c-accent` ist neutrale Tinte; Status (`--c-over`, `--c-good`, `--c-warn`) immer mit Symbol + Text.
- Diagramme (`WeightChart`, `WeekBars`): Trend = Tinte, Rohwerte = graue Punkte, Soll/Ziel = gestrichelte Linie,
  Fadenkreuz + Tooltip, Legende; Textalternative per `aria-label`-Zusammenfassung bzw. Tabelle.
- PWA: `manifest.webmanifest` + Service Worker (nur Produktions-Build, nur sichere Kontexte): Precache aller
  Build-Dateien inkl. `index.html` (Vite-Plugin mit `enforce: 'post'`), Navigation network-first, Assets cache-first,
  Cache-Abgleich mit `ignoreVary` (Server mit `Vary: Origin`), fremde Origins nie gecacht.
- Aktionen mit Datenverlust (Löschen, Ersetzen-Import, Alles löschen) brauchen Bestätigung oder bieten „Rückgängig“.

## 11. Pflege

- Neue Datenfelder: `src/types.ts` → Zod-Schema in `core/sync.ts` → Tests → diese Datei (§3/§7).
- Neue Rechenregel: `core/` + Test + §4–§6 aktualisieren (inkl. Zahlenbeispiel, wenn sinnvoll).
- Katalogwerte sind Richtwerte (EU-Etiketten-Logik: KH ohne Ballaststoffe); Quelle der Wahrheit bleibt
  das Etikett bzw. die Korrektur des Nutzers.
- Persönliche Daten (Exporte, Screenshots mit echten Werten) gehören nach `daten/` (gitignored), nie ins Repo.
