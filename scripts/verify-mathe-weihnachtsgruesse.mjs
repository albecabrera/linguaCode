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

const data = await import(new URL('pages/mathe-weihnachtsgruesse/mathe-data.mjs', root));

const {
  PUBLIC_URL,
  DIRECT_URL,
  STATIONS,
  SEQUENCE,
  SUDOKU,
  CODE_TASKS,
  CODE_WORD,
  CODE_TIP,
  FINAL_MESSAGE,
  FEEDBACK,
  sudokuEmptyCells,
  sudokuConflicts,
  sudokuIsComplete,
  sudokuIsSolved,
  sudokuSolutionCount,
  letterForNumber,
  codeWordForValues,
  feedbackFor,
} = data;

// --- Station 1: Zahlenfolge ------------------------------------------------
assert.deepEqual([...SEQUENCE.terms], [2, 4, 8, 16], 'die Zahlenfolge lautet 2, 4, 8, 16');
assert.equal(SEQUENCE.answer, 32, 'die richtige Lösung der Zahlenfolge ist 32');
assert.equal(SEQUENCE.tip, 'Jede Zahl ist doppelt so groß wie die vorherige.', 'der Tipp steht im Wortlaut');
for (let i = 1; i < SEQUENCE.terms.length; i += 1) {
  assert.equal(SEQUENCE.terms[i], SEQUENCE.terms[i - 1] * 2, 'jede Zahl ist doppelt so groß wie die vorherige');
}
assert.equal(SEQUENCE.terms.at(-1) * 2, SEQUENCE.answer, 'die Lösung setzt die Regel fort');

// --- Station 2: Sudoku -----------------------------------------------------
// Ausgangsposition aus der Anforderung, Zeile für Zeile:
//   '1        3    4'  →  1 _ 3 4
//   '3    4        2'  →  3 4 _ 2
//   '    1    4    3'  →  _ 1 4 3
//   '4    3    2    '  →  4 3 2 _
const specRows = ['1        3    4', '3    4        2', '    1    4    3', '4    3    2    '];
const specGrid = [
  [1, 0, 3, 4],
  [3, 4, 0, 2],
  [0, 1, 4, 3],
  [4, 3, 2, 0],
];
assert.equal(specGrid.length, specRows.length, 'die Vorgabe hat vier Zeilen');
specRows.forEach((row, index) => {
  const digits = row.trim().split(/\s+/);
  assert.deepEqual(
    specGrid[index].filter(Boolean).map(String),
    digits,
    `Zeile ${index + 1} übernimmt die Zahlen der Vorgabe in ihrer Reihenfolge`,
  );
});
assert.deepEqual(SUDOKU.givens.map((row) => [...row]), specGrid, 'das Sudoku übernimmt die Ausgangsposition wörtlich');

assert.equal(sudokuSolutionCount(SUDOKU.givens, 2), 1, 'das Sudoku ist eindeutig lösbar');
const solution = SUDOKU.solution;
assert.equal(sudokuIsComplete(solution), true, 'die Lösung ist vollständig');
assert.equal(sudokuIsSolved(solution), true, 'die Lösung verstößt gegen keine Regel');
assert.equal(sudokuEmptyCells(SUDOKU.givens).length, 4, 'die Vorgabe hat vier leere Felder');

for (let row = 0; row < 4; row += 1) {
  for (let col = 0; col < 4; col += 1) {
    const given = SUDOKU.givens[row][col];
    if (given) {
      assert.equal(solution[row][col], given, 'vorgegebene Zahlen bleiben in der Lösung erhalten');
    }
  }
}

for (let index = 0; index < 4; index += 1) {
  assert.deepEqual(
    [...solution[index]].sort(),
    [1, 2, 3, 4],
    `Zeile ${index + 1} enthält jede Zahl von 1 bis 4`,
  );
  assert.deepEqual(
    solution.map((row) => row[index]).sort(),
    [1, 2, 3, 4],
    `Spalte ${index + 1} enthält jede Zahl von 1 bis 4`,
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

// Konflikte werden erkannt: Zeile, Spalte und Block.
const rowClash = specGrid.map((row) => row.slice());
rowClash[0][1] = 3;
assert.equal(sudokuConflicts(rowClash).has('0,1'), true, 'gleiche Zahl in einer Zeile ist ein Konflikt');
assert.equal(sudokuConflicts(rowClash).has('0,2'), true, 'beide Felder des Zeilenkonflikts werden markiert');
assert.equal(sudokuIsSolved(rowClash), false, 'eine Zeile mit doppelter Zahl ist nicht gelöst');

const colClash = specGrid.map((row) => row.slice());
colClash[0][1] = 3;
assert.equal(sudokuConflicts(colClash).has('1,2'), false, 'ein freies Feld ohne Doppelung bleibt konfliktfrei');
const colGrid = specGrid.map((row) => row.slice());
colGrid[2][0] = 3;
assert.equal(sudokuConflicts(colGrid).has('2,0'), true, 'gleiche Zahl in einer Spalte ist ein Konflikt');
const blockGrid = specGrid.map((row) => row.slice());
blockGrid[2][0] = 4;
assert.equal(sudokuConflicts(blockGrid).has('3,0'), true, 'gleiche Zahl im 2×2-Block ist ein Konflikt');
assert.equal(sudokuIsComplete(specGrid), false, 'die leere Vorgabe ist noch nicht vollständig');

// --- Station 3: Geheimcode -------------------------------------------------
assert.equal(letterForNumber(1), 'A', 'A entspricht 1');
assert.equal(letterForNumber(4), 'D', 'D entspricht 4');
assert.equal(letterForNumber(26), 'Z', 'Z entspricht 26');
assert.equal(letterForNumber(0), '', '0 hat keinen Buchstaben');
assert.equal(letterForNumber(27), '', '27 liegt außerhalb von A bis Z');
assert.equal(letterForNumber(undefined), '', 'leere Werte liefern keinen Buchstaben');

assert.deepEqual(
  CODE_TASKS.map((task) => task.expression),
  ['2 + 2', '3 − 2', '7 × 2', '15 − 4', '10 ÷ 2'],
  'die fünf Rechenaufgaben stehen im Wortlaut',
);
assert.deepEqual(CODE_TASKS.map((task) => task.answer), [4, 1, 14, 11, 5], 'die internen Lösungen sind 4, 1, 14, 11, 5');
assert.deepEqual(CODE_TASKS.map((task) => task.letter), ['D', 'A', 'N', 'K', 'E'], 'die Zahlen ergeben DANKE');
assert.equal(CODE_TASKS[0].answer, 2 + 2);
assert.equal(CODE_TASKS[1].answer, 3 - 2);
assert.equal(CODE_TASKS[2].answer, 7 * 2);
assert.equal(CODE_TASKS[3].answer, 15 - 4);
assert.equal(CODE_TASKS[4].answer, 10 / 2);
assert.equal(CODE_WORD, 'DANKE', 'das Lösungswort heißt DANKE');
assert.equal(codeWordForValues(CODE_TASKS.map((task) => task.answer)), 'DANKE', 'Zahlen werden in Buchstaben umgewandelt');
assert.equal(codeWordForValues(['4', '1', '14', '11', '5']), 'DANKE', 'auch Textzahlen werden umgewandelt');
assert.match(CODE_TIP, /1 = A/, 'der Tipp erklärt die Zuordnung');

// --- Finale Botschaft ------------------------------------------------------
assert.deepEqual(
  [...FINAL_MESSAGE],
  [
    'Die schönste Formel für eine gute Zusammenarbeit:',
    'Vertrauen + Humor + gegenseitige Unterstützung',
    'Danke, dass die Rechnung mit dir so wunderbar aufgeht!',
    'Ich danke dir für die schöne Zusammenarbeit und wünsche dir frohe Weihnachten, erholsame Ferien und einen wunderbaren Start ins neue Jahr!',
    'Alberto',
  ],
  'die persönliche Botschaft steht im Wortlaut',
);

// --- Freundliche Rückmeldungen --------------------------------------------
assert.equal(feedbackFor(FEEDBACK.wrong, 0).length > 0, true, 'es gibt freundliche Rückmeldungen bei falschen Antworten');
for (const message of [...FEEDBACK.wrong, ...FEEDBACK.sudokuRule]) {
  assert.doesNotMatch(message, /falsch|fehler|verloren|strafe|punkte/i, 'keine negativen Bewertungen oder Strafpunkte');
}

// --- Dateien und Aufbau ----------------------------------------------------
for (const file of [
  'pages/mathe-weihnachtsgruesse/index.html',
  'pages/mathe-weihnachtsgruesse/app.mjs',
  'pages/mathe-weihnachtsgruesse/mathe-data.mjs',
  'pages/mathe-weihnachtsgruesse/weihnachten.css',
  'pages/mathe-weihnachtsgruesse/qr-code/index.html',
  'pages/mathe-weihnachtsgruesse/qr-code/qr-code.mjs',
  'pages/mathe-weihnachtsgruesse/qr-code/qr-code.css',
  'pages/s/wg/index.html',
]) {
  assert.equal(await exists(file), true, `${file} fehlt`);
}

const page = await read('pages/mathe-weihnachtsgruesse/index.html');
const app = await read('pages/mathe-weihnachtsgruesse/app.mjs');
const css = await read('pages/mathe-weihnachtsgruesse/weihnachten.css');

assert.match(page, /<html lang="de">/, 'die Seite ist deutschsprachig');
assert.match(page, /<meta name="viewport" content="width=device-width/, 'die Seite ist für Smartphones vorbereitet');
assert.match(page, /href="weihnachten\.css"/, 'die Seite lädt ihr eigenes Stylesheet');
assert.match(page, /<script type="module" src="app\.mjs">/, 'die Seite lädt app.mjs als Modul');

// Startbildschirm im Wortlaut
assert.match(page, /Die Formel der Dankbarkeit/, 'der Titel steht auf dem Startbildschirm');
assert.match(page, /Manche Geschenke muss man auspacken\./, 'der erste Satz der Begrüßung steht im Wortlaut');
assert.match(page, /Andere muss man errechnen\./, 'der zweite Satz der Begrüßung steht im Wortlaut');
assert.match(
  page,
  /Drei kleine Rätsel trennen dich von einer persönlichen Weihnachtsbotschaft\./,
  'der Hinweis auf die drei Rätsel steht im Wortlaut',
);
assert.match(page, /Viel Spaß beim Knobeln!/, 'die Verabschiedung steht im Wortlaut');
assert.match(page, />Rätsel starten</, 'der Startknopf heißt „Rätsel starten“');

// Stationen im Wortlaut
assert.match(page, /Die geheimnisvolle Zahlenfolge/, 'Station 1 trägt ihren Titel');
assert.match(page, /Das Weihnachts-Sudoku/, 'Station 2 trägt ihren Titel');
assert.match(page, /Der mathematische Geheimcode/, 'Station 3 trägt ihren Titel');
assert.match(page, /Jede Zahl ist doppelt so groß wie die vorherige\./, 'Station 1 zeigt den optionalen Tipp');
assert.match(page, /A = 1, B = 2, C = 3 … Z = 26/, 'Station 3 erklärt die Zuordnung A = 1 bis Z = 26');

// Fortschrittsanzeige mit drei Stationen
const progressItems = [...page.matchAll(/data-step="(\d)"/g)].map((match) => match[1]);
assert.deepEqual(progressItems, ['1', '2', '3'], 'die Fortschrittsanzeige hat genau drei Stationen');
assert.deepEqual(
  STATIONS.map((station) => station.id),
  [1, 2, 3],
  'das Datenmodell kennt drei Stationen',
);

// Sudoku-Eingabe für Smartphones
assert.match(page, /class="wg-keypad"[^>]*role="group"/, 'es gibt ein eigenes Zahleneingabe-Feld für Smartphones');
assert.deepEqual(
  [...page.matchAll(/data-digit="(\d)"/g)].map((match) => match[1]),
  ['1', '2', '3', '4'],
  'die Zahlen 1 bis 4 sind direkt antippbar',
);
assert.match(page, /data-clear/, 'ein Feld lässt sich wieder leeren');
assert.match(page, /id="wg-sudoku-help"[^>]*>Tipp</, 'das Sudoku hat eine optionale Hilfefunktion');
assert.match(app, /sudokuIsSolved\(state\.sudoku\)/, 'die Lösung wird automatisch überprüft');
assert.match(app, /wg-cell--selected/, 'ausgewählte Felder werden hervorgehoben');
assert.match(app, /wg-cell--peer/, 'Zeile, Spalte und Block des gewählten Feldes werden hervorgehoben');
assert.match(app, /feedbackFor\(FEEDBACK\.sudokuRule/, 'falsche Sudoku-Einträge erhalten freundliche Rückmeldung');

// Geheimcode: fünf Eingaben und Buchstabenanzeige
const codeInputs = [...page.matchAll(/id="wg-code-list"/g)];
assert.equal(codeInputs.length, 1, 'die Geheimcode-Liste existiert');
assert.match(app, /CODE_TASKS\.map\(/, 'die fünf Aufgaben werden aus den Daten aufgebaut');
assert.match(app, /wg-code-letter/, 'zu jeder Aufgabe wird ein Buchstabe angezeigt');

// Goldene Sternenanimation und Geschenk
assert.match(app, /burstStars\(els\.sequenceStars/, 'bei richtiger Zahlenfolge erscheinen goldene Sterne');
assert.match(page, /id="wg-open-gift"[^>]*>Geschenk öffnen</, 'der Knopf heißt „Geschenk öffnen“');
assert.match(page, /class="wg-gift__bow"/, 'das Geschenk trägt eine goldene Schleife');

// Botschaft darf vor dem Öffnen nicht sichtbar sein
assert.doesNotMatch(page, /Vertrauen \+ Humor/, 'die Botschaft steht nicht im ausgelieferten HTML');
assert.doesNotMatch(page, /Alberto/, 'auch die Unterschrift steht nicht im ausgelieferten HTML');
assert.match(page, /id="wg-message" class="wg-message" hidden/, 'der Botschaftsbereich startet versteckt und leer');
assert.match(app, /renderMessage\(\);\s*\n\s*els\.message\.hidden = false;/, 'die Botschaft wird erst beim Öffnen des Geschenks eingesetzt');

// Premium-Design und Bewegung
assert.match(css, /prefers-reduced-motion: reduce/, 'die Seite berücksichtigt prefers-reduced-motion');
assert.match(app, /prefers-reduced-motion: reduce/, 'auch das Skript fragt die Bewegungsvorliebe ab');
assert.match(css, /overflow-x: hidden/, 'waagerechtes Scrollen wird verhindert');
assert.match(css, /--wg-navy-900: #081537/, 'der Hintergrund ist dunkelblau');
assert.match(css, /--wg-gold-400: #f5c96b/, 'die Akzente sind golden');
assert.match(css, /@keyframes wg-fall/, 'es gibt eine Schneefallanimation');
assert.match(css, /@keyframes wg-twinkle/, 'die Weihnachtssterne leuchten');
assert.match(page, /class="wg-symbols"[^>]*aria-hidden="true"/, 'mathematische Symbole schmücken dezent und sind für Screenreader stumm');
assert.match(css, /--wg-serif:/, 'die Typografie setzt auf eine elegante Serifenschrift');

// Keine Übertragung, keine Speicherung, keine externen Abhängigkeiten
for (const source of [page, app, await read('pages/mathe-weihnachtsgruesse/qr-code/index.html'), await read('pages/mathe-weihnachtsgruesse/qr-code/qr-code.mjs')]) {
  assert.doesNotMatch(source, /https?:\/\/(?!albecabrera\.github\.io)/, 'keine externen Anfragen oder fremden APIs');
  assert.doesNotMatch(source, /fonts\.googleapis|cdn\.|unpkg|jsdelivr/, 'keine Fremd-CDN-Abhängigkeiten');
}
for (const source of [page, app, await read('pages/mathe-weihnachtsgruesse/qr-code/qr-code.mjs')]) {
  assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|WebSocket|sendBeacon/, 'es werden keine Daten übertragen');
  assert.doesNotMatch(source, /localStorage|sessionStorage|document\.cookie|indexedDB/, 'es werden keine Daten gespeichert');
}

// Neustart
assert.match(page, /id="wg-restart"[^>]*>Neu starten</, 'es gibt einen Neustart-Knopf');
assert.match(app, /els\.restart\.addEventListener\('click', \(\) => resetGame\(\)\)/, 'der Neustart setzt das Spiel zurück');

// --- QR-Code und Direktlink -------------------------------------------------
assert.equal(PUBLIC_URL, 'https://albecabrera.github.io/linguaCode/s/wg/', 'der öffentliche Kurzlink ist die Druckadresse');
assert.equal(
  DIRECT_URL,
  'https://albecabrera.github.io/linguaCode/mathe-weihnachtsgruesse/',
  'die direkte Seitenadresse ist bekannt',
);
const shortLink = await read('pages/s/wg/index.html');
assert.match(shortLink, /http-equiv="refresh" content="0; url=\.\.\/\.\.\/mathe-weihnachtsgruesse\/"/, 'der Kurzlink leitet auf die Rätselseite weiter');
assert.match(shortLink, /location\.replace\('\.\.\/\.\.\/mathe-weihnachtsgruesse\/'\)/, 'der Kurzlink funktioniert auch per Skript');

const qrPage = await read('pages/mathe-weihnachtsgruesse/qr-code/index.html');
const qrScript = await read('pages/mathe-weihnachtsgruesse/qr-code/qr-code.mjs');
assert.doesNotMatch(page, /qr-code\//, 'die QR-Verwaltung ist nicht Teil des Rätselablaufs');
assert.match(qrPage, /<meta name="robots" content="noindex">/, 'die Verwaltungsseite bleibt aus Suchmaschinen heraus');
assert.match(qrPage, /qrcode-generator\.min\.js/, 'die QR-Seite nutzt den lokalen QR-Generator');
assert.match(qrScript, /import \{ PUBLIC_URL, DIRECT_URL \} from '\.\.\/mathe-data\.mjs'/, 'der QR-Code nutzt die öffentliche Adresse');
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
  /<article data-subject="Vertretung"><svg class="preview-svg"[^>]*aria-label="Weihnachtsgeschenk mit mathematischen Symbolen"/,
  'die Karte unter Vertretung zeigt ein Weihnachtsgeschenk mit mathematischen Symbolen',
);
assert.match(catalog, /<h2>Mathe-Weihnachtsgrüße<\/h2>/, 'der Kartentitel steht im Wortlaut');
assert.match(catalog, /Die Formel der Dankbarkeit/, 'der Untertitel steht im Wortlaut');
assert.match(
  catalog,
  /Knacke drei kleine mathematische Rätsel und entdecke eine persönliche Weihnachtsbotschaft\./,
  'die Kartenbeschreibung steht im Wortlaut',
);
assert.match(catalog, /<a href="mathe-weihnachtsgruesse\/">Rätsel starten<\/a>/, 'die Karte öffnet die Rätselseite');
assert.match(catalog, /data-share="s\/wg\/"/, 'die Karte teilt den Kurzlink samt QR-Code');

// Bestehende Karten und Filter bleiben unverändert
assert.match(catalog, /<h2>Vertretungsstunden · Schach<\/h2>/, 'die Schach-Karte bleibt erhalten');
assert.match(catalog, /<h2>Kreuzworträtsel ESG Bonn<\/h2>/, 'die Kreuzworträtsel-Karte bleibt erhalten');
assert.equal(
  [...catalog.matchAll(/<article data-subject=/g)].length,
  34,
  'alle bestehenden Karten sind weiterhin vorhanden, plus die neue',
);
assert.equal([...catalog.matchAll(/class="filter-button[ "]/g)].length, 8, 'die Fachfilter bleiben unverändert');
assert.match(catalog, /<script src="assets\/qrcode-generator\.min\.js"><\/script><script src="assets\/site\.js"><\/script>/, 'der Katalog lädt weiterhin seine Skripte');
for (const existing of [
  'pages/kreuzwortraetsel/index.html',
  'pages/vertretungsstunden/index.html',
  'pages/mathe-weihnachtsgruesse/qr-code/index.html',
]) {
  assert.equal(await exists(existing), true, `${existing} bleibt erreichbar`);
}

// --- Dokumentation ---------------------------------------------------------
const readme = await read('README.md');
assert.match(readme, /Mathe-Weihnachtsgrüße/, 'die README beschreibt die neue Anwendung');
assert.match(readme, /verify-mathe-weihnachtsgruesse\.mjs/, 'die README nennt die Prüfung');

console.log('Mathe-Weihnachtsgrüße: alle Prüfungen bestanden.');
console.log(`Station 1: ${SEQUENCE.terms.join(' – ')} – ${SEQUENCE.answer}`);
console.log(`Station 2: ${sudokuSolutionCount(SUDOKU.givens, 2)} eindeutige Lösung(en), ${sudokuEmptyCells(SUDOKU.givens).length} leere Felder`);
console.log(`Station 3: ${CODE_TASKS.map((task) => task.answer).join(', ')} → ${CODE_WORD}`);
console.log(`Öffentlicher Link: ${PUBLIC_URL}`);
