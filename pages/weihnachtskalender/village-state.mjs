import {EPISODE_SCHEDULE, createProgressStore, isEpisodeUnlocked, berlinDateKey} from './app.mjs';

const emptyState = () => ({completed: [], decisions: {}, clues: [], episodeClues: {}, settings: {}, stars: [], scores: {}, bonuses: [], badges: []});
const clone = (value) => ({...value, completed: [...(value.completed || [])], decisions: {...(value.decisions || {})}, clues: [...(value.clues || [])], episodeClues: {...(value.episodeClues || {})}, settings: {...(value.settings || {})}, stars: [...(value.stars || [])], scores: {...(value.scores || {})}, bonuses: [...(value.bonuses || [])], badges: [...(value.badges || [])]});

export function createVillageState({storage, now = new Date(), teacherMode = false, key} = {}) {
  if (storage === undefined) { try { storage = globalThis.localStorage; } catch { storage = null; } }
  const store = createProgressStore(storage, key);
  let loaded = store.load();
  // The old key is read only when the new key is genuinely absent. It is never deleted or merged.
  if (loaded.status === 'success' && storage && key === undefined) {
    let newRaw = null; let legacyRaw = null;
    try { newRaw = storage.getItem('weihnachtskalender:stern-progress'); legacyRaw = storage.getItem('weihnachtskalender:progress'); } catch { /* store reports the storage error below */ }
    if (newRaw === null && legacyRaw !== null) {
      const legacy = createProgressStore(storage, 'weihnachtskalender:progress').load();
      if (legacy.status === 'success') loaded = legacy;
    }
  }
  let state = clone(loaded.status === 'success' ? loaded.state : emptyState());
  let currentNow = now;
  let teacher = Boolean(teacherMode);
  state.settings ??= {};
  const save = () => store.save(state);
  const cards = () => EPISODE_SCHEDULE.map((entry) => ({
    ...entry,
    title: entry.title || `Türchen ${entry.id}`,
    state: state.completed.includes(entry.id) ? 'completed' : !isEpisodeUnlocked(entry, currentNow, teacher) ? 'locked' : berlinDateKey(currentNow) === entry.unlockDate ? 'current' : 'available',
  }));
  return {
    get progress() { return state; },
    get settings() { return state.settings; },
    get cards() { return cards(); },
    complete(id, clue, decision, result = {}) {
      if (!EPISODE_SCHEDULE.some((entry) => entry.id === id)) return {status: 'invalid-id'};
      if (!state.completed.includes(id)) state.completed.push(id);
      if (clue && !state.clues.includes(clue)) state.clues.push(clue);
      if (clue) state.episodeClues[clue] = id;
      if (decision !== undefined) state.decisions[id] = {...(state.decisions[id] || {}), ...decision};
      const stars = Math.max(0, Math.min(3, Number.isFinite(Number(result.stars)) ? Number(result.stars) : 1));
      for (let index = 1; index <= stars; index += 1) if (!state.stars.includes(`${id}:${index}`)) state.stars.push(`${id}:${index}`);
      if (Number.isFinite(result.score) && result.score > (state.scores[id] ?? -Infinity)) state.scores[id] = result.score;
      if (result.badge && !state.badges.includes(result.badge)) state.badges.push(result.badge);
      return save();
    },
    awardBonus(key, amount = 1) {
      const id = String(key || '').trim(); if (!id || state.bonuses.includes(id)) return {status: 'already-awarded'};
      state.bonuses.push(id); state.bonusStars = (state.bonusStars || 0) + Math.max(0, Number(amount) || 0); return save();
    },
    updateSettings(values = {}) { state.settings = {...state.settings, ...values}; return save(); },
    setNow(value) { currentNow = value instanceof Date ? value : new Date(value); return cards(); },
    setTeacherMode(value) { teacher = Boolean(value); return cards(); },
    reset(id) { state.completed = state.completed.filter((item) => item !== id); state.stars = state.stars.filter((item) => !item.startsWith(`${id}:`) && item !== `stern-${id}`); delete state.scores[id]; delete state.decisions[id]; Object.keys(state.episodeClues).forEach((clue) => { if (state.episodeClues[clue] === id) delete state.episodeClues[clue]; }); return save(); },
    resetAll() { const settings = {...state.settings}; state = {...emptyState(), settings}; return save(); },
  };
}
