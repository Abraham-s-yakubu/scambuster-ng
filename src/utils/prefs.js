// Small device-level preferences. Everything here lives in localStorage and is
// wrapped in try/catch because storage can be unavailable (private mode, some
// in-app browsers).

const LOW_DATA_KEY = 'scambuster_ng_lowdata_v1';
let fontsRequested = false;

function browserSavesData() {
  return typeof navigator !== 'undefined' && navigator.connection?.saveData === true;
}

/**
 * Low-data mode is on if the player turned it on, or if they never chose and
 * the browser's own "Data Saver" setting is on.
 */
export function readLowData() {
  try {
    const stored = localStorage.getItem(LOW_DATA_KEY);
    if (stored === '1') return true;
    if (stored === '0') return false;
  } catch {
    /* fall through to the browser hint */
  }
  return browserSavesData();
}

/** Loads the self-hosted web fonts (about 120 KB). Skipped entirely in low-data mode. */
export function loadFonts() {
  if (typeof document === 'undefined' || fontsRequested) return;
  fontsRequested = true;
  import('../fonts.js').catch(() => {
    fontsRequested = false; // offline: try again next time
  });
}

export function applyLowData(on) {
  document.documentElement.dataset.lowData = on ? '1' : '0';
  if (!on) loadFonts();
}

export function setLowData(on) {
  try {
    localStorage.setItem(LOW_DATA_KEY, on ? '1' : '0');
  } catch {
    /* the choice just won't persist */
  }
  applyLowData(on);
}

/** Call once, before the first render. */
export function initPrefs() {
  applyLowData(readLowData());
}
