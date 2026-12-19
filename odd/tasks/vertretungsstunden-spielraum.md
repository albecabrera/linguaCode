# Vertretungsstunden · Spielraum (großes Brett, Vollbild, Ton, Uhr)

Enlarge the chess board, add a real fullscreen game view with the move list on the right, in-browser move sounds, and a modern match clock (elapsed timer plus optional countdown with a progress bar). Behavior stays local-only; existing verifiers keep passing.

## Specs

- **S1** — "quiero que el tablero se vea mas grande ... con las jugas realizadas a lado derecho" — on the game screen the board grows with the viewport (roughly 560px → up to ~700px on desktop, never smaller than today) and the move list (`aside.vst-game__side`) stays on the right of the board on desktop; on narrow screens (< 760px) the current stacked layout is kept.
- **S2** — "que de la oportunidad de verlo a fullscreen con las jugas realizadas a lado derecho" — the game screen offers its own fullscreen toggle button (`Vollbild`), separate from the sidebar button. Entering it requests fullscreen on the `.vst-game` section, the board scales to the available height, the move list stays visible on the right, and players/status plus the action buttons remain reachable. Leaving fullscreen restores the normal layout. `Esc` (browser native) exits.
- **S3** — "Seria genial también que tuviera un tono (audio)" — short subtle tones synthesized in the browser with the Web Audio API (no audio files, no network): a soft tick for a normal move, a lower tone for a capture, a two-tone signal for check, and a short closing chord when the game ends. A mute toggle (`Ton an` / `Ton aus`, `aria-pressed`) sits in the game screen and its state persists in `localStorage` under `linguacode-vertretung-sound`. The AudioContext is created lazily on the first user gesture and resumed if suspended; when Web Audio is unavailable, the game keeps working silently without errors.
- **S4** — "y un cronómetro para ver el tiempo que dura la partida o mejor un countdown moderno o una barra de pogreso" — the game screen shows a match clock in `mm:ss`:
  - default (`∞`, no limit): it counts up from `00:00` (elapsed match time);
  - selecting a limit (`5`, `10`, `15`, `30` minutes) switches it to a countdown that starts at the limit, fills a progress bar as time is consumed, and turns amber under 20% remaining;
  - at `00:00` the clock stops, the bar is empty and a `Zeit abgelaufen` notice appears; the game rules are unchanged (the game is not ended automatically);
  - `Neustart` resets the clock to the current mode; finishing the game stops the clock.
- **S5** — Existing behavior and privacy stay: chess rules, AI, tournament logic, `linguacode-vertretung-v1` storage, no `fetch`/`WebSocket`/`EventSource`/`XMLHttpRequest`, spitznamen-only wording, dark chess.com palette, `prefers-reduced-motion` and `forced-colors` handling, and all three `scripts/verify-vertretungsstunden-*.mjs` scripts still pass.

## Tasks

- [x] T1 — Bigger board + fullscreen game view with moves on the right | S1, S2, S5 | route: gentle-ai-worker | commit: 842472d
- [x] T2 — Web Audio tones with persistent mute toggle | S3, S5 | route: gentle-ai-worker | commit: 842472d
- [x] T3 — Match clock: elapsed timer, countdown limits and progress bar | S4, S5 | route: gentle-ai-worker | commit: 842472d
- [x] T4 — Verification and docs: new verifier, routes verifier lists new modules, docs, screenshot QA | S1-S5 | route: gentle-ai-worker | commit: 842472d

## Log

- L1 — "no veo cambio de la inferfaz de juego, sigue teniendo el mismo aspecto, quería que se viera como en chesslis"
- L2 — "Ahora si se parece pero quiero que el tablero se vea mas grande y que de la oportunidad de verlo a fullscreen con las jugas realizadas a lado derecho. Seria genial también que tuviera un tono (audio) y un cronómetro para ver el tiempo que dura la partida o mejor un countdown moderno o una barra de pogreso"
- L3 — Evidence: worker built T1-T4 (RED first on scripts/verify-vertretungsstunden-clock.mjs, then green); parent fixed the fullscreen layout after the worker's version overlapped the action row, and moved the tools into the top-right fullscreen grid area so the board fills the height. Verified: four verifiers pass; Playwright at 1440x900 and 1280x720 shows board 700px windowed, 703px fullscreen with moves on the right and no overlap; countdown `04:58` with bar 99%; mute persists `linguacode-vertretung-sound=off`; `document.fullscreenElement` is `.vst-game` and exits cleanly. Commit 842472d.
