// Round lengths. Focus modes and the marathon draw a balanced subset of their
// pool instead of replaying every scenario, so rounds stay short as the archive grows.
export const DEFAULT_ROUND_SIZE = 6;
export const FOCUS_ROUND_SIZE = 8;
export const MARATHON_ROUND_SIZE = 20;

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
 * Picks items prioritizing unseen IDs first, then fills any remainder randomly.
 */
function pickBalancedSubset(pool, needed, seenIds) {
  const unseen = shuffleArray(pool.filter((item) => !seenIds.has(item.id)));
  const seen = shuffleArray(pool.filter((item) => seenIds.has(item.id)));
  return [...unseen, ...seen].slice(0, Math.min(needed, pool.length));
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
  } = {}
) {
  const modeDef =
    PRACTICE_MODES.find((m) => m.id === mode) || PRACTICE_MODES[0];
  const filteredPool = allScenarios.filter(modeDef.filter);

  const targetCount =
    typeof count === 'number'
      ? Math.min(count, filteredPool.length)
      : mode === 'all'
      ? Math.min(DEFAULT_ROUND_SIZE, filteredPool.length)
      : Math.min(FOCUS_ROUND_SIZE, filteredPool.length);

  let selected;

  if (targetCount >= filteredPool.length) {
    selected = shuffleArray(filteredPool);
  } else {
    const scams = filteredPool.filter((s) => s.isScam);
    const legit = filteredPool.filter((s) => !s.isScam);

    const legitTarget = Math.min(
      legit.length,
      Math.max(1, Math.round(targetCount / 3))
    );
    const scamTarget = Math.min(scams.length, targetCount - legitTarget);

    const chosenScams = pickBalancedSubset(scams, scamTarget, seenIds);
    const chosenLegit = pickBalancedSubset(legit, legitTarget, seenIds);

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
