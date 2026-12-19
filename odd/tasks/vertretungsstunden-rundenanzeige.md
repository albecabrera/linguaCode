# Vertretungsstunden · Rundenanzeige fürs Smartboard

Extend the single-device tournament flow: a large, readable round board showing who plays whom and who is already done, plus a clearer next-opponent announcement at the end of a game. No server, everything stays on the device.

## Specs

- **S0** — User question and decision (verbatim): "Wie kann ich machen, dass andere Spieler entweder am selben Spiel teilnehmen oder einen Gegner zugewiesen bekommen." → chosen option: "Beim Ein-Gerät-Ablauf bleiben und ihn ausbauen" — "Z. B. eine Paarungs-Übersicht fürs Smartboard (wer spielt gegen wen, wer ist fertig) und eine klarere Ansage des nächsten Gegners — weiterhin ohne Server."
- **S1** — Rundenanzeige: on the tournament dashboard the current round is a prominent board for the smartboard. Each pairing appears as a large tile with a board number (`Brett 1`), both nicknames in large type (`Ada vs. Bela`), a clear status (open, finished with the winner, or `Freilos – pausiert`), and the existing actions (`Spiel starten`, `Sieg A`, `Remis`, `Sieg B`) kept reachable. A summary line states how many pairings of the round are decided (`2 von 3 Partien beendet`).
- **S2** — Klarere Gegner-Ansage: in the result panel the next opponent is announced as a headline block per player (large `Nächster Gegner`, then `Ada → Cem` and `Bela → Dana`), plus the new round list; when the tournament is finished the champion stays, and in manual pairing mode the panel keeps saying the next round follows.
- **S3** — All new strings exist in German (default), English, Spanish and Ukrainian dictionaries with the same key set (existing i18n verifier must keep passing). Existing chess, clock, tournament and routes verifiers pass; no network APIs; `linguacode-vertretung-v1` unchanged; dark chess.com styling; mobile layout intact.

## Tasks

- [x] T1 — Pure round summary helper in tournament.mjs (total / done / open / byes) with tests written first | S1, S3 | route: gentle-ai-worker | commit: 2fadc67
- [x] T2 — Rundenanzeige UI on the dashboard with board tiles, status and summary | S1, S3 | route: gentle-ai-worker | commit: 2fadc67
- [x] T3 — Next-opponent announcement in the result panel plus de/en/es/uk keys | S2, S3 | route: gentle-ai-worker | commit: 2fadc67
- [x] T4 — Docs, verifiers and browser QA at desktop and smartboard size | S1-S3 | route: gentle-ai-worker | commit: 2fadc67

## Log

- L1 — "Wie kann ich machen, dass andere Spieler entweder am selben Spiel teilnehmen oder einen Gegner zugewiesen bekommen."
- L2 — Decision (user selected option 1): keep the single-device flow and extend it with a smartboard pairings overview and a clearer next-opponent announcement; no backend.

- L3 — Evidence: five verifiers pass; Playwright at 1920x1080 shows `Runde 1 | 0 von 2 Partien beendet | BRETT 1 Ada vs. Bela [Offen]` tiles, mid-round result `Nächster Gegner folgt`, and closing-round result `Nächster Gegner | Dana → Ada | Cem → Bela | Runde 2` with the new pairings. Parent fix: decided pairings no longer render `Spiel starten`/result buttons (a finished pairing could be replayed and fell into the generic `Spiel beendet` panel).
