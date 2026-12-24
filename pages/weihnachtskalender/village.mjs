import { houseArt } from './village-art.mjs';

const INTRO_KEY = 'weihnachtskalender:village-intro-seen';
const prefersReduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export async function animateDoor(id, {root = globalThis.document, skip = false, duration = 2500} = {}) {
  const door = root?.querySelector?.(`[data-house-id="${id}"], [data-card-id="${id}"]`);
  if (!door || skip || root.documentElement?.classList.contains('wk-reduced-motion')) return;
  door.classList.add('is-opening');
  // The camera moves towards the door while it swings open.
  const map = door.closest?.('.village-map');
  if (map && door.getBoundingClientRect) {
    const frame = map.getBoundingClientRect();
    const box = door.getBoundingClientRect();
    map.style.setProperty('--dive-x', `${((box.left + box.width / 2 - frame.left) / frame.width) * 100}%`);
    map.style.setProperty('--dive-y', `${((box.top + box.height * 0.72 - frame.top) / frame.height) * 100}%`);
    map.classList.add('is-diving');
  }
  await new Promise((resolve) => {
    let finished = false;
    const finish = () => { if (finished) return; finished = true; globalThis.clearTimeout?.(timer); root.removeEventListener?.('keydown', cancel); door.classList.remove('is-opening'); map?.classList.remove('is-diving'); resolve(); };
    const cancel = (event) => { if (event.key === 'Escape' || event.key === ' ') finish(); };
    const timer = globalThis.setTimeout(finish, Math.min(3000, Math.max(0, duration)));
    root.addEventListener?.('keydown', cancel);
  });
}

export function mountVillage({open = () => {}, onBonus = () => {}, settings = {}} = {}) {
  const root = document.querySelector?.('[data-village-root]') || document;
  const map = root.querySelector?.('#village-map');
  const houses = root.querySelector?.('[data-houses]');
  const intro = root.querySelector?.('[data-intro]');
  const status = root.querySelector?.('[data-status]');
  const progress = root.querySelector?.('[data-progress]');
  const staticCleanups = [];
  let houseCleanups = [];
  let currentSettings = {...settings};
  const reduced = () => Boolean(currentSettings.reducedMotion || prefersReduced() || root.documentElement?.classList.contains('wk-reduced-motion'));
  const listen = (target, event, handler, bucket = staticCleanups) => { if (!target?.addEventListener) return; target.addEventListener(event, handler); bucket.push(() => target.removeEventListener(event, handler)); };
  const setStatus = (message) => { if (status) status.textContent = message; };
  const openCard = (card) => { if (!card) return; open(card.id); };
  const house = (card) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = `house house--${card.state} house-id-${card.id}`; button.dataset.houseId = card.id; button.dataset.cardId = card.id; button.dataset.state = card.state;
    button.setAttribute('aria-label', `${card.title}, ${card.state === 'locked' ? 'verschlossen' : 'öffnen'}`);
    const label = card.state === 'locked' ? 'Bald geöffnet' : card.state === 'completed' ? '✓ Geschafft' : card.state === 'current' ? 'Heute' : 'Öffnen';
    button.innerHTML = `<svg class="house-art" viewBox="0 0 200 240" aria-hidden="true" focusable="false">${houseArt(Number(card.id))}</svg><span class="house-sign"><span class="house-date">${card.unlockDate.slice(8)}.12.</span><small>${label}</small></span>`;
    listen(button, 'click', () => openCard(card), houseCleanups); // Der Host entscheidet auch bei verschlossenen Türen.
    return button;
  };
  const render = (nextCards = [], nextProgress = {}) => {
    houseCleanups.splice(0).forEach((remove) => remove());
    const done = Number(nextProgress.completed?.length ?? nextCards.filter((card) => card.state === 'completed').length);
    houses?.replaceChildren(...nextCards.map(house));
    if (progress) progress.textContent = `${done} von ${nextCards.length || 16} Abenteuern`;
    setStatus(`${done} von ${nextCards.length || 16} Abenteuern entdeckt.`);
  };
  root.querySelectorAll?.('[data-bonus]').forEach((button) => listen(button, 'click', () => {
    onBonus(button.dataset.bonus);
    setStatus(button.dataset.message || 'Dorfgeheimnis entdeckt.');
    button.classList.add('is-found');
  }));
  const enter = root.querySelector?.('[data-enter]');
  listen(enter, 'click', () => { intro?.classList.add('is-hidden'); try { sessionStorage.setItem(INTRO_KEY, '1'); } catch {} map?.focus?.(); });
  const restart = root.querySelector?.('[data-restart]');
  listen(restart, 'click', () => { intro?.classList.remove('is-hidden'); intro?.querySelector('button')?.focus(); });
  const introSeen = () => { try { return sessionStorage.getItem(INTRO_KEY) === '1'; } catch { return false; } };
  let introTimer;
  if (intro && (currentSettings.noIntro || introSeen())) intro.classList.add('is-hidden');
  else if (intro && !reduced()) introTimer = globalThis.setTimeout(() => { intro.classList.add('is-hidden'); map?.focus?.(); try { sessionStorage.setItem(INTRO_KEY, '1'); } catch {} }, 8000);
  if (reduced()) root.documentElement?.classList.add('wk-reduced-motion');
  return {
    render,
    dispose() { globalThis.clearTimeout?.(introTimer); houseCleanups.splice(0).forEach((remove) => remove()); staticCleanups.splice(0).forEach((remove) => remove()); houses?.replaceChildren(); },
    updateSettings(next = {}) { currentSettings = {...currentSettings, ...next}; root.documentElement?.classList.toggle('wk-reduced-motion', reduced()); },
  };
}
