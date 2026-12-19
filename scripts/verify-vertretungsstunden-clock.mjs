import assert from 'node:assert/strict';
import {
  formatClock,
  remainingSeconds,
  progressPercent,
} from '../pages/vertretungsstunden/clock.mjs';

assert.equal(formatClock(0), '00:00');
assert.equal(formatClock(65), '01:05');
assert.equal(formatClock(3599), '59:59');
assert.equal(formatClock(-4), '00:00');
assert.equal(remainingSeconds(5, 0), 300);
assert.equal(remainingSeconds(5, 12.5), 288);
assert.equal(remainingSeconds(5, 400), 0);
assert.equal(remainingSeconds(null, 400), null);
assert.equal(progressPercent(5, 0), 100);
assert.equal(progressPercent(5, 150), 50);
assert.equal(progressPercent(5, 400), 0);
assert.equal(progressPercent(null, 20), 0);

console.log('Vertretungsstunden clock helpers passed.');
