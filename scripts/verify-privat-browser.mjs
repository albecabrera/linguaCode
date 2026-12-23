// Browser verification for the „privat“ Christmas puzzle (crossword + sudoku).
// Serves pages/ under /linguaCode/ (like GitHub Pages) and walks through the flows.

import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const basePath = '/linguaCode/';
const browsersPath = join(root, '.spiele-browser-qa', 'browsers');
process.env.PLAYWRIGHT_BROWSERS_PATH = browsersPath;
const { chromium } = await import('../.spiele-browser-qa/node_modules/playwright/index.mjs');
const { CROSSWORD, SUDOKU, FINAL_MESSAGE, KEY_CELLS, KEYWORD, crosswordCells } = await import(
  '../pages/privat/privat-data.mjs'
);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const fileFor = (url) => {
  let pathname = decodeURIComponent(new URL(url, 'http://127.0.0.1').pathname);
  if (!pathname.startsWith(basePath)) return null;
  pathname = pathname.slice(basePath.length - 1);
  const relative =
    pathname === '' || pathname.endsWith('/')
      ? `/pages${pathname}index.html`
      : `/pages${pathname}`;
  const candidate = normalize(join(root, relative));
  return candidate.startsWith(root) ? candidate : null;
};

const server = createServer(async (request, response) => {
  try {
    const file = fileFor(request.url || '/');
    const info = file && (await stat(file));
    if (!info?.isFile()) throw new Error('missing');
    response.writeHead(200, {
      'Content-Type': mime[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
});

server.listen(0, '127.0.0.1');
await new Promise((resolveListen) => server.once('listening', resolveListen));
const origin = `http://127.0.0.1:${server.address().port}`;

const GAME = `${origin}${basePath}privat/`;
const QR_PAGE = `${GAME}qr-code/`;
const SHORT_URL = `${origin}${basePath}s/pv/`;

let browser;
try {
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto(GAME, { waitUntil: 'load' });
  assert.equal(await page.locator('#pr-start').isVisible(), true, 'die Startansicht ist sichtbar');
  assert.equal(await page.locator('#pr-message').isVisible(), false, 'die Botschaft ist vor dem Lösen verborgen');
  assert.match(await page.locator('h1').textContent(), /Weihnachtsrätsel/, 'die Überschrift ist weihnachtlich');
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    true,
    'kein waagerechtes Scrollen auf dem Smartphone',
  );

  await page.locator('#pr-begin').click();
  assert.equal(await page.locator('#pr-puzzle').isVisible(), true, 'das Rätsel erscheint nach dem Start');
  assert.equal(
    await page.locator('#pr-crossword .pr-cell').count(),
    48,
    'das Kreuzworträtsel zeigt alle 48 Buchstabenfelder',
  );
  assert.equal(
    await page.locator('#pr-crossword .pr-cell--key').count(),
    KEY_CELLS.length,
    'die vier markierten Felder sind hervorgehoben',
  );

  // Falscheingabe erhält freundliche Rückmeldung, keine Strafe.
  await page.locator('#pr-check-crossword').click();
  assert.match(
    await page.locator('#pr-crossword-feedback').textContent(),
    /Noch nicht ganz/,
    'ein leeres Rätsel erhält freundliche Rückmeldung',
  );

  // Kreuzworträtsel ausfüllen (nur die markierten Felder zuerst falsch lassen).
  const letterByCell = new Map();
  for (const entry of CROSSWORD.entries) {
    for (const cell of crosswordCells(entry)) letterByCell.set(`${cell.row},${cell.col}`, cell.letter);
  }
  const keyCoords = new Set(KEY_CELLS.map((key) => `${key.row},${key.col}`));
  for (const [key, letter] of letterByCell) {
    if (keyCoords.has(key)) continue;
    const [row, col] = key.split(',');
    await page.locator(`#pr-crossword .pr-cell[data-row="${row}"][data-col="${col}"]`).fill(letter);
  }
  assert.equal(
    await page.locator('#pr-message').isVisible(),
    false,
    'ohne die markierten Felder bleibt die Botschaft verborgen',
  );
  for (const key of KEY_CELLS) {
    await page
      .locator(`#pr-crossword .pr-cell[data-row="${key.row}"][data-col="${key.col}"]`)
      .fill(key.letter);
  }
  assert.match(
    await page.locator('#pr-crossword-feedback').textContent(),
    /Kreuzworträtsel geknackt/,
    'das vollständige Kreuzworträtsel wird als geknackt gemeldet',
  );
  assert.equal(
    await page.locator('#pr-message').isVisible(),
    false,
    'einzelnes Kreuzworträtsel öffnet die Botschaft noch nicht',
  );

  // Sudoku über die Bildschirmtastatur lösen.
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      if (SUDOKU.givens[row][col]) continue;
      const input = page.locator(`.pr-sudoku__input[data-row="${row}"][data-col="${col}"]`);
      await input.click();
      await page.locator(`#pr-keypad [data-digit="${SUDOKU.solution[row][col]}"]`).click();
    }
  }

  await page.waitForSelector('#pr-finale:not([hidden])', { timeout: 4000 });
  assert.equal(await page.locator('#pr-finale').isVisible(), true, 'das Finale erscheint nach beiden Rätseln');
  assert.equal(
    await page.locator('#pr-finale-title').textContent(),
    KEYWORD,
    'das Codewort aus der Kombination wird angezeigt',
  );
  await page.waitForFunction(
    (expected) => document.querySelector('#pr-message').textContent === expected,
    FINAL_MESSAGE,
    { timeout: 6000 },
  );
  assert.equal(
    await page.locator('#pr-message').textContent(),
    FINAL_MESSAGE,
    'die Weihnachtsbotschaft steht exakt im Wortlaut',
  );
  assert.ok(
    (await page.locator('#pr-confetti .pr-confetti__piece').count()) > 0,
    'der Konfetti-Regen startet',
  );
  await page.waitForSelector('#pr-hearts .pr-hearts__heart', { timeout: 4000 });
  assert.ok(
    (await page.locator('#pr-hearts .pr-hearts__heart').count()) > 0,
    'nach dem Konfetti erscheinen Herzen',
  );

  // Neustart setzt alles zurück.
  await page.locator('#pr-restart').click();
  assert.equal(await page.locator('#pr-puzzle').isVisible(), true, 'der Neustart zeigt das Rätsel wieder');
  assert.equal(await page.locator('#pr-message').isVisible(), false, 'der Neustart verbirgt die Botschaft');
  assert.equal(
    await page.locator('#pr-crossword .pr-cell').first().inputValue(),
    '',
    'der Neustart leert die Kreuzworträtsel-Felder',
  );

  // Kurzlink leitet auf die Rätselseite weiter.
  await page.goto(SHORT_URL, { waitUntil: 'load' });
  await page.waitForURL(`${GAME}`, { timeout: 4000 });
  assert.match(page.url(), /\/privat\/$/, 'der Kurzlink öffnet die Rätselseite');

  // QR-Verwaltung
  await page.goto(QR_PAGE, { waitUntil: 'load' });
  assert.equal(await page.locator('#qr-url').inputValue(), 'https://albecabrera.github.io/linguaCode/s/pv/');
  assert.equal(
    await page.locator('#qr-direct').textContent(),
    'https://albecabrera.github.io/linguaCode/privat/',
  );
  const canvasWidth = await page.locator('#qr-preview').evaluate((canvas) => canvas.width);
  assert.ok(canvasWidth >= 1000, 'der QR-Code wird in Druckauflösung gezeichnet');

  // Reduzierte Bewegung: Botschaft erscheint ohne Animationen.
  const quiet = await browser.newContext({ viewport: { width: 900, height: 900 }, reducedMotion: 'reduce' });
  const quietPage = await quiet.newPage();
  await quietPage.goto(GAME, { waitUntil: 'load' });
  await quietPage.locator('#pr-begin').click();
  for (const [key, letter] of letterByCell) {
    const [row, col] = key.split(',');
    await quietPage.locator(`#pr-crossword .pr-cell[data-row="${row}"][data-col="${col}"]`).fill(letter);
  }
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      if (SUDOKU.givens[row][col]) continue;
      await quietPage.locator(`.pr-sudoku__input[data-row="${row}"][data-col="${col}"]`).click();
      await quietPage.locator(`#pr-keypad [data-digit="${SUDOKU.solution[row][col]}"]`).click();
    }
  }
  await quietPage.waitForSelector('#pr-finale:not([hidden])', { timeout: 4000 });
  assert.equal(
    await quietPage.locator('#pr-message').textContent(),
    FINAL_MESSAGE,
    'bei reduzierter Bewegung erscheint die Botschaft sofort',
  );
  assert.equal(
    await quietPage.locator('#pr-confetti .pr-confetti__piece').count(),
    0,
    'bei reduzierter Bewegung läuft kein Konfetti',
  );
  await quiet.close();

  assert.deepEqual(errors, [], 'die Seite wirft keine Skript- oder Konsolenfehler');

  console.log('privat Browser-Prüfung: alle Schritte bestanden.');
  console.log(`Kreuzworträtsel: ${letterByCell.size} Felder ausgefüllt · Sudoku gelöst`);
  console.log(`Finale: ${KEYWORD} → ${FINAL_MESSAGE}`);
} finally {
  if (browser) await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
