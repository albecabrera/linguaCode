// Browser verification for the fox intro: story beats, framing, skip link, automatic end and reduced motion.
// Usage: node scripts/verify-intro-browser.mjs [chromium|firefox|webkit]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(root, '.spiele-browser-qa', 'browsers');
const playwright = await import('../.spiele-browser-qa/node_modules/playwright/index.mjs');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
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
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => { if (!/^(data|blob):/.test(request.url()) && !request.url().startsWith(origin)) errors.push(`external request ${request.url()}`); });
  await page.goto(origin + path);
  return page;
}
const inside = (page, selector) => page.locator(selector).evaluate((node) => {
  const box = node.getBoundingClientRect();
  return box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
});

try {
  // A first visit to the catalog plays the whole film and ends on the start page.
  const film = await open('/');
  await film.waitForURL(/\/intro\//);
  const finished = film.waitForURL(/\?intro=done$/, { timeout: 45000 });
  finished.catch(() => {}); // Reported by the await below, without hiding an earlier failure.

  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 2560, height: 1080 }]) {
    const size = `${viewport.width}x${viewport.height}`;
    const page = await open('/intro/?t=5.8', { viewport });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('#word').textContent(), 'el zorro');
    assert.ok(await inside(page, '#mark'), `question mark in frame at ${size}`);
    assert.ok(await inside(page, '#screen'), `tablet in frame at ${size}`);
    await page.goto(`${origin}/intro/?t=10.6`);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('#word').textContent(), 'der Fuchs');
    assert.ok(await inside(page, '#bubble'), `speech bubble in frame at ${size}`);
    await page.goto(`${origin}/intro/?t=13.6`);
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await inside(page, '.welcome'), `welcome in frame at ${size}`);
    assert.ok(await inside(page, '#screen'), `fox in frame during the welcome at ${size}`);
    await page.close();
  }

  const skipped = await open('/intro/');
  await skipped.click('#portal');
  await skipped.waitForURL(/\?intro=done$/);

  const still = await open('/intro/', { reducedMotion: 'reduce' });
  await still.waitForTimeout(1500);
  assert.match(still.url(), /\/intro\/$/, 'reduced motion never moves on by itself');
  assert.equal(await still.locator('#portal').textContent(), 'Weiter zu LinguaCode');

  await finished;
  await film.waitForSelector('.stage');
  assert.deepEqual(errors, []);
  console.log(`PASS (${engine}): film, framing, skip link and reduced motion.`);
} finally {
  await browser.close();
  server.close();
}
