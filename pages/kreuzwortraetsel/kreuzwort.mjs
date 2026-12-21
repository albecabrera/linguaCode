// Reine Rätsellogik des Kreuzworträtsels: kein DOM, kein Netz, kein Zufall.
// Das Raster entsteht mit dem bewährten Generator aus pages/eduplay/crossword.mjs;
// dieses Modul kennt nur das Raster, den Spielstand (Buchstaben je Kästchen) und
// die Regeln, wann eine Antwort, ein Auftrag und der Satz am Ende fertig sind.

import { generateCrossword } from '../eduplay/crossword.mjs';

export const CROSSWORD_STORAGE_KEY = 'linguacode-vertretung-kreuzwort';

export function cellId(row, col) {
  return `${row}:${col}`;
}

export function normalizeLetter(value) {
  return String(value ?? '')
    .replace(/[äÄ]/g, 'A')
    .replace(/[öÖ]/g, 'O')
    .replace(/[üÜ]/g, 'U')
    .replace(/[ßẞ]/g, 'S')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 1);
}

// Baut aus den Einträgen das Raster: Kästchen, Nummern, Kästchen je Antwort.
export function createBoard(entries) {
  const result = generateCrossword(entries.map((entry) => ({ ...entry, word: entry.answer })));
  const cells = new Map();
  for (const cell of result.cells) {
    cells.set(cellId(cell.y, cell.x), {
      id: cellId(cell.y, cell.x),
      row: cell.y,
      col: cell.x,
      letter: cell.letter,
      entries: cell.entries.map((entry) => entry.id),
      number: cell.number ?? 0,
    });
  }
  const placed = result.placed.map((item) => {
    const cellIds = [];
    for (let i = 0; i < item.answer.length; i += 1) {
      const row = item.direction === 'across' ? item.y : item.y + i;
      const col = item.direction === 'across' ? item.x + i : item.x;
      cellIds.push(cellId(row, col));
    }
    return { ...item, row: item.y, col: item.x, dir: item.direction, cellIds };
  });
  return {
    rows: result.height,
    cols: result.width,
    cells,
    entries: placed,
    byId: new Map(placed.map((entry) => [entry.id, entry])),
    unplaced: result.unplaced ?? [],
    workBudgetExceeded: Boolean(result.workBudgetExceeded),
  };
}

const has = (board, row, col) => board.cells.has(cellId(row, col));

// Prüft, ob das Raster ein echtes Kreuzworträtsel ist: alle Antworten liegen
// im Raster, keine widersprüchlichen Buchstaben, keine unbeabsichtigten
// Buchstabenreihen und alles hängt zusammen.
export function validateBoard(board) {
  const problems = [];
  if (board.unplaced.length) problems.push(`nicht platziert: ${board.unplaced.map((entry) => entry.id).join(', ')}`);
  if (board.workBudgetExceeded) problems.push('der Generator hat sein Arbeitsbudget überschritten');

  const owned = new Set();
  for (const entry of board.entries) {
    const first = board.cells.get(entry.cellIds[0]);
    const last = board.cells.get(entry.cellIds[entry.cellIds.length - 1]);
    if (!first || !last) { problems.push(`${entry.id} liegt nicht im Raster`); continue; }
    for (const id of entry.cellIds) owned.add(`${entry.dir}:${id}`);
    if (entry.dir === 'across') {
      if (has(board, first.row, first.col - 1) || has(board, first.row, last.col + 1)) problems.push(`${entry.id} ist waagerecht nicht abgegrenzt`);
    } else if (has(board, first.row - 1, first.col) || has(board, last.row + 1, last.col)) {
      problems.push(`${entry.id} ist senkrecht nicht abgegrenzt`);
    }
    const letters = entry.cellIds.map((id) => board.cells.get(id)?.letter ?? '?').join('');
    if (letters !== entry.answer) problems.push(`${entry.id} passt nicht zu seinen Kästchen (${letters})`);
  }

  for (const cell of board.cells.values()) {
    if (!has(board, cell.row, cell.col - 1) && has(board, cell.row, cell.col + 1)) {
      const run = [];
      for (let col = cell.col; has(board, cell.row, col); col += 1) run.push(cellId(cell.row, col));
      if (!run.every((id) => owned.has(`across:${id}`))) problems.push(`unbeabsichtigte waagerechte Reihe ab ${cellId(cell.row, cell.col)}`);
    }
    if (!has(board, cell.row - 1, cell.col) && has(board, cell.row + 1, cell.col)) {
      const run = [];
      for (let row = cell.row; has(board, row, cell.col); row += 1) run.push(cellId(row, cell.col));
      if (!run.every((id) => owned.has(`down:${id}`))) problems.push(`unbeabsichtigte senkrechte Reihe ab ${cellId(cell.row, cell.col)}`);
    }
  }

  const seen = new Set();
  const queue = [board.entries[0]?.id];
  while (queue.length) {
    const id = queue.pop();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    for (const id2 of board.byId.get(id).cellIds) {
      for (const other of board.cells.get(id2).entries) if (!seen.has(other)) queue.push(other);
    }
  }
  if (board.entries.length && seen.size !== board.entries.length) problems.push('das Raster zerfällt in mehrere Teile');

  return problems;
}

export function emptyKreuzwortState() {
  return { letters: {} };
}

export function withLetter(state, id, value) {
  const letter = normalizeLetter(value);
  const letters = { ...state.letters };
  if (letter) letters[id] = letter;
  else delete letters[id];
  return { ...state, letters };
}

export function cellLetter(state, id) {
  return state.letters[id] ?? '';
}

// 'empty' = nichts eingetragen, 'open' = unvollständig, 'wrong' = voll, aber
// falsch, 'solved' = voll und richtig.
export function entryStatus(board, state, entryId) {
  const entry = board.byId.get(entryId);
  if (!entry) return 'empty';
  let filled = 0;
  let correct = 0;
  for (const id of entry.cellIds) {
    const value = state.letters[id];
    if (!value) continue;
    filled += 1;
    if (value === board.cells.get(id).letter) correct += 1;
  }
  if (filled === 0) return 'empty';
  if (filled < entry.cellIds.length) return 'open';
  return correct === entry.cellIds.length ? 'solved' : 'wrong';
}

export function wrongCells(board, state, entryId) {
  const entry = board.byId.get(entryId);
  if (!entry) return [];
  return entry.cellIds.filter((id) => {
    const value = state.letters[id];
    return value && value !== board.cells.get(id).letter;
  });
}

export function solvedEntryIds(board, state) {
  return board.entries.filter((entry) => entryStatus(board, state, entry.id) === 'solved').map((entry) => entry.id);
}

export function sentenceEntries(board) {
  return board.entries
    .filter((entry) => Number.isInteger(entry.sentenceIndex) && Number.isInteger(entry.markedIndex))
    .sort((a, b) => a.sentenceIndex - b.sentenceIndex);
}

// Die Lösungsleiste: ein Buchstabe je gelöster markierter Antwort, sonst leer.
export function sentenceProgress(board, state) {
  const marks = sentenceEntries(board);
  const letters = marks.map((entry) => (entry.answer[entry.markedIndex] && entryStatus(board, state, entry.id) === 'solved' ? entry.answer[entry.markedIndex] : ''));
  const ordered = new Array(marks.length).fill('');
  marks.forEach((entry, index) => { ordered[entry.sentenceIndex - 1] = letters[index]; });
  const filled = ordered.filter(Boolean).length;
  return {
    letters: ordered,
    filled,
    total: marks.length,
    complete: marks.length > 0 && filled === marks.length,
    text: filled === marks.length ? ordered.join('') : '',
  };
}

export function orderProgress(board, state, entryIds) {
  const solved = entryIds.filter((id) => entryStatus(board, state, id) === 'solved').length;
  return { solved, total: entryIds.length, complete: entryIds.length > 0 && solved === entryIds.length };
}

export function currentOrder(board, state, orders) {
  for (const [id, order] of Object.entries(orders)) {
    if (!orderProgress(board, state, order.entries).complete) return { id, ...order };
  }
  const ids = Object.keys(orders);
  const last = ids[ids.length - 1];
  return { id: last, ...orders[last], finished: true };
}

export function boardComplete(board, state) {
  return board.entries.every((entry) => entryStatus(board, state, entry.id) === 'solved');
}

export function nextCell(board, entryId, fromId) {
  const entry = board.byId.get(entryId);
  if (!entry) return null;
  const index = entry.cellIds.indexOf(fromId);
  if (index < 0) return entry.cellIds[0];
  return entry.cellIds[index + 1] ?? entry.cellIds[index];
}

export function cellsOfEntry(board, entryId) {
  return board.byId.get(entryId)?.cellIds ?? [];
}

export function entriesOfCell(board, id) {
  return board.cells.get(id)?.entries ?? [];
}

export function clueNumber(board, entryId) {
  return board.byId.get(entryId)?.number ?? 0;
}

// Spielstand ist eine schlichte, serialisierbare Struktur (nur Buchstaben).
export function serializeKreuzwortState(state) {
  return JSON.stringify({ letters: state.letters ?? {} });
}

export function parseKreuzwortState(raw, board) {
  if (!raw) return emptyKreuzwortState();
  try {
    const parsed = JSON.parse(raw);
    const letters = {};
    for (const [id, value] of Object.entries(parsed?.letters ?? {})) {
      if (!board.cells.has(id)) continue;
      const letter = normalizeLetter(value);
      if (letter) letters[id] = letter;
    }
    return { letters };
  } catch {
    return emptyKreuzwortState();
  }
}
