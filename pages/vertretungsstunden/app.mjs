import { mountGame } from './game.mjs';
import { mountKreuzwort } from './kreuzwort-view.mjs';
import {
  generateNicknames, validateNickname, createTournament, addPlayer, namePairingsRandom,
  setPairingsManual, recordResult, advanceRoundIfComplete, roundSummary, ladder, podiumOrder, playerPoints, tournamentProgress, isFinished, statusInfo,
  renameTournament, quoteForLoser, quoteForDraw, saveTournament, loadTournament, correctResult
} from './tournament.mjs';
import { languages, t, setLanguage, getLanguage } from './i18n.mjs';
import { createMatchClock, formatClock } from './clock.mjs';
import { nextLobbyRound } from './tournament.mjs';
import { LOBBY_URL } from './lobby-config.mjs';
import { buildJoinLink, validateLobbyNickname, createLobby, joinLobby, updateLobby, pollLobby, roundEndsAt, remainingRoundMs, stateDiffers } from './lobby.mjs';

const app = document.querySelector('#app');
const view = { name: 'home', tournament: null, game: null, kreuzwort: null, timer: null, panelClock: null, lobbyStop: null, lobbyRoom: null, lobbyHostKey: null, lobbyState: null, lobbyTournament: null, generation: 0, quote: null };
const el = (tag, text) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; return node; };
const button = (text, action, className = '') => { const node = el('button', text); node.type = 'button'; node.className = className; node.addEventListener('click', action); return node; };
const field = (label, type = 'text', value = '') => { const wrapper = el('label'); wrapper.className = 'vst-field'; wrapper.append(el('span', label)); const input = el('input'); input.type = type; input.value = value; wrapper.append(input); return { wrapper, input }; };
const error = text => { const node = el('p', text); node.className = 'vst-error'; node.setAttribute('role', 'alert'); return node; };
const safeLoad = () => { try { return loadTournament(localStorage); } catch { return null; } };
const safeSave = state => { try { saveTournament(localStorage, state); } catch { /* local storage is optional */ } };
const names = state => new Map(state.players.map(player => [player.id, player.nickname]));
const REASON_LABELS = { checkmate: 'game.checkmate', stalemate: 'game.stalemate', 'fifty-move': 'game.fiftyMove', 'insufficient-material': 'game.insufficient', threefold: 'game.threefold', resignation: 'game.resignation' };
const reasonLabel = reason => REASON_LABELS[reason] ? t(REASON_LABELS[reason]) : reason || '';
const formatPoints = points => new Intl.NumberFormat(getLanguage(), { maximumFractionDigits: 1 }).format(points);
function celebrateWinner(host) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const confetti = el('div'); confetti.className = 'vst-confetti'; confetti.setAttribute('aria-hidden', 'true');
  const colors = ['#81b64c', '#f4c542', '#e76f51', '#4dabf7', '#c77dff'];
  for (let index = 0; index < 42; index += 1) {
    const particle = el('span'); particle.className = 'vst-confetti__particle';
    particle.style.setProperty('--vst-confetti-x', `${Math.round(Math.random() * 100)}%`);
    particle.style.setProperty('--vst-confetti-drift', `${Math.round(Math.random() * 180 - 90)}px`);
    particle.style.setProperty('--vst-confetti-delay', `${Math.round(Math.random() * 180)}ms`);
    particle.style.setProperty('--vst-confetti-duration', `${900 + Math.round(Math.random() * 500)}ms`);
    particle.style.setProperty('--vst-confetti-color', colors[index % colors.length]);
    confetti.append(particle);
  }
  host.append(confetti);
  window.setTimeout(() => confetti.remove(), 1800);
}
const glyph = (text, className) => { const node = el('span', text); node.className = className; node.setAttribute('aria-hidden', 'true'); return node; };
const ICONS = {
  play: '<path d="M8 5v14l11-7-11-7Z" fill="currentColor"/>',
  trophy: '<path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" fill="currentColor"/><path d="M7 5H4v1a3 3 0 0 0 3 3m10-4h3v1a3 3 0 0 1-3 3m-5 5v3m-4 2h8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  share: '<circle cx="6" cy="12" r="2.4"/><circle cx="17" cy="6" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="m8.2 10.9 6.6-3.6m0 9.4-6.6-3.6" fill="none" stroke="currentColor" stroke-width="1.9"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 4v4m-3 6h.01m6 0h.01" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  users: '<circle cx="9" cy="8" r="3" fill="currentColor"/><path d="M3 19a6 6 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="17.5" cy="9" r="2.3" fill="currentColor"/><path d="M15 19a5 5 0 0 1 6-4.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="14" y="4" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="14" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="14" y="14" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/>'
};
const icon = (name, className) => { const node = el('span'); node.className = className; node.setAttribute('aria-hidden', 'true'); node.innerHTML = `<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`; return node; };
function cleanup() { view.generation += 1; view.game?.destroy?.(); view.game = null; view.kreuzwort?.destroy?.(); view.kreuzwort = null; view.panelClock?.destroy?.(); view.panelClock = null; view.lobbyStop?.(); view.lobbyStop = null; if (view.timer) clearInterval(view.timer); view.timer = null; }
function renderLanguageSwitcher() {
  const host = document.querySelector('#vst-language');
  if (!host) return;
  const groupLabel = t('lang.label');
  host.setAttribute('aria-label', groupLabel);
  const sidebarButton = document.querySelector('#fullscreen');
  if (sidebarButton) sidebarButton.textContent = t('fullscreen.enter');
  host.replaceChildren(el('span', groupLabel));
  languages.forEach(({ code, label }) => {
    const choice = button(label, () => setLanguage(code), `vst-language__choice${getLanguage() === code ? ' is-active' : ''}`);
    choice.setAttribute('aria-pressed', String(getLanguage() === code)); choice.lang = code; host.append(choice);
  });
}
function renderNav() {
  renderLanguageSwitcher();
  const nav = document.querySelector('#vst-nav');
  if (!nav) return;
  nav.replaceChildren(...NAV_ITEMS.map(item => {
    const active = view.name === item.id || (item.id === 'panel' && view.subview === 'panel');
    const entry = button(t(item.key), item.go, `vst-nav__item${active ? ' is-active' : ''}`);
    entry.setAttribute('aria-current', active ? 'page' : 'false');
    entry.prepend(icon(item.icon, 'vst-nav__icon'));
    return entry;
  }));
}
function render(node) { cleanup(); app.replaceChildren(node); renderNav(); }
function rerenderCurrent() { if (view.name === 'home') home(); else if (view.name === 'kreuzwort') raetsel(); else if (view.name === 'tournament') view.subview === 'panel' && view.tournament ? teacherPanel(view.tournament) : view.subview === 'dashboard' && view.tournament ? dashboard(view.tournament) : view.subview === 'ceremony' && view.tournament ? ceremony(view.tournament) : setup(); }
document.addEventListener('vertretung-languagechange', () => { renderNav(); renderLanguageSwitcher(); if (view.name === 'game') view.game?.refreshLanguage?.(); else rerenderCurrent(); });
function card(title, body, iconName) { const node = el('article'); node.className = 'vst-card'; const head = el('div'); head.className = 'vst-card__head'; if (iconName) head.append(icon(iconName, 'vst-card__icon')); head.append(el('h2', title)); node.append(head, body); return node; }

const NAV_ITEMS = [
  { id: 'home', key: 'nav.home', icon: 'play', go: () => home() },
  { id: 'tournament', key: 'nav.tournament', icon: 'trophy', go: () => { const saved = safeLoad(); if (saved) dashboard(saved); else setup(); } },
  { id: 'panel', key: 'nav.panel', icon: 'list', go: () => { const saved = safeLoad(); if (saved) teacherPanel(saved); else setup(); } },
  { id: 'kreuzwort', key: 'nav.kreuzwort', icon: 'grid', go: () => raetsel() },
  { id: 'share', key: 'nav.share', icon: 'share', go: () => openShare() }
];

function openShare(urlOverride) {
  const dialog = el('dialog'); dialog.className = 'vst-dialog';
  const close = button(t('common.closeSymbol'), () => dialog.close(), 'vst-dialog-close');
  const title = el('h2', t('share.title')); const qr = el('div'); qr.className = 'vst-qr';
  const url = urlOverride || location.href;
  try { const code = globalThis.qrcode(0, 'M'); code.addData(url); code.make(); const image = el('img'); image.alt = t('share.qrAlt'); image.src = code.createDataURL(6, 0); qr.append(image); } catch { qr.append(el('p', t('share.qrError'))); }
  const input = el('input'); input.readOnly = true; input.value = url;
  const copy = button(t('share.copy'), async () => { try { await navigator.clipboard.writeText(url); copy.textContent = t('share.copied'); } catch { input.select(); document.execCommand('copy'); copy.textContent = t('share.copied'); } });
  dialog.append(close, title, qr, input, copy); document.body.append(dialog); dialog.addEventListener('close', () => dialog.remove(), { once: true }); dialog.showModal();
}

function home() {
  view.name = 'home'; view.subview = 'home';
  const root = el('div'); root.className = 'vst-view';
  const hero = el('section'); hero.className = 'vst-hero'; hero.append(el('p', t('home.kicker')), el('h1', t('home.title')), el('p', t('home.subtitle')));
  const grid = el('div'); grid.className = 'vst-card-grid';
  const computer = card(t('home.computer'), el('div'), 'bot'); const nick = field(t('form.nickname')); const level = document.createElement('select'); [['easy','form.easy'],['medium','form.medium'],['hard','form.hard']].forEach(([value, key]) => { const option = el('option', t(key)); option.value = value; level.append(option); }); computer.lastChild.append(nick.wrapper, el('label', t('form.level')), level, button(t('form.start'), () => startGame({ whiteName: nick.input.value.trim(), blackName: '', mode: 'computer', aiLevel: level.value })));
  const hotseat = card(t('home.hotseat'), el('div'), 'users'); const first = field(t('form.whiteNickname')); const second = field(t('form.blackNickname')); hotseat.lastChild.append(first.wrapper, second.wrapper, button(t('form.start'), () => startGame({ whiteName: first.input.value.trim(), blackName: second.input.value.trim(), mode: 'hotseat', orientation: 'auto' })));
  const tournament = card(t('home.tournament'), el('div'), 'trophy'); tournament.lastChild.append(el('p', t('home.tournamentText')), button(t('setup.start'), setup));
  const crossword = card(t('home.kreuzwort'), el('div'), 'grid'); crossword.lastChild.append(el('p', t('home.kreuzwortText')), button(t('nav.kreuzwort'), raetsel));
  grid.append(computer, hotseat, tournament, crossword);
  const saved = safeLoad(); if (saved) { const resume = card(t('home.resume'), el('div'), 'refresh'); const info = tournamentProgress(saved, Date.now()); resume.lastChild.append(el('p', `${saved.name} · ${info.label || t('tournament.running')}`), button(t('home.continue'), () => dashboard(saved))); grid.append(resume); }
  root.append(hero, grid); const footer = el('section'); footer.className = 'vst-note'; footer.append(el('p', t('home.privacy')), button(t('nav.share'), openShare, 'vst-secondary')); root.append(footer); render(root);
}

function startGame(config, onFinish) {
  view.name = 'game';
  const root = el('div'); root.className = 'vst-view vst-game-view'; const host = el('div'); root.append(host); render(root);
  view.game = mountGame(host, { ...config, onFinish: result => {
    const pairingResult = onFinish?.(result);
    const notice = el('section'); notice.className = 'vst-game-result';
    const whiteName = config.whiteName || t('default.white');
    const blackName = config.blackName || (config.mode === 'computer' ? t('default.computer') : t('default.black'));
    const winner = result.result === 'w' ? whiteName : result.result === 'b' ? blackName : null;
    const winnerMessage = winner ? el('p', t('result.winnerMessage')) : null;
    if (winnerMessage) winnerMessage.className = 'vst-winner-message';
    if (pairingResult) {
      view.tournament = pairingResult.state;
      const { pairing, state } = pairingResult;
      const lookup = names(state);
      const heading = result.result === 'draw' ? t('result.drawBetween', { a: whiteName, b: blackName }) : t('result.winsAgainst', { winner, loser: winner === whiteName ? blackName : whiteName });
      notice.append(el('h2', heading), ...(winnerMessage ? [winnerMessage] : []), el('p', reasonLabel(result.reason)));
      const ranks = new Map(ladder(state).map(player => [player.id, player.rank]));
      const rankLine = el('p', t('result.place', { a: lookup.get(pairing.a), arank: ranks.get(pairing.a) ?? '–', b: lookup.get(pairing.b), brank: ranks.get(pairing.b) ?? '–' }));
      rankLine.className = 'vst-game-result__rank';
      notice.append(rankLine);
      if (pairingResult.finished) {
        notice.append(el('p', t('result.tournamentWinner', { name: lookup.get(state.winnerId) || '—' })));
      } else if (pairingResult.advanced) {
        const opponentId = (playerId) => {
          const nextPairing = state.round.pairings.find(({ a, b }) => a === playerId || b === playerId);
          if (!nextPairing) return null;
          return nextPairing.a === playerId ? nextPairing.b : nextPairing.a;
        };
        const nextA = opponentId(pairing.a); const nextB = opponentId(pairing.b);
        const opponents = el('section'); opponents.className = 'vst-next-opponents';
        opponents.append(el('h3', t('result.nextOpponentLabel')));
        opponents.append(el('p', t('result.nextOpponentPair', { player: lookup.get(pairing.a), opponent: lookup.get(nextA) || t('result.bye') })));
        opponents.append(el('p', t('result.nextOpponentPair', { player: lookup.get(pairing.b), opponent: lookup.get(nextB) || t('result.bye') })));
        const list = el('ul'); state.round.pairings.forEach(({ a, b }) => list.append(el('li', b === null ? t('dashboard.bye', { name: lookup.get(a) }) : t('result.pair', { a: lookup.get(a), b: lookup.get(b) }))));
        notice.append(opponents, el('strong', t('result.round', { number: state.round.number })), list);
      } else {
        notice.append(el('p', t('result.nextFollows')));
      }
      notice.append(button(t('result.backTable'), () => view.subview === 'panel' ? teacherPanel(state) : dashboard(state), 'vst-primary'));
    } else {
      notice.append(el('h2', result.result === 'draw' ? t('game.draw') : t('result.gameOver')), ...(winnerMessage ? [winnerMessage] : []), el('p', reasonLabel(result.reason)), button(t('result.back'), view.tournament ? () => dashboard(view.tournament) : home));
    }
    root.append(notice);
    if (winner) celebrateWinner(notice);
    notice.scrollIntoView?.({ block: 'nearest' });
    if (pairingResult?.finished) ceremony(pairingResult.state);
  }, onExit: () => { if (view.tournament) dashboard(view.tournament); else home(); } });
}

function setup() {
  view.name = 'tournament'; view.subview = 'setup';
  const root = el('div'); root.className = 'vst-view'; root.append(el('p', t('setup.kicker')), el('h1', t('setup.title')));
  const name = field(t('setup.name'), 'text', t('setup.defaultName'));  root.append(name.wrapper);
  const duration = el('fieldset'); duration.append(el('legend', t('setup.duration')));
  const wins = document.createElement('input'); wins.type = 'radio'; wins.name = 'duration'; wins.value = 'wins'; wins.checked = true; const winsLabel = el('label'); winsLabel.append(wins, ` ${t('setup.winsMode')}`);
  const time = document.createElement('input'); time.type = 'radio'; time.name = 'duration'; time.value = 'time'; const timeLabel = el('label'); timeLabel.append(time, ` ${t('setup.timeMode')}`);
  const target = field(t('setup.targetWins'), 'number', '3'); target.input.min = 1; target.input.max = 10; const minutes = field(t('setup.minutes'), 'number', '15'); minutes.input.min = 1; minutes.input.max = 120; const presets = el('div'); presets.className = 'vst-chips'; [10,15,20,45].forEach(value => presets.append(button(String(value), () => { minutes.input.value = value; }, 'vst-chip'))); duration.append(winsLabel, target.wrapper, timeLabel, minutes.wrapper, presets); root.append(duration);
  const pairing = el('fieldset'); pairing.append(el('legend', t('setup.pairings'))); const random = document.createElement('input'); random.type = 'radio'; random.name = 'pairing'; random.value = 'random'; random.checked = true; const randomLabel = el('label'); randomLabel.append(random, ` ${t('setup.random')}`); const manual = document.createElement('input'); manual.type = 'radio'; manual.name = 'pairing'; manual.value = 'manual'; const manualLabel = el('label'); manualLabel.append(manual, ` ${t('setup.manual')}`); pairing.append(randomLabel, manualLabel); root.append(pairing);
  const players = []; const list = el('div'); list.className = 'vst-player-list'; const addName = field(t('setup.addNickname'));  const status = el('div'); const redraw = () => { list.replaceChildren(...players.map((nickname, index) => { const chip = el('span', nickname); chip.className = 'vst-player-chip'; chip.append(button(t('common.closeSymbol'), () => { players.splice(index, 1); redraw(); }, 'vst-remove'));  return chip; })); }; root.append(el('h2', t('setup.players')), addName.wrapper, button(t('setup.add'), () => { try { const validation = validateNickname(addName.input.value); if (!validation.ok) throw new Error(validation.error); if (players.some(player => player.toLocaleLowerCase() === validation.value.toLocaleLowerCase())) throw new Error(t('error.duplicateNickname')); players.push(validation.value); addName.input.value = ''; status.replaceChildren(); redraw(); } catch (e) { status.replaceChildren(error(e.message)); } }), button(t('setup.randomNames'), () => { generateNicknames(6, Math.random).forEach(nickname => { if (!players.includes(nickname)) players.push(nickname); }); redraw(); }, 'vst-secondary'), list, status);
  root.append(button(t('setup.start'), () => { try { if (players.length < 2) throw new Error(t('error.minPlayers')); let state = createTournament({ name: name.input.value.trim() || t('setup.defaultName'), durationMode: wins.checked ? 'wins' : 'time', targetWins: Math.max(1, Math.min(10, Number(target.input.value) || 3)), minutes: Math.max(1, Math.min(120, Number(minutes.input.value) || 15)), pairingMode: random.checked ? 'random' : 'manual' }); players.forEach(nickname => { state = addPlayer(state, nickname); }); if (random.checked) state = namePairingsRandom(state, Math.random); safeSave(state); dashboard(state); } catch (e) { status.replaceChildren(error(e.message)); } }, 'vst-primary'), button(t('setup.back'), home, 'vst-secondary')); render(root);
}

function progressLabel(state, progress) { return state.durationMode === 'time' ? t('tournament.remaining', { time: progress.remainingMs > 0 ? formatTime(Math.ceil(progress.remainingMs / 1000)) : '00:00' }) : progress.label; }
function formatTime(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }
function ceremony(state) {
  view.name = 'tournament'; view.subview = 'ceremony'; view.tournament = state;
  const root = el('div'); root.className = 'vst-view vst-ceremony';
  const header = el('section'); header.className = 'vst-ceremony__header';
  header.append(el('p', t('setup.kicker')), el('h1', t('ceremony.title')), el('strong', state.name)); root.append(header);
  const podium = el('section'); podium.className = 'vst-ceremony__podium';
  podiumOrder(state).slice(0, 3).forEach((player, index) => {
    const item = el('article'); item.className = `vst-ceremony__place vst-ceremony__place--${index + 1}`;
    item.append(el('span', ['🏆', '🥈', '🥉'][index]), el('b', `${index + 1}`), el('strong', player.nickname), el('span', t('ceremony.record', player)));
    const pts = el('span', t('points.value', { points: formatPoints(playerPoints(player)) })); pts.className = 'vst-ceremony__points'; item.append(pts);
    podium.append(item);
  });
  root.append(podium);
  const prize = el('section'); prize.className = 'vst-ceremony__prize'; prize.append(icon('trophy', 'vst-ceremony__prize-icon'), el('p', t('ceremony.prize'))); root.append(prize);
  root.append(button(t('ceremony.back'), () => dashboard(state), 'vst-primary'));
  render(root);
}

function dashboard(state) {
  view.name = 'tournament'; view.subview = 'dashboard';
  view.tournament = state; const root = el('div'); root.className = 'vst-view vst-dashboard'; const info = statusInfo(state, Date.now());
  const progress = tournamentProgress(state, Date.now());
  const header = el('section'); header.className = 'vst-profile';
  const heading = el('div'); heading.className = 'vst-profile__text'; heading.append(el('p', t('setup.kicker')), el('h1', state.name), el('p', info.label || info.status || t('dashboard.status')));
  header.append(glyph('♞', 'vst-profile__avatar'), heading); root.append(header);
  const stats = el('section'); stats.className = 'vst-stats';
  [[t('dashboard.round'), String(state.round.number), 'list'], [t('dashboard.players'), String(state.players.length), 'users']].forEach(([label, value, iconName]) => { const tile = el('article'); tile.className = 'vst-stat'; const text = el('div'); text.append(el('span', label), el('strong', value)); tile.append(icon(iconName, 'vst-stat__icon'), text); stats.append(tile); });
  root.append(stats);
  const progressBox = el('section'); progressBox.className = 'vst-progress'; const track = el('div'); track.className = 'vst-progress__track'; track.setAttribute('role', 'progressbar'); track.setAttribute('aria-valuemin', '0'); track.setAttribute('aria-valuemax', '100'); track.setAttribute('aria-valuenow', String(progress.percent)); const bar = el('div'); bar.className = 'vst-progress-bar'; bar.style.width = `${progress.percent}%`; track.append(bar); progressBox.append(track, el('strong', `${progress.percent}%`), el('span', progressLabel(state, progress))); root.append(progressBox);
  if (isFinished(state, Date.now())) { const finish = el('section'); finish.className = 'vst-finished'; finish.append(el('h2', t('dashboard.winner', { name: info.winnerNickname || info.winner || '—' })), button(t('ceremony.open'), () => ceremony(state), 'vst-primary'), button(t('dashboard.new'), setup, 'vst-secondary')); root.append(finish); }
  if (view.quote) { const quoteCard = el('section'); quoteCard.className = 'vst-quote'; quoteCard.append(el('strong', view.quote.label), el('span', ` ${view.quote.text}`), button(t('dashboard.close'), () => { view.quote = null; dashboard(state); }, 'vst-secondary')); root.append(quoteCard); }
  root.append(renderLadder(state)); if (!isFinished(state, Date.now())) { root.append(renderRound(state)); const next = el('section'); next.className = 'vst-next'; next.append(el('h2', t('dashboard.newOpponents'))); if (state.pairingMode === 'random') next.append(button(t('dashboard.randomize'), () => { state = namePairingsRandom(state, Math.random); view.quote = null; safeSave(state); dashboard(state); }, 'vst-primary')); else next.append(renderManual(state)); root.append(next); }
  render(root); if (state.durationMode === 'time' && !isFinished(state, Date.now())) { view.timer = setInterval(() => { if (isFinished(state, Date.now())) { const finished = { ...state, status: 'finished', endedAt: Date.now(), winnerId: state.winnerId ?? state.ranking[0] ?? null }; safeSave(finished); ceremony(finished); } else dashboard(state); }, 1000); }
}
function lobbyRoomCode() { return globalThis.crypto?.randomUUID?.().replace(/-/gu, '').slice(0, 6).toUpperCase() || Math.random().toString(36).slice(2, 8).toUpperCase(); }
function lobbyErrorMessage(error) { return t(`lobby.error.${error?.code || 'network'}`); }
function lobbyTournamentFrom(serverState, fallback) {
  const known = new Map((view.lobbyTournament?.players || fallback.players).map(player => [player.id, player]));
  const players = (serverState.players || []).map(player => ({ ...known.get(player.id), ...player, wins: known.get(player.id)?.wins || 0, losses: known.get(player.id)?.losses || 0, draws: known.get(player.id)?.draws || 0 }));
  return { ...fallback, players, ranking: players.map(player => player.id), round: serverState.round || { number: 0, pairings: [] }, games: view.lobbyTournament?.games || [], status: serverState.status === 'finished' ? 'finished' : 'running' };
}
function lobbyServerState(tournament, active = tournament.round?.active ?? false) {
  return { name: tournament.name, players: tournament.players.map(({ id, nickname }) => ({ id, nickname })), round: { number: tournament.round?.number || 0, pairings: tournament.round?.pairings || [], active, endsAt: tournament.round?.endsAt || 0 }, roundMinutes: tournament.minutes, status: active ? 'running' : 'lobby' };
}
async function publishLobby(tournament, active = true) {
  const result = await updateLobby(view.lobbyRoom, view.lobbyHostKey, lobbyServerState(tournament, active));
  view.lobbyState = result.state; view.lobbyTournament = lobbyTournamentFrom(result.state, tournament); return result.state;
}
async function advanceLobbyRound(state, active = true) {
  try {
    const base = view.lobbyTournament || lobbyTournamentFrom(view.lobbyState, state);
    const next = nextLobbyRound(base).state;
    next.round.active = active; next.round.endsAt = active ? roundEndsAt(Date.now(), state.minutes) : 0;
    await publishLobby(next, active); teacherPanel(state);
  } catch (error) { window.alert(lobbyErrorMessage(error)); }
}
function renderLobbySection(state) {
  const section = el('section'); section.className = 'vst-lobby';
  section.append(el('h2', t('lobby.title')));
  if (!LOBBY_URL) { section.append(el('p', t('lobby.notConfigured'))); return section; }
  if (!view.lobbyRoom) { section.append(el('p', t('lobby.loading'))); return section; }
  const joinLink = buildJoinLink(view.lobbyRoom); const linkButton = button(t('lobby.link'), openLobbyLinkDialog, 'vst-secondary');
  section.append(linkButton, el('code', joinLink));
  const namesList = el('ul'); namesList.className = 'vst-lobby__players';
  (view.lobbyState?.players || []).forEach(player => namesList.append(el('li', player.nickname)));
  section.append(el('h3', t('lobby.players')), namesList);
  const active = Boolean(view.lobbyState?.round?.active); const endsAt = view.lobbyState?.round?.endsAt || 0;
  if (active) {
    const clock = el('strong'); clock.className = 'vst-lobby__clock'; clock.textContent = formatTime(Math.ceil(remainingRoundMs({ endsAt }) / 1000)); section.append(clock, button(t('lobby.end'), () => advanceLobbyRound(state), 'vst-primary'));
  } else section.append(button(t('lobby.start'), () => advanceLobbyRound(state), 'vst-primary'));
  const board = el('div'); board.className = 'vst-lobby__board'; const byId = new Map((view.lobbyState?.players || []).map(player => [player.id, player.nickname]));
  (view.lobbyState?.round?.pairings || []).forEach(pair => board.append(el('p', pair.b === null ? t('dashboard.bye', { name: byId.get(pair.a) }) : `${byId.get(pair.a)} vs. ${byId.get(pair.b)}`)));
  section.append(board); return section;
}
function openLobbyLinkDialog() { openShare(buildJoinLink(view.lobbyRoom)); }
async function ensureLobby(state) {
  if (!LOBBY_URL || view.lobbyRoom) return;
  view.lobbyRoom = lobbyRoomCode(); view.lobbyHostKey = crypto.randomUUID();
  try {
    const result = await createLobby(view.lobbyRoom, view.lobbyHostKey, lobbyServerState({ ...state, round: { number: 0, pairings: [] } }, false));
    view.lobbyState = result.state; view.lobbyTournament = lobbyTournamentFrom(result.state, state); teacherPanel(state);
  } catch (error) { view.lobbyRoom = null; window.alert(lobbyErrorMessage(error)); }
}
function startLobbyPolling(state) {
  if (!LOBBY_URL || !view.lobbyRoom || view.lobbyStop) return;
  view.lobbyStop = pollLobby(view.lobbyRoom, serverState => { const changed = stateDiffers(view.lobbyState, serverState); view.lobbyState = serverState; view.lobbyTournament = lobbyTournamentFrom(serverState, state); if (serverState.round?.active && remainingRoundMs(serverState.round) === 0) advanceLobbyRound(state); else if (changed) teacherPanel(state); }, () => {});
}
function joinLobbyPage(room) {
  view.name = 'lobby-join'; const root = el('div'); root.className = 'vst-view vst-lobby-join';
  root.append(el('p', t('lobby.kicker')), el('h1', t('lobby.joinTitle')), el('p', t('lobby.joinIntro')));
  const nickname = field(t('form.nickname')); const status = el('div'); const submit = button(t('lobby.join'), async () => { status.replaceChildren(); const validation = validateLobbyNickname(nickname.input.value); if (!validation.ok) { status.append(error(validation.error)); return; } submit.disabled = true; try { const result = await joinLobby(room, validation.value); view.lobbyRoom = room; view.lobbyState = result.state; view.lobbyPlayerId = result.playerId; renderLobbyWaiting(room); } catch (e) { status.append(error(lobbyErrorMessage(e))); submit.disabled = false; } });
  root.append(nickname.wrapper, submit, status); render(root);
}
function renderLobbyWaiting(room) {
  const root = el('div'); root.className = 'vst-view vst-lobby-join'; const heading = el('h1', t('lobby.waitingTitle')); const message = el('p', t('lobby.waiting')); const pairing = el('p'); pairing.className = 'vst-lobby__pairing'; root.append(heading, message, pairing); render(root);
  view.lobbyStop = pollLobby(room, state => { view.lobbyState = state; const current = state.round?.pairings?.find(pair => pair.a === view.lobbyPlayerId || pair.b === view.lobbyPlayerId); const opponent = current ? (current.a === view.lobbyPlayerId ? current.b : current.a) : null; pairing.textContent = state.round?.active && opponent ? t('lobby.opponent', { name: (state.players || []).find(player => player.id === opponent)?.nickname || '—' }) : t('lobby.waiting'); }, errorValue => { pairing.textContent = lobbyErrorMessage(errorValue); });
}
function teacherPanel(state) {
  view.name = 'tournament'; view.subview = 'panel'; view.tournament = state;
  const root = el('div'); root.className = 'vst-view vst-teacher-panel';
  const summary = roundSummary(state); const progress = tournamentProgress(state, Date.now()); const lookup = names(state); const ranking = ladder(state);
  const header = el('section'); header.className = 'vst-panel-header';
  const rename = field(t('setup.name'), 'text', state.name);
  header.append(el('p', t('panel.kicker')), el('h1', state.name), el('p', t('panel.roundProgress', { round: state.round.number, done: summary.done, total: summary.total - summary.byes })), rename.wrapper, button(t('panel.saveName'), () => { const next = renameTournament(state, rename.input.value); safeSave(next); teacherPanel(next); }, 'vst-secondary'));
  root.append(header);
  root.append(renderLobbySection(state));
  ensureLobby(state);
  if (isFinished(state, Date.now())) root.append(button(t('ceremony.open'), () => ceremony(state), 'vst-primary'));
  const podium = el('section'); podium.className = 'vst-panel-podium'; podium.append(el('h2', t('panel.podium')));
  const places = [[0, '🥇', 'panel.first'], [1, '🥈', 'panel.second'], [2, '🥉', 'panel.third']];
  const podiumGrid = el('div'); podiumGrid.className = 'vst-panel-podium__grid';
  places.forEach(([index, medal, label]) => { const player = ranking[index]; const item = el('article'); item.className = `vst-panel-podium__place${index === 0 ? ' is-leader' : ''}`; item.append(el('span', medal), el('strong', player?.nickname || '—'), el('b', t(label))); podiumGrid.append(item); });
  podium.append(podiumGrid); root.append(podium);
  const standings = el('section'); standings.className = 'vst-panel-standings'; standings.append(el('h2', t('panel.standings')));
  const table = document.createElement('table'); table.innerHTML = `<thead><tr><th>#</th><th>${t('setup.players')}</th><th>${t('dashboard.record', { wins: 'S', draws: 'U', losses: 'N' })}</th><th>${t('points.label')}</th></tr></thead>`;
  const body = document.createElement('tbody'); ranking.forEach(player => { const row = document.createElement('tr'); row.innerHTML = `<td>${player.rank}</td><th scope="row"></th><td></td><td></td>`; row.children[1].textContent = player.nickname || lookup.get(player.id); row.children[2].textContent = t('dashboard.record', player); row.children[3].textContent = formatPoints(playerPoints(player)); body.append(row); }); table.append(body); standings.append(table); root.append(standings);
  const clock = el('section'); clock.className = 'vst-panel-clock'; clock.append(el('h2', t('panel.clock')));
  const time = el('strong'); time.className = 'vst-panel-clock__time'; const detail = el('span'); detail.className = 'vst-panel-clock__detail'; const track = el('div'); track.className = 'vst-panel-clock__track'; const bar = el('span'); bar.className = 'vst-panel-clock__bar'; track.append(bar);
  const limitLabel = el('label'); limitLabel.append(el('span', t('panel.clockLimit'))); const limit = document.createElement('select'); [null, 5, 10, 15, 30].forEach(value => { const option = el('option', value === null ? t('game.unlimited') : t('game.minutes', { name: value })); option.value = value ?? ''; limit.append(option); }); limitLabel.append(limit);
  const controls = el('div'); controls.className = 'vst-panel-clock__controls'; controls.append(button(t('panel.clockStart'), () => view.panelClock?.start()), button(t('panel.clockPause'), () => view.panelClock?.stop(), 'vst-secondary'), button(t('panel.clockReset'), () => view.panelClock?.reset(), 'vst-secondary'));
  const updateClock = snapshot => { const seconds = snapshot.remaining ?? snapshot.elapsed; time.textContent = formatClock(seconds); detail.textContent = snapshot.remaining === null ? t('panel.elapsed') : t('panel.remaining'); bar.style.width = `${snapshot.progress}%`; track.setAttribute('aria-valuenow', String(snapshot.progress)); };
  const panelClock = createMatchClock({ onTick: updateClock }); limit.addEventListener('change', () => panelClock.setLimit(limit.value)); updateClock(panelClock.getSnapshot());
  clock.append(time, detail, track, limitLabel, controls); root.append(clock);
  const round = el('section'); round.className = 'vst-panel-round'; round.append(el('h2', t('dashboard.roundTitle', { number: state.round.number })));
  state.round.pairings.forEach((pairing, index) => {
    const item = el('article'); item.className = 'vst-panel-pairing'; item.append(el('span', t('dashboard.boardNumber', { number: index + 1 })));
    if (pairing.b === null) { item.append(el('strong', lookup.get(pairing.a)), el('span', t('panel.statusBye'))); }
    else {
      const a = lookup.get(pairing.a), b = lookup.get(pairing.b); const players = el('div'); players.className = 'vst-panel-pairing__players'; players.append(el('strong', a), el('span', 'vs.'), el('strong', b)); item.append(players);
      const status = el('span', pairing.result ? t('panel.statusFinished', { name: pairing.result === 'a' ? a : pairing.result === 'b' ? b : t('game.draw') }) : t('panel.statusOpen')); status.className = `vst-pill${pairing.result ? ' is-done' : ''}`; item.append(status);
      const actions = el('div'); actions.className = 'vst-actions';
      if (!pairing.result) actions.append(button(t('dashboard.start'), () => startGame({ whiteName: a, blackName: b, mode: 'hotseat', orientation: 'auto', tournamentName: state.name }, result => finishPairing(state, pairing, result.result === 'w' ? 'a' : result.result === 'b' ? 'b' : 'draw', result.moves))), button(t('panel.recordA', { name: a }), () => { const outcome = finishPairing(state, pairing, 'a'); if (outcome) outcome.finished ? ceremony(outcome.state) : teacherPanel(outcome.state); }, 'vst-secondary'), button(t('panel.recordB', { name: b }), () => { const outcome = finishPairing(state, pairing, 'b'); if (outcome) outcome.finished ? ceremony(outcome.state) : teacherPanel(outcome.state); }, 'vst-secondary'), button(t('dashboard.draw'), () => { const outcome = finishPairing(state, pairing, 'draw'); if (outcome) outcome.finished ? ceremony(outcome.state) : teacherPanel(outcome.state); }, 'vst-secondary'));
      else actions.append(button(t('panel.correct'), () => { const choice = window.prompt(`${a} / ${b} / ${t('game.draw')}`, pairing.result); if (!choice) return; const result = choice === a ? 'a' : choice === b ? 'b' : choice.toLowerCase() === 'draw' || choice === t('game.draw').toLowerCase() ? 'draw' : null; if (!result) return; try { const corrected = correctResult(state, pairing.id, result, Math.random); safeSave(corrected.state); teacherPanel(corrected.state); } catch (e) { window.alert(e.message); } }, 'vst-secondary'));
      item.append(actions);
    }
    round.append(item);
  });
  root.append(round);
  if (!isFinished(state, Date.now())) { const manual = el('section'); manual.className = 'vst-panel-manual'; manual.append(el('h2', t('dashboard.newOpponents'))); manual.append(state.pairingMode === 'random' ? button(t('dashboard.randomize'), () => { const next = namePairingsRandom(state, Math.random); safeSave(next); teacherPanel(next); }, 'vst-primary') : renderManual(state)); root.append(manual); }
  render(root); view.panelClock = panelClock; startLobbyPolling(state);
}
function renderLadder(state) { const section = el('section'); section.className = 'vst-ladder'; section.append(el('h2', t('dashboard.ladder'))); const list = el('ol'); const lookup = names(state); ladder(state).forEach((player, index) => { const item = el('li'); const mv = player.movement && player.movement.delta !== 0 ? player.movement : null; item.className = mv ? `vst-movement ${mv.delta < 0 ? 'vst-down' : 'vst-up'}` : ''; if (index === 0) item.classList.add('is-leader'); const rank = el('span', String(index + 1)); rank.className = 'vst-rank'; const record = el('span', t('dashboard.record', { wins: player.wins, draws: player.draws, losses: player.losses })); record.className = 'vst-ladder__record'; item.append(rank, el('strong', player.nickname || lookup.get(player.id)), record); if (mv) item.append(el('em', `${mv.delta < 0 ? '↓' : '↑'} ${Math.abs(mv.delta)}`)); list.append(item); }); section.append(list); return section; }
function renderRound(state) {
  const section = el('section'); section.className = 'vst-round';
  const summary = roundSummary(state);
  section.append(el('h2', t('dashboard.roundTitle', { number: state.round.number })));
  section.append(el('p', t(summary.byes ? 'dashboard.roundSummaryByes' : 'dashboard.roundSummary', { done: summary.done, total: summary.total - summary.byes, byes: summary.byes })));
  const lookup = names(state);
  state.round.pairings.forEach((pairing, index) => {
    const item = el('article'); item.className = 'vst-pairing';
    const board = el('span', t('dashboard.boardNumber', { number: index + 1 })); board.className = 'vst-board-number'; item.append(board);
    if (pairing.b === null) {
      const status = el('span', t('dashboard.byePaused', { name: lookup.get(pairing.a) })); status.className = 'vst-pill';
      const head = el('div'); head.className = 'vst-pairing__head'; head.append(el('strong', lookup.get(pairing.a)), status); item.append(head);
    } else {
      const a = lookup.get(pairing.a), b = lookup.get(pairing.b);
      const outcome = el('span', pairing.result ? t('dashboard.outcome', { result: pairing.result === 'draw' ? t('game.draw') : pairing.result === 'a' ? a : b }) : t('dashboard.open'));
      outcome.className = `vst-pill${pairing.result ? ' is-done' : ''}`;
      const head = el('div'); head.className = 'vst-pairing__head'; head.append(el('strong', t('dashboard.vs', { a, b })), outcome);
      item.append(head);
      if (pairing.result) { section.append(item); return; }
      const act = el('div'); act.className = 'vst-actions';
      act.append(
        button(t('dashboard.start'), () => startGame({ whiteName: a, blackName: b, mode: 'hotseat', orientation: 'auto', tournamentName: state.name }, result => finishPairing(state, pairing, result.result === 'w' ? 'a' : result.result === 'b' ? 'b' : 'draw', result.moves))),
        button(t('dashboard.win', { name: a }), () => { const outcome = finishPairing(state, pairing, 'a'); if (outcome) outcome.finished ? ceremony(outcome.state) : dashboard(outcome.state); }, 'vst-secondary'),
        button(t('dashboard.draw'), () => { const outcome = finishPairing(state, pairing, 'draw'); if (outcome) outcome.finished ? ceremony(outcome.state) : dashboard(outcome.state); }, 'vst-secondary'),
        button(t('dashboard.win', { name: b }), () => { const outcome = finishPairing(state, pairing, 'b'); if (outcome) outcome.finished ? ceremony(outcome.state) : dashboard(outcome.state); }, 'vst-secondary')
      ); item.append(act);
    }
    section.append(item);
  });
  return section;
}
function finishPairing(state, pairing, result, moves = []) {
  if (pairing.result) return null;
  const outcome = recordResult(state, pairing.id, result, Math.random, { moves });
  const advanced = advanceRoundIfComplete(outcome.state, Math.random);
  const nextState = advanced.state;
  safeSave(nextState);
  const text = outcome.quote || (result === 'draw' ? quoteForDraw(Math.random) : quoteForLoser(Math.random));
  view.quote = { label: result === 'draw' ? t('dashboard.forBoth') : t('dashboard.for', { name: result === 'a' ? names(state).get(pairing.b) : names(state).get(pairing.a) }), text };
  return { ...outcome, state: nextState, pairing, advanced: advanced.advanced };
}
function renderManual(state) {
  const host = el('div'); host.className = 'vst-manual';
  const lookup = names(state);
  let selected = []; let pairs = []; let bye = null;
  const list = el('div'); list.className = 'vst-chips';
  const pending = el('div'); pending.className = 'vst-pending';
  const message = el('div');
  const used = () => new Set([...pairs.flat(), ...(bye ? [bye] : [])]);
  function redrawPlayers() {
    list.replaceChildren();
    state.players.forEach(player => {
      const taken = used().has(player.id);
      const b = button(player.nickname, () => {
        if (taken) return;
        if (selected.includes(player.id)) selected = selected.filter(id => id !== player.id);
        else if (selected.length < 2) selected = [...selected, player.id];
        redrawPlayers();
      }, `vst-chip${selected.includes(player.id) ? ' selected' : ''}${taken ? ' vst-chip-used' : ''}`);
      b.disabled = taken;
      list.append(b);
    });
    pending.replaceChildren(...pairs.map((pair, index) => {
      const row = el('span', t('dashboard.vs', { a: lookup.get(pair[0]), b: lookup.get(pair[1]) }));
      row.className = 'vst-player-chip';
      row.append(button(t('common.closeSymbol'), () => { pairs = pairs.filter((_, i) => i !== index); redrawPlayers(); }, 'vst-remove'));
      return row;
    }));
    if (bye !== null) {
      const row = el('span', t('dashboard.bye', { name: lookup.get(bye) }));
      row.className = 'vst-player-chip';
      row.append(button(t('common.closeSymbol'), () => { bye = null; redrawPlayers(); }, 'vst-remove'));
      pending.append(row);
    }
  }
  const addPair = () => {
    message.replaceChildren();
    if (selected.length !== 2) { message.replaceChildren(error(t('error.selectTwo'))); return; }
    pairs = [...pairs, [selected[0], selected[1]]]; selected = []; redrawPlayers();
  };
  const addBye = () => {
    message.replaceChildren();
    if (selected.length !== 1) { message.replaceChildren(error(t('error.selectOneBye'))); return; }
    if (bye !== null) { message.replaceChildren(error(t('error.existingBye'))); return; }
    bye = selected[0]; selected = []; redrawPlayers();
  };
  const confirm = () => {
    message.replaceChildren();
    const all = bye !== null ? [...pairs, [bye, null]] : pairs;
    if (!all.length) { message.replaceChildren(error(t('error.needPairing'))); return; }
    try { const next = setPairingsManual(state, all); view.quote = null; safeSave(next); dashboard(next); } catch (e) { message.replaceChildren(error(e.message)); }
  };
  redrawPlayers();
  host.append(el('p', t('dashboard.manualHint')), list, button(t('dashboard.addPair'), addPair, 'vst-secondary'), button(t('dashboard.markBye'), addBye, 'vst-secondary'), pending, button(t('dashboard.confirmPairs'), confirm, 'vst-primary'), message);
  return host;
}

function raetsel() {
  view.name = 'kreuzwort'; view.subview = 'kreuzwort';
  const root = el('div'); root.className = 'vst-view kw-embed';
  const host = el('div'); root.append(host); render(root);
  view.kreuzwort = mountKreuzwort(host, {});
}

const roomFromUrl = new URLSearchParams(location.search).get('room');
if (roomFromUrl) joinLobbyPage(roomFromUrl); else if (location.hash === '#raetsel') raetsel(); else home();
window.addEventListener('hashchange', () => { if (location.hash === '#raetsel' && view.name !== 'kreuzwort') raetsel(); });
document.querySelector('#fullscreen')?.addEventListener('click', () => document.documentElement.requestFullscreen?.());
