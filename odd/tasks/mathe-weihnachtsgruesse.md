# Mathe-Weihnachtsgrüße — Die Formel der Dankbarkeit

Static Christmas escape game for a maths teacher, reachable through a public LinguaCode direct URL, with a catalog card under Vertretung and a QR/export view outside the puzzle flow.
Branch: `feat/mathe-weihnachtsgruesse`. Worker-facing: read until `## Log`.

## Specs

- **S1** — Integration: the catalog (`pages/index.html`) gets one new card in the `Vertretung` area:
  - Title: `Mathe-Weihnachtsgrüße`
  - Subtitle: `Die Formel der Dankbarkeit`
  - Description: `Knacke drei kleine mathematische Rätsel und entdecke eine persönliche Weihnachtsbotschaft.`
  - Icon: `Weihnachtsgeschenk mit mathematischen Symbolen.`
  - Own file/route following the existing architecture; `Verändere keine bestehenden Funktionen oder anderen Karten.`
- **S2** — Start screen text verbatim:
  - `Die Formel der Dankbarkeit`
  - `Manche Geschenke muss man auspacken.`
  - `Andere muss man errechnen.`
  - `Drei kleine Rätsel trennen dich von einer persönlichen Weihnachtsbotschaft.`
  - `Viel Spaß beim Knobeln!`
  - Button label: `Rätsel starten`
- **S3** — Station 1 "Die geheimnisvolle Zahlenfolge": sequence `2 – 4 – 8 – 16 – ?`, correct answer `32`; a small golden star animation appears on a correct answer; optional tip `Jede Zahl ist doppelt so groß wie die vorherige.`
- **S4** — Station 2 "Das Weihnachts-Sudoku": interactive 4×4 sudoku with digits 1–4 and 2×2 sub-blocks; given grid (rows top to bottom, blanks unknown):
  - `1        3    4`
  - `3    4        2`
  - `    1    4    3`
  - `4    3    2    `
  - Comfortable digit entry on phones, visual highlight of selected fields, friendly feedback, optional help function, automatic solution check, and the puzzle must be uniquely solvable.
- **S5** — Station 3 "Der mathematische Geheimcode": mapping `A = 1, B = 2, C = 3 bis Z = 26`; tasks `2 + 2 = ?`, `3 − 2 = ?`, `7 × 2 = ?`, `15 − 4 = ?`, `10 ÷ 2 = ?`; internal solutions `4, 1, 14, 11, 5`; numbers are converted into letters; the solution word `DANKE` appears with an elegant animation after success, followed by a closed Christmas gift.
- **S6** — Final surprise after all three puzzles: a high-quality animated Christmas gift with a golden ribbon and button `Geschenk öffnen`; on opening appear golden stars, subtle confetti, soft light effects and this personal message verbatim:
  ```
  Die schönste Formel für eine gute Zusammenarbeit:

  Vertrauen + Humor + gegenseitige Unterstützung

  Danke, dass die Rechnung mit dir so wunderbar aufgeht!

  Ich danke dir für die schöne Zusammenarbeit und wünsche dir frohe Weihnachten, erholsame Ferien und einen wunderbaren Start ins neue Jahr!

  Alberto
  ```
  The message must not be visible before the puzzles are completed.
- **S7** — QR code and public direct link: the app is reachable through its own public URL without walking the LinguaCode navigation and without login; a QR-code function exists for the final public URL with PNG and SVG export, high resolution for print, black-and-white, good scannability, and a copy-direct-link action; the QR management lives outside the actual puzzle flow.
- **S8** — Technical requirements: existing stack, no paid APIs, no unnecessary external dependencies, fully responsive, iPhone/Android optimised, accessible operation, `prefers-reduced-motion` respected, no personal data storage, friendly wrong-answer feedback, no negative scores or penalties, restart possible, no horizontal scrollbars on phones, GitHub Pages compatible.
- **S9** — Design: premium, modern, elegant Christmas design — dark blue background with golden accents, subtle snowfall animation, glowing Christmas stars, mathematical symbols as subtle decoration, elegant typography, high-quality light and glow effects, soft transitions and animations, progress indicator with three stations, mobile-first, no registration, no ads, no time pressure.
- **S10** — Quality control and handover: card integrated under Vertretung, all three puzzles work, solutions correct and unique, help functions work, responsive rendering, gift and Christmas animations work, public direct link after deployment, QR code with the correct target address, error-free build, no impairment of existing LinguaCode functions, and a final report naming created/changed files, performed tests and publication steps.

## Tasks

- [x] T1 · S2, S3, S4, S5, S6, S9 · route: inline (parent) · commit: fc683b1
- [x] T2 · S7 · route: inline (parent) · commit: 6b177c7
- [x] T3 · S1, S8 · route: inline (parent) · commit: e78c34c
- [x] T4 · S10 · route: inline (parent) · commit: closing commit of branch `feat/mathe-weihnachtsgruesse` (this file, verify scripts, README)

## Log

### L1 — Original user request (verbatim)

LinguaCode – Mathe-Weihnachtsgrüße: Die Formel der Dankbarkeit

Du bist ein erfahrener Full-Stack-Entwickler, UI/UX-Designer und Experte für moderne, interaktive Webanwendungen.

1. Integration in LinguaCode

Analysiere zunächst die bestehende Projektstruktur, Navigation, Komponenten und das Design von LinguaCode.

Erstelle unter dem bestehenden Bereich „Vertreten“ eine neue Karte:

* Titel: Mathe-Weihnachtsgrüße
* Untertitel: Die Formel der Dankbarkeit
* Beschreibung: Knacke drei kleine mathematische Rätsel und entdecke eine persönliche Weihnachtsbotschaft.
* Icon: Weihnachtsgeschenk mit mathematischen Symbolen.

Erstelle eine eigene Datei beziehungsweise Route entsprechend der bestehenden Projektarchitektur.

Verändere keine bestehenden Funktionen oder anderen Karten.

2. Ziel der Anwendung

Erstelle ein kleines digitales Weihnachts-Escape-Game als persönliches Weihnachtsgeschenk für eine Mathelehrerin.

Das Spiel soll angenehm, leicht verständlich und unterhaltsam sein. Es soll ausdrücklich nicht wie eine Klassenarbeit wirken.

Spieldauer: ca. 3–5 Minuten.

3. Premium-Design

Erstelle ein hochwertiges, modernes und elegantes Weihnachtsdesign.

* Dunkelblauer Hintergrund mit goldenen Akzenten.
* Dezente Schneefallanimation.
* Leuchtende Weihnachtssterne.
* Mathematische Symbole als dezente Dekoration.
* Elegante Typografie.
* Hochwertige Licht- und Glanzeffekte.
* Sanfte Übergänge und Animationen.
* Fortschrittsanzeige mit drei Stationen.
* Mobile-first-Design.
* Keine Registrierung, keine Werbung und kein Zeitdruck.

Die Anwendung soll sich wie ein liebevoll gestaltetes digitales Weihnachtsgeschenk anfühlen.

4. Startbildschirm

Zeige folgende Begrüßung:

Die Formel der Dankbarkeit

Manche Geschenke muss man auspacken.
Andere muss man errechnen.

Drei kleine Rätsel trennen dich von einer persönlichen Weihnachtsbotschaft.

Viel Spaß beim Knobeln!

Button: „Rätsel starten“

5. Die drei Rätsel

Station 1 – Die geheimnisvolle Zahlenfolge

Zeige folgende Zahlenfolge:

2 – 4 – 8 – 16 – ?

Richtige Lösung: 32.

Bei einer richtigen Antwort erscheint eine kleine goldene Sternenanimation.

Optionaler Tipp: Jede Zahl ist doppelt so groß wie die vorherige.

Station 2 – Das Weihnachts-Sudoku

Erstelle ein einfaches interaktives 4×4-Sudoku mit den Zahlen 1 bis 4 und 2×2-Unterblöcken.

Verwende folgende Ausgangsposition:

1        3    4
3    4        2
    1    4    3
4    3    2    

Implementiere:

* Komfortable Zahleneingabe für Smartphones.
* Optische Hervorhebung ausgewählter Felder.
* Freundliche Rückmeldungen.
* Optionale Hilfefunktion.
* Automatische Überprüfung der Lösung.

Das Sudoku muss eindeutig lösbar sein.

Station 3 – Der mathematische Geheimcode

Verwende die Zuordnung A = 1, B = 2, C = 3 bis Z = 26.

Folgende einfache Rechenaufgaben sollen das Lösungswort DANKE ergeben:

* 2 + 2 = ?
* 3 − 2 = ?
* 7 × 2 = ?
* 15 − 4 = ?
* 10 ÷ 2 = ?

Die berechneten Zahlen werden anschließend in Buchstaben umgewandelt.

Interne Lösungen: 4, 1, 14, 11, 5.

Nach erfolgreicher Lösung erscheint das Wort DANKE mit einer eleganten Animation.

Zeige anschließend ein geschlossenes Weihnachtsgeschenk.

6. Die finale Überraschung

Nach Abschluss aller drei Rätsel erscheint ein hochwertig animiertes Weihnachtsgeschenk mit einer goldenen Schleife.

Button: „Geschenk öffnen“

Beim Öffnen erscheinen goldene Sterne, dezentes Konfetti, sanfte Lichteffekte und folgende persönliche Botschaft:

Die schönste Formel für eine gute Zusammenarbeit:

Vertrauen + Humor + gegenseitige Unterstützung

Danke, dass die Rechnung mit dir so wunderbar aufgeht!

Ich danke dir für die schöne Zusammenarbeit und wünsche dir frohe Weihnachten, erholsame Ferien und einen wunderbaren Start ins neue Jahr!

Alberto

Gestalte diesen Abschluss besonders emotional, elegant und wertschätzend.

Die persönliche Botschaft darf vor Abschluss der Rätsel nicht sichtbar sein.

7. QR-Code und öffentlicher Direktlink

Die Anwendung muss über eine eigene öffentliche URL erreichbar sein, ohne dass die Empfängerin durch die Navigation von LinguaCode gehen oder sich anmelden muss.

Erstelle zusätzlich eine QR-Code-Funktion für die endgültige öffentliche URL.

* QR-Code als PNG und SVG exportierbar.
* Hohe Auflösung für den Druck.
* Schwarz-weiße Version.
* Gute Scanbarkeit.
* Möglichkeit, den Direktlink zu kopieren.

Platziere die QR-Code-Verwaltung außerhalb des eigentlichen Rätselablaufs.

Der QR-Code soll später auf einer persönlichen Weihnachtskarte ausgedruckt werden.

8. Technische Anforderungen

* Nutze den bestehenden Technologie-Stack von LinguaCode.
* Keine kostenpflichtigen APIs.
* Keine unnötigen externen Abhängigkeiten.
* Vollständig responsive.
* Optimiert für iPhone und Android.
* Barrierearme Bedienung.
* Berücksichtige prefers-reduced-motion.
* Keine Speicherung personenbezogener Daten.
* Freundliche Rückmeldungen bei falschen Antworten.
* Keine negativen Bewertungen oder Strafpunkte.
* Möglichkeit, das Spiel neu zu starten.
* Keine horizontalen Scrollbalken auf Smartphones.
* Kompatibilität mit GitHub Pages, sofern dies dem bestehenden Deployment entspricht.

9. Umsetzung und Qualitätskontrolle

Implementiere die Anwendung vollständig und nicht nur als Konzept oder Mockup.

Überprüfe abschließend:

* Integration der neuen Karte unter „Vertreten“.
* Funktionsfähigkeit aller drei Rätsel.
* Korrektheit und Eindeutigkeit der Lösungen.
* Funktionierende Hilfestellungen.
* Responsive Darstellung.
* Funktionierende Geschenk- und Weihnachtsanimationen.
* Öffentlichen Direktlink nach dem Deployment.
* QR-Code mit korrekter Zieladresse.
* Fehlerfreien Build.
* Keine Beeinträchtigung bestehender LinguaCode-Funktionen.

Teile mir abschließend mit, welche Dateien erstellt oder verändert wurden, welche Tests durchgeführt wurden und welche Schritte zur Veröffentlichung erforderlich sind.

Das Ergebnis soll ein hochwertiges, persönliches, interaktives Weihnachtsgeschenk mit einem echten Überraschungsmoment sein.

- L2 — Agent decisions: eigene statische Seite `pages/mathe-weihnachtsgruesse/` (HTML + CSS + `mathe-data.mjs` + `app.mjs`, kein Build, keine externen Abhängigkeiten); Sudoku-Zeilenraster aus der Vorgabe als `1 _ 3 4 / 3 4 _ 2 / _ 1 4 3 / 4 3 2 _` gelesen (die weiten Lücken markieren die leeren Felder, Lösung `1 2 3 4 / 3 4 1 2 / 2 1 4 3 / 4 3 2 1`, eindeutig lösbar); Zahlenfolge als Zahleneingabe mit Tipp, Geheimcode als fünf Eingabefelder mit Live-Buchstaben; die Botschaft liegt nur in `mathe-data.mjs` und wird erst beim Klick auf „Geschenk öffnen“ in das DOM geschrieben; Kurzlink `pages/s/wg/` → `../mathe-weihnachtsgruesse/`, öffentliche Druckadresse `https://albecabrera.github.io/linguaCode/s/wg/`; QR-Verwaltung als eigene Seite `qr-code/` außerhalb des Rätsels (PNG über Canvas in Druckauflösung, SVG über `createSvgTag`, schwarz auf weiß, 4 Module stiller Rand, Fehlerkorrektur M, Link kopieren).
- L3 — Work units and slice boundary: vier Commits auf `feat/mathe-weihnachtsgruesse` — fc683b1 (Spielseite: HTML, CSS, Daten, Controller), 6b177c7 (QR-Verwaltung), e78c34c (Katalogkarte unter Vertretung + Kurzlink), Abschluss-Commit (Prüfskripte, README, dieses Dokument). Der Spielseiten-Commit liegt mit ~2076 Zeilen (davon 1156 Zeilen CSS) über der ~400-Zeilen-Slice; die Seite ist eine gestalterische Einheit und bleibt ein Commit. Delivery-Form (ein PR oder gestückelt) entscheidet der Mensch beim Veröffentlichen.
- L4 — Evidence: `node scripts/verify-mathe-weihnachtsgruesse.mjs` grün (Zahlenfolge 2–4–8–16–? mit Lösung 32 und Tipp im Wortlaut; Vorgaberaster, eindeutige Lösung `sudokuSolutionCount === 1`, Zeilen-/Spalten-/Blockregeln, Konflikterkennung; A=1…Z=26, Aufgaben 2+2, 3−2, 7×2, 15−4, 10÷2 → 4, 1, 14, 11, 5 → DANKE; Botschaft im Wortlaut; keine negativen Bewertungen; Dateien, Wortlaute, Fortschritt mit drei Stationen, Zahleneingabe 1–4, Hilfefunktion, reduzierte Bewegung, dunkelblau/gold, keine Netzwerkaufrufe, keine Speicherung, Neustart; Kurzlink, QR-Regeln, Katalogkarte, unveränderte Karten/Filter, README). `node scripts/verify-mathe-weihnachtsgruesse-browser.mjs` grün (Playwright, iPhone-Viewport 390×844 und 320×640: Starttext, falsche Antwort → freundliche Rückmeldung ohne Strafe, Tipp, 32 → goldene Sterne, Sudoku-Auswahl/Peer-Hervorhebung/Konflikt/Leeren/Tipp/automatische Lösung, Code-Eingabe mit Buchstabenvorschau, falsche Lösung → freundliche Rückmeldung, DANKE-Animation, geschlossenes Geschenk, Botschaft vor dem Öffnen nicht im DOM, Öffnen → Konfetti/Sterne + Botschaft wörtlich, Neustart setzt alles zurück, kein waagerechtes Scrollen bei 320/390/1440 px, `prefers-reduced-motion` ohne Schnee, Katalogkarte unter Vertretung samt Filter und QR-Dialog, Kurzlink leitet auf die Rätselseite, QR-Seite: 1640-px-PNG mit echten PNG-Bytes, SVG mit weißem Grund und schwarzen Modulen, Link kopieren, kein Link vom Rätsel zur QR-Verwaltung, keine Konsolenfehler). Bestehende Prüfungen unverändert grün: `verify-ki-catalog`, `verify-kreuzwortraetsel`, `verify-vertretungsstunden-routes`, `verify-site-theme`, `verify-brueche`, `verify-wichtelgeschichte`, `verify-minecraft-card`.
- L5 — Build/Deploy: Das Projekt hat keinen Build-Schritt (`pages/` wird als statisches Artefakt veröffentlicht); die Veröffentlichung läuft über `.github/workflows/deploy-automaten.yml` bei Push auf `main`.
- L6 — Publication evidence: Branch `feat/mathe-weihnachtsgruesse` fast-forward nach `main` (8083fe8) und nach `origin/main` gepusht. Pages-Run 50996384037 (push auf `main`, 13 s) alle Schritte grün, inklusive „Upload public student site“ und „Deploy to GitHub Pages“. Live geprüft: `https://albecabrera.github.io/linguaCode/mathe-weihnachtsgruesse/` (200, Titel, „Rätsel starten“, „Geschenk öffnen“), `…/app.mjs`, `…/mathe-data.mjs`, `…/weihnachten.css` (200), `https://albecabrera.github.io/linguaCode/s/wg/` (200, leitet auf die Rätselseite), `…/mathe-weihnachtsgruesse/qr-code/` (200, QR-Feld `https://albecabrera.github.io/linguaCode/s/wg/`, Canvas 1640 × 1640 px, 33 × 33 Module), Katalog unter `?intro` mit der neuen Karte. Live-Browser-Smoke (Playwright gegen die öffentliche URL, 390 × 844): Start → Station 1 (32) → Station 2 mit 16 Feldern, kein waagerechtes Scrollen, keine Konsolenfehler, Kurzlink leitet auf `…/mathe-weihnachtsgruesse/`.
