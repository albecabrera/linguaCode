import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {isSnowAnimationEnabled} from '../pages/weihnachtskalender/app.mjs';

const css = await readFile(new URL('../pages/weihnachtskalender/style.css', import.meta.url), 'utf8');
const app = await readFile(new URL('../pages/weihnachtskalender/app.mjs', import.meta.url), 'utf8');

assert.equal(isSnowAnimationEnabled({reducedMotion: false, prefersReducedMotion: false}), true);
assert.equal(isSnowAnimationEnabled({reducedMotion: true, prefersReducedMotion: false}), false);
assert.equal(isSnowAnimationEnabled({reducedMotion: false, prefersReducedMotion: true}), true);
assert.match(css, /\.snow\{[^}]*animation:/);
assert.match(css, /@keyframes snowfall/);
assert.match(css, /prefers-reduced-motion:reduce[^}]*\.snow[^}]*animation:none/);
assert.match(app, /data-motion/);
assert.match(app, /wk-reduced-motion/);
assert.match(app, /classList\.toggle\('wk-reduced-motion', !isSnowAnimationEnabled\(\{reducedMotion: Boolean\(settings\(\)\.reducedMotion\)\}\)\)/);
assert.doesNotMatch(app, /const prefersReducedMotion =/);
console.log('weihnachtskalender snow checks passed');
