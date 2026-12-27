// "Challenge a friend": a share link that carries only a score, such as
// https://example.com/?c=4-6 (4 right out of 6). Nothing else about the
// player is in the link.

const FALLBACK_ORIGIN = 'https://scambuster-ng.yakubu-s-abraham.workers.dev';
const MAX_CASES = 20;

/** Shares the address the player is actually on, so it works on every mirror. */
export function shareOrigin(loc) {
  const isWeb = loc && /^https?:$/.test(loc.protocol) && loc.hostname !== 'localhost' && loc.hostname !== '127.0.0.1';
  return isWeb ? loc.origin : FALLBACK_ORIGIN;
}

export function buildChallengeUrl(origin, correct, total) {
  return `${origin}/?c=${correct}-${total}`;
}

/** Reads ?c=4-6 from a query string. Returns null for anything else. */
export function parseChallenge(search) {
  const raw = new URLSearchParams(search || '').get('c');
  const m = /^(\d{1,2})-(\d{1,2})$/.exec(raw || '');
  if (!m) return null;
  const correct = Number(m[1]);
  const total = Number(m[2]);
  if (total < 3 || total > MAX_CASES || correct > total) return null;
  return { correct, total };
}

export function challengeMessage(correct, total, url) {
  return `I got ${correct} out of ${total} on ScamBuster NG, a free app for practising spotting scams. Can you beat me? ${url}`;
}

/** 'win' if you did better than your friend, 'tie', or 'lose'. */
export function compareChallenge(mine, theirs) {
  if (mine > theirs) return 'win';
  if (mine === theirs) return 'tie';
  return 'lose';
}
