# Vertretungsstunden · Turniername und Pokalsiegerehrung

Rename a tournament at any time and give places 1-3 a trophy ceremony at the end of the tournament, including the 1st-place prize (an ice cream from Mr. Cabrera on a field-trip day).

## Specs

- **S1** — "Quiero también tener la oportunidad de poder ponerle un nombre al torneo. por ejemplo 'Schachturnier WP8'." The tournament name field already exists in the setup (`Turniername`, default `Vertretungsstunde`) and the entered name is shown above the board and in the dashboard. Add the ability to change the name of a running tournament — editing it from the teacher panel (input + save), with the new name persisted and immediately visible in the panel header, the dashboard and the next game header.
- **S2** — "dass die Spieler des Turniers mit den meisten Punkte, dh. Platz 1,2 und 3 am Ende des Turniers einen Pokalsiegerehrung bekommen. Platz 1 bekommt an einem Ausflugstag ein Eis von Herr Cabrera gespendet." When the tournament is finished, a trophy ceremony (Pokalsiegerehrung) opens for places 1, 2 and 3: podium with the three names in large type, trophies/medals for each rank, and a prize card for place 1 stating that Mr. Cabrera donates an ice cream on a field-trip day. The ceremony is reachable again from the dashboard and the teacher panel (button `Siegerehrung`).
- **S3** — Place 1 is the player with the most wins (current ladder ranking). With fewer than three players, the podium shows only the places that exist. Draws/wins counts shown per place.
- **S4** — All new texts in German (default), English, Spanish and Ukrainian with identical key sets: German `Pokalsiegerehrung`, prize `Platz 1: Ein Eis von Herrn Cabrera an einem Ausflugstag.`; Spanish `Has pasado…` is not part of this spec; Spanish prize `1.º puesto: Un helado invitado por el Sr. Cabrera en un día de excursión.`; English `1st place: An ice cream from Mr. Cabrera on a field trip day.`; Ukrainian `1 місце: Морозиво від пана Кабрери в день екскурсії.` Existing verifiers keep passing, no network APIs, `linguacode-vertretung-v1` unchanged, dark chess.com styling, mobile layout intact.

## Tasks

- [x] T1 — Rename a running tournament from the teacher panel | S1, S4 | route: gentle-ai-worker | commit: ce2ad79
- [x] T2 — Trophy ceremony view for places 1-3 with the 1st-place prize card | S2, S3, S4 | route: gentle-ai-worker | commit: ce2ad79
- [x] T3 — i18n (de/en/es/uk), docs, verifiers and browser QA | S1-S4 | route: gentle-ai-worker | commit: ce2ad79

## Log

- L1 — "Quiero también tener la oportunidad de poder ponerle un nombre al torneo. por ejemplo \"Schachturnier WP8\". Ich möchte aber auch, dass die Spieler des Turniers mit den meisten Punkte, dh. Platz 1,2 und 3 am Ende des Turniers einen Pokalsiegerehrung bekommen. Platz 1 bekommt an einem Ausflugstag ein Eis von Herr Cabrera gespendet."
- L2 — Note: the `Turniername` field already exists in the setup (default `Vertretungsstunde`); S1 adds renaming of an already running tournament.

- L3 — Evidence: five verifiers pass; Playwright at 1920x1080 shows renaming to `Schachturnier WP8 – Finale` persisting in the panel header, and a finished 3-player tournament opening `Pokalsiegerehrung | Schachturnier WP8 – Finale | 🏆 1 Cem S 1 · U 0 · N 0 | 🥈 2 Ada | 🥉 3 Bela | Platz 1: Ein Eis von Herrn Cabrera an einem Ausflugstag. | Zurück zum Turnier` automatically, with place 1 taken by the player with the most wins. Commit ce2ad79.

- L4 — User decision: keep the ladder as primary order; when two or more students tie on wins, total points decide (win 1, draw 0.5, loss 0), then ladder position. Implemented as `playerPoints` in tournament.mjs, used by `podiumOrder`, shown as a `Punkte` column in the teacher panel standings and as `{points} Pkt.` under each ceremony place. Tests cover the tie. Commit b644689.
