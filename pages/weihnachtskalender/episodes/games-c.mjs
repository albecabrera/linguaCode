const reducedMotion = (settings) => Boolean(settings?.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

function make(documentLike, tag, text = '', className = '') {
  const element = documentLike.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function listen(element, type, handler, removals) {
  element.addEventListener(type, handler);
  removals.push(() => element.removeEventListener(type, handler));
}

function button(documentLike, label, data = {}) {
  const element = make(documentLike, 'button', label, 'wk-game-c__button');
  element.type = 'button';
  Object.entries(data).forEach(([key, value]) => { element.dataset[key] = String(value); });
  return element;
}

function frame(container, context, id, title, intro) {
  const documentLike = container.ownerDocument || globalThis.document;
  container.replaceChildren();
  container.className = `wk-game-c wk-game-c--${id}${reducedMotion(context.settings) ? ' wk-game-c--reduced' : ''}`;
  const heading = make(documentLike, 'h2', title, 'wk-game-c__title');
  const copy = make(documentLike, 'p', intro, 'wk-game-c__intro');
  const live = make(documentLike, 'p', '', 'wk-game-c__status'); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  const stage = make(documentLike, 'div', '', 'wk-game-c__stage');
  container.append(heading, copy, stage, live);
  const removals = [];
  let done = false;
  const finish = (stars, score, clue, decision) => {
    if (done) return;
    done = true; context.sound?.('solved'); context.complete?.(clue, decision, {stars, score});
    live.textContent = `Geschafft! ${stars} Stern${stars === 1 ? '' : 'e'} und ${score} Punkte.`;
  };
  return {documentLike, stage, live, removals, finish, cleanup: () => removals.splice(0).forEach((remove) => remove())};
}

function renderDance(container, context) {
  const ui = frame(container, context, '009', 'Weihnachts-Dance-Challenge', 'Folgt den sichtbaren Takten: Wählt die passende Bewegung, sobald der Stern pulsiert. Körper, Hände oder Tippen sind gleichwertig – niemand muss vortanzen.');
  const moves = [['floeckchen', '❄️', 'Arme schweben'], ['rentier', '🦌', 'zweimal klopfen'], ['wichtel', '🎁', 'kreis zeichnen'], ['glocke', '🔔', 'einmal klatschen']];
  const phaseList = make(ui.documentLike, 'ol', '', 'wk-game-c__phases');
  [['Auftakt', 'langsam'], ['Winterbeat', 'mittelschnell'], ['Finale', 'gemeinsam']].forEach(([name, tempo], index) => { const item = make(ui.documentLike, 'li', '', 'wk-game-c__phase'); item.dataset.phase = String(index + 1); item.append(make(ui.documentLike, 'strong', `${index + 1}. ${name}`), make(ui.documentLike, 'span', `Tempo: ${tempo}`)); phaseList.append(item); });
  const figure = make(ui.documentLike, 'div', '🕺', 'wk-game-c__figure'); figure.setAttribute('aria-label', 'Animierte Tanzfigur');
  const cue = make(ui.documentLike, 'div', 'Bereit für den Takt', 'wk-game-c__cue'); cue.setAttribute('aria-live', 'polite');
  const progress = make(ui.documentLike, 'p', 'Fortschritt: 0/9', 'wk-game-c__dance-progress'); progress.dataset.danceProgress = '0/9';
  const start = button(ui.documentLike, context.settings?.untimed ? 'Ohne Zeitdruck starten' : 'Challenge starten', {start: 'dance'});
  const timer = make(ui.documentLike, 'p', context.settings?.untimed ? 'Zeitfreie Variante' : '2:30 Minuten', 'wk-game-c__timer');
  const controls = make(ui.documentLike, 'div', '', 'wk-game-c__rhythm-controls');
  const random = typeof context.random === 'function' ? context.random : Math.random;
  const sequence = Array.from({length: 9}, (_, index) => moves[Math.floor(Math.min(.999999, Math.max(0, random())) * moves.length)][0]);
  let current = 0; let interval; let seconds = 150; let started = false;
  moves.forEach(([value, symbol, label]) => { const choice = button(ui.documentLike, `${symbol} ${label}`, {rhythm: value}); choice.disabled = true; controls.append(choice); listen(choice, 'click', () => { if (!started) return; if (value !== sequence[current]) { ui.live.textContent = 'Fast – wartet auf den leuchtenden Takt.'; figure.classList?.remove?.('is-dancing'); return; } figure.classList?.add?.('is-dancing'); current += 1; progress.dataset.danceProgress = `${current}/9`; progress.textContent = `Fortschritt: ${current}/9 · Treffer`; ui.live.textContent = `Richtig! ${current < 9 ? 'Nächster Takt folgt.' : 'Die Folge sitzt!'}`; if (current < 9) showCue(); if (current === 9) { controls.querySelectorAll?.('button').forEach((item) => { item.disabled = true; }); ui.finish(3, 900, 'stern-009', {sequence: sequence.join('-')}); } }, ui.removals); });
  ui.stage.append(phaseList, figure, cue, progress, timer, start, controls);
  const showCue = () => { const move = moves.find((item) => item[0] === sequence[current]); cue.textContent = `Takt ${current + 1}/9: ${move[1]} ${move[2]}`; cue.dataset.active = move[0]; figure.textContent = move[1]; };
  listen(start, 'click', () => { if (started) return; started = true; start.disabled = true; controls.querySelectorAll?.('button').forEach((item) => { item.disabled = false; }); showCue(); ui.live.textContent = 'Der Stern pulsiert – wählt die passende Bewegung.'; if (!context.settings?.untimed) { seconds = 120 + Math.floor(Math.min(.999999, Math.max(0, random())) * 61); interval = globalThis.setInterval?.(() => { seconds -= 1; timer.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} übrig`; if (seconds <= 0) { globalThis.clearInterval?.(interval); interval = undefined; controls.querySelectorAll?.('button').forEach((item) => { item.disabled = true; }); ui.live.textContent = 'Die Zeit ist vorbei. Ihr könnt die Bewegungen ohne Wertung nachmachen.'; } }, 1000); } }, ui.removals);
  listen(container, 'keydown', (event) => { if ((event.key === 'Enter' || event.key === ' ') && !started) { event.preventDefault?.(); start.click(); } }, ui.removals);
  ui.removals.push(() => { if (interval) globalThis.clearInterval?.(interval); });
  return ui.cleanup;
}

function renderCode(container, context) {
  const ui = frame(container, context, '010', 'Der geheime Wichtelcode', 'Dreht das Caesar-Rad durch drei Stufen. Jede Stufe prüft einen echten Buchstaben und erklärt, wie viele Stellen verschoben werden.');
  const levels = [['K', 'H', 3], ['Z', 'V', 4], ['U', 'P', 5]];
  const levelButtons = make(ui.documentLike, 'div', '', 'wk-game-c__levels');
  const wheel = make(ui.documentLike, 'div', 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z', 'wk-game-c__wheel'); wheel.setAttribute('aria-label', 'Caesar-Rad mit Buchstaben');
  const prompt = make(ui.documentLike, 'p', 'Wähle eine Stufe und entschlüssele den angezeigten Buchstaben.', 'wk-game-c__prompt');
  const letters = make(ui.documentLike, 'div', '', 'wk-game-c__letters');
  const start = button(ui.documentLike, 'Code-Rad öffnen', {startCode: 'true'}); ui.stage.append(start, wheel, prompt, levelButtons, letters);
  let solved = 0; let active = null;
  levels.forEach(([encoded, answer, shift], index) => { const level = button(ui.documentLike, `Stufe ${index + 1}`, {level: String(index + 1)}); levelButtons.append(level); listen(level, 'click', () => { active = index; prompt.textContent = `Stufe ${index + 1}: ${encoded} ist um ${shift} Stellen verschoben. Wählt den Klartext.`; letters.replaceChildren(); [answer, encoded, 'M'].forEach((letter) => { const choice = button(ui.documentLike, letter, {letter}); letters.append(choice); listen(choice, 'click', () => { if (letter === answer && !level.disabled) { level.disabled = true; solved += 1; ui.live.textContent = `Stufe ${solved}/3 gelöst.`; if (solved === levels.length) ui.finish(3, 300, 'stern-010', {levels: solved}); } else ui.live.textContent = 'Noch einmal am Rad prüfen.'; }, ui.removals); }); }, ui.removals); });
  start.disabled = false; listen(start, 'click', () => { start.disabled = true; levelButtons.firstChild?.focus?.(); ui.live.textContent = 'Das Rad ist bereit. Beginnt mit Stufe 1.'; }, ui.removals);
  return ui.cleanup;
}

function renderExperiment(container, context) {
  const ui = frame(container, context, '011', 'Magisches Winterexperiment', 'Stellt zuerst eine Hypothese auf, beobachtet danach die Simulation und prüft eure Vermutung mit drei Quizfragen.');
  const hypothesis = make(ui.documentLike, 'div', '', 'wk-game-c__hypotheses');
  const hypotheses = [['warm', 'Vermutung: Wärme lässt Eis schneller schmelzen.'], ['gleich', 'Vermutung: Eis schmilzt überall gleich schnell.']];
  let chosen = false; let simulated = false; let answered = 0;
  hypotheses.forEach(([value, label]) => { const choice = button(ui.documentLike, label, {hypothesis: value}); hypothesis.append(choice); listen(choice, 'click', () => { chosen = true; hypothesis.querySelectorAll?.('button').forEach((item) => { item.disabled = true; }); ui.live.textContent = 'Hypothese notiert. Jetzt die Simulation starten.'; }, ui.removals); });
  const simulation = make(ui.documentLike, 'div', '🧊  kalt   💧  warm', 'wk-game-c__simulation'); const simulate = button(ui.documentLike, 'Simulation starten', {simulate: 'true'}); simulate.disabled = true;
  const quiz = make(ui.documentLike, 'div', '', 'wk-game-c__quiz');
  [['Was schmilzt schneller?', 'warm'], ['Was bleibt bei Kälte länger fest?', 'kalt'], ['Was ist eine faire Beobachtung?', 'messen']].forEach(([question, answer], index) => { const row = make(ui.documentLike, 'div', '', 'wk-game-c__question'); row.append(make(ui.documentLike, 'strong', `${index + 1}. ${question}`)); [answer, 'raten'].forEach((value) => { const item = button(ui.documentLike, value, {quiz: `${index}-${value}`}); row.append(item); listen(item, 'click', () => { if (!simulated || item.disabled) return; if (value !== answer) { ui.live.textContent = 'Noch einmal überlegen: Was zeigt die Beobachtung wirklich?'; return; } item.disabled = true; answered += 1; ui.live.textContent = `Beobachtung ${answered}/3 festgehalten.`; if (answered === 3) ui.finish(3, 300, 'stern-011', {hypothesis: 'warm', observations: answered}); }, ui.removals); }); quiz.append(row); });
  ui.stage.append(hypothesis, simulation, simulate, quiz);
  listen(simulate, 'click', () => { if (!chosen) return; simulated = true; simulate.disabled = true; simulation.textContent = '🧊  langsam   💧  schnell'; ui.live.textContent = 'Simulation beendet: Wärme beschleunigt das Schmelzen. Beantwortet die Fragen.'; quiz.querySelectorAll?.('button').forEach((item) => { item.disabled = false; }); }, ui.removals);
  hypothesis.querySelectorAll?.('button').forEach((item) => listen(item, 'click', () => { simulate.disabled = false; }, ui.removals));
  return ui.cleanup;
}

function renderEagle(container, context) {
  const ui = frame(container, context, '012', 'Adlerauge im Winterdorf', 'Im Wimmelbild sind zwölf Dinge versteckt. Klicke die gezeichneten Gegenstände an – ihre Namen werden erst nach dem Fund genannt. Die Lupe vergrößert den Bildausschnitt sichtbar.');
  const scene = make(ui.documentLike, 'div', '', 'wk-game-c__scene'); scene.setAttribute('aria-label', 'Wimmelbild eines verschneiten Weihnachtsdorfs');
  const loupe = make(ui.documentLike, 'div', '🔍', 'wk-game-c__loupe'); loupe.setAttribute('aria-hidden', 'true');
  const magnifier = make(ui.documentLike, 'p', 'Lupe: aus – aktiviere sie für einen vergrößerten Bildausschnitt.', 'wk-game-c__magnifier');
  const hint = button(ui.documentLike, 'Visuellen Hinweis anzeigen', {hint: 'true'});
  const objects = [['Stern', '✦', '12%', '18%'], ['Glocke', '🔔', '34%', '22%'], ['Schal', '🧣', '76%', '20%'], ['Laterne', '🏮', '18%', '62%'], ['Tasse', '☕', '58%', '70%'], ['Schneeball', '⚪', '84%', '72%'], ['Brief', '✉', '66%', '12%'], ['Eiszapfen', '❄', '45%', '86%'], ['Schlitten', '🛷', '8%', '80%'], ['Zimtstern', '★', '88%', '38%'], ['Mütze', '🧢', '28%', '42%'], ['Feder', '🪶', '52%', '35%']];
  const found = new Set();
  scene.append(loupe);
  objects.forEach(([name, symbol, left, top], index) => { const item = button(ui.documentLike, symbol, {object: String(index + 1)}); item.setAttribute('aria-label', `Verstecktes Objekt ${index + 1}: ${name}`); item.style.left = left; item.style.top = top; item.dataset.name = name; scene.append(item); listen(item, 'click', () => { if (found.has(index)) return; found.add(index); item.disabled = true; item.classList?.add('is-found'); loupe.textContent = symbol; loupe.style.left = left; loupe.style.top = top; ui.live.textContent = `${name} gefunden (${found.size}/10 nötig).`; if (found.size >= 10) ui.finish(3, found.size * 10, 'stern-012', {found: [...found].map((value) => objects[value][0])}); }, ui.removals); });
  const activateLoupe = button(ui.documentLike, 'Lupe aktivieren', {loupe: 'true'});
  ui.stage.append(scene, magnifier, activateLoupe, hint);
  listen(activateLoupe, 'click', () => { scene.classList?.add('is-zoomed'); activateLoupe.disabled = true; magnifier.textContent = 'Lupe: aktiv – der Bildausschnitt ist jetzt vergrößert.'; ui.live.textContent = 'Bewege den Blick über die Szene und suche nach kleinen Formen.'; }, ui.removals);
  listen(hint, 'click', () => { const target = scene.querySelector?.('[data-object="2"]'); target?.classList?.add('is-hint'); magnifier.textContent = 'Hinweis: Suche oben am Baum nach einem runden Glitzern.'; ui.live.textContent = 'Ein Gegenstand glitzert kurz – finde ihn selbst.'; }, ui.removals);
  return ui.cleanup;
}

export const missions = [
  {id: '009', title: 'Weihnachts-Dance-Challenge', render: renderDance},
  {id: '010', title: 'Der geheime Wichtelcode', render: renderCode},
  {id: '011', title: 'Magisches Winterexperiment', render: renderExperiment},
  {id: '012', title: 'Adlerauge', render: renderEagle},
];
