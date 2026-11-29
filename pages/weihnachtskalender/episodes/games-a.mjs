const ITEMS = [
  ['mütze', '🧢', 'rote Wichtelmütze'], ['lupe', '🔍', 'Lupe'], ['laterne', '🏮', 'Laterne'], ['schlüssel', '🗝️', 'Schlüssel'], ['stern', '⭐', 'Sternsplitter'],
];
const JOKES = [
  ['Warum nimmt der Schneemann eine Karotte mit?','Weil er den Durchblick behalten will.'],
  ['Was macht ein Keks unter dem Weihnachtsbaum?','Er krümelt sich durch die Feiertage.'],
  ['Warum ist der Weihnachtsmann so entspannt?','Er hat immer einen Sack voll Ruhe dabei.'],
];
const RIDDLES = [
  {question: 'Ich habe Zähne, aber esse nicht. Was bin ich?', answer: 'Ein Kamm', options: ['Ein Kamm', 'Ein Schneeball', 'Ein Geschenk'], tip: 'Du findest mich oft im Badezimmer.'},
  {question: 'Was wird nass, während es trocknet?', answer: 'Ein Handtuch', options: ['Ein Handtuch', 'Eine Kerze', 'Ein Stern'], tip: 'Damit trocknest du deine Hände.'},
  {question: 'Welche Zahl fehlt: 2, 4, 8, 16, …?', answer: '32', options: ['24', '32', '36'], tip: 'Verdopple die letzte Zahl.'},
];

function el(tag, className, text = '') { const item = document.createElement(tag); if (className) item.className = className; if (text) item.textContent = text; return item; }
function on(root, target, type, handler) { target.addEventListener(type, handler); (root.__cleanup ??= []).push(() => target.removeEventListener(type, handler)); }
function button(root, label, action, handler) { const item = el('button', 'wk-games-a__button', label); item.type = 'button'; item.dataset.action = action; on(root, item, 'click', handler); return item; }
function shell(container, mission, intro, ctx) {
  container.replaceChildren?.(); const root = el('section', `wk-games-a wk-games-a--${ctx.episodeId}`); root.setAttribute('aria-label', mission); if (ctx.settings?.reducedMotion) root.classList.add('wk-games-a--reduced');
  root.append(el('h2', 'wk-games-a__title', mission), el('p', 'wk-games-a__intro', intro)); container.append(root); return root;
}
function status(root, message, success = false) { const item = el('p', `wk-games-a__status${success ? ' wk-games-a__status--success' : ''}`, message); item.setAttribute('role', 'status'); root.append(item); return item; }
function alreadyDone(ctx) { return (ctx.progress?.completed ?? []).includes(ctx.episodeId); }
function finish(ctx, root, state, clue, decision, result = {}) { if (state.done || alreadyDone(ctx)) return; state.done = true; ctx.sound?.('success'); ctx.complete?.(clue, decision, result); status(root, 'Mission geschafft – der Hinweis ist gesichert!', true); }
function cleanup(root) { root.__cleanup?.splice(0).forEach((remove) => remove()); root.querySelectorAll?.('button').forEach((item) => { item.disabled = true; }); }
function timer(root, seconds, untimed, callback) {
  const label = el('p', 'wk-games-a__timer', untimed ? 'Zeitfreie Variante' : `Zeit: ${seconds} s`); label.setAttribute('aria-live', 'polite'); root.append(label); if (untimed) return () => {};
  let remaining = seconds; const id = globalThis.setInterval(() => { remaining -= 1; label.textContent = `Zeit: ${Math.max(0, remaining)} s`; if (remaining <= 0) { globalThis.clearInterval(id); callback(); } }, 1000); return () => globalThis.clearInterval(id);
}

function render001(container, ctx) {
  const root = shell(container, 'Die geheime Weihnachtsmission', 'Untersucht alle Gegenstände im Wichtelzimmer. Was gehört zur Spur?', ctx); const state = {done: false}; const found = new Set(); const tray = el('div', 'wk-games-a__items');
  ITEMS.forEach(([id, icon, name]) => { const item = button(root, `${icon} ${name}`, 'inspect-item', (event) => { if (found.has(id)) return; found.add(id); event.currentTarget.classList.add('is-found'); event.currentTarget.disabled = true; status(root, `${name} untersucht (${found.size}/${ITEMS.length}).`); if (found.size === ITEMS.length) finish(ctx, root, state, 'rote-muetze-unter-dem-tisch', {items: [...found]}, {stars: 3, score: found.size}); }); item.dataset.item = id; tray.append(item); }); root.append(tray); return () => cleanup(root);
}
function render002(container, ctx) {
  const root = shell(container, 'Schneeballschlacht', 'Trefft zehn bewegliche Zielscheiben in 45 Sekunden. Treffer im Combo-Fenster bringen mehr Punkte; ein Fehlwurf setzt die Combo zurück. Per Tab und Enter sind alle Ziele erreichbar.', ctx);
  const state = {done: false, hits: 0, combo: 0, paused: false, remaining: 45, lastHitAt: -Infinity, frame: null, lastFrame: 0};
  const score = el('p', 'wk-games-a__score', 'Treffer: 0/10 · Combo: 0 · Punkte: 0'); const arena = el('div', 'wk-games-a__arena'); arena.setAttribute('role', 'application'); arena.setAttribute('aria-label', 'Bewegliche Zielscheiben – auf eine Scheibe klicken oder fokussieren und Enter drücken');
  const controls = el('div', 'wk-games-a__game-controls'); const pause = button(root, '⏸ Pause', 'snow-pause', () => { if (state.done) return; state.paused = !state.paused; pause.textContent = state.paused ? '▶ Fortsetzen' : '⏸ Pause'; status(root, state.paused ? 'Pausiert – auch der Countdown steht.' : 'Weiter geht’s!'); }); controls.append(pause); root.append(score, controls, arena);
  const targetStates = []; const speeds = [0.028, 0.041, 0.055, 0.034, 0.067, 0.046, 0.073, 0.037, 0.061, 0.049, 0.078, 0.043];
  const updateScore = () => { const points = state.hits + state.combo * 2; score.textContent = `Treffer: ${state.hits}/10 · Combo: ${state.combo} · Punkte: ${points}`; };
  const miss = () => { if (state.done || state.paused) return; state.combo = 0; updateScore(); ctx.sound?.('lock'); status(root, 'Daneben – die Combo ist zurückgesetzt.'); };
  on(root, arena, 'click', (event) => { if (event.target === arena) miss(); });
  for (let index = 0; index < 12; index += 1) {
    const target = button(root, '❄️', 'snow-target', (event) => { event.stopPropagation?.(); if (state.done || state.paused || event.currentTarget.disabled) return; const now = globalThis.performance?.now?.() ?? Date.now(); state.combo = now - state.lastHitAt <= 1800 ? state.combo + 1 : 1; state.lastHitAt = now; state.hits += 1; event.currentTarget.disabled = true; event.currentTarget.setAttribute('aria-label', 'Getroffen'); ctx.sound?.('clue'); updateScore(); if (state.hits >= 10) finish(ctx, root, state, 'door-code:314', {hits: state.hits, combo: state.combo}, {stars: state.combo >= 7 ? 3 : 2, score: state.hits + state.combo * 2}); });
    target.dataset.target = String(index + 1); target.setAttribute('aria-label', `Zielscheibe ${index + 1}`); targetStates.push({element: target, x: (index * 23) % 82 + 4, y: (index * 37) % 76 + 5, vx: speeds[index] * (index % 2 ? -1 : 1), vy: speeds[(index + 3) % speeds.length] * (index % 3 ? 1 : -1)}); arena.append(target);
  }
  const frame = (time) => { if (!state.done) { const delta = Math.min(32, state.lastFrame ? time - state.lastFrame : 16); state.lastFrame = time; if (!state.paused && !document.hidden) targetStates.forEach((item) => { item.x += item.vx * delta; item.y += item.vy * delta; if (item.x < 1 || item.x > 93) { item.vx *= -1; item.x = Math.max(1, Math.min(93, item.x)); } if (item.y < 2 || item.y > 85) { item.vy *= -1; item.y = Math.max(2, Math.min(85, item.y)); } item.element.style.left = `${item.x}%`; item.element.style.top = `${item.y}%`; }); state.frame = globalThis.requestAnimationFrame?.(frame) ?? globalThis.setTimeout(() => frame((globalThis.performance?.now?.() ?? Date.now())), 16); } };
  const pauseForVisibility = () => { state.paused = document.hidden; pause.textContent = state.paused ? '▶ Fortsetzen' : '⏸ Pause'; if (state.paused) status(root, 'Hintergrundtab erkannt – Spiel pausiert.'); };
  on(root, document, 'visibilitychange', pauseForVisibility); state.frame = globalThis.requestAnimationFrame?.(frame) ?? globalThis.setTimeout(() => frame((globalThis.performance?.now?.() ?? Date.now())), 16);
  const countdown = el('p', 'wk-games-a__timer', ctx.settings?.untimed ? 'Zeitfreie Variante · Ziel: 10 Treffer' : 'Zeit: 45 s'); countdown.setAttribute('aria-live', 'polite'); root.append(countdown);
  const finishRound = () => { if (state.done) return; state.done = true; state.paused = true; status(root, `Zeit vorbei: ${state.hits}/10 Treffer. Deine beste Combo: ${state.combo}.`); targetStates.forEach(({element}) => { element.disabled = true; }); };
  const interval = ctx.settings?.untimed ? null : globalThis.setInterval(() => { if (state.done || state.paused || document.hidden) return; state.remaining -= 1; countdown.textContent = `Zeit: ${state.remaining} s`; if (state.remaining <= 0) { globalThis.clearInterval(interval); finishRound(); } }, 1000);
  const stop = () => { if (interval) globalThis.clearInterval(interval); }; (root.__cleanup ??= []).push(() => { if (state.frame) { globalThis.cancelAnimationFrame?.(state.frame); globalThis.clearTimeout?.(state.frame); } }); (root.__cleanup ??= []).push(stop);
  return () => cleanup(root);
}
function render003(container, ctx) {
  const root = shell(container, 'Nicht lachen!', 'Lest den zufälligen Witz vor und stimmt ab: Wie lustig war er?', ctx); const state = {done: false, votes: 0}; const joke = JOKES[Math.floor(Math.random() * JOKES.length)]; root.append(el('blockquote', 'wk-games-a__joke', `„${joke[0]}“\n\n${joke[1]}`)); const votes = el('div', 'wk-games-a__votes'); [['😂', 'sehr lustig'], ['🙂', 'ganz nett'], ['😐', 'trocken']].forEach(([icon, label]) => votes.append(button(root, `${icon} ${label}`, 'vote-joke', (event) => { event.currentTarget.disabled = true; state.votes += 1; status(root, `${state.votes}/3 Stimmen abgegeben.`); if (state.votes === 3) finish(ctx, root, state, 'portal-opened', {joke: joke[0], votes: state.votes}, {stars: 3, score: 3}); }))); root.append(votes); return () => cleanup(root);
}
function render004(container, ctx) {
  const root = shell(container, 'Escape Room: Das Wichtelzimmer', 'Löst drei Rätsel nacheinander. Bei Bedarf hilft ein Tipp.', ctx); const state = {done: false, step: 0}; const area = el('div', 'wk-games-a__riddle'); root.append(area);
  const show = () => { const riddle = RIDDLES[state.step]; area.replaceChildren(el('h3', 'wk-games-a__phase', `Rätsel ${state.step + 1} von ${RIDDLES.length}`), el('p', 'wk-games-a__question', riddle.question)); const options = el('div', 'wk-games-a__options'); riddle.options.forEach((option) => options.append(button(root, option, 'riddle-answer', (event) => { if (option !== riddle.answer) { status(root, 'Noch nicht – probiert eine andere Antwort.'); return; } event.currentTarget.disabled = true; state.step += 1; if (state.step === RIDDLES.length) finish(ctx, root, state, 'silberne-glocke-im-pult', {solved: state.step}, {stars: 3, score: state.step}); else { status(root, 'Richtig! Das nächste Schloss öffnet sich.', true); show(); } }))); area.append(options, button(root, 'Tipp anzeigen', 'riddle-tip', () => status(root, `Tipp: ${riddle.tip}`))); }; show(); return () => cleanup(root);
}

export const missions = [
  {id: '001', title: 'Die geheime Weihnachtsmission', render: render001},
  {id: '002', title: 'Schneeballschlacht', render: render002},
  {id: '003', title: 'Nicht lachen!', render: render003},
  {id: '004', title: 'Escape Room', render: render004},
];
