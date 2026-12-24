// Browser verification for the catalog start page: hero, filter, covers, launch transition, sharing.
// Usage: node scripts/verify-fachkompass-browser.mjs [chromium|firefox|webkit]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(root, '.spiele-browser-qa', 'browsers');
const playwright = await import('../.spiele-browser-qa/node_modules/playwright/index.mjs');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const server = createServer(async (request, response) => {
  let path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(root, 'pages', path));
    response.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch { response.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/?intro=done`;
const engine = process.argv[2] ?? 'chromium';
const browser = await playwright[engine].launch();

async function open(options) {
  const page = await (await browser.newContext(options)).newPage();
  page.setDefaultTimeout(8000);
  page.errors = [];
  page.on('pageerror', (error) => page.errors.push(error.message));
  await page.goto(url);
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  return page;
}
const visibleCards = (page) => page.locator('.grid article:visible').count();
const painted = (page) => page.waitForFunction(() => {
  const canvas = document.querySelector('.stage-canvas');
  return canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((value) => value > 0);
});

try {
  const page = await open({ viewport: { width: 1440, height: 900 } });
  await painted(page);
  const total = await visibleCards(page);
  assert.equal(await page.locator('.cover, .grid .preview-svg, .grid .preview-img').count(), total, 'every card has a cover');

  await page.hover('[data-pick="Mathematik"]');
  assert.equal(await page.locator('.stage').getAttribute('data-tone'), 'Mathematik', 'hover previews the subject');
  await page.mouse.move(700, 20);
  await page.waitForFunction(() => document.querySelector('.stage').dataset.tone === 'all');

  await page.click('[data-pick="Informatik"]');
  await page.waitForFunction(() => Math.abs(document.querySelector('#angebote').getBoundingClientRect().top) < 60);
  assert.equal(await visibleCards(page), await page.locator('article[data-subject="Informatik"]').count());
  assert.equal(await page.locator('[data-filter="Informatik"]').getAttribute('aria-pressed'), 'true');
  // Rapid changes must end in the last chosen state.
  for (const subject of ['Spanisch', 'Sport', 'all']) await page.click(`[data-filter="${subject}"]`);
  assert.equal(await visibleCards(page), total);
  assert.equal(await page.locator('#filter-count').textContent(), `${total} Übungen insgesamt`);

  const card = page.locator('.grid article', { hasText: 'Irregular verbs' });
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await page.waitForFunction(() => [...document.querySelectorAll('.cover-text')].some((node) => node.textContent === 'went'));
  await card.locator('[data-share]').click();
  assert.match(await page.inputValue('#url'), /\/s\/sp\/$/);
  await page.waitForTimeout(500);
  await page.mouse.click(10, 10);
  await page.waitForFunction(() => !document.querySelector('#share').open);

  await card.locator('.actions a').click();
  await page.waitForURL(/simple-past|\/s\/sp\//);
  await page.goBack();
  await page.waitForSelector('.stage');
  assert.equal(await page.locator('.launch').count(), 0, 'no curtain is left after going back');
  assert.deepEqual(page.errors, []);

  for (const width of [320, 390, 768, 900, 901, 1100, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `no horizontal overflow at ${width}px`);
  }

  const still = await open({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await painted(still);
  await still.click('[data-filter="Sport"]');
  assert.equal(await still.evaluate(() => document.querySelector('.grid').getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().duration > 1).length), 0, 'reduced motion stops card animations');
  await still.locator('.grid article:visible .actions a').first().click();
  await still.waitForURL(/mission-fitness/);
  assert.deepEqual(still.errors, []);
  console.log(`PASS (${engine}): hero, subject filter, covers, sharing, launch transition, widths and reduced motion.`);
} finally {
  await browser.close();
  server.close();
}
