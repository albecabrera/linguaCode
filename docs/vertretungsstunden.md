# Vertretungsstunden · Schach-Turnier

Statischer Schülerbereich für Vertretungsstunden: Schach gegen den Computer, Schach zu zweit am Gerät und ein Turnier mit manueller oder zufälliger Paarung, Ladder, Fortschritt und Trostsprüchen. Läuft vollständig auf GitHub Pages, ohne Server, ohne Anmeldung und ohne Übertragung.

## Aufbau

- `pages/vertretungsstunden/` — Einstieg `index.html` mit `app.mjs`, `style.css`, `game.css`.
- `index.html` liefert die Hülle: linke Navigationsleiste (`Start`, `Turnier`, `Teilen`), `Vollbild`-Schalter und `<main id="app">` für die Ansichten.
- `chess.mjs` — abhängigkeitsfreie Schachregeln (legale Züge, Rochade, en passant, Umwandlung, Schach, Matt, Patt, Remis, FEN, SAN).
- `ai.mjs` — Computergegner mit den Stufen `easy`, `medium`, `hard` (Minimax mit Alpha-Beta, Material- und Feldbewertung).
- `tournament.mjs` — reine Turnierlogik: Spieler (nur Spitznamen), Zufalls- oder Handpaarung, Freilos, Sieg- oder Zeitlimit, Rangliste mit Aufstieg, Pokalreihenfolge nach Siegen/Remis/Leiter, Turnierumbenennung, Fortschritt, Sprüche, Speichern/Laden.
- `board.mjs`, `game.mjs`, `game.css` — Spielansicht mit großem, touchfreundlichem Brett, Zugliste, Turn-Sprechblase und Spiel-Vollbild. Bei Siegen zeigt der Ergebnisbereich die Nachricht zur nächsten Stufe und eine kurze lokale Konfetti-Regen-Animation; Remis bleiben ohne Konfetti.
- `sound.mjs` — lokale Web-Audio-Töne für Züge, Schach und Spielende mit dauerhaftem Stummschalter.
- `clock.mjs` — reine Uhr-Helfer sowie Match-Uhr für verstrichene Zeit oder Countdown.
- `app.mjs` — Startseite (gegen den Computer, zu zweit, Turnier), Turnier-Setup, kompaktes Turnier-Dashboard, großes Lehrerpanel, QR-Teilen, Sprachumschalter und optionale Turnier-Lobby.
- `lobby.mjs` / `lobby-config.mjs` — HTTP-Polling-Lobby; nur dieses Modul verwendet `fetch`. Ein leerer `LOBBY_URL` lässt den lokalen Ablauf unverändert.
- `i18n.mjs` — vier vollständige, gleichschlüsselige Wörterbücher für Deutsch (Standard), English, Español und Українська; der Sprachumschalter steht in der Seitenleiste, die Auswahl wird unter `linguacode-vertretung-lang` lokal gespeichert.
- Kurzlink: `pages/s/vt/` leitet auf `pages/vertretungsstunden/` um; die Katalogkarte nutzt `data-share="s/vt/"`.

## Gestaltung

Die Oberfläche ist dunkel und premium gehalten, angelehnt an die Mitgliederseite von chess.com: Seitenhintergrund `#302e2b`, Panels `#262522`, Karten `#21201d`, Felder/Buttons `#2a2926`, Akzentgrün `#81b64c`, gedämpfte Schrift `#8f8e8d`, Brett in `#ebecd0`/`#739552`.

- Seitenleiste mit Symbol-Kacheln; aktiver Bereich grün hinterlegt.
- Turnier-Dashboard mit Profilkarte (Avatar, Name, Status), zwei Kennzahlen-Karten (`Runde`, `Spieler`), Fortschrittsbalken, Rangliste (führende Zeile grün, Auf-/Abstiegspfeile) und einer großen Rundenanzeige fürs Smartboard: jedes Brett zeigt Nummer, beide Spitznamen, Status und die erreichbaren Spiel-/Ergebnisaktionen; die Zusammenfassung nennt beendete Partien und Freilose.
- Das **Lehrerpanel** öffnet sich über die Seitenleiste. Es zeigt Turniername, Runde und Fortschritt, ein großes Podium, den vollständigen Stand, alle Bretter mit Start-/Ergebnisaktionen, eine steuerbare Rundenuhr (∞, 5, 10, 15 oder 30 Minuten) und die manuelle Paarungsverwaltung. Der laufende Turniername lässt sich dort ändern und speichern. Entschiedene Partien können dort über **Korrigieren** berichtigt werden; `correctResult` passt Ergebnis, Spielstand und Rangbewegung an. Nach dem letzten Sieg öffnet sich automatisch die **Siegerehrung**; sie ist danach auch vom Dashboard und Lehrerpanel erreichbar. Das Podium zeigt bis zu drei Plätze nach Siegen, dann Remis und zuletzt der aktuellen Leiterposition, inklusive S/U/N und Eispreis für Platz 1.
- Alle Ansichten respektieren `prefers-reduced-motion` und `forced-colors`.
- Mobil (bis 620 px) wird die Seitenleiste zu einer Kopfzeile: Marke + `Vollbild` in Zeile eins, Navigation darunter.

## Bedienung

1. Katalogkarte **Vertretungsstunden · Schach** öffnen oder Kurzlink `/s/vt/` scannen.
2. **Gegen den Computer**: Spitznamen eingeben, Stufe wählen, spielen.
3. **Zu zweit**: zwei Spitznamen, beide spielen abwechselnd am selben Gerät.
4. **Turnier**: Einen eigenen **Turniernamen** eingeben (Standard „Vertretungsstunde“), Modus wählen — „Bis jemand gewinnt“ (Ziel-Sieganzahl) oder „Zeitlimit“ (Minuten) —, Paarung zufällig oder selbst zusammenstellen, Spitznamen eintragen oder zufällig erzeugen.
5. Das Turnier läuft auf dem Gerät, auf dem es gestartet wurde (z. B. Smartboard oder Lehrer-Laptop). Der Turniername steht bei jeder Turnierpartie über dem Brett und bleibt auch im Vollbild sichtbar. Nach jeder Partie rückt der Sieger einen Platz in der Leiter nach oben; der Ergebnisbildschirm nennt Gewinner oder Remis und zeigt den nächsten Gegner.
6. Das Lehrerpanel ist die große Steueransicht für die Lehrkraft. Dort können laufende Partien gestartet, Siege/Remis direkt verbucht, falsche Ergebnisse korrigiert, Paarungen manuell zusammengestellt und die Rundenuhr kontrolliert werden. In der zufälligen Paarungsart wird die nächste Runde automatisch gelost und gespeichert, sobald alle Partien der laufenden Runde beendet sind. Der Ergebnisbildschirm nennt für jeden Spieler groß den nächsten Gegner (`Ada → Cem`) und listet die neue Runde. Bei laufender Runde sowie in der manuellen Paarungsart steht „Nächster Gegner folgt“; die Lehrkraft stellt die nächste manuelle Runde im Dashboard zusammen. Ist das Turnier beendet, wird der Turniersieger angezeigt.
7. Im Spiel zeigt eine Sprechblase über dem Brett, wer am Zug ist; bei Schach und Spielende wird der passende Status angezeigt. Nach einem Sieg liest der Gewinner im Ergebnisbereich die Nachricht zur nächsten Stufe und sieht eine einmalige lokale Konfetti-Regen-Animation. Bei Remis gibt es keine Konfetti-Animation; mit `prefers-reduced-motion: reduce` bleibt nur die Nachricht. Alle Texte können über den Sprachumschalter in der Seitenleiste auf Deutsch, Englisch, Spanisch oder Ukrainisch gestellt werden. **Vollbild** (mit Zugliste rechts), **Ton an/Ton aus** und ein Match-Limit von ∞, 5, 10, 15 oder 30 Minuten lassen sich wählen. Ohne Limit zählt die Uhr hoch; beim Countdown zeigt die Leiste die Restzeit und meldet bei 00:00 „Zeit abgelaufen“, ohne die Partie automatisch zu beenden. **Neustart** setzt die Uhr zurück.

## Turnier-Lobby und Serverbetrieb

Wenn `pages/vertretungsstunden/lobby-config.mjs` eine PHP-URL enthält, kann die Lehrkraft im Lehrerpanel eine Lobby erzeugen. Der Button **Turnierlink** zeigt den Link und einen lokalen QR-Code. Schüler öffnen ihn mit `?room=CODE`, wählen einen eindeutigen Spitznamen und sehen nach dem Start alle zwei Sekunden ihre eigene Paarung. Die Lehrkraft sieht die Anmeldungen live, startet alle Spiele gemeinsam und beendet Runden manuell oder nach Ablauf der Rundendauer; neue Paarungen werden automatisch veröffentlicht.

Für die Bereitstellung `server/vertretungsstunden-lobby.php` und den Ordner `server/data/` auf denselben PHP-Webspace hochladen. `server/data/` muss für PHP beschreibbar sein. Die Anwendung bleibt statisch; die API nutzt JSON-POSTs (`create`, `join`, `state`, `update`) und löscht Räume nach zwölf Stunden Inaktivität. Lokaler Test: `php -S 127.0.0.1:8099 -t server`.

## Datenschutz

- Es werden ausschließlich Spitznamen gespeichert (2–16 Zeichen, eindeutig). Keine echten Namen, keine E-Mail-Adressen, keine Konten.
- Ohne konfigurierte Lobby gibt es keine Netzwerkanfragen; Spielstände liegen nur im `localStorage` (`linguacode-vertretung-v1`). Mit konfigurierte Lobby sendet das Lobby-Modul Spitznamen, Spieler-IDs und Paarungsstatus an den von der Lehrkraft konfigurierten Server. Schachzüge und lokale Spielstände werden nicht übertragen.
- `fetch` ist ausschließlich in `lobby.mjs` erlaubt; `WebSocket`, `EventSource` und `XMLHttpRequest` werden nicht verwendet.
- QR-Codes werden lokal im Browser erzeugt.

## Grenze der statischen Fassung

GitHub Pages liefert nur statische Dateien. Deshalb gibt es keinen geräteübergreifenden Live-Spielstand: Das Turnier läuft auf einem Gerät (Smartboard/Lehrer-Gerät), während der Kurzlink bzw. QR-Code den Bereich auf jedem Schüler-Gerät öffnet (dort gegen den Computer, zu zweit oder als eigenes lokales Turnier). Für eine zentrale Live-Lobby wäre ein PHP-Backend auf dem Lehrerhost nötig.

## Prüfung ohne Build

```bash
node scripts/verify-vertretungsstunden-chess.mjs
node scripts/verify-vertretungsstunden-tournament.mjs
node scripts/verify-vertretungsstunden-clock.mjs
node scripts/verify-vertretungsstunden-routes.mjs
node scripts/verify-vertretungsstunden-lobby.mjs
node scripts/verify-vertretungsstunden-i18n.mjs  # vier vollständige Wörterbücher, Fallback, Interpolation und Persistenz
```
