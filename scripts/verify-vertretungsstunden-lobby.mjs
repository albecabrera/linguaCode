import assert from 'node:assert/strict';
import {
  buildJoinLink,
  validateLobbyNickname,
  roundEndsAt,
  remainingRoundMs,
  stateDiffers,
} from '../pages/vertretungsstunden/lobby.mjs';

assert.equal(buildJoinLink('AB12', 'https://example.test/vertretungsstunden/'), 'https://example.test/vertretungsstunden/?room=AB12');
assert.equal(buildJoinLink('A B', 'https://example.test/vertretungsstunden/?x=1'), 'https://example.test/vertretungsstunden/?room=A%20B');
assert.equal(validateLobbyNickname(' Ada ').value, 'Ada');
assert.equal(validateLobbyNickname('A').ok, false);
assert.equal(validateLobbyNickname('a'.repeat(17)).ok, false);
assert.equal(validateLobbyNickname('A\u0000B').ok, false);
assert.equal(roundEndsAt(1000, 10), 601000);
assert.equal(roundEndsAt(1000, 0), 1000);
assert.equal(remainingRoundMs({ endsAt: 601000 }, 301000), 300000);
assert.equal(remainingRoundMs({ endsAt: 601000 }, 700000), 0);
const before = { players: [{ id: 'p1' }], round: { number: 1 } };
assert.equal(stateDiffers(before, structuredClone(before)), false);
assert.equal(stateDiffers(before, { ...before, round: { number: 2 } }), true);
assert.equal(stateDiffers(null, before), true);
console.log('vertretungsstunden lobby helpers verification passed');
