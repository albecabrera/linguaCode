import assert from 'node:assert/strict';
import {episodes} from '../pages/weihnachtskalender/episodes/late.mjs';

assert.deepEqual(episodes.map(({id}) => id), ['009', '010', '011', '012', '013', '014', '015', '016']);
assert.deepEqual(episodes.map(({title}) => title), ['Zeichnen und raten', 'Stimmt das?', 'Was hörst du?', 'Schmücke den Baum', 'Der Quatsch-Satz', 'Zehn-Sekunden-Challenge', 'Ein netter Moment', 'Das Sternen-Finale']);

class FakeCanvasContext {
  constructor() { this.calls = []; }
  beginPath() { this.calls.push(['beginPath']); }
  moveTo(...args) { this.calls.push(['moveTo', ...args]); }
  lineTo(...args) { this.calls.push(['lineTo', ...args]); }
  stroke() { this.calls.push(['stroke']); }
  fillRect(...args) { this.calls.push(['fillRect', ...args]); }
  drawImage(...args) { this.calls.push(['drawImage', ...args]); }
}
class FakeNode {
  constructor(tagName = 'div', ownerDocument = null) { this.tagName = tagName.toUpperCase(); this.ownerDocument = ownerDocument; this.children = []; this.parentNode = null; this.attributes = {}; this.dataset = {}; this.listeners = new Map(); this.className = ''; this.textContent = ''; this.value = ''; this.disabled = false; this.checked = false; this.width = 0; this.height = 0; this.context2d = this.tagName === 'CANVAS' ? new FakeCanvasContext() : null; }
  append(...nodes) { for (const child of nodes) { if (child == null) continue; child.parentNode = this; this.children.push(child); } return this; }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  setAttribute(name, value) { this.attributes[name] = String(value); if (name.startsWith('data-')) this.dataset[name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = String(value); }
  getAttribute(name) { return this.attributes[name]; }
  addEventListener(type, listener) { if (!this.listeners.has(type)) this.listeners.set(type, new Set()); this.listeners.get(type).add(listener); }
  removeEventListener(type, listener) { this.listeners.get(type)?.delete(listener); }
  dispatchEvent(event) { for (const listener of this.listeners.get(event.type) || []) listener.call(this, event); return true; }
  click() { if (!this.disabled) this.dispatchEvent({type: 'click', target: this, currentTarget: this}); }
  getContext(type) { return type === '2d' ? this.context2d : null; }
  querySelectorAll(selector) { const result = []; const attribute = selector.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/); const match = (node) => { if (selector === 'button') return node.tagName === 'BUTTON'; if (selector === 'input') return node.tagName === 'INPUT'; if (selector === 'canvas') return node.tagName === 'CANVAS'; if (selector === 'details') return node.tagName === 'DETAILS'; if (selector === 'img') return node.tagName === 'IMG'; if (selector.startsWith('.')) return node.className.split(' ').includes(selector.slice(1)); if (attribute) { const key = attribute[1].startsWith('data-') ? attribute[1].slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()) : attribute[1]; return key in node.dataset && (attribute[2] === undefined || node.dataset[key] === attribute[2]); } return false; }; const walk = (node) => { for (const child of node.children) { if (match(child)) result.push(child); walk(child); } }; walk(this); return result; }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  walk() { return this.children.flatMap((child) => [child, ...(child.walk?.() ?? [])]); }
  get classList() { return {add: (...names) => { this.className = [...new Set([...this.className.split(' ').filter(Boolean), ...names])].join(' '); }, toggle: (name, force) => { const enabled = force ?? !this.className.split(' ').includes(name); enabled ? this.classList.add(name) : (this.className = this.className.split(' ').filter((item) => item !== name).join(' ')); return enabled; }}; }
}
class FakeDocument { createElement(tag) { return new FakeNode(tag, this); } }
const documentLike = new FakeDocument();
const renderOne = (id, extra = {}) => { const episode = episodes.find((item) => item.id === id); const container = documentLike.createElement('main'); const completed = []; const context = {episodeId: id, progress: {completed: [], clues: []}, settings: {reducedMotion: true}, teacherMode: true, complete: (clue) => completed.push(clue), sound: () => {}, ...extra}; const cleanup = episode.render(container, context); return {container, completed, cleanup}; };

for (const episode of episodes) {
  const state = renderOne(episode.id);
  assert.equal(typeof state.cleanup, 'function');
  assert.ok(state.container.querySelector('button'), `${episode.id} needs a touch interaction`);
  assert.ok(state.container.walk().some((node) => node.textContent.includes('Sternstück')), `${episode.id} needs the star story`);
  assert.ok(state.container.querySelector('details'), `${episode.id} needs a teacher solution`);
  state.cleanup();
}

let state = renderOne('009', {random: () => 0, teacherMode: false});
assert.ok(state.container.querySelector('canvas'), '009 needs a touch drawing surface');
assert.doesNotMatch(state.container.walk().map((node) => node.textContent).join(' '), /Schneemann|Pinguin|Geschenk/);
const drawingCanvas = state.container.querySelector('canvas');
state.container.querySelector('[data-start-drawing]').click();
assert.match(state.container.walk().map((node) => node.textContent).join(' '), /30 Sekunden/);
drawingCanvas.dispatchEvent({type: 'pointerdown', clientX: 10, clientY: 10});
drawingCanvas.dispatchEvent({type: 'pointermove', clientX: 40, clientY: 30});
drawingCanvas.dispatchEvent({type: 'pointerup', clientX: 40, clientY: 30});
assert.ok(drawingCanvas.context2d.calls.some(([name]) => name === 'lineTo'));
state.container.querySelector('[data-finish-drawing]').click();
assert.match(state.container.walk().map((node) => node.textContent).join(' '), /Auflösung/);
assert.deepEqual(state.completed, ['stern-009']);

state = renderOne('010');
const truthAnswers = state.container.querySelectorAll('[data-answer]');
const truthByValue = (index, value) => truthAnswers.find((item) => item.dataset.answer === `${index}-${value}`);
truthByValue(0, 'true').click(); truthByValue(1, 'true').click(); truthByValue(2, 'false').click();
const truthText = state.container.walk().map((node) => node.textContent).join(' ');
assert.match(truthText, /Schnee besteht aus gefrorenem Wasser/);
assert.match(truthText, /arktische Meer/);
assert.match(truthText, /Feuchter Schnee ist meist schwerer/);
assert.deepEqual(state.completed, ['stern-010']);

state = renderOne('011');
state.container.querySelector('[data-play-sound]').click();
state.container.querySelector('[data-no-sound]').click();
const crop = state.container.querySelector('[data-crop-preview]');
assert.ok(crop && crop.tagName === 'CANVAS', '011 needs a real cropped image alternative');
assert.ok(crop.context2d.calls.some(([name]) => name === 'drawImage' || name === 'fillRect'));
state.container.querySelector('[data-heard-option="bell"]').click();
assert.deepEqual(state.completed, ['stern-011']);

state = renderOne('012');
assert.ok(state.container.walk().map((node) => node.textContent).join(' ').includes('12'));
for (const [index, answer] of [['0', '12'], ['1', 'Pinguin'], ['2', 'Schneeflocke']]) state.container.querySelector(`[data-quiz-answer="${index}-${answer}"]`).click();
assert.equal(state.container.querySelectorAll('[data-ornament]').length, 3);
assert.deepEqual(state.completed, ['stern-012']);

const randomValues = [0.9, 0.5, 0.9];
state = renderOne('013', {random: () => randomValues.shift()});
for (const button of state.container.querySelectorAll('[data-wheel]')) button.click();
const sentence = state.container.walk().map((node) => node.textContent).join(' ');
assert.match(sentence, /Ein Wichtel liest im Kühlschrank/);
assert.deepEqual(state.completed, ['stern-013']);

let now = 1000; let tick; let cleared;
const oldSetInterval = globalThis.setInterval; const oldClearInterval = globalThis.clearInterval;
globalThis.setInterval = (callback) => { tick = callback; return 77; };
globalThis.clearInterval = (id) => { cleared = id; };
state = renderOne('014', {now: () => now});
state.container.querySelector('[data-start-challenge]').click();
assert.match(state.container.walk().map((node) => node.textContent).join(' '), /10 Sekunden/);
now += 9000; tick(); assert.match(state.container.walk().map((node) => node.textContent).join(' '), /1 Sekunden/);
now += 1000; tick(); assert.match(state.container.walk().map((node) => node.textContent).join(' '), /Zeit ist abgelaufen/);
assert.equal(cleared, 77);
state.container.querySelector('[data-finish-challenge]').click();
assert.deepEqual(state.completed, ['stern-014']);
state.cleanup();
globalThis.setInterval = oldSetInterval; globalThis.clearInterval = oldClearInterval;

state = renderOne('015');
state.container.querySelector('[data-starter="Danke, dass du …"]').click();
state.container.querySelector('[data-finish-kindness]').click();
assert.deepEqual(state.completed, ['stern-015']);

state = renderOne('016', {progress: {completed: ['001', '002', '009']}, settings: {className: '7b', message: 'Ihr seid stark.', surpriseLocation: 'im Schrank'}});
for (const [index, answer] of [['0', 'Handtuch'], ['1', 'Urlaub im Kühlschrank'], ['2', 'Wer · Was · Wo']]) state.container.querySelector(`[data-finale-answer="${index}-${answer}"]`).click();
assert.ok(state.container.querySelector('[data-assemble-stars]'));
state.container.querySelector('[data-assemble-stars]').click();
assert.equal(state.container.querySelectorAll('[data-star-piece]').length, 16);
assert.equal(state.container.querySelectorAll('[data-star-piece="1"]').length, 1);
assert.equal(state.container.querySelectorAll('[data-star-piece]').filter((piece) => piece.dataset.collected === 'true').length, 3);
assert.ok(state.container.querySelector('[data-final-tree]'));
const finaleText = state.container.walk().map((node) => node.textContent).join(' ');
assert.match(finaleText, /Ihr seid stark/);
assert.match(finaleText, /im Schrank/);
assert.deepEqual(state.completed, ['stern-016']);
assert.match(state.container.className, /finale/);

const student = renderOne('016', {teacherMode: false});
assert.equal(student.container.querySelector('details'), null);

const lateSource = await (await import('node:fs/promises')).readFile(new URL('../pages/weihnachtskalender/episodes/late.mjs', import.meta.url), 'utf8');
const lateCss = await (await import('node:fs/promises')).readFile(new URL('../pages/weihnachtskalender/episodes/late.css', import.meta.url), 'utf8');
assert.match(lateSource, /context\.complete\?\.\(`stern-\$\{id\}`\)/);
assert.match(lateSource, /clearInterval/);
assert.match(lateSource, /getContext.*2d/);
assert.match(lateCss, /touch-action:manipulation/);
assert.match(lateCss, /focus-visible/);

console.log('weihnachtskalender late checks passed');
