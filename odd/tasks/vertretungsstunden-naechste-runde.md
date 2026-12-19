# Vertretungsstunden · Turniername, Partieergebnis und nächste Runde

Show the tournament name above the board for every player, show the winner of the finished game and the next opponent at the end of a tournament game, and pair the next round automatically when the current round closes.

## Specs

- **S1** — "Quiero también que a los torneos se les pueda poner un nombre personalizado. El nombre del torneo se debe de mostrar por encima del tablero a todos los jugadores." The `Turniername` field already exists in the tournament setup (default `Vertretungsstunde`, editable, must stay). Every game that belongs to a tournament shows that tournament name in a header line above the board, for both players and in fullscreen.
- **S2** — "Al final de la partida se debe de mostrar quién gano la partida realizada" — when a tournament game ends (checkmate, draw, resignation), the result screen names the winner of that game (`X gewinnt gegen Y`, or `Remis zwischen X und Y`) instead of only `Spiel beendet`. Games started outside a tournament keep the current wording.
- **S3** — "y quien sera el proximo contrincante", decided as **automatic round pairing**: as soon as the last open pairing of the round has a result — and the tournament is not finished — the app immediately creates the next round with `namePairingsRandom`, saves it, and the result screen shows each player's next opponent (`Nächster Gegner: Z` for both players of the finished game, listing all new pairings of the round). If the tournament is finished, the result screen shows the tournament winner instead. In manual pairing mode (`pairingMode === 'manual'`) the next round still waits for the teacher, so the result screen says `Nächster Gegner folgt` and the dashboard keeps the manual pairing UI.
- **S4** — Existing behavior and privacy stay: chess rules, AI, `linguacode-vertretung-v1` storage, spitznamen-only wording, no network APIs, dark chess.com styling, mobile layout, and every `scripts/verify-vertretungsstunden-*.mjs` script still passes.

## Tasks

- [x] T1 — Tournament name above the board for tournament games | S1, S4 | route: gentle-ai-worker | commit: 9287678
- [x] T2 — Result screen with game winner and next opponent; automatic next-round pairing on round close | S2, S3, S4 | route: gentle-ai-worker | commit: 9287678
- [x] T3 — Verification and docs: tournament logic tests for automatic round pairing, routes verifier, docs, screenshot QA | S1-S4 | route: gentle-ai-worker | commit: 9287678

## Log

- L1 — "Quiero también que a los torneos se les pueda poner un nombre personalizado. El nombre del torneo se debe de mostrar por encima del tablero a todos los jugadores. Al final de la partida se debe de mostrar quién gano la partida realizada y quien sera el proximo contrincante."
- L2 — Decision (user selected option 1 in ask_user_choice): automatic round pairing when the round closes; the result screen shows `Nächster Gegner` for each player.
- L3 — Evidence: `advanceRoundIfComplete` added to tournament.mjs with RED-then-GREEN cases in scripts/verify-vertretungsstunden-tournament.mjs. Playwright end-to-end (tournament `Klasse 8b Turnier`, Ada vs Bela, resign): tournament name rendered above the board (`aboveBoard: true`), result reads `Ada gewinnt gegen Bela | Aufgabe | Nächster Gegner: Ada | Nächster Gegner: Bela | Runde 2 | Ada vs. Bela | Zurück zur Turniertabelle`, localStorage round advanced to 2, dashboard shows Runde 2. Parent polish: result panel scrolls into view and raw reason codes are mapped to German labels (`resignation` → `Aufgabe`).
