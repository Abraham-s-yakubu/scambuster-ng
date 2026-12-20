import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PRACTICE_MODES,
  DEFAULT_ROUND_SIZE,
  FOCUS_ROUND_SIZE,
  MARATHON_ROUND_SIZE,
  buildSessionDeck,
  shuffleArray,
} from '../src/utils/deck.js';
import { computeScoreDelta, clampScore, INITIAL_TRUST_SCORE } from '../src/utils/scoring.js';

const scenarios = JSON.parse(
  readFileSync(new URL('../src/data/scenarios.json', import.meta.url), 'utf8')
);
const RUNS = 300;

test('shuffleArray keeps every item and does not mutate the input', () => {
  const input = [1, 2, 3, 4, 5];
  const out = shuffleArray(input);
  assert.deepEqual([...out].sort(), [1, 2, 3, 4, 5]);
  assert.deepEqual(input, [1, 2, 3, 4, 5]);
});

test('every mode builds a deck of the right size with no duplicates', () => {
  for (const mode of PRACTICE_MODES) {
    const pool = scenarios.filter(mode.filter);
    const expected = Math.min(
      mode.id === 'all' ? DEFAULT_ROUND_SIZE : FOCUS_ROUND_SIZE,
      pool.length
    );
    for (let i = 0; i < RUNS; i += 1) {
      const deck = buildSessionDeck(scenarios, { mode: mode.id });
      assert.equal(deck.length, expected, `${mode.id} deck size`);
      assert.equal(new Set(deck.map((s) => s.id)).size, deck.length, `${mode.id} duplicates`);
      assert.ok(deck.every(mode.filter), `${mode.id} contains an out-of-mode scenario`);
    }
  }
});

test('every deck contains both scams and legitimate messages', () => {
  for (const mode of PRACTICE_MODES) {
    for (let i = 0; i < RUNS; i += 1) {
      const deck = buildSessionDeck(scenarios, { mode: mode.id });
      assert.ok(deck.some((s) => s.isScam), `${mode.id} has no scams`);
      assert.ok(deck.some((s) => !s.isScam), `${mode.id} has no legit messages`);
    }
  }
});

test('the marathon is capped and balanced', () => {
  const deck = buildSessionDeck(scenarios, { mode: 'all', count: MARATHON_ROUND_SIZE });
  assert.equal(deck.length, Math.min(MARATHON_ROUND_SIZE, scenarios.length));
  const legit = deck.filter((s) => !s.isScam).length;
  assert.ok(legit >= deck.length / 4, 'marathon should keep a healthy share of legit messages');
});

test('unseen scenarios are preferred over seen ones', () => {
  const unseenScams = scenarios.filter((s) => s.isScam).slice(0, 4);
  const seenIds = new Set(scenarios.filter((s) => !unseenScams.includes(s)).map((s) => s.id));
  for (let i = 0; i < RUNS; i += 1) {
    const deck = buildSessionDeck(scenarios, { mode: 'all', count: 4, seenIds });
    const scamsInDeck = deck.filter((s) => s.isScam);
    // Each unseen scam should be picked before any already-seen scam.
    assert.ok(scamsInDeck.every((s) => unseenScams.includes(s)));
  }
});

test('consecutive rounds do not start with the same scenario', () => {
  let previousFirstId = null;
  for (let i = 0; i < RUNS; i += 1) {
    const deck = buildSessionDeck(scenarios, { mode: 'all', previousFirstId });
    if (previousFirstId) assert.notEqual(deck[0].id, previousFirstId);
    previousFirstId = deck[0].id;
  }
});

function playRound(mode, strategy) {
  const deck = buildSessionDeck(scenarios, { mode });
  let score = INITIAL_TRUST_SCORE;
  for (const scenario of deck) {
    const userSaidScam =
      strategy === 'perfect' ? scenario.isScam : strategy === 'alwaysScam' ? true : false;
    const { scoreDelta } = computeScoreDelta({
      scenario,
      userSaidScam,
      deckLength: deck.length,
    });
    score = clampScore(score + scoreDelta);
  }
  return score;
}

test('answering the same way every time never earns a good rank', () => {
  for (const mode of PRACTICE_MODES) {
    for (let i = 0; i < RUNS; i += 1) {
      assert.ok(playRound(mode.id, 'alwaysScam') < 68, `${mode.id}: always-scam scored too high`);
      assert.ok(playRound(mode.id, 'alwaysSafe') < 68, `${mode.id}: always-safe scored too high`);
    }
  }
});

test('a perfect round reaches the top rank in every mode', () => {
  for (const mode of PRACTICE_MODES) {
    assert.ok(playRound(mode.id, 'perfect') >= 88, `${mode.id}: perfect play too low`);
  }
});

test('missed scenarios come back, but never more than half the round', () => {
  const scamIds = scenarios.filter((s) => s.isScam).map((s) => s.id);
  const legitIds = scenarios.filter((s) => !s.isScam).map((s) => s.id);
  // Far more due scenarios than the round can hold
  const due = new Set([...scamIds.slice(0, 10), ...legitIds.slice(0, 6)]);
  for (let i = 0; i < RUNS; i += 1) {
    const deck = buildSessionDeck(scenarios, { mode: 'all', dueIds: due });
    const dueInDeck = deck.filter((s) => due.has(s.id)).length;
    assert.ok(dueInDeck >= 1, 'at least one revisit');
    assert.ok(dueInDeck <= Math.ceil(DEFAULT_ROUND_SIZE / 2) + 1, `too many revisits: ${dueInDeck}`);
    assert.ok(deck.some((s) => s.isScam) && deck.some((s) => !s.isScam), 'still balanced');
  }
});

test('a single due scenario is always included in the next round', () => {
  const target = scenarios.find((s) => s.isScam);
  for (let i = 0; i < RUNS; i += 1) {
    const deck = buildSessionDeck(scenarios, { mode: 'all', dueIds: new Set([target.id]) });
    assert.ok(deck.some((s) => s.id === target.id));
  }
});

test('due scenarios outside the chosen mode are ignored', () => {
  const sms = scenarios.find((s) => s.platform === 'SMS');
  for (let i = 0; i < 50; i += 1) {
    const deck = buildSessionDeck(scenarios, { mode: 'whatsapp', dueIds: new Set([sms.id]) });
    assert.ok(deck.every((s) => s.platform === 'WhatsApp'));
  }
});

test('review rounds draw only from the missed scenarios', () => {
  const only = new Set(scenarios.slice(0, 12).map((s) => s.id));
  for (let i = 0; i < RUNS; i += 1) {
    const deck = buildSessionDeck(scenarios, { onlyIds: only });
    assert.equal(deck.length, FOCUS_ROUND_SIZE);
    assert.ok(deck.every((s) => only.has(s.id)));
    assert.equal(new Set(deck.map((s) => s.id)).size, deck.length);
  }
  const small = buildSessionDeck(scenarios, { onlyIds: new Set(['scenario_01', 'scenario_02']) });
  assert.equal(small.length, 2);
});
