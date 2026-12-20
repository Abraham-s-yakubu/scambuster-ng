import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRoundParams,
  getClueStats,
  computeScoreDelta,
  clampScore,
  getRankLabel,
} from '../src/utils/scoring.js';

const scam = {
  id: 's',
  isScam: true,
  senderIsRedFlag: true,
  messageParts: [
    { id: 'p1', isRedFlag: false },
    { id: 'p2', isRedFlag: true },
    { id: 'p3', isRedFlag: true },
  ],
};
const legit = {
  id: 'l',
  isScam: false,
  senderIsRedFlag: false,
  messageParts: [{ id: 'p1', isRedFlag: false }],
};

test('round parameters scale with deck length', () => {
  assert.deepEqual(getRoundParams(6), { baseReward: 7, maxBonus: 2, wrongPenalty: -15 });
  assert.deepEqual(getRoundParams(8), { baseReward: 6, maxBonus: 1, wrongPenalty: -10 });
  assert.equal(getRoundParams(20).baseReward, 3);
});

test('clue stats count spotted, total and wrong flags', () => {
  const stats = getClueStats(scam, ['p2', 'p1'], true);
  assert.equal(stats.spottedCount, 2); // p2 + sender
  assert.equal(stats.totalRedFlags, 3); // p2, p3 + sender
  assert.equal(stats.falseFlagCount, 1); // p1
  assert.equal(stats.netSpotted, 1);
});

test('flagging the sender of a legit message counts as a wrong flag', () => {
  assert.equal(getClueStats(legit, [], true).falseFlagCount, 1);
});

test('correct verdict earns the base reward, wrong verdict is penalised', () => {
  const right = computeScoreDelta({ scenario: legit, userSaidScam: false, deckLength: 6 });
  const wrong = computeScoreDelta({ scenario: legit, userSaidScam: true, deckLength: 6 });
  assert.equal(right.scoreDelta, 7);
  assert.equal(wrong.scoreDelta, -15);
  assert.equal(wrong.isCorrect, false);
});

test('clue bonus only applies to correctly identified scams', () => {
  const noFlags = computeScoreDelta({ scenario: scam, userSaidScam: true, deckLength: 6 });
  const allFlags = computeScoreDelta({
    scenario: scam,
    userSaidScam: true,
    flaggedParts: ['p2', 'p3'],
    senderFlagged: true,
    deckLength: 6,
  });
  assert.equal(noFlags.scoreDelta, 7);
  assert.equal(allFlags.scoreDelta, 9);

  const legitWithFlags = computeScoreDelta({
    scenario: legit,
    userSaidScam: false,
    flaggedParts: ['p1'],
    deckLength: 6,
  });
  assert.equal(legitWithFlags.scoreDelta, 7);
});

test('wrong flags cancel out correct ones', () => {
  const withNoise = computeScoreDelta({
    scenario: scam,
    userSaidScam: true,
    flaggedParts: ['p2', 'p1'],
    deckLength: 6,
  });
  assert.equal(withNoise.netSpotted, 0);
  assert.equal(withNoise.scoreDelta, 7); // no bonus left
});

test('score is clamped to 0..100', () => {
  assert.equal(clampScore(-20), 0);
  assert.equal(clampScore(140), 100);
  assert.equal(clampScore(63), 63);
});

test('rank thresholds', () => {
  assert.equal(getRankLabel(100), 'Scam-Proof Champion');
  assert.equal(getRankLabel(88), 'Scam-Proof Champion');
  assert.equal(getRankLabel(87), 'Sharp Digital Citizen');
  assert.equal(getRankLabel(68), 'Sharp Digital Citizen');
  assert.match(getRankLabel(67), /Keep Going/);
});

test('rank ids map to the same thresholds as the labels', async () => {
  const { getRankId, getRankLabel } = await import('../src/utils/scoring.js');
  assert.equal(getRankId(100), 'champion');
  assert.equal(getRankId(88), 'champion');
  assert.equal(getRankId(87), 'sharp');
  assert.equal(getRankId(68), 'sharp');
  assert.equal(getRankId(67), 'practice');
  assert.equal(getRankLabel(90), 'Scam-Proof Champion');
});
