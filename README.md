# LinguaCode

Selbst gehostete, datensparsame Plattform für interaktive Übungen in Spanisch und Informatik.

## Start (lokal)



```bash
php -S localhost:8091 -t public public/router.php
```

Die SQLite-Datenbank wird beim ersten Aufruf unter `data/linguacode.sqlite` angelegt. Lehransicht: `http://localhost:8091/`; veröffentlichte Übungen werden über ihre Freigabe-URL geöffnet.

## Öffentliche Schülerseite (GitHub Pages)

Alle Schülerübungen werden als reine statische Seite unter [https://albecabrera.github.io/linguaCode/](https://albecabrera.github.io/linguaCode/) veröffentlicht. Der Workflow `.github/workflows/deploy-automaten.yml` veröffentlicht dabei ausschließlich `pages/`; PHP-Code, SQLite-Datenbank und Lehrbereich bleiben auf dem eigenen Server.

Die Seite enthält nur öffentliche Übungen und keine Schülerdaten. Änderungen an `pages/` werden nach einem Push auf `main` automatisch veröffentlicht.

Die meisten bisherigen Freigaben verwenden kurze Pages-Pfade (`/s/a/`, `/s/z/` usw.); der KI-WP8-Kurs nutzt die stabile öffentliche Route `/ki8/`. Dadurch entstehen keine `localhost`-Links. Noch nicht als statische Schülerübung veröffentlichte Dashboard-Entwürfe erhalten bewusst keinen fehlerhaften öffentlichen Link.

## Startseite · Fachkompass

- `pages/index.html` lädt nur `assets/fachkompass.css`, `assets/catalog.js` (Filter, Kartencover, Übergang), `assets/site.js` (Teilen) und `assets/stage.js` (Buchstaben-Animation im Kopfbereich). `assets/site.css` gehört zu den Übungsseiten.
- Neue Karte: Cover-Paar in `COVERS` in `assets/catalog.js` ergänzen (Schlüssel = `href` der Karte). Karten mit eigener Vorschaugrafik brauchen keins.
- Schrift Recursive liegt lokal unter `assets/fonts/` (SIL OFL 1.1), keine externen Anfragen. `prefers-reduced-motion` schaltet alle Bewegungen ab.
- Prüfung ohne Build: `node scripts/verify-fachkompass.mjs`, `node scripts/verify-fachkompass-browser.mjs`.

## Fuchs-Intro

- `pages/intro/`: Schulhof und Fuchs sind eine gezeichnete SVG-Szene (`scene.js`, Maße in Metern, eine gemeinsame Perspektive), `intro.js` spielt sie als eine Kamerafahrt ab. Zeitpunkte stehen gesammelt in `T`.
- Einzelbild ansehen: `intro/?t=6.9` hält den Film bei 6,9 Sekunden an. Bei `prefers-reduced-motion` erscheint nur das fertige Bild ohne automatische Weiterleitung; die Startseite leitet dann gar nicht erst zum Intro.
- Prüfung ohne Build: `node scripts/verify-intro-browser.mjs [chromium|firefox|webkit]`.

## Gemeinsame Oberfläche der Übungen

- `pages/assets/exercise.css` und `exercise.js` geben 22 Übungen Fachfarbe, Schrift, Antwort-Reaktionen und den Übergang aus dem Katalog. Die Spiellogik bleibt in der jeweiligen Übung.
- Einbinden: `data-tone="Mathematik"` (Fach) und `data-skin="light|arcade|dark"` am `<html>`-Element, beide Dateien am Ende von `<head>`. Ohne `data-skin` bleibt das eigene Aussehen erhalten.
- `exercise.js` reagiert auf Klassen wie `correct`, `incorrect`, `finish-card`; neue Übungen brauchen dafür keinen eigenen Code.
- Prüfung ohne Build: `node scripts/verify-exercise-layer-browser.mjs [chromium|firefox|webkit]`.

## UV Künstliche Intelligenz · WP Informatik 8

Die Karte steht im öffentlichen Katalog unter **Informatik**. Sie öffnet alle sechs Module mit 18 interaktiven Unterrichtsstunden, automatisch erklärten Auswahlaufgaben und Partnerarbeitsphasen. Antworten gelten nur für die offene Seite; es gibt weder Konto noch gespeicherten Lernstand oder einen geschützten Lehrerbereich. Original-PDFs und Lehrerlösungen sind nicht Teil der öffentlichen Ausgabe.

Lokale Prüfung ohne Build: `node scripts/verify-ki-wp8-public.mjs`, `node scripts/verify-ki-wp8-public-release.mjs` und die zehn Modul-/UI-Prüfungen für die Module 2–6. Der öffentliche Kurslink ist `https://albecabrera.github.io/linguaCode/ki8/`; die stabile Route führt zur Kursübersicht, während `/ki8/modul-1.html` unverändert direkt erreichbar bleibt. Veröffentlichung erfolgt ausschließlich über den bestehenden Pages-Workflow bei einem Push auf `main`.

## Bruch-Quest · Mathematik Klasse 6

- Öffentliche Schülerübung `/brueche/`, verlinkt im Mathematik-Katalog. Vier Stufen von fairer Teilung und Brucharten über Vergleich/Erweitern/Kürzen zu gleichnamigen und ungleichnamigen Rechenaufgaben.
- Die originale Blockwelt animiert Bewegung, Loot und Wächterkampf anhand richtiger Antworten. Hell-/Dunkelmodus, optionaler Ton und Fortschritt ausschließlich in der Browser-Sitzung; keine Anmeldung oder Übertragung.
- Prüfung ohne Build: `node scripts/verify-brueche.mjs`, `node scripts/verify-brueche-world.mjs`, `node scripts/verify-brueche-ui.mjs`.

## Wichtelwerkstatt · Mathematik Klasse 6

- Öffentliche Katalogkarte für das Modul `pages/wichtelgeschichte/`; Vorlese-Geschichte als Einstieg in Dezimalzahlen (0,2 m und 0,5 m auf einem unbeschrifteten Wichtel-Messstreifen).
- Fünf Szenen im Wortlaut des Smartboard-Screenshots: eingesprochene Aufnahmen (Apple-Stimme „Anna“, `audio/szene1.m4a` bis `szene5.m4a`) mit Szenenwechsel am Ende jeder Aufnahme, Zahlen-Highlights per Audiowiedergabe, Fallback auf Browser-Sprachausgabe mit der natürlichsten deutschen Stimme; klickbarer Messstreifen; keine Übertragung, kein Lernstand.
- Prüfung ohne Build: `node scripts/verify-wichtelgeschichte.mjs`.

## Vertretungsstunden · Schach-Turnier

- Statischer Bereich `pages/vertretungsstunden/`, Katalogkarte unter der Fachauswahl **Vertretung**, Kurzlink `https://albecabrera.github.io/linguaCode/s/vt/` samt QR-Code.
- Open-Source-Schach ohne externe Bibliotheken: gegen den Computer (drei Stufen) oder zu zweit am Gerät, mit vollständigen Regeln (Rochade, en passant, Umwandlung, Matt, Patt, Remis).
- Turnier mit Sieg- oder Zeitlimit, zufälliger oder manueller Paarung, Leiter mit sichtbarem Aufstieg des Siegers, Fortschritt für Turnier und Partien, motivierenden Sprüchen für Verlierer.
- Nur Spitznamen, keine Netzwerkübertragung, Speicherung ausschließlich im Browser. Das Turnier läuft auf dem Gerät, auf dem es gestartet wurde; der QR-/Kurzlink öffnet den Bereich auf jedem Gerät.
- Prüfung ohne Build: `node scripts/verify-vertretungsstunden-chess.mjs`, `node scripts/verify-vertretungsstunden-tournament.mjs`, `node scripts/verify-vertretungsstunden-routes.mjs`.

## Kreuzworträtsel · ESG Bonn

- Eigene Seite `pages/kreuzwortraetsel/` (nicht Teil des Schach-Moduls), Katalogkarte **Kreuzworträtsel ESG Bonn** unter der Fachauswahl **Vertretung**, Kurzlink `https://albecabrera.github.io/linguaCode/s/kw/` samt QR-Code.
- 24 Antworten von [www.esgbonn.de](https://www.esgbonn.de/) in drei Aufträgen; elf markierte Antworten füllen die Lösungsleiste und ergeben am Ende den Satz **„Ich danke dir“**.
- Helle, elegante Optik in den Schulfarben; die Startseite der Schule liegt als eingefrorene, lokal gespeicherte Hintergrund-Ebene darunter (keine externe Anfrage zur Laufzeit), leichte Animationen und Übergänge.
- Fortschritt, Bildschirmtastatur, Neustart und Sprachumschalter (de/en/es/uk) rein lokal im Browser; am Ende erscheinen Kurzlink und QR-Code.
- Prüfung ohne Build: `node scripts/verify-kreuzwortraetsel.mjs`.

## Weihnachtsgrüße Bio 🧬🎄 · Das Geheimnis der Weihnachts-DNA

- Eigene Seite `pages/weihnachtsgruesse-bio/` (eigenständig, nicht Teil eines anderen Moduls), Katalogkarte **Weihnachtsgrüße Bio 🧬🎄** unter der Fachauswahl **Vertretung**, Kurzlink `https://albecabrera.github.io/linguaCode/s/wb/` samt QR-Code; die Seite selbst liegt unter `https://albecabrera.github.io/linguaCode/weihnachtsgruesse-bio/`.
- Kleines digitales Weihnachts-Escape-Game (ca. 2–3 Minuten): Zellbiologie (Mitochondrium), Genetik (komplementärer DNA-Strang T – A – C – G über anklickbare Basen) und Fotosynthese (Sauerstoff); nach jedem Rätsel wird ein Teil der geheimen Botschaft freigeschaltet, am Ende öffnet Antippen des Geschenks die persönliche Weihnachtsbotschaft.
- Dunkelgrünes, goldenes Weihnachtsdesign mit sanftem Schneefall, animierter DNA-Doppelhelix mit Weihnachtslichtern, Fortschrittsanzeige über drei Stationen und `prefers-reduced-motion`; ohne Anmeldung, ohne Speicherung und ohne Zeitlimit.
- QR-Code-Verwaltung außerhalb des Rätselablaufs unter `pages/weihnachtsgruesse-bio/qr-code/`: zeigt den QR-Code des Kurzlinks, lädt die druckfertige PNG-Datei `weihnachtsgruesse-bio-qr.png` (1640 × 1640 px) herunter, erzeugt ein SVG (schwarz auf weiß) und kopiert den Direktlink. Die PNG-Datei wird deterministisch erzeugt mit `node scripts/generate-weihnachtsgruesse-bio-qr.mjs`.
- Prüfung ohne Build: `node scripts/verify-weihnachtsgruesse-bio.mjs` (Struktur, Daten, QR, Katalogkarte) und `node scripts/verify-weihnachtsgruesse-bio-browser.mjs` (Playwright-Durchlauf aller Rätsel, Animationen, Links und der mobilen Darstellung).

## Mathe-Weihnachtsgrüße · Die Formel der Dankbarkeit

- Eigene Seite `pages/mathe-weihnachtsgruesse/` (eigenständig, nicht Teil eines anderen Moduls), Katalogkarte **Mathe-Weihnachtsgrüße** unter der Fachauswahl **Vertretung**, Kurzlink `https://albecabrera.github.io/linguaCode/s/wg/` samt QR-Code; die Seite selbst liegt unter `https://albecabrera.github.io/linguaCode/mathe-weihnachtsgruesse/`.
- Kleines digitales Weihnachts-Escape-Game: Zahlenfolge (Lösung 32), eindeutig lösbares 4×4-Weihnachts-Sudoku und ein Geheimcode, der auf **DANKE** führt; danach ein animiertes Geschenk mit der persönlichen Weihnachtsbotschaft.
- Dunkelblaues, goldenes Design mit dezentem Schneefall, leuchtenden Sternen, mathematischen Symbolen und Fortschrittsanzeige über drei Stationen; `prefers-reduced-motion` wird berücksichtigt, ohne Anmeldung, ohne Speicherung und ohne Zeitdruck.
- QR-Code-Verwaltung außerhalb des Rätselablaufs unter `pages/mathe-weihnachtsgruesse/qr-code/`: exportiert den QR-Code des Kurzlinks als PNG in Druckauflösung und als SVG (schwarz auf weiß) und kopiert den Direktlink.
- Prüfung ohne Build: `node scripts/verify-mathe-weihnachtsgruesse.mjs`.

## Simple Past · Englisch

Der Trainer unter `pages/simple-past/` verwendet ausschließlich die Verben der bereitgestellten Wörterliste (S. 292–293). Er bietet große Lernkarten und ein bildschirmfüllendes Spiel mit optionalen Tipps; beim Verb `be` zählt nur `was / were` als richtige Antwort. Fehlerübersicht und Wiederholung bleiben im aktuellen Browser-Tab; es gibt keine Übertragung oder dauerhafte Speicherung. Der Kurzlink `https://albecabrera.github.io/linguaCode/s/sp/` und der QR-Code im Katalog und auf der Übungsseite zeigen auf den Trainer. Prüfungen ohne Build: `node scripts/verify-simple-past.mjs`, `node scripts/verify-simple-past-study.mjs`, `node scripts/verify-simple-past-ui.mjs`.

## privat · Informatik-Weihnachtsrätsel (Kreuzworträtsel + Sudoku)

- Eigene Seite `pages/privat/` (eigenständig, nicht Teil eines anderen Moduls), Katalogkarte **privat** unter der Fachauswahl **Vertretung**, Kurzlink `https://albecabrera.github.io/linguaCode/s/pv/` samt QR-Code; die Seite selbst liegt unter `https://albecabrera.github.io/linguaCode/privat/`.
- Kombination aus Kreuzworträtsel und 4×4-Sudoku zur Informatik der Sekundarstufe I: neun Begriffe aus Geschichte der Informatik, Verschlüsselung, KI und Programmierung. Die vier markierten Kreuzworträtsel-Felder tragen die Zahlen 1–4; die Lösung des Sudokus bestimmt ihre Lesereihenfolge und ergibt das Codewort **LIEB**.
- Sind beide Rätsel geknackt, erscheint die persönliche Weihnachtsbotschaft, zuerst mit Konfetti-Regen, danach mit Herzen; dunkelgrünes, goldenes Weihnachtsdesign mit Schneefall, Sternen und `prefers-reduced-motion`.
- Fortschritt, Bildschirmtastatur für das Sudoku, Neustart und alle Eingaben bleiben rein lokal im Browser; keine Anmeldung, keine Speicherung, keine Übertragung.
- QR-Code-Verwaltung außerhalb des Rätselablaufs unter `pages/privat/qr-code/`: PNG in Druckauflösung, SVG (schwarz auf weiß) und Kopieren des Direktlinks.
- Prüfung ohne Build: `node scripts/verify-privat.mjs`.

## Öffentlicher PHP-Host und Kurzlinks

Der Lehrerbereich benötigt PHP und SQLite und wird daher **nicht** über GitHub Pages bereitgestellt. Auf dessen öffentlichem PHP-Host müssen vor dem Deployment diese Umgebungsvariablen gesetzt sein:

```text
LINGUACODE_TEACHER_PASSWORD_HASH=<Passwort-Hash>
LINGUACODE_PUBLIC_URL=https://DEINE-OEFFENTLICHE-DOMAIN
```

`LINGUACODE_PUBLIC_URL` sorgt dafür, dass QR-Codes und Kurzlinks immer die öffentliche Domain verwenden – niemals `localhost`. Für noch kürzere Links kann hier eine eigene kurze Domain eingetragen werden.

## Lehrerzugang

Setze auf dem Server ausschließlich einen Passwort-Hash, niemals ein Klartextpasswort:

```bash
php -r 'echo password_hash("DEIN-SICHERES-PASSWORT", PASSWORD_DEFAULT), PHP_EOL;'
```

Hinterlege das Ergebnis vor einem öffentlichen Plesk-Deployment als Umgebungsvariable `LINGUACODE_TEACHER_PASSWORD_HASH`. Der integrierte lokale PHP-Entwicklungsserver lässt den Lehrerbereich bewusst ohne Anmeldung zu. Das gilt **nur** für `php -S`; auf jedem Webserver bleibt der Lehrerbereich ohne Passwort-Hash gesperrt.

## Prüfung

```bash
php scripts/verify-schema.php
```

Die Prüfung validiert die SQLite-Tabellen sowie die Fremdschlüssel-Löschung von Inhalten und Freigabe-Links.

## Phase 1

- Lehr-Dashboard mit Anlegen, Bearbeiten, Aktivieren und Deaktivieren
- strukturierte Inhalte als JSON
- anonyme öffentliche Freigabe-Links mit QR-Code
- responsive Quiz-Engine als Referenz für weitere Engines

Die JSON-Formate der vier Engines stehen in [`docs/content-formats.md`](docs/content-formats.md).

Das Java-Lab für Informatik EF/Q1/Q2 ist unter `/java` integriert. Architektur und Betrieb stehen in [`docs/java-lab.md`](docs/java-lab.md). Die sichere Java-Ausführung bleibt standardmäßig deaktiviert, bis ein administrativ geprüfter Docker-Runner eingerichtet ist.

Es werden keine Schülernamen oder Logins gespeichert. `exercise_sessions` ist für eine spätere, pseudonyme Fortschrittsauswertung vorbereitet.

## Informatik · Minecraft Adventures · Klasse 7–10

- Öffentliche Abenteuer-Auswahl unter `/minecraft-adventures/`, verlinkt aus dem Schülerkatalog. Kurzlink `/s/w/` und QR-Code führen zur Auswahl; jede Adventure bietet zusätzlich einen QR-Code für die direkte Code.org-Unit.
- Reihenfolge nach der didaktischen Einschätzung des Nutzers: Minecraft Designer (Leicht–Mittel; Ereignisse, Wiederholungen, Zufall), Voyage Aquatic (Mittel; Schleifen, Bedingungen), Hero’s Journey (Mittel–Schwer; Schleifen, Funktionen, Fehlersuche). Keine offizielle Code.org-Rangliste.
- Aquatic Level 1 bleibt als direkter Einstieg innerhalb von Voyage Aquatic erhalten. Hero’s Journey bietet zusätzlich einen direkten Level-1-Start und den Hinweis auf den Diamond Path.
- Es ist keine LinguaCode-Anmeldung erforderlich; die Adventure-Inhalte werden extern von Code.org bereitgestellt.
- Prüfung ohne Build: `node scripts/verify-minecraft-adventures.mjs`, `node scripts/verify-ki-catalog.mjs`, `node scripts/verify-ki-wp8-public.mjs`.

## Computerführerschein · Informatik Klasse 6

- Öffentliche Katalogkarte für das eigenständige Modul `pages/computerfuehrerschein/`; lokal über `/computerfuehrerschein/` erreichbar.
- Sichere Windows-11-Simulation zum Klicken, Schreiben, Speichern und Organisieren mit lokalem Lernstand; echte Dateien werden nicht verändert.
- Prüfung ohne Build: `node scripts/verify-computerfuehrerschein.mjs`.

## Java-Interaktiv · Informatik Oberstufe

- Neues eigenständiges Modul: `/java-interaktiv/`, öffentlicher Pages-Kurzlink `s/j/`. Das bestehende Java-Lab bleibt unverändert.
- 78 Karten aus `pages/java-interaktiv/cards.md`, zwölf Themen-Sets, individuelle Auswahl, Mischen, Lernmodus und vergrößerter Lehrermodus. Antworten bleiben zunächst verborgen.
- Quiz: sechs redaktionell hinterlegte Multiple-Choice-Fragen mit jeweils drei Distraktoren; alle anderen Fragen nutzen Selbsteinschätzung.
- Sechs begrenzte Simulationen: Array-Summe, Fakultät (0–7), lineare Suche, Bubble-Sort-Schritte, Stack/Queue, Suchaufwand. Kein beliebiger Java-Code wird ausgeführt.
- Lernstand ausschließlich lokal im Browser (`linguacode-java-cards-v1`), ohne Namen oder Serverübertragung. Fehlender Speicherzugriff blockiert das Lernen nicht.
- Bedienung per großen Touch-Schaltflächen, Tab, Pfeiltasten und Leertaste. Die Simulationen ersetzen keinen Java-Compiler; Originalbeispiele bleiben unverändert.

Prüfung ohne Build:

```bash
node scripts/verify-java-interaktiv.mjs
node scripts/verify-java-interaktiv-ui.mjs
php scripts/verify-java-lab.php
```

Der DOM-Test prüft Bedienlogik, nicht Browserlayout oder echte iPad-/Smartboard-Geräte.
