# privat — Informatik-Weihnachtsrätsel (Kreuzworträtsel + Sudoku)

Static Christmas puzzle card for the Vertretung section: a combined Informatik crossword and sudoku for Sekundarstufe I, with a confetti-and-hearts Christmas finale.
Branch: `feat/privat`. Worker-facing: read until `## Log`.

## Specs

- **S1** — Integration: the catalog (`pages/index.html`) gets one new card in the `Vertretung` area:
  - Title: `privat`
  - Area: `Vertretung`
  - Subtitle/tag: `Vertretung · Informatik Sek I · Kreuzworträtsel & Sudoku`
  - Own page `pages/privat/` following the existing architecture, shortlink `pages/s/pv/`, QR administration outside the puzzle flow under `pages/privat/qr-code/`; `Verändere keine bestehenden Funktionen oder anderen Karten.`
- **S2** — Kombination aus Kreuzworträtsel und Sudoku zum Thema Informatik in der Sekundarstufe I, mit Bereichen von der Geschichte der Informatik von Anfang an, über Verschlüsselungsverfahren und KI bis zur Programmierung. Beide Rätsel müssen geknackt werden und sind mechanisch verknüpft (markierte Kreuzworträtsel-Buchstaben werden über die Sudoku-Lösung in die richtige Reihenfolge gebracht).
- **S3** — Wenn das Kreuzworträtsel und das Sudoku geknackt sind, entsteht der Spruch im Wortlaut:
  ```
  Ich wunsche dir Frohe Weihnachten. Ich liebe Dich! Albe.
  ```
  Der Spruch darf vor dem Lösen beider Rätsel nicht sichtbar sein.
- **S4** — Weihnachtliche Benutzeroberfläche; am Ende erscheint zuerst ein Konfetti-Regen, danach kommen Herzen dazu.
- **S5** — Technische Anforderungen: bestehender Stack, keine externen Abhängigkeiten oder Anfragen, responsiv/mobil optimiert, bedienbar und barrierefrei, `prefers-reduced-motion` berücksichtigt, keine Speicherung oder Übertragung von Daten, Neustart möglich, freundliche Rückmeldungen, kein waagerechtes Scrollen, GitHub-Pages-kompatibel.
- **S6** — Qualitätssicherung und Übergabe: Prüfskript ohne Build, Katalogkarte unter Vertretung, Kurzlink und QR-Seite, README-Eintrag, keine Beeinträchtigung bestehender Funktionen, Bericht mit Dateien und Prüfungen.

## Tasks

- [x] T1 · S2, S3 · Datenmodell und Prüfskript (Test-first) · route: inline (parent) · commit: 006c6e5
- [x] T2 · S2, S3, S4, S5 · Seite mit Kreuzworträtsel, Sudoku und Konfetti-/Herzen-Finale · route: inline (parent) · commit: 5d155f1
- [x] T3 · S1 · Katalogkarte, Kurzlink und QR-Code-Verwaltung · route: inline (parent) · commit: c964980
- [x] T4 · S6 · README und Abschlussprüfung · route: inline (parent) · commit: c964980

## Log

### L1 — Original user request (verbatim)

Erstelle eine neue Card mit dem Titel "privat" im Bereich Vertretung. Es sollte eine Kombination von Kreuzworträtsel und Sudoku sein. Das Thema ist Informatik in der Sekundarstufe I. Da kannst du unterschiedliche Bereich abdecken. Von der Geschichte von Anfang an, zu Verschlüsselungsverfahren, KI, Programmierung. Wenn das Kreuzworträtsel und das Sudoku geknackt werden ensteht den Spruch: "Ich wunsche dir Frohe Weihnachten. Ich liebe Dich! Albe." Es sollte eine Interface zu sehen sein, die nach Weihnachten aussieht und es kommen am Ende nach dem Konfetti-Regen dazu Herzen.

### L2 — Verification evidence

- RED: `node scripts/verify-privat.mjs` failed with ERR_MODULE_NOT_FOUND for pages/privat/privat-data.mjs before implementation.
- GREEN: `node scripts/verify-privat.mjs` passed (9 crossword terms in 5 areas, sudoku unique, digits 2 4 1 3 → LIEB, final message verbatim).
- `node scripts/verify-privat-browser.mjs` passed (start → crossword → sudoku → finale with confetti then hearts, restart, shortlink redirect, QR page, reduced motion, no console errors, no horizontal scroll at 390px).
- Regression checks passed: verify-mathe-weihnachtsgruesse.mjs, verify-site-theme.mjs, verify-kreuzwortraetsel.mjs.
- Risk: none (new isolated page, additive catalog card).
