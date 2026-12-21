import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createClock } from '../utils/clock';

/** Creates one clock per mount and ticks it every second while `running` is true. */
export function useClock(running) {
  const ref = useRef(null);
  if (ref.current === null) ref.current = createClock();
  const clock = ref.current;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => clock.tick(), 1000);
    return () => clearInterval(id);
  }, [running, clock]);

  return clock;
}

/** Re-renders only the caller whenever the clock changes. */
export function useClockSeconds(clock) {
  return useSyncExternalStore(clock.subscribe, clock.get, clock.get);
}
