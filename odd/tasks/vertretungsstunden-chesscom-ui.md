# Vertretungsstunden · Chess.com-Premium-UI

Redesign the Vertretungsstunden Schach module (`pages/vertretungsstunden/`) so its tournament screens and overall interface look as close as possible to the dark, premium chess.com member interface. Behavior, local-only privacy, and existing verifiers must stay intact.

## Specs

- **S1** — User request (verbatim): "Ahora inspirate en esta página que los sistemas de torneos y sobre todo con la interfaz. Quiero que se vea lo parecido posible, tiene que ser premium"
- **S2** — Reference page (verbatim): "https://www.chess.com/es/member/chesslis" — dark chess.com member UI: page background `#302e2b`, panels `#262522`, inner cards `#21201d`, buttons `#2a2926`, accent green `#81b64c`, muted text `#8f8e8d`, white text, left navigation sidebar, profile header card with tab strip and green active underline, stat cards, table rows with a "Resumen"-style button, circular badge tiles.
- **S3** — Existing behavior stays: three modes (Gegen den Computer, Zu zweit am Gerät, Turnier), tournament pairing/ladder/progress logic, spitznamen-only local storage, no network requests, fullscreen toggle, QR sharing, short link `s/vt/`.

## Tasks

- [x] T1 — Dark chess.com token layer + app shell (sidebar nav, header) | S1, S2, S3 | route: inline | commit: c3cebca
- [x] T2 — Home view restyled (mode cards, inputs, buttons, privacy panel) | S1, S2, S3 | route: inline | commit: c3cebca
- [x] T3 — Board + game view restyled to chess.com dark board and player bars | S1, S2, S3 | route: inline | commit: 649fc1a
- [x] T4 — Tournament dashboard restyled (profile header, stat cards, pairings table, standings ladder) | S1, S2, S3 | route: inline | commit: c3cebca
- [x] T5 — Verification: existing verifiers, screenshot QA desktop/mobile, docs updated | S1, S3 | route: inline | commit: 649fc1a

## Log

- L1 — "enseñame la tarjeta vertretungsstunden"
- L2 — "Ahora inspirate en esta página que los sistemas de torneos y sobre todo con la interfaz. Quiero que se vea lo parecido posible, tiene que ser premium"
- L3 — "Esta es la página de referencia: https://www.chess.com/es/member/chesslis"
- L4 — Evidence 2026-12-19: all three `scripts/verify-vertretungsstunden-*.mjs` pass after the redesign; Playwright smoke over home, share dialog, setup, dashboard, manual pairing, computer game + resign, and mobile 390x844 shows no page errors (only a pre-existing `/favicon.ico` 404). Commit slices: c3cebca (shell, home, tournament views), 649fc1a (board surface + docs).
- L5 — Independent verification (gentle-ai-verify, Risk item 6): S1 Met, S2 Met, S3 Met. Verifiers passed (worst AI 222 ms), no network APIs, storage key `linguacode-vertretung-v1` unchanged, DOM contract intact, runtime smoke HTTP 200 with zero page errors and three sidebar items (Start, Turnier, Teilen).
