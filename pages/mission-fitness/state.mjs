/**
 * Pure state, timer, scoring and progression engine for Mission Fitness.
 *
 * The engine has no UI or mission-content dependency. Pass a storage adapter
 * with getItem/setItem to persist state; browser localStorage is optional.
 */

export const DEFAULT_DURATION_MINUTES = 40;
export const DURATION_OPTIONS = Object.freeze([30, 35, 40]);
export const MAX_MISSIONS = 6;
export const MAX_SCORE = 600;
export const MAX_POINTS_PER_MISSION = 100;
export const MAX_HINTS_PER_MISSION = 2;
export const DEFAULT_STORAGE_KEY = 'mission-fitness-state';

const getStorage = (storage) => {
  if (storage && typeof storage.getItem === 'function' && typeof storage.setItem === 'function') return storage;
  try {
    if (typeof globalThis.localStorage !== 'undefined') return globalThis.localStorage;
  } catch {
    // Access to localStorage can throw in privacy-restricted browser contexts.
  }
  return null;
};

const durationOrDefault = (durationMinutes) => {
  const duration = durationMinutes ?? DEFAULT_DURATION_MINUTES;
  if (!DURATION_OPTIONS.includes(duration)) throw new RangeError('Die Dauer muss 30, 35 oder 40 Minuten betragen.');
  return duration;
};

/** Create a new, unstarted game state. */
export function createInitialState({ startedAt = null, durationMinutes = DEFAULT_DURATION_MINUTES } = {}) {
  return {
    startedAt,
    durationMinutes: durationOrDefault(durationMinutes),
    completedMissions: [],
    codeDigits: {},
    hintsUsed: {},
    practiceCompletedMissions: [],
    score: 0,
    expired: false,
    practiceMode: false,
  };
}

/** Persist state with an independent adapter. Returns false when storage is unavailable. */
export function saveState(state, { storage, key = DEFAULT_STORAGE_KEY } = {}) {
  const adapter = getStorage(storage);
  if (!adapter) return false;
  try {
    adapter.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/** Load persisted state, returning null for unavailable or malformed storage. */
export function loadState({ storage, key = DEFAULT_STORAGE_KEY } = {}) {
  const adapter = getStorage(storage);
  if (!adapter) return null;
  try {
    const raw = adapter.getItem(key);
    if (!raw) return null;
    const state = JSON.parse(raw);
    return state && typeof state === 'object' ? state : null;
  } catch {
    return null;
  }
}

/** Start a game once; subsequent starts preserve the saved start timestamp and state. */
export function startGame({ now = Date.now(), durationMinutes = DEFAULT_DURATION_MINUTES, storage, key = DEFAULT_STORAGE_KEY } = {}) {
  const existing = loadState({ storage, key });
  if (existing?.startedAt != null) return existing;
  const state = createInitialState({ startedAt: now, durationMinutes });
  saveState(state, { storage, key });
  return state;
}

/** Return whole remaining seconds, calculated only from the saved start timestamp. */
export function getRemainingTime(startedAt, now = Date.now(), durationMinutes = DEFAULT_DURATION_MINUTES) {
  const duration = durationOrDefault(durationMinutes) * 60;
  if (startedAt == null) return duration;
  return Math.max(0, Math.ceil((startedAt + duration * 1000 - now) / 1000));
}

export const remainingTime = getRemainingTime;

const result = (state, accepted, reason) => ({ state, accepted, ...(reason ? { reason } : {}) });

/**
 * Complete the next unlocked mission and award its score once.
 * Each used hint deducts five points from that mission's award. In practice
 * mode, completion is recorded for exploration only and grants no score/code.
 */
export function completeMission(state, missionIndex, { success = false, codeDigit, points = MAX_POINTS_PER_MISSION } = {}) {
  if (!Number.isInteger(missionIndex) || missionIndex < 0 || missionIndex >= MAX_MISSIONS) return result(state, false, 'invalid-mission');
  if (!success) return result(state, false, 'unsuccessful');
  if (state.completedMissions.includes(missionIndex)) return result(state, false, 'already-completed');
  if ((state.practiceMode || state.expired)) {
    const practiceCompleted = state.practiceCompletedMissions ?? [];
    if (practiceCompleted.includes(missionIndex)) return result(state, false, 'already-practiced');
    return result({
      ...state,
      practiceCompletedMissions: [...practiceCompleted, missionIndex],
    }, true, 'practice-completed');
  }
  const nextMission = state.completedMissions.length;
  if (missionIndex !== nextMission) return result(state, false, 'mission-locked');
  if (!/^\d$/.test(String(codeDigit))) return result(state, false, 'invalid-code-digit');
  if (!Number.isFinite(points) || points < 0 || points > MAX_POINTS_PER_MISSION) return result(state, false, 'invalid-points');
  const hintsPenalty = Number((state.hintsUsed ?? {})[missionIndex] ?? 0) * 5;
  const awardedPoints = Math.max(0, points - hintsPenalty);
  const nextScore = Math.min(MAX_SCORE, state.score + awardedPoints);
  const nextState = {
    ...state,
    completedMissions: [...state.completedMissions, missionIndex],
    codeDigits: { ...state.codeDigits, [missionIndex]: String(codeDigit) },
    score: nextScore,
  };
  return result(nextState, true);
}

/** Use one of at most two staged hints; each hint deducts five points at completion. */
export function useHint(state, missionIndex) {
  if (!Number.isInteger(missionIndex) || missionIndex < 0 || missionIndex >= MAX_MISSIONS) return result(state, false, 'invalid-mission');
  if (state.completedMissions.includes(missionIndex)) return result(state, false, 'already-completed');
  const used = Number((state.hintsUsed ?? {})[missionIndex] ?? 0);
  if (used >= MAX_HINTS_PER_MISSION) return result(state, false, 'hint-limit');
  return result({ ...state, hintsUsed: { ...state.hintsUsed, [missionIndex]: used + 1 } }, true);
}

/** Mark a timed-out game as expired and make remaining missions available in practice mode. */
export function expireTimer(state, now = Date.now()) {
  if (state.expired) return state;
  if (getRemainingTime(state.startedAt, now, state.durationMinutes) > 0) return state;
  return { ...state, expired: true, practiceMode: true };
}

/** Explicitly enter non-scoring practice mode, normally after timer expiry. */
export function enterPracticeMode(state) {
  return state.expired ? { ...state, practiceMode: true } : state;
}

/** Validate the final six-digit code only after all six missions earned their digits. */
export function validateFinalCode(state, code) {
  if (state.completedMissions.length !== MAX_MISSIONS) return { valid: false, reason: 'missions-incomplete' };
  const expected = Array.from({ length: MAX_MISSIONS }, (_, index) => state.codeDigits[index]).join('');
  return expected === String(code) ? { valid: true } : { valid: false, reason: 'invalid-code' };
}
