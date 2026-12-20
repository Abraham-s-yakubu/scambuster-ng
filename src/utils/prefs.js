// Small device-level preferences. Everything here lives in localStorage and is
// wrapped in try/catch because storage can be unavailable (private mode, some
// in-app browsers).

const LOW_DATA_KEY = 'scambuster_ng_lowdata_v1';
const FONTS_ID = 'scambuster-fonts';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,500;1,6..72,600&family=Space+Grotesk:wght@400;500;600;700&display=swap';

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

/** Loads the web fonts (about 100 KB). Skipped entirely in low-data mode. */
export function loadFonts() {
  if (typeof document === 'undefined' || document.getElementById(FONTS_ID)) return;
  [
    { href: 'https://fonts.googleapis.com', crossOrigin: false },
    { href: 'https://fonts.gstatic.com', crossOrigin: true },
  ].forEach(({ href, crossOrigin }) => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = href;
    if (crossOrigin) link.crossOrigin = '';
    document.head.appendChild(link);
  });
  const sheet = document.createElement('link');
  sheet.id = FONTS_ID;
  sheet.rel = 'stylesheet';
  sheet.href = FONTS_HREF;
  document.head.appendChild(sheet);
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
