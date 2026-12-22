# Weihnachtsgrüße Bio 🧬🎄 — Das Geheimnis der Weihnachts-DNA

Second LinguaCode Christmas escape game: biology puzzles for a colleague, reachable through a public direct link and QR code, with a catalog card under Vertretung.
Branch: `feat/weihnachtsgruesse-bio`. Worker-facing: read until `## Log`.

## Specs

- **S1** — Card under the `Vertretung` area of the catalog (`pages/index.html`) with the title `Weihnachtsgrüße Bio 🧬🎄`; own standalone puzzle page, no unnecessary change to existing functions.
- **S2** — Game title: `Das Geheimnis der Weihnachts-DNA`; duration about 2–3 minutes; the colleague reaches the puzzle page directly through a QR code.
- **S3** — Design: modern, high-quality, loving Christmas design; dark green, golden and Christmas colours; softly falling snowflakes; animated DNA double helix with Christmas lights; subtle glow effects and fluid transitions; progress indicator with three stations; optimised for smartphones, especially iPhones; no login required.
- **S4** — Greeting verbatim:
  `Oh nein! Eine geheime Weihnachtsbotschaft wurde in der DNA verschlüsselt. Nur eine echte Biologin kann sie entschlüsseln. Löse die drei kleinen Rätsel und entdecke deine Weihnachtsüberraschung!`
  Button: `Mission starten`
- **S5** — Puzzle 1 "Zellbiologie": `Welches Organell wird als Kraftwerk der Zelle bezeichnet?` with options `Zellkern`, `Mitochondrium`, `Ribosom`, `Golgi-Apparat`; correct answer `Mitochondrium`.
- **S6** — Puzzle 2 "Genetik": `Ergänze den komplementären DNA-Strang:` with the strand `A – T – G – C`; the missing bases are chosen via clickable letters; correct solution `T – A – C – G`.
- **S7** — Puzzle 3 "Fotosynthese": `Welches Gas geben Pflanzen bei der Fotosynthese ab?` with options `Stickstoff`, `Kohlenstoffdioxid`, `Sauerstoff`, `Wasserstoff`; correct answer `Sauerstoff`.
- **S8** — Game logic: puzzles are shown one after another; correct answers trigger a positive animation; wrong answers trigger a friendly hint; unlimited attempts; no time limit; after each correct solution a part of the secret message is unlocked.
- **S9** — Christmas surprise: after the last puzzle an animated Christmas gift appears; tapping opens it with golden stars, snowflakes and confetti; then this personal message appears verbatim:
  ```
  Auch wenn uns die DNA des Lebens verbindet, sind es die Menschen, die unseren Alltag besonders machen.

  Ich danke dir für die schöne Zusammenarbeit und wünsche dir frohe Weihnachten, erholsame Ferien und einen wunderbaren Start ins neue Jahr!

  Dein Alberto
  ```
- **S10** — Integration and QR: orient on the existing mathematics Christmas card; standalone puzzle page; card under Vertretung; QR code leading directly to the published puzzle page; print-ready PNG file for the QR code; use the existing technical infrastructure and the project's real public URL; GitHub Pages compatible; test all puzzles, animations, links and the mobile rendering; implement fully, not as a concept.

## Tasks

- [x] T1 · S2, S3, S4, S5, S6, S7, S8, S9 · route: inline (parent) · commit: 94d1775
- [x] T2 · S10 (QR + print PNG + short link) · route: inline (parent) · commit: 8617e76
- [x] T3 · S1, S3 · route: inline (parent) · commit: a3ceed7
- [x] T4 · S10 (tests, docs, publication) · route: inline (parent) · commit: closing commit of branch `feat/weihnachtsgruesse-bio` (verify scripts, README, this file)

## Log

### L1 — Original user request (verbatim)

Erstelle in meinem bestehenden Projekt LinguaCode unter dem Bereich „Vertreten“ eine neue Karte mit dem Titel „Weihnachtsgrüße Bio 🧬🎄“.

1. Grundidee

Erstelle ein kleines, interaktives Weihnachts-Escape-Game für meine Biologiekollegin mit dem Titel:

Das Geheimnis der Weihnachts-DNA

Die Kollegin soll über einen QR-Code direkt auf die Rätselseite gelangen. Dort muss sie drei einfache biologische Rätsel lösen, um eine persönliche Weihnachtsbotschaft freizuschalten.

Die gesamte Spieldauer soll ungefähr 2–3 Minuten betragen.

2. Design und Animationen

* Modernes, hochwertiges und liebevolles Weihnachtsdesign.
* Dunkelgrüne, goldene und weihnachtliche Farbtöne.
* Sanft fallende Schneeflocken.
* Animierte DNA-Doppelhelix mit weihnachtlichen Lichtern.
* Dezente Leuchteffekte und flüssige Übergänge.
* Fortschrittsanzeige mit drei Stationen.
* Optimiert für Smartphones, insbesondere iPhones.
* Keine Anmeldung erforderlich.

3. Begrüßung

Zeige folgenden Text:

„Oh nein! Eine geheime Weihnachtsbotschaft wurde in der DNA verschlüsselt. Nur eine echte Biologin kann sie entschlüsseln. Löse die drei kleinen Rätsel und entdecke deine Weihnachtsüberraschung!“

Button: „Mission starten“

4. Die drei Rätsel

Rätsel 1 – Zellbiologie

Welches Organell wird als Kraftwerk der Zelle bezeichnet?

* Zellkern
* Mitochondrium
* Ribosom
* Golgi-Apparat

Richtige Antwort: Mitochondrium.

Rätsel 2 – Genetik

Ergänze den komplementären DNA-Strang:

A – T – G – C

Die fehlenden Basen sollen über anklickbare Buchstaben ausgewählt werden.

Richtige Lösung: T – A – C – G.

Rätsel 3 – Fotosynthese

Welches Gas geben Pflanzen bei der Fotosynthese ab?

* Stickstoff
* Kohlenstoffdioxid
* Sauerstoff
* Wasserstoff

Richtige Antwort: Sauerstoff.

5. Spiellogik

* Die Rätsel werden nacheinander angezeigt.
* Bei richtigen Antworten erscheint eine positive Animation.
* Bei falschen Antworten erscheint ein freundlicher Hinweis.
* Unbegrenzte Lösungsversuche.
* Kein Zeitlimit.
* Nach jeder richtigen Lösung wird ein Teil der geheimen Botschaft freigeschaltet.

6. Weihnachtsüberraschung

Nach dem letzten Rätsel erscheint ein animiertes Weihnachtsgeschenk.

Beim Antippen öffnet sich das Geschenk mit goldenen Sternen, Schneeflocken und Konfetti.

Anschließend erscheint folgende persönliche Botschaft:

„Auch wenn uns die DNA des Lebens verbindet, sind es die Menschen, die unseren Alltag besonders machen.

Ich danke dir für die schöne Zusammenarbeit und wünsche dir frohe Weihnachten, erholsame Ferien und einen wunderbaren Start ins neue Jahr!

Dein Alberto“

7. Integration in LinguaCode

* Analysiere zunächst die vorhandene Projektstruktur.
* Orientiere dich an der bereits vorhandenen Weihnachtskarte für Mathematik, sofern diese existiert.
* Erstelle eine eigenständige Rätselseite.
* Integriere die neue Karte unter „Vertreten“.
* Erstelle einen QR-Code, der direkt zur veröffentlichten Rätselseite führt.
* Stelle den QR-Code auch als druckbare PNG-Datei bereit.
* Verwende die vorhandene technische Infrastruktur und die tatsächliche öffentliche URL des Projekts.
* Stelle sicher, dass alles mit GitHub Pages kompatibel ist, sofern das Projekt darüber veröffentlicht wird.
* Verändere keine bestehenden Funktionen unnötig.
* Teste alle Rätsel, Animationen, Links und die mobile Darstellung.

Setze die Aufgabe vollständig um. Erstelle nicht nur ein Konzept, sondern implementiere die funktionsfähige Seite direkt im bestehenden Projekt.

- L2 — Agent decisions: eigene statische Seite `pages/weihnachtsgruesse-bio/` als Schwester der Mathematik-Weihnachtsseite (HTML + CSS + `bio-data.mjs` + `app.mjs`, kein Build, keine externen Abhängigkeiten); die drei Botschaftsteile werden nach Rätsel 1, 2 und 3 freigeschaltet (`MESSAGE_FRAGMENTS`, zusammengesetzt ergeben sie die ersten beiden Absätze der Endbotschaft, „Dein Alberto“ erscheint erst beim Öffnen des Geschenks); Rätsel 2 als vier Positionen mit je vier antippbaren Basen (A/T/G/C) und automatischer Prüfung, sobald alle vier Positionen gewählt sind; das Geschenk ist selbst ein Button („Beim Antippen öffnet sich das Geschenk“) mit Anti.-Hinweis; Kurzlink `pages/s/wb/` → `../weihnachtsgruesse-bio/`, öffentliche Druckadresse `https://albecabrera.github.io/linguaCode/s/wb/`; QR-Verwaltung als eigene Seite `qr-code/` außerhalb des Rätsels mit druckfertiger PNG-Datei `weihnachtsgruesse-bio-qr.png` (1640 × 1640 px, 40 px je Modul, 4 Module stiller Rand, Fehlerkorrektur M), SVG-Export und Kopierknopf; das PNG wird deterministisch von `scripts/generate-weihnachtsgruesse-bio-qr.mjs` ohne Browser erzeugt (eigener Mini-PNG-Encoder mit `node:zlib`).
- L3 — Work units and slice boundary: vier Commits auf `feat/weihnachtsgruesse-bio` — 94d1775 (Spielseite: HTML, CSS, Daten, Controller), 8617e76 (QR-Verwaltung, Druck-PNG, Generator, Kurzlink), a3ceed7 (Katalogkarte unter Vertretung, mit Anpassung der Mathematik-Prüfung an die neue Kartenanzahl), Abschluss-Commit (Prüfskripte, README, dieses Dokument). Der Spielseiten-Commit liegt über der ~400-Zeilen-Slice; die Seite ist eine gestalterische Einheit und bleibt ein Commit. Delivery-Form entscheidet der Mensch beim Veröffentlichen.
- L4 — Evidence: `node scripts/verify-weihnachtsgruesse-bio.mjs` grün (Titel, Begrüßung, Stationen, Zellbiologie-Frage samt vier Optionen und Lösung Mitochondrium, Strang A–T–G–C mit komplementär T–A–C–G inkl. Basenpaarung A–T/G–C, Fotosynthese-Frage samt Optionen und Lösung Sauerstoff, Botschaft im Wortlaut, drei Botschaftsteile progressiv freigeschaltet, freundliche Rückmeldungen ohne negative Bewertungen, Dateien, Wortlaute im HTML, Fortschritt mit drei Stationen, anklickbare Basen, Geschenk-Button und Konfetti/Schneeflocken, DNA-Helix mit Lichtern, Botschaft nicht im HTML, dunkelgrün/gold, `prefers-reduced-motion`, kein waagerechtes Scrollen, iPhone-Sicherheitsbereiche, Neustart, keine Netzwerkaufrufe, keine Speicherung; Kurzlink, QR-Regeln, druckfertige PNG-Datei byte-identisch mit dem Generator und 1640 × 1640 px; Katalogkarte unter Vertretung, Erhalt der Mathematik-, Schach- und Kreuzworträtsel-Karte, unveränderte Fachfilter, README). `node scripts/verify-weihnachtsgruesse-bio-browser.mjs` grün (Playwright, 390 × 844, 320 × 640, 1440 × 900: Starttext und „Mission starten“, falsche Antwort → freundlicher Hinweis ohne Strafe und ohne Freischaltung, richtige Antwort → Animation + erster Botschaftsteil, Genetik mit falscher Eingabe A A A A → Hinweis und Markierung, danach T A C G → Bestätigung, Animation, zweiter Teil; Fotosynthese falsch → Hinweis, richtig → dritter Teil; Geschenk sichtbar, Botschaft vor dem Antippen nicht im DOM, Antippen → `is-open`, goldene Sterne, Konfetti, Schneeflocken, Botschaft im Wortlaut, Hinweis verschwindet, Geschenk nur einmal öffnen; Neustart setzt alles zurück; kein waagerechtes Scrollen bei 320/390/1440 px; `prefers-reduced-motion` ohne Schnee und mit ruhiger Helix; Katalogkarte unter Vertretung samt Filter und QR-Dialog; Kurzlink leitet auf die Rätselseite; QR-Seite: PNG 1640 × 1640 geladen und herunterladbar, SVG mit weißem Grund und schwarzen Modulen, Link kopieren, kein Link vom Rätsel zur QR-Verwaltung, keine Konsolenfehler). Bestehende Prüfungen grün: `verify-ki-catalog`, `verify-kreuzwortraetsel`, `verify-vertretungsstunden-routes`, `verify-site-theme`, `verify-mathe-weihnachtsgruesse`. Beim ersten Browserlauf war der Geschenk-Button wegen einer Dauer-Hüpfanimation nie „stabil“ antippbar; die Bewegung liegt jetzt auf der Schleife (`.bio-gift__bow`), der Button steht still.
- L5 — Build/Deploy: kein Build-Schritt; `.github/workflows/deploy-automaten.yml` veröffentlicht `pages/` bei Push auf `main`.
- L6 — Publication evidence: Branch `feat/weihnachtsgruesse-bio` per Fast-Forward nach `main` (1419f19) und nach `origin/main` gepusht. Pages-Run 50998051472 (Push auf `main`, 14 s) alle Schritte grün inklusive „Upload public student site“ und „Deploy to GitHub Pages“. Live geprüft: `https://albecabrera.github.io/linguaCode/weihnachtsgruesse-bio/` (200, „Das Geheimnis der Weihnachts-DNA“, „Mission starten“), `…/app.mjs`, `…/bio-data.mjs`, `…/weihnachten-bio.css` (200), `https://albecabrera.github.io/linguaCode/s/wb/` (200, leitet auf die Rätselseite), `…/weihnachtsgruesse-bio/qr-code/` (200) und `…/qr-code/weihnachtsgruesse-bio-qr.png` (200, 35123 Bytes), Katalog unter `?intro` mit der Karte „Weihnachtsgrüße Bio 🧬🎄“. Live-Browser-Smoke gegen die öffentliche URL (Playwright, 390 × 844): Titel, 42 Helix-Lichter, 32 Schneeflocken, falsche Antwort → freundlicher Hinweis, Mitochondrium → Station 2 mit erstem Botschaftsteil, T A C G → Station 3, Sauerstoff → Geschenk, Botschaft vor dem Antippen verborgen, Antippen → 11 Konfetti- und 11 Schneeflocken-Teilchen, Botschaft im Wortlaut mit „Dein Alberto“, Überlauf 0 px, QR-Feld = Kurzlink, PNG 1640 × 1640, Kurzlink leitet auf die Rätselseite, keine Konsolenfehler.
