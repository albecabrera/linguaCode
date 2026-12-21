// Ansicht des Kreuzworträtsels: Raster, Aufträge, Lösungsleiste, Satz am Ende,
// Kurzlink und QR-Code. Baut ausschließlich auf kreuzwort.mjs auf und stellt
// keine Netzwerkanfragen.

import { t } from './i18n.mjs';
import { CROSSWORD_META, CROSSWORD_SOURCES, CROSSWORD_ENTRIES, CROSSWORD_AUFTRAG } from './kreuzwort-data.mjs';
import {
  createBoard, emptyKreuzwortState, withLetter, cellLetter, entryStatus, wrongCells,
  sentenceProgress, orderProgress, currentOrder, boardComplete, nextCell, entriesOfCell,
  clueNumber, sentenceEntries, serializeKreuzwortState, parseKreuzwortState, CROSSWORD_STORAGE_KEY,
} from './kreuzwort.mjs';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function readState(board) {
  try { return parseKreuzwortState(localStorage.getItem(CROSSWORD_STORAGE_KEY), board); } catch { return emptyKreuzwortState(); }
}

function writeState(state) {
  try { localStorage.setItem(CROSSWORD_STORAGE_KEY, serializeKreuzwortState(state)); } catch { /* optional */ }
}

function clearState() {
  try { localStorage.removeItem(CROSSWORD_STORAGE_KEY); } catch { /* optional */ }
}

export function mountKreuzwort(host, options = {}) {
  const board = createBoard(CROSSWORD_ENTRIES);
  const orders = CROSSWORD_AUFTRAG;
  const orderIds = Object.keys(orders);
  const marks = sentenceEntries(board);
  const markedCells = new Map();
  for (const entry of marks) markedCells.set(entry.cellIds[entry.markedIndex], entry.id);

  let state = readState(board);
  let activeCellId = null;
  let activeEntryId = null;
  let direction = 'across';
  let finished = false;
  let destroyed = false;

  document.body.classList.add('kw-active');

  const root = el('div', 'kw-view');
  const bg = el('div', 'kw-bg');
  bg.setAttribute('aria-hidden', 'true');
  const band = el('div', 'kw-band');
  bg.append(band);

  const shell = el('div', 'kw-shell');
  const head = el('header', 'kw-head');
  const kicker = el('p', 'kw-kicker', t('kreuzwort.kicker'));
  const title = el('h1', 'kw-title', t('kreuzwort.title'));
  const sub = el('p', 'kw-sub', t('kreuzwort.subtitle'));
  const progress = el('p', 'kw-progress');
  head.append(kicker, title, sub, progress);

  const sentenceBar = el('section', 'kw-sentence');
  sentenceBar.setAttribute('aria-live', 'polite');
  const sentenceLabel = el('p', 'kw-sentence__label', t('kreuzwort.sentenceLabel'));
  const sentenceSlots = el('ol', 'kw-sentence__slots');
  const slotNodes = marks.map(() => {
    const slot = el('li', 'kw-sentence__slot');
    slot.setAttribute('aria-hidden', 'true');
    sentenceSlots.append(slot);
    return slot;
  });
  sentenceBar.append(sentenceLabel, sentenceSlots);

  const body = el('div', 'kw-body');
  const gridWrap = el('section', 'kw-grid-wrap');
  gridWrap.setAttribute('aria-label', t('kreuzwort.gridLabel'));
  const grid = el('div', 'kw-grid');
  grid.style.setProperty('--kw-cols', String(board.cols));
  grid.style.setProperty('--kw-rows', String(board.rows));
  grid.setAttribute('role', 'grid');
  const cellNodes = new Map();
  const letterNodes = new Map();
  for (const cell of board.cells.values()) {
    const node = el('button', 'kw-cell');
    node.type = 'button';
    node.dataset.cell = cell.id;
    node.setAttribute('role', 'gridcell');
    node.style.gridRow = String(cell.row + 1);
    node.style.gridColumn = String(cell.col + 1);
    if (cell.number) node.append(el('span', 'kw-cell__number', String(cell.number)));
    const letter = el('span', 'kw-cell__letter');
    node.append(letter);
    if (markedCells.has(cell.id)) node.classList.add('is-marked');
    node.addEventListener('click', () => selectCell(cell.id, true));
    cellNodes.set(cell.id, node);
    letterNodes.set(cell.id, letter);
    grid.append(node);
  }
  const keyboard = el('div', 'kw-keyboard');
  for (const letter of LETTERS) {
    const key = el('button', 'kw-key', letter);
    key.type = 'button';
    key.addEventListener('click', () => typeLetter(letter));
    keyboard.append(key);
  }
  const erase = el('button', 'kw-key kw-key--wide', t('kreuzwort.erase'));
  erase.type = 'button';
  erase.addEventListener('click', () => typeLetter(''));
  keyboard.append(erase);
  gridWrap.append(grid);
  const keyboardPanel = el('div', 'kw-keyboard-panel');
  keyboardPanel.append(keyboard);

  const clues = el('section', 'kw-clues');
  clues.setAttribute('aria-label', t('kreuzwort.cluesLabel'));
  const clueList = el('div', 'kw-clue-list');
  clues.append(clueList);
  body.append(gridWrap, keyboardPanel, clues);

  const actions = el('footer', 'kw-actions');
  const restart = el('button', 'kw-button kw-button--ghost', t('kreuzwort.restart'));
  restart.type = 'button';
  restart.addEventListener('click', () => {
    clearState();
    state = emptyKreuzwortState();
    finished = false;
    activeCellId = null;
    activeEntryId = null;
    finalHost.replaceChildren();
    root.classList.remove('is-finished');
    update();
    sentenceBar.classList.remove('is-complete');
  });
  const source = el('a', 'kw-source', t('kreuzwort.sourceNote'));
  source.href = CROSSWORD_SOURCES.startseite;
  source.target = '_blank';
  source.rel = 'noopener';
  actions.append(restart, source);
  const finalHost = el('div', 'kw-final-host');

  shell.append(head, sentenceBar, body, finalHost, actions);
  root.append(bg, shell);
  host.replaceChildren(root);

  // --- Auswahl und Eingabe -------------------------------------------------
  function entriesAt(cellIdValue) {
    return entriesOfCell(board, cellIdValue);
  }

  function activeOrder() {
    return currentOrder(board, state, orders);
  }

  function selectCell(cellIdValue, preferOtherDirection = false) {
    const candidates = entriesAt(cellIdValue);
    if (!candidates.length) return;
    activeCellId = cellIdValue;
    // Beim zweiten Klick auf dieselbe Zelle in die andere Richtung springen.
    if (preferOtherDirection && candidates.includes(activeEntryId)) {
      const other = candidates.find((id) => id !== activeEntryId);
      if (other && !isLocked(other)) activeEntryId = other;
    } else if (!candidates.includes(activeEntryId)) {
      const open = candidates.find((id) => !isLocked(id));
      activeEntryId = open ?? candidates[0];
    } else if (isLocked(activeEntryId)) {
      activeEntryId = candidates.find((id) => !isLocked(id)) ?? activeEntryId;
    }
    const chosen = board.byId.get(activeEntryId);
    direction = chosen?.dir ?? 'across';
    update();
  }

  function isLocked(entryId) {
    const order = activeOrder();
    return !order.entries.includes(entryId) && entryStatus(board, state, entryId) !== 'solved';
  }

  function selectEntry(entryId) {
    const entry = board.byId.get(entryId);
    if (!entry || isLocked(entryId)) return;
    activeEntryId = entryId;
    direction = entry.dir;
    const empty = entry.cellIds.find((id) => !cellLetter(state, id)) ?? entry.cellIds[0];
    activeCellId = empty;
    update();
    cellNodes.get(empty)?.focus({ preventScroll: true });
  }

  function typeLetter(value) {
    if (!activeCellId) {
      const order = activeOrder();
      const first = board.byId.get(order.entries[0]);
      if (first) selectEntry(first.id);
      if (!activeCellId) return;
    }
    if (activeEntryId && isLocked(activeEntryId)) return;
    const next = withLetter(state, activeCellId, value);
    state = next;
    writeState(state);
    if (value) {
      const along = activeEntryId ?? entriesAt(activeCellId)[0];
      const entry = along ? board.byId.get(along) : null;
      if (entry) {
        const index = entry.cellIds.indexOf(activeCellId);
        const nextEmpty = entry.cellIds.slice(index + 1).find((id) => !cellLetter(state, id));
        if (nextEmpty) activeCellId = nextEmpty;
      }
    }
    update();
    checkProgress();
  }

  function moveBy(dRow, dCol) {
    if (!activeCellId) return;
    const cell = board.cells.get(activeCellId);
    const next = board.cells.get(`${cell.row + dRow}:${cell.col + dCol}`);
    if (!next) return;
    activeCellId = next.id;
    const along = entriesAt(next.id).find((id) => board.byId.get(id).dir === direction) ?? entriesAt(next.id)[0];
    if (along && !isLocked(along)) activeEntryId = along;
    update();
  }

  function onKeyDown(event) {
    if (destroyed) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Tab') return;
    if (/^[a-zA-Z]$/.test(event.key)) { event.preventDefault(); typeLetter(event.key); return; }
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (!activeCellId) return;
      const along = activeEntryId;
      if (cellLetter(state, activeCellId)) {
        state = withLetter(state, activeCellId, '');
      } else if (along) {
        const index = board.byId.get(along).cellIds.indexOf(activeCellId);
        const previous = board.byId.get(along).cellIds[index - 1];
        if (previous) { activeCellId = previous; state = withLetter(state, previous, ''); }
      }
      writeState(state);
      update();
      checkProgress();
      return;
    }
    if (event.key === 'ArrowRight') { event.preventDefault(); moveBy(0, 1); return; }
    if (event.key === 'ArrowLeft') { event.preventDefault(); moveBy(0, -1); return; }
    if (event.key === 'ArrowDown') { event.preventDefault(); moveBy(1, 0); return; }
    if (event.key === 'ArrowUp') { event.preventDefault(); moveBy(-1, 0); return; }
    if (event.key === 'Enter' && activeEntryId) {
      event.preventDefault();
      const order = activeOrder();
      const index = order.entries.indexOf(activeEntryId);
      const following = order.entries.slice(index + 1).concat(order.entries.slice(0, index)).find((id) => entryStatus(board, state, id) !== 'solved');
      if (following) selectEntry(following);
    }
  }
  document.addEventListener('keydown', onKeyDown);

  // --- Darstellung ---------------------------------------------------------
  function update() {
    const order = activeOrder();
    const entry = activeEntryId ? board.byId.get(activeEntryId) : null;
    const activeCells = new Set(entry ? entry.cellIds : []);
    const selectedCell = activeCellId ? board.cells.get(activeCellId) : null;

    for (const [id, node] of cellNodes) {
      const value = cellLetter(state, id);
      letterNodes.get(id).textContent = value;
      node.classList.toggle('is-selected', id === activeCellId);
      node.classList.toggle('is-word', activeCells.has(id));
      node.classList.toggle('is-filled', Boolean(value));
    }
    if (selectedCell) {
      const along = entry;
      let wrongHere = false;
      if (along && entryStatus(board, state, along.id) === 'wrong') wrongHere = wrongCells(board, state, along.id).includes(activeCellId);
      cellNodes.get(activeCellId)?.classList.toggle('is-wrong', wrongHere);
    }

    const sentence = sentenceProgress(board, state);
    slotNodes.forEach((slot, index) => {
      const letter = sentence.letters[index] ?? '';
      if (slot.textContent !== letter) {
        slot.textContent = letter;
        slot.classList.toggle('is-new', Boolean(letter));
      }
      slot.classList.toggle('is-filled', Boolean(letter));
    });

    const solvedCount = board.entries.filter((item) => entryStatus(board, state, item.id) === 'solved').length;
    progress.textContent = t('kreuzwort.progress', {
      order: orderIds.indexOf(order.id) + 1,
      orders: orderIds.length,
      solved: solvedCount,
      total: board.entries.length,
    });

    renderClues(order, sentence);
    return sentence;
  }

  function renderClues(order, sentence) {
    clueList.replaceChildren();
    orderIds.forEach((orderId, index) => {
      const group = orders[orderId];
      const groupProgress = orderProgress(board, state, group.entries);
      const locked = orderId !== order.id && !groupProgress.complete;
      const block = el('article', `kw-order${orderId === order.id ? ' is-current' : ''}${locked ? ' is-locked' : ''}${groupProgress.complete ? ' is-complete' : ''}`);
      const headRow = el('header', 'kw-order__head');
      headRow.append(el('h2', 'kw-order__title', t(group.key)));
      headRow.append(el('span', 'kw-order__count', `${groupProgress.solved}/${groupProgress.total}`));
      block.append(headRow);
      if (locked) block.append(el('p', 'kw-order__locked', t('kreuzwort.orderLocked')));
      const list = el('ul', 'kw-order__list');
      for (const entryId of group.entries) {
        const item = board.byId.get(entryId);
        const status = entryStatus(board, state, entryId);
        const row = el('li', `kw-clue is-${status}${entryId === activeEntryId ? ' is-active' : ''}`);
        const trigger = el('button', 'kw-clue__button');
        trigger.type = 'button';
        trigger.disabled = locked;
        const number = el('span', 'kw-clue__number', String(clueNumber(board, entryId)));
        const dir = el('span', 'kw-clue__dir', item.dir === 'across' ? '→' : '↓');
        const text = el('span', 'kw-clue__text', item.clue);
        const mark = el('span', 'kw-clue__mark', status === 'solved' ? '✓' : '');
        trigger.append(number, dir, text, mark);
        trigger.addEventListener('click', () => selectEntry(entryId));
        row.append(trigger);
        if (status === 'solved') {
          const link = el('a', 'kw-clue__source', t('kreuzwort.sourceLink'));
          link.href = CROSSWORD_SOURCES[item.source];
          link.target = '_blank';
          link.rel = 'noopener';
          row.append(link);
        }
        list.append(row);
      }
      block.append(list);
      clueList.append(block);
    });
    if (sentence.complete && !finished) finish(sentence);
  }

  function checkProgress() {
    const sentence = sentenceProgress(board, state);
    if (sentence.complete && !finished) finish(sentence);
  }

  function finish(sentence) {
    finished = true;
    root.classList.add('is-finished');
    sentenceBar.classList.add('is-complete');
    showFinal(sentence);
  }

  function showFinal(sentence) {
    finalHost.replaceChildren();
    const panel = el('section', 'kw-final');
    panel.append(el('p', 'kw-final__kicker', t('kreuzwort.finalKicker')));
    const text = el('h2', 'kw-final__text');
    text.setAttribute('aria-label', CROSSWORD_META.sentenceText);
    CROSSWORD_META.sentenceText.split('').forEach((character, index) => {
      const span = el('span', character === ' ' ? 'kw-final__space' : 'kw-final__letter', character === ' ' ? '\u00a0' : character);
      span.style.setProperty('--kw-letter-delay', `${index * 70}ms`);
      text.append(span);
    });
    panel.append(text);
    panel.append(el('p', 'kw-final__note', t('kreuzwort.finalNote', { total: board.entries.length })));

    const share = el('div', 'kw-share');
    const qr = el('div', 'kw-share__qr');
    const url = CROSSWORD_META.shortLinkUrl;
    try {
      const code = globalThis.qrcode(0, 'M');
      code.addData(url);
      code.make();
      const image = el('img');
      image.src = code.createDataURL(6, 0);
      image.alt = t('kreuzwort.qrAlt');
      image.width = 168;
      image.height = 168;
      qr.append(image);
    } catch {
      qr.append(el('p', 'kw-share__error', t('kreuzwort.qrError')));
    }
    const details = el('div', 'kw-share__details');
    details.append(el('p', 'kw-share__label', t('kreuzwort.shortLinkLabel')));
    const link = el('a', 'kw-share__link', url);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    const input = el('input', 'kw-share__input');
    input.readOnly = true;
    input.value = url;
    input.setAttribute('aria-label', t('kreuzwort.shortLinkLabel'));
    const copy = el('button', 'kw-button kw-button--primary', t('kreuzwort.copyLink'));
    copy.type = 'button';
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(url); } catch { input.select(); }
      copy.textContent = t('kreuzwort.copied');
    });
    details.append(link, input, copy);
    share.append(qr, details);
    panel.append(share);
    finalHost.append(panel);
    if (!prefersReducedMotion()) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    options.onFinish?.(sentence);
  }

  update();
  if (sentenceProgress(board, state).complete) finish(sentenceProgress(board, state));

  return {
    destroy() {
      destroyed = true;
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('kw-active');
    },
    refreshLanguage() {
      kicker.textContent = t('kreuzwort.kicker');
      title.textContent = t('kreuzwort.title');
      sub.textContent = t('kreuzwort.subtitle');
      sentenceLabel.textContent = t('kreuzwort.sentenceLabel');
      restart.textContent = t('kreuzwort.restart');
      source.textContent = t('kreuzwort.sourceNote');
      gridWrap.setAttribute('aria-label', t('kreuzwort.gridLabel'));
      clues.setAttribute('aria-label', t('kreuzwort.cluesLabel'));
      erase.textContent = t('kreuzwort.erase');
      update();
    },
    state: () => state,
  };
}
