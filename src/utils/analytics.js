// Privacy-friendly usage counts.
//
// Off by default. It only does anything when the site is built with
// VITE_GOATCOUNTER_URL set (for example https://mysite.goatcounter.com/count)
// - see the README. GoatCounter sets no cookies, stores nothing in the browser
// and does not keep IP addresses.
//
// What is sent: an event name such as "answer-missed/scenario_05" and nothing
// else. No user id, no message text, no scores, no checker input. The
// allow-list below is the whole vocabulary; anything else is dropped.
//
// It is skipped when the browser sends Do Not Track or Global Privacy Control,
// when the player turned it off in the footer, and in development builds.

const OPT_OUT_KEY = 'scambuster_ng_analytics_off_v1';

const MODES = /^(all|whatsapp|sms_voice|email_portal|review|lesson)$/;
const SCENARIO = /^scenario_\d{1,3}$/;
const LEVELS = /^(high|medium|low|none)$/;

// event name -> pattern its detail must match (null = no detail)
export const EVENTS = {
  'round-start': MODES,
  'round-complete': MODES,
  'answer-correct': SCENARIO,
  'answer-missed': SCENARIO,
  'tool-opened': /^(checker|help)$/,
  'checker-result': LEVELS,
  'share': /^(native|copy)$/,
  'challenge-opened': null,
  'app-installed': null,
};

/** Returns the event path to count, or null if the event is not allowed. */
export function buildEventPath(name, detail) {
  if (!Object.prototype.hasOwnProperty.call(EVENTS, name)) return null;
  const pattern = EVENTS[name];
  if (pattern === null) return detail === undefined ? name : null;
  if (typeof detail !== 'string' || !pattern.test(detail)) return null;
  return `${name}/${detail}`;
}

export function browserSaysNoTracking(nav = typeof navigator !== 'undefined' ? navigator : {}) {
  return nav.doNotTrack === '1' || nav.globalPrivacyControl === true;
}

export function createAnalytics({ endpoint, isOptedOut, browserOptOut, send }) {
  const enabled = () => Boolean(endpoint) && !isOptedOut() && !browserOptOut();

  const countUrl = (path, isEvent) => {
    const params = [`p=${encodeURIComponent(path)}`];
    if (isEvent) params.push('e=true');
    params.push(`rnd=${Math.random().toString(36).slice(2, 8)}`); // defeat image caching
    return `${endpoint}?${params.join('&')}`;
  };

  return {
    isEnabled: enabled,
    track(name, detail) {
      const path = buildEventPath(name, detail);
      if (path && enabled()) send(countUrl(path, true));
    },
    pageview() {
      if (enabled()) send(countUrl('/', false));
    },
  };
}

function readOptOut() {
  try {
    return localStorage.getItem(OPT_OUT_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAnalyticsOptOut(off) {
  try {
    localStorage.setItem(OPT_OUT_KEY, off ? '1' : '0');
  } catch {
    /* ignore */
  }
}

export const analyticsConfigured = Boolean(import.meta.env?.VITE_GOATCOUNTER_URL);

export const analytics = createAnalytics({
  endpoint: import.meta.env?.PROD ? import.meta.env?.VITE_GOATCOUNTER_URL || '' : '',
  isOptedOut: readOptOut,
  browserOptOut: () => browserSaysNoTracking(),
  send(url) {
    const img = new Image(1, 1);
    img.referrerPolicy = 'no-referrer';
    img.src = url;
  },
});

export const analyticsUserCanOptOut = () => analyticsConfigured && !browserSaysNoTracking();
export const analyticsIsOptedOut = readOptOut;
