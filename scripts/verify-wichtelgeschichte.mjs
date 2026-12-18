import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const [html, catalog, css] = await Promise.all([
  readFile(join(process.cwd(), 'pages/wichtelgeschichte/index.html'), 'utf8'),
  readFile(join(process.cwd(), 'pages/index.html'), 'utf8'),
  readFile(join(process.cwd(), 'pages/assets/site.css'), 'utf8'),
]);
const audioFiles = ['szene1', 'szene2', 'szene3', 'szene4', 'szene5'].map((n) =>
  readFile(join(process.cwd(), 'pages/wichtelgeschichte/audio', n + '.m4a')).catch(() => null));
const audioBuffers = await Promise.all(audioFiles);
const image = await readFile(join(process.cwd(), 'pages/wichtelgeschichte/bild.jpg')).catch(() => null);

/* Geschichte: alle Szenen im Wortlaut des Smartboard-Screenshots */
for (const phrase of [
  'Kurz vor Weihnachten in der Wichtelwerkstatt',
  'Pip und Lumi packen die letzten Geschenke ein',
  'großes Geschenk <em',
  'Wichtel-Messstreifen',
  'genau 1 m lang',
  'am Ende eine 1',
  'Dazwischen sind Striche, aber keine Zahlen',
  'Jeder braucht eine andere Länge. Beschriftet bitte alle Striche',
  'Und wo sind <em',
]) assert.match(html, new RegExp(phrase), 'story phrase missing: ' + phrase);

/* Fünf Szenen, Vorlesen per Sprachausgabe, deutsch, ohne Übertragung */
assert.equal((html.match(/tag:"Szene \d von 5"/g) || []).length, 5, 'five story scenes');
assert.match(html, /speechSynthesis/);
assert.match(html, /lang = "de-DE"/);
assert.doesNotMatch(html, /fetch\(|XMLHttpRequest|WebSocket/, 'page must not transfer data');
assert.match(html, /Wichtel-Messstreifen[\s\S]*?0,1[\s\S]*?0,5[\s\S]*?0,9/, 'measure strip offers tenth labels');
assert.match(html, /"tick"/);

/* Animation: Kamerafahrt pro Szene, Schneefall, Szenen-Reveal, Marker zu 0,2/0,5, reduced motion */
assert.match(html, /data-cam="1"[\s\S]*data-cam="5"/, 'camera moves per scene');
assert.match(html, /@keyframes fall/, 'snowfall keyframes');
assert.match(html, /@keyframes reveal/, 'scene text reveal');
assert.match(html, /MARKERS[\s\S]*?frac: 0\.2[\s\S]*?frac: 0\.5/, 'animated band markers land at 0.2 and 0.5');
assert.match(html, /prefers-reduced-motion/, 'animations respect reduced motion');

/* Wort-Synchronisation: Zahlen leuchten auf, wenn sie vorgelesen werden */
assert.match(html, /onboundary/, 'word-boundary sync drives highlights');
assert.match(html, /kleines Geschenk <em[^>]*data-n=..0,2..[^>]*>0,2 m Band/, '0,2 wrapped as emphasis in scene 2');
assert.match(html, /großes Geschenk <em[^>]*data-n=..0,5..[^>]*>0,5 m Band/, '0,5 wrapped as emphasis in scene 2');
assert.equal((html.match(/data-n=..0,2../g) || []).length, 2, '0,2 highlighted in scenes 2 and 5');
assert.equal((html.match(/data-n=..0,5../g) || []).length, 2, '0,5 highlighted in scenes 2 and 5');

/* Vollbild fürs Smartboard: Toggle, Fallback-freundlich, vergrößerte Darstellung */
assert.match(html, /requestFullscreen/, 'fullscreen toggle for smartboards');
assert.match(html, /fullscreenchange/, 'fullscreen button label follows state');
assert.match(html, /html:fullscreen/, 'fullscreen typography is enlarged');

/* Katalogkarte mit Bildvorschau */
assert.match(catalog, /wichtelgeschichte\/bild\.jpg/);
assert.match(catalog, /data-subject="Mathematik"><img class="preview-img" src="wichtelgeschichte\/bild\.jpg"/);
assert.match(catalog, /<h2>Wichtelwerkstatt: Dezimalzahlen<\/h2>/);
assert.match(catalog, /<a href="wichtelgeschichte\/">Geschichte anhören<\/a>/);
assert.match(catalog, /data-share="wichtelgeschichte\/"/);
assert.match(css, /\.preview-img/, 'catalog preview image style');

/* Fünf eingesprochene Szenen (Anna), Fallback-Sprachausgabe mit Stimmenauswahl */
audioBuffers.forEach((buf, i) => assert.ok(buf && buf.length > 5_000, 'scene audio missing: szene' + (i + 1) + '.m4a'));
assert.equal((html.match(/audio\/szene\d\.m4a/g) || []).length, 5, 'all five scenes reference recorded audio');
assert.match(html, /cues:\[\[0\.56,.0,2.\],\[0\.82,.0,5.\]\]/, 'scene 2 has highlight cues');
assert.match(html, /cues:\[\[0\.45,.0,2.\],\[0\.62,.0,5.\]\]/, 'scene 5 has highlight cues');
assert.match(html, /anna\|helena\|katja\|amelie\|google/i, 'fallback prefers a natural German voice');
assert.match(html, /new Audio/, 'audio playback drives the read-aloud');

/* Bild liegt wirklich vor */
assert.ok(image && image.length > 20_000, 'cropped story image is present');

console.log('PASS: Wichtelwerkstatt story page has five verbatim scenes, German speech synthesis, clickable measure strip, no data transfer, and the catalog card links it with the screenshot preview.');
