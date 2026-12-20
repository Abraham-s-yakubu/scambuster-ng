// Pure scoring helpers, kept separate from the UI so they can be unit tested.

export const INITIAL_TRUST_SCORE = 50;

/** Scoring parameters depend on how long the round is. */
export function getRoundParams(deckLength) {
  const length = Math.max(1, deckLength);
  return {
    baseReward: Math.ceil(42 / length),
    maxBonus: length <= 6 ? 2 : 1,
    wrongPenalty: length <= 6 ? -15 : -10,
  };
}

/**
 * Compares what the player flagged against the scenario's real red flags.
 * Wrongly flagged clues cancel out correctly flagged ones (netSpotted).
 */
export function getClueStats(scenario, flaggedParts, senderFlagged) {
  const redFlags = scenario.messageParts.filter((p) => p.isRedFlag);
  const redFlagIds = new Set(redFlags.map((p) => p.id));

  const spottedCount =
    redFlags.filter((p) => flaggedParts.includes(p.id)).length +
    (scenario.senderIsRedFlag && senderFlagged ? 1 : 0);
  const totalRedFlags = redFlags.length + (scenario.senderIsRedFlag ? 1 : 0);
  const falseFlagCount =
    flaggedParts.filter((id) => !redFlagIds.has(id)).length +
    (senderFlagged && !scenario.senderIsRedFlag ? 1 : 0);

  return {
    spottedCount,
    totalRedFlags,
    falseFlagCount,
    netSpotted: Math.max(0, spottedCount - falseFlagCount),
  };
}

/** Score change for a single verdict. */
export function computeScoreDelta({
  scenario,
  userSaidScam,
  flaggedParts = [],
  senderFlagged = false,
  deckLength,
}) {
  const isCorrect = userSaidScam === scenario.isScam;
  const clues = getClueStats(scenario, flaggedParts, senderFlagged);
  const { baseReward, maxBonus, wrongPenalty } = getRoundParams(deckLength);

  let scoreDelta;
  if (isCorrect) {
    const flagBonus =
      scenario.isScam && clues.totalRedFlags > 0 && clues.netSpotted > 0
        ? Math.min(
            maxBonus,
            Math.ceil((clues.netSpotted / clues.totalRedFlags) * maxBonus)
          )
        : 0;
    scoreDelta = baseReward + flagBonus;
  } else {
    scoreDelta = wrongPenalty;
  }

  return { isCorrect, scoreDelta, ...clues };
}

export function clampScore(score) {
  return Math.max(0, Math.min(100, score));
}

/** Stable id for the rank, so the UI can translate the label. */
export function getRankId(score) {
  if (score >= 88) return 'champion';
  if (score >= 68) return 'sharp';
  return 'practice';
}

const RANK_LABELS = {
  champion: 'Scam-Proof Champion',
  sharp: 'Sharp Digital Citizen',
  practice: 'Good Practice — Keep Going!',
};

export function getRankLabel(score) {
  return RANK_LABELS[getRankId(score)];
}
