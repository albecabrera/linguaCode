import assert from 'node:assert/strict';
import { episodes } from '../pages/weihnachtskalender/episodes/early.mjs';

assert.deepEqual(episodes.map(({ id }) => id), ['001', '002', '003', '004', '005', '006', '007', '008']);
assert.deepEqual(episodes.map(({ title }) => title), [
  'Was ist im Paket?', 'Finde das Rentier', 'Das kurze Rätsel', 'Erkennst du das Lied?',
  'Wähle die Pointe', 'Emoji-Rätsel', 'Wer hat den Keks genommen?', 'Bewegungs-Duell',
]);

class Node {
  constructor(tag = 'div') { this.tagName = tag.toUpperCase(); this.children = []; this.listeners = {}; this.className = ''; this.textContent = ''; this.dataset = {}; this.value = ''; this.disabled = false; this.style = {}; this.classList = { add: (...names) => { this.className += ` ${names.join(' ')}`; } }; }
  append(...nodes) { this.children.push(...nodes); return this; }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] ?? []).filter((item) => item !== fn); }
  dispatch(type, detail = {}) { for (const fn of [...(this.listeners[type] ?? [])]) fn({currentTarget: this, target: this, preventDefault() {}, ...detail}); }
  setAttribute(name, value) { this[name] = String(value); }
  walk() { return this.children.flatMap((child) => [child, ...(child.walk?.() ?? [])]); }
  querySelectorAll(selector) { return this.walk().filter((node) => selector === 'button' ? node.tagName === 'BUTTON' : selector === 'input' ? node.tagName === 'INPUT' : selector === '[data-action]' ? node.dataset.action : selector === '[data-choice]' ? node.dataset.choice : selector === '[data-step]' ? node.dataset.step : selector === '[data-cover]' ? node.dataset.cover : selector === '[data-glasses]' ? node.dataset.glasses : selector === '[data-picture-object]' ? node.dataset.pictureObject : selector === '[data-puzzle]' ? node.dataset.puzzle : selector === '[data-option]' ? node.dataset.option : selector === '[data-movement]' ? node.dataset.movement : false); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
}
const document = { createElement: (tag) => new Node(tag) };
const previousDocument = globalThis.document;
const previousAudioContext = globalThis.AudioContext;
const previousSetInterval = globalThis.setInterval;
const previousClearInterval = globalThis.clearInterval;
class FakeAudioContext {
  static instances = [];
  constructor() { this.currentTime = 0; this.destination = {}; this.oscillators = []; this.closed = false; FakeAudioContext.instances.push(this); }
  createGain() { return {gain: {value: 0}, connect() {}}; }
  createOscillator() { const oscillator = {type: '', frequency: {value: 0}, connect() {}, start() {}, stop() {}}; this.oscillators.push(oscillator); return oscillator; }
  close() { this.closed = true; }
}
globalThis.document = document;
globalThis.AudioContext = FakeAudioContext;
const timerCallbacks = [];
globalThis.setInterval = (callback) => { timerCallbacks.push(callback); return callback; };
globalThis.clearInterval = (callback) => { const index = timerCallbacks.indexOf(callback); if (index >= 0) timerCallbacks.splice(index, 1); };
try {
  const renders = episodes.map((episode) => {
    const container = new Node('main'); const completed = [];
    const context = { episodeId: episode.id, progress: { completed: [], clues: [] }, settings: { reducedMotion: true, audioEnabled: false }, complete: (id) => { completed.push(id); context.progress.completed.push(id); } };
    const cleanup = episode.render(container, context);
    return { episode, container, completed, context, cleanup };
  });

  assert.match(renders[0].container.walk().map((node) => node.textContent).join(' '), /Paket|aufdecken/i);
  const covers = renders[0].container.querySelectorAll('[data-cover]');
  assert.equal(covers.length, 3);
  assert.equal(covers.every((cover) => !cover.className.includes('is-open')), true);
  assert.equal(renders[0].container.querySelectorAll('[data-picture-object]').length, 1);
  covers.forEach((cover) => cover.dispatch('click'));
  assert.equal(covers.every((cover) => cover.className.includes('is-open')), true);
  assert.deepEqual(renders[0].completed, ['stern-001']);

  const reindeer = renders[1].container.querySelectorAll('[data-option]');
  assert.equal(reindeer.length, 4);
  assert.equal(renders[1].container.querySelectorAll('[data-glasses]').length, 3);
  reindeer.find((button) => button.dataset.option === 'different').dispatch('click');
  reindeer.find((button) => button.dataset.option === 'different').dispatch('click');
  assert.deepEqual(renders[1].completed, ['stern-002']);

  const riddle = renders[2].container.querySelectorAll('[data-action]').find((button) => button.dataset.action === 'solution');
  assert.ok(riddle);
  riddle.dispatch('click');
  assert.deepEqual(renders[2].completed, ['stern-003']);
  assert.match(renders[2].container.walk().map((node) => node.textContent).join(' '), /Handtuch/);

  const song = renders[3].container;
  renders[3].context.settings.audioEnabled = true;
  const audioButton = song.querySelectorAll('[data-action]').find((button) => button.dataset.action === 'audio');
  assert.ok(audioButton);
  assert.doesNotMatch(audioButton.textContent, /Jingle Bells/i);
  assert.ok(song.querySelectorAll('[data-action]').some((button) => button.dataset.action === 'silent-alternative'));
  audioButton.dispatch('click');
  assert.equal(FakeAudioContext.instances.at(-1).oscillators.length, 11);
  const nowPlaying = song.walk().filter((node) => node.className?.includes('wk-early__note')).at(-1);
  assert.doesNotMatch(nowPlaying.textContent, /Jingle Bells/i);
  song.querySelectorAll('[data-action]').find((button) => button.dataset.action === 'silent-alternative').dispatch('click');
  assert.match(song.walk().map((node) => node.textContent).join(' '), /Alternative ohne Ton/);
  assert.deepEqual(song.querySelectorAll('[data-choice]').map((button) => button.textContent), ['Jingle Bells', 'O Tannenbaum', 'Kling, Glöckchen']);
  song.querySelectorAll('[data-choice]').find((button) => button.dataset.choice === 'winterlied').dispatch('click');
  assert.deepEqual(renders[3].completed, ['stern-004']);

  renders[4].container.querySelectorAll('[data-choice]').find((button) => button.dataset.choice === 'kuehlschrank').dispatch('click');
  assert.deepEqual(renders[4].completed, ['stern-005']);

  const puzzle = (id) => renders[5].container.querySelectorAll('[data-puzzle]').find((button) => button.dataset.puzzle === id);
  puzzle('home-alone').dispatch('click');
  puzzle('snowman').dispatch('click');
  puzzle('winter').dispatch('click');
  assert.deepEqual(renders[5].completed, ['stern-006']);

  renders[6].container.querySelectorAll('[data-choice]').find((button) => button.dataset.choice === 'lina').dispatch('click');
  assert.deepEqual(renders[6].completed, ['stern-007']);
  assert.match(renders[6].container.walk().map((node) => node.textContent).join(' '), /Lina war es.*Lina lügt.*Ben sagt die Wahrheit/i);

  const movement = renders[7].container.querySelectorAll('[data-movement]').find((button) => button.dataset.movement === 'hands');
  movement.dispatch('click');
  assert.match(renders[7].container.walk().map((node) => node.textContent).join(' '), /10/);
  assert.deepEqual(renders[7].completed, []);
  for (let tick = 0; tick < 10; tick += 1) [...timerCallbacks].forEach((callback) => callback());
  assert.deepEqual(renders[7].completed, ['stern-008']);
  const playedAudio = FakeAudioContext.instances.at(-1);
  for (const { cleanup, container, completed } of renders) cleanup?.();
  assert.equal(playedAudio.closed, true);
  const afterClose = renders[7].container.querySelectorAll('[data-movement]').find((button) => button.dataset.movement === 'hands');
  afterClose.dispatch('click');
  assert.deepEqual(renders[7].completed, ['stern-008']);

  const alreadyDone = new Node('main'); let calls = 0;
  episodes[0].render(alreadyDone, { episodeId: '001', progress: { completed: ['001'] }, settings: {}, complete: () => { calls += 1; } });
  alreadyDone.querySelectorAll('[data-step]').forEach((button) => button.dispatch('click'));
  assert.equal(calls, 0);
} finally {
  globalThis.document = previousDocument;
  globalThis.AudioContext = previousAudioContext;
  globalThis.setInterval = previousSetInterval;
  globalThis.clearInterval = previousClearInterval;
}

console.log('weihnachtskalender early interactive task checks passed');
