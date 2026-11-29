import assert from 'node:assert/strict';
import {missions} from '../pages/weihnachtskalender/episodes/games-c.mjs';

assert.deepEqual(missions.map((mission) => mission.id), ['009', '010', '011', '012']);
assert.equal(missions.every((mission) => typeof mission.title === 'string' && typeof mission.render === 'function'), true);
assert.equal(missions.every((mission) => /^\d{3}$/.test(mission.id)), true);
assert.equal(missions.length, 4);

class Element {
  constructor(tag = 'div') { this.tagName = tag.toUpperCase(); this.children = []; this.dataset = {}; this.attributes = {}; this.listeners = {}; this.className = ''; this.textContent = ''; this.disabled = false; this.hidden = false; this.value = ''; this.checked = false; this.style = {}; this.classList = {add: (...names) => { this.className += ` ${names.join(' ')}`; }}; }
  append(...children) { this.children.push(...children); return this; }
  replaceChildren(...children) { this.children = children; }
  addEventListener(type, handler) { (this.listeners[type] ??= []).push(handler); }
  removeEventListener(type, handler) { this.listeners[type] = (this.listeners[type] ?? []).filter((item) => item !== handler); }
  dispatch(type, detail = {}) { for (const handler of [...(this.listeners[type] ?? [])]) handler({currentTarget: this, target: this, key: detail.key, preventDefault() {}}); }
  setAttribute(name, value) { this.attributes[name] = String(value); if (name === 'class') this.className = String(value); }
  getAttribute(name) { return this.attributes[name]; }
  walk() { return this.children.flatMap((child) => [child, ...(child.walk?.() ?? [])]); }
  matches(selector) {
    if (selector === 'button') return this.tagName === 'BUTTON';
    if (selector === 'input') return this.tagName === 'INPUT';
    const data = selector.match(/^\[data-([^=\]]+)(?:="([^"]*)")?\]$/); if (data) { const key = data[1].replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()); return Object.hasOwn(this.dataset, key) && (data[2] === undefined || this.dataset[key] === data[2]); }
    return selector.startsWith('.') ? this.className.split(/\s+/).includes(selector.slice(1)) : false;
  }
  querySelectorAll(selector) { return this.walk().filter((item) => item.matches?.(selector)); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
}
const documentLike = {createElement: (tag) => new Element(tag)};
globalThis.document = documentLike;
try {
  const rendered = missions.map((mission) => {
    const root = new Element('main'); const calls = [];
    const context = {settings: {reducedMotion: true, untimed: true}, progress: {}, random: () => 0.2, complete: (...args) => calls.push(args), sound() {}, teacherMode: false};
    const cleanup = mission.render(root, context);
    assert.equal(typeof cleanup, 'function');
    assert.ok(root.textContent || root.walk().length, `${mission.id} rendered no public UI`);
    return {mission, root, calls, context, cleanup};
  });

  const dance = rendered[0];
  assert.ok(dance.root.querySelectorAll('[data-phase]').length >= 3, 'dance needs three phases');
  dance.root.querySelector('[data-start]').dispatch('click');
  assert.ok(dance.root.querySelector('[data-rhythm]'), 'dance needs visible rhythm controls');
  assert.ok(dance.root.querySelector('[data-active]'), 'dance needs a visible active cue');
  assert.ok(dance.root.querySelector('[data-dance-progress]'), 'dance needs progress');
  for (let beat = 0; beat < 9; beat += 1) {
    const cue = dance.root.querySelector('[data-active]').dataset.active;
    dance.root.querySelector(`[data-rhythm="${cue}"]`).dispatch('click');
  }
  assert.equal(dance.calls.length, 1, 'dance should complete after playable rounds');
  assert.equal(dance.calls[0][2].stars >= 1, true);

  const code = rendered[1];
  assert.equal(code.root.querySelectorAll('[data-level]').length, 3, 'Caesar code needs three levels');
  code.root.querySelector('[data-start-code]').dispatch('click');
  assert.equal(code.calls.length, 0, 'code must require all three levels');
  const codeAnswers = ['H', 'V', 'P'];
  code.root.querySelectorAll('[data-level]').forEach((level, index) => {
    level.dispatch('click');
    code.root.querySelectorAll('[data-letter]').find((choice) => choice.textContent === codeAnswers[index]).dispatch('click');
  });
  assert.equal(code.calls.length, 1);

  const experiment = rendered[2];
  assert.equal(experiment.root.querySelectorAll('[data-hypothesis]').length >= 2, true);
  experiment.root.querySelector('[data-hypothesis]').dispatch('click');
  experiment.root.querySelector('[data-simulate]').dispatch('click');
  experiment.root.querySelectorAll('[data-quiz]').forEach((button) => button.dispatch('click'));
  assert.equal(experiment.calls.length, 1);

  const eagle = rendered[3];
  assert.equal(eagle.root.querySelectorAll('[data-object]').length >= 10, true);
  eagle.root.querySelector('[data-hint]').dispatch('click');
  eagle.root.querySelector('[data-loupe]').dispatch('click');
  assert.ok(eagle.root.querySelector('.wk-game-c__loupe'), 'picture hunt needs a visible loupe');
  assert.equal(eagle.root.querySelectorAll('[data-object]').filter((button) => button.textContent.trim()).length >= 10, true);
  eagle.root.querySelectorAll('[data-object]').forEach((button) => button.dispatch('click'));
  assert.equal(eagle.calls.length, 1);
  rendered.forEach(({cleanup}) => cleanup());
} finally { delete globalThis.document; }
console.log('village games C public behavior checks passed');
