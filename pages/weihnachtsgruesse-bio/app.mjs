// Controller for "Weihnachtsgrüße Bio 🧬🎄 – Das Geheimnis der Weihnachts-DNA".
// Static page, no build step: talks only to the DOM and the local data module.

import {
  STATIONS,
  ORGANELLE_QUESTION,
  DNA_STRAND,
  DNA_BASES,
  GAS_QUESTION,
  MESSAGE_FRAGMENTS,
  FINAL_MESSAGE,
  FEEDBACK,
  feedbackFor,
  isCorrectDnaSequence,
  baseComplement,
} from './bio-data.mjs';

const $ = (selector) => document.querySelector(selector);
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const els = {
  start: $('#bio-start'),
  startTitle: $('#bio-start-title'),
  startButton: $('#bio-start-button'),
  restart: $('#bio-restart'),
  game: $('#bio-game'),
  progressItems: [...document.querySelectorAll('#bio-progress-list li')],
  progressStatus: $('#bio-progress-status'),
  fragmentsList: $('#bio-fragments-list'),
  stations: [1, 2, 3].map((id) => $(`#bio-station-${id}`)),
  finale: $('#bio-finale'),
  finaleTitle: $('#bio-finale-title'),
  gift: $('#bio-gift'),
  giftHint: $('#bio-gift-hint'),
  burst: $('#bio-burst'),
  message: $('#bio-message'),
  dnaBoard: $('#bio-dna-board'),
  dnaRows: $('#bio-dna-rows'),
  dnaFeedback: $('#bio-dna-feedback'),
  stars: $('#bio-stars'),
  snow: $('#bio-snow'),
  helix: $('#bio-helix'),
};

const state = {
  done: new Set(),
  attempts: { 1: 0, 2: 0, 3: 0 },
  dna: ['', '', '', ''],
  fragments: 0,
  opened: false,
};

/* ---------- Decoration: stars, snow, DNA helix ---------- */

function buildSky() {
  let stars = '';
  for (let i = 0; i < 44; i += 1) {
    const gold = i % 5 === 0;
    const size = 3 + ((i * 7) % 5);
    const duration = 3.4 + ((i * 13) % 40) / 10;
    const delay = -((i * 17) % 60) / 10;
    stars += `<span class="bio-star${gold ? ' bio-star--gold' : ''}" style="left:${(i * 41) % 100}%;top:${(i * 47) % 90}%;--size:${size}px;--dur:${duration}s;--delay:${delay}s"></span>`;
  }
  els.stars.innerHTML = stars;

  if (prefersReducedMotion()) {
    els.snow.innerHTML = '';
    return;
  }
  let snow = '';
  for (let i = 0; i < 32; i += 1) {
    const size = 4 + ((i * 5) % 6);
    const duration = 11 + ((i * 7) % 90) / 10;
    const delay = -((i * 11) % 160) / 10;
    const drift = ((i % 7) - 3) * 14;
    const opacity = 0.3 + ((i * 3) % 5) / 10;
    snow += `<span class="bio-snow" style="--x:${(i * 29 + 3) % 100}vw;--size:${size}px;--dur:${duration}s;--delay:${delay}s;--drift:${drift}px;--opacity:${opacity}"></span>`;
  }
  els.snow.innerHTML = snow;
}

function buildHelix() {
  const width = 120;
  const height = 640;
  const mid = width / 2;
  const amplitude = 34;
  const period = 170;
  const lights = ['#f2c65c', '#e0594a', '#bfeee0'];

  let markup = '';
  for (const offset of [0, Math.PI]) {
    let path = '';
    for (let y = 0; y <= height; y += 8) {
      const x = mid + Math.sin((y / period) * Math.PI * 2 + offset) * amplitude;
      path += `${y === 0 ? 'M' : 'L'}${x.toFixed(1)},${y}`;
    }
    markup += `<path class="bio-helix__strand${offset ? ' bio-helix__strand--alt' : ''}" d="${path}"/>`;
  }

  for (let i = 0; i < 21; i += 1) {
    const y = 24 + i * 29;
    const phase = (y / period) * Math.PI * 2;
    const x1 = mid + Math.sin(phase) * amplitude;
    const x2 = mid + Math.sin(phase + Math.PI) * amplitude;
    markup += `<line class="bio-helix__rung" x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}"/>`;
    markup += `<circle class="bio-helix__light" cx="${x1.toFixed(1)}" cy="${y}" r="4.6" fill="${lights[i % 3]}" style="--delay:${-((i % 5) * 0.7)}s;--dur:${3 + (i % 4) * 0.6}s"/>`;
    markup += `<circle class="bio-helix__light" cx="${x2.toFixed(1)}" cy="${y}" r="4.6" fill="${lights[(i + 1) % 3]}" style="--delay:${-((i % 3) * 0.9)}s;--dur:${3.4 + (i % 3) * 0.5}s"/>`;
  }

  els.helix.innerHTML = `<svg class="bio-helix" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${markup}</svg>`;
}

/* ---------- Views, progress, fragments ---------- */

function focusHeading(element) {
  if (element) element.focus({ preventScroll: true });
}

function setFeedback(element, message, soft) {
  element.textContent = message;
  element.classList.toggle('is-soft', Boolean(soft));
}

function renderProgress(activeStation) {
  els.progressItems.forEach((item) => {
    const step = Number(item.dataset.step);
    const done = state.done.has(step);
    item.classList.toggle('is-done', done);
    item.classList.toggle('is-current', !done && step === activeStation);
    if (!done && step === activeStation) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
    const label = STATIONS[step - 1].label;
    item.setAttribute('aria-label', done ? `${label}: gelöst` : `${label}: offen`);
  });
  els.progressStatus.textContent =
    activeStation >= 1 && activeStation <= 3
      ? `Station ${activeStation} von 3`
      : 'Alle Stationen gelöst';
}

function renderFragments(newIndex = -1) {
  els.fragmentsList.innerHTML = MESSAGE_FRAGMENTS.map((text, index) => {
    if (index >= state.fragments) {
      return `<li class="bio-fragments__item bio-fragments__item--locked" aria-label="Teil ${index + 1}: noch verschlüsselt"><span class="bio-fragments__mark" aria-hidden="true">🔒</span>Teil ${index + 1}: noch verschlüsselt</li>`;
    }
    const isNew = index === newIndex ? ' bio-fragments__item--new' : '';
    return `<li class="bio-fragments__item${isNew}"><span class="bio-fragments__mark" aria-hidden="true">✦</span><span>${text}</span></li>`;
  }).join('');
}

function showStart() {
  els.start.hidden = false;
  els.game.hidden = true;
  els.restart.hidden = true;
  renderProgress(0);
  focusHeading(els.startTitle);
}

function showStation(station) {
  els.start.hidden = true;
  els.game.hidden = false;
  els.restart.hidden = false;
  els.stations.forEach((section, index) => {
    section.hidden = index + 1 !== station;
  });
  els.finale.hidden = true;
  renderProgress(station);
  focusHeading(els.stations[station - 1].querySelector('.bio-h2'));
}

function showFinale() {
  els.start.hidden = true;
  els.game.hidden = false;
  els.restart.hidden = false;
  els.stations.forEach((section) => {
    section.hidden = true;
  });
  els.finale.hidden = false;
  renderProgress(0);
  focusHeading(els.finaleTitle);
}

/* ---------- Star turns ---------- */

function burstStars(container, count, spread) {
  container.innerHTML = '';
  if (prefersReducedMotion()) return;
  let markup = '';
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + 0.6;
    const distance = spread * (0.55 + ((i * 7) % 5) / 10);
    const dx = Math.round(Math.cos(angle) * distance);
    const dy = Math.round(Math.sin(angle) * distance);
    const delay = ((i * 3) % 6) / 20;
    const duration = 1.1 + ((i * 5) % 6) / 10;
    markup += `<span style="--x:50%;--y:50%;--dx:${dx}px;--dy:${dy}px;--size:${8 + (i % 4) * 4}px;--rot:${(i * 47) % 180}deg;--delay:${delay}s;--dur:${duration}s"></span>`;
  }
  container.innerHTML = markup;
}

function burstFinale() {
  els.burst.innerHTML = '';
  if (prefersReducedMotion()) return;
  const total = 42;
  let markup = '';
  for (let i = 0; i < total; i += 1) {
    const angle = (i / total) * Math.PI * 2;
    const distance = 125 + ((i * 23) % 95);
    const dx = Math.round(Math.cos(angle) * distance);
    const dy = Math.round(Math.sin(angle) * distance * 0.85) - 34;
    const kind = i % 4 === 0 ? ' is-confetti' : i % 4 === 1 ? ' is-flake' : '';
    const delay = ((i * 5) % 8) / 22;
    const duration = 1.5 + ((i * 7) % 7) / 10;
    markup += `<span class="${kind.trim()}" style="--x:50%;--y:58%;--dx:${dx}px;--dy:${dy}px;--size:${kind ? 10 : 10 + (i % 4) * 5}px;--rot:${(i * 61) % 360}deg;--delay:${delay}s;--dur:${duration}s"></span>`;
  }
  els.burst.innerHTML = markup;
  window.setTimeout(() => {
    els.burst.innerHTML = '';
  }, 2800);
}

/* ---------- Shared station completion ---------- */

function unlockFragment(station) {
  state.fragments = Math.min(MESSAGE_FRAGMENTS.length, station);
  renderFragments(station - 1);
}

function completeStation(station, feedbackElement, message) {
  state.done.add(station);
  setFeedback(feedbackElement, message);
  renderProgress(station);
  unlockFragment(station);
  window.setTimeout(() => {
    if (station === 3) showFinale();
    else showStation(station + 1);
  }, 1500);
}

/* ---------- Multiple choice stations (1 and 3) ---------- */

function bindChoiceStation(station, question) {
  const section = els.stations[station - 1];
  const options = [...section.querySelectorAll('.bio-option')];
  const feedback = section.querySelector('.bio-feedback');
  const burst = section.querySelector('.bio-burst');

  options.forEach((button) => {
    button.addEventListener('click', () => {
      if (state.done.has(station)) return;
      if (button.dataset.option === question.answer) {
        button.classList.remove('is-wrong');
        button.classList.add('is-correct');
        options.forEach((option) => {
          option.disabled = true;
        });
        burstStars(burst, 16, 100);
        completeStation(station, feedback, `${FEEDBACK.done} „${question.answer}“ ist richtig!`);
        return;
      }
      state.attempts[station] += 1;
      button.classList.remove('is-wrong');
      void button.offsetWidth;
      button.classList.add('is-wrong');
      window.setTimeout(() => button.classList.remove('is-wrong'), 700);
      setFeedback(feedback, feedbackFor(FEEDBACK.wrong, state.attempts[station] - 1), true);
    });
  });
}

/* ---------- Station 2: complementary DNA strand ---------- */

function buildDnaBoard() {
  els.dnaBoard.innerHTML = `
    <div class="bio-dna-board__row">
      ${DNA_STRAND.map((base) => `<span class="bio-dna-board__cell bio-dna-board__cell--template">${base}</span>`).join('')}
    </div>
    <div class="bio-dna-board__pair">${DNA_STRAND.map(() => '<i></i>').join('')}</div>
    <div class="bio-dna-board__row">
      ${DNA_STRAND.map(
        (_, index) =>
          `<span class="bio-dna-board__cell bio-dna-board__cell--complement" data-complement="${index}">?</span>`,
      ).join('')}
    </div>`;

  els.dnaRows.innerHTML = DNA_STRAND.map(
    (base, index) => `
      <div class="bio-dna-row" data-index="${index}">
        <span class="bio-dna-row__label" aria-hidden="true">${base}</span>
        <div class="bio-dna-row__choices" role="group" aria-label="Komplementäre Base für ${base} an Position ${index + 1}">
          ${DNA_BASES.map(
            (option) =>
              `<button class="bio-base" type="button" data-index="${index}" data-base="${option}" aria-pressed="false" aria-label="${option} für Position ${index + 1}">${option}</button>`,
          ).join('')}
        </div>
      </div>`,
  ).join('');
}

function renderDna() {
  els.dnaBoard.querySelectorAll('[data-complement]').forEach((cell) => {
    const index = Number(cell.dataset.complement);
    const chosen = state.dna[index];
    cell.textContent = chosen || '?';
    cell.classList.toggle('bio-dna-board__cell--filled', Boolean(chosen));
  });

  els.dnaRows.querySelectorAll('.bio-base').forEach((button) => {
    const index = Number(button.dataset.index);
    const selected = state.dna[index] === button.dataset.base;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function bindDna() {
  els.dnaRows.addEventListener('click', (event) => {
    const button = event.target.closest('.bio-base');
    if (!button || state.done.has(2)) return;
    const index = Number(button.dataset.index);
    state.dna[index] = button.dataset.base;
    els.dnaRows.querySelectorAll('.bio-base.is-wrong').forEach((node) => node.classList.remove('is-wrong'));
    renderDna();

    if (!state.dna.every(Boolean)) return;

    if (isCorrectDnaSequence(state.dna)) {
      els.dnaRows.querySelectorAll('.bio-base').forEach((node) => {
        const index = Number(node.dataset.index);
        node.disabled = true;
        node.classList.toggle('is-selected', node.dataset.base === state.dna[index]);
      });
      burstStars(els.stations[1].querySelector('.bio-burst'), 16, 100);
      completeStation(
        2,
        els.dnaFeedback,
        'Perfekt! T – A – C – G ist der komplementäre Strang. 🧬',
      );
      return;
    }

    state.attempts[2] += 1;
    state.dna.forEach((chosen, index) => {
      if (chosen !== baseComplement(DNA_STRAND[index])) {
        const wrong = els.dnaRows.querySelector(`.bio-base.is-selected[data-index="${index}"]`);
        if (wrong) wrong.classList.add('is-wrong');
      }
    });
    setFeedback(els.dnaFeedback, feedbackFor(FEEDBACK.dnaWrong, state.attempts[2] - 1), true);
  });
}

/* ---------- Finale ---------- */

function renderMessage() {
  const styles = ['bio-message__body', 'bio-message__highlight', 'bio-message__sign'];
  els.message.innerHTML = FINAL_MESSAGE.map(
    (line, index) =>
      `<p class="${styles[index] || 'bio-message__body'}" style="--i:${index}">${line}</p>`,
  ).join('');
}

function bindFinale() {
  els.gift.addEventListener('click', () => {
    if (state.opened) return;
    state.opened = true;
    els.gift.classList.add('is-open');
    els.gift.setAttribute('aria-label', 'Geschenk geöffnet');
    els.gift.disabled = true;
    els.giftHint.hidden = true;
    burstFinale();
    renderMessage();
    els.message.hidden = false;
    window.setTimeout(() => {
      els.message.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 120);
  });
}

/* ---------- Restart ---------- */

function resetGame() {
  state.done.clear();
  state.attempts = { 1: 0, 2: 0, 3: 0 };
  state.dna = ['', '', '', ''];
  state.fragments = 0;
  state.opened = false;

  els.stations.forEach((section) => {
    const feedback = section.querySelector('.bio-feedback');
    if (feedback) feedback.textContent = '';
    section.querySelectorAll('.bio-option').forEach((option) => {
      option.disabled = false;
      option.classList.remove('is-correct', 'is-wrong');
    });
    const burst = section.querySelector('.bio-burst');
    if (burst) burst.innerHTML = '';
  });
  els.dnaRows.querySelectorAll('.bio-base').forEach((button) => {
    button.disabled = false;
    button.classList.remove('is-selected', 'is-wrong');
    button.setAttribute('aria-pressed', 'false');
  });
  renderDna();
  renderFragments();

  els.gift.classList.remove('is-open');
  els.gift.disabled = false;
  els.gift.setAttribute('aria-label', 'Geschenk öffnen');
  els.giftHint.hidden = false;
  els.burst.innerHTML = '';
  els.message.hidden = true;
  els.message.innerHTML = '';

  showStart();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

/* ---------- Boot ---------- */

function init() {
  buildSky();
  buildHelix();
  buildDnaBoard();
  renderDna();
  renderFragments();
  renderProgress(0);

  bindChoiceStation(1, ORGANELLE_QUESTION);
  bindDna();
  bindChoiceStation(3, GAS_QUESTION);
  bindFinale();

  els.startButton.addEventListener('click', () => showStation(1));
  els.restart.addEventListener('click', () => resetGame());

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', buildSky);
}

init();
