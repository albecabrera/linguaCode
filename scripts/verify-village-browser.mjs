#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const baseURL = process.env.VILLAGE_URL || 'http://127.0.0.1:8891/weihnachtskalender/';
const screenshotDir = path.resolve(process.env.VILLAGE_SCREENSHOT_DIR || 'artifacts/village-browser');
const houseSelectorTemplate = process.env.VILLAGE_HOUSE_SELECTOR || '[data-house-id="{id}"]';
const timeout = Number(process.env.VILLAGE_BROWSER_TIMEOUT || 15000);
const viewports = [
  ['desktop-1920', {width: 1920, height: 1080}],
  ['desktop-1366', {width: 1366, height: 768}],
  ['tablet-portrait', {width: 768, height: 1024}],
  ['tablet-landscape', {width: 1024, height: 768}],
  ['smartphone', {width: 390, height: 844}],
];

const say = (message) => process.stdout.write(`${message}\n`);
const fail = (message) => { throw new Error(message); };
const idOf = (number) => String(number).padStart(3, '0');
const houseSelector = (id) => houseSelectorTemplate.replaceAll('{id}', id);

function loadPlaywright() {
  const modulePath = process.env.PLAYWRIGHT_MODULE;
  if (!modulePath) return null;
  try {
    const resolved = modulePath.startsWith('.') ? path.resolve(process.cwd(), modulePath) : modulePath;
    return require(resolved);
  } catch (error) {
    fail(`PLAYWRIGHT_MODULE could not be loaded (${modulePath}): ${error.message}`);
  }
}

async function writeScreenshot(page, name, locator = null) {
  await fs.mkdir(screenshotDir, {recursive: true});
  const target = path.join(screenshotDir, `${name}.png`);
  if (locator) await locator.screenshot({path: target});
  else await page.screenshot({path: target});
  say(`  screenshot: ${target}`);
}

async function activate(locator, {touch, label}) {
  if (touch) await locator.tap();
  else {
    await locator.focus();
    await locator.press('Enter');
  }
  if (label) say(`  activated: ${label} (${touch ? 'tap' : 'keyboard'})`);
}

async function assertNoOverflow(page, label) {
  const overflow = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
    bodyWidth: document.body.scrollWidth,
  }));
  if (overflow.width > overflow.viewport || overflow.bodyWidth > overflow.viewport) {
    fail(`${label}: horizontal overflow (${JSON.stringify(overflow)})`);
  }
}

async function exercisePage(browserType, engineName, viewportName, viewport, {teacher = false, reducedMotion = false, fixedTime = '2026-12-22T12:00:00+01:00'} = {}) {
  const browser = await browserType.launch({headless: true, ...(engineName === 'chromium' ? {channel: process.env.PLAYWRIGHT_CHROME_CHANNEL || 'chrome'} : {})});
  const touch = viewportName.includes('tablet') || viewportName === 'smartphone';
  const context = await browser.newContext({viewport, hasTouch: touch, ...(engineName === 'firefox' ? {} : {isMobile: touch}), reducedMotion: reducedMotion ? 'reduce' : 'no-preference'});
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  const badResponses = [];
  page.on('pageerror', (error) => { pageErrors.push(error); say(`  pageerror [${engineName}/${viewportName}]: ${error.stack || error.message}`); });
  page.on('response', (response) => {
    if (response.status() >= 400) {
      const entry = `${response.status()} ${response.url()}`;
      badResponses.push(entry);
      say(`  http-error [${engineName}/${viewportName}]: ${entry}`);
    }
  });
  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
      say(`  console.error [${engineName}/${viewportName}]: ${message.text()}`);
    }
  });
  try {
    await page.clock.setFixedTime(new Date(fixedTime));
    const url = new URL(baseURL);
    if (teacher) url.searchParams.set('teacher', '1');
    await page.goto(url.href, {waitUntil: 'networkidle', timeout});
    await page.waitForSelector('#village-map', {state: 'visible', timeout});
    await assertNoOverflow(page, `${engineName}/${viewportName}/initial`);
    if (teacher && !(await page.locator('[data-teacher-panel]').isVisible())) fail(`${engineName}/${viewportName}: teacher panel is not visible with ?teacher=1`);

    const enter = page.locator('[data-enter]');
    if (await enter.isVisible() && await enter.isEnabled()) await activate(enter, {touch, label: 'intro'});
    await assertNoOverflow(page, `${engineName}/${viewportName}/entered`);
    await writeScreenshot(page, `${engineName}-${viewportName}-${teacher ? 'teacher' : 'student'}${reducedMotion ? '-reduced' : ''}`, page.locator('#village-map'));

    const houseCount = await page.locator('[data-house-id]').count();
    if (houseCount !== 16) fail(`${engineName}/${viewportName}: expected 16 houses, found ${houseCount}`);
    for (let number = 1; number <= 16; number += 1) {
      const id = idOf(number);
      const house = page.locator(houseSelector(id));
      if (await house.count() !== 1) fail(`${engineName}/${viewportName}: house selector did not resolve exactly once for ${id}: ${houseSelector(id)}`);
      await activate(house, {touch, label: `episode-${id}`});
      const modal = page.locator('[data-episode-modal]');
      await modal.waitFor({state: 'visible', timeout});
      const content = page.locator('[data-episode-content]');
      await content.waitFor({state: 'visible', timeout});
      const rendered = await content.evaluate((node) => ({text: node.textContent?.trim().length || 0, children: node.children.length}));
      if (rendered.text === 0 && rendered.children === 0) fail(`${engineName}/${viewportName}: episode ${id} rendered no interactive content`);
      if (await content.locator('button, input, select, textarea, canvas, [role="button"]').count() === 0) fail(`${engineName}/${viewportName}: episode ${id} rendered no interactive control`);
      if (number === 1) await writeScreenshot(page, `${engineName}-${viewportName}-episode-${id}`, content);
      await page.locator('[data-close-episode]').click();
      await modal.waitFor({state: 'hidden', timeout});
      await assertNoOverflow(page, `${engineName}/${viewportName}/episode-${id}`);
    }

    if (teacher) {
      const reduced = page.locator('[data-motion]');
      if (await reduced.count()) {
        await reduced.check();
        if (!(await reduced.isChecked())) fail(`${engineName}/${viewportName}: reduced-motion control did not become checked`);
      }
      await page.reload({waitUntil: 'networkidle', timeout});
      await page.waitForSelector('#village-map', {state: 'visible', timeout});
      await assertNoOverflow(page, `${engineName}/${viewportName}/reload`);
      if (await page.locator('[data-teacher-panel]').isHidden()) fail(`${engineName}/${viewportName}: teacher panel disappeared after reload`);
      if (reducedMotion && !(await page.locator('[data-motion]').isChecked())) fail(`${engineName}/${viewportName}: reduced-motion setting was not persisted across reload`);
    }
    if (pageErrors.length) fail(`${engineName}/${viewportName}: ${pageErrors.length} page error(s) observed`);
    if (consoleErrors.length) fail(`${engineName}/${viewportName}: console errors observed: ${consoleErrors.join(' | ')}`);
    if (badResponses.length) fail(`${engineName}/${viewportName}: HTTP errors observed: ${badResponses.join('; ')}`);
    say(`  pass: ${engineName}/${viewportName}${teacher ? ' teacher' : ''}${reducedMotion ? ' reduced-motion' : ''}`);
  } finally {
    await context.close();
    await browser.close();
  }
}

async function exerciseLockedDate(browserType, engineName, scenario, fixedTime, lockedId, expectedDate) {
  const browser = await browserType.launch({headless: true, ...(engineName === 'chromium' ? {channel: process.env.PLAYWRIGHT_CHROME_CHANNEL || 'chrome'} : {})});
  const context = await browser.newContext({viewport: {width: 1366, height: 768}});
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  const badResponses = [];
  page.on('pageerror', (error) => pageErrors.push(error));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) { const entry = `${response.status()} ${response.url()}`; badResponses.push(entry); say(`  http-error [${engineName}/${scenario}]: ${entry}`); } });
  try {
    await page.clock.setFixedTime(new Date(fixedTime));
    await page.goto(baseURL, {waitUntil: 'networkidle', timeout});
    await page.waitForSelector('#village-map', {state: 'visible', timeout});
    // The map container is static markup; the house and Berlin date are populated by the ES-module host.
    await page.locator(houseSelector(lockedId)).waitFor({state: 'attached', timeout});
    await page.waitForFunction(date => [...document.querySelectorAll('[data-date]')].some(el => el.textContent.includes(date)), expectedDate, {timeout});
    const dateText = (await page.locator('[data-date]').allTextContents()).join(' | ');
    if (!dateText.includes(expectedDate)) fail(`${engineName}/${scenario}: date status does not display future date ${expectedDate}; got: ${dateText}`);
    const house = page.locator(houseSelector(lockedId));
    if (await house.count() !== 1) fail(`${engineName}/${scenario}: locked house ${lockedId} not found`);
    if (await house.getAttribute('data-state') !== 'locked') fail(`${engineName}/${scenario}: house ${lockedId} is not locked`);
    await activate(house, {touch: false, label: `${scenario}-${lockedId}`});
    if (await page.locator('[data-episode-modal]').isVisible()) fail(`${engineName}/${scenario}: locked house ${lockedId} opened a modal`);
    if (pageErrors.length) fail(`${engineName}/${scenario}: ${pageErrors.length} page error(s) observed`);
    if (consoleErrors.length) fail(`${engineName}/${scenario}: console errors observed: ${consoleErrors.join(' | ')}`);
    if (badResponses.length) fail(`${engineName}/${scenario}: HTTP errors observed: ${badResponses.join('; ')}`);
    say(`  pass: ${engineName}/${scenario} (${fixedTime})`);
  } finally {
    await context.close();
    await browser.close();
  }
}

async function main() {
  const playwright = loadPlaywright();
  if (!playwright) {
    say('SKIP: PLAYWRIGHT_MODULE is not set; set it to the parent Playwright package to run browser acceptance.');
    say('Example: PLAYWRIGHT_MODULE=../.spiele-browser-qa/node_modules/playwright node scripts/verify-village-browser.cjs');
    return;
  }
  await fs.mkdir(screenshotDir, {recursive: true});
  const engines = [['chromium', playwright.chromium], ['firefox', playwright.firefox], ['webkit', playwright.webkit]];
  const available = [];
  for (const [name, browserType] of engines) {
    if (!browserType) { say(`engine ${name}: unavailable (module export missing)`); continue; }
    try {
      const browser = await browserType.launch({headless: true, ...(name === 'chromium' ? {channel: process.env.PLAYWRIGHT_CHROME_CHANNEL || 'chrome'} : {})});
      await browser.close();
      available.push([name, browserType]);
      say(`engine ${name}: available`);
    } catch (error) { say(`engine ${name}: unavailable (${error.message})`); }
  }
  if (!available.length) fail('No Playwright browser engine is available.');
  for (const [name, browserType] of available) {
    await exerciseLockedDate(browserType, name, 'prelaunch', '2026-11-30T12:00:00+01:00', '001', '30. November 2026');
    await exerciseLockedDate(browserType, name, 'weekend', '2026-12-05T12:00:00+01:00', '006', '5. Dezember 2026');
    for (const [viewportName, viewport] of viewports) await exercisePage(browserType, name, viewportName, viewport);
    await exercisePage(browserType, name, 'desktop-1366', {width: 1366, height: 768}, {teacher: true, reducedMotion: true});
  }
  say(`Browser acceptance passed: ${available.map(([name]) => name).join(', ')}; screenshots in ${screenshotDir}`);
}

main().catch((error) => { console.error(`Browser acceptance failed: ${error.stack || error.message}`); process.exitCode = 1; });
