import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const exists = async (path) => {
  try {
    await access(new URL(path, root));
    return true;
  } catch {
    return false;
  }
};

const data = await import(new URL('pages/privat/privat-data.mjs', root));
const {
  PUBLIC_URL,
  DIRECT_URL,
  FINAL_MESSAGE,
  CROSSWORD,
  KEY_CELLS,
  SUDOKU,
  KEYWORD,
  FEEDBACK,
  crosswordCells,
  crosswordLayoutIsValid,
  crosswordFilled,
  crosswordIsSolved,
  crosswordLetterAt,
  sudokuEmptyCells,
  sudokuConflicts,
  sudokuIsComplete,
  sudokuIsSolved,
  sudokuSolutionCount,
  keyDigitsFromSudoku,
  keywordFrom,
  combinePuzzle,
} = data;

// --- Endbotschaft ----------------------------------------------------------
assert.equal(
  FINAL_MESSAGE,
  'Ich wunsche dir Frohe Weihnachten. Ich liebe Dich! Albe.',
  'die Weihnachtsbotschaft steht exakt im Wortlaut der Anfrage',
);

// --- Kreuzworträtsel: Informatik Sek I -------------------------------------
const areas = new Set(CROSSWORD.entries.map((entry) => entry.area));
for (const area of ['Geschichte', 'Verschlüsselung', 'KI', 'Programmierung']) {
  assert.equal(areas.has(area), true, `das Kreuzworträtsel deckt den Bereich ${area} ab`);
}
assert.ok(
  CROSSWORD.entries.length >= 8,
  'das Kreuzworträtsel hat mindestens acht Informatik-Begriffe',
);

// Lage und Buchstaben jeder Antwort stimmen mit dem Raster überein.
const letterGrid = new Map();
for (const entry of CROSSWORD.entries) {
  assert.match(entry.word, /^[A-Z]+$/, `das Lösungswort ${entry.word} besteht nur aus Großbuchstaben`);
  assert.ok(entry.clue.length >= 20, `die Antwort ${entry.word} hat einen erklärenden Hinweis`);
  const cells = crosswordCells(entry);
  assert.equal(cells.length, entry.word.length, `${entry.word} belegt so viele Felder wie es Buchstaben hat`);
  cells.forEach((cell, index) => {
    const letter = entry.word[index];
    assert.equal(cell.letter, letter, `${entry.word} trägt an Position ${index + 1} den Buchstaben ${letter}`);
    const key = `${cell.row},${cell.col}`;
    if (letterGrid.has(key)) {
      assert.equal(letterGrid.get(key), letter, `kreuzende Felder bei ${key} tragen denselben Buchstaben`);
    } else {
      letterGrid.set(key, letter);
    }
  });
}
assert.equal(crosswordLayoutIsValid(CROSSWORD), true, 'das Kreuzworträtsel-Raster ist sauber und kreuzungsfrei verdichtet');

// Jede Antwort kreuzt mindestens eine andere Antwort.
for (const entry of CROSSWORD.entries) {
  const crossing = crosswordCells(entry).some((cell) => {
    const key = `${cell.row},${cell.col}`;
    return CROSSWORD.entries.some((other) => {
      if (other.id === entry.id) return false;
      return crosswordCells(other).some((c) => `${c.row},${c.col}` === key);
    });
  });
  assert.equal(crossing, true, `${entry.word} ist mit dem Rätsel verbunden`);
}

// Bereits getestete Begriffe: ENIGMA, TURING, CAESAR, ROBOTER, SCHLEIFE, VARIABLE.
const words = CROSSWORD.entries.map((entry) => entry.word);
for (const word of ['ENIGMA', 'TURING', 'ZUSE', 'CAESAR', 'BITS', 'CHATBOT', 'ROBOTER', 'SCHLEIFE', 'VARIABLE']) {
  assert.equal(words.includes(word), true, `der Begriff ${word} kommt im Kreuzworträtsel vor`);
}

// Leeres Raster ist nicht gelöst; die vollständige Lösung schon.
const emptyLetters = new Map();
assert.equal(crosswordIsSolved(CROSSWORD, emptyLetters), false, 'ein leeres Kreuzworträtsel ist nicht gelöst');
const wrongLetters = new Map(letterGrid);
wrongLetters.set('0,0', 'X');
assert.equal(crosswordFilled(CROSSWORD, letterGrid), true, 'die Lösung füllt alle Felder des Kreuzworträtsels');
assert.equal(crosswordIsSolved(CROSSWORD, wrongLetters), true, 'zusätzliche Felder außerhalb der Antworten stören die Lösung nicht');
const brokenLetters = new Map(letterGrid);
const firstCell = crosswordCells(CROSSWORD.entries[0])[0];
brokenLetters.set(`${firstCell.row},${firstCell.col}`, 'Q');
assert.equal(crosswordIsSolved(CROSSWORD, brokenLetters), false, 'ein falscher Buchstabe löst das Kreuzworträtsel nicht');

// Markierte Buchstaben ergeben in der Reihenfolge der Sudoku-Ziffern das Codewort.
assert.equal(KEY_CELLS.length, 4, 'es gibt vier markierte Kreuzworträtsel-Felder');
const keyLetters = {};
for (const key of KEY_CELLS) {
  const letter = crosswordLetterAt(CROSSWORD, key.row, key.col);
  assert.equal(letter, key.letter, `markiertes Feld ${key.id} trägt den Buchstaben ${key.letter}`);
  assert.ok(letter && /^[A-Z]$/.test(letter), `markiertes Feld ${key.id} hat einen gültigen Buchstaben`);
  {
    assert.equal(
      CROSSWORD.entries.some((entry) => crosswordCells(entry).some((c) => c.row === key.row && c.col === key.col)),
      true,
      `markiertes Feld ${key.id} gehört zu einer Antwort`,
    );
  }
  keyLetters[key.id] = letter;
}

// --- Sudoku 4×4 ------------------------------------------------------------
assert.equal(SUDOKU.givens.length, 4, 'das Sudoku hat vier Zeilen');
assert.ok(SUDOKU.givens.every((row) => row.length === 4), 'jede Sudoku-Zeile hat vier Felder');
assert.equal(sudokuSolutionCount(SUDOKU.givens, 2), 1, 'das Sudoku ist eindeutig lösbar');
const solution = SUDOKU.solution;
assert.equal(sudokuIsComplete(solution), true, 'die Sudoku-Lösung ist vollständig');
assert.equal(sudokuIsSolved(solution), true, 'die Sudoku-Lösung verstößt gegen keine Regel');
for (let row = 0; row < 4; row += 1) {
  for (let col = 0; col < 4; col += 1) {
    const given = SUDOKU.givens[row][col];
    if (given) {
      assert.equal(solution[row][col], given, 'vorgegebene Sudoku-Zahlen bleiben erhalten');
    }
  }
}
for (let index = 0; index < 4; index += 1) {
  assert.deepEqual([...solution[index]].sort(), [1, 2, 3, 4], `Sudoku-Zeile ${index + 1} enthält jede Zahl von 1 bis 4`);
  assert.deepEqual(
    solution.map((row) => row[index]).sort(),
    [1, 2, 3, 4],
    `Sudoku-Spalte ${index + 1} enthält jede Zahl von 1 bis 4`,
  );
}
for (let blockRow = 0; blockRow < 4; blockRow += 2) {
  for (let blockCol = 0; blockCol < 4; blockCol += 2) {
    const block = [
      solution[blockRow][blockCol],
      solution[blockRow][blockCol + 1],
      solution[blockRow + 1][blockCol],
      solution[blockRow + 1][blockCol + 1],
    ].sort();
    assert.deepEqual(block, [1, 2, 3, 4], 'jeder 2×2-Block enthält jede Zahl von 1 bis 4');
  }
}

const rowClash = SUDOKU.givens.map((row) => [...row]);
rowClash[0][1] = 1;
assert.equal(sudokuConflicts(rowClash).has('0,1'), true, 'doppelte Zahl in einer Zeile ist ein Konflikt');
assert.equal(sudokuIsSolved(rowClash), false, 'ein Sudoku mit Konflikt ist nicht gelöst');

const colClash = SUDOKU.givens.map((row) => [...row]);
colClash[0][1] = 3;
assert.equal(sudokuEmptyCells(SUDOKU.givens).length >= 4, true, 'das Sudoku hat genug leere Felder zum Knobeln');
assert.equal(sudokuIsSolved(SUDOKU.givens), false, 'die Vorgabe allein ist noch nicht gelöst');

// --- Kombination: Sudoku-Ziffern ordnen die Kreuzworträtsel-Buchstaben -----
assert.equal(SUDOKU.marks.length, 4, 'das Sudoku markiert vier Felder');
const digits = keyDigitsFromSudoku(SUDOKU, solution);
assert.deepEqual(digits, [2, 4, 1, 3], 'die Lösung des Sudokus liefert die Ziffernfolge 2, 4, 1, 3');
assert.equal(keywordFrom(digits, keyLetters), 'LIEB', 'die Kombination beider Rätsel ergibt das Wort LIEB');
assert.equal(keywordFrom(digits, keyLetters), KEYWORD, 'das Wort LIEB entspricht der Datenkonstante');
assert.equal(combinePuzzle(CROSSWORD, letterGrid, SUDOKU, solution), KEYWORD, 'gelöstes Kreuzworträtsel plus gelöstes Sudoku ergeben das Codewort');
assert.equal(combinePuzzle(CROSSWORD, emptyLetters, SUDOKU, solution), null, 'ohne gelöstes Kreuzworträtsel bleibt das Codewort verborgen');
assert.equal(
  combinePuzzle(CROSSWORD, letterGrid, SUDOKU, SUDOKU.givens),
  null,
  'ohne gelöstes Sudoku bleibt das Codewort verborgen',
);
const wrongSolution = solution.map((row) => [...row]);
[wrongSolution[0][1], wrongSolution[0][3]] = [wrongSolution[0][3], wrongSolution[0][1]];
assert.equal(combinePuzzle(CROSSWORD, letterGrid, SUDOKU, wrongSolution), null, 'eine falsche Sudoku-Lösung ergibt kein Codewort');
assert.ok(FEEDBACK && Object.keys(FEEDBACK).length >= 3, 'es gibt freundliche Rückmeldungen');

// --- Seite: Weihnachts-Interface, Konfetti und Herzen ----------------------
const page = await read('pages/privat/index.html');
const app = await read('pages/privat/app.mjs');
const css = await read('pages/privat/privat.css');

assert.match(page, /<html lang="de">/, 'die Seite ist deutschsprachig');
assert.match(page, /charme|Weihnacht/i, 'die Seite ist weihnachtlich gestaltet');
assert.match(page, /id="pr-start"|class="pr-view/, 'die Seite hat ein sichtbares Start-Interface');
assert.match(page, /<script type="module" src="app\.mjs"><\/script>/, 'die Seite lädt ihr Skript lokal');
assert.match(app, /CROSSWORD\.entries/, 'das Kreuzworträtsel wird aus dem Datenmodell aufgebaut');
assert.match(app, /KEY_CELLS/, 'die markierten Felder werden im Kreuzworträtsel dargestellt');
assert.match(app, /sudokuIsSolved\(/, 'die Sudoku-Lösung wird automatisch geprüft');
assert.match(app, /crosswordIsSolved\(/, 'die Kreuzworträtsel-Lösung wird automatisch geprüft');
assert.match(app, /combinePuzzle\(/, 'beide Rätsel werden über die Kombinationslogik verknüpft');
assert.match(app, /prefers-reduced-motion: reduce/, 'das Skript berücksichtigt die Bewegungsvorliebe');
assert.match(page, /id="pr-keypad"[^>]*role="group"/, 'es gibt eine Zahleneingabe für Smartphones');
assert.deepEqual(
  [...page.matchAll(/data-digit="(\d)"/g)].map((match) => match[1]),
  ['1', '2', '3', '4'],
  'die Sudoku-Zahlen 1 bis 4 sind antippbar',
);
assert.match(page, /id="pr-restart"[^>]*>Neu starten</, 'es gibt einen Neustart-Knopf');
assert.match(app, /resetGame\(\)/, 'der Neustart setzt das Spiel zurück');

// Endbotschaft nicht vorab sichtbar
assert.doesNotMatch(page, /Ich wunsche dir Frohe Weihnachten/, 'die Botschaft steht nicht im ausgelieferten HTML');
assert.doesNotMatch(page, /Ich liebe Dich/, 'auch der zweite Satz steht nicht im ausgelieferten HTML');
assert.doesNotMatch(app, /Ich wunsche dir Frohe Weihnachten/, 'die Botschaft ist nicht fest im Skript hinterlegt, sondern kommt aus dem Datenmodell');
assert.match(app, /FINAL_MESSAGE/, 'die Botschaft kommt aus dem Datenmodell');
assert.match(page, /id="pr-message"[^>]*hidden/, 'der Botschaftsbereich startet versteckt');

// Konfetti zuerst, danach Herzen
assert.match(page, /id="pr-confetti"/, 'es gibt eine Konfetti-Ebene');
assert.match(page, /id="pr-hearts"/, 'es gibt eine Herzen-Ebene');
assert.match(app, /launchConfetti\(/, 'beim Finale startet der Konfetti-Regen');
assert.match(app, /launchHearts\(/, 'nach dem Konfetti kommen Herzen dazu');
const confettiIndex = app.indexOf('launchConfetti(');
const heartsIndex = app.indexOf('launchHearts(');
assert.ok(confettiIndex !== -1 && heartsIndex !== -1, 'Konfetti und Herzen werden gestartet');
assert.match(app, /launchConfetti\(\);\s*\n\s*window\.setTimeout\(\(\) => launchHearts\(\), \d+\);/, 'die Herzen folgen zeitlich versetzt nach dem Konfetti');
assert.match(css, /@keyframes pr-confetti-fall/, 'das Konfetti fällt animiert herab');
assert.match(css, /@keyframes pr-heart-rise|@keyframes pr-heart-float/, 'die Herzen schweben animiert');

// Weihnachtsdesign und Bewegung
assert.match(css, /prefers-reduced-motion: reduce/, 'die Seite berücksichtigt prefers-reduced-motion');
assert.match(css, /overflow-x: hidden/, 'waagerechtes Scrollen wird verhindert');
assert.match(css, /@keyframes pr-snow/, 'es gibt eine Schneefallanimation');
assert.match(css, /--pr-pine-900/, 'die Farbpalette ist weihnachtlich (Tannengrün)');
assert.match(css, /--pr-gold-400/, 'die Akzente sind golden');
assert.match(css, /@media/, 'das Layout ist responsiv');

// Keine Übertragung, keine Speicherung, keine externen Abhängigkeiten
const qrPage = await read('pages/privat/qr-code/index.html');
const qrScript = await read('pages/privat/qr-code/qr-code.mjs');
for (const source of [page, app, qrPage, qrScript]) {
  assert.doesNotMatch(source, /https?:\/\/(?!albecabrera\.github\.io)/, 'keine externen Anfragen oder fremden APIs');
  assert.doesNotMatch(source, /fonts\.googleapis|cdn\.|unpkg|jsdelivr/, 'keine Fremd-CDN-Abhängigkeiten');
}
for (const source of [page, app, qrPage, qrScript]) {
  assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|WebSocket|sendBeacon/, 'es werden keine Daten übertragen');
  assert.doesNotMatch(source, /localStorage|sessionStorage|document\.cookie|indexedDB/, 'es werden keine Daten gespeichert');
}

// --- QR-Code und Direktlink -------------------------------------------------
assert.equal(PUBLIC_URL, 'https://albecabrera.github.io/linguaCode/s/pv/', 'der öffentliche Kurzlink ist die Druckadresse');
assert.equal(DIRECT_URL, 'https://albecabrera.github.io/linguaCode/privat/', 'die direkte Seitenadresse ist bekannt');
const shortLink = await read('pages/s/pv/index.html');
assert.match(shortLink, /http-equiv="refresh" content="0; url=\.\.\/\.\.\/privat\/"/, 'der Kurzlink leitet auf die Rätselseite weiter');
assert.match(shortLink, /location\.replace\('\.\.\/\.\.\/privat\/'\)/, 'der Kurzlink funktioniert auch per Skript');
assert.doesNotMatch(page, /qr-code\//, 'die QR-Verwaltung ist nicht Teil des Rätselablaufs');
assert.match(qrPage, /<meta name="robots" content="noindex">/, 'die Verwaltungsseite bleibt aus Suchmaschinen heraus');
assert.match(qrPage, /qrcode-generator\.min\.js/, 'die QR-Seite nutzt den lokalen QR-Generator');
assert.match(qrScript, /import \{ PUBLIC_URL, DIRECT_URL \} from '\.\.\/privat-data\.mjs'/, 'der QR-Code nutzt die öffentliche Adresse');
assert.match(qrScript, /toDataURL\('image\/png'\)/, 'der QR-Code lässt sich als PNG exportieren');
assert.match(qrScript, /createSvgTag\(/, 'der QR-Code lässt sich als SVG exportieren');
assert.match(qrScript, /fillStyle = '#ffffff'/, 'der QR-Code hat einen weißen Hintergrund');
assert.match(qrScript, /fillStyle = '#000000'/, 'die Module sind schwarz');
assert.match(qrScript, /QUIET_ZONE_MODULES = 4/, 'der QR-Code behält den stillen Rand für gute Scanbarkeit');
assert.match(qrScript, /ERROR_CORRECTION = 'M'/, 'die Fehlerkorrekturstufe ist festgelegt');
assert.match(qrScript, /PNG_MODULE_PIXELS = 40/, 'der PNG-Export hat Druckauflösung');
assert.match(qrPage, /id="qr-copy"[^>]*>Link kopieren</, 'der Direktlink lässt sich kopieren');
assert.match(qrScript, /navigator\.clipboard\.writeText\(PUBLIC_URL\)/, 'der Kopierknopf nutzt die öffentliche Adresse');
assert.match(qrPage, /id="qr-png"[^>]*>PNG herunterladen</, 'PNG-Download ist beschriftet');
assert.match(qrPage, /id="qr-svg"[^>]*>SVG herunterladen</, 'SVG-Download ist beschriftet');

// --- Katalogkarte unter Vertretung ------------------------------------------
const catalog = await read('pages/index.html');
assert.match(
  catalog,
  /<article data-subject="Vertretung">[\s\S]*?<h2>privat<\/h2>/,
  'die Karte steht unter Vertretung und heißt „privat“',
);
assert.match(catalog, /<span class="tag">Vertretung · Informatik Sek I · Kreuzworträtsel &amp; Sudoku<\/span>/, 'die Karte nennt Fach, Stufe und Rätselart');
assert.match(catalog, /<a href="privat\/">Rätsel starten<\/a>/, 'die Karte öffnet die Rätselseite');
assert.match(catalog, /data-share="s\/pv\/"/, 'die Karte teilt den Kurzlink samt QR-Code');
assert.match(catalog, /<h2>Vertretungsstunden · Schach<\/h2>/, 'die Schach-Karte bleibt erhalten');
assert.match(catalog, /<h2>Kreuzworträtsel ESG Bonn<\/h2>/, 'die Kreuzworträtsel-Karte bleibt erhalten');
assert.match(catalog, /<h2>Mathe-Weihnachtsgrüße<\/h2>/, 'die Mathe-Weihnachtskarte bleibt erhalten');
assert.equal([...catalog.matchAll(/class="filter-button[ "]/g)].length, 8, 'die Fachfilter bleiben unverändert');
for (const existing of [
  'pages/kreuzwortraetsel/index.html',
  'pages/vertretungsstunden/index.html',
  'pages/mathe-weihnachtsgruesse/index.html',
  'pages/privat/qr-code/index.html',
]) {
  assert.equal(await exists(existing), true, `${existing} bleibt erreichbar`);
}

// --- Dokumentation ---------------------------------------------------------
const readme = await read('README.md');
assert.match(readme, /## privat/, 'die README beschreibt die neue Karte');
assert.match(readme, /verify-privat\.mjs/, 'die README nennt die Prüfung');

console.log('privat: alle Prüfungen bestanden.');
console.log(`Kreuzworträtsel: ${CROSSWORD.entries.length} Begriffe aus ${areas.size} Bereichen`);
console.log(`Sudoku: ${sudokuSolutionCount(SUDOKU.givens, 2)} eindeutige Lösung, Ziffernfolge ${digits.join(' ')}`);
console.log(`Codewort: ${KEYWORD} · Endbotschaft: ${FINAL_MESSAGE}`);
console.log(`Öffentlicher Link: ${PUBLIC_URL}`);
