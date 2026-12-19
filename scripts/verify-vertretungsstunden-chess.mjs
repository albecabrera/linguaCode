import assert from 'node:assert/strict';
import { initialState, fromFen, toFen, squareIndex, legalMoves, applyMove, isCheck, moveToSan, getStatus } from '../pages/vertretungsstunden/chess.mjs';
import { chooseMove } from '../pages/vertretungsstunden/ai.mjs';

const move = (s, from, to, promotion) => {
  const m = legalMoves(s).find(x => x.from === squareIndex(from) && x.to === squareIndex(to) && (promotion ? x.promotion === promotion : !x.promotion));
  assert.ok(m, `missing move ${from}${to}${promotion ?? ''}`); return m;
};
const play = (s, from, to, promotion) => applyMove(s, move(s, from, to, promotion));
const count = (s, from, to) => legalMoves(s).filter(m => m.from === squareIndex(from) && m.to === squareIndex(to));

assert.equal(legalMoves(initialState()).length, 20);
let s = initialState(); for (const x of [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']]) s = play(s, ...x);
assert.deepEqual(getStatus(s), { over:true, result:'b', reason:'checkmate', check:true });
let mate = fromFen('6k1/8/5QK1/8/8/8/8/8 w - - 0 1');
assert.ok(legalMoves(mate).some(m => getStatus(applyMove(mate, m)).reason === 'checkmate'));
assert.equal(count(fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'),'e1','g1').length,1);
assert.equal(count(fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'),'e1','c1').length,1);
assert.equal(count(fromFen('r3k2r/8/8/8/8/5r2/8/R3K2R w KQkq - 0 1'),'e1','g1').length,0);
s = fromFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1'); assert.equal(count(s,'e5','d6').length,1); s=play(s,'e5','d6'); assert.equal(s.board[squareIndex('d5')],null);
s = fromFen('4k3/8/8/3pP3/8/8/4r3/4K3 w - d6 0 1'); assert.equal(count(s,'e5','d6').length,0);
s = fromFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1'); assert.equal(count(s,'a7','a8').length,4);
assert.equal(getStatus(fromFen('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1')).reason, 'checkmate');
assert.equal(getStatus(fromFen('7k/5Q2/5K2/8/8/8/8/8 b - - 0 1')).reason, 'stalemate');
assert.equal(getStatus(fromFen('7k/8/8/8/8/8/8/K7 w - - 0 1')).reason, 'insufficient-material');
assert.equal(getStatus(fromFen('7k/8/8/8/8/8/6R/K7 w - - 100 1')).reason, 'fifty-move');
s = initialState(); for (const x of [['g1','f3'],['g8','f6'],['f3','g1'],['f6','g8'],['g1','f3'],['g8','f6'],['f3','g1'],['f6','g8'],['g1','f3'],['g8','f6'],['f3','g1'],['f6','g8']]) s=play(s,...x); assert.equal(getStatus(s).reason,'threefold');
const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'; assert.equal(toFen(fromFen(fen)), fen);
s=initialState(); assert.equal(moveToSan(s,move(s,'e2','e4')),'e4'); s=play(s,'e2','e4'); assert.equal(moveToSan(s,move(s,'g8','f6')),'Nf6'); s=play(s,'g8','f6'); s=play(s,'g1','f3'); s=play(s,'e7','e5'); assert.equal(moveToSan(s,move(s,'f3','e5')),'Nxe5');
s=fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'); assert.equal(moveToSan(s,move(s,'e1','g1')),'O-O');
s=fromFen('7k/5KP1/8/8/8/8/8/8 w - - 0 1'); assert.equal(moveToSan(s,move(s,'g7','g8','q')),'g8=Q#');
s=initialState(); const before=JSON.stringify(s); applyMove(s,move(s,'e2','e4')); assert.equal(JSON.stringify(s),before);
for (const level of ['easy','medium','hard']) for (const f of [fen,'r3k2r/8/8/8/3q4/8/4K3/8 w - - 0 1','4k3/8/8/8/8/8/4Q3/4K3 b - - 0 1']) { const m=chooseMove(fromFen(f),{level,random:()=>0.42}); assert.ok(m && legalMoves(fromFen(f)).some(x=>JSON.stringify(x)===JSON.stringify(m))); }
const win = fromFen('7k/6Q1/6K1/8/8/8/8/8 w - - 0 1'); assert.ok(getStatus(applyMove(win,chooseMove(win,{level:'hard',random:()=>0.5}))).reason==='checkmate');
let worst=0; for (const f of [fen,'rnbqkbnr/pppp1ppp/8/4p3/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 1 2']) { const t=Date.now(); chooseMove(fromFen(f),{level:'hard'}); worst=Math.max(worst,Date.now()-t); } assert.ok(worst<3000, `worst AI ${worst}ms`);
console.log(`vertretungsstunden chess verification passed (worst AI: ${worst} ms)`);
