# Mission 04 video and summary update
Status: in progress. Local implementation only; no publication, push, or build.
Source of truth for the bounded Mission 04 lesson update.

## Specs
1. **S1** — "ich möchte gerne, dass du die Stunde Mission 4 zum Thema: \"Entscheidungsbäume kennenlernen\" überarbeitest."
2. **S2** — "Suche erstmal ein schönes kurzes Video zu Entscheidungsbäume,"
3. **S3** — "erstelle eine Aufgabe zum Video um das Verständnis zu sichern"
4. **S4** — "und am Ende der Stunde sollte dies vorkommen. Aufgabe: Zusammenfassung"
5. **S5** — "Öffne in den letzten 20 Minuten ein neues Word-Dokument und schreibe eine kurze Zusammenfassung dessen, was du gelernt hast."

## Tasks
- T1 (S1-S3): Replace Mission 04's opening media with a verified short German-language decision-tree video and add a video comprehension task; route: gentle-ai-worker; commit: pending.
- T2 (S4-S5): Make the final 20-minute phase a summary task using the exact user wording; route: gentle-ai-worker; commit: pending.
- T3 (S1-S5): Update tests and Mission 04 documentation, then run focused checks; route: parent; commit: pending.

## Log
- L1: User request verbatim: "ich möchte gerne, dass du die Stunde Mission 4 zum Thema: \"Entscheidungsbäume kennenlernen\" überarbeitest. Suche erstmal ein schönes kurzes Video zu Entscheidungsbäume, erstelle eine Aufgabe zum Video um das Verständnis zu sichern und am Ende der Stunde sollte dies vorkommen. Aufgabe: Zusammenfassung\nÖffne in den letzten 20 Minuten ein neues Word-Dokument und schreibe eine kurze Zusammenfassung dessen, was du gelernt hast."
- L2: Read-only exploration found the existing Mission 04 registry at `.deploy-spanisch-tauziehen/pages/ki8/mission/lesson-data.mjs`, common external-link renderer at `.deploy-spanisch-tauziehen/pages/ki8/mission/mission.mjs`, lesson tests at `.deploy-spanisch-tauziehen/scripts/verify-ki-mission-lesson-data.mjs`, and documentation at `.deploy-spanisch-tauziehen/docs/ki-wp8/mission-04.md`.
- L3: Recommended video: openHPI, "3.6 Entscheidungsbäume", direct URL `https://open.hpi.de/learn/kieinstieg2020/items/yRX6ZcCDd7c7pC2ssvP00?locale=de`, verified as a German-language introductory clip of about 8:18 by the read-only explorer. Link only; do not embed or copy external content.
- L4: Implemented the video, comprehension task, exact final 20-minute summary prompt, updated timing [10,10,5,20], and documentation. Parent reran syntax checks, lesson-data verification, UI verification, and `git diff --check`; all passed. The claimed class range was removed from Mission 04 metadata/documentation because the primary page did not independently verify it; the video remains marked `license: 'unverified'` and link-only.
