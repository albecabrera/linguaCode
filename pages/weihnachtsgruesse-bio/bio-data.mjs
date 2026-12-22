// Data and rules for "Weihnachtsgrüße Bio 🧬🎄 – Das Geheimnis der Weihnachts-DNA".
// No DOM access here so the verification scripts can import this module in Node.

export const PUBLIC_URL = 'https://albecabrera.github.io/linguaCode/s/wb/';
export const DIRECT_URL = 'https://albecabrera.github.io/linguaCode/weihnachtsgruesse-bio/';

export const GAME_TITLE = 'Das Geheimnis der Weihnachts-DNA';

export const GREETING =
  'Oh nein! Eine geheime Weihnachtsbotschaft wurde in der DNA verschlüsselt. Nur eine echte Biologin kann sie entschlüsseln. Löse die drei kleinen Rätsel und entdecke deine Weihnachtsüberraschung!';

export const STATIONS = Object.freeze([
  Object.freeze({ id: 1, label: 'Zellbiologie' }),
  Object.freeze({ id: 2, label: 'Genetik' }),
  Object.freeze({ id: 3, label: 'Fotosynthese' }),
]);

export const ORGANELLE_QUESTION = Object.freeze({
  title: 'Zellbiologie',
  question: 'Welches Organell wird als Kraftwerk der Zelle bezeichnet?',
  options: Object.freeze(['Zellkern', 'Mitochondrium', 'Ribosom', 'Golgi-Apparat']),
  answer: 'Mitochondrium',
  tip: 'Das „Kraftwerk“ gewinnt Energie in Form von ATP und besitzt eine eigene DNA.',
});

export const DNA_STRAND = Object.freeze(['A', 'T', 'G', 'C']);
export const DNA_BASES = Object.freeze(['A', 'T', 'G', 'C']);
export const DNA_SOLUTION = Object.freeze(['T', 'A', 'C', 'G']);
export const DNA_QUESTION = Object.freeze({
  title: 'Genetik',
  question: 'Ergänze den komplementären DNA-Strang:',
  tip: 'Denk an die Basenpaarung: A paart immer mit T – und G immer mit C.',
});

export const GAS_QUESTION = Object.freeze({
  title: 'Fotosynthese',
  question: 'Welches Gas geben Pflanzen bei der Fotosynthese ab?',
  options: Object.freeze(['Stickstoff', 'Kohlenstoffdioxid', 'Sauerstoff', 'Wasserstoff']),
  answer: 'Sauerstoff',
  tip: 'Bei der Fotosynthese entsteht Traubenzucker – und ein Gas, das wir zum Atmen brauchen.',
});

export const MESSAGE_FRAGMENTS = Object.freeze([
  'Auch wenn uns die DNA des Lebens verbindet,',
  'sind es die Menschen, die unseren Alltag besonders machen.',
  'Ich danke dir für die schöne Zusammenarbeit und wünsche dir frohe Weihnachten, erholsame Ferien und einen wunderbaren Start ins neue Jahr!',
]);

export const FINAL_MESSAGE = Object.freeze([
  'Auch wenn uns die DNA des Lebens verbindet, sind es die Menschen, die unseren Alltag besonders machen.',
  'Ich danke dir für die schöne Zusammenarbeit und wünsche dir frohe Weihnachten, erholsame Ferien und einen wunderbaren Start ins neue Jahr!',
  'Dein Alberto',
]);

export const FEEDBACK = Object.freeze({
  wrong: Object.freeze([
    'Das ist es noch nicht – probier es gleich noch einmal.',
    'Kein Stress, du hast alle Zeit der Welt. Schau dir die Frage in Ruhe an.',
    'Fast! Der Tipp bringt dich sicher weiter.',
    'Noch nicht ganz. Jeder neue Versuch bringt dich näher ans Geheimnis.',
  ]),
  dnaWrong: Object.freeze([
    'Noch nicht ganz: A paart immer mit T – und G mit C.',
    'Fast! Prüfe die Basenpaarung noch einmal von links nach rechts.',
  ]),
  fragmentUnlocked: 'Ein Teil der Botschaft ist freigeschaltet.',
  done: 'Geschafft!',
});

export const COMPLEMENT = Object.freeze({ A: 'T', T: 'A', G: 'C', C: 'G' });

export function baseComplement(base) {
  return COMPLEMENT[String(base).toUpperCase()] || '';
}

export function complementaryStrand(template) {
  return template.map((base) => baseComplement(base));
}

export function isComplementary(template, chosen) {
  const expected = complementaryStrand(template);
  return chosen.length === expected.length && chosen.every((base, index) => base === expected[index]);
}

export function isCorrectDnaSequence(chosen) {
  return chosen.length === DNA_SOLUTION.length && chosen.every((base, index) => base === DNA_SOLUTION[index]);
}

export function feedbackFor(list, attempt) {
  return list[attempt % list.length];
}

export function unlockedFragments(solvedCount) {
  return MESSAGE_FRAGMENTS.slice(0, Math.max(0, Math.min(solvedCount, MESSAGE_FRAGMENTS.length)));
}

export function fullFragmentText() {
  return MESSAGE_FRAGMENTS.join(' ');
}
