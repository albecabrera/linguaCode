import assert from 'node:assert/strict';
import {EPISODE_SCHEDULE} from '../pages/weihnachtskalender/app.mjs';
import {createVillageState} from '../pages/weihnachtskalender/village-state.mjs';
import {createAudioController} from '../pages/weihnachtskalender/village-audio.mjs';
import {countRegularStars, mountVillage} from '../pages/weihnachtskalender/village-app.mjs';

class MemoryStorage {
  #values = new Map();
  getItem(key) { return this.#values.get(key) ?? null; }
  setItem(key, value) { this.#values.set(key, String(value)); }
  removeItem(key) { this.#values.delete(key); }
}

const storage = new MemoryStorage();
const beforeMidnight = new Date('2026-12-01T00:59:00Z');
const afterMidnight = new Date('2026-12-01T23:01:00Z');
const state = createVillageState({storage, now: beforeMidnight});
assert.equal(state.cards.find((card) => card.id === '001').state, 'current');
assert.equal(state.cards.find((card) => card.id === '002').state, 'locked');
assert.equal(state.progress.stars.length, 0);
state.complete('001', 'clue-1', {answer: 'ja'}, {stars: 3, score: 42});
assert.deepEqual(state.progress.stars, ['001:1', '001:2', '001:3']);
assert.equal(state.progress.scores['001'], 42);
assert.equal(state.cards.find((card) => card.id === '001').state, 'completed');
assert.equal(createVillageState({storage, now: afterMidnight}).progress.scores['001'], 42);
const replay = createVillageState({storage, now: afterMidnight});
replay.complete('001', 'clue-1', undefined, {stars: 1, score: 12});
assert.deepEqual(replay.progress.stars, ['001:1', '001:2', '001:3']);
assert.equal(replay.progress.scores['001'], 42);
const reset = replay.reset('001');
assert.equal(reset.status, 'success');
assert.equal(createVillageState({storage}).progress.completed.includes('001'), false);
assert.equal(EPISODE_SCHEDULE.length, 16);

const legacyStorage = new MemoryStorage();
legacyStorage.setItem('weihnachtskalender:progress', JSON.stringify({version: 2, state: {completed: ['001'], decisions: {}, stars: ['stern-001']}}));
const migrated = createVillageState({storage: legacyStorage, now: beforeMidnight});
assert.deepEqual(migrated.progress.completed, ['001']);
assert.equal(legacyStorage.getItem('weihnachtskalender:stern-progress'), null);
migrated.complete('001', 'legacy-clue', undefined, {stars: 1});
assert.match(legacyStorage.getItem('weihnachtskalender:progress'), /stern-001/);
assert.match(legacyStorage.getItem('weihnachtskalender:stern-progress'), /legacy-clue/);
const futureLegacy = new MemoryStorage();
futureLegacy.setItem('weihnachtskalender:progress', JSON.stringify({version: 999, state: {completed: ['016'], decisions: {}}}));
assert.deepEqual(createVillageState({storage: futureLegacy}).progress.completed, []);
assert.equal(futureLegacy.getItem('weihnachtskalender:stern-progress'), null);
assert.equal(countRegularStars(['stern-001', '001:1', '001:2']), 2);
assert.equal(countRegularStars(['stern-001', '001:1', '001:2', '001:3']), 3);

const settings = {audioEnabled: false, effectsEnabled: true, musicEnabled: false, volume: 0.4};
const audio = createAudioController({});
assert.equal(audio.sound('solved'), false); // explicit consent is required
const optedIn = createAudioController(settings);
assert.equal(optedIn.sound('solved'), false);
settings.audioEnabled = true;
assert.equal(optedIn.sound('solved'), false); // no AudioContext in Node, but never throws
settings.effectsEnabled = false;
assert.equal(optedIn.sound('solved'), false);
optedIn.dispose();

// Browser-shaped DOM interaction coverage: clicks/keyboard use the public mounted host API.
class FakeElement {
  constructor(documentLike, tag = 'div') { this.ownerDocument = documentLike; this.tagName = tag.toUpperCase(); this.children = []; this.listeners = new Map(); this.dataset = {}; this.attributes = {}; this.className = ''; this.classList = {add: (...v) => v.forEach((x) => this.className += this.className ? ` ${x}` : x), remove: (...v) => { this.className = this.className.split(' ').filter((x) => !v.includes(x)).join(' '); }, toggle: (x, force) => { const on = force ?? !this.className.split(' ').includes(x); on ? this.classList.add(x) : this.classList.remove(x); return on; }, contains: (x) => this.className.split(' ').includes(x)}; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  addEventListener(type, fn) { (this.listeners.get(type) ?? this.listeners.set(type, []).get(type)).push(fn); }
  removeEventListener(type, fn) { this.listeners.set(type, (this.listeners.get(type) || []).filter((item) => item !== fn)); }
  dispatch(type, event = {}) { for (const fn of this.listeners.get(type) || []) fn({...event, currentTarget: this, target: this}); }
  setAttribute(name, value) { this.attributes[name] = String(value); if (name === 'id') this.id = String(value); }
  toggleAttribute(name, force) { const enabled = force ?? !(name in this.attributes); if (enabled) this.attributes[name] = ''; else delete this.attributes[name]; return enabled; }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  querySelectorAll(selector) { const found = []; const matches = (item) => selector === '.snow' ? item.className.split(' ').includes('snow') : selector.startsWith('#') ? item.id === selector.slice(1) : selector.startsWith('.') ? item.className.split(' ').includes(selector.slice(1)) : selector.startsWith('[data-') ? (() => { const key = selector.slice(6, -1); const camel = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()); return key in item.dataset || camel in item.dataset; })() : false; const walk = (item) => { for (const child of item.children) { if (matches(child)) found.push(child); walk(child); } }; walk(this); return found; }
  focus() {}
  showModal() { this.open = true; }
  close() { this.open = false; }
}
class FakeDocument extends FakeElement {
  constructor() { super(null, 'document'); this.ownerDocument = this; this.documentElement = new FakeElement(this, 'html'); this.body = new FakeElement(this, 'body'); this.append(this.body); }
  createElement(tag) { return new FakeElement(this, tag); }
  querySelector(selector) { return this.documentElement.querySelector(selector) || this.body.querySelector(selector); }
  querySelectorAll(selector) { return [...this.documentElement.querySelectorAll(selector), ...this.body.querySelectorAll(selector)]; }
}
const fakeDocument = new FakeDocument();
const bonusButton = fakeDocument.createElement('button'); bonusButton.dataset.bonus = 'snowman';
const shell = fakeDocument.createElement('main'); shell.dataset.villageRoot = '';
const map = fakeDocument.createElement('div'); map.id = 'village-map'; map.dataset.villageMap = ''; shell.append(map, bonusButton);
for (const [selector, tag] of [['[data-houses]', 'div'], ['[data-status]', 'p'], ['[data-progress]', 'strong'], ['[data-intro]', 'section'], ['[data-logo]', 'a'], ['[data-teacher-panel]', 'section'], ['[data-episode-modal]', 'dialog'], ['[data-episode-content]', 'div'], ['[data-episode-title]', 'h2'], ['[data-close-episode]', 'button'], ['[data-help]', 'button'], ['[data-reset-all]', 'button'], ['[data-fullscreen]', 'button'], ['[data-restart]', 'button'], ['[data-sim-date]', 'input'], ['[data-motion]', 'input'], ['[data-snow]', 'input'], ['[data-effects]', 'input'], ['[data-music]', 'input'], ['[data-untimed]', 'input'], ['[data-no-intro]', 'input'], ['[data-volume]', 'input']]) { const item = fakeDocument.createElement(tag); item.dataset[selector.slice(6, -1)] = ''; if (selector === '[data-sim-date]') item.value = '2026-12-01'; if (selector === '[data-snow]') item.checked = true; shell.append(item); }
const snow = fakeDocument.createElement('div'); snow.className = 'snow'; shell.append(snow); fakeDocument.body.append(shell);
globalThis.document = fakeDocument; globalThis.location = {href: 'http://localhost/weihnachtskalender/'}; globalThis.localStorage = new MemoryStorage(); globalThis.sessionStorage = new MemoryStorage();
globalThis.localStorage.setItem('weihnachtskalender:stern-progress', JSON.stringify({version: 2, state: {completed: [], decisions: {}, settings: {reducedMotion: true}, stars: []}}));
const domHost = mountVillage({settings: {}});
assert.equal(fakeDocument.querySelector('[data-motion]').checked, true);
assert.equal(fakeDocument.querySelectorAll('[data-house-id]').length, 16);
const lockedHouse = fakeDocument.querySelectorAll('[data-house-id]').find((item) => item.dataset.state === 'locked');
lockedHouse.dispatch('click');
assert.match(fakeDocument.querySelector('[data-status]').textContent, /verschlossen/);
const firstBonus = fakeDocument.querySelectorAll('[data-bonus]')[0];
if (firstBonus) { firstBonus.dispatch('click'); firstBonus.dispatch('click'); assert.equal(domHost.state.progress.bonusStars, 1); }
const logo = fakeDocument.querySelector('[data-logo]'); for (let i = 0; i < 5; i += 1) logo.dispatch('click'); assert.equal(domHost.state.cards.every((card) => card.state !== 'locked'), true);
domHost.dispose(); delete globalThis.document; delete globalThis.location; delete globalThis.localStorage; delete globalThis.sessionStorage;
console.log('village host checks passed');
