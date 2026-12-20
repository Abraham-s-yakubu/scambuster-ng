import { useEffect } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

// Several dialogs can be open one after another; only unlock the page once the
// last one has closed.
let scrollLocks = 0;
function lockPageScroll() {
  scrollLocks += 1;
  if (scrollLocks === 1) document.body.style.overflow = 'hidden';
}
function unlockPageScroll() {
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) document.body.style.overflow = '';
}

/**
 * Basic modal focus management plus page scroll lock, so scrolling inside a
 * dialog never moves the page behind it: moves focus into the dialog when it opens,
 * keeps Tab / Shift+Tab inside it, and restores focus to the previously
 * focused element (if it still exists) when the dialog closes.
 *
 * Attach the returned-to ref to the dialog panel and give it tabIndex={-1}.
 */
export default function useDialogFocus(ref) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const previouslyFocused = document.activeElement;
    lockPageScroll();
    node.focus({ preventScroll: true });

    const handleKeyDown = (e) => {
      if (e.key !== 'Tab') return;
      const items = Array.from(node.querySelectorAll(FOCUSABLE));
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === node)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    node.addEventListener('keydown', handleKeyDown);
    return () => {
      node.removeEventListener('keydown', handleKeyDown);
      unlockPageScroll();
      if (
        previouslyFocused instanceof HTMLElement &&
        document.contains(previouslyFocused)
      ) {
        previouslyFocused.focus();
      }
    };
  }, [ref]);
}
