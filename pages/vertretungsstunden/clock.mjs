export function formatClock(seconds) {
  const whole = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}

export function remainingSeconds(limitMinutes, elapsedSeconds) {
  if (!limitMinutes) return null;
  return Math.max(0, Math.ceil(Number(limitMinutes) * 60 - Math.max(0, Number(elapsedSeconds) || 0)));
}

export function progressPercent(limitMinutes, elapsedSeconds) {
  if (!limitMinutes) return 0;
  const total = Number(limitMinutes) * 60;
  return Math.max(0, Math.min(100, ((total - Math.max(0, Number(elapsedSeconds) || 0)) / total) * 100));
}

export function createMatchClock({ onTick } = {}) {
  let limitMinutes = null;
  let startedAt = 0;
  let elapsedBeforeStart = 0;
  let timer = null;
  let stopped = true;

  const snapshot = (now = Date.now()) => {
    const elapsed = elapsedBeforeStart + (stopped ? 0 : Math.max(0, now - startedAt) / 1000);
    const remaining = remainingSeconds(limitMinutes, elapsed);
    return { elapsed, remaining, progress: progressPercent(limitMinutes, elapsed), expired: limitMinutes !== null && remaining === 0 };
  };
  const emit = () => { const value = snapshot(); onTick?.(value); return value; };
  const stopInterval = () => { if (timer) clearInterval(timer); timer = null; };
  const tick = () => { const value = emit(); if (value.expired) stop(); };
  const start = () => {
    if (!stopped) return;
    stopped = false;
    startedAt = Date.now();
    tick();
    timer = setInterval(tick, 250);
  };
  const stop = () => {
    if (!stopped) elapsedBeforeStart = snapshot().elapsed;
    stopped = true;
    stopInterval();
    emit();
  };
  const reset = () => {
    stopInterval();
    elapsedBeforeStart = 0;
    startedAt = Date.now();
    stopped = false;
    tick();
    timer = setInterval(tick, 250);
  };
  const setLimit = (minutes) => {
    limitMinutes = minutes ? Number(minutes) : null;
    reset();
  };
  return { start, stop, reset, setLimit, getSnapshot: snapshot, destroy: stopInterval };
}
