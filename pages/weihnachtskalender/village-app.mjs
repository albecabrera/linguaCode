import {mountVillage as mountScene, animateDoor} from './village.mjs';
import {createVillageState} from './village-state.mjs';
import {createAudioController} from './village-audio.mjs';

const BOOT_KEY = '__wkVillageHost';
const BRIEFS = {
  '001': 'Die geheime Weihnachtsmission', '002': 'Schneeballschlacht', '003': 'Nicht lachen!', '004': 'Escape Room',
  '005': 'Das Weihnachtsmusikquiz', '006': 'Verrückte Wintertiere', '007': 'Gehirnjogging', '008': 'Der Geschenkefänger',
  '009': 'Weihnachts-Dance-Challenge', '010': 'Der geheime Wichtelcode', '011': 'Magisches Winterexperiment', '012': 'Adlerauge',
  '013': 'Kreativwerkstatt', '014': 'Das große Klassenbattle', '015': 'Das magische Glücksrad', '016': 'Das große Weihnachtsfinale',
};
const groupFor = (id) => `./episodes/games-${'abcd'[Math.floor((Number(id) - 1) / 4)]}.mjs`;
const missionCache = new Map();
export function countRegularStars(stars = []) {
  const byMission = new Map();
  for (const value of stars) {
    const match = String(value).match(/^(?:stern-)?(\d{3})(?::(\d+))?$/);
    if (!match) continue;
    const id = match[1]; const count = match[2] ? Number(match[2]) : 1;
    byMission.set(id, Math.max(byMission.get(id) || 0, Math.min(3, count)));
  }
  return [...byMission.values()].reduce((sum, value) => sum + value, 0);
}

export async function loadMission(id) {
  if (!missionCache.has(id)) {
    const group = await import(groupFor(id));
    const mission = group.missions?.find((item) => item.id === id);
    if (!mission) throw new Error(`Mission ${id} fehlt`);
    missionCache.set(id, mission);
  }
  return missionCache.get(id);
}

export function mountVillage({open: externalOpen, onBonus: externalBonus, settings = {}} = {}) {
  if (globalThis[BOOT_KEY]) return globalThis[BOOT_KEY];
  const documentLike = globalThis.document;
  const teacherFromUrl = new URL(globalThis.location?.href || 'http://localhost/').searchParams.get('teacher') === '1';
  const dateField = documentLike?.querySelector?.('[data-sim-date]');
  const now = () => dateField?.value ? new Date(`${dateField.value}T12:00:00+01:00`) : new Date();
  const state = createVillageState({now: now(), teacherMode: teacherFromUrl});
  Object.assign(settings, state.settings);
  settings.audioEnabled ??= false; settings.effectsEnabled ??= true; settings.musicEnabled ??= false; settings.snowEnabled ??= true; settings.volume ??= 0.35;
  settings.teacherMode = teacherFromUrl;
  const audio = createAudioController(settings);
  const modal = documentLike?.querySelector?.('[data-episode-modal]');
  const content = documentLike?.querySelector?.('[data-episode-content]');
  const title = documentLike?.querySelector?.('[data-episode-title]');
  const status = documentLike?.querySelector?.('[data-status]');
  let cleanup = null; let currentId = null; let pendingOpen = 0;
  const setStatus = (message) => { if (status) status.textContent = message; };
  const reportSave = (result) => { if (result?.status !== 'success') setStatus('Speichern nicht möglich · Änderungen gelten nur für diese Sitzung.'); return result; };
  const showSnow = (on) => documentLike?.querySelectorAll?.('.snow-layer')?.forEach((layer) => layer.toggleAttribute?.('hidden', !on));
  const hydrateControls = () => {
    const motion = documentLike?.querySelector?.('[data-motion]'); if (motion) motion.checked = Boolean(settings.reducedMotion);
    const snow = documentLike?.querySelector?.('[data-snow]'); if (snow) snow.checked = settings.snowEnabled !== false;
    const effects = documentLike?.querySelector?.('[data-effects]'); if (effects) effects.checked = settings.effectsEnabled !== false;
    const music = documentLike?.querySelector?.('[data-music]'); if (music) music.checked = settings.musicEnabled === true;
    const untimed = documentLike?.querySelector?.('[data-untimed]'); if (untimed) untimed.checked = Boolean(settings.untimed);
    const noIntro = documentLike?.querySelector?.('[data-no-intro]'); if (noIntro) noIntro.checked = Boolean(settings.noIntro);
    const volume = documentLike?.querySelector?.('[data-volume]'); if (volume) volume.value = String(settings.volume ?? 0.35);
    showSnow(settings.snowEnabled !== false);
  };
  const regularStars = () => countRegularStars(state.progress.stars);
  const render = (cards = state.cards, progress = state.progress) => {
    scene.render(cards, progress);
    const dateFormat = new Intl.DateTimeFormat('de-DE', {dateStyle:'long', timeZone:'Europe/Berlin'});
    documentLike.querySelectorAll?.('[data-date]')?.forEach(label => { label.textContent = `Berlin · ${dateFormat.format(now())}`; });
    const progressLabel = documentLike?.querySelector?.('[data-progress]');
    const bonus = Number(progress.bonusStars || 0);
    if (progressLabel) progressLabel.textContent = `☆ ${regularStars()}/48 Sterne · +${bonus} Bonussterne`;
    setStatus(`${progress.completed?.length || 0}/16 Missionen · ${regularStars()}/48 Sterne · ${bonus} Bonussterne${progress.badges?.length ? ` · ${progress.badges.length} Abzeichen` : ''}`);
  };
  const openEpisode = async (id) => {
    const card = state.cards.find((item) => item.id === id);
    if (!card) return false;
    if (card.state === 'locked') {
      const opens = new Date(`${card.unlockDate}T00:00:00+01:00`);
      const hours = Math.max(1, Math.ceil((opens - now()) / 3600000));
      setStatus(`Noch verschlossen: Dieses Haus öffnet am ${opens.toLocaleDateString('de-DE', {dateStyle:'long', timeZone:'Europe/Berlin'})} – in ${hours} ${hours === 1 ? 'Stunde' : 'Stunden'}.`);
      return false;
    }
    const token = ++pendingOpen;
    try {
      await animateDoor(id, {root: documentLike, skip: Boolean(settings.reducedMotion), duration: 1150});
      if (token !== pendingOpen) return false;
      const mission = await loadMission(id);
      if (token !== pendingOpen) return false;
      cleanup?.(); currentId = id;
      if (title) title.textContent = `${id} · ${mission.brief || mission.title || BRIEFS[id] || 'Mission'}`;
      cleanup = mission.render(content, {episodeId: id, settings, progress: state.progress, teacherMode: Boolean(settings.teacherMode), complete: (clue, decision, result) => { const saved = state.complete(id, clue, decision, result); reportSave(saved); render(); }, sound: (name) => audio.sound(name)});
      modal?.showModal?.(); modal?.setAttribute?.('open', ''); return true;
    } catch (error) { if (token === pendingOpen) setStatus(`Mission konnte nicht geöffnet werden: ${error.message}`); return false; }
  };
  const scene = mountScene({open: openEpisode, onBonus: (key) => {
    const result = state.awardBonus(key, 1);
    if (result.status === 'success') { setStatus('Dorfgeheimnis entdeckt · 1 Bonusstern erhalten.'); externalBonus?.(key); render(); } else if (result.status !== 'already-awarded') reportSave(result);
  }, settings});
  const close = () => { pendingOpen += 1; cleanup?.(); cleanup = null; currentId = null; modal?.close?.(); };
  const bind = (selector, type, handler) => documentLike?.querySelector?.(selector)?.addEventListener?.(type, handler);
  bind('[data-close-episode]', 'click', close);
  bind('[data-restart]', 'click', () => { scene.updateSettings?.({noIntro: false}); setStatus('Intro kann erneut geöffnet werden.'); });
  bind('[data-help]', 'click', () => { const message = 'Wählt ein geöffnetes Haus. Gesperrte Missionen öffnen am Berliner Datum. Sterne, Punkte und Bonussterne bleiben lokal gespeichert.'; if (globalThis.alert) globalThis.alert(message); else setStatus(message); });
  bind('[data-reset-all]', 'click', () => { if (!globalThis.confirm || globalThis.confirm('Den gesamten lokalen Spielstand wirklich löschen?')) { const saved = state.resetAll(); reportSave(saved); render(); if (saved.status === 'success') setStatus('Spielstand zurückgesetzt.'); } });
  bind('[data-fullscreen]', 'click', () => { const request = documentLike?.documentElement?.requestFullscreen || documentLike?.documentElement?.webkitRequestFullscreen; if (request) Promise.resolve(request.call(documentLike.documentElement)).catch(() => setStatus('Vollbild konnte nicht gestartet werden.')); else setStatus('Vollbild wird auf diesem Gerät nicht unterstützt.'); });
  const update = (values) => { Object.assign(settings, values); const saved = state.updateSettings(values); reportSave(saved); scene.updateSettings?.(values); render(); };
  bind('[data-volume]', 'input', (event) => update({volume: Number(event.currentTarget.value)}));
  bind('[data-effects]', 'change', (event) => { const enabled = Boolean(event.currentTarget.checked); update({effectsEnabled: enabled, audioEnabled: enabled || settings.audioEnabled === true}); });
  bind('[data-music]', 'change', (event) => { const enabled = Boolean(event.currentTarget.checked); update({musicEnabled: enabled, audioEnabled: enabled || settings.audioEnabled === true}); if (enabled) audio.music(); });
  bind('[data-untimed]', 'change', (event) => update({untimed: Boolean(event.currentTarget.checked)}));
  bind('[data-no-intro]', 'change', (event) => update({noIntro: Boolean(event.currentTarget.checked)}));
  bind('[data-motion]', 'change', (event) => { update({reducedMotion: Boolean(event.currentTarget.checked)}); documentLike?.documentElement?.classList.toggle('wk-reduced-motion', settings.reducedMotion); });
  bind('[data-snow]', 'change', (event) => { update({snowEnabled: Boolean(event.currentTarget.checked)}); showSnow(settings.snowEnabled); });
  dateField?.addEventListener?.('change', () => { state.setNow(now()); render(); });
  let logoClicks = 0; let logoTimer;
  const teacherGesture = () => { logoClicks += 1; clearTimeout(logoTimer); logoTimer = setTimeout(() => { logoClicks = 0; }, 1400); if (logoClicks < 5) return; logoClicks = 0; settings.teacherMode = !settings.teacherMode; state.setTeacherMode(settings.teacherMode); documentLike?.querySelector?.('[data-teacher-panel]')?.toggleAttribute?.('hidden', !settings.teacherMode); render(); setStatus(settings.teacherMode ? 'Lehrermodus aktiviert.' : 'Lehrermodus beendet.'); };
  const logo = documentLike?.querySelector?.('[data-logo]');
  logo?.addEventListener?.('click', (event) => { event.preventDefault?.(); teacherGesture(); });
  logo?.addEventListener?.('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault?.(); teacherGesture(); } });
  modal?.addEventListener?.('cancel', (event) => { event.preventDefault?.(); close(); });
  // All close paths above already dispose the activity synchronously. The native
  // close event arrives later; it must not cancel an opening for the next house.
  documentLike?.querySelector?.('[data-teacher-panel]')?.toggleAttribute?.('hidden', !settings.teacherMode);
  hydrateControls();
  globalThis[BOOT_KEY] = {render, mission: loadMission, dispose() { close(); clearTimeout(logoTimer); audio.dispose(); scene.dispose?.(); delete globalThis[BOOT_KEY]; }, animateDoor, state, audio, openEpisode};
  render();
  return globalThis[BOOT_KEY];
}

if (typeof document !== 'undefined' && document.querySelector('#village-map') && !globalThis[BOOT_KEY]) mountVillage();

export {BRIEFS};
