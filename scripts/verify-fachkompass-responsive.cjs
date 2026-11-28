const { chromium } = require('../.spiele-browser-qa/node_modules/playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    for (const width of [320, 375, 768, 1440, 1920]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto('http://127.0.0.1:8874/');
      const metrics = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        hero: document.querySelector('.hero').getBoundingClientRect().width,
      }));
      assert.ok(metrics.document <= metrics.viewport, `${width}px: horizontal overflow ${JSON.stringify(metrics)}`);
      if (width === 1440) assert.ok(metrics.hero >= 1280, `desktop hero too narrow: ${metrics.hero}px`);
      if (width === 1920) assert.ok(metrics.hero >= 1400, `wide desktop hero too narrow: ${metrics.hero}px`);
      const spanishFilter = page.locator('button[data-filter="Spanisch"]');
      await spanishFilter.click();
      assert.equal(await spanishFilter.getAttribute('aria-pressed'), 'true');
      await page.close();
    }
    console.log('PASS: responsive widths and subject filter');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
