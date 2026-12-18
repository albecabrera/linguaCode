import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const [html, catalog, css, image] = await Promise.all([
  readFile(join(process.cwd(), 'pages/wichtelgeschichte/index.html'), 'utf8'),
  readFile(join(process.cwd(), 'pages/index.html'), 'utf8'),
  readFile(join(process.cwd(), 'pages/assets/site.css'), 'utf8'),
  readFile(join(process.cwd(), 'pages/wichtelgeschichte/bild.jpg')).catch(() => null),
]);

/* Geschichte: alle Szenen im Wortlaut des Smartboard-Screenshots */
for (const phrase of [
  'Kurz vor Weihnachten in der Wichtelwerkstatt',
  'Pip und Lumi packen die letzten Geschenke ein',
  'kleines Geschenk 0,2 m Band',
  'großes Geschenk 0,5 m Band',
  'Wichtel-Messstreifen',
  'genau 1 m lang',
  'am Ende eine 1',
  'Dazwischen sind Striche, aber keine Zahlen',
  'Jeder braucht eine andere Länge. Beschriftet bitte alle Striche',
  'Und wo sind 0,2 m und 0,5 m',
]) assert.match(html, new RegExp(phrase), 'story phrase missing: ' + phrase);

/* Fünf Szenen, Vorlesen per Sprachausgabe, deutsch, ohne Übertragung */
assert.equal((html.match(/tag:"Szene \d von 5"/g) || []).length, 5, 'five story scenes');
assert.match(html, /speechSynthesis/);
assert.match(html, /lang = "de-DE"/);
assert.doesNotMatch(html, /fetch\(|XMLHttpRequest|WebSocket/, 'page must not transfer data');
assert.match(html, /Wichtel-Messstreifen[\s\S]*?0,1[\s\S]*?0,5[\s\S]*?0,9/, 'measure strip offers tenth labels');
assert.match(html, /"tick"/);

/* Animation: Ken-Burns-Zoom, Schneefall, Szenen-Reveal, Marker zu 0,2/0,5, reduced motion */
assert.match(html, /@keyframes kenburns/, 'illustration gets a gentle zoom');
assert.match(html, /@keyframes fall/, 'snowfall keyframes');
assert.match(html, /@keyframes reveal/, 'scene text reveal');
assert.match(html, /MARKERS[\s\S]*?frac: 0\.2[\s\S]*?frac: 0\.5/, 'animated band markers land at 0.2 and 0.5');
assert.match(html, /prefers-reduced-motion/, 'animations respect reduced motion');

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

/* Bild liegt wirklich vor */
assert.ok(image && image.length > 20_000, 'cropped story image is present');

console.log('PASS: Wichtelwerkstatt story page has five verbatim scenes, German speech synthesis, clickable measure strip, no data transfer, and the catalog card links it with the screenshot preview.');
