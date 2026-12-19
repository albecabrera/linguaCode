# Vertretungsstunden · Lehrerpanel und Sieger-Konfetti

A large teacher planning panel for the smartboard (who plays whom, how the games are going, standings, time control, corrections), and a confetti rain plus a winner message when a game is won.

## Specs

- **S1** — Teacher panel: a dedicated panel view (nav entry `Lehrerpanel` / panel view of the running tournament) designed to be read from across the room and to keep the teacher in control:
  - big tournament header with name, round and progress;
  - podium for 1st, 2nd and 3rd place plus the full standings, clearly ranked;
  - current round board: every pairing as a large tile with board number, both nicknames, status (open, finished with winner, bye) and quick actions;
  - large round clock with start / pause / reset and a limit selector (∞, 5, 10, 15, 30 min), showing the same countdown/progress behaviour the game clock already uses;
  - teacher corrections: reassign pairings (existing manual pairing) and correct a decided pairing's result.
- **S2** — Confetti + message: when a game is won, a confetti rain plays over the result and the winner reads: Spanish `Has pasado al siguiente nivel, prepárate para el próximo contrincante.` (the user wrote "Haz pasado"; use the correct `Has pasado`), German `Du hast die nächste Stufe erreicht – mach dich bereit für den nächsten Gegner!`, English `You have moved up to the next level — get ready for your next opponent!`, Ukrainian `Ти перейшов на наступний рівень — готуйся до наступного суперника!`. Draws show no confetti. `prefers-reduced-motion` shows the message without animation.
- **S3** — Everything in the four dictionaries (de default, en, es, uk) with identical key sets; existing `scripts/verify-vertretungsstunden-*.mjs` stay green; no network APIs; `linguacode-vertretung-v1` unchanged; dark chess.com styling; mobile layout keeps working.
- **S4** — Verbatim request: "Deseo que la computadora del profesor se muestre como panel para planificar desde ahi, quien juega con quien y para tener en vista como van funcionando los juegos, quien va ganando, quien este en el primer, segundo, tercer lugar etc. ESto se tiene que ver bien grande y ser informativo para yo como maestro poder hacer cambios si son necesarios y mantener el control del tiempo, de los juegos. El ganador recibira una lluvia de confeti y un mensaje. Haz pasado al siguiente nivel, prepárate para el próximo contrincante."

## Tasks

- [x] T1 — Teacher panel view: podium, standings, round board tiles, large round clock with start/pause/reset and limit | S1, S3 | route: gentle-ai-worker | commit: fa33efc
- [x] T2 — Teacher corrections: `correctResult` helper with tests, wired into the panel | S1, S3 | route: gentle-ai-worker | commit: fa33efc
- [x] T3 — i18n keys (de/en/es/uk) for the panel and docs | S1, S3 | route: gentle-ai-worker | commit: fa33efc
- [x] T4 — Confetti rain and winner message at game end, reduced-motion safe | S2, S3 | route: gentle-ai-worker | commit: fa33efc
- [x] T5 — Verification and docs: verifiers, browser QA at smartboard size | S1-S3 | route: gentle-ai-worker | commit: fa33efc

## Log

- L1 — "Deseo que la computadora del profesor se muestre como panel para planificar desde ahi, quien juega con quien y para tener en vista como van funcionando los juegos, quien va ganando, quien este en el primer, segundo, tercer lugar etc. ESto se tiene que ver bien grande y ser informativo para yo como maestro poder hacer cambios si son necesarios y mantener el control del tiempo, de los juegos. El ganador recibira una lluvia de confeti y un mensaje. Haz pasado al siguiente nivel, prepárate para el próximo contrincante."
- L2 — Design decisions taken by the agent: the teacher panel is a new view reachable from the sidebar and keeps the existing dashboard as the compact view; corrections are limited to reassigning pairings (existing manual pairing) and correcting a decided pairing's result; the panel clock is a teacher-controlled round clock; the Spanish message is fixed to `Has pasado al siguiente nivel, prepárate para el próximo contrincante.`

- L3 — Evidence T1-T3: five verifiers pass; Playwright at 1920x1080 shows `Lehrerpanel | Schachturnier WP8 | Runde 1 · 1 von 2 Partien | Podium 🥇🥈🥉 | Gesamtstand | Rundenuhr 00:00 …`, clock start→pause holds `00:01`, limit 5 min gives `04:59` with bar 99.6%, decided tile shows `Sieger: Cem | Korrigieren`, zero page errors. Commit fa33efc.
- L4 — Observation: the ladder is a challenge ladder (a win moves a player up one slot), so after one result place 1 can still have fewer wins than place 2. The ceremony ranking in odd/tasks/vertretungsstunden-siegerehrung.md ranks by points first.

- L5 — Evidence T4-T5: Playwright shows 42 confetti particles over the result panel on a win with the Spanish message `Has pasado al siguiente nivel, prepárate para el próximo contrincante.`; with reduced motion no confetti and the message only. Commit a698190.
