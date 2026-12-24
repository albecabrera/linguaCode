import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../pages/' + file, import.meta.url), 'utf8');
const catalog = read('index.html');
const cards = [...catalog.matchAll(/<article\b[^>]*>.*?<\/article>/gs)];
const matching = cards.filter((card) => card[0].includes('Resumen &amp; Comentario de texto'));
assert.equal(matching.length, 1, 'Exactly one catalog card');
assert.match(matching[0][0], /data-subject="Spanisch".*Spanisch · Q2.*href="s\/rc\/".*data-share="s\/rc\/"/s);
const short = read('s/rc/index.html');
assert.match(short, /url=\.\.\/\.\.\/resumen-comentario\//);
assert.match(short, /href="\.\.\/\.\.\/resumen-comentario\/"/);
const lesson = read('resumen-comentario/index.html');
assert.match(lesson, /<html lang="es"[ >]/);
for (const id of ['resumen', 'comentario', 'conectores', 'practica', 'checklist', 'compartir']) {
  assert.match(lesson, new RegExp('id="' + id + '"'));
}
assert.match(lesson, /href="\.\.\/s\/rc\/">albecabrera\.github\.io\/linguaCode\/s\/rc\//);
assert.match(lesson, /id="lesson-qr"/);
assert.equal((lesson.match(/type="checkbox"/g) ?? []).length, 6);
assert.equal((lesson.match(/<details>/g) ?? []).length, 2);
assert.doesNotMatch(lesson, /<script[^>]+src="https?:/);
console.log('Resumen & Comentario: catalog, short link and lesson checks passed.');

const { runInNewContext } = await import('node:vm');
const library = read('assets/qrcode-generator.min.js');
const lessonUrl = 'https://albecabrera.github.io/linguaCode/s/rc/';
const expected = {};
runInNewContext(library, expected);
assert.equal(typeof expected.qrcode, 'function');
const expectedQR = expected.qrcode(0, 'M');
expectedQR.addData(lessonUrl);
expectedQR.make();

const link = { textContent: lessonUrl.replace('https://', '') };
const image = { hidden: true };
const lessonDOM = { document: { querySelector: (selector) => ({
  '#lesson-url': link, '#lesson-qr': image,
})[selector] } };
runInNewContext(library, lessonDOM);
runInNewContext(read('resumen-comentario/share.js'), lessonDOM);
assert.equal(image.hidden, false);
assert.equal(image.src, expectedQR.createDataURL(5));

const shareButton = {
  dataset: { share: 's/rc/' },
  addEventListener(event, callback) { this[event] = callback; },
};
const shareDialog = { showModal() { this.open = true; } };
const catalogQR = {};
const input = {};
const filterEmpty = {};
const passive = { addEventListener() {} };
const catalogDOM = {
  URL,
  location: { href: 'https://albecabrera.github.io/linguaCode/' },
  document: {
    querySelector: (selector) => ({
      '#share': shareDialog, '#url': input, '#qr': catalogQR, '#filter-empty': filterEmpty,
      '.close': passive, '#copy': passive,
    })[selector],
    querySelectorAll: (selector) => selector === '[data-share]' ? [shareButton] : [],
  },
};
runInNewContext(library, catalogDOM);
runInNewContext(read('assets/site.js'), catalogDOM);
shareButton.click();
assert.equal(shareDialog.open, true);
assert.equal(input.value, lessonUrl);
assert.equal(catalogQR.src, expectedQR.createDataURL(6, 0));
console.log('Both QR integrations generate the intended public short URL.');
