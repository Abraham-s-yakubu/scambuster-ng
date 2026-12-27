import test from 'node:test';
import assert from 'node:assert/strict';
import { shareOrigin, buildChallengeUrl, parseChallenge, challengeMessage, compareChallenge } from '../src/utils/challenge.js';

test('parseChallenge accepts a score and rejects everything else', () => {
  assert.deepEqual(parseChallenge('?c=4-6'), { correct: 4, total: 6 });
  assert.deepEqual(parseChallenge('?x=1&c=20-20'), { correct: 20, total: 20 });
  [null, '', '?c=', '?c=7-6', '?c=4-2', '?c=4-99', '?c=a-b', '?c=4-6-8', '?c=-4-6', '?c=4_6', '?c=<script>'].forEach((q) =>
    assert.equal(parseChallenge(q), null, String(q))
  );
});

test('the link carries only the score and round-trips', () => {
  const url = buildChallengeUrl('https://example.com', 5, 6);
  assert.equal(url, 'https://example.com/?c=5-6');
  assert.deepEqual(parseChallenge(new URL(url).search), { correct: 5, total: 6 });
  assert.match(challengeMessage(5, 6, url), /5 out of 6.*Can you beat me\? https:\/\/example\.com\/\?c=5-6$/);
});

test('shareOrigin uses the current site, but never localhost or files', () => {
  assert.equal(shareOrigin({ protocol: 'https:', hostname: 'a.example', origin: 'https://a.example' }), 'https://a.example');
  assert.match(shareOrigin({ protocol: 'http:', hostname: 'localhost', origin: 'http://localhost:5173' }), /^https:\/\/scambuster-ng\./);
  assert.match(shareOrigin({ protocol: 'file:', hostname: '', origin: 'null' }), /^https:\/\//);
  assert.match(shareOrigin(undefined), /^https:\/\//);
});

test('compareChallenge', () => {
  assert.equal(compareChallenge(5, 4), 'win');
  assert.equal(compareChallenge(4, 4), 'tie');
  assert.equal(compareChallenge(3, 4), 'lose');
});
