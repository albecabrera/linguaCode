import assert from 'node:assert/strict';
import {
  DEFAULT_DURATION_MINUTES,
  DURATION_OPTIONS,
  MAX_MISSIONS,
  MAX_SCORE,
  createInitialState,
  startGame,
  getRemainingTime,
  completeMission,
  useHint,
  expireTimer,
  enterPracticeMode,
  validateFinalCode,
  loadState,
  saveState,
} from '../pages/mission-fitness/state.mjs';

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

const memoryStorage = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
};

const completeAll = (state) => {
  let current = state;
  for (let mission = 0; mission < MAX_MISSIONS; mission += 1) {
    current = completeMission(current, mission, {
      success: true,
      codeDigit: String(mission + 1),
      points: 100,
    }).state;
  }
  return current;
};

test('exposes the required default settings', () => {
  assert.equal(DEFAULT_DURATION_MINUTES, 40);
  assert.deepEqual(DURATION_OPTIONS, [30, 35, 40]);
  assert.equal(MAX_SCORE, 600);
});

test('starts only once and stores a timestamp through an independent adapter', () => {
  const storage = memoryStorage();
  const state = startGame({ now: 1_000, durationMinutes: 35, storage });
  assert.equal(state.startedAt, 1_000);
  assert.equal(state.durationMinutes, 35);
  assert.equal(state.score, 0);
  assert.deepEqual(loadState({ storage }), state);
  assert.equal(startGame({ now: 2_000, durationMinutes: 40, storage }).startedAt, 1_000);
});

test('accepts only teacher duration options and defaults to 40 minutes', () => {
  assert.equal(startGame({ now: 1 }).durationMinutes, 40);
  assert.throws(() => startGame({ durationMinutes: 31 }), /30, 35 oder 40/);
});

test('calculates remaining time from the saved start timestamp', () => {
  assert.equal(getRemainingTime(1_000, 1_801_000, 30), 0);
  assert.equal(getRemainingTime(1_000, 30_000, 30), 1_771);
  assert.equal(getRemainingTime(null, 30_000, 30), 1_800);
});

test('gates mission completion to the next mission and awards once', () => {
  const state = createInitialState({ startedAt: 0 });
  const blocked = completeMission(state, 1, { success: true, codeDigit: '2', points: 100 });
  assert.equal(blocked.accepted, false);
  assert.equal(blocked.reason, 'mission-locked');
  const first = completeMission(state, 0, { success: true, codeDigit: '1', points: 100 });
  assert.equal(first.accepted, true);
  assert.equal(first.state.score, 100);
  const duplicate = completeMission(first.state, 0, { success: true, codeDigit: '9', points: 100 });
  assert.equal(duplicate.accepted, false);
  assert.equal(duplicate.reason, 'already-completed');
  assert.equal(duplicate.state.score, 100);
  assert.equal(duplicate.state.codeDigits[0], '1');
});

test('rejects unsuccessful or out-of-range rewards without changing state', () => {
  const state = createInitialState({ startedAt: 0 });
  assert.equal(completeMission(state, 0, { success: false, codeDigit: '1' }).accepted, false);
  const result = completeMission(state, 0, { success: true, codeDigit: '1', points: 999 });
  assert.equal(result.accepted, false);
  assert.equal(result.reason, 'invalid-points');
  assert.deepEqual(result.state, state);
});

test('deducts five points per hint at completion, including pre-completion hints, once', () => {
  const state = createInitialState({ startedAt: 0 });
  const first = useHint(state, 0);
  const second = useHint(first.state, 0);
  const third = useHint(second.state, 0);
  assert.equal(first.accepted, true);
  assert.equal(second.accepted, true);
  assert.equal(third.accepted, false);
  assert.equal(third.reason, 'hint-limit');
  assert.equal(second.state.score, 0);
  const completed = completeMission(second.state, 0, { success: true, codeDigit: '1', points: 100 });
  assert.equal(completed.state.score, 90);
  const duplicateHint = useHint(completed.state, 0);
  assert.equal(duplicateHint.accepted, false);
  assert.equal(duplicateHint.reason, 'already-completed');
  assert.equal(duplicateHint.state.score, 90);
});

test('expires into practice mode without changing regular score', () => {
  const state = completeMission(createInitialState({ startedAt: 0 }), 0, {
    success: true, codeDigit: '1', points: 100,
  }).state;
  const expired = expireTimer(state, 40 * 60 * 1000);
  assert.equal(expired.expired, true);
  assert.equal(expired.practiceMode, true);
  assert.equal(expired.score, 100);
  assert.equal(enterPracticeMode(expired).practiceMode, true);
  const practiced = completeMission(expired, 1, { success: true, codeDigit: '2', points: 100 });
  assert.equal(practiced.accepted, true);
  assert.equal(practiced.reason, 'practice-completed');
  assert.deepEqual(practiced.state.practiceCompletedMissions, [1]);
  assert.equal(practiced.state.score, 100);
  assert.deepEqual(practiced.state.codeDigits, { 0: '1' });
});

test('validates the final code only after all six missions are completed', () => {
  const state = completeAll(createInitialState({ startedAt: 0 }));
  assert.equal(validateFinalCode(state, '123456').valid, true);
  assert.equal(validateFinalCode(state, '123457').valid, false);
  assert.equal(validateFinalCode({ ...state, completedMissions: [0] }, '123456').reason, 'missions-incomplete');
});

test('handles unavailable localStorage gracefully', () => {
  assert.equal(loadState(), null);
  assert.equal(saveState(createInitialState({ startedAt: 0 })), false);
});

let passed = 0;
for (const [name, fn] of tests) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}
console.log(`\n${passed} tests passed`);
