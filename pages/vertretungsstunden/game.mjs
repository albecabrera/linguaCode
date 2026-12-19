import { initialState, legalMoves, applyMove, isCheck, getStatus, squareName } from './chess.mjs';
import { chooseMove } from './ai.mjs';
import { createBoard } from './board.mjs';
import { createSoundController } from './sound.mjs';
import { createMatchClock, formatClock } from './clock.mjs';

const resultText = { w: 'Weiß gewinnt', b: 'Schwarz gewinnt', draw: 'Remis' };
const reasonText = {
  checkmate: 'Schachmatt', stalemate: 'Patt', 'fifty-move': 'Remis durch die 50-Züge-Regel',
  'insufficient-material': 'Remis wegen unzureichenden Materials', threefold: 'Remis durch dreifache Stellungswiederholung',
};

function statusText(status, state, config) {
  if (status.over) return `${reasonText[status.reason] || 'Spiel beendet'} – ${resultText[status.result] || 'Remis'}`;
  const player = state.turn === 'w' ? config.whiteName : config.blackName;
  return `${player} ist am Zug${status.check ? ' – Schach!' : ''}`;
}

function moveText(san, index) {
  return `${index % 2 === 0 ? `${Math.floor(index / 2) + 1}.` : '…'} ${san}`;
}

export function mountGame(root, config = {}) {
  if (!root) throw new Error('Ein Ziel für das Spiel ist erforderlich.');
  const settings = {
    whiteName: config.whiteName || 'Weiß',
    blackName: config.blackName || (config.mode === 'computer' ? 'Computer' : 'Schwarz'),
    mode: config.mode === 'computer' ? 'computer' : 'hotseat',
    aiLevel: config.aiLevel || 'easy',
    orientation: config.orientation || 'white',
    tournamentName: config.tournamentName || '',
  };
  let state = initialState();
  let lastMove = null;
  let aiTimer = null;
  let destroyed = false;
  let finished = false;
  let boardView;
  const sound = createSoundController();
  const clock = createMatchClock({ onTick: updateClock });

  root.replaceChildren();
  const screen = document.createElement('section');
  screen.className = 'vst-game';
  screen.innerHTML = `
    <div class="vst-game__topline"><div class="vst-game__players"><span class="vst-player vst-player--white"></span><span class="vst-player vst-player--black"></span></div><div class="vst-status" role="status" aria-live="polite"></div></div>
    <div class="vst-game__tools"><div class="vst-clock" aria-live="off"><strong class="vst-clock__time">00:00</strong><label>Limit <select class="vst-clock__limit"><option value="">∞</option><option value="5">5 min</option><option value="10">10 min</option><option value="15">15 min</option><option value="30">30 min</option></select></label><span class="vst-clock__expired" hidden>Zeit abgelaufen</span><div class="vst-clock__track" role="progressbar" aria-label="Verbleibende Zeit" aria-valuemin="0" aria-valuemax="100"><span class="vst-clock__bar"></span></div></div><div class="vst-game__tool-buttons"><button type="button" class="vst-button vst-fullscreen" aria-pressed="false">Vollbild</button><button type="button" class="vst-button vst-sound" aria-pressed="true">Ton an</button></div></div>
    <div class="vst-game__layout"><div class="vst-game__board-wrap"><div class="vst-game__tournament"></div><div class="vst-game__board"></div></div><aside class="vst-game__side"><h2>Züge</h2><ol class="vst-moves"></ol></aside></div>
    <div class="vst-game__actions"><button type="button" class="vst-button vst-button--primary vst-restart">Neustart</button><button type="button" class="vst-button vst-resign">Aufgeben</button><button type="button" class="vst-button vst-exit">Zurück</button></div>
    <div class="vst-game__banner" hidden role="alert"></div>`;
  root.append(screen);
  const statusNode = screen.querySelector('.vst-status');
  const banner = screen.querySelector('.vst-game__banner');
  const movesNode = screen.querySelector('.vst-moves');
  const clockTime = screen.querySelector('.vst-clock__time');
  const clockBar = screen.querySelector('.vst-clock__bar');
  const clockTrack = screen.querySelector('.vst-clock__track');
  const clockExpired = screen.querySelector('.vst-clock__expired');
  const limitSelect = screen.querySelector('.vst-clock__limit');
  const fullscreenButton = screen.querySelector('.vst-fullscreen');
  const soundButton = screen.querySelector('.vst-sound');
  screen.querySelector('.vst-player--white').textContent = `♔ ${settings.whiteName}`;
  screen.querySelector('.vst-player--black').textContent = `♚ ${settings.blackName}`;
  const tournamentHeader = screen.querySelector('.vst-game__tournament');
  tournamentHeader.textContent = settings.tournamentName;
  tournamentHeader.hidden = !settings.tournamentName;
  const exitButton = screen.querySelector('.vst-exit');
  exitButton.hidden = typeof config.onExit !== 'function';

  function updateClock(value) {
    const seconds = value.remaining === null ? value.elapsed : value.remaining;
    clockTime.textContent = formatClock(seconds);
    clockBar.style.width = `${value.remaining === null ? 0 : value.progress}%`;
    clockTrack.setAttribute('aria-valuenow', String(value.remaining === null ? 0 : Math.round(value.progress)));
    clockTrack.classList.toggle('is-low', value.remaining !== null && value.progress < 20 && !value.expired);
    clockExpired.hidden = !value.expired;
  }
  function syncFullscreen() {
    const active = document.fullscreenElement === screen;
    fullscreenButton.textContent = active ? 'Vollbild beenden' : 'Vollbild';
    fullscreenButton.setAttribute('aria-pressed', String(active));
    screen.classList.toggle('is-fullscreen', active);
  }
  function currentStatus() { return getStatus(state); }
  function inputBlocked() { return destroyed || finished || (settings.mode === 'computer' && state.turn === 'b'); }
  function orientation() {
    if (settings.orientation !== 'auto') return settings.orientation;
    return state.turn === 'b' ? 'black' : 'white';
  }
  function render() {
    if (destroyed) return;
    const status = currentStatus();
    statusNode.textContent = statusText(status, state, settings);
    screen.classList.toggle('is-check', status.check);
    movesNode.replaceChildren();
    state.sanHistory.forEach((san, index) => {
      const item = document.createElement('li');
      item.textContent = moveText(san, index);
      movesNode.append(item);
    });
    if (state.sanHistory.length) movesNode.lastElementChild?.scrollIntoView?.({ block: 'nearest' });
    boardView.update();
  }
  function finish(result, reason) {
    if (finished || destroyed) return;
    finished = true;
    clock.stop();
    sound.playEnd();
    if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
    const finalStatus = { over: true, result, reason, check: isCheck(state) };
    banner.hidden = false;
    banner.textContent = `${reasonText[reason] || 'Aufgabe'} – ${resultText[result] || 'Remis'}`;
    statusNode.textContent = banner.textContent;
    boardView.update();
    config.onFinish?.({ result, reason, moves: state.sanHistory.length });
    void finalStatus;
  }
  function checkFinished() {
    const status = currentStatus();
    if (status.over) finish(status.result, status.reason);
    return status.over;
  }
  function scheduleComputer() {
    if (settings.mode !== 'computer' || state.turn !== 'b' || finished || destroyed) return;
    if (aiTimer) clearTimeout(aiTimer);
    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (destroyed || finished || state.turn !== 'b') return;
      const move = chooseMove(state, { level: settings.aiLevel });
      if (move) applyAndNotify(move);
    }, 250);
  }
  function applyAndNotify(move) {
    if (finished || destroyed) return;
    const captured = Boolean(move.capture || state.board[move.to] || (state.board[move.from]?.type === 'p' && state.enPassant === move.to));
    state = applyMove(state, move);
    lastMove = move;
    sound.playMove({ capture: captured, check: isCheck(state) });
    config.onMove?.({ moves: state.sanHistory.length });
    render();
    if (!checkFinished()) scheduleComputer();
  }
  function handleMove(move) {
    if (inputBlocked()) return;
    if (!legalMoves(state).some((candidate) => candidate.from === move.from && candidate.to === move.to && (candidate.promotion || !move.promotion))) return;
    applyAndNotify(move);
  }
  function restart() {
    if (aiTimer) clearTimeout(aiTimer);
    aiTimer = null; state = initialState(); lastMove = null; finished = false; banner.hidden = true;
    clock.reset();
    render();
  }

  boardView = createBoard(screen.querySelector('.vst-game__board'), {
    getState: () => state,
    getStatus: currentStatus,
    getLegalMoves: (current) => legalMoves(current),
    getLastMove: () => lastMove,
    getOrientation: orientation,
    isBlocked: inputBlocked,
    onMove: handleMove,
  });
  screen.querySelector('.vst-restart').addEventListener('click', restart);
  limitSelect.addEventListener('change', () => clock.setLimit(limitSelect.value ? Number(limitSelect.value) : null));
  soundButton.setAttribute('aria-pressed', String(!sound.isMuted()));
  soundButton.textContent = sound.isMuted() ? 'Ton aus' : 'Ton an';
  soundButton.addEventListener('click', () => { sound.setMuted(!sound.isMuted()); soundButton.setAttribute('aria-pressed', String(!sound.isMuted())); soundButton.textContent = sound.isMuted() ? 'Ton aus' : 'Ton an'; });
  fullscreenButton.addEventListener('click', () => {
    if (!document.fullscreenElement) screen.requestFullscreen?.().catch?.(() => {});
    else if (document.fullscreenElement === screen) document.exitFullscreen?.().catch?.(() => {});
  });
  document.addEventListener('fullscreenchange', syncFullscreen);
  screen.querySelector('.vst-resign').addEventListener('click', () => {
    if (!finished) finish(state.turn === 'w' ? 'b' : 'w', 'resignation');
  });
  exitButton.addEventListener('click', () => config.onExit?.());
  clock.reset();
  syncFullscreen();
  render();

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (aiTimer) clearTimeout(aiTimer);
      aiTimer = null;
      document.removeEventListener('fullscreenchange', syncFullscreen);
      clock.destroy();
      sound.destroy();
      boardView.destroy();
      root.replaceChildren();
    },
  };
}
