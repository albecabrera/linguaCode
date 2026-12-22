// Browser verification for the Mathe-Weihnachtsgrüße escape game.
// Serves pages/ under /linguaCode/ (like GitHub Pages) and walks through every flow.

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
const { PUBLIC_URL, FINAL_MESSAGE } = await import('../pages/mathe-weihnachtsgruesse/mathe-data.mjs');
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

const GAME = `${origin}${basePath}mathe-weihnachtsgruesse/`;
const QR_PAGE = `${GAME}qr-code/`;

let browser;
try {
  browser = await chromium.launch({
    headless: true,
    timeout: 15000,
    env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: browsersPath },
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, // iPhone 14 Pro Größe
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') pageErrors.push(message.text());
  });

  await page.goto(GAME);

  const noHorizontalScroll = async (label) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.ok(overflow <= 0, `${label}: kein waagerechtes Scrollen (Überlauf ${overflow}px)`);
  };

  // --- Startbildschirm -----------------------------------------------------
  assert.equal(await page.locator('#wg-start-title').isVisible(), true, 'Titel ist sichtbar');
  assert.equal(
    await page.locator('#wg-start-title').textContent(),
    'Die Formel der Dankbarkeit',
    'der Starttitel steht im Wortlaut',
  );
  const startText = await page.locator('#wg-start').innerText();
  for (const line of [
    'Manche Geschenke muss man auspacken.',
    'Andere muss man errechnen.',
    'Drei kleine Rätsel trennen dich von einer persönlichen Weihnachtsbotschaft.',
    'Viel Spaß beim Knobeln!',
  ]) {
    assert.ok(startText.includes(line), `Begrüßung enthält: ${line}`);
  }
  assert.equal(await page.locator('#wg-restart').isHidden(), true, 'Neustart erscheint erst im Spiel');
  await noHorizontalScroll('Start');

  const snowCount = await page.locator('#wg-snow .wg-snow').count();
  assert.ok(snowCount > 0, 'bei normaler Bewegung rieselt Schnee');
  assert.ok((await page.locator('#wg-stars .wg-star').count()) > 0, 'Weihnachtssterne leuchten');

  // --- Station 1 -----------------------------------------------------------
  await page.getByRole('button', { name: 'Rätsel starten', exact: true }).click();
  assert.equal(await page.locator('#wg-station-1').isVisible(), true, 'Station 1 startet');
  assert.equal(await page.locator('#wg-restart').isVisible(), true, 'Neustart ist verfügbar');
  assert.equal(await page.locator('#wg-progress-list li').count(), 3, 'drei Fortschrittsstationen');
  assert.equal(
    await page.locator('#wg-progress-list li[data-step="1"]').getAttribute('aria-current'),
    'step',
    'Station 1 ist als aktueller Schritt markiert',
  );
  assert.match(
    await page.locator('.wg-sequence').innerText(),
    /2\s*–\s*4\s*–\s*8\s*–\s*16\s*–\s*\?/s,
    'die Zahlenfolge steht auf dem Bildschirm',
  );

  await page.fill('#wg-sequence-input', '16');
  await page.getByRole('button', { name: 'Prüfen', exact: true }).click();
  const wrongSequence = await page.locator('#wg-sequence-feedback').textContent();
  assert.match(wrongSequence, /Noch nicht|Fast|Kein Stress|Ruhe|noch nicht/i, 'falsche Antwort erhält freundliche Rückmeldung');
  assert.equal(await page.locator('#wg-station-1').isVisible(), true, 'die Seite bleibt bei Station 1');
  assert.equal(
    await page.locator('#wg-sequence-stars span').count(),
    0,
    'ohne richtige Antwort erscheinen keine Sterne',
  );

  await page.locator('#wg-station-1 .wg-tip summary').click();
  assert.match(
    await page.locator('#wg-station-1 .wg-tip p').innerText(),
    /Jede Zahl ist doppelt so groß wie die vorherige\./,
    'der optionale Tipp ist aufklappbar',
  );

  await page.fill('#wg-sequence-input', '32');
  await page.getByRole('button', { name: 'Prüfen', exact: true }).click();
  assert.match(
    await page.locator('#wg-sequence-feedback').textContent(),
    /Richtig/,
    'die Lösung 32 wird bestätigt',
  );
  assert.ok(
    (await page.locator('#wg-sequence-stars span').count()) > 0,
    'goldene Sterne erscheinen bei richtiger Antwort',
  );
  await page.locator('#wg-station-2').waitFor({ state: 'visible' });
  assert.equal(
    await page.locator('#wg-progress-list li[data-step="1"]').getAttribute('class'),
    'is-done',
    'Station 1 ist im Fortschritt abgehakt',
  );

  // --- Station 2: Sudoku ---------------------------------------------------
  const cells = page.locator('#wg-sudoku .wg-cell');
  assert.equal(await cells.count(), 16, 'das Sudoku hat 16 Felder');
  const givenValues = await page.evaluate(() =>
    [...document.querySelectorAll('#wg-sudoku .wg-cell')]
      .map((cell) => ({ value: cell.textContent.trim(), given: cell.disabled }))
      .filter((cell) => cell.given)
      .map((cell) => cell.value),
  );
  assert.deepEqual(givenValues, ['1', '3', '4', '3', '4', '2', '1', '4', '3', '4', '3', '2'], 'die Vorgaben stehen wie gefordert im Raster');
  assert.equal(
    await page.locator('#wg-sudoku .wg-cell:not([disabled])').count(),
    4,
    'vier Felder sind zu füllen',
  );

  const cellAt = (row, col) => page.locator(`#wg-sudoku .wg-cell[data-row="${row}"][data-col="${col}"]`);

  // Falsche Eingabe: Konflikt in der Zeile
  await cellAt(0, 1).click();
  assert.equal(
    await cellAt(0, 1).evaluate((node) => node.classList.contains('wg-cell--selected')),
    true,
    'das ausgewählte Feld wird hervorgehoben',
  );
  assert.equal(
    await cellAt(0, 2).evaluate((node) => node.classList.contains('wg-cell--peer')),
    true,
    'dieselbe Zeile wird optisch hervorgehoben',
  );
  assert.equal(
    await cellAt(1, 0).evaluate((node) => node.classList.contains('wg-cell--peer')),
    true,
    'derselbe 2×2-Block wird optisch hervorgehoben',
  );
  await page.locator('.wg-key[data-digit="3"]').click();
  assert.equal(
    await cellAt(0, 1).evaluate((node) => node.classList.contains('wg-cell--clash')),
    true,
    'ein Konflikt wird markiert',
  );
  assert.match(
    await page.locator('#wg-sudoku-feedback').textContent(),
    /passt hier noch nicht|Fast!/,
    'falsche Eingabe erhält freundliche Rückmeldung',
  );
  await page.locator('.wg-key[data-clear]').click();
  assert.equal(await cellAt(0, 1).textContent(), '', 'Leeren entfernt die Zahl wieder');

  // Komfortable Eingabe über das Zahlenfeld
  await cellAt(0, 1).click();
  await page.locator('.wg-key[data-digit="2"]').click();
  assert.equal(await cellAt(0, 1).textContent(), '2', 'Zahleneingabe über das Feld funktioniert');

  // Hilfefunktion
  await page.locator('#wg-sudoku-help').click();
  assert.match(
    await page.locator('#wg-sudoku-tip').innerText(),
    /In Zeile 2, Spalte 3 gehört die 1\./,
    'die Hilfefunktion verrät ein Feld',
  );
  assert.equal(await cellAt(1, 2).textContent(), '1', 'der Tipp trägt die richtige Zahl ein');

  // Restliche Felder lösen das Sudoku automatisch
  await cellAt(2, 0).click();
  await page.locator('.wg-key[data-digit="2"]').click();
  await cellAt(3, 3).click();
  await page.locator('.wg-key[data-digit="1"]').click();
  assert.match(
    await page.locator('#wg-sudoku-feedback').textContent(),
    /Perfekt gelöst/,
    'die Lösung wird automatisch erkannt',
  );
  await page.locator('#wg-station-3').waitFor({ state: 'visible' });
  await noHorizontalScroll('Station 3');

  // --- Station 3: Geheimcode ----------------------------------------------
  const codeInputs = page.locator('#wg-code-list .wg-code-exp');
  assert.equal(await codeInputs.count(), 5, 'fünf Rechenaufgaben');
  const expressions = await page.locator('#wg-code-list .wg-code-expr').allInnerTexts();
  assert.deepEqual(
    expressions.map((text) => text.replace(/\s+/g, ' ').replace(/ =\s*$/, '').trim()),
    ['2 + 2', '3 − 2', '7 × 2', '15 − 4', '10 ÷ 2'],
    'die Aufgaben stehen im Wortlaut',
  );

  // Live-Vorschau: 4 → D
  await codeInputs.nth(0).fill('4');
  assert.equal(
    await page.locator('#wg-code-list .wg-code-letter').first().textContent(),
    'D',
    'die Zahl wird direkt in einen Buchstaben übersetzt',
  );

  // Erst eine falsche Antwort mit freundlicher Rückmeldung
  await codeInputs.nth(1).fill('1');
  await codeInputs.nth(2).fill('14');
  await codeInputs.nth(3).fill('11');
  await codeInputs.nth(4).fill('6');
  await page.getByRole('button', { name: 'Code entschlüsseln', exact: true }).click();
  assert.match(
    await page.locator('#wg-code-feedback').textContent(),
    /Noch nicht|Fast|Kein Stress|Ruhe|noch nicht/i,
    'falsche Lösung erhält freundliche Rückmeldung',
  );
  assert.equal(await page.locator('#wg-code-list .is-wrong').count(), 1, 'nur das falsche Feld wird markiert');

  await codeInputs.nth(4).fill('5');
  await page.getByRole('button', { name: 'Code entschlüsseln', exact: true }).click();
  assert.deepEqual(
    await page.locator('#wg-code-list .wg-code-letter').allInnerTexts(),
    ['D', 'A', 'N', 'K', 'E'],
    'die Buchstaben ergeben DANKE',
  );
  await page.locator('#wg-finale').waitFor({ state: 'visible' });

  // --- Finale --------------------------------------------------------------
  assert.equal(
    (await page.locator('#wg-finale-title').textContent()).trim(),
    'DANKE',
    'DANKE erscheint nach der Lösung',
  );
  assert.equal(await page.locator('#wg-finale-title span').count(), 5, 'jeder Buchstabe ist animiert');
  assert.equal(await page.locator('#wg-progress-list li.is-done').count(), 3, 'alle drei Stationen sind erledigt');
  assert.equal(await page.locator('#wg-gift').isVisible(), true, 'das geschlossene Geschenk ist sichtbar');
  assert.equal(
    await page.getByRole('button', { name: 'Geschenk öffnen', exact: true }).isVisible(),
    true,
    'der Knopf „Geschenk öffnen“ ist da',
  );
  assert.equal(await page.locator('#wg-message').isHidden(), true, 'die Botschaft ist noch verborgen');
  const beforeOpen = await page.locator('body').innerText();
  assert.equal(beforeOpen.includes('Vertrauen + Humor'), false, 'die Botschaft ist vor dem Öffnen nicht lesbar');
  assert.equal(beforeOpen.includes('Alberto'), false, 'auch die Unterschrift ist vorher nicht sichtbar');
  await noHorizontalScroll('Finale geschlossen');

  await page.getByRole('button', { name: 'Geschenk öffnen', exact: true }).click();
  await page.locator('#wg-message').waitFor({ state: 'visible' });
  assert.equal(
    await page.locator('#wg-gift').evaluate((node) => node.classList.contains('is-open')),
    true,
    'das Geschenk öffnet sich',
  );
  assert.ok(await page.locator('#wg-burst span').count() > 0, 'goldene Sterne und Konfetti erscheinen');
  const messageText = await page.locator('#wg-message').innerText();
  for (const line of FINAL_MESSAGE) {
    assert.ok(messageText.includes(line), `Botschaft enthält: ${line}`);
  }
  assert.equal(await page.locator('#wg-open-gift').isHidden(), true, 'der Öffnen-Knopf verschwindet');
  await noHorizontalScroll('Finale offen');

  // --- Neustart ------------------------------------------------------------
  await page.getByRole('button', { name: 'Neu starten', exact: true }).click();
  assert.equal(await page.locator('#wg-start').isVisible(), true, 'Neustart führt zum Startbildschirm');
  assert.equal(await page.locator('#wg-station-1').isHidden(), true, 'Stationen sind zurückgesetzt');
  assert.equal(await page.locator('#wg-message').isHidden(), true, 'die Botschaft ist wieder verborgen');
  assert.equal(await page.locator('#wg-message').textContent(), '', 'die Botschaft wird aus dem DOM entfernt');
  assert.equal(await page.locator('#wg-sudoku .wg-cell--solved').count(), 0, 'das Sudoku ist zurückgesetzt');
  assert.equal(await page.locator('#wg-code-list .wg-code-exp').first().inputValue(), '', 'die Code-Felder sind leer');

  // --- Schmale Bildschirme -------------------------------------------------
  await page.setViewportSize({ width: 320, height: 640 });
  await page.getByRole('button', { name: 'Rätsel starten', exact: true }).click();
  await noHorizontalScroll('320px Station 1');
  await page.setViewportSize({ width: 1440, height: 900 });
  await noHorizontalScroll('Desktop');

  assert.deepEqual(pageErrors, [], `keine Fehler in der Konsole: ${pageErrors.join('; ')}`);
  await context.close();

  // --- prefers-reduced-motion ---------------------------------------------
  const calmContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  const calmPage = await calmContext.newPage();
  calmPage.setDefaultTimeout(10000);
  const calmErrors = [];
  calmPage.on('pageerror', (error) => calmErrors.push(error.message));
  await calmPage.goto(GAME);
  assert.equal(
    await calmPage.locator('#wg-snow .wg-snow').count(),
    0,
    'bei prefers-reduced-motion entfällt der Schneefall',
  );
  await calmPage.getByRole('button', { name: 'Rätsel starten', exact: true }).click();
  await calmPage.fill('#wg-sequence-input', '32');
  await calmPage.getByRole('button', { name: 'Prüfen', exact: true }).click();
  await calmPage.locator('#wg-station-2').waitFor({ state: 'visible' });
  assert.deepEqual(calmErrors, [], 'reduzierte Bewegung bleibt fehlerfrei');
  await calmContext.close();

  // --- Katalogkarte unter Vertretung --------------------------------------
  const catalogContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const catalogPage = await catalogContext.newPage();
  catalogPage.setDefaultTimeout(10000);
  const catalogErrors = [];
  catalogPage.on('pageerror', (error) => catalogErrors.push(error.message));
  await catalogPage.goto(`${origin}${basePath}?intro`);

  const card = catalogPage.locator('article', { has: catalogPage.getByRole('heading', { name: 'Mathe-Weihnachtsgrüße', exact: true }) });
  assert.equal(await card.count(), 1, 'die neue Karte ist im Katalog vorhanden');
  assert.equal(await card.getAttribute('data-subject'), 'Vertretung', 'die Karte gehört zum Bereich Vertretung');
  const cardText = await card.textContent();
  assert.ok(cardText.includes('Die Formel der Dankbarkeit'), 'die Karte zeigt den Untertitel');
  assert.ok(
    cardText.includes('Knacke drei kleine mathematische Rätsel und entdecke eine persönliche Weihnachtsbotschaft.'),
    'die Karte zeigt die Beschreibung',
  );
  assert.equal(await card.locator('svg[aria-label="Weihnachtsgeschenk mit mathematischen Symbolen"]').count(), 1, 'die Karte zeigt das Geschenk-Icon');

  await catalogPage.getByRole('button', { name: 'Vertretung', exact: true }).click();
  assert.equal(await card.isVisible(), true, 'der Filter Vertretung zeigt die neue Karte');
  assert.equal(
    await catalogPage.locator('article', { hasText: 'Kreuzworträtsel ESG Bonn' }).isVisible(),
    true,
    'die bestehende Kreuzworträtsel-Karte bleibt sichtbar',
  );
  assert.equal(
    await catalogPage.locator('article', { hasText: 'Vertretungsstunden · Schach' }).isVisible(),
    true,
    'die bestehende Schach-Karte bleibt sichtbar',
  );
  assert.equal(
    await catalogPage.locator('.grid article:not([data-subject="Vertretung"])').first().isVisible(),
    false,
    'andere Fächer werden weiterhin ausgeblendet',
  );

  await card.getByRole('button', { name: 'Kurzlink / QR' }).click();
  assert.equal(await catalogPage.locator('#share').isVisible(), true, 'der QR-Dialog öffnet sich');
  assert.equal(
    await catalogPage.locator('#url').inputValue(),
    `${origin}${basePath}s/wg/`,
    'der geteilte Link zeigt auf den Kurzlink (auf GitHub Pages also auf die öffentliche Adresse)',
  );
  assert.match(await catalogPage.locator('#qr').getAttribute('src'), /^data:image\//, 'der QR-Code wird lokal erzeugt');

  const newTab = await catalogContext.newPage();
  await newTab.goto(`${origin}${basePath}s/wg/`);
  await newTab.waitForURL(`${GAME}`);
  assert.equal(await newTab.locator('#wg-start-title').isVisible(), true, 'der Kurzlink öffnet die Rätselseite direkt');
  assert.deepEqual(catalogErrors, [], 'der Katalog bleibt fehlerfrei');
  await newTab.close();

  // --- QR-Verwaltung außerhalb des Rätsels --------------------------------
  const qrPage = await catalogContext.newPage();
  const qrErrors = [];
  qrPage.on('pageerror', (error) => qrErrors.push(error.message));
  await qrPage.goto(QR_PAGE);
  assert.equal(await qrPage.locator('#qr-url').inputValue(), PUBLIC_URL, 'die QR-Seite nutzt die öffentliche Adresse');

  const canvasInfo = await qrPage.locator('#qr-preview').evaluate((canvas) => {
    const context2d = canvas.getContext('2d');
    const data = context2d.getImageData(0, 0, canvas.width, canvas.height).data;
    let black = 0;
    let white = 0;
    for (let index = 0; index < data.length; index += 4) {
      const [r, g, b] = [data[index], data[index + 1], data[index + 2]];
      if (r === 0 && g === 0 && b === 0) black += 1;
      if (r === 255 && g === 255 && b === 255) white += 1;
    }
    const corner = context2d.getImageData(2, 2, 1, 1).data;
    return { width: canvas.width, height: canvas.height, black, white, corner: [...corner] };
  });
  assert.equal(canvasInfo.width, canvasInfo.height, 'der QR-Code ist quadratisch');
  assert.ok(canvasInfo.width >= 1000, `Druckauflösung: ${canvasInfo.width}px`);
  assert.ok(canvasInfo.black > 0 && canvasInfo.white > 0, 'der QR-Code ist schwarz auf weiß');
  assert.deepEqual(canvasInfo.corner, [255, 255, 255, 255], 'der stille Rand ist weiß');

  const [pngDownload] = await Promise.all([
    qrPage.waitForEvent('download'),
    qrPage.locator('#qr-png').click(),
  ]);
  assert.match(pngDownload.suggestedFilename(), /\.png$/, 'der PNG-Export heißt .png');
  const pngPath = await pngDownload.path();
  const pngBytes = await readFile(pngPath);
  assert.deepEqual([...pngBytes.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47], 'die Datei ist ein echtes PNG');
  assert.ok(pngBytes.length > 10000, 'das PNG hat Druckauflösung');

  const [svgDownload] = await Promise.all([
    qrPage.waitForEvent('download'),
    qrPage.locator('#qr-svg').click(),
  ]);
  assert.match(svgDownload.suggestedFilename(), /\.svg$/, 'der SVG-Export heißt .svg');
  const svgText = await readFile(await svgDownload.path(), 'utf8');
  assert.match(svgText, /<svg[^>]*viewBox="0 0 \d+ \d+"/, 'das SVG ist ein Vektor-QR-Code');
  assert.match(svgText, /fill="white"/, 'das SVG hat einen weißen Hintergrund');
  assert.match(svgText, /fill="black"/, 'die Module im SVG sind schwarz');

  await qrPage.locator('#qr-copy').click();
  assert.equal(
    await qrPage.evaluate(() => navigator.clipboard.readText()),
    PUBLIC_URL,
    'der Direktlink landet in der Zwischenablage',
  );
  assert.equal(await qrPage.locator('#qr-copy-status').textContent(), 'Direktlink kopiert.');

  await qrPage.goto(GAME);
  assert.equal(
    await qrPage.locator('a[href*="qr-code"]').count(),
    0,
    'die Rätselseite verlinkt nicht auf die QR-Verwaltung',
  );
  assert.deepEqual(qrErrors, [], 'die QR-Seite bleibt fehlerfrei');
  await catalogContext.close();

  console.log('Mathe-Weihnachtsgrüße (Browser): alle Prüfungen bestanden.');
  console.log(`Geprüft: Start → Zahlenfolge → Sudoku → Geheimcode → Geschenk → Neustart, Katalogkarte, Kurzlink, QR-Export (${canvasInfo.width}px PNG/SVG).`);
} finally {
  if (browser) await browser.close();
  server.close();
}
