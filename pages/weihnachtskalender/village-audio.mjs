import {AUDIO_PROFILES} from './app.mjs';

export function createAudioController(settings = {}) {
  let context = null;
  const play = (name, enabled) => {
    if (settings.audioEnabled !== true || !enabled || Number(settings.volume ?? 0.35) <= 0) return false;
    const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContext) return false;
    try {
      context?.close?.(); context = new AudioContext();
      const gain = context.createGain(); gain.gain.value = Math.max(0.005, Number(settings.volume ?? 0.35) * 0.06); gain.connect(context.destination);
      const profile = AUDIO_PROFILES[name] || AUDIO_PROFILES.solved;
      profile.slice(0, settings.reducedMotion ? 2 : profile.length).forEach((frequency, index) => {
        const oscillator = context.createOscillator(); oscillator.type = name === 'finale' ? 'triangle' : 'sine'; oscillator.frequency.value = frequency; oscillator.connect(gain);
        const start = context.currentTime + index * (settings.reducedMotion ? 0.035 : 0.09); oscillator.start(start); oscillator.stop(start + (settings.reducedMotion ? 0.045 : 0.08));
      });
      globalThis.setTimeout?.(() => context?.close?.(), 900); return true;
    } catch { return false; }
  };
  return {
    sound(name) { return play(name, settings.effectsEnabled !== false); },
    music() { return play('finale', settings.musicEnabled === true); },
    dispose() { context?.close?.(); context = null; },
  };
}
