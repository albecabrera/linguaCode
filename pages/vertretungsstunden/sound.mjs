const STORAGE_KEY = 'linguacode-vertretung-sound';

function readMuted() {
  try { return globalThis.localStorage?.getItem(STORAGE_KEY) === 'off'; } catch { return false; }
}
function saveMuted(muted) {
  try { globalThis.localStorage?.setItem(STORAGE_KEY, muted ? 'off' : 'on'); } catch { /* optional storage */ }
}

export function createSoundController() {
  let muted = readMuted();
  let context = null;
  const getContext = () => {
    if (context) return context;
    const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContext) return null;
    try { context = new AudioContext(); return context; } catch { return null; }
  };
  const tone = (frequency, start, duration, volume = 0.045) => {
    const audio = getContext();
    if (!audio || muted) return;
    try {
      if (audio.state === 'suspended') void audio.resume();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain); gain.connect(audio.destination);
      oscillator.start(start); oscillator.stop(start + duration + 0.02);
    } catch { /* Web Audio is an optional enhancement */ }
  };
  const playMove = ({ capture = false, check = false } = {}) => {
    const audio = getContext();
    if (!audio || muted) return;
    const now = audio.currentTime;
    tone(capture ? 190 : 440, now, 0.09, 0.035);
    if (check) tone(660, now + 0.1, 0.12, 0.045);
  };
  const playEnd = () => {
    const audio = getContext();
    if (!audio || muted) return;
    const now = audio.currentTime;
    tone(392, now, 0.16, 0.04); tone(494, now + 0.12, 0.2, 0.04); tone(587, now + 0.24, 0.24, 0.04);
  };
  return {
    isMuted: () => muted,
    setMuted(value) { muted = Boolean(value); saveMuted(muted); },
    playMove,
    playEnd,
    destroy() { try { void context?.close(); } catch { /* optional cleanup */ } context = null; },
  };
}
