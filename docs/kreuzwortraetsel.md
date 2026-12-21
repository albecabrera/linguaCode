# Kreuzworträtsel ESG Bonn

Eigenständige Seite im Katalogbereich **Vertretung**: ein Kreuzworträtsel, dessen Antworten alle von der Schulhomepage [www.esgbonn.de](https://www.esgbonn.de/) stammen. Kurzlink `https://albecabrera.github.io/linguaCode/s/kw/` (leitet auf `pages/kreuzwortraetsel/`), Katalogkarte **Kreuzworträtsel ESG Bonn**.

Die Seite steht bewusst für sich und ist nicht Teil des Schach-Moduls `pages/vertretungsstunden/`: eigenes Gerüst, eigenes Wörterbuch, eigene Dateien.

## Aufbau

- `pages/kreuzwortraetsel/index.html` — Seitengerüst mit Marke, Sprachumschalter, `<main id="app">`, lokalem QR-Generator und `app.mjs`.
- `app.mjs` — Einstieg: mountet die Ansicht, setzt Dokumenttitel und Sprachumschalter (de, en, es, uk).
- `i18n.mjs` — vier vollständige Wörterbücher mit identischen Schlüsseln (`kreuzwort.*`), Standard Deutsch, Auswahl unter `linguacode-kreuzwort-lang`.
- `kreuzwort-data.mjs` — 24 Antworten mit Frage, Quelle (`startseite`, `leitbild`, `impressum`) und drei **Aufträgen** zu je acht Fragen; elf Antworten sind markiert und liefern je einen Buchstaben des Satzes `ICHDANKEDIR` („Ich danke dir“).
- `kreuzwort.mjs` — reine Logik ohne DOM und ohne Netz: Raster über `pages/eduplay/crossword.mjs` (deterministisch, 28×28), `entryStatus` (leer/offen/falsch/gelöst), `sentenceProgress` (Lösungsleiste), `orderProgress`/`currentOrder` (Aufträge der Reihe), `serializeKreuzwortState`/`parseKreuzwortState`.
- `kreuzwort-view.mjs` — Raster, Bildschirmtastatur, Auftragsliste, Lösungsleiste, Fortschritt „Auftrag x von 3“, Neustart und das Abschlussbild: der Satz **„Ich danke dir“** erscheint Buchstabe für Buchstabe, darunter Kurzlink und lokal erzeugter QR-Code.
- `kreuzwort.css` — helle, elegante Optik in den Markenfarben der Schule (`#2563EB`, `#0B1120`, `#C94F35`), Schrift Poppins (nur lokal, kein Web-Font).
- `bg/kopf.jpg` und `bg/startseite.jpg` — mit Playwright eingefrorene Bilder der Schulhomepage (Kopfzeile scharf, Bildfläche stark verwischt, damit keine Personen erkennbar sind). Sie liegen im Modul, damit zur Laufzeit keine externe Anfrage nötig ist.

## Bedienung

1. Katalogkarte **Kreuzworträtsel ESG Bonn** öffnen oder Kurzlink `/s/kw/` scannen.
2. Kästchen anklicken (zweiter Klick wechselt die Richtung) oder eine Frage anklicken, dann tippen oder die Bildschirmtastatur benutzen. Pfeiltasten bewegen, `Enter` springt zur nächsten offenen Frage, `Löschen` entfernt Buchstaben.
3. Drei Aufträge werden nacheinander freigeschaltet; gelöste Fragen zeigen ein Häkchen und ihre Quelle auf esgbonn.de.
4. Die elf markierten Antworten füllen die Lösungsleiste. Sind alle Aufträge gelöst, erscheint der Satz „Ich danke dir“ mit Kurzlink und QR-Code.

## Datenschutz

- Keine Anmeldung, keine Übertragung, kein `fetch`, `WebSocket`, `EventSource` oder `XMLHttpRequest`.
- Der Fortschritt liegt ausschließlich im `localStorage` (`linguacode-vertretung-kreuzwort`), die Sprache unter `linguacode-kreuzwort-lang`.
- QR-Codes werden lokal im Browser erzeugt.

## Prüfung ohne Build

```bash
node scripts/verify-kreuzwortraetsel.mjs  # Raster, Satz „Ich danke dir“, Aufträge, Logik, eigene Seite, Datenschutz, Doku
node scripts/verify-vertretungsstunden-routes.mjs  # Schach-Modul bleibt unberührt
```
