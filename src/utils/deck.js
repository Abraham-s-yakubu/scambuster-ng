// Round lengths. Focus modes and the marathon draw a balanced subset of their
// pool instead of replaying every scenario, so rounds stay short as the archive grows.
export const DEFAULT_ROUND_SIZE = 6;
export const FOCUS_ROUND_SIZE = 8;
export const MARATHON_ROUND_SIZE = 20;

// Not a filter-based mode: a round made only of scenarios the player missed
// (see srs.js). It is offered in the UI only when something is waiting.
export const REVIEW_MODE = { id: 'review', label: 'Review missed' };

export const PRACTICE_MODES = [
  {
    id: 'all',
    label: 'Random Mix',
    subtitle: 'All channels',
    filter: () => true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    subtitle: 'Chats & tasks',
    filter: (s) => s.platform === 'WhatsApp',
  },
  {
    id: 'sms_voice',
    label: 'Bank SMS & Calls',
    subtitle: 'Texts & vishing',
    filter: (s) => s.platform === 'SMS' || s.platform === 'Voice Call',
  },
  {
    id: 'email_portal',
    label: 'Work / Email Phishing',
    subtitle: 'Inbox & portals',
    filter: (s) => s.platform === 'Email' || s.platform === 'Web Portal',
  },
];

/**
 * Unbiased Fisher-Yates shuffle returning a fresh array.
 */
export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks items. Scenarios due for a revisit (see srs.js) go first, but at most
 * `maxDueShare` of the picks, so a round is never only repeats. After that
 * unseen IDs come before seen ones; any remainder is filled randomly.
 */
function pickBalancedSubset(pool, needed, seenIds, dueIds, maxDueShare = 0.5) {
  const limit = Math.min(needed, pool.length);
  const due = shuffleArray(pool.filter((item) => dueIds.has(item.id))).slice(
    0,
    Math.ceil(limit * maxDueShare)
  );
  const chosenDue = new Set(due.map((item) => item.id));
  // Due scenarios beyond the cap only fill in if nothing else is left.
  const rest = pool.filter((item) => !dueIds.has(item.id));
  const leftoverDue = pool.filter((item) => dueIds.has(item.id) && !chosenDue.has(item.id));
  const unseen = shuffleArray(rest.filter((item) => !seenIds.has(item.id)));
  const seen = shuffleArray(rest.filter((item) => seenIds.has(item.id)));
  return [...due, ...unseen, ...seen, ...shuffleArray(leftoverDue)].slice(0, limit);
}

/**
 * Builds a randomized, balanced deck filtered by practice mode.
 * Avoids starting consecutive runs with the exact same scenario ID.
 */
export function buildSessionDeck(
  allScenarios,
  {
    mode = 'all',
    count = null,
    previousFirstId = null,
    seenIds = new Set(),
    dueIds = new Set(), // missed scenarios that should come back this round
    onlyIds = null, // review rounds: draw only from these scenario ids
  } = {}
) {
  const modeDef =
    PRACTICE_MODES.find((m) => m.id === mode) || PRACTICE_MODES[0];
  const filteredPool = onlyIds
    ? allScenarios.filter((s) => onlyIds.has(s.id))
    : allScenarios.filter(modeDef.filter);

  const targetCount =
    typeof count === 'number'
      ? Math.min(count, filteredPool.length)
      : onlyIds
      ? Math.min(FOCUS_ROUND_SIZE, filteredPool.length)
      : mode === 'all'
      ? Math.min(DEFAULT_ROUND_SIZE, filteredPool.length)
      : Math.min(FOCUS_ROUND_SIZE, filteredPool.length);

  let selected;

  if (targetCount >= filteredPool.length) {
    selected = shuffleArray(filteredPool);
  } else if (onlyIds) {
    // Review round: no scam/legit balancing, the pool is what was missed.
    selected = shuffleArray(pickBalancedSubset(filteredPool, targetCount, seenIds, dueIds, 1));
  } else {
    const scams = filteredPool.filter((s) => s.isScam);
    const legit = filteredPool.filter((s) => !s.isScam);

    const legitTarget = Math.min(
      legit.length,
      Math.max(1, Math.round(targetCount / 3))
    );
    const scamTarget = Math.min(scams.length, targetCount - legitTarget);

    const chosenScams = pickBalancedSubset(scams, scamTarget, seenIds, dueIds);
    const chosenLegit = pickBalancedSubset(legit, legitTarget, seenIds, dueIds);

    selected = shuffleArray([...chosenScams, ...chosenLegit]);
  }

  // Ensure the starting message changes across rounds when possible
  if (
    selected.length > 1 &&
    previousFirstId &&
    selected[0].id === previousFirstId
  ) {
    const swapIdx = 1 + Math.floor(Math.random() * (selected.length - 1));
    [selected[0], selected[swapIdx]] = [selected[swapIdx], selected[0]];
  }

  return selected;
}
