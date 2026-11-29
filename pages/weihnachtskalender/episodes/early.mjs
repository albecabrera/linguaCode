const TASK_IDS = ['001', '002', '003', '004', '005', '006', '007', '008'];

function node(tag, className, text = '') {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text) item.textContent = text;
  return item;
}

function listen(item, type, handler) {
  item.addEventListener(type, handler);
  (item.__wkCleanup ??= []).push(() => item.removeEventListener(type, handler));
}

function cleanup(root) {
  root.querySelectorAll?.('button').forEach((item) => item.__wkCleanup?.splice(0).forEach((remove) => remove()));
  root.__wkCleanup?.splice(0).forEach((remove) => remove());
}

function onCleanup(root, handler) {
  (root.__wkCleanup ??= []).push(handler);
}

function playJingleBells(state, root, context) {
  if (context?.settings?.audioEnabled === false) return note(root, 'Ton ist ausgeschaltet. Nutzt die Alternative ohne Ton.');
  const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AudioContext) return note(root, 'Auf diesem Gerät ist kein Ton verfügbar. Nutzt die Alternative ohne Ton.');
  state.audioContext?.close?.();
  try {
    const audioContext = new AudioContext();
    const gain = audioContext.createGain();
    gain.gain.value = Math.max(0.005, Number(context?.settings?.volume ?? 0.35) * 0.08);
    gain.connect(audioContext.destination);
    const melody = [330, 330, 330, 330, 330, 330, 330, 392, 262, 294, 330];
    melody.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      oscillator.type = 'triangle'; oscillator.frequency.value = frequency; oscillator.connect(gain);
      const start = audioContext.currentTime + index * 0.18;
      oscillator.start(start); oscillator.stop(start + 0.15);
    });
    state.audioContext = audioContext;
    onCleanup(root, () => { audioContext.close?.(); if (state.audioContext === audioContext) state.audioContext = null; });
    note(root, 'Eigener, synthetisch erzeugter Ausschnitt läuft.');
  } catch {
    note(root, 'Der eigene Ton konnte nicht gestartet werden. Nutzt die Alternative ohne Ton.');
  }
}

function button(label, action, onClick, attributes = {}) {
  const item = node('button', 'wk-early__button', label);
  item.type = 'button'; item.dataset.action = action;
  Object.entries(attributes).forEach(([name, value]) => { item.dataset[name] = value; });
  let suppressClickUntil = 0;
  const invoke = () => onClick({currentTarget: item, target: item});
  listen(item, 'click', () => { if (Date.now() < suppressClickUntil) { suppressClickUntil = 0; return; } invoke(); });
  listen(item, 'touchend', (event) => { event.preventDefault?.(); suppressClickUntil = Date.now() + 500; invoke(); });
  listen(item, 'keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault?.(); suppressClickUntil = Date.now() + 500; invoke(); } });
  return item;
}

function isComplete(context, clue) {
  const progress = context?.progress ?? {};
  return (progress.completed ?? []).includes(context?.episodeId) || (progress.completed ?? []).includes(clue) || (progress.clues ?? []).includes(clue);
}

function finish(context, id, state) {
  if (state.done || isComplete(context, `stern-${id}`)) return false;
  state.done = true;
  context?.complete?.(`stern-${id}`);
  return true;
}

function shell(container, id, title, intro, context) {
  container.replaceChildren?.();
  const root = node('section', `wk-early wk-early--${id}`);
  root.setAttribute('aria-label', title);
  if (context?.settings?.reducedMotion) root.classList.add('wk-early--reduced');
  root.append(node('h2', 'wk-early__title', title), node('p', 'wk-early__copy', intro));
  const media = context?.settings?.media;
  if (media) {
    const source = String(media);
    const element = node(source.startsWith('data:audio') ? 'audio' : source.startsWith('data:video') ? 'video' : 'img', 'wk-early__custom-media');
    element.src = source; element.controls = element.tagName !== 'IMG'; element.setAttribute('aria-label', 'Eigenes Klassenraum-Medium'); root.append(element);
  }
  container.append(root); return root;
}

function note(root, text, success = false) {
  const item = node('p', `wk-early__note${success ? ' wk-early__note--success' : ''}`, text);
  item.setAttribute('role', 'status'); root.append(item); return item;
}

function render001(container, context) {
  const root = shell(container, '001', 'Was ist im Paket?', 'Deckt das Bild Schritt für Schritt auf. Was könnte im Paket sein?', context);
  const state = {done: false}; const revealed = new Set();
  const picture = node('div', 'wk-early__picture');
  const object = node('span', 'wk-early__picture-object', '🔔'); object.dataset.pictureObject = 'bell'; object.setAttribute('aria-label', 'Glocke im Paket'); picture.append(object);
  ['1', '2', '3'].forEach((step) => {
    const cover = button(`Abdeckung ${step}`, 'reveal', () => {
      revealed.add(step); cover.classList.add('is-open'); cover.disabled = true;
      if (revealed.size === 3) { finish(context, '001', state); note(root, 'Das vollständige Bild zeigt eine Glocke im Weihnachtspaket.', true); }
    }, {step, cover: step});
    picture.append(cover);
  });
  root.append(picture); return () => cleanup(root);
}

function render002(container, context) {
  const root = shell(container, '002', 'Finde das Rentier', 'Vier Rentiere tragen eine Sonnenbrille. Eines trägt keine. Tippt es an.', context);
  const state = {done: false}; const choices = node('div', 'wk-early__reindeer');
  [['A', 'sunglasses'], ['B', 'sunglasses'], ['C', 'different'], ['D', 'sunglasses']].forEach(([label, kind]) => {
    const choice = button('', 'reindeer', (event) => {
      if (kind !== 'different') return note(root, 'Dieses Rentier trägt eine Sonnenbrille.');
      event.currentTarget.disabled = true; finish(context, '002', state); note(root, 'Gefunden: Rentier C trägt keine Sonnenbrille.', true);
    }, {option: kind});
    choice.setAttribute('aria-label', `Rentier ${label}`);
    const face = node('span', 'wk-early__reindeer-face', '🦌'); face.append(node('span', 'wk-early__reindeer-label', label)); choice.append(face);
    if (kind === 'sunglasses') { const glasses = node('span', 'wk-early__glasses', '🕶️'); glasses.dataset.glasses = label; glasses.setAttribute('aria-hidden', 'true'); choice.append(glasses); }
    choices.append(choice);
  });
  root.append(choices); return () => cleanup(root);
}

function render003(container, context) {
  const root = shell(container, '003', 'Das kurze Rätsel', 'Was wird nass, während es andere Dinge trocknet?', context);
  const state = {done: false};
  root.append(button('Lösung anzeigen', 'solution', () => { finish(context, '003', state); note(root, 'Ein Handtuch.', true); }));
  return () => cleanup(root);
}

function render004(container, context) {
  const root = shell(container, '004', 'Erkennst du das Lied?', 'Spielt den kurzen Ausschnitt nur ab, wenn ihr möchtet. Wählt danach den Titel.', context);
  const state = {done: false, audioContext: null};
  root.append(button('▶ Ausschnitt abspielen', 'audio', () => playJingleBells(state, root, context)), button('Alternative ohne Ton: Bilderrätsel öffnen', 'silent-alternative', () => note(root, '🎄 + 🔔 + 🎶 = ein Weihnachtslied.')));
  const choices = node('div', 'wk-early__choices');
  [['winterlied', 'Jingle Bells'], ['tannenbaum', 'O Tannenbaum'], ['gloeckchen', 'Kling, Glöckchen']].forEach(([value, label]) => choices.append(button(label, 'song-choice', (event) => {
    if (value !== 'winterlied') return note(root, 'Noch einmal zuhören oder das Bilderrätsel nutzen.');
    event.currentTarget.disabled = true; finish(context, '004', state); note(root, 'Richtig ausgewählt.', true);
  }, {choice: value})));
  root.append(choices); return () => cleanup(root);
}

function render005(container, context) {
  const root = shell(container, '005', 'Wähle die Pointe', 'Was macht ein Schneemann im Sommer?', context);
  const state = {done: false}; const choices = node('div', 'wk-early__choices');
  [['kuehlschrank', 'Er macht Urlaub im Kühlschrank!'], ['strand', 'Er fährt an den Strand.'], ['schule', 'Er geht zur Schule.']].forEach(([value, label]) => choices.append(button(label, 'punchline', () => {
    if (value !== 'kuehlschrank') return note(root, 'Fast! Welche Antwort ist am lustigsten?');
    finish(context, '005', state); note(root, label, true);
  }, {choice: value})));
  root.append(choices); return () => cleanup(root);
}

function render006(container, context) {
  const root = shell(container, '006', 'Emoji-Rätsel', 'Tippt die drei Rätsel an und sprecht die Lösungen gemeinsam aus.', context);
  const state = {done: false}; const solved = new Set(); const puzzles = node('div', 'wk-early__puzzles');
  [['home-alone', '🏠👦🎄', 'Kevin – Allein zu Haus'], ['snowman', '⛄☀️', 'Schneemann im Sommer'], ['winter', '❄️🧤', 'Winterkleidung']].forEach(([id, emojis, solution]) => puzzles.append(button(emojis, 'emoji', () => {
    if (solved.has(id)) return; solved.add(id); note(root, `${emojis} = ${solution}`);
    if (solved.size === 3) { finish(context, '006', state); note(root, 'Alle Emoji-Rätsel gelöst.', true); }
  }, {puzzle: id})));
  root.append(puzzles); return () => cleanup(root);
}

function render007(container, context) {
  const root = shell(container, '007', 'Wer hat den Keks genommen?', 'Drei Figuren sagen: Lina: „Ich war es nicht.“ Ben: „Mia war es.“ Mia: „Ben lügt.“ Nur eine Aussage stimmt.', context);
  const state = {done: false}; const choices = node('div', 'wk-early__choices');
  [['lina', 'Lina'], ['ben', 'Ben'], ['mia', 'Mia']].forEach(([value, label]) => choices.append(button(label, 'logic-choice', () => {
    if (value !== 'lina') return note(root, 'Prüft: Nur eine Aussage darf stimmen.');
    finish(context, '007', state); note(root, 'Lina war es. Lina lügt. Ben sagt die Wahrheit, Mia sagt die Unwahrheit.', true);
  }, {choice: value})));
  root.append(choices); return () => cleanup(root);
}

function render008(container, context) {
  const root = shell(container, '008', 'Bewegungs-Duell', 'Stimmt ab: zehn Sekunden wie ein Pinguin gehen oder als Rentier stillstehen. Wer möchte, macht mit; alle anderen schauen zu. Hände gehen auch.', context);
  const state = {done: false, running: false, timer: null, remaining: 10};
  const timer = node('strong', 'wk-early__timer', '10'); timer.setAttribute('aria-live', 'polite'); root.append(node('p', 'wk-early__timer-label', 'Noch '), timer, node('span', '', ' Sekunden'));
  const start = (label) => {
    if (state.running || state.done) return;
    state.running = true; state.remaining = 10; timer.textContent = '10';
    state.timer = globalThis.setInterval?.(() => {
      state.remaining -= 1; timer.textContent = String(Math.max(0, state.remaining));
      if (state.remaining <= 0) {
        globalThis.clearInterval?.(state.timer); state.timer = null; state.running = false;
        finish(context, '008', state); note(root, `Fertig: ${label}. Danke fürs Mitmachen oder Zuschauen.`, true);
      }
    }, 1000);
    note(root, `Die zehn Sekunden laufen: ${label}.`);
  };
  onCleanup(root, () => { if (state.timer) globalThis.clearInterval?.(state.timer); state.timer = null; });
  const choices = node('div', 'wk-early__choices');
  [['penguin', '🐧 Pinguin gehen'], ['reindeer', '🦌 Rentier stillstehen'], ['hands', '✋ Alternative: Bewegungen mit den Händen']].forEach(([value, label]) => choices.append(button(label, 'movement', () => start(label), {movement: value})));
  root.append(choices); return () => cleanup(root);
}

export const episodes = [
  ['001', 'Was ist im Paket?', render001], ['002', 'Finde das Rentier', render002], ['003', 'Das kurze Rätsel', render003], ['004', 'Erkennst du das Lied?', render004],
  ['005', 'Wähle die Pointe', render005], ['006', 'Emoji-Rätsel', render006], ['007', 'Wer hat den Keks genommen?', render007], ['008', 'Bewegungs-Duell', render008],
].map(([id, title, render]) => ({id, title, render}));

if (episodes.length !== TASK_IDS.length) throw new Error('Early episode count changed unexpectedly');
