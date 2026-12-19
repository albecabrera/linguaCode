# Vertretungsstunden · Zugblase und vier Sprachen

Tell the players whose turn it is in a speech bubble, and make the whole module available in German (default), English, Spanish and Ukrainian.

## Specs

- **S1** — "el modo de fullscreen no se ve bien. mira este pantallazo: '/Users/acabrera/Desktop/CleanShot 2026-12-19 at 22.37.18.png' Corrige esto para que se vea bien." Fixed in `e8c3c91`: the fullscreen board is sized from the viewport (`width: min(76vw, calc(100vh - 12rem))`) instead of a percentage height that collapsed to ~300px on large screens. Measured: 1100px at 2056x1292, 888px at 1920x1080, 708px at 1440x900, 528px at 1280x720, moves panel on the right, no overlap with the action row.
- **S2** — "Además deseo que se muestre en un burbuja o algo asi a quien le toca, todo tiene que estar en alemán." The game screen shows a speech bubble naming whose turn it is (e.g. `Weiß ist am Zug`, `Schach! Schwarz ist am Zug`), with the bubble tail pointing at the active player's chip (`.vst-player--white` / `.vst-player--black`), visible windowed and in fullscreen. On game over the bubble states the result (`Remis`, `X gewinnt`) instead of a turn. The status line keeps working for screen readers (`role="status"`).
- **S3** — "También se puede mostrar todo en inglés, español, ucraniano" — the whole module is translated into German (default), English, Spanish and Ukrainian: navigation, home, tournament setup, dashboard, pairings, ladder, quotes, validation and error texts, game screen, clock, sound toggle, promotion dialog, result panel, share dialog and aria-labels. A language switcher in the sidebar offers `Deutsch`, `English`, `Español`, `Українська` (each in its own language), persists the choice in `localStorage` key `linguacode-vertretung-lang`, and sets `document.documentElement.lang`.
- **S4** — German stays the default and its visible texts stay byte-identical to today, so every existing `scripts/verify-vertretungsstunden-*.mjs` assertion keeps passing. No network APIs, chess rules, AI and tournament logic unchanged.

## Tasks

- [x] T1 — Fix the fullscreen board sizing | S1 | route: inline | commit: e8c3c91
- [x] T2 — Turn bubble showing whose turn it is | S2, S4 | route: gentle-ai-worker | commit: 8581d52
- [x] T3 — i18n layer (de/en/es/uk) with sidebar switcher and persistence | S3, S4 | route: gentle-ai-worker | commit: 8581d52
- [x] T4 — Verification and docs: i18n key-completeness verifier, routes verifier, docs, screenshot QA | S2-S4 | route: gentle-ai-worker | commit: 8581d52

## Log

- L1 — "el modo de fullscreen no se ve bien. mira este pantallazo: '/Users/acabrera/Desktop/CleanShot 2026-12-19 at 22.37.18.png' Corrige esto para que se vea bien. Además deseo que se muestre en un burbuja o algo asi a quien le toca, todo tiene que estar en alemán. También se puede mostrar todo en inglés, español, ucraniano"
- L2 — Diagnosis of the screenshot: the fullscreen board used `height: min(100%, 70vw)` against an auto-height wrapper, so it collapsed to ~300 CSS px on a 2056x1292 viewport. Replaced with a viewport-based width.
- L3 — Evidence: five verifiers pass with no Node warnings (`chess`, `clock`, `i18n`, `tournament`, `routes`). Playwright QA: switcher options Deutsch / English / Español / Українська, `lang` attribute follows, nav and sidebar button re-render on language change, bubble anchored next to the active player chip, fullscreen board 758-1100px with the bubble visible, mobile 390px wraps the bubble next to the chip, zero page errors.
- L4 — Parent fixes over the worker output: bubble moved from the status area to sit right after the active player chip (left-pointing tail), default player names re-resolved on language change (they were frozen in the starting language, giving `Хід Blancas`), sidebar nav + language switcher + `#fullscreen` label re-rendered on language change, and `app.mjs` now passes raw nicknames so `mountGame` can tell a default name from a typed one. Commit 8581d52.
