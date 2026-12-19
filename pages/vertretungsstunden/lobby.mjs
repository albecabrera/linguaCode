import { validateNickname } from './tournament.mjs';
import { LOBBY_URL } from './lobby-config.mjs';

export const POLL_INTERVAL_MS = 2000;
export const REQUEST_TIMEOUT_MS = 5000;

export function buildJoinLink(room, base = globalThis.location?.href || '') {
  const url = new URL(base || 'http://localhost/vertretungsstunden/');
  url.search = '';
  url.search = `?room=${encodeURIComponent(room)}`;
  return url.toString();
}

export function validateLobbyNickname(nickname) {
  return validateNickname(nickname);
}

export function roundEndsAt(startedAt, minutes) {
  return startedAt + Math.max(0, Number(minutes) || 0) * 60000;
}

export function remainingRoundMs(round, now = Date.now()) {
  return Math.max(0, Number(round?.endsAt || 0) - now);
}

export function stateDiffers(previous, next) {
  return JSON.stringify(previous) !== JSON.stringify(next);
}

export class LobbyError extends Error {
  constructor(code, message = code) { super(message); this.name = 'LobbyError'; this.code = code; }
}

const friendlyCodes = new Map([
  ['unknown-room', 'room-not-found'], ['nickname-taken', 'nickname-taken'], ['invalid-nickname', 'invalid-nickname'],
  ['forbidden', 'host-forbidden'], ['malformed-json', 'server-invalid-response'], ['method-not-allowed', 'server-unavailable'],
]);

async function request(action, payload) {
  if (!LOBBY_URL) throw new LobbyError('not-configured');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${LOBBY_URL.replace(/\/$/u, '')}?action=${encodeURIComponent(action)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: controller.signal,
    });
    let body;
    try { body = await response.json(); } catch { throw new LobbyError('server-invalid-response'); }
    if (!response.ok || !body?.ok) {
      const code = friendlyCodes.get(body?.error) || (response.status >= 500 ? 'server-unavailable' : body?.error || 'request-failed');
      throw new LobbyError(code);
    }
    return body;
  } catch (error) {
    if (error instanceof LobbyError) throw error;
    throw new LobbyError(error?.name === 'AbortError' ? 'timeout' : 'network');
  } finally { clearTimeout(timer); }
}

export const createLobby = (room, hostKey, state) => request('create', { room, hostKey, state });
export const joinLobby = (room, nickname) => request('join', { room, nickname });
export const readLobbyState = room => request('state', { room });
export const updateLobby = (room, hostKey, state) => request('update', { room, hostKey, state });
export function pollLobby(room, onState, onError) {
  let stopped = false;
  const tick = async () => {
    try { const result = await readLobbyState(room); if (!stopped) onState(result.state); }
    catch (error) { if (!stopped) onError?.(error); }
    if (!stopped) timer = setTimeout(tick, POLL_INTERVAL_MS);
  };
  let timer = setTimeout(tick, 0);
  return () => { stopped = true; clearTimeout(timer); };
}
