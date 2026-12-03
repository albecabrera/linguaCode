# KI-Lernlabor – Informatik Klasse 8
Feature: standalone offline interactive learning exercise
Status: implementation in progress

## Specs
1. S1 — "Erstelle eine interaktive Lernübung mit dem Titel **„KI-Lernlabor – Informatik Klasse 8“**."
2. S2 — "Die Schüler sollen das Gelernte auf neue Beispiele anwenden, nicht nur Lösungen aus der Probeklassenarbeit wiedererkennen."
3. S3 — "Erstelle 13 Aufgaben zu fünf Themen:"
4. S4 — "Die Rückmeldung ist das wichtigste Element."
5. S5 — "Zeige jeweils eine Aufgabe. Nach jeder abgegebenen Antwort erscheint sofort in Worten „Richtig“ oder „Noch nicht richtig“ – nicht nur eine Farbe."
6. S6 — "Erlaube einen neuen Versuch. Nach zwei Fehlversuchen darf eine verständliche Musterlösung eingeblendet werden."
7. S7 — "Wechsle zwischen Auswahlaufgaben, Zahleneingaben und einem Baum zum Anklicken oder Ergänzen."
8. S8 — "Zeige bei Zahleneingaben die erwartete Einheit an. Werte deutsche Dezimalkommas korrekt aus."
9. S9 — "Am Ende sehen die Schüler, wie viele Aufgaben sie **beim ersten Versuch** richtig gelöst haben. Über „Diese Aufgaben noch einmal üben“ können sie gezielt die übrigen wiederholen."
10. S10 — "Ausgabe: Erstelle eine fertige, eigenständige HTML-Datei mit eingebettetem CSS und JavaScript. Sie muss offline, ohne Anmeldung und ohne externe Dienste funktionieren. Verwende gut lesbare Schrift, große Schaltflächen sowie eine Darstellung, die auf Smartphone, Tablet und Smartboard funktioniert. Alle Aufgaben müssen auch per Tastatur bedienbar sein."
11. S11 — "Prüfe vor der Ausgabe insbesondere die Fehlerzahlen im Entscheidungsbaum, die Trefferquoten und die Erwartungswerte. Teste für jeden Aufgabentyp mindestens eine richtige und eine falsche Antwort sowie die Wiederholungsfunktion. Gib die fertige Datei aus, nicht nur eine Beschreibung."

## Tasks
- T1 (S1-S3): inspect supplied teaching materials and define original transfer-task dataset, route: parent, commit: working tree
- T2 (S4-S8): implement standalone 13-task interactive HTML with immediate feedback and retry logic, route: gentle-ai-worker, commit: working tree
- T3 (S9-S11): verify arithmetic, interaction types, keyboard access and targeted repetition, route: parent, commit: verified working tree

## Log
- L1: "Erstelle eine interaktive Lernübung mit dem Titel **„KI-Lernlabor – Informatik Klasse 8“**. Nutze die beigefügte Probeklassenarbeit, die Lehrerlösung und die Arbeitsblätter als fachliche Grundlage. Die Schüler sollen das Gelernte auf neue Beispiele anwenden, nicht nur Lösungen aus der Probeklassenarbeit wiedererkennen. Alle Texte und Rückmeldungen sollen auf Deutsch und in altersgerechter Du-Ansprache verfasst sein.

**Erstelle 13 Aufgaben zu fünf Themen:**
- **Gesichtserkennung (2):** Abgleich (1:1) und Suche (1:n) unterscheiden; erklären, warum zwei Einschätzungen desselben unscharfen Fotos keine unabhängigen Belege sind.
- **Regeln und Entscheidungsbäume (4):** Eine UND-/ODER-Regel anwenden, eine Entscheidungsraute mit Ja-/Nein-Pfeilen ergänzen, anhand einer kleinen beschrifteten Datentabelle die beste erste Frage auswählen und den noch fehlerhaften Zweig vervollständigen. Zeige die Tabelle direkt neben oder über der Aufgabe. Wähle Daten, bei denen die beste erste Frage eindeutig ist.
- **Trainings- und Testdaten (3):** Begründen, warum Testdaten zurückgehalten werden; eine Trefferquote selbst berechnen; einen falsch positiven von einem falsch negativen Treffer unterscheiden.
- **Verzerrung und Fairness (2):** An einem Bildbeispiel eine irreführende Korrelation erkennen und entscheiden, wie sich unterschiedliche Fehlerraten zwischen Gruppen prüfen lassen.
- **Sprachmodelle (2):** Eine plausible, aber erfundene Angabe erkennen und unabhängig überprüfen; aus vorgegebenen Wahrscheinlichkeiten die erwartete Anzahl falscher Antworten berechnen.

Die Rückmeldung ist das wichtigste Element. Zeige jeweils eine Aufgabe. Nach jeder abgegebenen Antwort erscheint sofort in Worten „Richtig“ oder „Noch nicht richtig“ – nicht nur eine Farbe. Erkläre bei einer richtigen Antwort kurz den Grund. Gib bei einer falschen Antwort einen zur konkreten Antwort passenden Hinweis, ohne sofort die Lösung zu verraten. Beispiel: „Du hast die Fehlerquote berechnet. Für die Trefferquote brauchst du die Zahl der richtigen Vorhersagen.“ Erlaube einen neuen Versuch. Nach zwei Fehlversuchen darf eine verständliche Musterlösung eingeblendet werden.

Wechsle zwischen Auswahlaufgaben, Zahleneingaben und einem Baum zum Anklicken oder Ergänzen. Zeige bei Zahleneingaben die erwartete Einheit an. Werte deutsche Dezimalkommas korrekt aus. Am Ende sehen die Schüler, wie viele Aufgaben sie beim ersten Versuch richtig gelöst haben. Über „Diese Aufgaben noch einmal üben“ können sie gezielt die übrigen wiederholen.

Ausgabe: Erstelle eine fertige, eigenständige HTML-Datei mit eingebettetem CSS und JavaScript. Sie muss offline, ohne Anmeldung und ohne externe Dienste funktionieren. Verwende gut lesbare Schrift, große Schaltflächen sowie eine Darstellung, die auf Smartphone, Tablet und Smartboard funktioniert. Alle Aufgaben müssen auch per Tastatur bedienbar sein.

Prüfe vor der Ausgabe insbesondere die Fehlerzahlen im Entscheidungsbaum, die Trefferquoten und die Erwartungswerte. Teste für jeden Aufgabentyp mindestens eine richtige und eine falsche Antwort sowie die Wiederholungsfunktion. Gib die fertige Datei aus, nicht nur eine Beschreibung. berücksichtige die PDFs, die ich dir hier beifüge"
- L2: Supplied PDFs are image-based PNG payloads with OCR-readable teaching content. Existing repository notes describe original KI materials as private and public-safe activities as newly authored; this artifact remains standalone and contains no source PDF or teacher solution.
- L3: Explorer delegation failed with a network error; parent used OCR and existing repository evidence instead.
