# MakroPilot – Ernährung & Training, privat auf deinem Gerät

Persönlicher Ernährungs- und Fitness-Tracker als Web-App (mobil zuerst, installierbar als PWA,
Hell/Dunkel folgt dem System). Alle Daten liegen lokal im Browser; eine KI ist optional.

## Funktionen

- **Ein Eingabefeld für alles:** „100 g Mozzarella, 2 Eier und 45 min Joggen“ → Vorschau mit Mengen, Makros
  und Sport-kcal. Erkannt wird lokal (ohne Netz); mit eigenem API-Key ergänzt die KI Unbekanntes.
  Jedes Lebensmittel landet in **„Meine Lebensmittel“**: beim nächsten Mal sofort da, gleiche Werte, korrigierbar.
- **Weitere Eingabewege:** Nährwert-Etikett fotografieren (KI), Markenprodukte über Open Food Facts suchen
  (Name oder Barcode), eigene Rezepte (z. B. Proteinshake) als Schnell-Chip mit einem Tipp.
- **Ziele:** aus Geschlecht, Alter, Größe, Gewicht und Alltagsaktivität; Phasen Diät, Recomp, Erhaltung,
  Lean Bulk, Bulk – alle Werte anpassbar.
- **Trainings- & Ruhetage:** Wochenplan mit einer oder mehreren Einheiten pro Tag (Sportart, Dauer, Intensität
  Locker/Normal/Hart, optional kcal laut Sportuhr), pro Tag umschaltbar. Trainingstage bekommen mehr Kalorien
  (vor allem KH), Protein bleibt gleich. Einheiten als „Erledigt“ oder „Fällt aus“ markieren; das Haupttraining
  zählt nicht doppelt, Extra-Sport kommt obendrauf.
- **Schritte:** Tageswert eintragen (auch per Text: „9500 Schritte“); was über deinem Alltags-Niveau liegt,
  kommt als Extra-kcal dazu.
- **Training:** animierte Übungen für Rücken, Brust, Bizeps, Trizeps, Schulter, Nacken und Bauch – fürs Studio,
  mit Kurzhanteln oder ohne Geräte. Abhaken zeigt, welche Muskelpartien diese Woche noch fehlen.
- **Gewichts-Autopilot:** 2–3× pro Woche wiegen; einmal pro Woche werden die Kalorien an dein echtes Tempo
  angepasst (gedämpft, mit Sicherheitsgrenze und Rückgängig-Knopf).
- **Heute-Ansicht:** Ring mit Rest-Kalorien, Balken für Protein/KH/Fett, Einträge nach Frühstück, Mittag,
  Abend und Snacks (per Ziehen verschiebbar), Schnell-Chips mit der Menge vom letzten Mal, Sport- und Schritte-Karte.
- **Coach:** „Was soll ich noch essen?“ mit 3 passenden Vorschlägen (lokal berechnet, optional KI-Ideen mit deinen
  Vorlieben und No-Gos) und Wochen-Auswertung mit Durchschnitt, Trefferquote und kurzem Feedback.
- **Backup & Abgleich:** Export/Import als JSON; „Zusammenführen“ gleicht Handy und PC ab (neuere Änderung gewinnt).

Die verbindliche Spezifikation (Architektur, Datenstrukturen, alle Formeln) steht in [`CLAUDE.md`](CLAUDE.md).

## Starten

Voraussetzung: Node.js 20.19+ oder 22.12+.

```bash
npm install
```

```bash
npm run dev
```

Dann <http://localhost:5173> öffnen. Zum Ausprobieren im Onboarding **„Mit Beispieldaten ausprobieren“** wählen
(5 Wochen Diät-Phase mit Mahlzeiten, Training, Wiegungen und Autopilot-Verlauf; jederzeit unter Profil löschbar).

Weitere Befehle:

```bash
npm test           # Unit-Tests (Vitest)
npm run build      # Typecheck + Produktions-Build nach dist/
npm run preview    # Build lokal ausliefern (inkl. Service Worker)
```

## Auf dem Handy nutzen

- **Im WLAN testen:** `npm run dev -- --host` und am Handy `http://<IP-des-PCs>:5173` öffnen. Über `http://`
  funktionieren Installation, Offline-Modus und Teilen-Menü nicht (Browser-Sicherheitsregel) – alles andere schon.
- **Richtig installieren (PWA):** `npm run build` und den Ordner `dist/` per HTTPS ausliefern, z. B. über
  GitHub Pages oder einen beliebigen Webspace (`base: './'`, keine Server-Logik nötig). Dann im Browser
  „Zum Startbildschirm hinzufügen“. Die App funktioniert danach offline.

## Daten & Privatsphäre

- Speicherung in IndexedDB des Browsers (Fallback localStorage). Kein Konto, kein Server, keine Telemetrie.
- **Handy ↔ PC:** Profil → Backup & Abgleich → *Exportieren* bzw. *Teilen*, auf dem anderen Gerät *Importieren*
  → *Zusammenführen*. Gelöschtes bleibt gelöscht, pro Eintrag gewinnt die neuere Änderung. Das Datenformat ist
  für eine spätere automatische Synchronisation vorbereitet.
- Tipp: Unter Profil „Dauerhaften Speicher anfragen“, damit der Browser die Daten nicht automatisch aufräumt.

## KI (optional)

Unter **Profil → Daten & KI** einen eigenen Anthropic-API-Key eintragen (aus der Claude Console). Der Key bleibt
nur in diesem Browser (localStorage), wird nie exportiert und nie geloggt. Standardmodell ist Claude Opus 5.5,
wählbar sind auch Sonnet 5.5 und Haiku 5.5.

An die KI gehen nur der Eingabetext bzw. das Etikett-Foto, Namen/IDs/Portionen deiner Lebensmittel und beim Coach
die Restmakros – kein Profil, keine Gewichte. Lehnt ein Sicherheitsfilter eine Anfrage ab, weichen Opus und Sonnet
serverseitig automatisch auf ein anderes Modell aus (`fallbacks: 'default'`).

## Subagenten für Claude Code

In `.claude/agents/` liegen zwei Subagenten, die mit App-Exporten arbeiten. Exporte dafür in den Ordner `daten/`
legen (ist per `.gitignore` ausgeschlossen – persönliche Daten nie committen):

- **`ernaehrungs-parser`** – Freitext → Lebensmittel, Mengen, Makros, Sport-kcal; gleicht mit „Meine Lebensmittel“
  ab und schreibt ein Import-Paket `daten/import-<datum>.json` (in der App per *Zusammenführen* importieren).
- **`makro-coach`** – Restmakros des Tages, 3 Mahlzeiten-Ideen, Wochen-Auswertung und Autopilot-Empfehlung.

## Technik

Vite + TypeScript (strict) + Preact, IndexedDB, Zod, `@anthropic-ai/sdk` (lazy geladen), Vitest.
Die Rechenlogik liegt rein und getestet in `src/core/`; die Oberfläche zeigt nur an.
