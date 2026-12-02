# MISSION FITNESS
Branch: `feature/spiele-bereich` · Delivery: ask-on-risk · Tests: Node and browser checks; no post-change builds (project rule).
Forecast: >400 authored lines; work-unit boundaries will be recorded here.

## Specs
- S1: „Erstelle eine neue Lernkarte“; „Kategorie: Sport“, „Zielgruppe: Q2“, „Dauer: 40 Minuten“, „Kennzeichnung: Escape-Room“.
- S2: „Implementiere die Anwendung tatsächlich im Repository. Erstelle nicht lediglich ein Konzept oder einen statischen Prototyp.“
- S3: „Die Missionen werden grundsätzlich nacheinander freigeschaltet.“ „Jede erfolgreich abgeschlossene Mission liefert eine Ziffer des sechsstelligen Sicherheitscodes.“
- S4: „Der Countdown beginnt erst beim Spielstart.“ „Berechne die verbleibende Zeit anhand eines gespeicherten Startzeitpunkts.“ „Bei Zeitablauf erscheint eine Abschlussübersicht.“
- S5: „Maximal erreichbare reguläre Punktzahl: 600 Punkte.“ „Jede Mission besitzt maximal 100 Punkte.“ „Jede Mission erhält maximal zwei gestufte Hilfestellungen.“
- S6: „Entwickle eine Drag-and-drop-Aufgabe.“ „Interaktiver Energiegenerator“ „Superkompensation“ „interaktive Wochenübersicht mit verschiebbaren Trainingskarten“ „Pre-Workout“ „Post-Workout“ „Regenerationsplan“ „Der Raum der Fitnessmythen“. „Die Lernenden müssen zusätzlich bei ausgewählten Aussagen eine Begründung angeben oder aus verschiedenen Begründungen auswählen.“ „Die Teilnahme ist freiwillig und beeinflusst den Spielerfolg nicht.“ „Erlaube mehrere fachlich sinnvolle Kombinationen.“ „Berücksichtige wissenschaftlich korrekt, dass Energiesysteme gleichzeitig zusammenwirken und ihre relativen Anteile variieren.“ „Kennzeichne die Simulation deutlich als vereinfachtes didaktisches Modell und nicht als exakte physiologische Messung.“
- S11: „Bei Zeitablauf sollen die Lernenden nicht vollständig ausgesperrt werden. Sie können die noch fehlenden Aufgaben anschließend in einem Übungsmodus ohne reguläre Spielwertung betrachten.“ „Die Lehrkraft kann im Lehrermodus zwischen 30, 35 und 40 Minuten wählen.“ „Bereits abgeschlossene Räume können erneut betrachtet werden, ohne zusätzliche Punkte oder Codeziffern zu vergeben.“
- S12: „Keine ausschließlich farbabhängige Rückmeldung“; „Tastaturbedienung“; „Alle Aufgaben müssen sowohl mit Maus als auch mit Touchscreen lösbar sein.“ „Sound ist standardmäßig deaktiviert und kann bewusst eingeschaltet werden.“
- S13: „Verwende wissenschaftlich fundierte Informationen aus geeigneten Quellen“; „Verwende ausschließlich fiktive Fallbeispiele.“ „Vermeide: Pauschale Ernährungsempfehlungen … Bodyshaming … Diätzwang … Persönliche Gewichtsbewertungen“.
- S14: „Mission 1 – Das Ernährungslabor“; „Mission 2 – Die Energiezentrale“; „Mission 3 – Das Fitnesslabor“; „Mission 4 – Die Sportlerküche“; „Mission 5 – Die Regenerationskammer“; „Mission 6 – Der Raum der Fitnessmythen“.
- S15: „Kohlenhydrate“, „Proteine“, „Fette“, „Vitamine“, „Mineralstoffe“, „Wasser“, „Ballaststoffe“; „30-Meter-Sprint“, „400-Meter-Lauf“, „30-minütiger Dauerlauf“, „Hochintensive Dance-HIIT-Intervalle“, „90-minütige Radtour“; „Belastungsintensität“, „Belastungsdauer“; „Die Lernenden müssen anschließend zwei Verständnisfragen beantworten.“
- S16: „Die Lernenden stellen aus einer interaktiven Lebensmittelauswahl eine geeignete Mahlzeit zusammen.“ „Die Lernenden stellen eine geeignete Mahlzeit für die Regeneration nach dem Training zusammen.“ „Eine fiktive Schülerin“ „Schläft regelmäßig nur fünf Stunden“ „Hat hohen schulischen Stress“ „Trainiert fast täglich intensiv“.
- S17: „Wissenschaftlich zutreffend“, „Wissenschaftlich nicht zutreffend“, „Nur unter bestimmten Bedingungen zutreffend“.
- S18: „wenn du fertig bist, mach ein commit + build + deploy + push. Denkt daran, dass die Card einen QR-Code und einen Kurzlink wie immer zeigen soll.“
- S7: „Der Code darf nicht allein durch Ausprobieren zum erfolgreichen Abschluss führen. Alle sechs Missionen müssen tatsächlich erfolgreich bearbeitet worden sein.“
- S8: „Entwickle einen separaten Lehrermodus“; „hinterlege konkrete, überprüfbare Quellenangaben im Lehrermodus.“
- S9: „Keine personenbezogenen Daten an externe Dienste übertragen“; „Den Spielfortschritt lokal speichern“; „Verwende relative Asset-Pfade“; „Alternative Bedienung für Drag-and-drop-Aufgaben“; „Berücksichtige prefers-reduced-motion.“
- S10: „Teste die vollständige Anwendung vor Abschluss.“ „Ergänze geeignete Tests für die neue Spiellogik.“ „Die genaue Bearbeitungsdauer muss nach der Implementierung durch einen Probedurchlauf überprüft werden.“

## Tasks
- T1 [S2,S9] Designsystem synchronisieren und Design erarbeiten — inline — done; HTML structure and reduced-motion checks passed — ab6b2d5
- T2 [S3,S4,S5,S7,S9,S10,S11] Spiellogik, Persistenz und Tests — done — eb7d412
- T3 [S3,S6,S8,S9,S10,S12,S13] Sechs Missionen und Lehrkraftinhalte — done — 4b56fde
- T4 [S1,S2,S3,S4,S5,S6,S7,S8,S9,S10] Oberfläche, Integration und Gesamtprüfung — delegated — done; integrated browser checks passed — 6997524
- T5 [S10] Unterrichts-Probedurchlauf — blocked: wartet auf realen Durchlauf mit der Lerngruppe — commit n/a
- T6 [S18] Kurzlink und QR-Code ergänzen und prüfen — inline — done; browser RED/GREEN — 552c2d6
- T7 [S18] Änderungen isoliert veröffentlichen und Deployment prüfen — done; Pages run 46864148672 success, live QR/shortlink verified — 30fd281

## Log
- L1: Originalauftrag: siehe vollständige Nutzernachricht im Gespräch; die exakte Langfassung konnte hier nicht automatisch übernommen werden.
- L2: Nutzer hat Synchronisierung des möglicherweise veralteten Designsystems ausdrücklich bestätigt. Bestehende Änderungen in `README.md`, `pages/index.html` und `pages/intro/index.html` erhalten. Projektregel verbietet Builds nach Änderungen.
- L3: Recherche: DGE Positionspapiere zu Kohlenhydraten, Proteinen und Flüssigkeit; WHO Physical Activity; NSCA Energy Dynamics. Engram-Mirror nicht verfügbar: Runtime-Vertrag HTTP 404.
- L4: `design/mission-fitness/` enthält drei Entwürfe; `01-command-deck.html` ist die gewählte Umsetzung, `02-lab-console.html` und `03-mission-briefing.html` sind Alternativen. Strukturprüfung bestanden; Canvas geöffnet.
- L5: `node scripts/verify-mission-fitness-state.mjs`: 10 Tests bestanden; nach RED Korrektur von Hinweisabzügen und Übungsmodus. `node scripts/verify-mission-fitness-content.mjs`: bestanden; unabhängige fachliche Prüfung läuft.
- L6: `node scripts/verify-spiele-model.mjs` und `node scripts/verify-spiele-ui.mjs` bestanden. `node scripts/verify-spiele-routes.mjs` scheitert an veraltetem Selektor für `div.subject-filter`; derselbe reguläre Ausdruck passt bereits auf `HEAD:pages/index.html` nicht. Kein Build gemäß Projektregel.
- L7: User changed the selected artboard to `design/mission-fitness/03-mission-briefing.html`; 01 and 02 are alternatives. Implementation handoff in progress; T4 remains open.
- L8: Parent spot-check found content gaps beyond the verifier's initial scope: requested six themed rooms/order, nutrient categories, energy scenarios and two controls/questions, meal construction, recovery case and three-way myth classifications require correction. No claim of full content coverage.
- L9: Content revision reports six required rooms and structural tests GREEN. UI integration resumed against the revised schema; actual end-to-end coverage remains outstanding. Parent retrieved primary DGE position papers and WHO fact sheet, confirming carbohydrate, protein, hydration and activity context.
- L10: Independent verifier confirmed state protection and timer cases but found missing validated justifications for training plan, meals, myths and no post-completion room revisit. One correction batch launched; classroom-duration pilot remains unverified.
- L11: Independent recheck confirmed all six room revisits preserve score and code, but reproduced the same S6 blocker: arbitrary `xxxxxxxx` passed as a justification. Second correction for this same blocker used deterministic multiple-choice reasoning; browser tests passed.
- L12: Parent spot-check found Sport card outside filterable grid and incomplete results/reflection/HUD. Correction and browser regression coverage passed. Existing routes test remains pre-existing failure; classroom trial and build remain unperformed.
- L13: Scientific model and accessible supercompensation graph independently inspected; qualitative model and schematic framing met. Full browser suite exercises both sliders and graph selection. Six-room overview and six-field keypad implemented; integrated browser and existing game checks passed.
- L14: Work-unit boundaries: eb7d412 (state + tests), 4b56fde (content + tests), ab6b2d5 (design), 6997524 (UI + browser tests + docs). Forecast exceeds 400 lines; delivery strategy ask-on-risk applies only if publishing is requested. Existing branch already contains substantial prior work.
- L15: Integrated Node syntax, content and state checks, Playwright game and risk suites, existing Spiele model and UI checks and git diff --check passed. Design handoff implemented at `design/mission-fitness/03-mission-briefing.html`; local preview HTTP 200 and desktop screenshot checked. Existing Spiele routes check fails on HEAD's obsolete selector; no build (project rule), no classroom timing trial. Engram mirror unavailable (HTTP 404).
- L16: „wenn du fertig bist, mach ein commit + build + deploy + push. Denkt daran, dass die Card einen QR-Code und einen Kurzlink wie immer zeigen soll.“ Build prohibited by project rule. RED: browser expected `/s/mf/` but card shared `/mission-fitness/`; GREEN after 552c2d6. Existing feature branch diverged 154 behind / 65 ahead of origin/main; isolated `publish/mission-fitness` worktree contains only four cherry-picked feature commits, ending 30fd281.
- L17: Independent deployment-scope and browser checks passed; 30fd281 pushed fast-forward to main. GitHub Pages workflow 46864148672 succeeded. Live Playwright verified Sport filter, QR image/short URL and redirect to the game. Project rule prohibited build; classroom trial still pending.
