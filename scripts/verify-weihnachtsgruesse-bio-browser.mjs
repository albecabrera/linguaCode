// Browser verification for "Weihnachtsgrüße Bio 🧬🎄 – Das Geheimnis der Weihnachts-DNA".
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
const { PUBLIC_URL, GREETING, FINAL_MESSAGE, MESSAGE_FRAGMENTS } = await import(
  '../pages/weihnachtsgruesse-bio/bio-data.mjs'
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
    pathname === '' || pathname.endsWith('/') ? `/pages${pathname}index.html` : `/pages${pathname}`;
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
await new Promise((ready) => server.once('listening', ready));
const origin = `http://127.0.0.1:${server.address().port}`;
const GAME = `${origin}${basePath}weihnachtsgruesse-bio/`;
const QR_PAGE = `${GAME}qr-code/`;

const flat = (text) => text.replace(/\s+/g, ' ').trim();

let browser;
try {
  browser = await chromium.launch({ headless: true, timeout: 15000 });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, // iPhone-Größe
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
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 0, `${label}: kein waagerechtes Scrollen (Überlauf ${overflow}px)`);
  };

  // --- Startbildschirm -----------------------------------------------------
  assert.equal(await page.locator('#bio-start-title').textContent(), 'Das Geheimnis der Weihnachts-DNA', 'der Spieltitel steht im Wortlaut');
  assert.ok(flat(await page.locator('#bio-start').innerText()).includes(GREETING), 'die Begrüßung steht im Wortlaut auf dem Bildschirm');
  assert.equal(await page.getByRole('button', { name: 'Mission starten', exact: true }).isVisible(), true, 'der Startknopf heißt „Mission starten“');
  assert.equal(await page.locator('#bio-restart').isHidden(), true, 'Neustart erscheint erst im Spiel');
  await noHorizontalScroll('Start');

  assert.ok((await page.locator('#bio-snow .bio-snow').count()) > 0, 'Schneeflocken fallen');
  assert.ok((await page.locator('#bio-stars .bio-star').count()) > 0, 'Weihnachtssterne leuchten');
  assert.ok((await page.locator('#bio-helix .bio-helix__light').count()) > 0, 'die DNA-Helix trägt weihnachtliche Lichter');
  assert.equal(await page.locator('#bio-helix .bio-helix__strand').count(), 2, 'die Doppelhelix hat zwei Stränge');

  // --- Rätsel 1: Zellbiologie ---------------------------------------------
  await page.getByRole('button', { name: 'Mission starten', exact: true }).click();
  assert.equal(await page.locator('#bio-station-1').isVisible(), true, 'Rätsel 1 startet');
  assert.equal(await page.locator('#bio-progress-list li').count(), 3, 'die Fortschrittsanzeige hat drei Stationen');
  assert.equal(await page.locator('#bio-progress-list li[data-step="1"]').getAttribute('aria-current'), 'step', 'Station 1 ist aktuell');
  assert.equal(await page.locator('#bio-fragments-list .bio-fragments__item--locked').count(), 3, 'alle drei Botschaftsteile sind zunächst verschlüsselt');
  assert.equal((await page.locator('#bio-fragments-list').innerText()).includes('DNA des Lebens'), false, 'vor dem Lösen ist kein Botschaftsteil sichtbar');

  await page.locator('#bio-station-1 .bio-option[data-option="Zellkern"]').click();
  assert.match(await page.locator('#bio-station-1-feedback').textContent(), /noch nicht|Kein Stress|Fast|Ruhe/i, 'falsche Antwort erhält einen freundlichen Hinweis');
  assert.equal(await page.locator('#bio-station-1-burst span').count(), 0, 'ohne richtige Antwort erscheint keine Animation');
  assert.equal(await page.locator('#bio-station-1').isVisible(), true, 'die Seite bleibt bei Rätsel 1');
  assert.equal(await page.locator('#bio-fragments-list .bio-fragments__item--locked').count(), 3, 'ein falscher Versuch schaltet nichts frei');
  assert.equal(await page.locator('#bio-station-1 .bio-option:not([disabled])').count(), 4, 'unbegrenzte Lösungsversuche bleiben möglich');

  await page.locator('#bio-station-1 .bio-option[data-option="Mitochondrium"]').click();
  assert.equal(await page.locator('#bio-station-1 .bio-option[data-option="Mitochondrium"]').evaluate((node) => node.classList.contains('is-correct')), true, 'die richtige Antwort wird positiv markiert');
  assert.ok((await page.locator('#bio-station-1-burst span').count()) > 0, 'bei richtiger Antwort erscheint eine positive Animation');
  assert.equal(await page.locator('#bio-fragments-list .bio-fragments__item--locked').count(), 2, 'nach Rätsel 1 ist ein Teil der Botschaft freigeschaltet');
  assert.ok((await page.locator('#bio-fragments-list').innerText()).includes(MESSAGE_FRAGMENTS[0]), 'der erste Botschaftsteil ist sichtbar');
  await page.locator('#bio-station-2').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#bio-progress-list li[data-step="1"]').getAttribute('class'), 'is-done', 'Station 1 ist abgehakt');

  // --- Rätsel 2: Genetik ---------------------------------------------------
  assert.equal(await page.locator('#bio-station-2 .bio-h2').textContent(), 'Genetik', 'Rätsel 2 heißt Genetik');
  assert.deepEqual(await page.locator('#bio-dna-board .bio-dna-board__cell--template').allInnerTexts(), ['A', 'T', 'G', 'C'], 'der vorgegebene Strang A – T – G – C steht auf dem Bildschirm');
  assert.deepEqual(await page.locator('#bio-dna-board [data-complement]').allInnerTexts(), ['?', '?', '?', '?'], 'die komplementären Basen sind noch offen');
  assert.equal(await page.locator('#bio-dna-rows .bio-base').count(), 16, 'jede Position bietet die vier Basen A, T, G, C zum Antippen');

  const baseButton = (index, base) => page.locator(`#bio-dna-rows .bio-base[data-index="${index}"][data-base="${base}"]`);

  // Falsche Eingabe: A A A A
  for (const index of [0, 1, 2, 3]) {
    await baseButton(index, 'A').click();
  }
  assert.match(flat(await page.locator('#bio-dna-feedback').textContent()), /Noch nicht ganz|Fast/i, 'falsche Basen erhalten einen freundlichen Hinweis');
  assert.ok((await page.locator('#bio-dna-rows .bio-base.is-wrong').count()) > 0, 'falsch gewählte Basen werden markiert');
  assert.equal(await page.locator('#bio-fragments-list .bio-fragments__item--locked').count(), 2, 'falsche Basen schalten keinen Teil frei');
  assert.deepEqual(await page.locator('#bio-dna-board [data-complement]').allInnerTexts(), ['A', 'A', 'A', 'A'], 'die Auswahl wird im Strang gespiegelt');

  // Korrekte Lösung: T – A – C – G
  await baseButton(0, 'T').click();
  await baseButton(1, 'A').click();
  await baseButton(2, 'C').click();
  await baseButton(3, 'G').click();
  assert.deepEqual(await page.locator('#bio-dna-board [data-complement]').allInnerTexts(), ['T', 'A', 'C', 'G'], 'der komplementäre Strang lautet T – A – C – G');
  assert.match(await page.locator('#bio-dna-feedback').textContent(), /Perfekt/, 'die richtige Lösung wird bestätigt');
  assert.ok((await page.locator('#bio-station-2-burst span').count()) > 0, 'die richtige Lösung wird animiert');
  assert.equal(await page.locator('#bio-fragments-list .bio-fragments__item--locked').count(), 1, 'nach Rätsel 2 sind zwei Teile freigeschaltet');
  await page.locator('#bio-station-3').waitFor({ state: 'visible' });

  // --- Rätsel 3: Fotosynthese ---------------------------------------------
  assert.equal(await page.locator('#bio-station-3 .bio-h2').textContent(), 'Fotosynthese', 'Rätsel 3 heißt Fotosynthese');
  assert.match(await page.locator('#bio-station-3 .bio-question').textContent(), /Welches Gas geben Pflanzen bei der Fotosynthese ab\?/, 'die Frage steht im Wortlaut');

  await page.locator('#bio-station-3 .bio-option[data-option="Kohlenstoffdioxid"]').click();
  assert.match(await page.locator('#bio-station-3-feedback').textContent(), /noch nicht|Kein Stress|Fast|Ruhe/i, 'falsche Antwort erhält einen freundlichen Hinweis');
  assert.equal(await page.locator('#bio-fragments-list .bio-fragments__item--locked').count(), 1, 'ein falscher Versuch schaltet nichts frei');

  await page.locator('#bio-station-3 .bio-option[data-option="Sauerstoff"]').click();
  assert.ok((await page.locator('#bio-station-3-burst span').count()) > 0, 'die richtige Antwort wird animiert');
  assert.equal(await page.locator('#bio-fragments-list .bio-fragments__item--locked').count(), 0, 'nach Rätsel 3 ist die ganze Botschaft freigeschaltet');
  await page.locator('#bio-finale').waitFor({ state: 'visible' });

  // --- Überraschung --------------------------------------------------------
  assert.equal(await page.locator('#bio-progress-list li.is-done').count(), 3, 'alle drei Stationen sind erledigt');
  assert.equal(await page.locator('#bio-gift').isVisible(), true, 'das Geschenk ist sichtbar');
  assert.equal(await page.locator('#bio-gift').isEnabled(), true, 'das Geschenk lässt sich antippen');
  assert.equal(await page.locator('#bio-gift-hint').isVisible(), true, 'der Hinweis zum Antippen ist sichtbar');
  assert.equal(await page.locator('#bio-message').isHidden(), true, 'die Botschaft ist noch verborgen');
  const beforeOpen = await page.locator('body').innerText();
  assert.equal(beforeOpen.includes('Dein Alberto'), false, 'die Unterschrift ist vor dem Öffnen nicht sichtbar');
  assert.equal(beforeOpen.includes('Die schönste Formel'), false, 'es gibt keine vorzeitige Botschaft');
  await noHorizontalScroll('Finale geschlossen');

  await page.locator('#bio-gift').click();
  await page.locator('#bio-message').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#bio-gift').evaluate((node) => node.classList.contains('is-open')), true, 'das Geschenk öffnet sich beim Antippen');
  assert.equal(await page.locator('#bio-gift').getAttribute('aria-label'), 'Geschenk geöffnet', 'der Zustand ist auch für Screenreader beschrieben');
  assert.equal(await page.locator('#bio-gift').isDisabled(), true, 'das Geschenk öffnet sich nur einmal');
  assert.equal(await page.locator('#bio-gift-hint').isHidden(), true, 'der Antipp-Hinweis verschwindet');
  const burstSpans = await page.locator('#bio-burst span').count();
  const confetti = await page.locator('#bio-burst span.is-confetti').count();
  const flakes = await page.locator('#bio-burst span.is-flake').count();
  assert.ok(burstSpans > 0, 'goldene Sterne erscheinen');
  assert.ok(confetti > 0, 'Konfetti erscheint');
  assert.ok(flakes > 0, 'Schneeflocken erscheinen');
  const paragraphs = (await page.locator('#bio-message p').allInnerTexts()).map(flat);
  assert.deepEqual(paragraphs, FINAL_MESSAGE.map(flat), 'die persönliche Botschaft erscheint im Wortlaut');
  await noHorizontalScroll('Finale offen');

  // --- Neustart ------------------------------------------------------------
  await page.getByRole('button', { name: 'Neu starten', exact: true }).click();
  assert.equal(await page.locator('#bio-start').isVisible(), true, 'Neustart führt zum Startbildschirm');
  assert.equal(await page.locator('#bio-message').isHidden(), true, 'die Botschaft ist wieder verborgen');
  assert.equal(await page.locator('#bio-message').textContent(), '', 'die Botschaft wird aus dem DOM entfernt');
  assert.equal(await page.locator('#bio-gift').evaluate((node) => node.classList.contains('is-open')), false, 'das Geschenk ist wieder geschlossen');
  assert.equal(await page.locator('#bio-gift').isEnabled(), true, 'das Geschenk lässt sich wieder öffnen');
  assert.equal(await page.locator('#bio-dna-board [data-complement]').allInnerTexts().then((cells) => cells.join('')), '????', 'der DNA-Strang ist zurückgesetzt');
  await page.getByRole('button', { name: 'Mission starten', exact: true }).click();
  assert.equal(await page.locator('#bio-fragments-list .bio-fragments__item--locked').count(), 3, 'die Botschaft ist wieder vollständig verschlüsselt');
  assert.equal(await page.locator('#bio-station-1 .bio-option:not([disabled])').count(), 4, 'die Antworten sind wieder wählbar');

  // --- Schmale und breite Bildschirme --------------------------------------
  await page.setViewportSize({ width: 320, height: 640 });
  await noHorizontalScroll('320px Rätsel 1');
  await page.locator('#bio-station-1 .bio-option[data-option="Mitochondrium"]').click();
  await page.locator('#bio-station-2').waitFor({ state: 'visible' });
  await noHorizontalScroll('320px Rätsel 2');
  await page.setViewportSize({ width: 1440, height: 900 });
  await noHorizontalScroll('Desktop');

  assert.deepEqual(pageErrors, [], `keine Fehler in der Konsole: ${pageErrors.join('; ')}`);
  await context.close();

  // --- prefers-reduced-motion ---------------------------------------------
  const calmContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const calmPage = await calmContext.newPage();
  calmPage.setDefaultTimeout(10000);
  const calmErrors = [];
  calmPage.on('pageerror', (error) => calmErrors.push(error.message));
  await calmPage.goto(GAME);
  assert.equal(await calmPage.locator('#bio-snow .bio-snow').count(), 0, 'bei prefers-reduced-motion entfällt der Schneefall');
  assert.equal(await calmPage.locator('.bio-sky__helix').evaluate((node) => getComputedStyle(node).display), 'none', 'die Helix bleibt bei reduzierter Bewegung ruhig');
  await calmPage.getByRole('button', { name: 'Mission starten', exact: true }).click();
  await calmPage.locator('#bio-station-1 .bio-option[data-option="Mitochondrium"]').click();
  await calmPage.locator('#bio-station-2').waitFor({ state: 'visible' });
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

  const card = catalogPage.locator('article', {
    has: catalogPage.getByRole('heading', { name: 'Weihnachtsgrüße Bio 🧬🎄', exact: true }),
  });
  assert.equal(await card.count(), 1, 'die neue Karte ist im Katalog vorhanden');
  assert.equal(await card.getAttribute('data-subject'), 'Vertretung', 'die Karte gehört zum Bereich Vertretung');
  assert.equal(await card.locator('svg[aria-label="DNA-Doppelhelix mit Weihnachtslichtern"]').count(), 1, 'die Karte zeigt die DNA-Helix mit Weihnachtslichtern');

  await catalogPage.getByRole('button', { name: 'Vertretung', exact: true }).click();
  assert.equal(await card.isVisible(), true, 'der Filter Vertretung zeigt die neue Karte');
  assert.equal(await catalogPage.locator('article', { hasText: 'Mathe-Weihnachtsgrüße' }).isVisible(), true, 'die Mathematik-Weihnachtskarte bleibt sichtbar');
  assert.equal(await catalogPage.locator('.grid article:not([data-subject="Vertretung"])').first().isVisible(), false, 'andere Fächer werden weiterhin ausgeblendet');

  await card.getByRole('button', { name: 'Kurzlink / QR' }).click();
  assert.equal(await catalogPage.locator('#share').isVisible(), true, 'der QR-Dialog öffnet sich');
  assert.equal(await catalogPage.locator('#url').inputValue(), `${origin}${basePath}s/wb/`, 'der geteilte Link zeigt auf den Kurzlink');
  assert.match(await catalogPage.locator('#qr').getAttribute('src'), /^data:image\//, 'der QR-Code wird lokal erzeugt');

  const shortLinkPage = await catalogContext.newPage();
  await shortLinkPage.goto(`${origin}${basePath}s/wb/`);
  await shortLinkPage.waitForURL(GAME);
  assert.equal(await shortLinkPage.locator('#bio-start-title').isVisible(), true, 'der Kurzlink öffnet die Rätselseite direkt');
  await shortLinkPage.close();
  assert.deepEqual(catalogErrors, [], 'der Katalog bleibt fehlerfrei');

  // --- QR-Verwaltung außerhalb des Rätsels --------------------------------
  const qrPage = await catalogContext.newPage();
  const qrErrors = [];
  qrPage.on('pageerror', (error) => qrErrors.push(error.message));
  await qrPage.goto(QR_PAGE);
  assert.equal(await qrPage.locator('#qr-url').inputValue(), PUBLIC_URL, 'die QR-Seite nutzt die öffentliche Adresse');

  const image = await qrPage.locator('#qr-preview').evaluate((node) => ({
    complete: node.complete,
    width: node.naturalWidth,
    height: node.naturalHeight,
    src: node.currentSrc,
  }));
  assert.equal(image.complete, true, 'die druckbare PNG-Datei ist geladen');
  assert.equal(image.width, 1640, 'die PNG-Datei hat 1640 Pixel Breite');
  assert.equal(image.height, 1640, 'die PNG-Datei hat 1640 Pixel Höhe');
  assert.match(image.src, /weihnachtsgruesse-bio-qr\.png$/, 'die Vorschau ist die druckbare PNG-Datei');

  const [pngDownload] = await Promise.all([
    qrPage.waitForEvent('download'),
    qrPage.locator('#qr-png').click(),
  ]);
  assert.equal(pngDownload.suggestedFilename(), 'weihnachtsgruesse-bio-qr.png', 'der PNG-Download trägt einen sprechenden Namen');
  const pngBytes = await readFile(await pngDownload.path());
  assert.deepEqual([...pngBytes.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47], 'die heruntergeladene Datei ist ein echtes PNG');

  const [svgDownload] = await Promise.all([
    qrPage.waitForEvent('download'),
    qrPage.locator('#qr-svg').click(),
  ]);
  assert.match(svgDownload.suggestedFilename(), /weihnachtsgruesse-bio-qr\.svg$/, 'der SVG-Export heißt .svg');
  const svgText = await readFile(await svgDownload.path(), 'utf8');
  assert.match(svgText, /<svg[^>]*viewBox="0 0 \d+ \d+"/, 'das SVG ist ein Vektor-QR-Code');
  assert.match(svgText, /fill="white"/, 'das SVG hat einen weißen Hintergrund');
  assert.match(svgText, /fill="black"/, 'die Module im SVG sind schwarz');

  await qrPage.locator('#qr-copy').click();
  assert.equal(await qrPage.evaluate(() => navigator.clipboard.readText()), PUBLIC_URL, 'der Direktlink landet in der Zwischenablage');
  assert.equal(await qrPage.locator('#qr-copy-status').textContent(), 'Direktlink kopiert.');

  await qrPage.goto(GAME);
  assert.equal(await qrPage.locator('a[href*="qr-code"]').count(), 0, 'die Rätselseite verlinkt nicht auf die QR-Verwaltung');
  assert.deepEqual(qrErrors, [], 'die QR-Seite bleibt fehlerfrei');
  await catalogContext.close();

  console.log('Weihnachtsgrüße Bio (Browser): alle Prüfungen bestanden.');
  console.log('Geprüft: Start → Zellbiologie → Genetik → Fotosynthese → Geschenk → Neustart, Botschaftsteile, Schnee/Helix/Animationen, Katalogkarte, Kurzlink, QR-PNG (1640 px) und SVG.');
} finally {
  if (browser) await browser.close();
  server.close();
}
