import assert from 'node:assert/strict';
import {
  STORAGE_KEY,
  generateNicknames,
  validateNickname,
  createTournament,
  addPlayer,
  removePlayer,
  namePairingsRandom,
  nextLobbyRound,
  advanceRoundIfComplete,
  setPairingsManual,
  recordResult,
  correctResult,
  ladder,
  tournamentProgress,
  roundSummary,
  isFinished,
  statusInfo,
  renameTournament,
  podiumOrder,
  playerPoints,
  quoteForLoser,
  quoteForDraw,
  saveTournament,
  loadTournament,
} from '../pages/vertretungsstunden/tournament.mjs';

const rng = (seed = 1) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0x100000000;
};

assert.equal(validateNickname(' a ').ok, false);
assert.equal(validateNickname('a'.repeat(17)).ok, false);
assert.equal(validateNickname('Schach-Kid').ok, true);

const renameState = createTournament({ name: 'Altes Turnier' });
const renamed = renameTournament(renameState, '  Neues Turnier  ');
assert.equal(renamed.name, 'Neues Turnier');
assert.equal(renameState.name, 'Altes Turnier');
assert.equal(renameTournament(renamed, '   ').name, 'Neues Turnier');

const podiumState = {
  ...renameState,
  players: [
    { id: 'p1', nickname: 'One', wins: 0, losses: 0, draws: 4 },
    { id: 'p2', nickname: 'Two', wins: 2, losses: 0, draws: 0 },
    { id: 'p3', nickname: 'Three', wins: 2, losses: 0, draws: 1 },
    { id: 'p4', nickname: 'Four', wins: 1, losses: 0, draws: 0 },
  ],
  ranking: ['p1', 'p2', 'p3', 'p4'],
};
assert.deepEqual(podiumOrder(podiumState).map(({ id }) => id), ['p3', 'p2', 'p4', 'p1']);
// Punkte: Sieg 1, Remis 0,5, Niederlage 0 — entscheidet bei gleicher Siegzahl
assert.equal(playerPoints({ wins: 2, draws: 1, losses: 0 }), 2.5);
assert.equal(playerPoints({ wins: 0, draws: 4, losses: 1 }), 2);
assert.equal(playerPoints({ wins: 0, draws: 0, losses: 3 }), 0);
const tieState = {
  ...podiumState,
  players: [
    { id: 't1', nickname: 'Top', wins: 3, losses: 0, draws: 0 },
    { id: 't2', nickname: 'Draws', wins: 3, losses: 0, draws: 2 },
    { id: 't3', nickname: 'Same', wins: 3, losses: 1, draws: 2 },
  ],
  ranking: ['t1', 't2', 't3'],
};
assert.deepEqual(podiumOrder(tieState).map(({ id }) => id), ['t2', 't3', 't1']);
assert.equal(validateNickname('x\u0000y').ok, false);

let state = createTournament({ name: 'Test', durationMode: 'wins', targetWins: 2, now: 1000 });
for (const name of ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo']) state = addPlayer(state, name);
assert.deepEqual(Object.keys(state.players[0]).sort(), ['draws', 'id', 'losses', 'nickname', 'wins']);
assert.throws(() => addPlayer(state, ' alpha '), /bereits/);
const beforeRemove = structuredClone(state);
const removed = removePlayer(state, 'p5');
assert.deepEqual(beforeRemove.players.length - 1, removed.players.length);
assert.deepEqual(beforeRemove.players[4], { id: 'p5', nickname: 'Echo', wins: 0, losses: 0, draws: 0 });

let randomState = namePairingsRandom(state, rng(2));
assert.equal(randomState.round.number, 1);
const pairedPlayers = randomState.round.pairings.flatMap(({ a, b }) => [a, b].filter(Boolean));
assert.equal(new Set(pairedPlayers).size, state.players.length);
assert.equal(randomState.round.pairings.some((pairing) => pairing.b === null), true);
assert.equal(randomState.round.pairings.every(({ a, b }) => a !== b), true);
const randomAgain = namePairingsRandom(randomState, rng(3));
assert.equal(randomAgain.round.number, 2);

let fourPlayerLobby = createTournament({ name: 'Lobby 4' });
for (const name of ['Aaa', 'Bbb', 'Ccc', 'Ddd']) fourPlayerLobby = addPlayer(fourPlayerLobby, name);
const fourRoundPairs = [];
for (let round = 0; round < 3; round += 1) {
  const next = nextLobbyRound(fourPlayerLobby, rng(round + 20));
  const pairs = next.pairings.filter(({ b }) => b !== null).map(({ a, b }) => [a, b].sort().join('|'));
  assert.equal(new Set(pairs).size, pairs.length);
  assert.equal(pairs.some((pair) => fourRoundPairs.includes(pair)), false);
  fourRoundPairs.push(...pairs);
  fourPlayerLobby = { ...next.state, games: [...next.state.games, ...next.pairings] };
}
assert.equal(fourRoundPairs.length, 6);

let fivePlayerLobby = createTournament({ name: 'Lobby 5' });
for (const name of ['Eaa', 'Fbb', 'Gcc', 'Hdd', 'Iee']) fivePlayerLobby = addPlayer(fivePlayerLobby, name);
const fiveByes = [];
const fivePairs = [];
for (let round = 0; round < 5; round += 1) {
  const next = nextLobbyRound(fivePlayerLobby, rng(round + 40));
  fiveByes.push(next.pairings.find(({ b }) => b === null).a);
  const pairs = next.pairings.filter(({ b }) => b !== null).map(({ a, b }) => [a, b].sort().join('|'));
  assert.equal(pairs.some((pair) => fivePairs.includes(pair)), false);
  fivePairs.push(...pairs);
  fivePlayerLobby = { ...next.state, games: [...next.state.games, ...next.pairings] };
}
assert.equal(new Set(fiveByes).size, 5);

const repeatBase = createTournament({ name: 'Lobby repeat' });
const repeatState = {
  ...repeatBase,
  players: [
    { id: 'p1', nickname: 'Top A', wins: 2, losses: 0, draws: 0 },
    { id: 'p2', nickname: 'Top B', wins: 2, losses: 0, draws: 0 },
  ],
  ranking: ['p1', 'p2'],
  round: { number: 1, pairings: [{ id: 'g1', a: 'p1', b: 'p2', result: 'a' }] },
  games: [{ id: 'game1', pairingId: 'g1', a: 'p1', b: 'p2', result: 'a' }],
};
const allowedRepeat = nextLobbyRound(repeatState, () => 0);
assert.equal([allowedRepeat.pairings[0].a, allowedRepeat.pairings[0].b].sort().join('|'), 'p1|p2');

const tiedBelow = {
  ...repeatState,
  players: [...repeatState.players,
    { id: 'p3', nickname: 'Below A', wins: 1, losses: 0, draws: 2 },
    { id: 'p4', nickname: 'Below B', wins: 1, losses: 0, draws: 2 }],
  ranking: ['p1', 'p2', 'p3', 'p4'],
  round: { number: 1, pairings: [{ id: 'g1', a: 'p3', b: 'p4', result: 'a' }] },
  games: [{ id: 'game1', pairingId: 'g1', a: 'p3', b: 'p4', result: 'a' }],
};
const deniedRepeat = nextLobbyRound(tiedBelow, () => 0);
assert.equal(deniedRepeat.pairings.some(({ a, b }) => [a, b].sort().join('|') === 'p3|p4'), false);
assert.equal(randomAgain.round.pairings.every(({ result }) => result === null), true);
assert.notDeepEqual(randomState.round.pairings.map(({ a, b }) => [a, b]), randomAgain.round.pairings.map(({ a, b }) => [a, b]));

const roundSummaryState = {
  ...randomState,
  round: {
    ...randomState.round,
    pairings: [
      { id: 'g1', a: 'p1', b: 'p2', result: 'a' },
      { id: 'g2', a: 'p3', b: 'p4', result: null },
      { id: 'g3', a: 'p5', b: null, result: null },
    ],
  },
};
assert.deepEqual(roundSummary(roundSummaryState), { total: 3, done: 1, open: 1, byes: 1 });
assert.deepEqual(roundSummary({ ...roundSummaryState, round: { pairings: [] } }), { total: 0, done: 0, open: 0, byes: 0 });

const incompleteAdvance = advanceRoundIfComplete(randomState, rng(8));
assert.equal(incompleteAdvance.advanced, false);
assert.deepEqual(incompleteAdvance.state, randomState);
const completedRound = { ...randomState, round: { ...randomState.round, pairings: randomState.round.pairings.map((pairing) => ({ ...pairing, result: pairing.b === null ? null : 'draw' })) } };
const advanced = advanceRoundIfComplete(completedRound, rng(9));
assert.equal(advanced.advanced, true);
assert.equal(advanced.state.round.number, completedRound.round.number + 1);
assert.equal(advanced.state.round.pairings.every(({ result }) => result === null), true);
assert.equal(advanced.state.games.length, completedRound.games.length);
const manualAdvance = advanceRoundIfComplete({ ...completedRound, pairingMode: 'manual' }, rng(10));
assert.equal(manualAdvance.advanced, false);
assert.deepEqual(manualAdvance.state, { ...completedRound, pairingMode: 'manual' });
const finishedAdvance = advanceRoundIfComplete({ ...completedRound, status: 'finished' }, rng(11));
assert.equal(finishedAdvance.advanced, false);
assert.deepEqual(finishedAdvance.state, { ...completedRound, status: 'finished' });

assert.throws(() => setPairingsManual(randomAgain, [['p1', 'p1']]), /selbst/);
assert.throws(() => setPairingsManual(randomAgain, [['p1', 'nope']]), /unbekannten/);
assert.throws(() => setPairingsManual(randomAgain, [['p1', 'p2'], ['p1', 'p3']]), /mehrfach/);
const manual = setPairingsManual(randomAgain, [['p1', 'p2'], ['p3', 'p4']]);
assert.equal(manual.round.pairings.length, 2);

let rankState = createTournament({ durationMode: 'wins', targetWins: 2, now: 10 });
for (const name of ['One', 'Two', 'Three', 'Four']) rankState = addPlayer(rankState, name);
rankState = setPairingsManual(rankState, [['p1', 'p4'], ['p2', 'p3']]);
const rankBefore = structuredClone(rankState);
const result = recordResult(rankState, 'g2', 'a', rng(4), { now: 20, moves: 7 });
assert.equal(result.state.players.find((p) => p.id === 'p2').wins, 1);
assert.equal(result.state.players.find((p) => p.id === 'p3').losses, 1);
assert.deepEqual(result.state.ranking, ['p2', 'p1', 'p3', 'p4']);
assert.equal(result.state.lastMovement.p2.delta, 1);
assert.equal(result.state.lastMovement.p1.delta, -1);
assert.equal(result.state.games[0].moves, 7);
assert.equal(result.state.games[0].quote, result.quote);
assert.equal(result.state.round.pairings.find((p) => p.id === 'g2').result, 'a');
assert.deepEqual(rankState, rankBefore);
assert.throws(() => recordResult(result.state, 'g2', 'a', rng(4)), /bereits/);
const corrected = correctResult(result.state, 'g2', 'b', rng(12));
assert.equal(corrected.state.round.pairings.find((p) => p.id === 'g2').result, 'b');
assert.equal(corrected.state.players.find((p) => p.id === 'p2').wins, 0);
assert.equal(corrected.state.players.find((p) => p.id === 'p2').losses, 1);
assert.equal(corrected.state.players.find((p) => p.id === 'p3').wins, 1);
assert.equal(corrected.state.players.find((p) => p.id === 'p3').losses, 0);
assert.equal(corrected.state.games.find((game) => game.pairingId === 'g2').result, 'b');
assert.deepEqual(result.state.players.find((p) => p.id === 'p2'), { id: 'p2', nickname: 'Two', wins: 1, losses: 0, draws: 0 });
assert.throws(() => correctResult(result.state, 'g1', 'a', rng(13)), /kein/);
const draw = recordResult(corrected.state, 'g1', 'draw', rng(5), { now: 21 });
assert.deepEqual(draw.state.ranking, corrected.state.ranking);
assert.equal(draw.state.players.find((p) => p.id === 'p1').draws, 1);
assert.equal(draw.state.players.find((p) => p.id === 'p4').draws, 1);

let topState = createTournament({ durationMode: 'wins', targetWins: 1, now: 0 });
for (const name of ['Top', 'Bottom']) topState = addPlayer(topState, name);
topState = setPairingsManual(topState, [['p1', 'p2']]);
const finished = recordResult(topState, 'g1', 'a', rng(6), { now: 30 });
assert.equal(finished.state.ranking[0], 'p1');
assert.equal(finished.state.lastMovement.p1.delta, 0);
assert.equal(finished.finished, true);
assert.equal(finished.state.status, 'finished');
assert.equal(finished.state.winnerId, 'p1');
assert.equal(statusInfo(finished.state, 30).reason, 'wins-target');
assert.equal(isFinished(finished.state, 30), true);

let timeState = createTournament({ durationMode: 'time', minutes: 10, now: 1000 });
for (const name of ['Timer A', 'Timer B']) timeState = addPlayer(timeState, name);
timeState = setPairingsManual(timeState, [['p1', 'p2']]);
const progress = tournamentProgress(timeState, 301000);
assert.equal(progress.percent, 50);
assert.equal(progress.remainingMs, 300000);
const timeFinished = recordResult(timeState, 'g1', 'draw', rng(7), { now: 601000 });
assert.equal(timeFinished.state.status, 'finished');
assert.equal(timeFinished.state.winnerId, null);
assert.equal(isFinished(timeFinished.state, 601000), true);
assert.equal(statusInfo(timeFinished.state, 601000).reason, 'time');

const quoteLosers = new Set(Array.from({ length: 1000 }, (_, i) => quoteForLoser(rng(i * 7919 + 10))));
const quoteDraws = new Set(Array.from({ length: 1000 }, (_, i) => quoteForDraw(rng(i * 7919 + 40))));
assert.ok(quoteLosers.size >= 12);
assert.ok(quoteDraws.size >= 4);
const names = generateNicknames(24, rng(99));
assert.equal(names.length, 24);
assert.equal(new Set(names).size, 24);
assert.throws(() => generateNicknames(0), /Anzahl/);

const storage = { data: {}, setItem(key, value) { this.data[key] = value; }, getItem(key) { return this.data[key] ?? null; } };
assert.equal(saveTournament(storage, finished.state), true);
assert.deepEqual(loadTournament(storage), finished.state);
storage.data[STORAGE_KEY] = '{bad';
assert.equal(loadTournament(storage), null);
storage.data[STORAGE_KEY] = JSON.stringify({ version: 99 });
assert.equal(loadTournament(storage), null);

const progressLadder = ladder(finished.state);
assert.equal(progressLadder[0].rank, 1);
assert.equal(progressLadder[0].movement.delta, 0);
console.log('vertretungsstunden tournament verification passed');
