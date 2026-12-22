// Controller for "Mathe-Weihnachtsgrüße – Die Formel der Dankbarkeit".
// Static page, no build step: it only talks to the DOM and the local data module.

import {
  STATIONS,
  SEQUENCE,
  SUDOKU,
  sudokuEmptyCells,
  sudokuConflicts,
  sudokuIsSolved,
  CODE_TASKS,
  CODE_WORD,
  FINAL_MESSAGE,
  FEEDBACK,
  feedbackFor,
  letterForNumber,
} from './mathe-data.mjs';

const $ = (selector) => document.querySelector(selector);
const cellKey = (row, col) => `${row},${col}`;
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const els = {
  start: $('#wg-start'),
  startTitle: $('#wg-start-title'),
  startButton: $('#wg-start-button'),
  game: $('#wg-game'),
  restart: $('#wg-restart'),
  progressList: $('#wg-progress-list'),
  progressItems: [...document.querySelectorAll('#wg-progress-list li')],
  progressStatus: $('#wg-progress-status'),
  stations: [1, 2, 3].map((id) => $(`#wg-station-${id}`)),
  finale: $('#wg-finale'),
  finaleTitle: $('#wg-finale-title'),
  gift: $('#wg-gift'),
  openGift: $('#wg-open-gift'),
  burst: $('#wg-burst'),
  message: $('#wg-message'),
  sequenceForm: $('#wg-sequence-form'),
  sequenceInput: $('#wg-sequence-input'),
  sequenceFeedback: $('#wg-sequence-feedback'),
  sequenceStars: $('#wg-sequence-stars'),
  sudokuGrid: $('#wg-sudoku'),
  sudokuFeedback: $('#wg-sudoku-feedback'),
  sudokuHelp: $('#wg-sudoku-help'),
  sudokuTip: $('#wg-sudoku-tip'),
  codeList: $('#wg-code-list'),
  codeForm: $('#wg-code-form'),
  codeFeedback: $('#wg-code-feedback'),
};

const state = {
  done: new Set(),
  sudoku: [],
  selected: null,
  hints: new Set(),
  sudokuSolved: false,
  sequenceAttempts: 0,
  sudokuAttempts: 0,
  codeAttempts: 0,
  giftOpen: false,
};

/* ---------- Decoration: stars and snow ---------- */

function buildSky() {
  const starLayer = $('#wg-stars');
  const snowLayer = $('#wg-snow');
  let stars = '';
  for (let i = 0; i < 46; i += 1) {
    const gold = i % 5 === 0;
    const size = 3 + ((i * 7) % 5);
    const duration = 3.4 + ((i * 13) % 40) / 10;
    const delay = -((i * 17) % 60) / 10;
    stars += `<span class="wg-star${gold ? ' wg-star--gold' : ''}" style="left:${(i * 37) % 100}%;top:${(i * 53) % 92}%;--size:${size}px;--dur:${duration}s;--delay:${delay}s"></span>`;
  }
  starLayer.innerHTML = stars;

  if (prefersReducedMotion()) {
    snowLayer.innerHTML = '';
    return;
  }
  let snow = '';
  for (let i = 0; i < 30; i += 1) {
    const size = 4 + ((i * 5) % 6);
    const duration = 11 + ((i * 7) % 90) / 10;
    const delay = -((i * 11) % 160) / 10;
    const drift = ((i % 7) - 3) * 14;
    const opacity = 0.3 + ((i * 3) % 5) / 10;
    snow += `<span class="wg-snow" style="--x:${(i * 29 + 3) % 100}vw;--size:${size}px;--dur:${duration}s;--delay:${delay}s;--drift:${drift}px;--opacity:${opacity}"></span>`;
  }
  snowLayer.innerHTML = snow;
}

/* ---------- View management ---------- */

function focusHeading(element) {
  if (!element) return;
  element.focus({ preventScroll: true });
}

function setFeedback(element, message, soft) {
  element.textContent = message;
  element.classList.toggle('is-soft', Boolean(soft));
}

function renderProgress(activeStation) {
  els.progressItems.forEach((item) => {
    const step = Number(item.dataset.step);
    const done = state.done.has(step);
    item.classList.toggle('is-done', done);
    item.classList.toggle('is-current', !done && step === activeStation);
    if (!done && step === activeStation) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
    const label = STATIONS[step - 1].label;
    item.setAttribute('aria-label', done ? `${label}: gelöst` : `${label}: offen`);
  });
  if (activeStation >= 1 && activeStation <= 3) {
    els.progressStatus.textContent = `Station ${activeStation} von 3`;
  } else {
    els.progressStatus.textContent = 'Alle Stationen gelöst';
  }
}

function showStart() {
  els.start.hidden = false;
  els.game.hidden = true;
  els.restart.hidden = true;
  renderProgress(0);
  focusHeading(els.startTitle);
}

function showStation(station) {
  els.start.hidden = true;
  els.game.hidden = false;
  els.restart.hidden = false;
  els.stations.forEach((section, index) => {
    section.hidden = index + 1 !== station;
  });
  els.finale.hidden = true;
  renderProgress(station);
  focusHeading(els.stations[station - 1].querySelector('.wg-h2'));
}

function showFinale() {
  els.start.hidden = true;
  els.game.hidden = false;
  els.restart.hidden = false;
  els.stations.forEach((section) => {
    section.hidden = true;
  });
  els.finale.hidden = false;
  renderProgress(0);
  renderFinaleWord();
  focusHeading(els.finaleTitle);
}

/* ---------- Star bursts ---------- */

function burstStars(container, count, spread) {
  const reduced = prefersReducedMotion();
  container.innerHTML = '';
  const total = reduced ? 0 : count;
  let markup = '';
  for (let i = 0; i < total; i += 1) {
    const angle = (i / total) * Math.PI * 2 + 0.6;
    const distance = spread * (0.55 + ((i * 7) % 5) / 10);
    const dx = Math.round(Math.cos(angle) * distance);
    const dy = Math.round(Math.sin(angle) * distance);
    const delay = ((i * 3) % 6) / 20;
    const duration = 1.1 + ((i * 5) % 6) / 10;
    markup += `<span style="--x:50%;--y:50%;--dx:${dx}px;--dy:${dy}px;--size:${8 + (i % 4) * 4}px;--rot:${(i * 47) % 180}deg;--delay:${delay}s;--dur:${duration}s"></span>`;
  }
  container.innerHTML = markup;
}

function burstFinale() {
  const reduced = prefersReducedMotion();
  els.burst.innerHTML = '';
  if (reduced) return;

  const total = 34;
  let markup = '';
  for (let i = 0; i < total; i += 1) {
    const angle = (i / total) * Math.PI * 2;
    const distance = 120 + ((i * 23) % 90);
    const dx = Math.round(Math.cos(angle) * distance);
    const dy = Math.round(Math.sin(angle) * distance * 0.85) - 30;
    const confetti = i % 3 === 0;
    const delay = ((i * 5) % 8) / 22;
    const duration = 1.5 + ((i * 7) % 7) / 10;
    markup += `<span class="${confetti ? 'is-confetti' : ''}" style="--x:50%;--y:58%;--dx:${dx}px;--dy:${dy}px;--size:${confetti ? 10 : 10 + (i % 4) * 5}px;--rot:${(i * 61) % 360}deg;--delay:${delay}s;--dur:${duration}s"></span>`;
  }
  els.burst.innerHTML = markup;
  window.setTimeout(() => {
    els.burst.innerHTML = '';
  }, 2800);
}

/* ---------- Station 1: number sequence ---------- */

function bindSequence() {
  els.sequenceForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.done.has(1)) return;
    const raw = els.sequenceInput.value.trim();
    if (!/^\d+$/.test(raw)) {
      setFeedback(els.sequenceFeedback, 'Trag bitte eine Zahl ein.', true);
      return;
    }
    if (Number(raw) === SEQUENCE.answer) {
      state.done.add(1);
      els.sequenceInput.disabled = true;
      els.sequenceForm.querySelector('button').disabled = true;
      setFeedback(els.sequenceFeedback, 'Richtig! Jede Zahl ist doppelt so groß wie die vorherige. ✨');
      els.sequenceStars.classList.add('is-visible');
      burstStars(els.sequenceStars, 14, 110);
      renderProgress(1);
      window.setTimeout(() => showStation(2), 1500);
      return;
    }
    state.sequenceAttempts += 1;
    setFeedback(els.sequenceFeedback, feedbackFor(FEEDBACK.wrong, state.sequenceAttempts - 1), true);
    els.sequenceInput.classList.remove('is-shake');
    void els.sequenceInput.offsetWidth;
    els.sequenceInput.classList.add('is-shake');
  });
}

/* ---------- Station 2: sudoku ---------- */

function freshSudoku() {
  return SUDOKU.givens.map((row) => row.slice());
}

function sudokuCells() {
  return [...els.sudokuGrid.querySelectorAll('.wg-cell')];
}

function renderSudoku() {
  const conflicts = sudokuConflicts(state.sudoku);
  const selected = state.selected;
  const selectedValue = selected ? state.sudoku[selected.row][selected.col] : 0;

  sudokuCells().forEach((cell) => {
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    const given = SUDOKU.givens[row][col] !== 0;
    const value = state.sudoku[row][col];
    const key = cellKey(row, col);

    cell.textContent = value ? String(value) : '';
    cell.classList.toggle('wg-cell--clash', conflicts.has(key));
    cell.classList.toggle('wg-cell--hint', state.hints.has(key));
    cell.classList.remove('wg-cell--selected', 'wg-cell--peer', 'wg-cell--same', 'wg-cell--solved');

    if (selected) {
      const isSelected = !given && selected.row === row && selected.col === col;
      const isPeer =
        selected.row === row ||
        selected.col === col ||
        (Math.floor(selected.row / 2) === Math.floor(row / 2) && Math.floor(selected.col / 2) === Math.floor(col / 2));
      if (isSelected) cell.classList.add('wg-cell--selected');
      else if (isPeer) cell.classList.add('wg-cell--peer');
      if (!isSelected && selectedValue && value === selectedValue) cell.classList.add('wg-cell--same');
    }

    const status = value
      ? given
        ? `${value}, vorgegeben`
        : `${value}${state.hints.has(key) ? ', Tipp' : ''}`
      : 'leer';
    cell.setAttribute('aria-label', `Zeile ${row + 1}, Spalte ${col + 1}: ${status}`);
    cell.setAttribute('aria-pressed', String(Boolean(selected && selected.row === row && selected.col === col)));
  });
}

function buildSudoku() {
  els.sudokuGrid.innerHTML = '';
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const given = SUDOKU.givens[row][col] !== 0;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'wg-cell';
      cell.dataset.row = String(row);
      cell.dataset.col = String(col);
      if (col === 1) cell.classList.add('wg-cell--edge-x');
      if (row === 1) cell.classList.add('wg-cell--edge-y');
      if (given) {
        cell.classList.add('wg-cell--given');
        cell.disabled = true;
        cell.tabIndex = -1;
      }
      cell.addEventListener('click', () => {
        if (given || state.sudokuSolved) return;
        state.selected = { row, col };
        renderSudoku();
        const padButton = els.sudokuGrid.parentElement.querySelector('.wg-key');
        if (padButton) padButton.focus({ preventScroll: true });
      });
      els.sudokuGrid.appendChild(cell);
    }
  }
  renderSudoku();
}

function countFilled() {
  let filled = 0;
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      if (state.sudoku[row][col]) filled += 1;
    }
  }
  return filled;
}

function completeSudoku() {
  state.sudokuSolved = true;
  state.done.add(2);
  state.selected = null;
  renderSudoku();
  sudokuCells().forEach((cell) => {
    cell.classList.remove('wg-cell--hint', 'wg-cell--clash');
    cell.classList.add('wg-cell--solved');
  });
  setFeedback(els.sudokuFeedback, 'Perfekt gelöst! Jede Zeile, jede Spalte und jeder Block stimmt. ✨');
  renderProgress(2);
  window.setTimeout(() => showStation(3), 1500);
}

function setSudokuDigit(digit) {
  const selected = state.selected;
  if (state.sudokuSolved) return;
  if (!selected) {
    setFeedback(els.sudokuFeedback, 'Tippe zuerst auf ein leeres Feld.', true);
    return;
  }
  state.sudoku[selected.row][selected.col] = digit;
  state.hints.delete(cellKey(selected.row, selected.col));
  renderSudoku();

  const conflicts = sudokuConflicts(state.sudoku);
  if (conflicts.size > 0) {
    state.sudokuAttempts += 1;
    setFeedback(
      els.sudokuFeedback,
      feedbackFor(FEEDBACK.sudokuRule, state.sudokuAttempts - 1),
      true,
    );
    return;
  }
  if (sudokuIsSolved(state.sudoku)) {
    completeSudoku();
    return;
  }
  const filled = countFilled();
  setFeedback(
    els.sudokuFeedback,
    filled === 16 ? 'Fast! Ein Feld stimmt noch nicht.' : 'Sieht gut aus – weiter so!',
    true,
  );
}

function bindSudoku() {
  els.sudokuGrid.addEventListener('keydown', (event) => {
    if (!state.selected || state.sudokuSolved) return;
    if (/^[1-4]$/.test(event.key)) {
      event.preventDefault();
      setSudokuDigit(Number(event.key));
    } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
      event.preventDefault();
      setSudokuDigit(0);
    }
  });

  document.querySelectorAll('.wg-key').forEach((key) => {
    key.addEventListener('click', () => {
      if (key.hasAttribute('data-clear')) {
        if (!state.selected) {
          setFeedback(els.sudokuFeedback, 'Tippe zuerst auf ein leeres Feld.', true);
          return;
        }
        state.sudoku[state.selected.row][state.selected.col] = 0;
        state.hints.delete(cellKey(state.selected.row, state.selected.col));
        renderSudoku();
        setFeedback(els.sudokuFeedback, 'Feld geleert.', true);
        return;
      }
      setSudokuDigit(Number(key.dataset.digit));
    });
  });

  els.sudokuHelp.addEventListener('click', () => {
    if (state.sudokuSolved) {
      els.sudokuTip.hidden = false;
      els.sudokuTip.textContent = 'Du hast das Sudoku schon gelöst. ✨';
      return;
    }
    const empties = sudokuEmptyCells(SUDOKU.givens);
    const next = empties.find(
      ({ row, col }) => state.sudoku[row][col] !== SUDOKU.solution[row][col],
    );
    if (!next) {
      els.sudokuTip.hidden = true;
      return;
    }
    state.sudoku[next.row][next.col] = SUDOKU.solution[next.row][next.col];
    state.hints.add(cellKey(next.row, next.col));
    state.selected = { row: next.row, col: next.col };
    renderSudoku();
    els.sudokuTip.hidden = false;
    els.sudokuTip.textContent = `${FEEDBACK.hint}In Zeile ${next.row + 1}, Spalte ${next.col + 1} gehört die ${SUDOKU.solution[next.row][next.col]}.`;
    if (sudokuIsSolved(state.sudoku)) completeSudoku();
  });
}

/* ---------- Station 3: secret code ---------- */

function buildCodeTasks() {
  els.codeList.innerHTML = CODE_TASKS.map(
    (task, index) => `
      <li class="wg-code-row" data-index="${index}">
        <span class="wg-code-expr">${task.expression} =</span>
        <input class="wg-code-exp" type="text" inputmode="numeric" autocomplete="off"
          maxlength="2" placeholder="?" data-index="${index}"
          aria-label="${task.expression} – Ergebnis in Zahlen">
        <output class="wg-code-letter is-empty" aria-hidden="true">?</output>
      </li>`,
  ).join('');
}

function updateCodeLetter(input) {
  const row = input.closest('.wg-code-row');
  const letter = row.querySelector('.wg-code-letter');
  const value = Number(input.value.trim());
  const character = /^\d+$/.test(input.value.trim()) ? letterForNumber(value) : '';
  letter.textContent = character || '?';
  letter.classList.toggle('is-empty', !character);
  row.classList.remove('is-wrong');
}

function bindCode() {
  els.codeList.addEventListener('input', (event) => {
    const input = event.target.closest('.wg-code-exp');
    if (input) updateCodeLetter(input);
  });

  els.codeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.done.has(3)) return;
    const inputs = [...els.codeList.querySelectorAll('.wg-code-exp')];
    const values = inputs.map((input) => Number(input.value.trim()));
    if (inputs.some((input) => !/^\d+$/.test(input.value.trim()))) {
      setFeedback(els.codeFeedback, 'Fülle bitte alle fünf Felder aus.', true);
      return;
    }
    const wrongInputs = inputs.filter((input, index) => values[index] !== CODE_TASKS[index].answer);
    inputs.forEach((input) => {
      const row = input.closest('.wg-code-row');
      row.classList.remove('is-wrong', 'is-right');
    });
    if (wrongInputs.length === 0) {
      inputs.forEach((input) => {
        const index = Number(input.dataset.index);
        const row = input.closest('.wg-code-row');
        row.classList.add('is-right');
        const letter = row.querySelector('.wg-code-letter');
        letter.textContent = CODE_TASKS[index].letter;
        letter.classList.remove('is-empty');
        input.disabled = true;
      });
      state.done.add(3);
      setFeedback(els.codeFeedback, `${CODE_WORD} – der Code ist geknackt! ✨`);
      renderProgress(3);
      window.setTimeout(showFinale, 1200);
      return;
    }
    state.codeAttempts += 1;
    wrongInputs.forEach((input) => input.closest('.wg-code-row').classList.add('is-wrong'));
    setFeedback(els.codeFeedback, feedbackFor(FEEDBACK.wrong, state.codeAttempts - 1), true);
    wrongInputs[0].focus();
  });
}

/* ---------- Finale ---------- */

function renderFinaleWord() {
  els.finaleTitle.innerHTML = [...CODE_WORD]
    .map((character, index) => `<span style="--i:${index}">${character}</span>`)
    .join('');
}

function renderMessage() {
  const styles = [
    'wg-message__intro',
    'wg-message__formula',
    'wg-message__body',
    'wg-message__body',
    'wg-message__sign',
  ];
  els.message.innerHTML = FINAL_MESSAGE.map(
    (line, index) =>
      `<p class="${styles[index] || 'wg-message__body'}" style="--i:${index}">${line}</p>`,
  ).join('');
}

function bindFinale() {
  els.openGift.addEventListener('click', () => {
    if (state.giftOpen) return;
    state.giftOpen = true;
    els.gift.classList.add('is-open');
    els.openGift.disabled = true;
    els.openGift.hidden = true;
    burstFinale();
    renderMessage();
    els.message.hidden = false;
    window.setTimeout(() => {
      els.message.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 120);
  });
}

/* ---------- Restart ---------- */

function resetGame() {
  state.done.clear();
  state.sudoku = freshSudoku();
  state.selected = null;
  state.hints.clear();
  state.sudokuSolved = false;
  state.sequenceAttempts = 0;
  state.sudokuAttempts = 0;
  state.codeAttempts = 0;
  state.giftOpen = false;

  els.sequenceInput.value = '';
  els.sequenceInput.disabled = false;
  els.sequenceInput.classList.remove('is-shake');
  els.sequenceForm.querySelector('button').disabled = false;
  els.sequenceFeedback.textContent = '';
  els.sequenceStars.innerHTML = '';

  els.sudokuFeedback.textContent = '';
  els.sudokuTip.hidden = true;
  els.sudokuTip.textContent = '';

  els.codeFeedback.textContent = '';
  els.codeList.querySelectorAll('.wg-code-row').forEach((row) => {
    row.classList.remove('is-right', 'is-wrong');
    const input = row.querySelector('.wg-code-exp');
    input.disabled = false;
    input.value = '';
    const letter = row.querySelector('.wg-code-letter');
    letter.textContent = '?';
    letter.classList.add('is-empty');
  });

  buildSudoku();
  els.gift.classList.remove('is-open');
  els.openGift.disabled = false;
  els.openGift.hidden = false;
  els.burst.innerHTML = '';
  els.message.hidden = true;
  els.message.innerHTML = '';
  els.finaleTitle.textContent = CODE_WORD;

  showStart();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

/* ---------- Boot ---------- */

function init() {
  state.sudoku = freshSudoku();
  buildSky();
  buildSudoku();
  buildCodeTasks();
  bindSequence();
  bindSudoku();
  bindCode();
  bindFinale();

  els.startButton.addEventListener('click', () => showStation(1));
  els.restart.addEventListener('click', () => resetGame());

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', buildSky);

  renderProgress(0);
}

init();
