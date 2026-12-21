// Wörterbuch des Kreuzworträtsels: de (Standard), en, es, uk – identische Schlüssel in allen vier Sprachen.
export const LANGUAGE_STORAGE_KEY = 'linguacode-kreuzwort-lang';
export const languages = [
  { code: 'de', label: 'Deutsch' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'uk', label: 'Українська' },
];

const de = {
  "kreuzwort.languageLabel": "Sprache",
  "kreuzwort.skip": "Zum Inhalt springen",
  "kreuzwort.docTitle": "Kreuzworträtsel ESG Bonn · LinguaCode",
  "kreuzwort.kicker": "Vertretungsstunden · Rätsel",
  "kreuzwort.title": "Kreuzworträtsel ESG Bonn",
  "kreuzwort.subtitle": "Alle Antworten stehen auf www.esgbonn.de.",
  "kreuzwort.progress": "Auftrag {order} von {orders} · {solved} von {total} Antworten",
  "kreuzwort.sentenceLabel": "Lösungssatz",
  "kreuzwort.gridLabel": "Rätselraster",
  "kreuzwort.cluesLabel": "Fragen",
  "kreuzwort.erase": "Löschen",
  "kreuzwort.restart": "Neu starten",
  "kreuzwort.sourceNote": "Quelle: www.esgbonn.de",
  "kreuzwort.sourceLink": "Quelle",
  "kreuzwort.orderLocked": "Löse zuerst den vorigen Auftrag.",
  "kreuzwort.order.1": "Auftrag 1 · Rund um die Schule",
  "kreuzwort.order.2": "Auftrag 2 · Profil und Leitbild",
  "kreuzwort.order.3": "Auftrag 3 · Leben auf der Homepage",
  "kreuzwort.finalKicker": "Alle Aufträge gelöst",
  "kreuzwort.finalNote": "Alle {total} Antworten stammen von www.esgbonn.de.",
  "kreuzwort.qrAlt": "QR-Code für den Kurzlink",
  "kreuzwort.qrError": "QR-Code konnte nicht erstellt werden.",
  "kreuzwort.shortLinkLabel": "Kurzlink",
  "kreuzwort.copyLink": "Link kopieren",
  "kreuzwort.copied": "Kopiert",
};

const en = {
  "kreuzwort.languageLabel": "Language",
  "kreuzwort.skip": "Skip to content",
  "kreuzwort.docTitle": "ESG Bonn Crossword · LinguaCode",
  "kreuzwort.kicker": "Cover lessons · Puzzle",
  "kreuzwort.title": "ESG Bonn Crossword",
  "kreuzwort.subtitle": "All answers come from www.esgbonn.de.",
  "kreuzwort.progress": "Task {order} of {orders} · {solved} of {total} answers",
  "kreuzwort.sentenceLabel": "Hidden sentence",
  "kreuzwort.gridLabel": "Crossword grid",
  "kreuzwort.cluesLabel": "Clues",
  "kreuzwort.erase": "Erase",
  "kreuzwort.restart": "Restart",
  "kreuzwort.sourceNote": "Source: www.esgbonn.de",
  "kreuzwort.sourceLink": "Source",
  "kreuzwort.orderLocked": "Solve the previous task first.",
  "kreuzwort.order.1": "Task 1 · Around the school",
  "kreuzwort.order.2": "Task 2 · Profile and mission",
  "kreuzwort.order.3": "Task 3 · Life on the homepage",
  "kreuzwort.finalKicker": "All tasks solved",
  "kreuzwort.finalNote": "All {total} answers come from www.esgbonn.de.",
  "kreuzwort.qrAlt": "QR code for the short link",
  "kreuzwort.qrError": "The QR code could not be created.",
  "kreuzwort.shortLinkLabel": "Short link",
  "kreuzwort.copyLink": "Copy link",
  "kreuzwort.copied": "Copied",
};

const es = {
  "kreuzwort.languageLabel": "Idioma",
  "kreuzwort.skip": "Saltar al contenido",
  "kreuzwort.docTitle": "Crucigrama ESG Bonn · LinguaCode",
  "kreuzwort.kicker": "Clases de sustitución · Crucigrama",
  "kreuzwort.title": "Crucigrama ESG Bonn",
  "kreuzwort.subtitle": "Todas las respuestas están en www.esgbonn.de.",
  "kreuzwort.progress": "Tarea {order} de {orders} · {solved} de {total} respuestas",
  "kreuzwort.sentenceLabel": "Frase oculta",
  "kreuzwort.gridLabel": "Cuadrícula del crucigrama",
  "kreuzwort.cluesLabel": "Preguntas",
  "kreuzwort.erase": "Borrar",
  "kreuzwort.restart": "Reiniciar",
  "kreuzwort.sourceNote": "Fuente: www.esgbonn.de",
  "kreuzwort.sourceLink": "Fuente",
  "kreuzwort.orderLocked": "Resuelve primero la tarea anterior.",
  "kreuzwort.order.1": "Tarea 1 · Alrededor del colegio",
  "kreuzwort.order.2": "Tarea 2 · Perfil e identidad",
  "kreuzwort.order.3": "Tarea 3 · Vida en la página web",
  "kreuzwort.finalKicker": "Todas las tareas resueltas",
  "kreuzwort.finalNote": "Las {total} respuestas proceden de www.esgbonn.de.",
  "kreuzwort.qrAlt": "Código QR del enlace corto",
  "kreuzwort.qrError": "No se pudo crear el código QR.",
  "kreuzwort.shortLinkLabel": "Enlace corto",
  "kreuzwort.copyLink": "Copiar enlace",
  "kreuzwort.copied": "Copiado",
};

const uk = {
  "kreuzwort.languageLabel": "Мова",
  "kreuzwort.skip": "Перейти до вмісту",
  "kreuzwort.docTitle": "Кросворд ESG Bonn · LinguaCode",
  "kreuzwort.kicker": "Заміни · Кросворд",
  "kreuzwort.title": "Кросворд ESG Bonn",
  "kreuzwort.subtitle": "Усі відповіді є на www.esgbonn.de.",
  "kreuzwort.progress": "Завдання {order} із {orders} · {solved} із {total} відповідей",
  "kreuzwort.sentenceLabel": "Приховане речення",
  "kreuzwort.gridLabel": "Сітка кросворду",
  "kreuzwort.cluesLabel": "Запитання",
  "kreuzwort.erase": "Стерти",
  "kreuzwort.restart": "Почати знову",
  "kreuzwort.sourceNote": "Джерело: www.esgbonn.de",
  "kreuzwort.sourceLink": "Джерело",
  "kreuzwort.orderLocked": "Спочатку розв’яжи попереднє завдання.",
  "kreuzwort.order.1": "Завдання 1 · Навколо школи",
  "kreuzwort.order.2": "Завдання 2 · Профіль і цінності",
  "kreuzwort.order.3": "Завдання 3 · Життя на головній сторінці",
  "kreuzwort.finalKicker": "Усі завдання розв’язані",
  "kreuzwort.finalNote": "Усі {total} відповіді взято з www.esgbonn.de.",
  "kreuzwort.qrAlt": "QR-код короткого посилання",
  "kreuzwort.qrError": "Не вдалося створити QR-код.",
  "kreuzwort.shortLinkLabel": "Коротке посилання",
  "kreuzwort.copyLink": "Копіювати посилання",
  "kreuzwort.copied": "Скопійовано",
};

export const dictionaries = { de, en, es, uk };
let current = 'de';

export function getLanguage() { return current; }
export function setLanguage(language) {
  current = dictionaries[language] ? language : 'de';
  if (typeof document !== 'undefined') {
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, current); } catch { /* optionale Speicherung */ }
    document.documentElement.lang = current;
    document.dispatchEvent(new CustomEvent('kreuzwort-languagechange', { detail: current }));
  }
  return current;
}
export function t(key, params = {}) {
  const value = dictionaries[current][key] ?? de[key] ?? key;
  return String(value).replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`);
}
if (typeof document !== 'undefined') {
  let stored = 'de';
  try { stored = localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'de'; } catch { /* optionale Speicherung */ }
  setLanguage(stored);
}
