# Das magische Weihnachtsdorf

Interaktiver Klassenkalender für die Jahrgänge 6 und 7. Vom **1. bis 22. Dezember 2026** öffnet an jedem Schultag ein Haus. Es zählt die Ortszeit in Berlin, nicht die im Browser eingestellte Anzeigezeitzone. Frühere Missionen bleiben erreichbar. Die Freigabe ist für den Unterricht gedacht, kein Zugriffsschutz gegen eine verstellte Geräteuhr.

## Im Klassenraum starten

1. Im Stammverzeichnis des **Kalender-Arbeitsbaums** ausführen:
   ```sh
   python3 -m http.server 8891 --bind 127.0.0.1 --directory pages
   ```
2. `http://127.0.0.1:8891/weihnachtskalender/` öffnen. Ein lokaler HTTP-Server ist für die ES-Module erforderlich; die HTML-Datei nicht per Doppelklick öffnen.
3. Für die Unterrichtsvorbereitung `?teacher=1` an die Kalenderadresse anhängen. Die Vorschau ist kein Passwortschutz. Auf einem gemeinsam genutzten Gerät vor dem Unterricht wieder zur normalen Adresse wechseln.

Die 16 Termine im Dezember: **01, 02, 03, 04 · 07, 08, 09, 10, 11 · 14, 15, 16, 17, 18 · 21, 22**. Am Wochenende öffnet kein neues Haus. Zeitkritische Spiele sollten vor dem Unterricht auch auf dem verwendeten Smartboard erprobt werden.

## Hosting

Der Kalender läuft statisch. `pages/weihnachtskalender/` mit seinen Unterordnern unverändert auf einen Webserver kopieren, der `.mjs` als JavaScript ausliefert. Bei GitHub Pages ist `pages/` das Veröffentlichungsartefakt des Projekts. Relative Modul- und Medienpfade beibehalten, auch unter `/<repository>/`. Es sind weder Datenbank noch serverseitiger Code oder API-Schlüssel erforderlich.

## Architektur und Bearbeitung

Die Fachlogik zur Terminprüfung bleibt in `app.mjs`: `EPISODE_SCHEDULE` definiert die Schultage, `berlinDateKey()` berechnet das Datum in `Europe/Berlin`. Interne Episoden-IDs bleiben dreistellig (`001`–`016`); sie sind **keine** Kalenderdaten. Beispiel: `005` ist der 7. Dezember.

| Missionen | Modul | Inhalte |
|---|---|---|
| 001–004 | `episodes/games-a.mjs` | Geschichte, Schneeballspiel, Lach-Challenge, Werkstatt-Escape |
| 005–008 | `episodes/games-b.mjs` | Musikquiz, Wintertiere, Gehirnjogging, Geschenkefänger |
| 009–012 | `episodes/games-c.mjs` | Tanz, Wichtelcode, Winterexperiment, Adlerauge |
| 013–016 | `episodes/games-d.mjs` | Kreativwerkstatt, Klassenbattle, Glücksrad, Finale |

Jede Gruppe exportiert `missions`. Ein Eintrag enthält `id`, `title` und `render(root, context)`. Die Renderfunktion erhält ihren eigenen Inhaltsbereich und gibt eine Aufräumfunktion für Timer, Animationen und Event-Listener zurück. Spielstände nicht direkt in einer Mission schreiben: Ergebnisse über den Host melden. So bleibt die Belohnungslogik beim erneuten Spielen zentral. Die Vorgängermodule `episodes/early.mjs` und `episodes/late.mjs` bleiben als eigenständige Implementierungen erhalten.

## Datenschutz und Medien

Kein Schülerkonto erforderlich. Lokaler Fortschritt gehört zum Browserprofil und zur Hosting-Adresse. Ein anderes Gerät, Privatmodus oder das Löschen der Website-Daten kann einen anderen oder leeren Spielstand ergeben. Niemand muss einen Namen für eine Bestenliste angeben. Eigene Unterrichtsmedien nur verwenden, wenn die nötigen Rechte vorliegen. Externe Designreferenzen sind keine Quelle für automatisch nachgeladene Grafiken, Musik oder Videos.

### Gestaltungsvorbilder (keine eingebundenen Fremdassets)

- [Codrops: CubesAdventCalendar](https://github.com/codrops/CubesAdventCalendar): räumliche Tür → Inhalt als Vorbild für den Übergang. Die [Demo](https://tympanus.net/Development/CubesAdventCalendar/) ließ sich bei der Recherche nicht direkt abrufen (HTTP 403). Keine Übernahme des Quellcodes oder der separat kreditierten Illustrationen.
- [Tehes](https://github.com/Tehes/advent-calendar): Datumsfreigabe, Wiederöffnen und Escape als Bedienideen. Die dortigen Illustrationen sind nicht zur Weiterverwendung freigegeben.
- [zwings](https://zwings.itch.io/advent-calendar): kurze, unterschiedliche Spiele und gemeinsame Sammelziele. Keine Übernahme von Template oder Medien; die kostenlose Demo ist keine freie Medienlizenz.
- [FredCoddy](https://github.com/FredCoddy/advent_calendar): Ereignisse und Schnee als Einstieg in die Interaktion; keine Übernahme von Bibliotheken oder Grafiken.

Die Dorfillustrationen liegen als eigene SVG-Dateien unter `assets/village/`. Für eine weitere Veröffentlichung fremder Fotos oder Audioaufnahmen sind gesonderte Rechte nötig. Die Anwendung lädt keine Medien von den genannten Referenzseiten nach.

## Unterrichtssteuerung und Spielstand

Fünfmal das Dorflogo aktivieren oder `?teacher=1` aufrufen. Ein simuliertes Datum dient zur Vorbereitung; für den echten Unterricht die Vorschau verlassen. Im Lehrermodus können Zeitdruck, Intro, Schnee und Bewegung angepasst werden. Normaler Ton erfordert eine bewusste Aktivierung. Die Spiele erzeugen ihre Musik und Effekte lokal.

`village.mjs` zeichnet die Szene, `village-app.mjs` verbindet die Häuser mit den nachgeladenen Spielen. `village-audio.mjs` steuert die Tonwiedergabe, `village-state.mjs` die Sterne und persönlichen Bestwerte. Reguläre Sterne (höchstens 48) und Bonussterne werden getrennt gezählt. Wer eine Mission wiederholt, kann sein Ergebnis verbessern; dieselben regulären Sterne werden nicht mehrfach gutgeschrieben.

## Tests ausführen

Aus dem Kalender-Arbeitsbaum, ohne Build:

```sh
for f in scripts/verify-village-{scene,host,games-a,games-b,games-c,games-d}.mjs; do node "$f" || exit 1; done
```

Für Browserprüfungen zuerst den lokalen Server starten. Dann `PLAYWRIGHT_MODULE` auf eine installierte Playwright-Version setzen und `node scripts/verify-village-browser.cjs` ausführen. Über `VILLAGE_URL` kann eine Installation in einem anderen Unterverzeichnis geprüft werden. `VILLAGE_SCREENSHOT_DIR` legt den Ausgabeordner für die Screenshots fest. Browserwerkzeuge sind ausschließlich Entwicklungswerkzeuge und werden nicht mit der Webseite ausgeliefert.

### Ergebnis der Browserprüfung

Stand `1f516f5`: Chromium, Firefox und WebKit bestanden den automatisierten Rundgang durch alle 16 Häuser. Geprüft wurden zwei Desktopgrößen, Tablet im Hoch- und Querformat, Smartphone, Datumsgrenzen vor dem Start und am Wochenende sowie Lehrermodus und reduzierte Bewegung nach dem Neuladen. Screenshots: `artifacts/village-browser/` im Arbeitsbaum. Die Geräte wurden emuliert; dies ist kein Test an einem physischen Smartboard. Der Rundgang prüft das Öffnen und Schließen, nicht das vollständige Durchspielen jeder Mission in jedem Browser.
