// js/script.js – Advent Calendar Logic

const calendarEl = document.getElementById('calendar');
const countdownSec = document.getElementById('countdown-section');
const countdownDay = document.getElementById('countdown-days');
const modal = document.getElementById('modal');
const modalDay = document.getElementById('modal-day');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');
const modalClose = document.getElementById('modal-close');
const toast = document.getElementById('toast');
const themeToggle = document.getElementById('theme-toggle');
const previewToggle = document.getElementById('preview-toggle');
const adminBadge = document.getElementById('admin-badge');
const progressSection = document.getElementById('progress-section');
const progressFill = document.getElementById('progress-fill');
const progressOpened = document.getElementById('progress-opened');
const classGame = document.getElementById('class-game');
const mathBoardGame = document.getElementById('math-board-game');
const memoryGame = document.getElementById('memory-game');
const memoryGrid = document.getElementById('memory-grid');
const memoryStatus = document.getElementById('memory-status');
const memoryReset = document.getElementById('memory-reset');

// ─── Helpers ────────────────────────────────────────────────────────────────
const STORAGE_KEY = `ac_opened_${new Date().getFullYear()}`;
const THEME_KEY = 'ac_theme';
let previewMode = false;

function getOpened() {
  if (isAdmin()) return [];
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}
function saveOpened(arr) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

function isDecember() {
  return new Date().getMonth() === 11;
}
function todayDay() {
  return new Date().getDate();
}
function isAdmin() {
  return new URLSearchParams(window.location.search).has('admin');
}

function isPreviewMode() {
  return previewMode;
}

function daysUntilDec() {
  const now = new Date();
  const year = now.getFullYear();
  let dec1 = new Date(year, 11, 1);
  if (now >= dec1) dec1 = new Date(year + 1, 11, 1);
  return Math.ceil((dec1 - now) / 86_400_000);
}

// ─── Theme ───────────────────────────────────────────────────────────────────

function initTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  const theme = stored || (prefersLight ? 'light' : 'dark');
  applyTheme(theme);

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });
}

function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}

function updateModeUI() {
  const preview = isPreviewMode();
  previewToggle.classList.toggle('is-active', preview);
  previewToggle.setAttribute('aria-pressed', String(preview));
  previewToggle.setAttribute('aria-label', preview
    ? 'Normalen Modus aktivieren'
    : 'Vorschau-Modus aktivieren');

  const showCountdown = !isDecember() && !isAdmin() && !preview;
  countdownSec.classList.toggle('hidden', !showCountdown);
  progressSection.classList.toggle('hidden', showCountdown);
}

function togglePreviewMode() {
  previewMode = !previewMode;
  updateModeUI();
  calendarEl.replaceChildren();
  buildCalendar();
}

// ─── Toast ───────────────────────────────────────────────────────────────────

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('visible');
  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.classList.add('hidden'), 400);
  }, 2200);
}

// ─── Modal ───────────────────────────────────────────────────────────────────

const MEMORY_PAIRS = [
  ['❄️', 'Schnee'],
  ['🪟', 'Fenster'],
  ['🤫', 'leise'],
  ['🏠', 'Dächer'],
  ['✨', 'Staunen'],
  ['🎄', 'Weihnachtszeit']
];

let memoryCards = [];
let memoryFirstCard = null;
let memoryLocked = false;
let memoryMatches = 0;
let memoryTimer = null;
let closeTimer = null;
let activeDoor = null;

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

async function enterFullscreen() {
  if (!document.fullscreenEnabled || !modal.requestFullscreen) return;
  try { await modal.requestFullscreen(); } catch { /* Smartboard fallback remains active. */ }
}

async function exitFullscreen() {
  if (!document.fullscreenElement || !document.exitFullscreen) return;
  try { await document.exitFullscreen(); } catch { /* The browser may already have exited. */ }
}

function openModal(num, door = null) {
  const story = STORIES[num - 1] || { title: `Tag ${num}`, text: '' };
  modalDay.textContent = `${num}. Dezember`;
  modalTitle.textContent = story.title;
  modalText.textContent = story.text;
  classGame.classList.toggle('hidden', num !== 2);
  mathBoardGame.classList.toggle('hidden', num !== 3);
  if (num === 1) {
    memoryGame.classList.remove('hidden');
    startMemory();
  } else {
    memoryGame.classList.add('hidden');
  }
  activeDoor = door;
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    modal.classList.add('open');
    modalClose.focus();
  });
  enterFullscreen();
}

function startMemory() {
  clearTimeout(memoryTimer);
  memoryFirstCard = null;
  memoryLocked = false;
  memoryMatches = 0;
  memoryCards = shuffle(
    MEMORY_PAIRS.flatMap(([symbol, word], pair) => [
      { value: symbol, pair },
      { value: word, pair }
    ]),
    Date.now()
  );
  memoryGrid.innerHTML = '';
  memoryStatus.textContent = '0 von 6 Paaren gefunden';

  memoryCards.forEach((card, index) => {
    const button = document.createElement('button');
    button.className = 'memory-card';
    button.type = 'button';
    button.dataset.index = index;
    button.setAttribute('aria-label', `Memory-Karte ${index + 1}, verdeckt`);
    button.innerHTML = '<span class="memory-card-back">?</span><span class="memory-card-value"></span>';
    button.addEventListener('click', () => revealMemoryCard(button, card));
    memoryGrid.appendChild(button);
  });
}

function revealMemoryCard(button, card) {
  if (memoryLocked || button.classList.contains('is-revealed') || button.classList.contains('is-matched')) return;

  button.classList.add('is-revealed');
  button.querySelector('.memory-card-value').textContent = card.value;
  button.setAttribute('aria-label', `Memory-Karte: ${card.value}`);

  if (!memoryFirstCard) {
    memoryFirstCard = { button, card };
    return;
  }

  if (memoryFirstCard.card.pair === card.pair && memoryFirstCard.button !== button) {
    memoryFirstCard.button.classList.add('is-matched');
    button.classList.add('is-matched');
    memoryMatches += 1;
    memoryStatus.textContent = memoryMatches === MEMORY_PAIRS.length
      ? '🎉 Volltreffer! Alle Paare gefunden!'
      : `${memoryMatches} von 6 Paaren gefunden`;
    memoryFirstCard = null;
    return;
  }

  memoryLocked = true;
  memoryStatus.textContent = 'Nicht ganz – versucht es noch einmal!';
  const previous = memoryFirstCard.button;
  memoryFirstCard = null;
  memoryTimer = setTimeout(() => {
    previous.classList.remove('is-revealed');
    button.classList.remove('is-revealed');
    previous.querySelector('.memory-card-value').textContent = '';
    button.querySelector('.memory-card-value').textContent = '';
    previous.setAttribute('aria-label', `Memory-Karte ${Number(previous.dataset.index) + 1}, verdeckt`);
    button.setAttribute('aria-label', `Memory-Karte ${Number(button.dataset.index) + 1}, verdeckt`);
    memoryLocked = false;
    memoryStatus.textContent = `${memoryMatches} von 6 Paaren gefunden`;
  }, 850);
}

memoryReset.addEventListener('click', startMemory);

function closeModal() {
  clearTimeout(closeTimer);
  modal.classList.remove('open');
  exitFullscreen();
  closeTimer = setTimeout(() => {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    activeDoor?.focus();
    activeDoor = null;
  }, 350);
}

modalClose.addEventListener('click', closeModal);
document.getElementById('modal').addEventListener('click', e => {
  if (e.target.classList.contains('modal-backdrop')) closeModal();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (document.fullscreenElement) {
    e.preventDefault();
    exitFullscreen();
    return;
  }
  closeModal();
});

// ─── Progress ────────────────────────────────────────────────────────────────

function updateProgress(opened) {
  const count = opened.length;
  progressOpened.textContent = count;
  progressFill.style.width = `${(count / 24) * 100}%`;
}

// ─── Calendar Build ──────────────────────────────────────────────────────────

function buildCalendar() {
  const opened = getOpened();
  const day = isDecember() ? todayDay() : 0;
  const admin = isAdmin();

  if (admin) adminBadge.classList.remove('hidden');
  updateModeUI();
  updateProgress(opened);

  // Shuffle door order for a non-linear layout (deterministic per year)
  const seed = new Date().getFullYear();
  const order = shuffle([...Array(24)].map((_, i) => i + 1), seed);

  order.forEach((num, idx) => {
    const unlocked = admin || isPreviewMode() || (isDecember() && num <= day);
    const alreadyOpen = opened.includes(num);

    const door = document.createElement('div');
    door.className = 'door';
    door.setAttribute('role', 'button');
    door.setAttribute('tabindex', '0');
    door.setAttribute('aria-label', `Türchen ${num}${unlocked ? ' öffnen' : ', noch geschlossen'}`);
    door.style.animationDelay = `${idx * 30}ms`;
    if (alreadyOpen) door.classList.add('is-open');
    if (!unlocked) door.classList.add('is-locked');

    door.innerHTML = `
      <div class="door-inner">
        <div class="door-face door-front">
          <span class="door-num">${num}</span>
          <span class="door-star">✦</span>
        </div>
        <div class="door-face door-back">
          <span class="door-back-icon">🎄</span>
        </div>
      </div>
    `;

    door.addEventListener('click', () => {
      if (!unlocked) {
        door.classList.add('shake');
        setTimeout(() => door.classList.remove('shake'), 500);
        showToast(`Türchen ${num} öffnet am ${num}. Dezember 🔒`);
        return;
      }
      // Mark opened
      if (!alreadyOpen) {
        opened.push(num);
        if (!admin && !isPreviewMode()) saveOpened(opened);
        updateProgress(opened);
        door.classList.add('is-open');
        door.classList.add('just-opened');
        if (!prefersReducedMotion()) {
          spawnParticles(door);
          try { new Audio('assets/open.wav').play(); } catch { }
        }
        setTimeout(() => door.classList.remove('just-opened'), 800);
      }
      openModal(num, door);
    });
    door.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        door.click();
      }
    });

    calendarEl.appendChild(door);
  });
}

// ─── Deterministic shuffle (Fisher-Yates with seeded LCG) ────────────────────

function shuffle(arr, seed) {
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ─── Particle burst ──────────────────────────────────────────────────────────

function spawnParticles(el) {
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = ['#6366f1', '#a855f7', '#22d3ee', '#f5c84c'];
  const count = 12;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.background = colors[i % colors.length];
    const angle = (360 / count) * i * (Math.PI / 180);
    const dist = 60 + Math.random() * 50;
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 850);
  }
}

// ─── Snow ─────────────────────────────────────────────────────────────────────

function initSnow() {
  const canvas = document.getElementById('snow');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const flakes = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.2 + 0.5,
    speed: Math.random() * 0.6 + 0.2,
    drift: (Math.random() - 0.5) * 0.3,
    opacity: Math.random() * 0.4 + 0.15
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const light = document.documentElement.getAttribute('data-theme') === 'light';
    flakes.forEach(f => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = light
        ? `rgba(90,90,120,${f.opacity})`
        : `rgba(255,255,255,${f.opacity})`;
      ctx.fill();
      f.y += f.speed;
      f.x += f.drift;
      if (f.y > canvas.height) { f.y = -5; f.x = Math.random() * canvas.width; }
      if (f.x > canvas.width) f.x = 0;
      if (f.x < 0) f.x = canvas.width;
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// ─── Stars background ─────────────────────────────────────────────────────────

function initStars() {
  const container = document.getElementById('stars');
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('span');
    s.className = 'star';
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.animationDelay = `${Math.random() * 4}s`;
    s.style.animationDuration = `${2 + Math.random() * 3}s`;
    s.style.width = `${Math.random() * 2 + 1}px`;
    s.style.height = s.style.width;
    container.appendChild(s);
  }
}

// ─── Init ─────────────────────────────────────────────────────────────────────

function init() {
  initTheme();
  initStars();
  initSnow();
  countdownDay.textContent = daysUntilDec();
  previewToggle.addEventListener('click', togglePreviewMode);
  updateModeUI();
  buildCalendar();
}

document.addEventListener('DOMContentLoaded', init);
