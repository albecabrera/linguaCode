// Browser verification for the shared exercise layer: arrival, answer reactions, skins, dark mode, reduced motion.
// Usage: node scripts/verify-exercise-layer-browser.mjs [chromium|firefox|webkit]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(root, '.spiele-browser-qa', 'browsers');
const playwright = await import('../.spiele-browser-qa/node_modules/playwright/index.mjs');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const server = createServer(async (request, response) => {
  let path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(root, 'pages', path));
    response.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch { response.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const engine = process.argv[2] ?? 'chromium';
const browser = await playwright[engine].launch();
const errors = [];

async function open(path, options = {}) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options })).newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => errors.push(`${path}: ${error.message}`));
  page.on('request', (request) => { if (!request.url().startsWith(origin) && !/^(data|blob):/.test(request.url())) errors.push(`external request ${request.url()}`); });
  await page.goto(origin + path);
  return page;
}
const layered = 'saludos adelante2-kahoot automaten brueche computerfuehrerschein eduplay einmaleins eva hardware-software imperfecto java java-interaktiv kara mission-fitness primzahlen resumen-comentario simple-past spanisch-tauziehen spiele tastatur teilbarkeit teiler'.split(' ');

async function everyPage() {
  const page = await open('/saludos/', { viewport: { width: 390, height: 844 } });
  for (const name of layered) {
    await page.goto(`${origin}/${name}/`);
    const state = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      tone: getComputedStyle(document.documentElement).getPropertyValue('--strong').trim(),
      header: document.querySelector('html[data-skin] body > header') ? getComputedStyle(document.querySelector('body > header')).backgroundColor : 'own',
    }));
    assert.ok(state.overflow <= 1, `${name} overflows a phone by ${state.overflow}px`);
    assert.ok(state.tone, `${name} has no subject colour`);
    assert.notEqual(state.header, 'rgba(0, 0, 0, 0)', `${name} header has no colour`);
  }
}
async function answers() {
  const page = await open('/saludos/');
  await page.click('[data-answer="1"]');
  await page.waitForSelector('.lc-glyphs', { state: 'attached' });
  assert.equal(await page.locator('.choices .correct').count(), 1);
  assert.ok(await page.locator('.choices button').first().isDisabled(), 'a second click must not score twice');
  await page.getByText('Frage 2 von 3').waitFor();
  await page.waitForSelector('.lc-glyphs', { state: 'detached' });
  await page.click('[data-answer="0"]');
  assert.equal(await page.locator('.choices .incorrect').count(), 1);
  assert.ok((await page.evaluate(() => document.getAnimations().length)) > 0, 'wrong answer shakes');
  assert.equal(await page.locator('.lc-glyphs').count(), 0, 'no celebration for a wrong answer');
  await page.getByText('Frage 3 von 3').waitFor();
  await page.click('[data-answer="0"]');
  await page.getByText('2 von 3 richtig').waitFor();
}
async function arrival() {
  const page = await open('/?intro=done');
  await page.locator('a[href*="kara/"]').first().evaluate((link) => link.click());
  await page.waitForURL('**/kara/');
  await page.waitForFunction(() => !document.documentElement.classList.contains('lc-arriving'));
  assert.equal(await page.evaluate(() => sessionStorage.getItem('linguacode-launch')), null);
  await page.click('#start-button');
  await page.goBack();
  assert.equal(await page.locator('.launch').count(), 0);
}
async function darkMode() {
  const page = await open('/einmaleins/');
  const colours = () => page.evaluate(() => [getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector('h1')).color]);
  const light = await colours();
  await page.click('#theme-toggle');
  const dark = await colours();
  assert.notDeepEqual(light, dark);
  assert.equal(dark[1], 'rgb(247, 248, 251)', 'headings stay readable in dark mode');
}
async function reducedMotion() {
  const page = await open('/saludos/', { reducedMotion: 'reduce' });
  await page.click('[data-answer="1"]');
  await page.waitForTimeout(150);
  assert.equal(await page.locator('.lc-glyphs').count(), 0);
  assert.equal(await page.locator('.choices .correct').count(), 1, 'the answer is still marked');
}
try {
  await Promise.all([everyPage(), answers(), arrival(), darkMode(), reducedMotion()]);
  assert.deepEqual(errors, []);
  console.log(`exercise layer verification passed (${engine}, ${layered.length} exercises)`);
} finally {
  await browser.close();
  server.close();
}
