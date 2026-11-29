import { episodes as earlyEpisodes } from './episodes/early.mjs';
import { episodes as lateEpisodes } from './episodes/late.mjs';

export const CURRENT_VERSION = 2;
export const PROGRESS_KEY = 'weihnachtskalender:stern-progress';
export const BERLIN_TIME_ZONE = 'Europe/Berlin';
export const EPISODE_SCHEDULE = [
  ['001', '2026-12-01'], ['002', '2026-12-02'], ['003', '2026-12-03'], ['004', '2026-12-04'],
  ['005', '2026-12-07'], ['006', '2026-12-08'], ['007', '2026-12-09'], ['008', '2026-12-10'],
  ['009', '2026-12-11'], ['010', '2026-12-14'], ['011', '2026-12-15'], ['012', '2026-12-16'],
  ['013', '2026-12-17'], ['014', '2026-12-18'], ['015', '2026-12-21'], ['016', '2026-12-22'],
].map(([id, unlockDate]) => ({id, unlockDate}));
const DEFAULT_PROGRESS = Object.freeze({completed: [], decisions: {}});
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export function berlinDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone: BERLIN_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(date);
  return ['year', 'month', 'day'].map((type) => parts.find((part) => part.type === type)?.value).join('-');
}
export function isEpisodeUnlocked(episode, now = new Date(), teacherMode = false) { return Boolean(teacherMode || (episode && berlinDateKey(now) >= episode.unlockDate)); }

export function createEpisodeRegistry() {
  const episodes = new Map();
  return {
    register(episode) {
      if (!episode || typeof episode.id !== 'string' || !episode.id || typeof episode.title !== 'string') throw new TypeError('Episode requires an id and title');
      if (typeof episode.render !== 'function') throw new TypeError('Episode requires a render function');
      if (episodes.has(episode.id)) throw new Error(`Episode ${episode.id} already registered`);
      episodes.set(episode.id, Object.freeze({...episode})); return episode;
    },
    get: (id) => episodes.get(id), list: () => [...episodes.values()],
  };
}
function unavailable(reason) { return {status: 'unavailable', reason}; }
function copyState(state) { return {...state, completed: [...(state.completed || [])], decisions: {...(state.decisions || {})}, ...(state.clues ? {clues: [...state.clues]} : {}), ...(state.episodeClues ? {episodeClues: {...state.episodeClues}} : {}), ...(state.settings ? {settings: {...state.settings}} : {}), ...(state.stars ? {stars: [...state.stars]} : {})}; }
const EPISODE_CLUE_IDS = {
  '001': ['rote-muetze-unter-dem-tisch'], '002': ['door-code:314'], '003': ['portal-opened'], '004': ['silberne-glocke-im-pult'],
  '005': ['regel-vom-schneemann'], '006': ['whiteboard-message:PORTAL'], '007': ['rentier-im-team'], '008': ['geschenk-gefangen'],
  '009': ['disco-rhythm'], '010': ['time-restored'], '011': ['robot-welcomed'], '012': ['case-map'], '013': ['portal-stable'],
  '014': ['mission-message'], '015': ['energy-full'], '016': ['christmas-wonder'],
};

export function createProgressStore(storage, key = PROGRESS_KEY) {
  if (storage === undefined) { try { storage = globalThis.localStorage; } catch { storage = null; } }
  let futureVersionDetected = false;
  const load = () => {
    if (!storage || typeof storage.getItem !== 'function') return unavailable('storage-error');
    let raw; try { raw = storage.getItem(key); } catch { return unavailable('storage-error'); }
    if (raw === null) return {status: 'success', state: copyState(DEFAULT_PROGRESS)};
    let envelope; try { envelope = JSON.parse(raw); } catch { return unavailable('malformed-data'); }
    if (!isObject(envelope) || !Number.isInteger(envelope.version) || !isObject(envelope.state)) return unavailable('malformed-data');
    if (envelope.version > CURRENT_VERSION) { futureVersionDetected = true; return unavailable('future-version'); }
    if (!Array.isArray(envelope.state.completed) || !isObject(envelope.state.decisions)) return unavailable('malformed-data');
    return {status: 'success', state: copyState(envelope.state)};
  };
  return {
    load,
    save(state) {
      if (!storage || typeof storage.setItem !== 'function') return unavailable('storage-error');
      if (futureVersionDetected || load().reason === 'future-version') return unavailable('future-version');
      if (!isObject(state) || !Array.isArray(state.completed) || !isObject(state.decisions)) return unavailable('unsafe-state');
      try { storage.setItem(key, JSON.stringify({version: CURRENT_VERSION, state: copyState(state)})); return {status: 'success'}; } catch { return unavailable('storage-error'); }
    },
    reset() { if (!storage || typeof storage.removeItem !== 'function') return unavailable('storage-error'); try { storage.removeItem(key); futureVersionDetected = false; return {status: 'success'}; } catch { return unavailable('storage-error'); } },
  };
}
export function isTeacherMode(locationLike = globalThis.location) { try { return new URL(locationLike?.href || locationLike || 'http://localhost/').searchParams.get('teacher') === '1'; } catch { return false; } }
export function isSnowAnimationEnabled({reducedMotion = false} = {}) { return !reducedMotion; }

export function createCalendarModel({registry, store, teacherMode = false, now = new Date()} = {}) {
  const loaded = store.load();
  let state = loaded.status === 'success' ? copyState(loaded.state) : copyState(DEFAULT_PROGRESS);
  state.clues ??= []; state.episodeClues ??= {}; state.settings ??= {}; state.stars ??= [];
  const save = () => store.save(state);
  const model = {
    get progress() { return state; },
    settings: {...state.settings, teacherMode},
    get cards() { return EPISODE_SCHEDULE.map((schedule) => { const episode = registry.get(schedule.id); const unlocked = isEpisodeUnlocked(schedule, now, teacherMode); return {...schedule, title: episode?.title || `Akte ${schedule.id}`, state: state.completed.includes(schedule.id) ? 'completed' : unlocked ? 'available' : 'locked'}; }); },
    complete(episodeId, clue, decision) {
      if (!state.completed.includes(episodeId)) state.completed.push(episodeId);
      const star = `stern-${episodeId}`;
      if (!state.stars.includes(star)) state.stars.push(star);
      if (clue && !state.clues.includes(clue)) state.clues.push(clue);
      if (clue) state.episodeClues[clue] = episodeId;
      if (decision !== undefined) state.decisions[episodeId] = {...(state.decisions[episodeId] || {}), ...decision};
      return save();
    },
    updateSettings(settings) { state.settings = {...state.settings, ...settings}; model.settings = {...state.settings, teacherMode}; return save(); },
    resetEpisode(id) {
      state.completed = state.completed.filter((item) => item !== id); state.stars = state.stars.filter((item) => item !== `stern-${id}`); delete state.decisions[id];
      const known = new Set(EPISODE_CLUE_IDS[id] || []);
      state.clues = state.clues.filter((clue) => state.episodeClues[clue] !== id && !known.has(clue) && !clue.startsWith(`${id}:`));
      Object.keys(state.episodeClues).forEach((clue) => { if (state.episodeClues[clue] === id) delete state.episodeClues[clue]; });
      return save();
    },
    resetAll() { state = {...copyState(DEFAULT_PROGRESS), clues: [], stars: [], settings: {...state.settings}}; return save(); },
  };
  return model;
}

export const AUDIO_PROFILES = {
  camera: [196, 247], clue: [330, 392, 494], portal: [220, 330, 523], solved: [392, 523, 659],
  disco: [262, 330, 392, 523], ice: [440, 349, 262], robot: [294, 370, 494], lock: [196, 247, 196],
  energy: [330, 440, 554], finale: [262, 330, 392, 523, 659], success: [392, 523, 659],
};
function audioCue(name, settings) {
  if (settings.audioEnabled === false || settings.volume === 0) return;
  try {
    const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AudioContext) return;
    const context = new AudioContext(); const gain = context.createGain(); const profile = AUDIO_PROFILES[name] || AUDIO_PROFILES.solved;
    gain.gain.value = Math.max(0.005, Number(settings.volume ?? 0.35) * 0.06); gain.connect(context.destination);
    profile.slice(0, settings.reducedMotion ? 2 : profile.length).forEach((frequency, index) => {
      const oscillator = context.createOscillator(); oscillator.type = name === 'disco' || name === 'finale' ? 'triangle' : 'sine'; oscillator.frequency.value = frequency; oscillator.connect(gain); const start = context.currentTime + index * (settings.reducedMotion ? 0.035 : 0.09); oscillator.start(start); oscillator.stop(start + (settings.reducedMotion ? 0.045 : 0.08));
    });
    globalThis.setTimeout?.(() => context.close?.(), Math.min(900, profile.length * 100 + 100));
  } catch { /* audio is optional and always remains gesture-triggered */ }
}
function qs(root, selector) { return root?.querySelector(selector); }
function text(documentLike, value) { return documentLike.createTextNode(value); }

export function bootCalendar({documentLike = globalThis.document, now = new Date(), locationLike = globalThis.location} = {}) {
  if (!documentLike) return null;
  const teacherMode = isTeacherMode(locationLike);
  const store = createProgressStore();
  const registry = createEpisodeRegistry(); [...earlyEpisodes, ...lateEpisodes].forEach((episode) => registry.register(episode));
  const model = createCalendarModel({registry, store, teacherMode, now});
  const settings = () => model.progress.settings || {};
  const syncSnowMotion = () => {
    documentLike.documentElement?.classList.toggle('wk-reduced-motion', !isSnowAnimationEnabled({reducedMotion: Boolean(settings().reducedMotion)}));
  };
  syncSnowMotion();
  const status = qs(documentLike, '[data-status]');
  const catalogue = qs(documentLike, '[data-catalogue]');
  const modal = qs(documentLike, '[data-episode-modal]');
  const content = qs(documentLike, '[data-episode-content]');
  const title = qs(documentLike, '[data-episode-title]');
  let cleanup = null;
  let currentEpisodeId = null;
  const setStatus = (message) => { if (status) status.textContent = message; };
  const progressLabel = qs(documentLike, '[data-progress]');
  const starStatus = () => `${model.progress.stars.length}/16 Sternstücke gefunden`;
  const renderProgress = () => { if (progressLabel) progressLabel.textContent = `☆ ${model.progress.stars.length}/16 Sternstücke`; };
  const openEpisode = (id) => {
    const card = model.cards.find((item) => item.id === id); if (!card || card.state === 'locked') return;
    const episode = registry.get(id); if (!episode || !content) return;
    currentEpisodeId = id; cleanup?.(); const progress = model.progress;
    const context = {episodeId: id, teacherMode, progress, now, settings: {...settings(), teacherMode}, complete: (clue, decision) => { model.complete(id, clue, decision); renderCatalogue(); setStatus(`Akte ${id} gespeichert · ${starStatus()}.`); }, sound: (name) => audioCue(name, {...settings(), audioEnabled: settings().audioEnabled !== false})};
    title && (title.textContent = `Akte ${id} · ${episode.title}`); cleanup = episode.render(content, context) || null; modal?.showModal?.(); modal?.setAttribute?.('open', '');
  };
  const renderCatalogue = () => {
    if (!catalogue) return;
    catalogue.replaceChildren();
    renderProgress();
    model.cards.forEach((card) => {
      const button = documentLike.createElement('button'); button.type = 'button'; button.className = `case-card case-card--${card.state}`; button.dataset.episodeId = card.id; button.disabled = card.state === 'locked';
      button.innerHTML = `<img class="case-card__photo" src="./fotos/${card.id}.webp" alt="${card.title}" loading="lazy" decoding="async"><span class="case-card__date">${card.unlockDate.slice(8)} · DEZ</span><strong>Akte ${card.id}</strong><span>${card.title}</span><small>${card.state === 'completed' ? '✓ Sternstück gefunden' : card.state === 'locked' ? `ab ${card.unlockDate}` : 'öffnen'}</small>`; button.addEventListener('click', () => openEpisode(card.id)); catalogue.append(button);
    });
  };
  renderCatalogue();
  qs(documentLike, '[data-reset-episode]')?.addEventListener('click', () => { if (!currentEpisodeId) return; model.resetEpisode(currentEpisodeId); renderCatalogue(); setStatus(`Akte ${currentEpisodeId} wurde zurückgesetzt.`); openEpisode(currentEpisodeId); });
  const resetEpisode = qs(documentLike, '[data-reset-episode]'); if (resetEpisode && teacherMode) { resetEpisode.hidden = false; }
  const closeEpisode = () => { cleanup?.(); cleanup = null; currentEpisodeId = null; modal?.close?.(); };
  qs(documentLike, '[data-close-episode]')?.addEventListener('click', closeEpisode);
  modal?.addEventListener?.('cancel', (event) => { event.preventDefault?.(); closeEpisode(); });
  modal?.addEventListener?.('close', closeEpisode);
  qs(documentLike, '[data-fullscreen]')?.addEventListener('click', () => documentLike.documentElement.requestFullscreen?.());
  qs(documentLike, '[data-audio-toggle]')?.addEventListener('click', (event) => { const enabled = settings().audioEnabled !== false; model.updateSettings({audioEnabled: !enabled}); event.currentTarget.textContent = enabled ? 'Ton einschalten' : 'Ton ausschalten'; setStatus(enabled ? 'Ton ausgeschaltet.' : 'Ton aktiviert – eine Szene kann jetzt Klang abspielen.'); });
  if (teacherMode) {
    qs(documentLike, '[data-teacher-panel]')?.removeAttribute('hidden');
    const classField = qs(documentLike, '[data-class-name]'); const messageField = qs(documentLike, '[data-message]'); const surpriseField = qs(documentLike, '[data-surprise]'); const volumeField = qs(documentLike, '[data-volume]'); const motionField = qs(documentLike, '[data-motion]');
    if (classField) classField.value = settings().className || '';
    if (messageField) messageField.value = settings().message || '';
    if (surpriseField) surpriseField.value = settings().surpriseLocation || '';
    if (volumeField && settings().volume !== undefined) volumeField.value = String(settings().volume);
    if (motionField) motionField.checked = Boolean(settings().reducedMotion);
    classField?.addEventListener('change', (event) => model.updateSettings({className: event.target.value}));
    qs(documentLike, '[data-message]')?.addEventListener('change', (event) => model.updateSettings({message: event.target.value}));
    qs(documentLike, '[data-surprise]')?.addEventListener('change', (event) => model.updateSettings({surpriseLocation: event.target.value}));
    qs(documentLike, '[data-volume]')?.addEventListener('input', (event) => model.updateSettings({volume: Number(event.target.value)}));
    qs(documentLike, '[data-motion]')?.addEventListener('change', (event) => { model.updateSettings({reducedMotion: event.target.checked}); syncSnowMotion(); });
    qs(documentLike, '[data-reset-all]')?.addEventListener('click', () => { if (globalThis.confirm?.('Alle Episoden zurücksetzen?')) { model.resetAll(); renderCatalogue(); setStatus('Der gesamte Fortschritt wurde zurückgesetzt.'); } });
    qs(documentLike, '[data-media]')?.addEventListener('change', (event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { model.updateSettings({media: reader.result}); setStatus('Eigenes Klassenraumfoto lokal übernommen.'); }; reader.readAsDataURL(file); });
  }
  const mode = qs(documentLike, '[data-mode]'); if (mode) mode.textContent = teacherMode ? 'Lehrermodus · Vorschau aktiv' : 'Schülermodus · Europe/Berlin';
  const link = qs(documentLike, '[data-teacher-link]'); if (link) link.href = teacherMode ? './' : './?teacher=1';
  setStatus(`Lokaler Fortschritt ist bereit · ${starStatus()}.`);
  return {teacherMode, model, registry, openEpisode};
}
export async function bootVillage({documentLike = globalThis.document, locationLike = globalThis.location, now = new Date()} = {}) {
  if (!documentLike?.querySelector?.('#village-map')) return null;
  if (globalThis.__wkVillageHost) return globalThis.__wkVillageHost;
  const [{mountVillage}, {createVillageState}, {createAudioController}] = await Promise.all([
    import('./village-app.mjs'), import('./village-state.mjs'), import('./village-audio.mjs'),
  ]);
  if (globalThis.__wkVillageHost) return globalThis.__wkVillageHost;
  const teacherMode = isTeacherMode(locationLike);
  const settings = {};
  const dateField = qs(documentLike, '[data-sim-date]');
  const getNow = () => dateField?.value ? new Date(`${dateField.value}T12:00:00+01:00`) : now;
  let villageState = createVillageState({now: getNow(), teacherMode});
  Object.assign(settings, villageState.settings, {teacherMode});
  const audio = createAudioController(settings);
  const modal = qs(documentLike, '[data-episode-modal]'); const content = qs(documentLike, '[data-episode-content]'); const title = qs(documentLike, '[data-episode-title]');
  let cleanup = null; let currentId = null;
  const progressLabel = qs(documentLike, '[data-progress]'); const status = qs(documentLike, '[data-status]');
  const render = () => { Object.assign(settings, villageState.settings); mount.render(villageState.cards, villageState.progress); if (progressLabel) progressLabel.textContent = `☆ ${villageState.progress.stars.length}/48 Sterne`; if (status) status.textContent = `${villageState.progress.completed.length}/16 Missionen abgeschlossen`; };
  const openEpisode = async (id) => { const mission = await mount.mission(id); currentId = id; cleanup?.(); const card = villageState.cards.find((item) => item.id === id); title && (title.textContent = `${id} · ${mission.brief || mission.title || card?.title || 'Mission'}`); const context = {episodeId: id, settings, progress: villageState.progress, teacherMode, complete: (clue, decision, result) => { villageState.complete(id, clue, decision, result); render();}, sound: (name) => audio.sound(name)}; cleanup = mission.render(content, context) || null; modal?.showModal?.(); modal?.setAttribute?.('open', ''); };
  const mount = mountVillage({settings, open: openEpisode, onBonus: (value) => { const bonus = villageState.progress.bonusStars || 0; villageState.progress.bonusStars = bonus + value; villageState.updateSettings({}); }});
  render();
  qs(documentLike, '[data-close-episode]')?.addEventListener('click', () => { cleanup?.(); cleanup = null; modal?.close?.(); });
  qs(documentLike, '[data-restart]')?.addEventListener('click', () => { if (currentId) { villageState.reset(currentId); render(); openEpisode(currentId); } });
  qs(documentLike, '[data-reset-all]')?.addEventListener('click', () => { villageState.resetAll(); render(); });
  qs(documentLike, '[data-fullscreen]')?.addEventListener('click', () => documentLike.documentElement.requestFullscreen?.());
  qs(documentLike, '[data-volume]')?.addEventListener('input', (event) => { settings.volume = Number(event.target.value); villageState.updateSettings({volume: settings.volume}); });
  qs(documentLike, '[data-motion]')?.addEventListener('change', (event) => { settings.reducedMotion = event.target.checked; villageState.updateSettings({reducedMotion: settings.reducedMotion}); documentLike.documentElement.classList.toggle('wk-reduced-motion', settings.reducedMotion); });
  qs(documentLike, '[data-effects]')?.addEventListener('change', (event) => { settings.effectsEnabled = event.target.checked; villageState.updateSettings({effectsEnabled: settings.effectsEnabled}); });
  qs(documentLike, '[data-music]')?.addEventListener('change', (event) => { settings.musicEnabled = event.target.checked; villageState.updateSettings({musicEnabled: settings.musicEnabled}); });
  qs(documentLike, '[data-snow]')?.addEventListener('change', (event) => documentLike.querySelector('.snow')?.toggleAttribute('hidden', !event.target.checked));
  qs(documentLike, '[data-untimed]')?.addEventListener('change', (event) => { settings.untimed = event.target.checked; villageState.updateSettings({untimed: settings.untimed}); });
  dateField?.addEventListener('change', () => { villageState = createVillageState({now: getNow(), teacherMode}); render(); });
  if (teacherMode) qs(documentLike, '[data-teacher-panel]')?.removeAttribute('hidden');
  return {mount, state: villageState, audio, openEpisode};
}

if (typeof document !== 'undefined' && !document.querySelector('#village-map') && !globalThis.__wkVillageHost) bootCalendar();
