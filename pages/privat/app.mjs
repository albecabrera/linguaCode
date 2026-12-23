// Interaktives Weihnachtsrätsel „privat“: Kreuzworträtsel + Sudoku kombiniert.
// Alles läuft lokal im Browser – ohne Anmeldung, ohne Speicherung, ohne Netzwerk.

import {
  CROSSWORD,
  KEY_CELLS,
  SUDOKU,
  FINAL_MESSAGE,
  FEEDBACK,
  crosswordCells,
  crosswordIsSolved,
  sudokuConflicts,
  sudokuIsSolved,
  keyDigitsFromSudoku,
  combinePuzzle,
} from './privat-data.mjs';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const els = {
  start: document.querySelector('#pr-start'),
  begin: document.querySelector('#pr-begin'),
  puzzle: document.querySelector('#pr-puzzle'),
  finale: document.querySelector('#pr-finale'),
  finaleWord: document.querySelector('#pr-finale-title'),
  message: document.querySelector('#pr-message'),
  restart: document.querySelector('#pr-restart'),
  playAgain: document.querySelector('#pr-play-again'),
  crossword: document.querySelector('#pr-crossword'),
  clues: document.querySelector('#pr-clues'),
  checkCrossword: document.querySelector('#pr-check-crossword'),
  crosswordFeedback: document.querySelector('#pr-crossword-feedback'),
  sudoku: document.querySelector('#pr-sudoku'),
  keypad: document.querySelector('#pr-keypad'),
  sudokuHelp: document.querySelector('#pr-sudoku-help'),
  sudokuFeedback: document.querySelector('#pr-sudoku-feedback'),
  feedback: document.querySelector('#pr-feedback'),
  keyCells: document.querySelector('#pr-key-cells'),
  keyOrder: document.querySelector('#pr-key-order'),
  keyword: document.querySelector('#pr-keyword'),
  chipCrossword: document.querySelector('#pr-chip-crossword'),
  chipSudoku: document.querySelector('#pr-chip-sudoku'),
  chipKey: document.querySelector('#pr-chip-key'),
  confetti: document.querySelector('#pr-confetti'),
  hearts: document.querySelector('#pr-hearts'),
  snow: document.querySelector('#pr-snow'),
  stars: document.querySelector('#pr-stars'),
};

const state = {
  letters: new Map(),
  sudoku: SUDOKU.givens.map((row) => [...row]),
  selected: null,
  crosswordSolved: false,
  sudokuSolved: false,
  finaleShown: false,
};

const keyCellById = new Map(KEY_CELLS.map((key) => [key.id, key]));
const markById = new Map(SUDOKU.marks.map((mark) => [mark.id, mark]));

// --- Deko: Sterne und Schneefall -------------------------------------------
function buildSky() {
  if (els.stars) {
    for (let index = 0; index < 28; index += 1) {
      const star = document.createElement('span');
      star.className = 'pr-star';
      star.style.left = `${(index * 37) % 100}%`;
      star.style.top = `${(index * 53) % 70}%`;
      star.style.animationDelay = `${-(index % 9) * 0.7}s`;
      els.stars.append(star);
    }
  }
  if (els.snow) {
    for (let index = 0; index < 34; index += 1) {
      const flake = document.createElement('span');
      flake.className = 'pr-flake';
      flake.style.left = `${(index * 29) % 100}%`;
      flake.style.animationDelay = `${-(index % 11) * 1.1}s`;
      flake.style.animationDuration = `${9 + (index % 7)}s`;
      flake.style.fontSize = `${8 + (index % 5) * 3}px`;
      flake.textContent = '❄';
      els.snow.append(flake);
    }
  }
}

// --- Kreuzworträtsel --------------------------------------------------------
function buildCrossword() {
  const cells = new Map();
  for (const entry of CROSSWORD.entries) {
    for (const cell of crosswordCells(entry)) {
      const key = `${cell.row},${cell.col}`;
      if (!cells.has(key)) cells.set(key, { row: cell.row, col: cell.col });
    }
  }

  els.crossword.style.setProperty('--pr-cols', String(CROSSWORD.cols));
  els.crossword.replaceChildren();

  for (let row = 0; row < CROSSWORD.rows; row += 1) {
    for (let col = 0; col < CROSSWORD.cols; col += 1) {
      const key = `${row},${col}`;
      const wrap = document.createElement('div');
      wrap.className = 'pr-cellwrap';
      if (!cells.has(key)) {
        wrap.classList.add('pr-cellwrap--empty');
        els.crossword.append(wrap);
        continue;
      }

      const keyCell = KEY_CELLS.find((item) => item.row === row && item.col === col);
      const input = document.createElement('input');
      input.className = 'pr-cell';
      input.type = 'text';
      input.maxLength = 1;
      input.autocomplete = 'off';
      input.autocapitalize = 'characters';
      input.spellcheck = false;
      input.inputMode = 'text';
      input.dataset.row = String(row);
      input.dataset.col = String(col);
      input.setAttribute('aria-label', `Feld Zeile ${row + 1}, Spalte ${col + 1}`);
      if (keyCell) {
        wrap.classList.add('pr-cellwrap--key');
        input.classList.add('pr-cell--key');
        const badge = document.createElement('span');
        badge.className = 'pr-cell__badge';
        badge.textContent = String(keyCell.id);
        badge.setAttribute('aria-hidden', 'true');
        wrap.append(badge);
      }
      input.addEventListener('input', () => {
        const letter = input.value.toUpperCase().replace(/[^A-Z]/g, '').slice(-1);
        input.value = letter;
        if (letter) state.letters.set(key, letter);
        else state.letters.delete(key);
        updateKeyPanel();
        checkCombination();
      });
      wrap.append(input);
      els.crossword.append(wrap);
    }
  }

  els.clues.replaceChildren();
  const sorted = [...CROSSWORD.entries].sort((a, b) => a.number - b.number);
  for (const entry of sorted) {
    const item = document.createElement('li');
    item.className = 'pr-clue';
    const area = document.createElement('span');
    area.className = 'pr-clue__area';
    area.textContent = entry.area;
    const direction = entry.direction === 'across' ? 'waagerecht' : 'senkrecht';
    const text = document.createElement('span');
    text.textContent = `${entry.number}. ${direction}: ${entry.clue} (${entry.word.length} Buchstaben)`;
    item.append(area, text);
    els.clues.append(item);
  }
}

// --- Sudoku -----------------------------------------------------------------
function buildSudoku() {
  els.sudoku.replaceChildren();
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const given = SUDOKU.givens[row][col];
      const wrap = document.createElement('div');
      wrap.className = 'pr-sudoku__cell';
      const input = document.createElement('input');
      input.className = 'pr-sudoku__input';
      input.type = 'text';
      input.maxLength = 1;
      input.inputMode = 'numeric';
      input.autocomplete = 'off';
      input.dataset.row = String(row);
      input.dataset.col = String(col);
      input.setAttribute('aria-label', `Sudoku Zeile ${row + 1}, Spalte ${col + 1}`);
      if (given) {
        input.value = String(given);
        input.readOnly = true;
        input.classList.add('pr-sudoku__input--given');
      }
      const mark = SUDOKU.marks.find((item) => item.row === row && item.col === col);
      if (mark) {
        wrap.classList.add('pr-sudoku__cell--mark');
        input.classList.add('pr-sudoku__input--mark');
        const badge = document.createElement('span');
        badge.className = 'pr-sudoku__badge';
        badge.textContent = String(mark.id);
        badge.setAttribute('aria-hidden', 'true');
        wrap.append(badge);
      }
      input.addEventListener('focus', () => selectSudokuCell(row, col));
      input.addEventListener('click', () => selectSudokuCell(row, col));
      input.addEventListener('input', () => {
        if (input.readOnly) return;
        const digit = input.value.replace(/[^1-4]/g, '').slice(-1);
        setSudokuValue(row, col, digit ? Number(digit) : 0);
      });
      wrap.append(input);
      els.sudoku.append(wrap);
    }
  }
}

function selectSudokuCell(row, col) {
  state.selected = { row, col };
  for (const input of els.sudoku.querySelectorAll('.pr-sudoku__input')) {
    const inputRow = Number(input.dataset.row);
    const inputCol = Number(input.dataset.col);
    const cell = input.parentElement;
    cell.classList.toggle('pr-sudoku__cell--selected', inputRow === row && inputCol === col);
    const isPeer = inputRow === row || inputCol === col || (Math.floor(inputRow / 2) === Math.floor(row / 2) && Math.floor(inputCol / 2) === Math.floor(col / 2));
    cell.classList.toggle('pr-sudoku__cell--peer', isPeer);
  }
}

function setSudokuValue(row, col, value) {
  if (SUDOKU.givens[row][col]) return;
  state.sudoku[row][col] = value;
  const input = els.sudoku.querySelector(`.pr-sudoku__input[data-row="${row}"][data-col="${col}"]`);
  if (input) input.value = value ? String(value) : '';
  updateSudokuConflicts();
  checkSudokuSolved();
}

function updateSudokuConflicts() {
  const conflicts = sudokuConflicts(state.sudoku);
  for (const input of els.sudoku.querySelectorAll('.pr-sudoku__input')) {
    const key = `${input.dataset.row},${input.dataset.col}`;
    input.classList.toggle('pr-sudoku__input--conflict', conflicts.has(key));
  }
  if (conflicts.size > 0) {
    els.sudokuFeedback.textContent = FEEDBACK.sudokuRule;
  } else if (!state.sudokuSolved) {
    els.sudokuFeedback.textContent = '';
  }
  return conflicts;
}

function checkSudokuSolved() {
  if (sudokuIsSolved(state.sudoku)) {
    if (!state.sudokuSolved) {
      state.sudokuSolved = true;
      els.chipSudoku.classList.add('pr-chip--done');
      els.sudokuFeedback.textContent = FEEDBACK.sudokuSolved;
      updateKeyPanel();
      checkCombination();
    }
    return true;
  }
  if (state.sudokuSolved) {
    state.sudokuSolved = false;
    els.chipSudoku.classList.remove('pr-chip--done');
  }
  return false;
}

// --- Kombination und Codewort ----------------------------------------------
function updateKeyPanel() {
  els.keyCells.replaceChildren();
  for (const key of [...KEY_CELLS].sort((a, b) => a.id - b.id)) {
    const slot = document.createElement('span');
    slot.className = 'pr-keyslot';
    const letter = state.letters.get(`${key.row},${key.col}`);
    slot.textContent = letter || '·';
    slot.dataset.keyId = String(key.id);
    els.keyCells.append(slot);
  }
  if (state.sudokuSolved) {
    const digits = keyDigitsFromSudoku(SUDOKU, state.sudoku);
    els.keyOrder.textContent = `Reihenfolge aus dem Sudoku: ${digits.join(' – ')}`;
  } else {
    els.keyOrder.textContent = 'Die Ziffernfolge aus dem Sudoku erscheint hier.';
  }
}

function checkCrosswordSolved() {
  if (crosswordIsSolved(CROSSWORD, state.letters)) {
    if (!state.crosswordSolved) {
      state.crosswordSolved = true;
      els.chipCrossword.classList.add('pr-chip--done');
      els.crosswordFeedback.textContent = FEEDBACK.crosswordSolved;
      els.feedback.textContent = '';
      updateKeyPanel();
      checkCombination();
    }
    return true;
  }
  if (state.crosswordSolved) {
    state.crosswordSolved = false;
    els.chipCrossword.classList.remove('pr-chip--done');
  }
  return false;
}

function checkCombination() {
  if (!state.crosswordSolved) {
    checkCrosswordSolved();
  }
  if (!state.sudokuSolved) {
    checkSudokuSolved();
  }
  const keyword = combinePuzzle(CROSSWORD, state.letters, SUDOKU, state.sudoku);
  if (!keyword) return;
  els.keyword.textContent = keyword;
  els.chipKey.classList.add('pr-chip--done');
  els.feedback.textContent = FEEDBACK.combination;
  showFinale(keyword);
}

// --- Finale mit Konfetti und Herzen ----------------------------------------
function showFinale(keyword) {
  if (state.finaleShown) return;
  state.finaleShown = true;
  els.finaleWord.textContent = keyword;
  els.puzzle.hidden = true;
  els.finale.hidden = false;
  els.restart.hidden = false;
  revealMessage();
  launchConfetti();
  window.setTimeout(() => launchHearts(), 1500);
}

function revealMessage() {
  els.message.hidden = false;
  els.message.textContent = '';
  if (reduceMotion.matches) {
    els.message.textContent = FINAL_MESSAGE;
    return;
  }
  let index = 0;
  const step = () => {
    index += 1;
    els.message.textContent = FINAL_MESSAGE.slice(0, index);
    if (index < FINAL_MESSAGE.length) {
      window.setTimeout(step, 45);
    }
  };
  window.setTimeout(step, 500);
}

const CONFETTI_COLORS = ['#f5c96b', '#e04f4f', '#2f9e63', '#fff3cf', '#c84b31', '#f8e3a1'];

function launchConfetti() {
  els.confetti.replaceChildren();
  if (reduceMotion.matches) return;
  const total = 90;
  for (let index = 0; index < total; index += 1) {
    const piece = document.createElement('span');
    piece.className = 'pr-confetti__piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
    piece.style.animationDelay = `${Math.random() * 0.8}s`;
    piece.style.animationDuration = `${2.4 + Math.random() * 2}s`;
    piece.style.setProperty('--pr-drift', `${(Math.random() - 0.5) * 220}px`);
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    els.confetti.append(piece);
  }
  window.setTimeout(() => els.confetti.replaceChildren(), 6000);
}

function launchHearts() {
  els.hearts.replaceChildren();
  if (reduceMotion.matches) {
    els.hearts.textContent = '♥ ♥ ♥';
    return;
  }
  const total = 26;
  for (let index = 0; index < total; index += 1) {
    const heart = document.createElement('span');
    heart.className = 'pr-hearts__heart';
    heart.textContent = index % 4 === 0 ? '❦' : '♥';
    heart.style.left = `${4 + Math.random() * 92}%`;
    heart.style.animationDelay = `${Math.random() * 1.4}s`;
    heart.style.animationDuration = `${4 + Math.random() * 3}s`;
    heart.style.fontSize = `${14 + Math.random() * 22}px`;
    els.hearts.append(heart);
  }
  window.setTimeout(() => els.hearts.replaceChildren(), 9000);
}

// --- Ablaufsteuerung --------------------------------------------------------
function resetGame() {
  state.letters = new Map();
  state.sudoku = SUDOKU.givens.map((row) => [...row]);
  state.selected = null;
  state.crosswordSolved = false;
  state.sudokuSolved = false;
  state.finaleShown = false;

  els.confetti.replaceChildren();
  els.hearts.replaceChildren();
  els.message.hidden = true;
  els.message.textContent = '';
  els.keyword.textContent = '';
  els.feedback.textContent = '';
  els.crosswordFeedback.textContent = '';
  els.sudokuFeedback.textContent = '';
  els.chipCrossword.classList.remove('pr-chip--done');
  els.chipSudoku.classList.remove('pr-chip--done');
  els.chipKey.classList.remove('pr-chip--done');

  for (const input of els.crossword.querySelectorAll('.pr-cell')) {
    input.value = '';
  }
  buildSudoku();
  updateKeyPanel();

  els.finale.hidden = true;
  els.puzzle.hidden = false;
  els.start.hidden = true;
  els.restart.hidden = false;
  els.restart.focus();
}

function startGame() {
  els.start.hidden = true;
  els.puzzle.hidden = false;
  els.restart.hidden = false;
  const title = document.querySelector('#pr-puzzle-title');
  if (title) title.focus();
}

els.begin.addEventListener('click', startGame);
els.restart.addEventListener('click', () => resetGame());
els.playAgain.addEventListener('click', () => resetGame());
els.checkCrossword.addEventListener('click', () => {
  if (checkCrosswordSolved()) return;
  els.crosswordFeedback.textContent = FEEDBACK.crosswordWrong;
});

els.keypad.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.clear !== undefined) {
    if (state.selected) setSudokuValue(state.selected.row, state.selected.col, 0);
    return;
  }
  if (button.id === 'pr-sudoku-help') {
    els.sudokuFeedback.textContent =
      'Tipp: Beginne mit einer Zeile oder einem 2×2-Block, in der nur noch eine Zahl fehlt.';
    return;
  }
  const digit = Number(button.dataset.digit);
  if (!digit || !state.selected) return;
  setSudokuValue(state.selected.row, state.selected.col, digit);
});

buildSky();
buildCrossword();
buildSudoku();
updateKeyPanel();
