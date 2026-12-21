import { useEffect, useState } from 'react';

function prefersLessMotion() {
  if (typeof window === 'undefined') return true;
  return (
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.lowData === '1'
  );
}

/** Counts from 0 up to `target`; jumps straight there when motion is reduced. */
export function useCountUp(target, durationMs = 900) {
  const [value, setValue] = useState(() => (prefersLessMotion() ? target : 0));

  useEffect(() => {
    if (prefersLessMotion()) {
      setValue(target);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return value;
}
