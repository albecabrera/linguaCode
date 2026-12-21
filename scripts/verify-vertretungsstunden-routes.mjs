import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { access } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const exists = async (path) => {
  try {
    await access(new URL(path, root));
    return true;
  } catch {
    return false;
  }
};

// Catalog card, filter button and short link.
const catalog = await read('pages/index.html');
assert.match(catalog, /data-filter="Vertretung"/, 'catalog needs a Vertretung filter button');
assert.match(catalog, /data-subject="Vertretung"/, 'catalog card must use data-subject="Vertretung"');
assert.match(catalog, /href="vertretungsstunden\/"/, 'catalog card must link to the module');
assert.match(catalog, /data-share="s\/vt\/"/, 'catalog card must share the short link s/vt/');
assert.match(catalog, /Vertretungsstunden/, 'catalog card must be named Vertretungsstunden');

const shortLink = await read('pages/s/vt/index.html');
assert.match(shortLink, /url=\.\.\/\.\.\/vertretungsstunden\//, 'short link meta refresh must target ../../vertretungsstunden/');
assert.match(shortLink, /location\.replace\('\.\.\/\.\.\/vertretungsstunden\/'\)/, 'short link must redirect to the module');

// Module files exist.
for (const file of [
  'pages/vertretungsstunden/index.html',
  'pages/vertretungsstunden/style.css',
  'pages/vertretungsstunden/game.css',
  'pages/vertretungsstunden/app.mjs',
  'pages/vertretungsstunden/board.mjs',
  'pages/vertretungsstunden/game.mjs',
  'pages/vertretungsstunden/sound.mjs',
  'pages/vertretungsstunden/clock.mjs',
  'pages/vertretungsstunden/chess.mjs',
  'pages/vertretungsstunden/ai.mjs',
  'pages/vertretungsstunden/tournament.mjs',
  'pages/vertretungsstunden/i18n.mjs',
  'pages/vertretungsstunden/kreuzwort.mjs',
  'pages/vertretungsstunden/kreuzwort-data.mjs',
  'pages/vertretungsstunden/kreuzwort-view.mjs',
]) {
  assert.equal(await exists(file), true, `${file} is missing`);
}

const page = await read('pages/vertretungsstunden/index.html');
assert.match(page, /<main[^>]*id="app"/, 'index.html needs the app mount point');
assert.match(page, /\.\.\/assets\/site\.css/, 'index.html must include the shared site.css');
assert.match(page, /href="style\.css"/, 'index.html must include style.css');
assert.match(page, /href="game\.css"/, 'index.html must include game.css');
assert.match(page, /qrcode-generator\.min\.js/, 'index.html must load the local QR generator');
assert.match(page, /<script type="module" src="app\.mjs">/, 'index.html must load app.mjs as module');
assert.match(page, /language|Sprache/i, 'index.html must provide a language switcher');

// GDPR: nicknames only, no network requests in the module.
const sourceFiles = [
  'pages/vertretungsstunden/index.html',
  'pages/vertretungsstunden/app.mjs',
  'pages/vertretungsstunden/board.mjs',
  'pages/vertretungsstunden/game.mjs',
  'pages/vertretungsstunden/sound.mjs',
  'pages/vertretungsstunden/clock.mjs',
  'pages/vertretungsstunden/chess.mjs',
  'pages/vertretungsstunden/ai.mjs',
  'pages/vertretungsstunden/tournament.mjs',
  'pages/vertretungsstunden/lobby.mjs',
  'pages/vertretungsstunden/kreuzwort.mjs',
  'pages/vertretungsstunden/kreuzwort-data.mjs',
  'pages/vertretungsstunden/kreuzwort-view.mjs',
];
for (const file of sourceFiles) {
  const source = await read(file);
  for (const pattern of [/new\s+WebSocket\b/, /new\s+EventSource\b/, /XMLHttpRequest/]) {
    assert.doesNotMatch(source, pattern, `${file} must not perform network requests (${pattern})`);
  }
  if (file.endsWith('/lobby.mjs')) assert.match(source, /\bfetch\s*\(/, `${file} must wrap the lobby API with fetch`);
  else assert.doesNotMatch(source, /\bfetch\s*\(/, `${file} must not call fetch; only lobby.mjs may do so`);
  assert.doesNotMatch(source, /type="email"|name="email"|name="vorname"|name="nachname"/i, `${file} must not ask for real names or e-mail`);
}

const tournament = await read('pages/vertretungsstunden/tournament.mjs');
assert.match(tournament, /linguacode-vertretung/, 'tournament must persist under the linguacode-vertretung storage key');
assert.match(tournament, /Spitzname/i, 'tournament must use nicknames');

// Docs and README mention the module and its checks.
const docs = await read('docs/vertretungsstunden.md');
assert.match(docs, /verify-vertretungsstunden-chess\.mjs/);
assert.match(docs, /verify-vertretungsstunden-tournament\.mjs/);
assert.match(docs, /verify-vertretungsstunden-routes\.mjs/);
const readme = await read('README.md');
assert.match(readme, /Vertretungsstunden/);
assert.match(readme, /s\/vt\//);
assert.match(readme, /verify-vertretungsstunden-chess\.mjs/);

console.log('Vertretungsstunden routes, catalog, short link and privacy checks passed.');
