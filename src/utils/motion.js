/** True when the player or their device wants less motion (animations are skipped). */
export function prefersLessMotion() {
  if (typeof window === 'undefined') return true;
  return (
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.lowData === '1'
  );
}
