import test from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyState,
  startRound,
  recordResult,
  getDueIds,
  getReviewIds,
  sanitizeState,
  INTERVALS,
} from '../src/utils/srs.js';

const round = (state, answers) => {
  let s = startRound(state);
  Object.entries(answers).forEach(([id, ok]) => {
    s = recordResult(s, id, ok);
  });
  return s;
};

test('a correct answer to a scenario never missed is not tracked', () => {
  const s = round(emptyState(), { a: true });
  assert.deepEqual(getReviewIds(s), []);
});

test('a miss comes back in the very next round', () => {
  const s = round(emptyState(), { a: false });
  assert.deepEqual(getReviewIds(s), ['a']);
  assert.deepEqual(getDueIds(s), ['a']); // round 2 is next, due is round 2
});

test('correct answers push a scenario further away, then master it', () => {
  let s = round(emptyState(), { a: false }); // round 1 -> due 2
  const dueRounds = [];
  while (getReviewIds(s).length > 0) {
    s = round(s, { a: true });
    if (getReviewIds(s).length) dueRounds.push(s.items.a.due - s.round);
    assert.ok(s.round < 20, 'should be mastered eventually');
  }
  assert.deepEqual(dueRounds, INTERVALS.slice(1));
});

test('a miss resets progress but remembers how often it was missed', () => {
  let s = round(emptyState(), { a: false });
  s = round(s, { a: true });
  s = round(s, { a: false });
  assert.equal(s.items.a.box, 0);
  assert.equal(s.items.a.misses, 2);
});

test('scenarios not yet due are held back; most-missed come first', () => {
  let s = round(emptyState(), { a: false, b: false });
  s = round(s, { a: true, b: false }); // a -> box 1 (due +2), b -> box 0 (due +1), misses 2
  assert.deepEqual(getDueIds(s), ['b']);
  assert.deepEqual(getDueIds(s, s.round + 2).sort(), ['a', 'b']);
});

test('functions do not mutate their input', () => {
  const s = round(emptyState(), { a: false });
  const copy = JSON.stringify(s);
  recordResult(s, 'a', true);
  recordResult(s, 'b', false);
  startRound(s);
  assert.equal(JSON.stringify(s), copy);
});

test('sanitizeState drops unknown ids and malformed entries', () => {
  const valid = new Set(['a', 'b']);
  const s = sanitizeState(
    {
      round: 5,
      items: {
        a: { box: 1, due: 7, misses: 2 },
        gone: { box: 0, due: 6, misses: 1 },
        b: { box: 99, due: 6, misses: 1 },
      },
    },
    valid
  );
  assert.equal(s.round, 5);
  assert.deepEqual(Object.keys(s.items), ['a']);
  assert.deepEqual(sanitizeState('junk', valid), emptyState());
  assert.deepEqual(sanitizeState(null, valid), emptyState());
});
