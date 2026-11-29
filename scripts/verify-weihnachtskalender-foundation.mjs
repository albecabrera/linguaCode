import assert from 'node:assert/strict';
import {
  CURRENT_VERSION,
  EPISODE_SCHEDULE,
  createEpisodeRegistry,
  createProgressStore,
  isEpisodeUnlocked,
  berlinDateKey,
  PROGRESS_KEY,
} from '../pages/weihnachtskalender/app.mjs';

class MemoryStorage {
  #values = new Map();
  getItem(key) { return this.#values.has(key) ? this.#values.get(key) : null; }
  setItem(key, value) { this.#values.set(key, String(value)); }
  removeItem(key) { this.#values.delete(key); }
  raw(key) { return this.#values.get(key); }
}

assert.equal(EPISODE_SCHEDULE.length, 16);
assert.deepEqual(EPISODE_SCHEDULE.map(({id, unlockDate}) => `${id}:${unlockDate}`), [
  '001:2026-12-01', '002:2026-12-02', '003:2026-12-03', '004:2026-12-04',
  '005:2026-12-07', '006:2026-12-08', '007:2026-12-09', '008:2026-12-10',
  '009:2026-12-11', '010:2026-12-14', '011:2026-12-15', '012:2026-12-16',
  '013:2026-12-17', '014:2026-12-18', '015:2026-12-21', '016:2026-12-22',
]);
assert.equal(PROGRESS_KEY, 'weihnachtskalender:stern-progress');
assert.equal(berlinDateKey(new Date('2026-12-01T00:30:00Z')), '2026-12-01');
assert.equal(berlinDateKey(new Date('2026-11-30T23:30:00Z')), '2026-12-01');
assert.equal(isEpisodeUnlocked(EPISODE_SCHEDULE[0], new Date('2026-11-30T22:59:59Z')), false);
assert.equal(isEpisodeUnlocked(EPISODE_SCHEDULE[0], new Date('2026-12-01T00:00:00Z')), true);
assert.equal(isEpisodeUnlocked(EPISODE_SCHEDULE[0], new Date('2026-12-02T00:00:00Z')), true);
assert.equal(isEpisodeUnlocked(EPISODE_SCHEDULE[0], new Date('2026-11-30T23:59:59Z'), true), true);

const registry = createEpisodeRegistry();
assert.deepEqual(registry.list(), []);
registry.register({id: '001', title: 'Die erste Nacht', render: () => 'episode'});
assert.equal(registry.get('001').title, 'Die erste Nacht');
assert.throws(() => registry.register({id: '001', title: 'Duplikat', render: () => 'episode'}), /already registered/);
assert.throws(() => registry.register({id: 'bad', title: 'Ungültig'}), /render/);

const storage = new MemoryStorage();
const store = createProgressStore(storage);
assert.deepEqual(store.load(), {status: 'success', state: {completed: [], decisions: {}}});
assert.deepEqual(store.save({completed: ['001'], decisions: {rule: 'A'}}), {status: 'success'});
assert.deepEqual(store.load(), {status: 'success', state: {completed: ['001'], decisions: {rule: 'A'}}});
assert.equal(storage.raw(PROGRESS_KEY).includes(`"version":${CURRENT_VERSION}`), true);
storage.setItem('weihnachtskalender:progress', JSON.stringify({version: CURRENT_VERSION, state: {completed: ['legacy'], decisions: {}}}));
storage.setItem(PROGRESS_KEY, JSON.stringify({version: CURRENT_VERSION + 1, state: {completed: ['future']}}));
assert.deepEqual(store.load(), {status: 'unavailable', reason: 'future-version'});
assert.deepEqual(store.save({completed: ['overwrite-attempt']}), {status: 'unavailable', reason: 'future-version'});
assert.match(storage.raw(PROGRESS_KEY), /future/);
assert.match(storage.raw('weihnachtskalender:progress'), /legacy/);

console.log('weihnachtskalender foundation checks passed');
