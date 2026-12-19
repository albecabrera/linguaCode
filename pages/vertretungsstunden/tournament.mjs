export const STORAGE_KEY = 'linguacode-vertretung-v1';
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 16;

const NICKNAMES = [
  'Schachfuchs', 'Brettheld', 'Turmflitzer', 'Damenprofi', 'Springerstar', 'Bauernblitz',
  'Königskind', 'Läuferlicht', 'Mattmeister', 'Rochadenprofi', 'Schachrakete', 'Brettzauber',
  'Feldforscher', 'Zugprofi', 'Blitzdenker', 'Schachdrache', 'Brettkönig', 'Taktikfalke',
  'Mattfuchs', 'Turmfalke', 'Denkblitz', 'Königsjäger', 'Zugkünstler', 'Schachstern',
];
const LOSER_QUOTES = [
  'Kopf hoch – die nächste Partie ist deine Chance!',
  'Starke Partie! Mit jedem Zug wirst du besser.',
  'Heute verloren, morgen gelernt – weiter geht’s!',
  'Dein nächster Sieg wartet schon auf dich.',
  'Mutig gespielt – bleib dran und greif wieder an!',
  'Jede Partie macht dich stärker. Kopf hoch!',
  'Ein Rückschlag ist nur ein Sprungbrett zum Sieg.',
  'Du hast gekämpft – die nächste Runde gehört dir.',
  'Weiterdenken, weiterspielen, weiterkommen!',
  'Auch große Meister verlieren manchmal. Nicht aufgeben!',
  'Deine besten Züge kommen noch.',
  'Gut gespielt – jetzt holst du dir die nächste Partie!',
];
const DRAW_QUOTES = [
  'Ein spannendes Remis – beide haben stark gespielt!',
  'Unentschieden, aber keineswegs langweilig. Weiter geht’s!',
  'Heute gleichauf – die nächste Partie entscheidet!',
  'Gute Verteidigung von beiden Seiten. Stark gemacht!',
];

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
    throw new Error(`Die Anzahl der Spitznamen muss zwischen 1 und ${NICKNAMES.length} liegen.`);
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
  if (typeof nickname !== 'string') return { ok: false, error: 'Der Spitzname muss Text sein.' };
  const value = nickname.trim();
  if (value.length < NICKNAME_MIN) return { ok: false, error: 'Der Spitzname muss mindestens 2 Zeichen lang sein.' };
  if (value.length > NICKNAME_MAX) return { ok: false, error: 'Der Spitzname darf höchstens 16 Zeichen lang sein.' };
  if ([...value].some((char) => /[\u0000-\u001f\u007f-\u009f]/u.test(char))) {
    return { ok: false, error: 'Der Spitzname darf keine Steuerzeichen enthalten.' };
  }
  return { ok: true, value };
}

export function createTournament({
  name = 'Vertretungsstunde', durationMode = 'wins', targetWins = 3, minutes = 20,
  pairingMode = 'random', now = Date.now(),
} = {}) {
  if (!['wins', 'time'].includes(durationMode)) throw new Error('Der Turniermodus muss Siege oder Zeit sein.');
  if (!['random', 'manual'].includes(pairingMode)) throw new Error('Der Paarungsmodus ist ungültig.');
  if (!Number.isInteger(targetWins) || targetWins < 1 || targetWins > 10) {
    throw new Error('Die Zielanzahl der Siege muss zwischen 1 und 10 liegen.');
  }
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120) {
    throw new Error('Die Turnierzeit muss zwischen 1 und 120 Minuten liegen.');
  }
  return {
    version: 1, name, durationMode, targetWins, minutes, pairingMode, status: 'running',
    startedAt: now, endsAt: durationMode === 'time' ? now + minutes * 60000 : null,
    endedAt: null, winnerId: null, players: [], ranking: [],
    round: { number: 0, pairings: [] }, games: [], lastMovement: {},
  };
}

export function addPlayer(state, nickname) {
  if (state.status === 'finished') throw new Error('Das Turnier ist bereits beendet.');
  const validation = validateNickname(nickname);
  if (!validation.ok) throw new Error(validation.error);
  const normalized = validation.value.toLocaleLowerCase();
  if (state.players.some((player) => player.nickname.toLocaleLowerCase() === normalized)) {
    throw new Error('Dieser Spitzname ist bereits vergeben.');
  }
  const id = `p${state.players.length ? Math.max(...state.players.map((player) => Number(player.id.slice(1)) || 0)) + 1 : 1}`;
  const player = { id, nickname: validation.value, wins: 0, losses: 0, draws: 0 };
  return { ...clone(state), players: [...state.players.map(clone), player], ranking: [...state.ranking, id] };
}

export function removePlayer(state, id) {
  if (state.status === 'finished') throw new Error('Das Turnier ist bereits beendet.');
  if (!state.players.some((player) => player.id === id)) throw new Error('Spieler nicht gefunden.');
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
  if (state.players.length < 2) throw new Error('Für eine Paarung werden mindestens zwei Spieler benötigt.');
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

export function advanceRoundIfComplete(state, random = Math.random) {
  const pairings = state.round?.pairings ?? [];
  const complete = pairings.length > 0 && pairings.every(({ b, result }) => b === null || result !== null);
  if (!complete || state.status === 'finished' || state.pairingMode !== 'random') return { state, advanced: false };
  return { state: namePairingsRandom(state, random), advanced: true };
}

export function setPairingsManual(state, pairs) {
  if (!Array.isArray(pairs) || pairs.length === 0) throw new Error('Es muss mindestens eine Paarung geben.');
  const playerIds = new Set(state.players.map((player) => player.id));
  const used = new Set();
  for (const pair of pairs) {
    if (!Array.isArray(pair) || pair.length !== 2) throw new Error('Jede Paarung muss aus zwei Spielern bestehen.');
    const [a, b] = pair;
    if (!playerIds.has(a) || (b !== null && !playerIds.has(b))) throw new Error('Die Paarung enthält einen unbekannten Spieler.');
    if (b !== null && a === b) throw new Error('Ein Spieler kann nicht gegen sich selbst spielen.');
    for (const id of [a, b].filter(Boolean)) {
      if (used.has(id)) throw new Error('Ein Spieler darf pro Runde nicht mehrfach gepaart werden.');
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

export function recordResult(state, pairingId, result, random = Math.random, meta = {}) {
  if (!['a', 'b', 'draw'].includes(result)) throw new Error('Das Ergebnis ist ungültig.');
  const pairing = state.round.pairings.find((item) => item.id === pairingId);
  if (!pairing) throw new Error('Paarung nicht gefunden.');
  if (pairing.result !== null) throw new Error('Diese Partie wurde bereits gewertet.');
  if (pairing.b === null) throw new Error('Ein Freilos kann nicht gewertet werden.');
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
  const label = state.status === 'finished' ? 'Turnier beendet' : timeMode ? `Noch ${Math.ceil(remainingMs / 60000)} Minuten` : `${leaderWins} von ${state.targetWins} Siegen`;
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

export function quoteForLoser(random = Math.random) { return pick(LOSER_QUOTES, random); }
export function quoteForDraw(random = Math.random) { return pick(DRAW_QUOTES, random); }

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
