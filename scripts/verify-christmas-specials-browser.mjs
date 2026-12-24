#!/usr/bin/env node
// Browser check for the Christmas specials: serves pages/ itself and needs a Playwright install.
//   PLAYWRIGHT_MODULE=../.spiele-browser-qa/node_modules/playwright node scripts/verify-christmas-specials-browser.mjs [engine]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

if (!process.env.PLAYWRIGHT_MODULE) {
  console.log('SKIP: PLAYWRIGHT_MODULE is not set.');
  process.exit(0);
}
const modulePath = process.env.PLAYWRIGHT_MODULE;
const playwright = createRequire(import.meta.url)(modulePath.startsWith('.') ? resolve(modulePath) : modulePath);
const root = fileURLToPath(new URL('../pages/', import.meta.url));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.m4a': 'audio/mp4' };

const server = createServer(async (request, response) => {
  let path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(root, path));
    response.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(path === '/favicon.ico' ? 204 : 404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}/`;

const SPECIALS = ['weihnachtskalender', 'advent-calendar', 'wichtelgeschichte', 'mathe-weihnachtsgruesse', 'weihnachtsgruesse-bio', 'privat'];

async function open(browser, path, { width = 1280, height = 860, reducedMotion = 'no-preference', date = '2026-12-14T10:00:00+01:00' } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(`error: ${error.message}`));
  page.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
  page.on('request', (request) => /^https?:/.test(request.url()) && !request.url().startsWith(base) && problems.push(`external request: ${request.url()}`));
  await page.clock.setFixedTime(new Date(date));
  await page.goto(base + path);
  await page.waitForTimeout(400);
  return { page, problems, close: () => context.close() };
}

async function layout(browser) {
  for (const special of SPECIALS) {
    for (const [width, height] of [[1280, 860], [768, 1024], [360, 740]]) {
      const { page, problems, close } = await open(browser, `${special}/`, { width, height });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 0, `${special} at ${width}px overflows by ${overflow}px`);
      assert.deepEqual(problems, [], `${special} at ${width}px`);
      await close();
    }
  }
}

async function village(browser) {
  for (const [width, height] of [[1280, 860], [768, 1024], [1920, 1080], [390, 844]]) {
    const { page, close } = await open(browser, 'weihnachtskalender/', { width, height, date: '2026-12-22T12:00:00+01:00' });
    await page.click('[data-enter]');
    await page.waitForTimeout(1200);
    const overlaps = await page.evaluate(() => {
      const signs = [...document.querySelectorAll('.house-date')].map((sign) => sign.getBoundingClientRect());
      const hits = [];
      signs.forEach((a, i) => signs.slice(i + 1).forEach((b, j) => {
        if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) hits.push(`${i + 1}/${i + j + 2}`);
      }));
      const covered = [...document.querySelectorAll('.house')].filter((house) => {
        house.scrollIntoView({ block: 'center' });
        const box = house.getBoundingClientRect();
        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height * 0.6);
        return !house.contains(top);
      }).map((house) => house.dataset.houseId);
      return { signs: signs.length, hits, covered };
    });
    assert.deepEqual(overlaps, { signs: 16, hits: [], covered: [] }, `village at ${width}px`);
    await close();
  }
  const { page, close } = await open(browser, 'weihnachtskalender/?teacher=1');
  await page.click('[data-enter]');
  await page.locator('[data-snow]').uncheck();
  assert.equal(await page.locator('.snow-layer:visible').count(), 0, 'the snow switch turns the snow off');
  await page.locator('[data-snow]').check();
  assert.equal(await page.locator('.snow-layer:visible').count(), 3, 'the snow switch turns the snow on');
  await close();
}

async function calendar(browser) {
  const { page, problems, close } = await open(browser, 'advent-calendar/');
  assert.equal(await page.locator('.door').count(), 24);
  assert.equal(await page.locator('.door-inside svg').count(), 24, 'every story has a drawing');
  assert.equal(await page.locator('.door.is-locked').count(), 10);
  await page.getByRole('button', { name: 'Türchen 14 öffnen' }).click();
  await page.locator('.modal.open').waitFor();
  assert.equal(await page.locator('#modal-title').innerText(), 'Das vergessene Geschenk');
  assert.equal(await page.locator('#modal-picture svg').count(), 1);
  await page.locator('.modal-close').click();
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.modal.open').count(), 0, 'the story closes');
  assert.equal(await page.locator('.door.is-open').count(), 1);
  await page.locator('.door.is-locked').first().click();
  await page.waitForTimeout(800);
  assert.equal(await page.locator('.modal.open').count(), 0, 'a locked door stays closed');
  await page.reload();
  assert.equal(await page.locator('.door.is-open').count(), 1, 'opened doors are remembered');
  assert.deepEqual(problems, []);
  await close();
}

async function story(browser) {
  const { page, problems, close } = await open(browser, 'wichtelgeschichte/', { height: 760 });
  const next = page.locator('#next');
  await next.click();
  await next.click();
  await page.waitForTimeout(1500);
  assert.equal(await page.locator('#strip .marker').count(), 0, 'scene 3 does not give the answer away');
  assert.equal(await page.locator('#strip .tick.on').count(), 0);
  await next.click();
  await next.click();
  await page.waitForTimeout(5200);
  assert.equal(await page.locator('#strip .tick.on').count(), 2, 'scene 5 labels 0,2 m and 0,5 m');
  const tape = await page.locator('#strip-wrap').boundingBox();
  assert.ok(tape.y >= 0 && tape.y + tape.height <= 761, 'the measuring tape is on screen');
  assert.deepEqual(problems, []);
  await close();
}

async function reduced(browser) {
  for (const special of SPECIALS) {
    const { page, problems, close } = await open(browser, `${special}/`, { reducedMotion: 'reduce' });
    await page.waitForTimeout(300);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().duration > 50).length);
    assert.equal(running, 0, `${special}: ${running} animations run although motion is reduced`);
    assert.deepEqual(problems, [], special);
    await close();
  }
}

let failed = false;
const wanted = process.argv[2];
for (const engine of ['chromium', 'firefox', 'webkit'].filter((name) => !wanted || name === wanted)) {
  const browser = await playwright[engine].launch();
  const results = await Promise.allSettled([layout, village, calendar, story, reduced].map((check) => check(browser)));
  for (const { reason } of results) if (reason) { failed = true; console.error(`${engine}: ${reason.message}`); }
  if (results.every(({ status }) => status === 'fulfilled')) console.log(`PASS: Christmas specials in ${engine}`);
  await browser.close();
}
server.close();
process.exitCode = failed ? 1 : 0;
