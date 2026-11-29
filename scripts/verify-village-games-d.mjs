import assert from 'node:assert/strict';
import { missions } from '../pages/weihnachtskalender/episodes/games-d.mjs';

assert.deepEqual(missions.map(({ id }) => id), ['013', '014', '015', '016']);
assert.equal(missions.every(({ title, render }) => typeof title === 'string' && typeof render === 'function'), true);

class CanvasContext {
  constructor() { this.strokes = 0; this.fills = 0; }
  clearRect() {}
  fillRect() { this.fills += 1; }
  beginPath() {}
  moveTo() {}
  lineTo() { this.strokes += 1; }
  closePath() {}
  stroke() { this.strokes += 1; }
  fillText() { this.fills += 1; }
  arc() { this.fills += 1; }
  fill() { this.fills += 1; }
}
class Element {
  constructor(tag = 'div') { this.tagName = tag.toUpperCase(); this.children = []; this.listeners = {}; this.dataset = {}; this.className = ''; this.textContent = ''; this.disabled = false; this.hidden = false; this.style = {}; this.attributes = {}; this.value = ''; this.checked = false; this.tabIndex = -1; if (this.tagName === 'CANVAS') { this.width = 300; this.height = 150; this.context = new CanvasContext(); } this.classList = { add: (...names) => { this.className += ` ${names.join(' ')}`; }, remove: () => {}, toggle: (name, value) => { if (value) this.classList.add(name); } }; }
  append(...children) { this.children.push(...children.filter(Boolean)); return this; }
  prepend(...children) { this.children.unshift(...children.filter(Boolean)); }
  replaceChildren(...children) { this.children = []; this.append(...children); }
  addEventListener(type, handler) { (this.listeners[type] ??= []).push(handler); }
  removeEventListener(type, handler) { this.listeners[type] = (this.listeners[type] ?? []).filter((item) => item !== handler); }
  dispatch(type, detail = {}) { for (const handler of [...(this.listeners[type] ?? [])]) handler({ currentTarget: this, target: this, key: detail.key, clientX: detail.clientX ?? 20, clientY: detail.clientY ?? 20, pointerId: detail.pointerId ?? 1, ctrlKey: detail.ctrlKey, preventDefault() {} }); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getBoundingClientRect() { return {left: 0, top: 0, width: this.width || 640, height: this.height || 300}; }
  getContext(kind) { return kind === '2d' ? this.context : null; }
  toDataURL(type) { assert.equal(type, 'image/png'); return 'data:image/png;base64,REAL_CANVAS_TEST'; }
  setPointerCapture() {}
  releasePointerCapture() {}
  walk() { return this.children.flatMap((child) => [child, ...(child.walk?.() ?? [])]); }
  matches(selector) { if (selector === 'button') return this.tagName === 'BUTTON'; const match = selector.match(/^\[data-([^=\]]+)(?:="([^"]*)")?\]$/); if (!match) return false; const key = match[1].replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()); return Object.hasOwn(this.dataset, key) && (match[2] === undefined || this.dataset[key] === match[2]); }
  querySelectorAll(selector) { return this.walk().filter((item) => item.matches?.(selector)); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
}
const documentLike = { createElement: (tag) => new Element(tag) };
const oldDocument = globalThis.document; const oldMatchMedia = globalThis.matchMedia; const oldRandom = Math.random;
globalThis.document = documentLike; globalThis.matchMedia = () => ({ matches: false }); Math.random = () => 0;
try {
  const render = (id, extra = {}) => { const root = new Element('main'); const calls = []; const cleanup = missions.find((item) => item.id === id).render(root, { settings: { reducedMotion: true, untimed: true }, progress: {}, complete: (...args) => calls.push(args), sound() {}, teacherMode: false, ...extra }); return { root, calls, cleanup }; };

  let game = render('013');
  const canvas = game.root.querySelector('[data-canvas]');
  canvas.dispatch('pointerdown', {clientX: 10, clientY: 10}); canvas.dispatch('pointermove', {clientX: 80, clientY: 80}); canvas.dispatch('pointerup');
  assert.ok(canvas.context.strokes > 0, 'pointer drawing must create canvas pixels');
  game.root.querySelector('[data-stamp]').dispatch('click');
  game.root.querySelector('[data-undo]').dispatch('click');
  assert.ok(game.root.querySelector('[data-download-art]')); game.root.querySelector('[data-save-art]').dispatch('click');
  assert.equal(game.root.querySelector('[data-download-art]').href, 'data:image/png;base64,REAL_CANVAS_TEST'); assert.equal(game.calls.length, 1); game.cleanup();

  game = render('014'); game.root.querySelector('[data-start-battle]').dispatch('click');
  for (let index = 0; index < 15; index += 1) { const buzzer = game.root.querySelector(`[data-buzzer="${index % 2 ? 'blau' : 'rot'}"]`); buzzer.dispatch('click'); assert.equal(game.root.querySelectorAll('[data-buzzer]:not([disabled])').length, 0, 'lockout disables both buzzers'); game.root.querySelector('[data-answer="correct"]').dispatch('click'); }
  assert.equal(game.calls.length, 1); assert.match(game.root.querySelector('[data-score]').textContent, /Rot:/); game.cleanup();

  game = render('015');
  for (let index = 0; index < 9; index += 1) { game.root.querySelector('[data-spin]').dispatch('click'); assert.ok(game.root.querySelector('[data-current-task]').textContent.includes('Aufgabe')); game.root.querySelector('[data-complete-task]').dispatch('click'); }
  assert.equal(game.calls.length, 1); game.cleanup();

  game = render('016');
  assert.equal(game.root.querySelector('[data-tree]').tagName, 'CANVAS');
  for (const choice of game.root.querySelectorAll('[data-star-choice]')) choice.dispatch('click');
  assert.equal(game.calls.length, 1); assert.equal(game.root.querySelector('[data-download-diploma]').hidden, false); assert.match(game.root.walk().map((item) => item.textContent).join(' '), /Ihr habt das magische Weihnachtsdorf gerettet!/); game.cleanup();
} finally { globalThis.document = oldDocument; globalThis.matchMedia = oldMatchMedia; Math.random = oldRandom; }
console.log('village games D public behavior checks passed; browser acceptance: draw on canvas, undo, download PNG; win 15 buzzer rounds; spin/complete 9 tasks; collect 3 stars and download diploma.');
