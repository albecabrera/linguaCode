import { t } from './i18n.mjs';

export const STORAGE_KEY = 'linguacode-vertretung-v1';
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 16;

// Spitznamen bleiben lokal und sind die einzigen Teilnehmerdaten.
const NICKNAMES = [
  'Schachfuchs', 'Brettheld', 'Turmflitzer', 'Damenprofi', 'Springerstar', 'Bauernblitz',
  'Königskind', 'Läuferlicht', 'Mattmeister', 'Rochadenprofi', 'Schachrakete', 'Brettzauber',
  'Feldforscher', 'Zugprofi', 'Blitzdenker', 'Schachdrache', 'Brettkönig', 'Taktikfalke',
  'Mattfuchs', 'Turmfalke', 'Denkblitz', 'Königsjäger', 'Zugkünstler', 'Schachstern',
];
const LOSER_QUOTES = Array.from({ length: 12 }, (_, index) => `quote.loser.${index + 1}`);
const DRAW_QUOTES = Array.from({ length: 4 }, (_, index) => `quote.draw.${index + 1}`);

const clone = (value) => structuredClone(value);
const pick = (items, random) => items[Math.floor(Math.max(0, Math.min(0.999999999, random())) * items.length)];
const nextPairingIds = (state, count) => {
  const used = [...(state.round?.pairings ?? []), ...(state.games ?? [])]
    .map((item) => Number(String(item.id ?? '').replace(/^g/, '')))
    .filter(Number.isFinite);
  let next = Math.max(0, ...used) + 1;
  return Array.from({ length: count }, () => `g${next++}`);
};
const pairKey = (a, b) => [a, b].sort().join('|');

export function generateNicknames(count, random = Math.random) {
  if (!Number.isInteger(count) || count < 1 || count > NICKNAMES.length) {
    throw new Error(t('error.nicknameCount', { max: NICKNAMES.length }));
  }
  const pool = [...NICKNAMES];
  const result = [];
  for (let i = 0; i < count; i += 1) {
    const index = Math.floor(Math.max(0, Math.min(0.999999999, random())) * pool.length);
    result.push(pool.splice(index, 1)[0]);
  }
  return result;
}

export function validateNickname(nickname) {
  if (typeof nickname !== 'string') return { ok: false, error: t('error.nicknameText') };
  const value = nickname.trim();
  if (value.length < NICKNAME_MIN) return { ok: false, error: t('error.nicknameMin') };
  if (value.length > NICKNAME_MAX) return { ok: false, error: t('error.nicknameMax') };
  if ([...value].some((char) => /[\u0000-\u001f\u007f-\u009f]/u.test(char))) {
    return { ok: false, error: t('error.nicknameControl') };
  }
  return { ok: true, value };
}

export function createTournament({
  name = 'Vertretungsstunde', durationMode = 'wins', targetWins = 3, minutes = 20,
  pairingMode = 'random', now = Date.now(),
} = {}) {
  if (!['wins', 'time'].includes(durationMode)) throw new Error(t('error.durationMode'));
  if (!['random', 'manual'].includes(pairingMode)) throw new Error(t('error.pairingMode'));
  if (!Number.isInteger(targetWins) || targetWins < 1 || targetWins > 10) {
    throw new Error(t('error.targetWins'));
  }
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120) {
    throw new Error(t('error.minutes'));
  }
  return {
    version: 1, name, durationMode, targetWins, minutes, pairingMode, status: 'running',
    startedAt: now, endsAt: durationMode === 'time' ? now + minutes * 60000 : null,
    endedAt: null, winnerId: null, players: [], ranking: [],
    round: { number: 0, pairings: [] }, games: [], lastMovement: {},
  };
}

export function addPlayer(state, nickname) {
  if (state.status === 'finished') throw new Error(t('error.tournamentFinished'));
  const validation = validateNickname(nickname);
  if (!validation.ok) throw new Error(validation.error);
  const normalized = validation.value.toLocaleLowerCase();
  if (state.players.some((player) => player.nickname.toLocaleLowerCase() === normalized)) {
    throw new Error(t('error.duplicateNickname'));
  }
  const id = `p${state.players.length ? Math.max(...state.players.map((player) => Number(player.id.slice(1)) || 0)) + 1 : 1}`;
  const player = { id, nickname: validation.value, wins: 0, losses: 0, draws: 0 };
  return { ...clone(state), players: [...state.players.map(clone), player], ranking: [...state.ranking, id] };
}

export function removePlayer(state, id) {
  if (state.status === 'finished') throw new Error(t('error.tournamentFinished'));
  if (!state.players.some((player) => player.id === id)) throw new Error(t('error.playerNotFound'));
  const next = clone(state);
  next.players = next.players.filter((player) => player.id !== id);
  next.ranking = next.ranking.filter((playerId) => playerId !== id);
  next.round.pairings = next.round.pairings.filter(({ a, b }) => a !== id && b !== id);
  return next;
}

function shuffled(players, random) {
  const result = players.map(clone);
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.max(0, Math.min(0.999999999, random())) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function namePairingsRandom(state, random = Math.random) {
  if (state.players.length < 2) throw new Error(t('error.needPlayersPairing'));
  const previous = state.round.pairings.filter(({ b }) => b !== null).map(({ a, b }) => pairKey(a, b));
  let ordered = shuffled(state.players, random);
  const attempts = state.round.number >= 1 && state.players.length >= 4 ? 20 : 1;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const candidate = shuffled(state.players, random);
    const pairs = [];
    for (let i = 0; i < candidate.length - 1; i += 2) pairs.push(pairKey(candidate[i].id, candidate[i + 1].id));
    const repeats = pairs.filter((pair) => previous.includes(pair)).length;
    if (repeats === 0 || attempt === attempts - 1) { ordered = candidate; break; }
  }
  const pairings = [];
  const ids = nextPairingIds(state, Math.ceil(ordered.length / 2));
  for (let i = 0; i < ordered.length; i += 2) {
    pairings.push({ id: ids[pairings.length], a: ordered[i].id, b: ordered[i + 1]?.id ?? null, result: null });
  }
  return { ...clone(state), round: { number: state.round.number + 1, pairings } };
}

function shuffledIds(ids, random) {
  const result = [...ids];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.max(0, Math.min(0.999999999, random())) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function nextLobbyRound(state, random = Math.random) {
  if (state.players.length < 2) throw new Error(t('error.needPlayersPairing'));
  const players = state.players.map(clone);
  const byId = new Map(players.map((player) => [player.id, player]));
  const history = new Set([
    ...(state.games ?? []).map(({ a, b }) => b ? pairKey(a, b) : null),
    ...(state.round?.pairings ?? []).map(({ a, b }) => b ? pairKey(a, b) : null),
  ].filter(Boolean));
  const maxPoints = Math.max(...players.map(playerPoints));
  const maxWins = Math.max(...players.map(({ wins = 0 }) => wins));
  const repeatAllowed = (a, b) => {
    const first = byId.get(a);
    const second = byId.get(b);
    return playerPoints(first) === playerPoints(second)
      && playerPoints(first) === maxPoints
      && first.wins === maxWins && second.wins === maxWins;
  };
  const edgeCost = (a, b) => history.has(pairKey(a, b)) ? 1 : 0;
  const ids = players.map(({ id }) => id);
  const orderedIds = shuffledIds(ids, random);

  const search = (remaining, blockedRepeats, optimize) => {
    if (remaining.length === 0) return { pairs: [], cost: 0 };
    const first = remaining[0];
    const candidates = shuffledIds(remaining.slice(1), random);
    let best = null;
    for (const second of candidates) {
      const repeated = history.has(pairKey(first, second));
      if (blockedRepeats && repeated) continue;
      const rest = remaining.filter((id) => id !== first && id !== second);
      const found = search(rest, blockedRepeats, optimize);
      if (!found) continue;
      const cost = found.cost + edgeCost(first, second);
      if (!best || cost < best.cost) {
        best = { pairs: [[first, second], ...found.pairs], cost };
      }
    }
    return best;
  };

  const byeCounts = new Map(ids.map((id) => [id, 0]));
  for (const game of state.games ?? []) if (game.b === null && byeCounts.has(game.a)) byeCounts.set(game.a, byeCounts.get(game.a) + 1);
  const byeCandidates = orderedIds.length % 2
    ? [null, ...[...orderedIds].sort((a, b) => byeCounts.get(a) - byeCounts.get(b))]
    : [null];
  let solution = null;
  for (const bye of byeCandidates) {
    const remaining = bye ? orderedIds.filter((id) => id !== bye) : orderedIds;
    const found = search(remaining, true, false);
    if (found) { solution = { ...found, bye }; break; }
  }
  let fallback = false;
  if (!solution) {
    fallback = true;
    for (const bye of byeCandidates) {
      const remaining = bye ? orderedIds.filter((id) => id !== bye) : orderedIds;
      const found = search(remaining, false, true);
      if (found && (!solution || found.cost < solution.cost)) solution = { ...found, bye };
    }
  }
  const rawPairs = solution.pairs.map(([a, b]) => ({ a, b }));
  if (solution.bye) rawPairs.push({ a: solution.bye, b: null });
  const pairings = rawPairs.map(({ a, b }, index) => ({
    id: nextPairingIds(state, rawPairs.length)[index], a, b, result: null,
  }));
  const repeats = pairings.filter(({ a, b }) => b !== null && history.has(pairKey(a, b))).map(({ a, b }) => pairKey(a, b));
  const next = { ...clone(state), round: { number: (state.round?.number ?? 0) + 1, pairings } };
  return { state: next, pairings, repeats, fallback };
}

export function roundSummary(state) {
  const pairings = state.round?.pairings ?? [];
  const byes = pairings.filter(({ b }) => b === null).length;
  const games = pairings.filter(({ b }) => b !== null);
  const done = games.filter(({ result }) => result !== null).length;
  return { total: pairings.length, done, open: games.length - done, byes };
}

export function advanceRoundIfComplete(state, random = Math.random) {
  const pairings = state.round?.pairings ?? [];
  const complete = pairings.length > 0 && pairings.every(({ b, result }) => b === null || result !== null);
  if (!complete || state.status === 'finished' || state.pairingMode !== 'random') return { state, advanced: false };
  return { state: namePairingsRandom(state, random), advanced: true };
}

export function setPairingsManual(state, pairs) {
  if (!Array.isArray(pairs) || pairs.length === 0) throw new Error(t('error.needPairingGeneric'));
  const playerIds = new Set(state.players.map((player) => player.id));
  const used = new Set();
  for (const pair of pairs) {
    if (!Array.isArray(pair) || pair.length !== 2) throw new Error(t('error.pairingTwoPlayers'));
    const [a, b] = pair;
    if (!playerIds.has(a) || (b !== null && !playerIds.has(b))) throw new Error(t('error.unknownPlayer'));
    if (b !== null && a === b) throw new Error(t('error.selfPairing'));
    for (const id of [a, b].filter(Boolean)) {
      if (used.has(id)) throw new Error(t('error.playerRepeated'));
      used.add(id);
    }
  }
  const ids = nextPairingIds(state, pairs.length);
  const pairings = pairs.map(([a, b], index) => ({ id: ids[index], a, b, result: null }));
  return { ...clone(state), round: { number: state.round.number + 1, pairings } };
}

function applyMovement(ranking, winnerId) {
  const old = [...ranking];
  const from = old.indexOf(winnerId);
  const next = [...old];
  if (from > 0) [next[from - 1], next[from]] = [next[from], next[from - 1]];
  const movement = {};
  next.forEach((id, to) => {
    const oldIndex = old.indexOf(id);
    if (oldIndex !== to) movement[id] = { from: oldIndex, to, delta: oldIndex - to };
    else movement[id] = { from: oldIndex, to, delta: 0 };
  });
  return { ranking: next, movement };
}

export function correctResult(state, pairingId, result, random = Math.random) {
  if (!['a', 'b', 'draw'].includes(result)) throw new Error(t('error.invalidResult'));
  const pairing = state.round.pairings.find((item) => item.id === pairingId);
  if (!pairing) throw new Error(t('error.pairingNotFound'));
  if (pairing.result === null) throw new Error(t('error.gameNotDecided'));
  if (pairing.b === null) throw new Error(t('error.byeScored'));
  if (pairing.result === result) throw new Error(t('error.sameResult'));
  const next = clone(state);
  const a = next.players.find((player) => player.id === pairing.a);
  const b = next.players.find((player) => player.id === pairing.b);
  const adjust = (outcome, amount) => {
    if (outcome === 'a') { a.wins += amount; b.losses += amount; }
    if (outcome === 'b') { b.wins += amount; a.losses += amount; }
    if (outcome === 'draw') { a.draws += amount; b.draws += amount; }
  };
  adjust(pairing.result, -1);
  adjust(result, 1);
  const oldWinner = pairing.result === 'draw' ? null : pairing.result === 'a' ? pairing.a : pairing.b;
  const newWinner = result === 'draw' ? null : result === 'a' ? pairing.a : pairing.b;
  if (oldWinner && oldWinner !== newWinner) {
    const index = next.ranking.indexOf(oldWinner);
    if (index >= 0 && index < next.ranking.length - 1) [next.ranking[index], next.ranking[index + 1]] = [next.ranking[index + 1], next.ranking[index]];
  }
  if (newWinner && oldWinner !== newWinner) {
    const index = next.ranking.indexOf(newWinner);
    if (index > 0) [next.ranking[index], next.ranking[index - 1]] = [next.ranking[index - 1], next.ranking[index]];
  }
  next.round.pairings.find((item) => item.id === pairingId).result = result;
  const game = next.games.find((item) => item.pairingId === pairingId);
  if (game) game.result = result;
  const movement = {};
  next.ranking.forEach((id, index) => { movement[id] = { from: state.ranking.indexOf(id), to: index, delta: state.ranking.indexOf(id) - index }; });
  next.lastMovement = movement;
  if (next.durationMode === 'wins') {
    const winner = next.players.find((player) => player.wins >= next.targetWins);
    next.winnerId = winner?.id ?? null;
    if (next.status === 'finished' || winner) {
      next.status = winner ? 'finished' : 'running';
      next.endedAt = winner ? next.endedAt : null;
    }
  }
  return { state: next, pairing, result, previousResult: pairing.result, movement };
}

export function recordResult(state, pairingId, result, random = Math.random, meta = {}) {
  if (!['a', 'b', 'draw'].includes(result)) throw new Error(t('error.invalidResult'));
  const pairing = state.round.pairings.find((item) => item.id === pairingId);
  if (!pairing) throw new Error(t('error.pairingNotFound'));
  if (pairing.result !== null) throw new Error(t('error.gameAlreadyScored'));
  if (pairing.b === null) throw new Error(t('error.byeScored'));
  const now = meta.now ?? Date.now();
  const next = clone(state);
  const a = next.players.find((player) => player.id === pairing.a);
  const b = next.players.find((player) => player.id === pairing.b);
  if (result === 'a') { a.wins += 1; b.losses += 1; }
  if (result === 'b') { b.wins += 1; a.losses += 1; }
  if (result === 'draw') { a.draws += 1; b.draws += 1; }
  next.round.pairings.find((item) => item.id === pairingId).result = result;
  let movement = {};
  if (result !== 'draw') {
    const winnerId = result === 'a' ? pairing.a : pairing.b;
    const moved = applyMovement(next.ranking, winnerId);
    next.ranking = moved.ranking;
    movement = moved.movement;
  } else {
    next.ranking.forEach((id, index) => { movement[id] = { from: index, to: index, delta: 0 }; });
  }
  next.lastMovement = movement;
  const quote = result === 'draw' ? quoteForDraw(random) : quoteForLoser(random);
  next.games.push({ id: `game${next.games.length + 1}`, pairingId, a: pairing.a, b: pairing.b, result, moves: meta.moves ?? null, finishedAt: now, quote });
  let finished = false;
  if (next.durationMode === 'wins') {
    const winner = next.players.find((player) => player.wins >= next.targetWins);
    if (winner) { finished = true; next.winnerId = winner.id; }
  } else if (now >= next.endsAt) {
    const top = next.players.filter((player) => player.wins === Math.max(...next.players.map((item) => item.wins), 0));
    if (top.length === 1) next.winnerId = top[0].id;
    finished = true;
  }
  if (finished) { next.status = 'finished'; next.endedAt = now; }
  return { state: next, quote, movement, finished };
}

export function ladder(state) {
  return state.ranking.map((id, index) => {
    const player = state.players.find((item) => item.id === id);
    const movement = state.lastMovement?.[id] ?? null;
    return { rank: index + 1, id, nickname: player.nickname, wins: player.wins, losses: player.losses, draws: player.draws, delta: movement?.delta ?? 0, movement };
  });
}

export function renameTournament(state, name) {
  const nextName = typeof name === 'string' ? name.trim() : '';
  return { ...clone(state), name: nextName || state.name };
}

export function playerPoints(player) {
  return (player?.wins ?? 0) + 0.5 * (player?.draws ?? 0);
}

export function podiumOrder(state) {
  return ladder(state).sort((a, b) => b.wins - a.wins || playerPoints(b) - playerPoints(a) || a.rank - b.rank);
}

export function tournamentProgress(state, now = Date.now()) {
  const elapsedMs = Math.max(0, now - state.startedAt);
  const timeMode = state.durationMode === 'time';
  const totalMs = timeMode ? state.minutes * 60000 : null;
  const remainingMs = timeMode ? Math.max(0, state.endsAt - now) : null;
  const leader = ladder(state)[0] ?? null;
  const leaderWins = leader?.wins ?? 0;
  const percent = state.status === 'finished' || (timeMode && now >= state.endsAt)
    ? 100 : timeMode ? Math.round(Math.min(100, elapsedMs / totalMs * 100)) : Math.min(100, Math.round(leaderWins / state.targetWins * 100));
  const gamesInRound = state.round.pairings.length;
  const openGames = state.round.pairings.filter(({ b, result }) => b !== null && result === null).length;
  const label = state.status === 'finished' ? t('tournament.finished') : timeMode ? t('tournament.remainingMinutes', { minutes: Math.ceil(remainingMs / 60000) }) : t('tournament.winsProgress', { wins: leaderWins, target: state.targetWins });
  return { percent, elapsedMs, remainingMs, gamesPlayed: state.games.length, gamesInRound, openGames, rounds: state.round.number, leaderWins, targetWins: timeMode ? null : state.targetWins, totalMinutes: timeMode ? state.minutes : null, leaderNickname: leader?.nickname ?? null, label };
}

export function isFinished(state, now = Date.now()) {
  return state.status === 'finished' || (state.durationMode === 'time' && now >= state.endsAt);
}

export function statusInfo(state, now = Date.now()) {
  const finished = isFinished(state, now);
  const reason = finished ? (state.durationMode === 'time' && now >= state.endsAt ? 'time' : 'wins-target') : null;
  const winnerId = state.winnerId ?? (reason === 'time' ? null : state.winnerId);
  return { finished, reason, winnerId, winnerNickname: state.players.find((player) => player.id === winnerId)?.nickname ?? null, finalLadder: ladder(state) };
}

export function quoteForLoser(random = Math.random) { return t(pick(LOSER_QUOTES, random)); }
export function quoteForDraw(random = Math.random) { return t(pick(DRAW_QUOTES, random)); }

function validState(value) {
  const validPlayer = (player) => player && Object.keys(player).sort().join(',') === 'draws,id,losses,nickname,wins'
    && typeof player.id === 'string' && typeof player.nickname === 'string'
    && [player.wins, player.losses, player.draws].every((number) => Number.isInteger(number) && number >= 0);
  const validPairing = (pairing) => pairing && Object.keys(pairing).sort().join(',') === 'a,b,id,result'
    && typeof pairing.id === 'string' && typeof pairing.a === 'string'
    && (pairing.b === null || typeof pairing.b === 'string') && [null, 'a', 'b', 'draw'].includes(pairing.result);
  const validGame = (game) => game && Object.keys(game).sort().join(',') === 'a,b,finishedAt,id,moves,pairingId,quote,result'
    && typeof game.id === 'string' && typeof game.pairingId === 'string'
    && typeof game.a === 'string' && typeof game.b === 'string'
    && ['a', 'b', 'draw'].includes(game.result) && typeof game.finishedAt === 'number';
  return value && typeof value === 'object' && value.version === 1 && typeof value.name === 'string'
    && ['wins', 'time'].includes(value.durationMode) && Number.isInteger(value.targetWins)
    && Number.isInteger(value.minutes) && ['random', 'manual'].includes(value.pairingMode)
    && ['lobby', 'running', 'finished'].includes(value.status) && typeof value.startedAt === 'number'
    && (value.endsAt === null || typeof value.endsAt === 'number')
    && (value.endedAt === null || typeof value.endedAt === 'number')
    && (value.winnerId === null || typeof value.winnerId === 'string')
    && Array.isArray(value.players) && Array.isArray(value.ranking)
    && value.players.every(validPlayer) && value.ranking.every((id) => typeof id === 'string')
    && value.round && Number.isInteger(value.round.number) && Array.isArray(value.round.pairings)
    && value.round.pairings.every(validPairing) && Array.isArray(value.games) && value.games.every(validGame)
    && value.lastMovement && typeof value.lastMovement === 'object';
}

export function saveTournament(storage, state) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; } catch { return false; }
}

export function loadTournament(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    return validState(value) ? value : null;
  } catch { return null; }
}
