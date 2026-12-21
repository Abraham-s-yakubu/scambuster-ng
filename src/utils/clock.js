// A tiny stopwatch that lives outside React state. Only the components that
// show the time subscribe to it, so ticking once a second no longer re-renders
// the whole app.
export function createClock() {
  let seconds = 0;
  const listeners = new Set();
  const notify = () => listeners.forEach((fn) => fn());
  return {
    get: () => seconds,
    tick() {
      seconds += 1;
      notify();
    },
    reset() {
      if (seconds === 0) return;
      seconds = 0;
      notify();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

export function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
