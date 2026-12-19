# Vertretungsstunden · Schach-Turnier

Neuer statischer Schülerbereich `pages/vertretungsstunden/`: Open-Source-Schach (gegeneinander oder gegen den Computer), Turniermodus mit manueller/zufälliger Paarung, Ladder mit Aufstieg, Fortschritt und Trostsprüchen. Nur Spitznamen, nur `localStorage`, keine Netzwerkübertragung.

## Specs

- S1: “in einer Open Source Variante Schach entweder gegeneinander spielen oder gegen den Computer” — vollständige Schachregeln (legale Züge, Rochade, en passant, Umwandlung, Schach, Matt, Patt, Remis) als eigene, abhängigkeitsfreie Implementierung im Repo; Spiel zu zweit am Gerät (Hot-Seat) und gegen den Computer mit drei Stufen.
- S2: “Es sollte aber auch die Möglichkeit gegeben werden ein Turnier zu starten. Dies könnte solange gehen, wie ein Spieler gewinnt oder man könnte aber auch die Zeit, die man spielen sollte, vorgeben, damit so viele Schüler gegeneinander spielen könnte.” — Turniermodi: `wins` (endet, sobald ein Spieler die Ziel-Sieganzahl erreicht) und `time` (endet nach vorgegebener Zeit in Minuten).
- S3: “Man kann die Spieler-Gegner entweder zusammenstellen oder nach dem Zufallsprinzip generieren lassen.” — Paarung manuell (bewusst zusammenstellen) oder zufällig; keine Selbst-Paarung, jeder Spieler höchstens einmal pro Runde, Freilos bei ungerader Spielerzahl; zufällige Spitznamenliste für den Schnellstart.
- S4: “Die Schülerinnen und Schüler sollten sich einfach durch einen Kurzlink oder QR-Code.” — Katalogkarte mit `data-share="s/vt/"`, Kurzlink `pages/s/vt/` leitet auf `../../vertretungsstunden/` um, QR-Code aus Katalog und Seite.
- S5: “Es werden keine echte Namen gespeichert sondern nur Spitznamen, damit es DSVGO-Konform ist.” — nur Spitznamen (2–16 Zeichen, eindeutig, keine E-Mail-/Namensfelder), keine Serveranfragen (`fetch`, `WebSocket`, `EventSource` verboten), Speicherung ausschließlich in `localStorage`.
- S6: “Ich möchte eine Progressionstatus des Turnier insgesamt, auch der einzelne Spiele.” — Gesamtfortschritt (Prozentbalken, Restzeit bzw. Siege bis Ziel, Runden, Partien) und Status jeder einzelnen Partie/Begegnung.
- S7: “Wenn du Schüler noch einmal spielen, werden noch einmal die Gegner generiert oder bewusst zusammengestellt.” — nach einer Runde/Partie erzeugt „Neue Gegner“ neue Paarungen (Zufall, ohne unnötige Sofort-Wiederholungen) oder öffnet die manuelle Paarungsauswahl.
- S8: “Die Gewinner rutschen nach jedem Spiel einen Platz weiter nach oben. Dies sollte graphisch gezeigt werden, damit die schüler sich motivieren weiter zu spielen.” — Rangliste/Leiter: Sieger tauscht mit dem direkt darüber platzierten Spieler (eine Position nach oben); Auf-/Abstieg wird animiert und mit ±1-Pfeil angezeigt.
- S9: “Die Verlierer bekommen einen motivierenden Spruch, damit sie weiter kommen.” — nach jeder Partie erscheint ein motivierender deutscher Spruch für Verlierer (bei Remis ein neutraler Spruch).
- S10: Entscheidung des Nutzers: “Que te parece la idea de hacer en GitHub pages pues asi se puede hacer un deploy a la interactividad funciona” — rein statisch auf GitHub Pages, kein Server/Backend; Turnier läuft auf dem Gerät, auf dem es gestartet wurde; Deployment über den bestehenden Pages-Workflow.

## Modules (interfaces fixed for parallel work)

- `pages/vertretungsstunden/chess.mjs`
  - Board: Array(64) `null | {type:'p'|'n'|'b'|'r'|'q'|'k', color:'w'|'b'}`, index 0 = a8 … 63 = h1; `squareIndex('e4')`, `squareName(index)`.
  - State: `{board, turn, castling:{K,Q,k,q}, enPassant:number|null, halfmove, fullmove, positionKeys:string[], sanHistory:string[]}`.
  - Exports: `initialState()`, `fromFen(fen)`, `toFen(state)`, `legalMoves(state)`, `applyMove(state, move)`, `isCheck(state)`, `moveToSan(state, move)`, `getStatus(state)` → `{over, result:'w'|'b'|'draw'|null, reason:'checkmate'|'stalemate'|'fifty-move'|'insufficient-material'|'threefold'|null, check:boolean}`.
- `pages/vertretungsstunden/ai.mjs`
  - Exports: `chooseMove(state, {level:'easy'|'medium'|'hard', random=Math.random})` → legal move `{from,to,promotion?}`.
- `pages/vertretungsstunden/tournament.mjs`
  - Exports: `STORAGE_KEY`, `generateNicknames(count, random)`, `validateNickname(nickname)`, `createTournament(options)`, `addPlayer(state, nickname)`, `removePlayer(state, id)`, `namePairingsRandom(state, random)`, `setPairingsManual(state, pairs)`, `recordResult(state, pairingId, result, random, meta)`, `ladder(state)`, `tournamentProgress(state, now)`, `isFinished(state, now)`, `statusInfo(state, now)`, `quoteForLoser(random)`, `quoteForDraw(random)`, `saveTournament(storage, state)`, `loadTournament(storage)`.
  - State shape: `{version:1, name, durationMode:'wins'|'time', targetWins, minutes, pairingMode:'random'|'manual', status:'lobby'|'running'|'finished', startedAt, endsAt:number|null, endedAt:number|null, winnerId:string|null, players:[{id, nickname, wins, losses, draws}], ranking:[id...], round:{number, pairings:[{id, a, b, result:null|'a'|'b'|'draw'}]}, games:[{id, pairingId, a, b, result, moves, finishedAt, quote}], lastMovement:{[id]:{from,to,delta}}}`; `b === null` = Freilos.
  - `recordResult` returns `{state, quote, movement}`; immutable, never mutates input.
- `pages/vertretungsstunden/game.mjs` + `board.mjs` + `game.css`
  - `game.mjs` exports `mountGame(root, config)` → `{destroy()}`; config `{whiteName, blackName, mode:'computer'|'hotseat', aiLevel?:'easy'|'medium'|'hard', onFinish?({result, reason, moves}), onMove?({moves})}`; renders complete playable screen (board, move list, status, restart/back) into `root`.
- `pages/vertretungsstunden/app.mjs` + `index.html` + `style.css`
  - `index.html`: `<main id="app"></main>`, links `../assets/site.css`, `style.css`, `game.css`, `../assets/qrcode-generator.min.js`, `<script type="module" src="app.mjs">`.
  - `app.mjs`: views home (vs Computer, zu zweit, Turnier), Turnier-Setup, Turnier-Dashboard, Spielansicht; `localStorage`-Persistenz; QR-Dialog.
- `pages/s/vt/index.html` Kurzlink; Katalogkarte in `pages/index.html` (Filter „Vertretung“, `data-subject="Vertretung"`, `data-share="s/vt/"`).
- `scripts/verify-vertretungsstunden-chess.mjs`, `scripts/verify-vertretungsstunden-tournament.mjs`, `scripts/verify-vertretungsstunden-routes.mjs`; `docs/vertretungsstunden.md`; README-Abschnitt.

## Tasks

- T1 [done] S1: chess rules core + AI + `verify-vertretungsstunden-chess.mjs`; worker; commit `5f8c13c`; verify-chess exit 0 (worst AI 362 ms)
- T2 [done] S2,S3,S7,S8,S9: tournament core + `verify-vertretungsstunden-tournament.mjs`; worker; commit `3ac806b`; verify-tournament exit 0
- T3 [done] S1,S5,S6: board + game screen (`board.mjs`, `game.mjs`, `game.css`); worker; commit `ee77e88`; node --check exit 0
- T4 [done] S2–S9: app shell, tournament UI, HTML/CSS (`app.mjs`, `index.html`, `style.css`); worker; commit `bb505fc`
- T5 [done] S4,S10: catalog card + filter, short link `s/vt`, docs + README, `verify-vertretungsstunden-routes.mjs`; inline; commit `52a16fb`
- T6 [done] S1–S10: full verification and branch close; inline; evidence below

## Log

- L1: User's original request: “ich möchte nun, dass du mir einen neuen Bereich erstellst "Vertretungsstunden" In dieser Kartei möchte ich, dass du die Möglichkeit findest, dass Schülerinnen und Schüler in einer Open Source Variante Schach entweder gegeneinander spielen oder gegen den Computer. Es sollte aber auch die Möglichkeit gegeben werden ein Turnier zu starten. Dies könnte solange gehen, wie ein Spieler gewinnt oder man könnte aber auch die Zeit, die man spielen sollte, vorgeben, damit so viele Schüler gegeneinander spielen könnte. Man kann die Spieler-Gegner entweder zusammenstellen oder nach dem Zufallsprinzip generieren lassen. Die Schülerinnen und Schüler sollten sich einfach durch einen Kurzlink oder QR-Code. Es werden keine echte Namen gespeichert sondern nur Spitznamen, damit es DSVGO-Konform ist. Ich möchte eine Progressionstatus des Turnier insgesamt, auch der einzelne Spiele. Wenn du Schüler noch einmal spielen, werden noch einmal die Gegner generiert oder bewusst zusammengestellt. Die Gewinner rutschen nach jedem Spiel einen Platz weiter nach oben. Dies sollte graphisch gezeigt werden, damit die schüler sich motivieren weiter zu spielen. Die Verlierer bekommen einen motivierenden Spruch, damit sie weiter kommen. Implementiere dies und mach es möglich”
- L2: “Puedes ponerme esta informacion toda en español para saber cual es el proximo paso”
- L3: “Que te parece la idea de hacer en GitHub pages pues asi se puede hacer un deploy a la interactividad funciona” — Entscheidung: rein statisch auf GitHub Pages, keine Server-Lobby; Turnier läuft auf dem Gerät, auf dem es gestartet wurde.
- L5: T1–T3 als getrennte Arbeitspakete committet (`5f8c13c`, `3ac806b`, `ee77e88`, zusammen 822 Zeilen; Slice-Grenze je Modul: Schachkern / Turnierlogik / Spielansicht). T1/T2-Verifikationen vom Parent wiederholt und grün.
- L6: Parent-Review der UI fand vier Defekte (manuelle Paarung erzeugte nur ein Paar, Bewegungs-Pfeile auch bei delta 0, Trostspruch verschwand beim Timer-Tick, Zeitende ohne `winnerId`) und der Browser-Smoke-Test zwei weitere (`board.mjs` konnte das erste Feld nie auswählen; `onExit` rief `home` nicht auf). Alle behoben in `c874621` und `bb505fc`.
- L7: Abschluss-Verifikation: `verify-vertretungsstunden-chess` (exit 0, worst AI 360 ms), `verify-vertretungsstunden-tournament` (exit 0), `verify-vertretungsstunden-routes` (exit 0), `verify-site-theme` (exit 0), `verify-ki-catalog` (exit 0), `node --check` für app/board/game (exit 0) und ein temporärer Playwright-Browser-Smoke-Test (exit 0: Computerpartie mit KI-Antwort, Hot-Seat, Zufallsturnier mit Freilos, Ergebnis → Spruch + Leiteraufstieg + Pfeil, neue Runde, Reload-Persistenz, manuelle Paarung mit zwei Paaren, Zeitmodus-Countdown, Kurzlink-Umleitung, keine Page-Fehler). `scripts/verify-fachkompass.mjs` schlägt wegen einer vorbestehenden, unabhängigen CSS-Assertion (`html[data-theme=dark]` in `fachkompass.css`) fehl; vom Parent nicht berührt.
- L8: Slice-Grenzen: 6 Commits, 1178 geänderte Zeilen auf `feat/vertretungsstunden`, je Modul getrennt (Schachkern / Turnierlogik / Spielansicht / Fix / App-UI / Katalog+Doku). Kein Push, kein PR, kein Merge (Entscheidung des Nutzers).
- L4: Architektur-Kartierung: Schülerbereich rein statisch (`pages/`), kein Schach-Code/keine Bibliothek vorhanden, keine Multiplayer-/Backend-Kommunikation; Katalogkarte = `<article data-subject="…">` mit `data-share`, QR über `pages/assets/qrcode-generator.min.js`, Kurzlinks als committete Ordner `pages/s/<code>/`. Feature-Branch `feat/vertretungsstunden` angelegt.
