// Einstieg der eigenen Seite „Kreuzworträtsel ESG Bonn": Sprachumschalter,
// Dokumenttitel und die Rätselansicht. Kein Netzwerk, keine Anmeldung.

import { mountKreuzwort } from './kreuzwort-view.mjs';
import { languages, t, setLanguage, getLanguage } from './i18n.mjs';

const app = document.querySelector('#app');
const langHost = document.querySelector('#kw-language');
const skip = document.querySelector('.kw-skip');

const handle = mountKreuzwort(app, {});

function renderLanguage() {
  document.title = t('kreuzwort.docTitle');
  if (skip) skip.textContent = t('kreuzwort.skip');
  if (!langHost) return;
  langHost.setAttribute('aria-label', t('kreuzwort.languageLabel'));
  langHost.replaceChildren(...languages.map(({ code, label }) => {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.className = `kw-top__choice${getLanguage() === code ? ' is-active' : ''}`;
    choice.textContent = label;
    choice.lang = code;
    choice.setAttribute('aria-pressed', String(getLanguage() === code));
    choice.addEventListener('click', () => setLanguage(code));
    return choice;
  }));
}

document.addEventListener('kreuzwort-languagechange', () => {
  handle.refreshLanguage();
  renderLanguage();
});

renderLanguage();
