import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, join, extname } from 'node:path';
import { chromium } from '../.spiele-browser-qa/node_modules/playwright/index.mjs';

const root = resolve(new URL('..', import.meta.url).pathname);
const server = createServer(async (req, res) => { try { const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); const file = pathname.endsWith('/') ? join(root, pathname, 'index.html') : join(root, pathname); if (!file.startsWith(root)) throw new Error('path'); res.writeHead(200, { 'content-type': ({ '.html':'text/html', '.mjs':'text/javascript', '.css':'text/css' }[extname(file)] || 'text/plain') }); res.end(await readFile(file)); } catch { res.writeHead(404); res.end(); } });
await new Promise((resolveServer) => server.listen(0, '127.0.0.1', resolveServer));
const base = `http://127.0.0.1:${server.address().port}/pages/mission-fitness/`;
const browser = await chromium.launch({ headless: true, executablePath: '.spiele-browser-qa/browsers/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell' });
const context = await browser.newContext();
const page = await context.newPage();
const seed = async (completed, drafts = {}) => { await page.goto(base); await page.evaluate(({ completed, drafts }) => { localStorage.clear(); localStorage.setItem('mission-fitness-state', JSON.stringify({ startedAt: Date.now(), durationMinutes: 40, completedMissions: completed, codeDigits: Object.fromEntries(completed.map(i => [i, String(i + 1)])), hintsUsed: {}, practiceCompletedMissions: [], score: completed.length * 100, expired: false, practiceMode: false })); localStorage.setItem('mission-fitness-drafts', JSON.stringify(drafts)); }, { completed, drafts }); await page.reload(); };

// RED: a valid weekly plan without an explicit justification must be rejected.
await seed([0, 1]);
for (let i = 0; i < 4; i++) await page.locator(`select[data-order="fitness-0"][data-index="${i}"]`).selectOption(String(i));
await page.locator('select[data-super-next="fitness-0"]').selectOption('supercompensation');
for (const [i, value] of ['strength','walk','rest','intervals','mobility','cycle','rest'].entries()) await page.locator(`select[data-plan="fitness-1"][data-day="${i}"]`).selectOption(value);
await page.locator('input[name="fitness-2"][value="0"]').check();
assert.deepEqual(await page.locator('select[data-rationale-select="fitness-1"]').locator('option').evaluateAll((els) => els.map((el) => el.value)), ['', 'rest-and-load', 'more-is-better', 'no-reason']);
await page.locator('select[data-rationale-select="fitness-1"]').selectOption('more-is-better');
await page.locator('button[data-action="check"]').click();
await page.waitForTimeout(450);
assert.match(await page.locator('h1').first().textContent(), /Fitnesslabor/, 'weekly plan must reject arbitrary reasoning');
await page.locator('select[data-rationale-select="fitness-1"]').selectOption('rest-and-load');
await page.locator('button[data-action="check"]').click();
await page.waitForTimeout(450);
assert.match(await page.locator('h1').first().textContent(), /Sportlerküche/, 'weekly plan must accept correct reasoning');

// RED: a valid meal selection without explicit reasoning must be rejected.
await seed([0, 1, 2]);
for (const phase of ['Pre-Workout', 'Post-Workout']) for (const id of ['bread','hummus','water']) await page.locator(`input[data-meal="sports-kitchen-0"][data-phase="${phase}"][value="${id}"]`).check();
await page.locator('input[name="sports-kitchen-1"][value="0"]').check();
await page.locator('select[data-rationale-select="sports-kitchen-0-Pre-Workout"]').selectOption('supplement-required');
await page.locator('select[data-rationale-select="sports-kitchen-0-Post-Workout"]').selectOption('shake-only');
await page.locator('select[data-rationale-select="sports-kitchen-1"]').selectOption('always-essential');
await page.locator('button[data-action="check"]').click();
await page.waitForTimeout(450);
assert.match(await page.locator('h1').first().textContent(), /Sportlerküche/, 'meal builder must reject arbitrary reasoning');
await page.locator('select[data-rationale-select="sports-kitchen-0-Pre-Workout"]').selectOption('familiar-and-tolerable');
await page.locator('select[data-rationale-select="sports-kitchen-0-Post-Workout"]').selectOption('balanced-recovery');
await page.locator('select[data-rationale-select="sports-kitchen-1"]').selectOption('not-essential');
assert.deepEqual(await page.locator('select[data-rationale-select="sports-kitchen-0-Pre-Workout"]').inputValue(), 'familiar-and-tolerable');
assert.deepEqual(await page.locator('select[data-rationale-select="sports-kitchen-0-Post-Workout"]').inputValue(), 'balanced-recovery');
await page.locator('button[data-action="check"]').click();
await page.waitForTimeout(450);
assert.match(await page.locator('h1').first().textContent(), /Regenerationskammer/, 'meal builder must accept correct reasoning');

// RED: selected myths without written reasoning must be rejected.
await seed([0,1,2,3,4]);
for (let i = 0; i < 6; i++) { await page.locator(`input[name="myths-${i}"][value="${[0,1,1,2,1,2][i]}"]`).check(); await page.locator(`select[data-rationale-select="myths-${i}"]`).selectOption('absolute'); }
await page.locator('button[data-action="check"]').click();
await page.waitForTimeout(450);
assert.match(await page.locator('h1').first().textContent(), /Fitnessmythen/, 'myths must reject arbitrary reasoning');
for (let i = 0; i < 6; i++) await page.locator(`select[data-rationale-select="myths-${i}"]`).selectOption('context');
await page.locator('button[data-action="check"]').click();
await page.waitForTimeout(450);
assert.match(await page.locator('h1').first().textContent(), /Abschlussübersicht|Fitnessmythen/, 'myths must accept correct reasoning');

// RED: completed results must expose revisit controls.
await seed([0,1,2,3,4,5]);
assert.ok(await page.locator('[data-action="revisit"]').count(), 'results must expose completed-room revisit controls');

const preserved = { startedAt: Date.now(), durationMinutes: 40, completedMissions: [0], codeDigits: { 0: '1' }, hintsUsed: {}, practiceCompletedMissions: [], score: 100, expired: false, practiceMode: false };
const preservedDrafts = { 'fitness-1-reason': 'existing draft' };
await page.evaluate(({ preserved, preservedDrafts }) => { localStorage.setItem('mission-fitness-state', JSON.stringify(preserved)); localStorage.setItem('mission-fitness-drafts', JSON.stringify(preservedDrafts)); }, { preserved, preservedDrafts });
await page.reload();
page.once('dialog', (dialog) => dialog.dismiss());
await page.locator('button[data-action="teacher"]').click();
await page.locator('#duration').selectOption('35');
await page.locator('button[data-action="teacher-save"]').click();
assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mission-fitness-state'))), preserved, 'teacher-save decline must preserve state');
assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mission-fitness-drafts'))), preservedDrafts, 'teacher-save decline must preserve drafts');

await page.reload();
page.once('dialog', (dialog) => dialog.accept());
await page.locator('button[data-action="teacher"]').click();
await page.locator('#preview-room').selectOption('2');
await page.locator('button[data-action="preview"]').click();
await page.locator('button[data-action="home"]').click();
assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mission-fitness-state'))), preserved, 'preview exit must preserve state');
assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mission-fitness-drafts'))), preservedDrafts, 'preview exit must preserve drafts');

await page.reload();
page.once('dialog', (dialog) => dialog.dismiss());
await page.locator('button[data-action="reset"]').click();
assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mission-fitness-state'))), preserved, 'reset decline must preserve state');

const timedOut = { startedAt: Date.now() - 41 * 60 * 1000, durationMinutes: 40, completedMissions: [0], codeDigits: { 0: '1' }, hintsUsed: {}, practiceCompletedMissions: [], score: 100, expired: false, practiceMode: false };
await page.evaluate((timedOut) => localStorage.setItem('mission-fitness-state', JSON.stringify(timedOut)), timedOut);
await page.reload();
await page.locator('button[data-action="practice"]').click();
const afterPractice = await page.evaluate(() => JSON.parse(localStorage.getItem('mission-fitness-state')));
assert.equal(afterPractice.score, 100, 'timeout practice must not add score');
assert.deepEqual(afterPractice.codeDigits, { 0: '1' }, 'timeout practice must not add code digits');

await context.close(); await browser.close(); await new Promise((resolveServer) => server.close(resolveServer));
console.log('OK: risk regressions passed.');
