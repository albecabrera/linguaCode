import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { languages, dictionaries, t, setLanguage, getLanguage, LANGUAGE_STORAGE_KEY } from '../pages/vertretungsstunden/i18n.mjs';

assert.deepEqual(languages.map(({ code }) => code), ['de', 'en', 'es', 'uk']);
assert.deepEqual(languages.map(({ label }) => label), ['Deutsch', 'English', 'Español', 'Українська']);
const deKeys = Object.keys(dictionaries.de).sort();
for (const language of languages) {
  assert.deepEqual(Object.keys(dictionaries[language.code]).sort(), deKeys, `${language.code} must be complete`);
}
const source = await readFile(new URL('../pages/vertretungsstunden/i18n.mjs', import.meta.url), 'utf8');
assert.doesNotMatch(source, /\.\.\.(?:de|en|es)\b/, 'dictionaries must not inherit through spreads');
const keys = ['nav.home', 'game.turn', 'game.checkTurn', 'game.result', 'form.nickname', 'share.title', 'board.square'];
for (const language of languages) {
  setLanguage(language.code);
  for (const key of keys) assert.notEqual(t(key, { name: 'Ada' }), key, `${language.code} is missing ${key}`);
}
setLanguage('de');
assert.equal(t('game.turn', { name: 'Ada' }), 'Ada ist am Zug');
assert.equal(t('game.checkTurn', { name: 'Ada' }), 'Schach! Ada ist am Zug');
assert.equal(t('missing.key'), 'missing.key');
assert.equal(LANGUAGE_STORAGE_KEY, 'linguacode-vertretung-lang');
globalThis.document = { documentElement: {}, dispatchEvent() {} };
globalThis.localStorage = { data: {}, setItem(key, value) { this.data[key] = value; }, getItem(key) { return this.data[key] ?? null; } };
assert.equal(setLanguage('es'), 'es');
assert.equal(getLanguage(), 'es');
assert.equal(globalThis.localStorage.data[LANGUAGE_STORAGE_KEY], 'es');
assert.equal(setLanguage('invalid'), 'de');
assert.equal(globalThis.localStorage.data[LANGUAGE_STORAGE_KEY], 'de');
assert.equal(document.documentElement.lang, 'de');
console.log('vertretungsstunden i18n verification passed');
