import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';

const page = readFileSync(new URL('../pages/index.html', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../pages/assets/fachkompass.css', import.meta.url), 'utf8');
const script = readFileSync(new URL('../pages/assets/catalog.js', import.meta.url), 'utf8');
assert.match(page, /<title>Fachkompass · LinguaCode<\/title>/);
assert.match(page, /Welches Fach übst du heute\?/);
assert.match(page, /src="assets\/esg-logo\.svg"/);
assert.match(page, /class="independent-catalog-entry"[\s\S]*href="spiele\/"/);
for (const subject of ['Spanisch', 'Englisch', 'Informatik', 'Mathematik', 'Sport']) assert.match(page, new RegExp(`data-filter="${subject}"`));
assert.match(page, /id="filter-count"[^>]*role="status"/);
assert.match(styles, /prefers-reduced-motion:reduce/);
for (const [, href] of script.matchAll(/^    '([^']+\/)': \[/gm)) assert.ok(page.includes(`<a href="${href}">`), `cover without a card: ${href}`);
assert.match(styles, /--fk-navy:#172554/);
assert.match(script, /updateFilterCount/);
assert.ok(existsSync(new URL('../pages/assets/esg-logo.svg', import.meta.url)));
assert.match(readFileSync(new URL('../pages/assets/esg-logo.svg', import.meta.url), 'utf8'), /^<svg[\s\S]*<\/svg>\s*$/);
console.log('PASS: Fachkompass catalog structure, logo asset, filter count, covers and reduced motion checks.');
