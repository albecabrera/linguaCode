import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const exists = async (path) => {
  try {
    await access(new URL(path, root));
    return true;
  } catch {
    return false;
  }
};

const data = await import(new URL('pages/weihnachtsgruesse-bio/bio-data.mjs', root));
const generator = await import(new URL('scripts/generate-weihnachtsgruesse-bio-qr.mjs', root));

const {
  PUBLIC_URL,
  DIRECT_URL,
  GAME_TITLE,
  GREETING,
  STATIONS,
  ORGANELLE_QUESTION,
  DNA_STRAND,
  DNA_BASES,
  DNA_SOLUTION,
  DNA_QUESTION,
  GAS_QUESTION,
  MESSAGE_FRAGMENTS,
  FINAL_MESSAGE,
  FEEDBACK,
  baseComplement,
  complementaryStrand,
  isComplementary,
  isCorrectDnaSequence,
  feedbackFor,
  unlockedFragments,
  fullFragmentText,
} = data;

// --- Titel und Begrüßung ---------------------------------------------------
assert.equal(GAME_TITLE, 'Das Geheimnis der Weihnachts-DNA', 'der Spieltitel steht fest');
assert.equal(
  GREETING,
  'Oh nein! Eine geheime Weihnachtsbotschaft wurde in der DNA verschlüsselt. Nur eine echte Biologin kann sie entschlüsseln. Löse die drei kleinen Rätsel und entdecke deine Weihnachtsüberraschung!',
  'die Begrüßung steht im Wortlaut',
);
assert.deepEqual(
  STATIONS.map((station) => station.label),
  ['Zellbiologie', 'Genetik', 'Fotosynthese'],
  'es gibt drei Stationen in der richtigen Reihenfolge',
);

// --- Rätsel 1: Zellbiologie ------------------------------------------------
assert.equal(
  ORGANELLE_QUESTION.question,
  'Welches Organell wird als Kraftwerk der Zelle bezeichnet?',
  'die Frage zu Zellbiologie steht im Wortlaut',
);
assert.deepEqual(
  [...ORGANELLE_QUESTION.options],
  ['Zellkern', 'Mitochondrium', 'Ribosom', 'Golgi-Apparat'],
  'die vier Antwortfelder stehen im Wortlaut',
);
assert.equal(ORGANELLE_QUESTION.answer, 'Mitochondrium', 'Mitochondrium ist die richtige Antwort');
assert.equal(ORGANELLE_QUESTION.options.includes(ORGANELLE_QUESTION.answer), true, 'die Lösung ist eine der Optionen');
assert.equal(ORGANELLE_QUESTION.options.filter((option) => option === ORGANELLE_QUESTION.answer).length, 1, 'die Lösung kommt nur einmal vor');

// --- Rätsel 2: Genetik -----------------------------------------------------
assert.deepEqual([...DNA_STRAND], ['A', 'T', 'G', 'C'], 'der vorgegebene Strang lautet A – T – G – C');
assert.deepEqual([...DNA_SOLUTION], ['T', 'A', 'C', 'G'], 'der komplementäre Strang lautet T – A – C – G');
assert.deepEqual([...DNA_BASES], ['A', 'T', 'G', 'C'], 'die vier Basen sind anklickbar');
assert.equal(DNA_QUESTION.question, 'Ergänze den komplementären DNA-Strang:', 'die Aufgabenstellung steht im Wortlaut');

assert.equal(baseComplement('A'), 'T', 'A paart mit T');
assert.equal(baseComplement('T'), 'A', 'T paart mit A');
assert.equal(baseComplement('G'), 'C', 'G paart mit C');
assert.equal(baseComplement('C'), 'G', 'C paart mit G');
assert.equal(baseComplement('X'), '', 'unbekannte Basen haben keine Paarung');
assert.deepEqual(complementaryStrand(DNA_STRAND), ['T', 'A', 'C', 'G'], 'der komplementäre Strang wird korrekt berechnet');
assert.equal(isComplementary(DNA_STRAND, DNA_SOLUTION), true, 'T – A – C – G gilt als komplementär');
assert.equal(isCorrectDnaSequence(DNA_SOLUTION), true, 'die Lösung wird als richtig erkannt');
assert.equal(isCorrectDnaSequence(['T', 'A', 'C']), false, 'unvollständige Stränge sind nicht richtig');
assert.equal(isCorrectDnaSequence(['A', 'A', 'A', 'A']), false, 'falsche Basen sind nicht richtig');
assert.equal(isCorrectDnaSequence(['T', 'A', 'G', 'C']), false, 'eine einzelne falsche Base genügt nicht');
assert.equal(isCorrectDnaSequence([]), false, 'ein leerer Strang ist nicht richtig');

// --- Rätsel 3: Fotosynthese ------------------------------------------------
assert.equal(
  GAS_QUESTION.question,
  'Welches Gas geben Pflanzen bei der Fotosynthese ab?',
  'die Frage zu Fotosynthese steht im Wortlaut',
);
assert.deepEqual(
  [...GAS_QUESTION.options],
  ['Stickstoff', 'Kohlenstoffdioxid', 'Sauerstoff', 'Wasserstoff'],
  'die vier Antwortfelder stehen im Wortlaut',
);
assert.equal(GAS_QUESTION.answer, 'Sauerstoff', 'Sauerstoff ist die richtige Antwort');
assert.equal(GAS_QUESTION.options.includes(GAS_QUESTION.answer), true, 'die Lösung ist eine der Optionen');

// --- Botschaft und Freischaltung -------------------------------------------
assert.equal(MESSAGE_FRAGMENTS.length, 3, 'nach jedem Rätsel wird ein Teil der Botschaft freigeschaltet');
assert.deepEqual(unlockedFragments(0), [], 'vor dem ersten Rätsel ist nichts freigeschaltet');
assert.equal(unlockedFragments(1).length, 1, 'nach Rätsel 1 ist ein Teil sichtbar');
assert.equal(unlockedFragments(2).length, 2, 'nach Rätsel 2 sind zwei Teile sichtbar');
assert.equal(unlockedFragments(3).length, 3, 'nach Rätsel 3 sind alle drei Teile sichtbar');
assert.equal(fullFragmentText().includes(FINAL_MESSAGE[0]), true, 'die Teile ergeben den ersten Absatz der Botschaft');
assert.equal(fullFragmentText().includes(FINAL_MESSAGE[1]), true, 'die Teile ergeben den zweiten Absatz der Botschaft');

assert.deepEqual(
  [...FINAL_MESSAGE],
  [
    'Auch wenn uns die DNA des Lebens verbindet, sind es die Menschen, die unseren Alltag besonders machen.',
    'Ich danke dir für die schöne Zusammenarbeit und wünsche dir frohe Weihnachten, erholsame Ferien und einen wunderbaren Start ins neue Jahr!',
    'Dein Alberto',
  ],
  'die persönliche Botschaft steht im Wortlaut',
);

// --- Freundliche Rückmeldungen --------------------------------------------
assert.ok(FEEDBACK.wrong.length > 0, 'es gibt freundliche Hinweise bei falschen Antworten');
assert.ok(FEEDBACK.dnaWrong.length > 0, 'auch die Genetik hat freundliche Hinweise');
assert.equal(feedbackFor(FEEDBACK.wrong, 0).length > 0, true, 'Rückmeldungen sind nicht leer');
for (const message of [...FEEDBACK.wrong, ...FEEDBACK.dnaWrong]) {
  assert.doesNotMatch(message, /falsch|fehler|verloren|strafe|punkte|schade/i, 'keine negativen Bewertungen oder Strafpunkte');
}

// --- Dateien ---------------------------------------------------------------
for (const file of [
  'pages/weihnachtsgruesse-bio/index.html',
  'pages/weihnachtsgruesse-bio/app.mjs',
  'pages/weihnachtsgruesse-bio/bio-data.mjs',
  'pages/weihnachtsgruesse-bio/weihnachten-bio.css',
  'pages/weihnachtsgruesse-bio/qr-code/index.html',
  'pages/weihnachtsgruesse-bio/qr-code/qr-code.mjs',
  'pages/weihnachtsgruesse-bio/qr-code/qr-code.css',
  'pages/weihnachtsgruesse-bio/qr-code/weihnachtsgruesse-bio-qr.png',
  'pages/s/wb/index.html',
  'scripts/generate-weihnachtsgruesse-bio-qr.mjs',
]) {
  assert.equal(await exists(file), true, `${file} fehlt`);
}

const page = await read('pages/weihnachtsgruesse-bio/index.html');
const app = await read('pages/weihnachtsgruesse-bio/app.mjs');
const css = await read('pages/weihnachtsgruesse-bio/weihnachten-bio.css');

assert.match(page, /<html lang="de">/, 'die Seite ist deutschsprachig');
assert.match(page, /<meta name="viewport" content="width=device-width/, 'die Seite ist für iPhones und Smartphones vorbereitet');
assert.match(page, /href="weihnachten-bio\.css"/, 'die Seite lädt ihr eigenes Stylesheet');
assert.match(page, /<script type="module" src="app\.mjs">/, 'die Seite lädt app.mjs als Modul');

// Startbildschirm
assert.match(page, /Das Geheimnis der Weihnachts-DNA/, 'der Spieltitel steht auf dem Startbildschirm');
assert.match(
  page,
  /Oh nein! Eine geheime Weihnachtsbotschaft wurde in der DNA verschlüsselt\. Nur eine echte\s+Biologin kann sie entschlüsseln\. Löse die drei kleinen Rätsel und entdecke deine\s+Weihnachtsüberraschung!/,
  'die Begrüßung steht im Wortlaut auf der Seite',
);
assert.match(page, /id="bio-start-button"[^>]*>Mission starten</, 'der Knopf heißt „Mission starten“');

// Rätsel im Wortlaut
assert.match(page, />Zellbiologie</, 'Rätsel 1 trägt den Titel Zellbiologie');
assert.match(page, />Genetik</, 'Rätsel 2 trägt den Titel Genetik');
assert.match(page, />Fotosynthese</, 'Rätsel 3 trägt den Titel Fotosynthese');
assert.match(page, /Welches Organell wird als Kraftwerk der Zelle bezeichnet\?/, 'die Zellbiologie-Frage steht im Wortlaut');
assert.match(page, /Ergänze den komplementären DNA-Strang:/, 'die Genetik-Aufgabe steht im Wortlaut');
assert.match(page, /Welches Gas geben Pflanzen bei der Fotosynthese ab\?/, 'die Fotosynthese-Frage steht im Wortlaut');
for (const option of ['Zellkern', 'Mitochondrium', 'Ribosom', 'Golgi-Apparat', 'Stickstoff', 'Kohlenstoffdioxid', 'Sauerstoff', 'Wasserstoff']) {
  assert.ok(page.includes(`data-option="${option}"`), `die Antwort „${option}“ ist anklickbar`);
}

// Fortschritt mit drei Stationen
assert.deepEqual(
  [...page.matchAll(/data-step="(\d)"/g)].map((match) => match[1]),
  ['1', '2', '3'],
  'die Fortschrittsanzeige hat genau drei Stationen',
);

// Genetik: anklickbare Buchstaben
assert.match(app, /class="bio-base"[^>]*data-base=/, 'die Basen werden als anklickbare Buchstaben erzeugt');
assert.match(app, /isCorrectDnaSequence\(state\.dna\)/, 'der komplementäre Strang wird geprüft');
assert.match(app, /role="group" aria-label="Komplementäre Base/, 'jede Position hat eine eigene Buchstabengruppe');

// Spiellogik
assert.match(app, /state\.attempts\[station\] \+= 1/, 'falsche Antworten werden freundlich begleitet');
assert.match(app, /feedbackFor\(FEEDBACK\.wrong, state\.attempts\[station\] - 1\)/, 'die Rückmeldung wechselt freundlich');
assert.match(app, /function completeStation/, 'richtige Lösungen schalten die nächste Station frei');
assert.match(app, /unlockFragment\(station\)/, 'nach jeder richtigen Lösung wird ein Teil der Botschaft freigeschaltet');
assert.match(app, /renderFragments\(/, 'die Botschaftsteile werden gerendert');
assert.match(app, /noch verschlüsselt/, 'nicht freigeschaltete Teile bleiben verborgen');
assert.match(page, /id="bio-fragments-list"/, 'die geheime Botschaft hat einen eigenen Bereich');

// Überraschung
assert.match(page, /id="bio-gift"[^>]*class="bio-gift"[^>]*aria-label="Geschenk öffnen"/, 'das Geschenk ist antippbar');
assert.match(page, /id="bio-gift-hint"[^>]*>Tippe auf das Geschenk</, 'ein Hinweis lädt zum Antippen ein');
assert.match(app, /els\.gift\.addEventListener\('click'/, 'das Antippen öffnet das Geschenk');
assert.match(app, /is-confetti/, 'beim Öffnen erscheint Konfetti');
assert.match(app, /is-flake/, 'beim Öffnen erscheinen Schneeflocken');
assert.match(app, /class="bio-helix__light"/, 'die DNA-Helix trägt weihnachtliche Lichter');
assert.match(app, /bio-helix__strand/, 'die DNA-Doppelhelix wird animiert gezeichnet');
assert.match(css, /@keyframes bio-helix-flow/, 'die Helix-Stränge bewegen sich');
assert.match(css, /@keyframes bio-light-pulse/, 'die Lichter an der Helix leuchten');
assert.match(css, /@keyframes bio-fall/, 'es gibt sanft fallende Schneeflocken');
assert.match(css, /@keyframes bio-twinkle/, 'die Sterne funkeln');

// Botschaft erst nach dem Öffnen
assert.doesNotMatch(page, /Dein Alberto/, 'die Unterschrift steht nicht im ausgelieferten HTML');
assert.doesNotMatch(page, /die Menschen, die unseren Alltag besonders machen/, 'die vollständige Botschaft steht nicht im HTML');
assert.match(page, /id="bio-message" class="bio-message" hidden/, 'der Botschaftsbereich startet versteckt und leer');
assert.match(app, /renderMessage\(\);\s*\n\s*els\.message\.hidden = false;/, 'die Botschaft erscheint erst beim Öffnen des Geschenks');

// Design
assert.match(css, /--bio-green-900: #04241a/, 'der Hintergrund ist dunkelgrün');
assert.match(css, /--bio-gold-400: #f2c65c/, 'die Akzente sind golden');
assert.match(css, /--bio-red-400: #e0594a/, 'weihnachtliche Rottöne ergänzen das Design');
assert.match(css, /prefers-reduced-motion: reduce/, 'die Seite berücksichtigt prefers-reduced-motion');
assert.match(app, /prefers-reduced-motion: reduce/, 'auch das Skript fragt die Bewegungsvorliebe ab');
assert.match(css, /overflow-x: hidden/, 'waagerechtes Scrollen wird verhindert');
assert.match(css, /env\(safe-area-inset-top/, 'die Seite berücksichtigt die iPhone-Sicherheitsbereiche');
assert.match(css, /--bio-serif:/, 'die Typografie setzt auf eine elegante Serifenschrift');

// Neustart
assert.match(page, /id="bio-restart"[^>]*>Neu starten</, 'es gibt einen Neustart-Knopf');
assert.match(app, /els\.restart\.addEventListener\('click', \(\) => resetGame\(\)\)/, 'der Neustart setzt das Spiel zurück');
assert.match(app, /state\.fragments = 0;/, 'der Neustart verschlüsselt die Botschaft wieder');

// Keine Übertragung, keine Speicherung, keine externen Abhängigkeiten
const qrPage = await read('pages/weihnachtsgruesse-bio/qr-code/index.html');
const qrScript = await read('pages/weihnachtsgruesse-bio/qr-code/qr-code.mjs');
for (const source of [page, app, qrPage, qrScript]) {
  assert.doesNotMatch(source, /https?:\/\/(?!albecabrera\.github\.io)/, 'keine externen Anfragen oder fremden APIs');
  assert.doesNotMatch(source, /fonts\.googleapis|cdn\.|unpkg|jsdelivr/, 'keine Fremd-CDN-Abhängigkeiten');
}
for (const source of [page, app, qrScript]) {
  assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|WebSocket|sendBeacon/, 'es werden keine Daten übertragen');
  assert.doesNotMatch(source, /localStorage|sessionStorage|document\.cookie|indexedDB/, 'es werden keine Daten gespeichert');
}

// --- QR-Code, Druck-PNG und Direktlink ------------------------------------
assert.equal(PUBLIC_URL, 'https://albecabrera.github.io/linguaCode/s/wb/', 'der öffentliche Kurzlink ist die Druckadresse');
assert.equal(
  DIRECT_URL,
  'https://albecabrera.github.io/linguaCode/weihnachtsgruesse-bio/',
  'die direkte Seitenadresse ist bekannt',
);
const shortLink = await read('pages/s/wb/index.html');
assert.match(shortLink, /http-equiv="refresh" content="0; url=\.\.\/\.\.\/weihnachtsgruesse-bio\/"/, 'der Kurzlink leitet auf die Rätselseite weiter');
assert.match(shortLink, /location\.replace\('\.\.\/\.\.\/weihnachtsgruesse-bio\/'\)/, 'der Kurzlink funktioniert auch per Skript');

assert.doesNotMatch(page, /qr-code\//, 'die QR-Verwaltung ist nicht Teil des Rätselablaufs');
assert.match(qrPage, /<meta name="robots" content="noindex">/, 'die Verwaltungsseite bleibt aus Suchmaschinen heraus');
assert.match(qrPage, /qrcode-generator\.min\.js/, 'die QR-Seite nutzt den lokalen QR-Generator');
assert.match(qrPage, /href="weihnachtsgruesse-bio-qr\.png" download="weihnachtsgruesse-bio-qr\.png"/, 'die druckbare PNG-Datei steht zum Download bereit');
assert.match(qrPage, /src="weihnachtsgruesse-bio-qr\.png"/, 'die PNG-Datei wird als Vorschau angezeigt');
assert.match(qrScript, /import \{ PUBLIC_URL, DIRECT_URL \} from '\.\.\/bio-data\.mjs'/, 'der QR-Code nutzt die öffentliche Adresse');
assert.match(qrScript, /createSvgTag\(/, 'der QR-Code lässt sich als SVG exportieren');
assert.match(qrScript, /QUIET_ZONE_MODULES = 4/, 'der QR-Code behält den stillen Rand für gute Scanbarkeit');
assert.match(qrScript, /ERROR_CORRECTION = 'M'/, 'die Fehlerkorrekturstufe ist festgelegt');
assert.match(qrPage, /id="qr-copy"[^>]*>Link kopieren</, 'der Direktlink lässt sich kopieren');
assert.match(qrScript, /navigator\.clipboard\.writeText\(PUBLIC_URL\)/, 'der Kopierknopf nutzt die öffentliche Adresse');

// Druck-PNG: echte PNG-Datei, hohe Auflösung, identisch mit dem Generator
const png = await readFile(new URL('pages/weihnachtsgruesse-bio/qr-code/weihnachtsgruesse-bio-qr.png', root));
assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'die Datei ist ein echtes PNG');
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
assert.equal(width, 1640, 'die PNG-Breite hat Druckauflösung');
assert.equal(height, 1640, 'die PNG-Höhe hat Druckauflösung');
assert.equal(width, generator.qrPngInfo().size, 'die PNG-Größe entspricht dem QR-Raster');
assert.equal(Buffer.compare(png, generator.buildQrPng()), 0, 'die PNG-Datei entspricht dem QR-Code der öffentlichen Adresse');
assert.notEqual(Buffer.compare(png, generator.buildQrPng(DIRECT_URL)), 0, 'die PNG-Datei kodiert genau die Druckadresse');

// --- Katalogkarte unter Vertretung -----------------------------------------
const catalog = await read('pages/index.html');
assert.match(
  catalog,
  /<article data-subject="Vertretung"><svg class="preview-svg"[^>]*aria-label="DNA-Doppelhelix mit Weihnachtslichtern"/,
  'die Karte zeigt eine DNA-Doppelhelix mit Weihnachtslichtern',
);
assert.match(catalog, /<h2>Weihnachtsgrüße Bio 🧬🎄<\/h2>/, 'der Kartentitel steht im Wortlaut');
assert.match(catalog, /<a href="weihnachtsgruesse-bio\/">Mission starten<\/a>/, 'die Karte öffnet die Rätselseite');
assert.match(catalog, /data-share="s\/wb\/"/, 'die Karte teilt den Kurzlink samt QR-Code');
assert.match(catalog, /<h2>Mathe-Weihnachtsgrüße<\/h2>/, 'die Mathematik-Weihnachtskarte bleibt erhalten');
assert.match(catalog, /<h2>Vertretungsstunden · Schach<\/h2>/, 'die Schach-Karte bleibt erhalten');
assert.match(catalog, /<h2>Kreuzworträtsel ESG Bonn<\/h2>/, 'die Kreuzworträtsel-Karte bleibt erhalten');
assert.equal([...catalog.matchAll(/<article data-subject=/g)].length, 35, 'alle bestehenden Karten sind vorhanden, plus die neue');
assert.equal([...catalog.matchAll(/class="filter-button[ "]/g)].length, 8, 'die Fachfilter bleiben unverändert');

// --- Dokumentation ---------------------------------------------------------
const readme = await read('README.md');
assert.match(readme, /Weihnachtsgrüße Bio/, 'die README beschreibt die neue Anwendung');
assert.match(readme, /verify-weihnachtsgruesse-bio\.mjs/, 'die README nennt die Prüfung');
console.log('Weihnachtsgrüße Bio: alle Prüfungen bestanden.');
console.log(`Rätsel 1: ${ORGANELLE_QUESTION.answer} · Rätsel 2: ${DNA_STRAND.join('–')} → ${DNA_SOLUTION.join('–')} · Rätsel 3: ${GAS_QUESTION.answer}`);
console.log(`Druck-PNG: ${width} × ${height} px für ${PUBLIC_URL}`);
