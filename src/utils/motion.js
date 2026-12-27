/** True when the player or their device wants less motion (animations are skipped). */
export function prefersLessMotion() {
  if (typeof window === 'undefined') return true;
  return (
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.lowData === '1'
  );
}

/**
 * Pulse ring on an element that was just pressed ("done, I got it").
 * The ring is drawn by the .pulse-go class in index.css (transform and opacity only).
 */
export function pulse(el) {
  if (!el || prefersLessMotion()) return;
  el.classList.remove('pulse-go');
  // Reading offsetWidth restarts the CSS animation when pulses come quickly.
  void el.offsetWidth;
  el.classList.add('pulse-go');
  el.addEventListener('animationend', (e) => {
    if (e.animationName === 'pulseRing') el.classList.remove('pulse-go');
  });
}

/**
 * Runs a state update as a shared-element transition: `rowEl` (the tapped row)
 * grows into the dialog that carries the same view-transition-name, and shrinks
 * back on close. Falls back to a plain update where View Transitions are not
 * supported or motion is reduced.
 */
export const MORPH_NAME = 'case-card';

export function morph(update, rowEl, { flush, closing = false } = {}) {
  const canMorph =
    rowEl &&
    rowEl.isConnected &&
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !prefersLessMotion();
  if (!canMorph) {
    update();
    return false;
  }
  if (!closing) rowEl.style.viewTransitionName = MORPH_NAME;
  const transition = document.startViewTransition(() => {
    flush(update);
    // Only one element may carry the name in a given state.
    rowEl.style.viewTransitionName = closing && rowEl.isConnected ? MORPH_NAME : '';
  });
  const clear = () => {
    rowEl.style.viewTransitionName = '';
  };
  transition.finished.then(clear, clear);
  return true;
}
