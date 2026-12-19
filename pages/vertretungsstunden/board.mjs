import { t } from './i18n.mjs';

const PIECES = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

const PIECE_NAMES = { k: 'piece.k', q: 'piece.q', r: 'piece.r', b: 'piece.b', n: 'piece.n', p: 'piece.p' };
const PROMOTIONS = [['q', 'piece.q'], ['r', 'piece.r'], ['b', 'piece.b'], ['n', 'piece.n']];

function indexAt(row, column, orientation) {
  const actualRow = orientation === 'black' ? 7 - row : row;
  const actualColumn = orientation === 'black' ? 7 - column : column;
  return actualRow * 8 + actualColumn;
}

function squareName(index) {
  return `${String.fromCharCode(97 + (index % 8))}${8 - Math.floor(index / 8)}`;
}

function pieceLabel(piece) {
  return `${t(piece.color === 'w' ? 'piece.white' : 'piece.black')}er ${t(PIECE_NAMES[piece.type])}`;
}

function promotionChooser(container, onChoose, onCancel) {
  const dialog = document.createElement('div');
  dialog.className = 'vst-promotion';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-label', t('promotion.label'));
  dialog.innerHTML = `<div class="vst-promotion__panel"><strong>${t('promotion.title')}</strong><div class="vst-promotion__choices"></div><button type="button" class="vst-promotion__cancel">${t('promotion.cancel')}</button></div>`;
  const choices = dialog.querySelector('.vst-promotion__choices');
  PROMOTIONS.forEach(([type, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'vst-promotion__choice';
    button.textContent = t(label);
    button.setAttribute('aria-label', t(label));
    button.addEventListener('click', () => { dialog.remove(); onChoose(type); });
    choices.append(button);
  });
  dialog.querySelector('.vst-promotion__cancel').addEventListener('click', () => {
    dialog.remove();
    onCancel();
  });
  container.append(dialog);
}

export function createBoard(container, options) {
  let selected = null;
  let legalTargets = [];
  let destroyed = false;
  const board = document.createElement('div');
  board.className = 'vst-board';
  board.setAttribute('role', 'grid');
  board.setAttribute('aria-label', t('board.label'));
  container.replaceChildren(board);

  function state() { return options.getState(); }
  function orientation() {
    const requested = options.getOrientation?.() || 'white';
    return requested === 'auto' ? (state().turn === 'b' ? 'black' : 'white') : requested;
  }
  function clearSelection() { selected = null; legalTargets = []; }
  function selectedMove(to) { return legalTargets.find((move) => move.to === to); }

  function render() {
    if (destroyed) return;
    const current = state();
    const status = options.getStatus?.(current);
    const legal = options.getLegalMoves?.(current) || [];
    const lastMove = options.getLastMove?.();
    const facing = orientation();
    board.replaceChildren();
    for (let row = 0; row < 8; row += 1) {
      for (let column = 0; column < 8; column += 1) {
        const index = indexAt(row, column, facing);
        const piece = current.board[index];
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `vst-square ${(row + column) % 2 ? 'vst-square--dark' : 'vst-square--light'}`;
        button.dataset.index = String(index);
        button.setAttribute('role', 'gridcell');
        button.setAttribute('aria-label', `${t('board.square', { name: squareName(index) })}${piece ? `, ${pieceLabel(piece)}` : ''}`);
        if (selected === index) button.classList.add('is-selected');
        if (lastMove && (lastMove.from === index || lastMove.to === index)) button.classList.add('is-last-move');
        if (status?.check && piece?.type === 'k' && piece.color === current.turn) button.classList.add('is-check');
        const move = selectedMove(index);
        if (move) {
          const movingPiece = current.board[move.from];
          const capture = move.capture || current.board[move.to] || (movingPiece?.type === 'p' && current.enPassant === move.to);
          button.classList.add(capture ? 'is-capture-target' : 'is-legal-target');
          const marker = document.createElement('span');
          marker.className = 'vst-target-marker';
          marker.setAttribute('aria-hidden', 'true');
          button.append(marker);
        }
        if (piece) {
          const glyph = document.createElement('span');
          glyph.className = `vst-piece vst-piece--${piece.color}`;
          glyph.textContent = PIECES[piece.color][piece.type];
          glyph.setAttribute('aria-hidden', 'true');
          button.append(glyph);
        }
        button.addEventListener('click', () => handleSquare(index));
        board.append(button);
      }
    }
  }

  function handleSquare(index) {
    if (destroyed || options.isBlocked?.()) return;
    const current = state();
    const piece = current.board[index];
    const chosen = selectedMove(index);
    if (selected !== null && chosen) {
      const finish = (promotion) => {
        clearSelection();
        options.onMove({ ...chosen, ...(promotion ? { promotion } : {}) });
        render();
      };
      if (chosen.promotion) {
        promotionChooser(container, finish, render);
      } else finish();
      return;
    }
    if (piece?.color === current.turn) {
      const moves = (options.getLegalMoves?.(current) || []).filter((move) => move.from === index);
      if (moves.length) {
        selected = index;
        legalTargets = moves;
        render();
        return;
      }
    }
    clearSelection();
    render();
  }

  render();
  return {
    update: render,
    clearSelection,
    destroy() {
      destroyed = true;
      container.replaceChildren();
    },
  };
}

export { PIECES };
