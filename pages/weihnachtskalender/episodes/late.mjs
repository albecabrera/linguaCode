const SOLUTIONS = {
  '009': 'Der Begriff wird zufällig ausgewählt. Eine freiwillige Person oder die Lehrkraft zeichnet; niemand muss allein mitmachen.',
  '010': 'Richtig sind: Schnee enthält gefrorenes Wasser: Ja. Eisbären leben in der Arktis: Ja. Jeder Schnee ist gleich schwer: Nein.',
  '011': 'Das Geräusch ist eine Glocke. Ohne Ton hilft der gezeichnete Bildausschnitt.',
  '012': 'Die drei Antworten sind: 12, Pinguin und Schneeflocke. Dafür erscheinen drei Schmuckstücke.',
  '013': 'Jedes Rad wählt zufällig einen Satzteil. Das Beispiel entsteht nur bei passenden Zufallswerten.',
  '014': 'Die Challenge läuft genau zehn Sekunden. Danach endet der Countdown und die Klasse beendet sie gemeinsam.',
  '015': 'Die Satzanfänge laden zu freiwilligen, freundlichen Rückmeldungen ein. Niemand muss eine Person nennen.',
  '016': 'Nach drei Quizantworten setzt die Klasse die gesammelten Sternstücke zusammen. Der Baum leuchtet.'
};

const has = (progress, id) => Array.isArray(progress?.completed) && progress.completed.includes(id);
const reduced = (settings) => Boolean(settings?.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const nowMs = (context) => { const value = typeof context.now === 'function' ? context.now() : context.now; return value instanceof Date ? value.getTime() : Number(value ?? Date.now()); };
function node(documentLike, tag, text = '') { const item = documentLike.createElement(tag); if (text) item.textContent = text; return item; }
function button(documentLike, label, attributes = {}) { const item = node(documentLike, 'button', label); item.type = 'button'; for (const [name, value] of Object.entries(attributes)) item.setAttribute(name, value); return item; }
function base(container, context, id, title, story) {
  const documentLike = container.ownerDocument || globalThis.document;
  container.replaceChildren(); container.className = `wk-late wk-late--${id}`; if (reduced(context.settings)) container.classList.add('wk-late--reduced');
  const header = node(documentLike, 'header'); header.className = 'wk-late__header';
  const eyebrow = node(documentLike, 'p', `STERNSTÜCK ${id} · DER VERSCHWUNDENE STERN`); eyebrow.className = 'wk-late__eyebrow';
  const heading = node(documentLike, 'h1', title); heading.className = 'wk-late__title';
  const intro = node(documentLike, 'p', `${story} Nach dem Abschluss erhält die Klasse ein Sternstück.`); intro.className = 'wk-late__story'; header.append(eyebrow, heading, intro);
  if (context.settings?.className) { const className = node(documentLike, 'p', `Klasse ${context.settings.className}`); className.className = 'wk-late__class-name'; header.append(className); }
  const scene = node(documentLike, 'section'); scene.className = 'wk-late__scene'; scene.setAttribute('aria-label', 'Klassenraum mit Sternenspur');
  const room = node(documentLike, 'div'); room.className = 'wk-late__room';
  const window = node(documentLike, 'div', '❄'); window.className = 'wk-late__window'; const board = node(documentLike, 'div', 'WEIHNACHTS-WHITEBOARD'); board.className = 'wk-late__board'; const desk = node(documentLike, 'div', 'LEHRERPULT'); desk.className = 'wk-late__desk'; const portal = node(documentLike, 'div', '✦'); portal.className = 'wk-late__portal'; room.append(window, board, desk, portal); scene.append(room);
  if (context.settings?.media) { const source = String(context.settings.media); const media = node(documentLike, source.startsWith('data:video') ? 'video' : source.startsWith('data:audio') ? 'audio' : 'img'); media.src = source; media.className = 'wk-late__custom-media'; media.setAttribute('aria-label', 'Eigenes Klassenraum-Medium'); if (media.tagName === 'VIDEO' || media.tagName === 'AUDIO') media.controls = true; scene.append(media); }
  const panel = node(documentLike, 'section'); panel.className = 'wk-late__panel'; const controls = node(documentLike, 'div'); controls.className = 'wk-late__controls'; const live = node(documentLike, 'p'); live.className = 'wk-late__live'; live.setAttribute('aria-live', 'polite'); panel.append(controls, live);
  if (context.teacherMode) { const details = node(documentLike, 'details'); details.append(node(documentLike, 'summary', 'Lösung für die Lehrkraft anzeigen'), node(documentLike, 'p', SOLUTIONS[id])); panel.append(details); }
  container.append(header, scene, panel);
  const listeners = []; const timers = [];
  const listen = (item, type, handler) => { item.addEventListener(type, handler); listeners.push(() => item.removeEventListener(type, handler)); };
  const feedback = (message, success = false) => { live.textContent = message; live.classList.toggle('wk-late__live--success', success); };
  const stopTimers = () => timers.splice(0).forEach((item) => clearInterval(item));
  const finish = (state) => { if (state.done) return; state.done = true; stopTimers(); context.sound?.('solved'); context.complete?.(`stern-${id}`); };
  return {documentLike, controls, feedback, listen, timer: (id) => timers.push(id), cleanup: () => { stopTimers(); listeners.splice(0).forEach((remove) => remove()); }, state: {done: has(context.progress, id)}, finish};
}
function action(ui, label, data, value = 'true') { const item = button(ui.documentLike, label, {[`data-${data}`]: value}); ui.controls.append(item); return item; }
function drawCanvas(canvas, context) { const drawing = canvas.getContext?.('2d'); if (!drawing) return; drawing.beginPath(); drawing.moveTo(context.clientX ?? 0, context.clientY ?? 0); drawing.lineTo(context.clientX ?? 0, context.clientY ?? 0); drawing.stroke(); }
function playBell(context) { context.sound?.('clue'); try { const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AudioContext) return; const audio = new AudioContext(); const gain = audio.createGain(); gain.gain.value = 0.04; gain.connect(audio.destination); [784, 1175].forEach((frequency, index) => { const oscillator = audio.createOscillator(); oscillator.type = 'sine'; oscillator.frequency.value = frequency; oscillator.connect(gain); oscillator.start(audio.currentTime + index * 0.08); oscillator.stop(audio.currentTime + index * 0.08 + 0.45); }); globalThis.setTimeout?.(() => audio.close?.(), 700); } catch { /* Audio remains optional. */ } }

function render009(container, context) {
  const ui = base(container, context, '009', 'Zeichnen und raten', 'Ein einfacher Begriff erscheint nur als geheime Zeichenhilfe. Eine freiwillige Person oder die Lehrkraft zeichnet ihn am Smartboard.');
  const words = ['Schneemann', 'Stern', 'Pinguin', 'Geschenk']; const word = words[Math.floor((context.random?.() ?? Math.random()) * words.length)];
  const canvas = node(ui.documentLike, 'canvas'); canvas.className = 'wk-late__drawing'; canvas.width = 600; canvas.height = 260; canvas.setAttribute('aria-label', 'Freie Zeichenfläche für die Klasse'); ui.controls.append(canvas);
  const countdown = node(ui.documentLike, 'p', 'Noch nicht gestartet · 30 Sekunden'); countdown.className = 'wk-late__countdown'; countdown.setAttribute('data-drawing-countdown', 'true'); ui.controls.append(countdown);
  const start = action(ui, '30 Sekunden starten', 'start-drawing'); const finish = action(ui, 'Zeichnung fertig – gemeinsam auflösen', 'finish-drawing'); finish.disabled = true; const teacher = action(ui, 'Variante: Lehrkraft zeichnet', 'teacher-drawing'); let deadline; let timer;
  const draw = (event) => { if (deadline === undefined) return; drawCanvas(canvas, event); };
  ui.listen(canvas, 'pointerdown', draw); ui.listen(canvas, 'pointermove', draw); ui.listen(canvas, 'pointerup', () => {});
  const update = () => { const remaining = Math.max(0, Math.ceil((deadline - nowMs(context)) / 1000)); countdown.textContent = remaining ? `Noch ${remaining} Sekunden` : 'Zeit ist abgelaufen'; if (!remaining) { clearInterval(timer); finish.disabled = false; ui.feedback('Die 30 Sekunden sind vorbei. Die Klasse löst gemeinsam auf.'); } };
  ui.listen(start, 'click', () => { deadline = nowMs(context) + 30000; start.disabled = true; finish.disabled = false; update(); timer = setInterval(update, 1000); ui.timer(timer); ui.feedback('Die Zeichenzeit läuft. Alle dürfen gemeinsam raten.'); });
  ui.listen(teacher, 'click', () => { finish.disabled = false; ui.feedback('Die Lehrkraft zeichnet. Die Klasse rät gemeinsam.'); });
  ui.listen(finish, 'click', () => { ui.feedback(`Auflösung: ${word}. Ein Sternstück ist gefunden.`, true); ui.finish(ui.state); }); return ui.cleanup;
}
function render010(container, context) {
  const ui = base(container, context, '010', 'Stimmt das?', 'Entscheidet gemeinsam mit Ja oder Nein. Nach jeder Antwort bleibt die Erklärung sichtbar.');
  const statements = [['Schnee kann Wasser enthalten.', true, 'Ja: Schnee besteht aus gefrorenem Wasser.'], ['Eisbären leben in der Arktis.', true, 'Ja: Eisbären leben rund um das arktische Meer.'], ['Jeder Schnee ist gleich schwer.', false, 'Nein: Feuchter Schnee ist meist schwerer als lockerer Pulverschnee.']]; let answered = 0;
  const explanations = node(ui.documentLike, 'div'); explanations.className = 'wk-late__explanations'; ui.controls.append(explanations);
  statements.forEach(([text, correct, explanation], index) => { ui.controls.append(node(ui.documentLike, 'p', `${index + 1}. ${text}`)); const choices = []; for (const [label, value] of [['Ja', true], ['Nein', false]]) { const item = action(ui, label, 'answer', `${index}-${value}`); choices.push(item); ui.listen(item, 'click', () => { if (choices.some((choice) => choice.disabled)) return; choices.forEach((choice) => { choice.disabled = true; }); answered += 1; const result = node(ui.documentLike, 'p', value === correct ? `Antwort ${index + 1}: ${explanation}` : `Antwort ${index + 1}: Nicht ganz. ${explanation}`); explanations.append(result); ui.feedback(result.textContent); if (answered === statements.length) { ui.feedback('Alle drei Aussagen sind geprüft. Ein Sternstück ist gefunden.', true); ui.finish(ui.state); } }); } }); return ui.cleanup;
}
function render011(container, context) {
  const ui = base(container, context, '011', 'Was hörst du?', 'Spielt ein kurzes Geräusch ab und wählt das passende Bild. Ohne Ton gibt es einen echten Bildausschnitt als Alternative.');
  const play = action(ui, 'Geräusch abspielen', 'play-sound'); const alternative = action(ui, 'Ohne Ton: Bildausschnitt ansehen', 'no-sound');
  const crop = node(ui.documentLike, 'canvas'); crop.className = 'wk-late__crop'; crop.width = 320; crop.height = 180; crop.setAttribute('data-crop-preview', 'bell'); crop.setAttribute('aria-label', 'Bildausschnitt mit einer Glocke'); const cropContext = crop.getContext?.('2d'); cropContext?.fillRect(0, 0, 320, 180); cropContext?.fillRect(130, 35, 60, 100); crop.hidden = true; ui.controls.append(crop);
  ui.listen(play, 'click', () => { playBell(context); ui.feedback('Klingeling! Was könnte das sein?'); }); ui.listen(alternative, 'click', () => { crop.hidden = false; ui.feedback('Der Bildausschnitt zeigt eine Glocke.'); });
  [['snow', '❄ Schnee'], ['bell', '🔔 Glocke'], ['boots', '🥾 Stiefel']].forEach(([value, label]) => { const item = action(ui, label, 'heard-option', value); ui.listen(item, 'click', () => { ui.feedback(value === 'bell' ? 'Richtig: Es ist eine Glocke. Ein Sternstück ist gefunden.' : 'Noch einmal hinhören oder den Bildausschnitt nutzen.'); if (value === 'bell') ui.finish(ui.state); }); }); return ui.cleanup;
}
function render012(container, context) {
  const ui = base(container, context, '012', 'Schmücke den Baum', 'Beantwortet drei kurze Fragen. Für jede richtige Antwort erscheint ein Schmuckstück am digitalen Baum.');
  const questions = [['Wie viele Monate hat ein Jahr?', '12', ['12', '24', '6']], ['Welches Tier lebt am Südpol?', 'Pinguin', ['Fuchs', 'Pinguin', 'Kamel']], ['Was fällt im Winter vom Himmel?', 'Schneeflocke', ['Schneeflocke', 'Sonnenstrahl', 'Blatt']]]; let solved = 0;
  const tree = node(ui.documentLike, 'p', '🎄 Baum: '); tree.className = 'wk-late__tree'; ui.controls.append(tree);
  questions.forEach(([question, answer, choices], index) => { ui.controls.append(node(ui.documentLike, 'p', `${index + 1}. ${question}`)); choices.forEach((choice) => { const item = action(ui, choice, 'quiz-answer', `${index}-${choice}`); ui.listen(item, 'click', () => { if (item.disabled) return; item.disabled = true; if (choice === answer) { solved += 1; const ornament = node(ui.documentLike, 'span', ' ✦'); ornament.setAttribute('data-ornament', String(solved)); tree.append(ornament); ui.feedback(`Richtig. Schmuckstück ${solved}/3 hängt am Baum.`); } else ui.feedback('Noch nicht. Die Frage bleibt offen.'); if (solved === questions.length) { ui.feedback('Der Baum ist geschmückt. Ein Sternstück ist gefunden.', true); ui.finish(ui.state); } }); }); }); return ui.cleanup;
}
function render013(container, context) {
  const ui = base(container, context, '013', 'Der Quatsch-Satz', 'Drei digitale Räder wählen Wer, Was und Wo. Jedes Rad wählt zufällig einen Satzteil.');
  const sets = [['Ein Rentier', 'Ein Pinguin', 'Ein Wichtel'], ['tanzt', 'liest', 'jongliert'], ['in der Turnhalle', 'auf dem Mond', 'im Kühlschrank']]; const picked = Array(3).fill(null); const output = node(ui.documentLike, 'p', 'Dreht alle drei Räder.'); output.className = 'wk-late__sentence'; ui.controls.append(output);
  sets.forEach((values, index) => { const item = action(ui, `Rad ${index + 1} drehen`, 'wheel', String(index)); ui.listen(item, 'click', () => { const random = Math.min(0.999999, Math.max(0, context.random?.() ?? Math.random())); picked[index] = values[Math.floor(random * values.length)]; item.disabled = true; output.textContent = `${picked[0] || '…'} ${picked[1] || '…'} ${picked[2] || '…'}.`; ui.feedback(`Rad ${index + 1} steht. Noch ${picked.filter((value) => value === null).length} Rad/Räder.`); if (picked.every((value) => value !== null)) { ui.feedback('Der Quatsch-Satz ist fertig. Ein Sternstück ist gefunden.', true); ui.finish(ui.state); } }); }); return ui.cleanup;
}
function render014(container, context) {
  const ui = base(container, context, '014', 'Zehn-Sekunden-Challenge', 'Zeigt das Thema und nennt gemeinsam möglichst viele passende Dinge.');
  ui.controls.append(node(ui.documentLike, 'p', 'Thema: Was kann man im Winter draußen machen?')); const countdown = node(ui.documentLike, 'p', 'Bereit · 10 Sekunden'); countdown.className = 'wk-late__countdown'; countdown.setAttribute('data-challenge-countdown', 'true'); ui.controls.append(countdown); const start = action(ui, '10 Sekunden starten', 'start-challenge'); const finish = action(ui, 'Challenge gemeinsam beenden', 'finish-challenge'); finish.disabled = true; let deadline; let timer;
  const update = () => { const remaining = Math.max(0, Math.ceil((deadline - nowMs(context)) / 1000)); countdown.textContent = remaining ? `${remaining} Sekunden` : 'Zeit ist abgelaufen'; if (!remaining) { clearInterval(timer); timer = undefined; finish.disabled = false; ui.feedback('Zeit ist abgelaufen. Beendet die Challenge gemeinsam.'); } };
  ui.listen(start, 'click', () => { deadline = nowMs(context) + 10000; start.disabled = true; finish.disabled = false; update(); timer = setInterval(update, 1000); ui.timer(timer); ui.feedback('Die zehn Sekunden laufen – sammelt Ideen!'); });
  ui.listen(finish, 'click', () => { ui.feedback('Stark gesammelt! Ein Sternstück ist gefunden.', true); ui.finish(ui.state); }); return ui.cleanup;
}
function render015(container, context) {
  const ui = base(container, context, '015', 'Ein netter Moment', 'Wählt einen freundlichen Satzanfang. Wer möchte, ergänzt ihn. Niemand muss eine bestimmte Person auswählen.');
  ['Danke, dass du …', 'Ich fand gut, dass …'].forEach((starter) => { const item = action(ui, starter, 'starter', starter); ui.listen(item, 'click', () => ui.feedback(`Satzanfang: „${starter}“ Ergänzt ihn nur, wenn ihr möchtet.`)); }); const finish = action(ui, 'Fertig – Sternstück nehmen', 'finish-kindness'); ui.listen(finish, 'click', () => { ui.feedback('Ein netter Moment für die Klasse. Ein Sternstück ist gefunden.', true); ui.finish(ui.state); }); return ui.cleanup;
}
function render016(container, context) {
  const ui = base(container, context, '016', 'Das Sternen-Finale', 'Beantwortet drei Fragen aus den vorherigen Türchen. Danach setzt die Klasse die gesammelten Sternstücke zusammen.');
  const questions = [['Was wird nass und trocknet andere Dinge?', 'Handtuch', ['Handtuch', 'Schnee', 'Stern']], ['Was macht der Schneemann im Sommer?', 'Urlaub im Kühlschrank', ['Er schmilzt sofort', 'Urlaub im Kühlschrank', 'Er baut einen Schneestern']], ['Welche drei Dinge gehören zum Quatsch-Satz?', 'Wer · Was · Wo', ['Wer · Was · Wo', 'Nur Wer', 'Nur Wo']]]; let solved = 0;
  questions.forEach(([question, answer, choices], index) => { ui.controls.append(node(ui.documentLike, 'p', `${index + 1}. ${question}`)); choices.forEach((choice) => { const item = action(ui, choice, 'finale-answer', `${index}-${choice}`); ui.listen(item, 'click', () => { if (item.disabled) return; item.disabled = true; if (choice === answer) { solved += 1; ui.feedback(`Richtig: ${answer}. ${solved}/3 Quizfragen.`); } else ui.feedback('Noch nicht. Sucht gemeinsam weiter.'); if (solved === questions.length) { const assemble = action(ui, 'Sternstücke zusammensetzen', 'assemble-stars'); ui.listen(assemble, 'click', () => { const tree = node(ui.documentLike, 'section'); tree.className = 'wk-late__final-tree'; tree.setAttribute('data-final-tree', 'true'); tree.append(node(ui.documentLike, 'h2', '🎄 Der Weihnachtsbaum leuchtet')); const pieces = node(ui.documentLike, 'div'); pieces.className = 'wk-late__star-pieces'; const completed = new Set(context.progress?.completed || []); for (let index = 1; index <= 16; index += 1) { const piece = node(ui.documentLike, 'span', completed.has(String(index).padStart(3, '0')) ? '✦' : '·'); piece.setAttribute('data-star-piece', String(index)); piece.setAttribute('data-collected', completed.has(String(index).padStart(3, '0')) ? 'true' : 'false'); pieces.append(piece); } tree.append(pieces, node(ui.documentLike, 'p', context.settings?.message || 'Danke für euren Zusammenhalt, euren Humor und eure Kreativität.'), node(ui.documentLike, 'p', context.settings?.surpriseLocation ? `Eure Überraschung wartet: ${context.settings.surpriseLocation}` : 'Die Überraschung bleibt noch geheim.')); container.append(tree); ui.feedback('Die Sternstücke leuchten. Der Weihnachtsbaum strahlt!', true); container.classList.add('wk-late--finale'); ui.finish(ui.state); }); } }); }); }); return ui.cleanup;
}

export const episodes = [
  {id: '009', title: 'Zeichnen und raten', render: render009},
  {id: '010', title: 'Stimmt das?', render: render010},
  {id: '011', title: 'Was hörst du?', render: render011},
  {id: '012', title: 'Schmücke den Baum', render: render012},
  {id: '013', title: 'Der Quatsch-Satz', render: render013},
  {id: '014', title: 'Zehn-Sekunden-Challenge', render: render014},
  {id: '015', title: 'Ein netter Moment', render: render015},
  {id: '016', title: 'Das Sternen-Finale', render: render016}
];
