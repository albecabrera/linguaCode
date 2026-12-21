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

const data = await import(new URL('pages/vertretungsstunden/kreuzwort-data.mjs', root));
const logic = await import(new URL('pages/vertretungsstunden/kreuzwort.mjs', root));

const { CROSSWORD_META, CROSSWORD_ENTRIES, CROSSWORD_AUFTRAG, CROSSWORD_SOURCES } = data;
const {
  createBoard, validateBoard, emptyKreuzwortState, withLetter, entryStatus, wrongCells,
  sentenceProgress, orderProgress, currentOrder, boardComplete, nextCell, normalizeLetter,
  serializeKreuzwortState, parseKreuzwortState, sentenceEntries, clueNumber, entriesOfCell, cellLetter,
} = logic;

// --- Raster ---------------------------------------------------------------
const board = createBoard(CROSSWORD_ENTRIES);
assert.deepEqual(board.unplaced, [], 'jede Antwort muss im Raster liegen');
assert.equal(board.workBudgetExceeded, false, 'der Generator muss im Arbeitsbudget bleiben');
assert.deepEqual(validateBoard(board), [], 'das Raster muss ein gültiges Kreuzworträtsel sein');
assert.equal(board.entries.length, CROSSWORD_ENTRIES.length, 'jede Antwort ist im Raster');
assert.ok(board.rows >= 10 && board.cols >= 10, 'das Raster muss groß genug sein');

// Der Generator ist deterministisch: zweimal bauen ergibt dasselbe Raster.
const again = createBoard(CROSSWORD_ENTRIES);
assert.deepEqual(
  again.entries.map((entry) => [entry.id, entry.row, entry.col, entry.dir, entry.number]),
  board.entries.map((entry) => [entry.id, entry.row, entry.col, entry.dir, entry.number]),
  'das Raster muss reproduzierbar sein',
);

// Senkrechte und waagerechte Antworten müssen sich wirklich kreuzen.
const across = board.entries.filter((entry) => entry.dir === 'across');
const down = board.entries.filter((entry) => entry.dir === 'down');
assert.ok(across.length >= 8, 'es braucht waagerechte Antworten');
assert.ok(down.length >= 8, 'es braucht senkrechte Antworten');
for (const entry of board.entries) {
  const crossings = entry.cellIds.filter((id) => entriesOfCell(board, id).length > 1);
  assert.ok(crossings.length >= 1, `${entry.id} muss mindestens eine andere Antwort kreuzen`);
}

// Jede Antwort hat eine Frage, eine Quelle und eine Nummer.
for (const entry of board.entries) {
  assert.ok(entry.clue && entry.clue.length > 10, `${entry.id} braucht eine Frage`);
  assert.ok(CROSSWORD_SOURCES[entry.source], `${entry.id} braucht eine Quelle auf esgbonn.de`);
  assert.match(entry.answer, /^[A-Z]+$/, `${entry.id} darf nur Großbuchstaben enthalten`);
  assert.ok(clueNumber(board, entry.id) > 0, `${entry.id} braucht eine Nummer`);
}

// Der Satz am Ende: elf markierte Antworten, jeder Buchstabe genau einmal.
assert.equal(CROSSWORD_META.sentenceText, 'Ich danke dir', 'Satz am Ende');
assert.equal(CROSSWORD_META.sentence, 'ICHDANKEDIR', 'Satz ohne Leerzeichen');
const marks = sentenceEntries(board);
assert.equal(marks.length, CROSSWORD_META.sentence.length, 'eine markierte Antwort je Buchstabe');
marks.forEach((entry, index) => {
  assert.equal(entry.sentenceIndex, index + 1, `${entry.id} hat die falsche Satzposition`);
  assert.equal(entry.answer[entry.markedIndex], CROSSWORD_META.sentence[index], `${entry.id} liefert den falschen Buchstaben`);
});
assert.equal(new Set(marks.map((entry) => entry.sentenceIndex)).size, marks.length, 'keine doppelte Satzposition');

// --- Aufträge -------------------------------------------------------------
const assigned = Object.values(CROSSWORD_AUFTRAG).flatMap((order) => order.entries);
assert.equal(new Set(assigned).size, assigned.length, 'keine Antwort darf in zwei Aufträgen stehen');
assert.deepEqual([...assigned].sort(), board.entries.map((entry) => entry.id).sort(), 'jede Antwort gehört zu genau einem Auftrag');
assert.ok(Object.keys(CROSSWORD_AUFTRAG).length >= 3, 'mehrere Aufträge');
for (const [id, order] of Object.entries(CROSSWORD_AUFTRAG)) {
  assert.ok(order.entries.length >= 3, `${id} braucht mehrere Fragen`);
  assert.ok(order.entries.every((entryId) => board.byId.has(entryId)), `${id} nennt eine unbekannte Antwort`);
}

// --- Logik ----------------------------------------------------------------
let state = emptyKreuzwortState();
assert.equal(entryStatus(board, state, 'selbert'), 'empty', 'leeres Raster ist leer');
assert.equal(sentenceProgress(board, state).filled, 0, 'ohne Antworten ist die Lösungsleiste leer');
assert.equal(sentenceProgress(board, state).complete, false);
assert.equal(sentenceProgress(board, state).letters.length, 11, 'elf Buchstabenplätze');

const selbert = board.byId.get('selbert');
state = withLetter(state, selbert.cellIds[0], 's');
assert.equal(cellLetter(state, selbert.cellIds[0]), 'S', 'Buchstaben werden groß geschrieben');
assert.equal(entryStatus(board, state, 'selbert'), 'open', 'teilweise gefüllt ist offen');

// Falscher Buchstabe: Antwort bleibt falsch und liefert keinen Satzbuchstaben.
let wrong = withLetter(emptyKreuzwortState(), selbert.cellIds[0], 'X');
for (const id of selbert.cellIds.slice(1)) wrong = withLetter(wrong, id, board.cells.get(id).letter);
assert.equal(entryStatus(board, wrong, 'selbert'), 'wrong', 'voll aber falsch');
assert.deepEqual(wrongCells(board, wrong, 'selbert'), [selbert.cellIds[0]], 'falsche Kästchen werden benannt');
assert.equal(sentenceProgress(board, wrong).filled, 0, 'falsche Antwort liefert keinen Buchstaben');

// Alles richtig: Rätsel fertig, Satz komplett, Aufträge der Reihe nach.
let solved = emptyKreuzwortState();
for (const entry of board.entries) {
  entry.cellIds.forEach((id, index) => { solved = withLetter(solved, id, entry.answer[index]); });
}
assert.equal(boardComplete(board, solved), true, 'vollständiges Rätsel');
const sentence = sentenceProgress(board, solved);
assert.equal(sentence.text, 'ICHDANKEDIR');
assert.equal(sentence.complete, true);
assert.equal(sentence.filled, 11);
assert.deepEqual([...sentence.letters], [...CROSSWORD_META.sentence], 'Lösungsleiste liest den Satz');

for (const [id, order] of Object.entries(CROSSWORD_AUFTRAG)) {
  const progress = orderProgress(board, solved, order.entries);
  assert.equal(progress.complete, true, `${id} muss gelöst sein`);
  assert.equal(progress.solved, order.entries.length);
  assert.equal(progress.total, order.entries.length);
}
assert.equal(currentOrder(board, solved, CROSSWORD_AUFTRAG).finished, true, 'nach dem letzten Auftrag ist Schluss');
assert.equal(currentOrder(board, emptyKreuzwortState(), CROSSWORD_AUFTRAG).id, 'a1', 'der erste Auftrag beginnt zuerst');

// Ein Auftrag gilt erst als fertig, wenn alle seine Antworten richtig sind.
const firstOrder = CROSSWORD_AUFTRAG.a1;
let partialOrder = emptyKreuzwortState();
const firstEntry = board.byId.get(firstOrder.entries[0]);
firstEntry.cellIds.forEach((id, index) => { partialOrder = withLetter(partialOrder, id, firstEntry.answer[index]); });
assert.equal(orderProgress(board, partialOrder, firstOrder.entries).complete, false);
assert.equal(currentOrder(board, partialOrder, CROSSWORD_AUFTRAG).id, 'a1');

// Nächste Zelle innerhalb einer Antwort.
assert.equal(nextCell(board, 'selbert', selbert.cellIds[0]), selbert.cellIds[1]);
assert.equal(nextCell(board, 'selbert', selbert.cellIds[selbert.cellIds.length - 1]), selbert.cellIds[selbert.cellIds.length - 1]);

// Buchstaben normalisieren.
assert.equal(normalizeLetter('ä'), 'A');
assert.equal(normalizeLetter('ß'), 'S');
assert.equal(normalizeLetter('9'), '');
assert.equal(normalizeLetter('  m  '), 'M');

// Spielstand speichern und laden.
const stored = serializeKreuzwortState(solved);
assert.deepEqual(parseKreuzwortState(stored, board), solved, 'Spielstand überlebt Speichern und Laden');
const dirty = JSON.stringify({ letters: { [selbert.cellIds[0]]: 's', '99:99': 'A', [selbert.cellIds[1]]: '!!' } });
assert.deepEqual(parseKreuzwortState(dirty, board), { letters: { [selbert.cellIds[0]]: 'S' } }, 'Unbekannte Kästchen und Unsinn werden verworfen');
assert.deepEqual(parseKreuzwortState('kein json', board), { letters: {} });

// --- Dateien, Datenschutz, Doku -------------------------------------------
for (const file of [
  'pages/vertretungsstunden/kreuzwort.mjs',
  'pages/vertretungsstunden/kreuzwort-data.mjs',
  'pages/vertretungsstunden/kreuzwort-view.mjs',
  'pages/vertretungsstunden/kreuzwort.css',
  'pages/vertretungsstunden/bg/kopf.jpg',
  'pages/vertretungsstunden/bg/startseite.jpg',
  'pages/s/kw/index.html',
]) {
  assert.equal(await exists(file), true, `${file} fehlt`);
}

for (const file of ['kreuzwort.mjs', 'kreuzwort-data.mjs', 'kreuzwort-view.mjs', 'kreuzwort.css']) {
  const source = await read(`pages/vertretungsstunden/${file}`);
  assert.doesNotMatch(source, /\bfetch\s*\(/, `${file} darf keine Netzwerkanfrage stellen`);
  assert.doesNotMatch(source, /new\s+(WebSocket|EventSource)\b|XMLHttpRequest/, `${file} darf keine Verbindung öffnen`);
  assert.doesNotMatch(source, /https?:\/\/(?!www\.esgbonn\.de|albecabrera\.github\.io)/, `${file} darf nur auf esgbonn.de und den Kurzlink zeigen`);
  assert.doesNotMatch(source, /type="email"|name="email"|name="vorname"|name="nachname"/i, `${file} darf keine echten Namen oder E-Mails abfragen`);
}

const view = await read('pages/vertretungsstunden/kreuzwort-view.mjs');
assert.match(view, /qrcode\(/, 'der QR-Code wird lokal erzeugt');
assert.match(view, /shortLinkUrl/, 'am Ende erscheint der Kurzlink');
assert.match(view, /sentenceText/, 'am Ende erscheint der Satz');
assert.match(view, /reduced-motion/, 'Animationen respektieren reduzierte Bewegung');
assert.match(CROSSWORD_META.shortLinkUrl, /\/s\/kw\/$/, 'der Kurzlink zeigt auf s/kw/');
assert.equal(CROSSWORD_META.shortLink, 's/kw/', 'der Kurzlink-Pfad ist s/kw/');

const css = await read('pages/vertretungsstunden/kreuzwort.css');
assert.match(css, /bg\/kopf\.jpg/, 'die Kopfzeile der Schulhomepage liegt als Hintergrund-Ebene darunter');
assert.match(css, /bg\/startseite\.jpg/, 'die Startseite der Schulhomepage liegt als Hintergrund-Ebene darunter');
assert.match(css, /prefers-reduced-motion/, 'CSS respektiert reduzierte Bewegung');
assert.match(css, /forced-colors/, 'CSS respektiert erzwungene Farben');

const shortLink = await read('pages/s/kw/index.html');
assert.match(shortLink, /url=\.\.\/\.\.\/vertretungsstunden\/#raetsel/, 'Kurzlink zeigt auf das Rätsel');
assert.match(shortLink, /location\.replace\('\.\.\/\.\.\/vertretungsstunden\/#raetsel'\)/);

const catalog = await read('pages/index.html');
assert.match(catalog, /data-share="s\/kw\/"/, 'Katalogkarte teilt den Kurzlink s/kw/');
assert.match(catalog, /vertretungsstunden\/#raetsel/, 'Katalogkarte verlinkt das Rätsel');

const docs = await read('docs/vertretungsstunden.md');
assert.match(docs, /Kreuzworträtsel/);
assert.match(docs, /verify-vertretungsstunden-kreuzwortraetsel\.mjs/);

console.log('Kreuzworträtsel: Raster, Satz, Aufträge, Logik, Datenschutz und Doku geprüft.');
