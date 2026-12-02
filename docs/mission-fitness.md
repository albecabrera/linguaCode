# Mission Fitness

Mission Fitness ist ein lokales Sport-Escape-Room-Lernspiel für Q2. Es nutzt sechs aufeinanderfolgende Räume zu Ernährung, Energiesystemen, Training, Sportlerküche, Regeneration und Fitnessmythen.

## Start und Spielablauf

- Der öffentliche Kurzlink lautet `s/mf/`. Der QR-Code der Sportkarte verweist auf denselben Kurzlink.
- Der Countdown beginnt erst mit **Mission starten**.
- Die verbleibende Zeit wird aus dem gespeicherten Startzeitpunkt berechnet.
- Die Lehrkraft kann 30, 35 oder 40 Minuten konfigurieren; der Standardwert beträgt 40 Minuten.
- Räume werden nacheinander freigeschaltet. Eine erfolgreich gelöste Mission liefert eine Codeziffer.
- Die Raumübersicht zeigt alle sechs Räume mit Status, Beschreibung und Zeit; gesperrte Räume bleiben deaktiviert, abgeschlossene Räume können ohne Zusatzwertung erneut geöffnet werden.
- Der sechsstellige Code wird erst nach allen sechs regulär gelösten Missionen akzeptiert. Die Eingabe erfolgt über sechs beschriftete Felder, physische Tastatur, Einfügen oder die lokale Zifferntastatur; die Prüfung erfolgt automatisch.

## Speicherung und Datenschutz

Spielstand, Antworten und Reflexionen werden ausschließlich lokal im Browser gespeichert. Es werden keine personenbezogenen Daten an externe Dienste übertragen. Bei fehlendem oder blockiertem `localStorage` bleibt die Anwendung nutzbar, kann aber nicht dauerhaft speichern.

## Wertung

- Maximal 600 reguläre Punkte, 100 je Mission.
- Jeder von maximal zwei Hinweisen reduziert die Wertung der betreffenden Mission um fünf Punkte.
- Bereits gelöste Räume können erneut angesehen werden, ohne zusätzliche Punkte oder Codeziffern.
- Reflexionsfragen beschreiben den Lernstand und sind keine offizielle Note.

## Zeitablauf und Übungsmodus

Nach Ablauf erscheint eine Abschlussübersicht mit Zeit, Punkten, Hilfen, Stärken und Übungsthemen. Fehlende Räume bleiben im Übungsmodus zugänglich. Übungsabschlüsse verändern weder reguläre Punkte noch Codeziffern.

## Lehrkraftansicht

Der separate Lehrermodus zeigt konkrete Quellen, Musterlösungen, Raumzeiten, Wertungsregeln und eine isolierte Vorschau jedes Raums. Das Speichern einer neuen Konfiguration fragt bei laufendem Spiel nach Bestätigung. Vorschauen verändern den gespeicherten Lernstand nicht.

## Bedienung

Die Aufgaben unterstützen Maus, Touch und Tastatur. Drag-and-drop-Aufgaben haben Auswahlfeld-Alternativen. Sound ist standardmäßig deaktiviert. Erst nach bewusster Aktivierung wird ein kurzer, lokal erzeugter Web-Audio-Bestätigungston versucht; fehlende oder blockierte Audio-Unterstützung bleibt folgenlos. `prefers-reduced-motion` wird berücksichtigt. Relative Pfade ermöglichen den Betrieb unter einem GitHub-Pages-Unterpfad.

Die Energiegenerator-Regler zeigen ein vereinfachtes relatives Modell: höhere Intensität erhöht bei kurzer Dauer den schnellen anaeroben Anteil; längere Dauer verschiebt bei gleicher hoher Intensität den relativen Anteil stärker zum aeroben System. Die Energiesysteme wirken weiterhin gleichzeitig. Die Superkompensationsgrafik ist ein zugängliches SVG-Lernmodell mit auswählbarem nächsten Reiz; sie ist keine Messung und keine individuelle Anpassungsgarantie.

## Verifikation

Ausgeführt ohne Build:

```text
node --check pages/mission-fitness/app.mjs
node scripts/verify-mission-fitness-ui.mjs
node scripts/verify-mission-fitness-ui-risk.mjs
```

Die Browserprüfungen verwenden die vorhandene Playwright-Installation unter `.spiele-browser-qa/` und testen unter anderem vollständigen Gewinnablauf, falsche Antworten, alternative Mahlzeiten, Speicherung/Wiederaufnahme, Timeout/Übungsmodus, Hinweise, Tastatur, responsive Ansicht, Unterpfad, Filter, Revisit und Bestätigungsdialoge.

Eine echte classroom timing trial beziehungsweise ein Probedurchlauf mit Lernenden wurde **nicht** durchgeführt; die tatsächliche Bearbeitungsdauer ist daher noch nicht empirisch validiert.
