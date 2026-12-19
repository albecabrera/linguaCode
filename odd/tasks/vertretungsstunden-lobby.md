# Vertretungsstunden · Turnier-Lobby mit Link, Anmeldung und Server

Turn the tournament into a shared lobby: the teacher shares a link, players join with a nickname from their own device, names appear live in the teacher panel, the teacher starts all games with one click, rounds rotate through new (never repeating) opponents until the round time ends or the teacher ends the round. Backed by a small PHP server the teacher hosts.

## Specs

- **S1** — "Wenn man ein Turnier spielt, sollte es einen Button geben um den Link für das Turnier bekannt zu geben." The teacher panel offers a `Turnierlink` button that shows the join link and its QR code for the current tournament.
- **S2** — "Mit diesem Link können sich die Spieler mit dem Spitznamen anmelden." Opening the link (`…/vertretungsstunden/?room=CODE`) shows a join screen: nickname (2–16 characters, unique in the room) → joined → waiting view that then shows the player's own opponent for the active round.
- **S3** — "Die Gegner bekommen einen aleatorischen Gegner. Ziel ist alle gegen alle zu spielen." Pairings are random but round-robin: every player meets every other player before any pairing repeats.
- **S4** — "Wenn die Spieler sich anmelden tauschen die Namen in den Lehrerpanel und von dort aus kann der Lehrer alle Spiele mit einem Klick starten." Joined names appear live in the teacher panel; `Alle Spiele starten` starts the round for everyone at once and the panel shows the round board with all pairings.
- **S5** — "Nach der Spielzeit werden neue Spielgegner generiert und es wird weiter gespielt, bis die Zeit entweder zu Ende ist, oder wenn der Lehrer die Spiele aufgrund der Zeit mit einem Klick beendet." A round time (minutes) runs; when it ends, new pairings are generated automatically and play continues; the teacher can also end the round with one click (`Runde beenden`).
- **S6** — "Was nicht sein kann ist, das man mehrmals gegen denselben Spieler gespielt wird. Es sollte nur das passieren, wenn die Gegner dieselbe Punktzahl haben und um Platz 1 kämpfen." No rematch, ever, except when both players have the same points and are fighting for place 1 (then a repeat pairing is allowed).
- **S7** — Transport decision (user choice): an own small PHP server. The static page stays static; only the new lobby module may use `fetch` against the configured endpoint. `pages/vertretungsstunden/lobby-config.mjs` exports `LOBBY_URL` (empty string disables the lobby and the local single-device flow keeps working unchanged). Server file shipped in `server/vertretungsstunden-lobby.php` with deployment notes in `docs/vertretungsstunden.md`.
- **S8** — All new texts in de/en/es/uk with identical key sets; existing `scripts/verify-vertretungsstunden-*.mjs` keep passing (the routes verifier is narrowed: only `lobby.mjs` may call `fetch`, no `WebSocket`/`EventSource`/`XMLHttpRequest` anywhere); dark chess.com styling; mobile layout intact.

## Server API (fixed contract for both sides)

`server/vertretungsstunden-lobby.php`, JSON in / JSON out, `Access-Control-Allow-Origin: *`, JSON files under `server/data/` with `flock`, rooms pruned after 12 h.

- `POST ?action=join` body `{room, nickname}` → `{ok, playerId, state}`
- `POST ?action=state` body `{room}` → `{ok, state}`
- `POST ?action=update` body `{room, hostKey, state}` → `{ok, state}` (teacher only; wrong hostKey → 403)
- `POST ?action=create` body `{room, hostKey, state}` → `{ok, state}`

Lobby state (owned by the teacher client):
```json
{ "name": "Schachturnier WP8", "hostKey": "…", "players": [{ "id": "p1", "nickname": "Ada" }],
  "round": { "number": 1, "pairings": [{ "a": "p1", "b": "p2", "result": null }], "active": true, "endsAt": 0 },
  "roundMinutes": 10, "status": "lobby" }
```

## Tasks

- [x] T1 — Round-robin pairing helper without rematches (repeat only when both have equal points and fight for place 1) + tests | S3, S6 | route: gentle-ai-worker | commit: 7efeb87
- [x] T2 — PHP lobby server with the fixed API + deployment notes | S7 | route: gentle-ai-worker | commit: 7efeb87
- [x] T3 — Client lobby module (`lobby.mjs`, `lobby-config.mjs`), join screen (`?room=CODE`) and polling | S2, S7 | route: gentle-ai-worker | commit: 7efeb87
- [x] T4 — Teacher panel lobby UI: share link + QR, live players, `Alle Spiele starten`, round clock, `Runde beenden`, round board | S1, S4, S5 | route: gentle-ai-worker | commit: 7efeb87
- [x] T5 — i18n de/en/es/uk, routes verifier narrowing, docs, browser E2E with the local PHP server | S1-S8 | route: gentle-ai-worker | commit: 7efeb87

## Log

- L1 — "Wenn man ein Turnier spielt, sollte es einen Button geben um den Link für das Turnier bekannt zu geben. Mit diesem Link können sich die Spieler mit dem Spitzname anmelden. Die Gegner bekommen einen aleatorischen Gegner. Ziel ist alle gegen alle zu spielen. Wenn die Spieler sich anmelden tauschen die Namen in den Lehrerpanel und von dor aus kann der Lehrer alle Spiele mit einem Klick starten. Nach der Spielzeit werden neue Spielgegner generiert und es wird weiter gespielt, bis die Zeit entweder zu Ende ist, oder wenn der Lehrer die Spiele aufgrund der Zeit mit einem Klick beendet. Was nicht sein kann ist, das man mehrmals gegen denselben Spieler gespielt wird. Es sollte nur das passieren, wenn die Gegner dieselbe Punktzahl haben und um Platz 1 kämpfen. Implementiere dies"
- L2 — Decision (user selected option 1): own small server (WebSocket or PHP) hosted by the teacher; the "no data transfer" promise is narrowed to the lobby module only.
- L3 — Agent decisions: PHP + HTTP polling (works on shared hosting, no long-running process); the teacher client owns the lobby state and pushes it, players only read it; games stay hotseat on the shared device, the lobby announces pairings.

- L4 — Evidence: six verifiers pass (chess, clock, i18n, tournament, routes, lobby). PHP server checked with curl: create/join/state/update OK, wrong hostKey 403, unknown room 404, malformed JSON 400. Playwright end-to-end with php -S and two browser contexts: teacher panel shows the join link http://127.0.0.1:8000/vertretungsstunden/?room=XXXXXX, a player joins as Cem and appears live under Angemeldete Spieler, Alle Spiele starten creates the round with 15:00 clock and Bela vs. Cem plus Ada · Freilos, the player device shows Du spielst gegen Bela, Runde beenden generates the next round Ada vs. Cem with Bela · Freilos. Parent fix: the bye label rendered the raw {name} placeholder. LOBBY_URL stays empty in the repo. Commit 7efeb87.
