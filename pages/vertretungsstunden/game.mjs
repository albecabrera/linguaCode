import { initialState, legalMoves, applyMove, isCheck, getStatus, squareName } from './chess.mjs';
import { chooseMove } from './ai.mjs';
import { createBoard } from './board.mjs';
import { createSoundController } from './sound.mjs';
import { createMatchClock, formatClock } from './clock.mjs';
import { t } from './i18n.mjs';

const resultText = { w: 'game.whiteWins', b: 'game.blackWins', draw: 'game.draw' };
const reasonText = {
  checkmate: 'game.checkmate', stalemate: 'game.stalemate', 'fifty-move': 'game.fiftyMove',
  'insufficient-material': 'game.insufficient', threefold: 'game.threefold', resignation: 'game.resignation',
};

function statusText(status, state, config) {
  if (status.over) return t('game.result', { reason: t(reasonText[status.reason] || 'game.over'), result: t(resultText[status.result] || 'game.draw') });
  const player = state.turn === 'w' ? config.whiteName : config.blackName;
  return status.check ? t('game.checkTurn', { name: player }) : t('game.turn', { name: player });
}

function moveText(san, index) {
  return `${index % 2 === 0 ? `${Math.floor(index / 2) + 1}.` : '…'} ${san}`;
}

export function mountGame(root, config = {}) {
  if (!root) throw new Error(t('game.targetRequired'));
  const settings = {
    whiteName: config.whiteName || t('default.white'),
    blackName: config.blackName || (config.mode === 'computer' ? t('default.computer') : t('default.black')),
    mode: config.mode === 'computer' ? 'computer' : 'hotseat',
    aiLevel: config.aiLevel || 'easy',
    orientation: config.orientation || 'white',
    tournamentName: config.tournamentName || '',
  };
  const whiteIsDefault = !config.whiteName;
  const blackIsDefault = !config.blackName;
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
    <div class="vst-game__topline"><div class="vst-game__players"><span class="vst-player vst-player--white"></span><span class="vst-player vst-player--black"></span></div><div class="vst-turn-bubble" aria-live="polite"></div><div class="vst-status" role="status" aria-live="polite"></div></div>
    <div class="vst-game__tools"><div class="vst-clock" aria-live="off"><strong class="vst-clock__time">00:00</strong><label><span class="vst-clock__limit-label"></span> <select class="vst-clock__limit"><option value="">∞</option><option value="5">5 min</option><option value="10">10 min</option><option value="15">15 min</option><option value="30">30 min</select></label><span class="vst-clock__expired" hidden></span><div class="vst-clock__track" role="progressbar" aria-label="" aria-valuemin="0" aria-valuemax="100"><span class="vst-clock__bar"></span></div></div><div class="vst-game__tool-buttons"><button type="button" class="vst-button vst-fullscreen" aria-pressed="false"></button><button type="button" class="vst-button vst-sound" aria-pressed="true"></button></div></div>
    <div class="vst-game__layout"><div class="vst-game__board-wrap"><div class="vst-game__tournament"></div><div class="vst-game__board"></div></div><aside class="vst-game__side"><h2 class="vst-moves-title"></h2><ol class="vst-moves"></ol></aside></div>
    <div class="vst-game__actions"><button type="button" class="vst-button vst-button--primary vst-restart"></button><button type="button" class="vst-button vst-resign"></button><button type="button" class="vst-button vst-exit"></button></div>
    <div class="vst-game__banner" hidden role="alert"></div>`;
  root.append(screen);
  const statusNode = screen.querySelector('.vst-status');
  const turnBubble = screen.querySelector('.vst-turn-bubble');
  const banner = screen.querySelector('.vst-game__banner');
  const movesNode = screen.querySelector('.vst-moves');
  const clockTime = screen.querySelector('.vst-clock__time');
  const clockBar = screen.querySelector('.vst-clock__bar');
  const clockTrack = screen.querySelector('.vst-clock__track');
  const clockExpired = screen.querySelector('.vst-clock__expired');
  const limitSelect = screen.querySelector('.vst-clock__limit');
  const fullscreenButton = screen.querySelector('.vst-fullscreen');
  const soundButton = screen.querySelector('.vst-sound');
  const movesTitle = screen.querySelector('.vst-moves-title');
  const restartButton = screen.querySelector('.vst-restart');
  const resignButton = screen.querySelector('.vst-resign');
  const limitLabel = screen.querySelector('.vst-clock__limit-label');
  const playersRow = screen.querySelector('.vst-game__players');
  const whiteChip = screen.querySelector('.vst-player--white');
  const blackChip = screen.querySelector('.vst-player--black');
  function applyPlayerNames() {
    if (whiteIsDefault) settings.whiteName = t('default.white');
    if (blackIsDefault) settings.blackName = settings.mode === 'computer' ? t('default.computer') : t('default.black');
    whiteChip.textContent = `♔ ${settings.whiteName}`;
    blackChip.textContent = `♚ ${settings.blackName}`;
  }
  applyPlayerNames();
  const tournamentHeader = screen.querySelector('.vst-game__tournament');
  tournamentHeader.textContent = settings.tournamentName;
  tournamentHeader.hidden = !settings.tournamentName;
  const exitButton = screen.querySelector('.vst-exit');
  exitButton.hidden = typeof config.onExit !== 'function';

  function refreshLanguage() {
    applyPlayerNames();
    limitLabel.textContent = t('game.limit');
    clockExpired.textContent = t('game.expired');
    clockTrack.setAttribute('aria-label', t('game.remaining'));
    fullscreenButton.textContent = document.fullscreenElement === screen ? t('game.fullscreenExit') : t('game.fullscreen');
    soundButton.textContent = sound.isMuted() ? t('game.soundOff') : t('game.soundOn');
    movesTitle.textContent = t('game.moves'); restartButton.textContent = t('game.restart'); resignButton.textContent = t('game.resign'); exitButton.textContent = t('game.back');
    render();
  }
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
    fullscreenButton.textContent = active ? t('game.fullscreenExit') : t('game.fullscreen');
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
    turnBubble.textContent = status.over ? statusText(status, state, settings) : statusText(status, state, settings);
    turnBubble.classList.toggle('is-check', Boolean(status.check));
    turnBubble.classList.toggle('is-over', Boolean(status.over));
    whiteChip.classList.toggle('is-active', !status.over && state.turn === 'w');
    blackChip.classList.toggle('is-active', !status.over && state.turn === 'b');
    if (status.over) playersRow.append(turnBubble);
    else (state.turn === 'w' ? whiteChip : blackChip).after(turnBubble);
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
    banner.textContent = t('game.result', { reason: t(reasonText[reason] || 'game.resignation'), result: t(resultText[result] || 'game.draw') });
    statusNode.textContent = banner.textContent; turnBubble.textContent = banner.textContent; turnBubble.classList.add('is-over');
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
  soundButton.textContent = sound.isMuted() ? t('game.soundOff') : t('game.soundOn');
  soundButton.addEventListener('click', () => { sound.setMuted(!sound.isMuted()); soundButton.setAttribute('aria-pressed', String(!sound.isMuted())); soundButton.textContent = sound.isMuted() ? t('game.soundOff') : t('game.soundOn'); });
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
  refreshLanguage();

  return {
    refreshLanguage,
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
