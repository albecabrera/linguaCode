// Kreuzworträtsel „ESG Bonn" – alle Antworten sind belegte Fakten der
// Schulhomepage https://www.esgbonn.de (Startseite, Leitbild, Impressum).
// Elf markierte Antworten liefern je einen Buchstaben; in der Reihenfolge
// ihrer sentenceIndex-Werte lesen sie ICHDANKEDIR („Ich danke dir").

export const CROSSWORD_META = {
  slug: 'kreuzwort',
  shortLink: 's/kw/',
  shortLinkUrl: 'https://albecabrera.github.io/linguaCode/s/kw/',
  sentence: 'ICHDANKEDIR',
  sentenceText: 'Ich danke dir',
};

export const CROSSWORD_SOURCES = {
  startseite: 'https://www.esgbonn.de/',
  leitbild: 'https://www.esgbonn.de/leitbild/',
  impressum: 'https://www.esgbonn.de/beispiel-seite/impressum/',
};

// Aufträge: mehrere Aufgabenblöcke, die nacheinander bearbeitet werden.
export const CROSSWORD_AUFTRAG = {
  a1: { key: 'kreuzwort.order.1', entries: ['gesamtschule', 'bonn', 'badgodesberg', 'allee', 'elisabeth', 'bundesstadt', 'kassel', 'ganztagsschule'] },
  a2: { key: 'kreuzwort.order.2', entries: ['vielfalt', 'begabungen', 'leitbild', 'mint', 'musik', 'profil', 'teamteaching', 'chor'] },
  a3: { key: 'kreuzwort.order.3', entries: ['schulgemeinschaft', 'selbert', 'talentscouting', 'terminkalender', 'barrierefreiheit', 'impressum', 'aula', 'artenvielfalt'] },
};

// sentenceIndex: Position des Buchstabens im Satz am Ende (1–11).
// markedIndex: welcher Buchstabe der Antwort in den Satz wandert.
export const CROSSWORD_ENTRIES = [
  { id: 'mint', answer: 'MINT', sentenceIndex: 1, markedIndex: 1, source: 'startseite', clue: 'Profil der ESG neben Musik: Mathematik, Informatik, Naturwissenschaft, Technik (Abkürzung)' },
  { id: 'gesamtschule', answer: 'GESAMTSCHULE', sentenceIndex: 2, markedIndex: 7, source: 'startseite', clue: 'Schulform der ESG – alle Abschlüsse unter einem Dach' },
  { id: 'schulgemeinschaft', answer: 'SCHULGEMEINSCHAFT', sentenceIndex: 3, markedIndex: 2, source: 'startseite', clue: 'Menüpunkt der Homepage neben „Lehren und Lernen“ und „Service & Infos“' },
  { id: 'badgodesberg', answer: 'BADGODESBERG', sentenceIndex: 4, markedIndex: 2, source: 'startseite', clue: 'Bonnischer Stadtteil, in dem die Schule liegt' },
  { id: 'vielfalt', answer: 'VIELFALT', sentenceIndex: 5, markedIndex: 5, source: 'leitbild', clue: 'Leitbild der ESG: „Wir sind eine Gesamtschule der …“' },
  { id: 'bonn', answer: 'BONN', sentenceIndex: 6, markedIndex: 2, source: 'startseite', clue: 'Stadt am Rhein, in der die ESG steht' },
  { id: 'musik', answer: 'MUSIK', sentenceIndex: 7, markedIndex: 4, source: 'startseite', clue: 'Profil der ESG neben MINT – es fördert musikalische Talente' },
  { id: 'allee', answer: 'ALLEE', sentenceIndex: 8, markedIndex: 3, source: 'impressum', clue: 'Elisabeth-Selbert-… 50, 53175 Bonn' },
  { id: 'bundesstadt', answer: 'BUNDESSTADT', sentenceIndex: 9, markedIndex: 3, source: 'impressum', clue: 'Schulträger der ESG: die … Bonn' },
  { id: 'profil', answer: 'PROFIL', sentenceIndex: 10, markedIndex: 4, source: 'startseite', clue: 'MINT-… und Musik-…: was die ESG besonders macht' },
  { id: 'selbert', answer: 'SELBERT', sentenceIndex: 11, markedIndex: 5, source: 'leitbild', clue: 'Nachname der Anwältin und Politikerin, nach der die Schule benannt ist' },

  { id: 'ganztagsschule', answer: 'GANZTAGSSCHULE', sentenceIndex: null, markedIndex: null, source: 'startseite', clue: 'Schule mit Nachmittagsangebot – die Kinder bleiben den ganzen Tag' },
  { id: 'teamteaching', answer: 'TEAMTEACHING', sentenceIndex: null, markedIndex: null, source: 'startseite', clue: '„Gemeinsam unterrichten, individuell begleiten“ – Konzept der ESG' },
  { id: 'begabungen', answer: 'BEGABUNGEN', sentenceIndex: null, markedIndex: null, source: 'leitbild', clue: 'Leitbild: „Wir sind eine Gesamtschule der Vielfalt, für alle …“' },
  { id: 'leitbild', answer: 'LEITBILD', sentenceIndex: null, markedIndex: null, source: 'leitbild', clue: 'Seite auf esgbonn.de, die Schulname und … der Schule beschreibt' },
  { id: 'elisabeth', answer: 'ELISABETH', sentenceIndex: null, markedIndex: null, source: 'leitbild', clue: 'Vorname der Politikerin im Namen der Schule' },
  { id: 'kassel', answer: 'KASSEL', sentenceIndex: null, markedIndex: null, source: 'leitbild', clue: 'Stadt, in der Elisabeth Selbert als Rechtsanwältin arbeitete' },
  { id: 'impressum', answer: 'IMPRESSUM', sentenceIndex: null, markedIndex: null, source: 'impressum', clue: 'Seite mit Anschrift und Urheberrechtshinweis' },
  { id: 'chor', answer: 'CHOR', sentenceIndex: null, markedIndex: null, source: 'startseite', clue: 'Neben Orchester und Instrumentalunterricht Teil des Musik-Profils' },
  { id: 'aula', answer: 'AULA', sentenceIndex: null, markedIndex: null, source: 'startseite', clue: 'Veranstaltungsort der „Winterlichter“ im Terminkalender' },
  { id: 'talentscouting', answer: 'TALENTSCOUTING', sentenceIndex: null, markedIndex: null, source: 'startseite', clue: 'Angebot mit der Uni Bonn, das Schüler bei Entscheidungen über ihren Bildungsweg fördert' },
  { id: 'terminkalender', answer: 'TERMINKALENDER', sentenceIndex: null, markedIndex: null, source: 'startseite', clue: 'Startseiten-Bereich mit „Tag“, „Woche“, „Monat“ und „Schließen“' },
  { id: 'barrierefreiheit', answer: 'BARRIEREFREIHEIT', sentenceIndex: null, markedIndex: null, source: 'startseite', clue: 'Menüpunkt im Kopfbereich der Homepage neben dem RSS-Newsfeed' },
  { id: 'artenvielfalt', answer: 'ARTENVIELFALT', sentenceIndex: null, markedIndex: null, source: 'startseite', clue: '„Tag der …“ – MINT-Projekt der ESG' },
];
