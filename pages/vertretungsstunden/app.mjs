import { mountGame } from './game.mjs';
import {
  generateNicknames, validateNickname, createTournament, addPlayer, namePairingsRandom,
  setPairingsManual, recordResult, advanceRoundIfComplete, ladder, tournamentProgress, isFinished, statusInfo,
  quoteForLoser, quoteForDraw, saveTournament, loadTournament
} from './tournament.mjs';

const app = document.querySelector('#app');
const view = { name: 'home', tournament: null, game: null, timer: null, generation: 0, quote: null };
const el = (tag, text) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; return node; };
const button = (text, action, className = '') => { const node = el('button', text); node.type = 'button'; node.className = className; node.addEventListener('click', action); return node; };
const field = (label, type = 'text', value = '') => { const wrapper = el('label'); wrapper.className = 'vst-field'; wrapper.append(el('span', label)); const input = el('input'); input.type = type; input.value = value; wrapper.append(input); return { wrapper, input }; };
const error = text => { const node = el('p', text); node.className = 'vst-error'; node.setAttribute('role', 'alert'); return node; };
const safeLoad = () => { try { return loadTournament(localStorage); } catch { return null; } };
const safeSave = state => { try { saveTournament(localStorage, state); } catch { /* local storage is optional */ } };
const names = state => new Map(state.players.map(player => [player.id, player.nickname]));
const REASON_LABELS = { checkmate: 'Schachmatt', stalemate: 'Patt', 'fifty-move': 'Remis durch die 50-Züge-Regel', 'insufficient-material': 'Remis wegen unzureichenden Materials', threefold: 'Remis durch dreifache Stellungswiederholung', resignation: 'Aufgabe' };
const reasonLabel = reason => REASON_LABELS[reason] || reason || '';
const glyph = (text, className) => { const node = el('span', text); node.className = className; node.setAttribute('aria-hidden', 'true'); return node; };
const ICONS = {
  play: '<path d="M8 5v14l11-7-11-7Z" fill="currentColor"/>',
  trophy: '<path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" fill="currentColor"/><path d="M7 5H4v1a3 3 0 0 0 3 3m10-4h3v1a3 3 0 0 1-3 3m-5 5v3m-4 2h8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  share: '<circle cx="6" cy="12" r="2.4"/><circle cx="17" cy="6" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="m8.2 10.9 6.6-3.6m0 9.4-6.6-3.6" fill="none" stroke="currentColor" stroke-width="1.9"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 4v4m-3 6h.01m6 0h.01" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  users: '<circle cx="9" cy="8" r="3" fill="currentColor"/><path d="M3 19a6 6 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="17.5" cy="9" r="2.3" fill="currentColor"/><path d="M15 19a5 5 0 0 1 6-4.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
};
const icon = (name, className) => { const node = el('span'); node.className = className; node.setAttribute('aria-hidden', 'true'); node.innerHTML = `<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`; return node; };
function cleanup() { view.generation += 1; view.game?.destroy?.(); view.game = null; if (view.timer) clearInterval(view.timer); view.timer = null; }
function renderNav() {
  const nav = document.querySelector('#vst-nav');
  if (!nav) return;
  nav.replaceChildren(...NAV_ITEMS.map(item => {
    const active = view.name === item.id;
    const entry = button(item.label, item.go, `vst-nav__item${active ? ' is-active' : ''}`);
    entry.setAttribute('aria-current', active ? 'page' : 'false');
    entry.prepend(icon(item.icon, 'vst-nav__icon'));
    return entry;
  }));
}
function render(node) { cleanup(); app.replaceChildren(node); renderNav(); }
function card(title, body, iconName) { const node = el('article'); node.className = 'vst-card'; const head = el('div'); head.className = 'vst-card__head'; if (iconName) head.append(icon(iconName, 'vst-card__icon')); head.append(el('h2', title)); node.append(head, body); return node; }

const NAV_ITEMS = [
  { id: 'home', label: 'Start', icon: 'play', go: () => home() },
  { id: 'tournament', label: 'Turnier', icon: 'trophy', go: () => { const saved = safeLoad(); if (saved) dashboard(saved); else setup(); } },
  { id: 'share', label: 'Teilen', icon: 'share', go: () => openShare() }
];

function openShare() {
  const dialog = el('dialog'); dialog.className = 'vst-dialog';
  const close = button('×', () => dialog.close(), 'vst-dialog-close');
  const title = el('h2', 'Teilen'); const qr = el('div'); qr.className = 'vst-qr';
  const url = location.href;
  try { const code = globalThis.qrcode(0, 'M'); code.addData(url); code.make(); const image = el('img'); image.alt = 'QR-Code für diese Seite'; image.src = code.createDataURL(6, 0); qr.append(image); } catch { qr.append(el('p', 'QR-Code konnte nicht erstellt werden.')); }
  const input = el('input'); input.readOnly = true; input.value = url;
  const copy = button('Link kopieren', async () => { try { await navigator.clipboard.writeText(url); copy.textContent = 'Kopiert'; } catch { input.select(); document.execCommand('copy'); copy.textContent = 'Kopiert'; } });
  dialog.append(close, title, qr, input, copy); document.body.append(dialog); dialog.addEventListener('close', () => dialog.remove(), { once: true }); dialog.showModal();
}

function home() {
  view.name = 'home';
  const root = el('div'); root.className = 'vst-view';
  const hero = el('section'); hero.className = 'vst-hero'; hero.append(el('p', 'Vertretungsstunden · Schach'), el('h1', 'Spielen, lernen, aufsteigen.'), el('p', 'Schach für zwei Personen, gegen den Computer oder als lokales Turnier.'));
  const grid = el('div'); grid.className = 'vst-card-grid';
  const computer = card('Gegen den Computer', el('div'), 'bot'); const nick = field('Dein Spitzname'); const level = document.createElement('select'); [['easy','Leicht'],['medium','Mittel'],['hard','Stark']].forEach(([value, label]) => { const option = el('option', label); option.value = value; level.append(option); }); computer.lastChild.append(nick.wrapper, el('label', 'Stufe'), level, button('Spiel starten', () => startGame({ whiteName: nick.input.value.trim() || 'Weiß', blackName: 'Computer', mode: 'computer', aiLevel: level.value })));
  const hotseat = card('Zu zweit am Gerät', el('div'), 'users'); const first = field('Spitzname Weiß'); const second = field('Spitzname Schwarz'); hotseat.lastChild.append(first.wrapper, second.wrapper, button('Spiel starten', () => startGame({ whiteName: first.input.value.trim() || 'Weiß', blackName: second.input.value.trim() || 'Schwarz', mode: 'hotseat', orientation: 'auto' })));
  const tournament = card('Turnier', el('div'), 'trophy'); tournament.lastChild.append(el('p', 'Eine Runde, eine Leiter, neue Gegner.'), button('Turnier starten', setup)); grid.append(computer, hotseat, tournament);
  const saved = safeLoad(); if (saved) { const resume = card('Turnier fortsetzen', el('div'), 'refresh'); const info = tournamentProgress(saved, Date.now()); resume.lastChild.append(el('p', `${saved.name} · ${info.label || 'laufend'}`), button('Fortsetzen', () => dashboard(saved))); grid.append(resume); }
  root.append(hero, grid); const footer = el('section'); footer.className = 'vst-note'; footer.append(el('p', 'Nur Spitznamen – alles bleibt auf diesem Gerät. Keine Anmeldung, keine Übertragung.'), button('Teilen', openShare, 'vst-secondary')); root.append(footer); render(root);
}

function startGame(config, onFinish) {
  view.name = 'game';
  const root = el('div'); root.className = 'vst-view vst-game-view'; const host = el('div'); root.append(host); render(root);
  view.game = mountGame(host, { ...config, onFinish: result => {
    const pairingResult = onFinish?.(result);
    const notice = el('section'); notice.className = 'vst-game-result';
    if (pairingResult) {
      view.tournament = pairingResult.state;
      const { pairing, state } = pairingResult;
      const lookup = names(state);
      const winner = result.result === 'w' ? config.whiteName : result.result === 'b' ? config.blackName : null;
      const heading = result.result === 'draw' ? `Remis zwischen ${config.whiteName} und ${config.blackName}` : `${winner} gewinnt gegen ${winner === config.whiteName ? config.blackName : config.whiteName}`;
      notice.append(el('h2', heading), el('p', reasonLabel(result.reason)));
      const ranks = new Map(ladder(state).map(player => [player.id, player.rank]));
      const rankLine = el('p', `Platz: ${lookup.get(pairing.a)} ${ranks.get(pairing.a) ?? '–'}. · ${lookup.get(pairing.b)} ${ranks.get(pairing.b) ?? '–'}.`);
      rankLine.className = 'vst-game-result__rank';
      notice.append(rankLine);
      if (pairingResult.finished) {
        notice.append(el('p', `Turniersieger: ${lookup.get(state.winnerId) || '—'}`));
      } else if (pairingResult.advanced) {
        const opponentId = (playerId) => {
          const nextPairing = state.round.pairings.find(({ a, b }) => a === playerId || b === playerId);
          if (!nextPairing) return null;
          return nextPairing.a === playerId ? nextPairing.b : nextPairing.a;
        };
        const nextA = opponentId(pairing.a); const nextB = opponentId(pairing.b);
        notice.append(el('p', `Nächster Gegner: ${lookup.get(nextA) || 'Freilos'}`), el('p', `Nächster Gegner: ${lookup.get(nextB) || 'Freilos'}`));
        const list = el('ul'); state.round.pairings.forEach(({ a, b }) => list.append(el('li', b === null ? `${lookup.get(a)} · Freilos` : `${lookup.get(a)} vs. ${lookup.get(b)}`)));
        notice.append(el('strong', `Runde ${state.round.number}`), list);
      } else {
        notice.append(el('p', 'Nächster Gegner folgt'));
      }
      notice.append(button('Zurück zur Turniertabelle', () => dashboard(state), 'vst-primary'));
    } else {
      notice.append(el('h2', result.result === 'draw' ? 'Remis' : 'Spiel beendet'), el('p', reasonLabel(result.reason)), button('Zurück', view.tournament ? () => dashboard(view.tournament) : home));
    }
    root.append(notice);
    notice.scrollIntoView?.({ block: 'nearest' });
  }, onExit: () => { if (view.tournament) dashboard(view.tournament); else home(); } });
}

function setup() {
  view.name = 'tournament';
  const root = el('div'); root.className = 'vst-view'; root.append(el('p', 'Turnier'), el('h1', 'Turnier einrichten'));
  const name = field('Turniername', 'text', 'Vertretungsstunde'); root.append(name.wrapper);
  const duration = el('fieldset'); duration.innerHTML = '<legend>Dauer</legend>';
  const wins = document.createElement('input'); wins.type = 'radio'; wins.name = 'duration'; wins.value = 'wins'; wins.checked = true; const winsLabel = el('label'); winsLabel.append(wins, ' Bis jemand gewinnt');
  const time = document.createElement('input'); time.type = 'radio'; time.name = 'duration'; time.value = 'time'; const timeLabel = el('label'); timeLabel.append(time, ' Zeitlimit');
  const target = field('Ziel-Siege', 'number', '3'); target.input.min = 1; target.input.max = 10; const minutes = field('Minuten', 'number', '15'); minutes.input.min = 1; minutes.input.max = 120; const presets = el('div'); presets.className = 'vst-chips'; [10,15,20,45].forEach(value => presets.append(button(String(value), () => { minutes.input.value = value; }, 'vst-chip'))); duration.append(winsLabel, target.wrapper, timeLabel, minutes.wrapper, presets); root.append(duration);
  const pairing = el('fieldset'); pairing.innerHTML = '<legend>Paarungen</legend>'; const random = document.createElement('input'); random.type = 'radio'; random.name = 'pairing'; random.value = 'random'; random.checked = true; const randomLabel = el('label'); randomLabel.append(random, ' Zufällig'); const manual = document.createElement('input'); manual.type = 'radio'; manual.name = 'pairing'; manual.value = 'manual'; const manualLabel = el('label'); manualLabel.append(manual, ' Selbst zusammenstellen'); pairing.append(randomLabel, manualLabel); root.append(pairing);
  const players = []; const list = el('div'); list.className = 'vst-player-list'; const addName = field('Spitzname hinzufügen'); const status = el('div'); const redraw = () => { list.replaceChildren(...players.map((nickname, index) => { const chip = el('span', nickname); chip.className = 'vst-player-chip'; chip.append(button('×', () => { players.splice(index, 1); redraw(); }, 'vst-remove')); return chip; })); }; root.append(el('h2', 'Spieler'), addName.wrapper, button('Hinzufügen', () => { try { const validation = validateNickname(addName.input.value); if (!validation.ok) throw new Error(validation.error); if (players.some(player => player.toLocaleLowerCase() === validation.value.toLocaleLowerCase())) throw new Error('Dieser Spitzname ist bereits vergeben.'); players.push(validation.value); addName.input.value = ''; status.replaceChildren(); redraw(); } catch (e) { status.replaceChildren(error(e.message)); } }), button('Zufällige Spitznamen', () => { generateNicknames(6, Math.random).forEach(nickname => { if (!players.includes(nickname)) players.push(nickname); }); redraw(); }, 'vst-secondary'), list, status);
  root.append(button('Turnier starten', () => { try { if (players.length < 2) throw new Error('Mindestens zwei Spieler werden benötigt.'); let state = createTournament({ name: name.input.value.trim() || 'Vertretungsstunde', durationMode: wins.checked ? 'wins' : 'time', targetWins: Math.max(1, Math.min(10, Number(target.input.value) || 3)), minutes: Math.max(1, Math.min(120, Number(minutes.input.value) || 15)), pairingMode: random.checked ? 'random' : 'manual' }); players.forEach(nickname => { state = addPlayer(state, nickname); }); if (random.checked) state = namePairingsRandom(state, Math.random); safeSave(state); dashboard(state); } catch (e) { status.replaceChildren(error(e.message)); } }, 'vst-primary'), button('Zurück', home, 'vst-secondary')); render(root);
}

function progressLabel(state, progress) { return state.durationMode === 'time' ? `${progress.remainingMs > 0 ? formatTime(Math.ceil(progress.remainingMs / 1000)) : '00:00'} verbleiben` : progress.label; }
function formatTime(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }
function dashboard(state) {
  view.name = 'tournament';
  view.tournament = state; const root = el('div'); root.className = 'vst-view vst-dashboard'; const info = statusInfo(state, Date.now());
  const progress = tournamentProgress(state, Date.now());
  const header = el('section'); header.className = 'vst-profile';
  const heading = el('div'); heading.className = 'vst-profile__text'; heading.append(el('p', 'Turnier'), el('h1', state.name), el('p', info.label || info.status || 'Laufend'));
  header.append(glyph('♞', 'vst-profile__avatar'), heading); root.append(header);
  const stats = el('section'); stats.className = 'vst-stats';
  [['Runde', String(state.round.number), 'list'], ['Spieler', String(state.players.length), 'users']].forEach(([label, value, iconName]) => { const tile = el('article'); tile.className = 'vst-stat'; const text = el('div'); text.append(el('span', label), el('strong', value)); tile.append(icon(iconName, 'vst-stat__icon'), text); stats.append(tile); });
  root.append(stats);
  const progressBox = el('section'); progressBox.className = 'vst-progress'; const track = el('div'); track.className = 'vst-progress__track'; track.setAttribute('role', 'progressbar'); track.setAttribute('aria-valuemin', '0'); track.setAttribute('aria-valuemax', '100'); track.setAttribute('aria-valuenow', String(progress.percent)); const bar = el('div'); bar.className = 'vst-progress-bar'; bar.style.width = `${progress.percent}%`; track.append(bar); progressBox.append(track, el('strong', `${progress.percent}%`), el('span', progressLabel(state, progress))); root.append(progressBox);
  if (isFinished(state, Date.now())) { const finish = el('section'); finish.className = 'vst-finished'; finish.append(el('h2', `Gewinner: ${info.winnerNickname || info.winner || '—'}`), button('Neues Turnier', setup, 'vst-primary')); root.append(finish); }
  if (view.quote) { const quoteCard = el('section'); quoteCard.className = 'vst-quote'; quoteCard.append(el('strong', view.quote.label), el('span', ` ${view.quote.text}`), button('Schließen', () => { view.quote = null; dashboard(state); }, 'vst-secondary')); root.append(quoteCard); }
  root.append(renderLadder(state)); if (!isFinished(state, Date.now())) { root.append(renderRound(state)); const next = el('section'); next.className = 'vst-next'; next.append(el('h2', 'Neue Gegner')); if (state.pairingMode === 'random') next.append(button('Neue Gegner zufällig losen', () => { state = namePairingsRandom(state, Math.random); view.quote = null; safeSave(state); dashboard(state); }, 'vst-primary')); else next.append(renderManual(state)); root.append(next); }
  render(root); if (state.durationMode === 'time' && !isFinished(state, Date.now())) { view.timer = setInterval(() => { if (isFinished(state, Date.now())) { const finished = { ...state, status: 'finished', endedAt: Date.now(), winnerId: state.winnerId ?? state.ranking[0] ?? null }; safeSave(finished); dashboard(finished); } else dashboard(state); }, 1000); }
}
function renderLadder(state) { const section = el('section'); section.className = 'vst-ladder'; section.append(el('h2', 'Leiter / Rangliste')); const list = el('ol'); const lookup = names(state); ladder(state).forEach((player, index) => { const item = el('li'); const mv = player.movement && player.movement.delta !== 0 ? player.movement : null; item.className = mv ? `vst-movement ${mv.delta < 0 ? 'vst-down' : 'vst-up'}` : ''; if (index === 0) item.classList.add('is-leader'); const rank = el('span', String(index + 1)); rank.className = 'vst-rank'; const record = el('span', `S ${player.wins} · U ${player.draws} · N ${player.losses}`); record.className = 'vst-ladder__record'; item.append(rank, el('strong', player.nickname || lookup.get(player.id)), record); if (mv) item.append(el('em', `${mv.delta < 0 ? '↓' : '↑'} ${Math.abs(mv.delta)}`)); list.append(item); }); section.append(list); return section; }
function renderRound(state) {
  const section = el('section'); section.className = 'vst-round'; section.append(el('h2', `Runde ${state.round.number}`));
  const lookup = names(state);
  state.round.pairings.forEach(pairing => {
    const item = el('article'); item.className = 'vst-pairing';
    if (pairing.b === null) { item.append(el('strong', `${lookup.get(pairing.a)} · Freilos – pausiert`)); }
    else {
      const a = lookup.get(pairing.a), b = lookup.get(pairing.b);
      const outcome = el('span', pairing.result ? `Ergebnis: ${pairing.result === 'draw' ? 'Remis' : pairing.result === 'a' ? a : b}` : 'Offen');
      outcome.className = `vst-pill${pairing.result ? ' is-done' : ''}`;
      const head = el('div'); head.className = 'vst-pairing__head'; head.append(el('strong', `${a} vs. ${b}`), outcome);
      item.append(head);
      const act = el('div'); act.className = 'vst-actions';
      act.append(
        button('Spiel starten', () => startGame({ whiteName: a, blackName: b, mode: 'hotseat', orientation: 'auto', tournamentName: state.name }, result => finishPairing(state, pairing, result.result === 'w' ? 'a' : result.result === 'b' ? 'b' : 'draw', result.moves))),
        button(`Sieg ${a}`, () => { const outcome = finishPairing(state, pairing, 'a'); if (outcome) dashboard(outcome.state); }, 'vst-secondary'),
        button('Remis', () => { const outcome = finishPairing(state, pairing, 'draw'); if (outcome) dashboard(outcome.state); }, 'vst-secondary'),
        button(`Sieg ${b}`, () => { const outcome = finishPairing(state, pairing, 'b'); if (outcome) dashboard(outcome.state); }, 'vst-secondary')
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
  view.quote = { label: result === 'draw' ? 'Für beide: ' : `Für ${result === 'a' ? names(state).get(pairing.b) : names(state).get(pairing.a)}: `, text };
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
      const row = el('span', `${lookup.get(pair[0])} vs. ${lookup.get(pair[1])}`);
      row.className = 'vst-player-chip';
      row.append(button('×', () => { pairs = pairs.filter((_, i) => i !== index); redrawPlayers(); }, 'vst-remove'));
      return row;
    }));
    if (bye !== null) {
      const row = el('span', `${lookup.get(bye)} · Freilos`);
      row.className = 'vst-player-chip';
      row.append(button('×', () => { bye = null; redrawPlayers(); }, 'vst-remove'));
      pending.append(row);
    }
  }
  const addPair = () => {
    message.replaceChildren();
    if (selected.length !== 2) { message.replaceChildren(error('Bitte genau zwei Spieler auswählen.')); return; }
    pairs = [...pairs, [selected[0], selected[1]]]; selected = []; redrawPlayers();
  };
  const addBye = () => {
    message.replaceChildren();
    if (selected.length !== 1) { message.replaceChildren(error('Wähle genau einen Spieler für das Freilos.')); return; }
    if (bye !== null) { message.replaceChildren(error('Es gibt bereits ein Freilos in dieser Runde.')); return; }
    bye = selected[0]; selected = []; redrawPlayers();
  };
  const confirm = () => {
    message.replaceChildren();
    const all = bye !== null ? [...pairs, [bye, null]] : pairs;
    if (!all.length) { message.replaceChildren(error('Bitte erst mindestens eine Paarung zusammenstellen.')); return; }
    try { const next = setPairingsManual(state, all); view.quote = null; safeSave(next); dashboard(next); } catch (e) { message.replaceChildren(error(e.message)); }
  };
  redrawPlayers();
  host.append(el('p', 'Wähle jeweils zwei Spieler für eine Paarung oder einen Spieler für ein Freilos. Du kannst mehrere Paarungen sammeln.'), list, button('Paar hinzufügen', addPair, 'vst-secondary'), button('Als Freilos markieren', addBye, 'vst-secondary'), pending, button('Paarungen bestätigen', confirm, 'vst-primary'), message);
  return host;
}

home();
document.querySelector('#fullscreen')?.addEventListener('click', () => document.documentElement.requestFullscreen?.());
