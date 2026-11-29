import assert from 'node:assert/strict';
import {missions} from '../pages/weihnachtskalender/episodes/games-a.mjs';

assert.deepEqual(missions.map(({id}) => id), ['001', '002', '003', '004']);
assert.ok(missions.every((mission) => /^\d{3}$/.test(mission.id) && typeof mission.title === 'string' && typeof mission.render === 'function'));

class FakeNode {
  constructor(tag = 'div') { this.tagName = tag.toUpperCase(); this.children = []; this.dataset = {}; this.listeners = {}; this.style = {}; this.classList = {add: (...names) => names.forEach((name) => this._classes.add(name)), remove: () => {}, contains: (name) => this._classes.has(name)}; this._classes = new Set(); this.disabled = false; this.textContent = ''; this.type = ''; }
  append(...items) { this.children.push(...items); return this; }
  appendChild(item) { return this.append(item); }
  replaceChildren(...items) { this.children = items; }
  addEventListener(type, handler) { (this.listeners[type] ??= []).push(handler); }
  removeEventListener() {}
  dispatch(type, init = {}) { for (const handler of this.listeners[type] ?? []) handler({currentTarget: this, target: this, preventDefault() {}, ...init}); }
  querySelectorAll(selector) { const found = []; const visit = (node) => { if (selector === 'button' && node.tagName === 'BUTTON') found.push(node); node.children.forEach(visit); }; this.children.forEach(visit); return found; }
  setAttribute() {}
  focus() {}
}

globalThis.document = Object.assign(new FakeNode('document'), {hidden: false, createElement: (tag) => new FakeNode(tag), createTextNode: (text) => ({textContent: text, children: []})});
globalThis.requestAnimationFrame = (callback) => { globalThis.__lastFrame = callback; return 1; };
globalThis.cancelAnimationFrame = () => {};
function play(index, action, amount) {
  const completed = [];
  const context = {episodeId: missions[index].id, settings: {untimed: true, reducedMotion: true}, complete: (clue, decision, result) => completed.push({clue, decision, result}), sound: () => {}};
  const root = new FakeNode('main'); const cleanup = missions[index].render(root, context); assert.equal(typeof cleanup, 'function');
  const buttons = () => root.querySelectorAll('button').filter((button) => button.dataset.action === action);
  if (index === 1) {
    globalThis.__lastFrame?.(1000);
    const positions = buttons().map((button) => `${button.style.left}/${button.style.top}`);
    assert.ok(new Set(positions).size > 1, 'mission 002 assigns different moving target positions');
  }
  amount(buttons(), root);
  assert.equal(completed.length, 1, `mission ${missions[index].id} completes through public controls`);
  assert.ok(completed[0].result.stars >= 1 && typeof completed[0].result.score === 'number');
  cleanup();
}
play(0, 'inspect-item', (buttons) => buttons.forEach((button) => button.dispatch('click')));
play(1, 'snow-target', (buttons) => buttons.forEach((button) => button.dispatch('click')));
play(2, 'vote-joke', (buttons) => buttons.slice(0, 3).forEach((button) => button.dispatch('click')));
play(3, 'riddle-answer', (buttons, root) => {
  const answers = ['Ein Kamm', 'Ein Handtuch', '32'];
  answers.forEach((answer) => root.querySelectorAll('button').find((button) => button.dataset.action === 'riddle-answer' && button.textContent === answer).dispatch('click'));
});

const css = await (await import('node:fs/promises')).readFile(new URL('../pages/weihnachtskalender/episodes/games-a.css', import.meta.url), 'utf8');
for (const token of ['wk-games-a', 'prefers-reduced-motion', 'touch-action:manipulation']) assert.match(css, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
console.log('village games A checks passed');
