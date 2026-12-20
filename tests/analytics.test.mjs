import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEventPath, createAnalytics, browserSaysNoTracking, EVENTS } from '../src/utils/analytics.js';
import { readLowData } from '../src/utils/prefs.js';

const make = (over = {}) => {
  const sent = [];
  const a = createAnalytics({
    endpoint: 'https://x.goatcounter.com/count',
    isOptedOut: () => false,
    browserOptOut: () => false,
    send: (url) => sent.push(url),
    ...over,
  });
  return { a, sent };
};

test('only allow-listed events with valid details produce a path', () => {
  assert.equal(buildEventPath('answer-missed', 'scenario_05'), 'answer-missed/scenario_05');
  assert.equal(buildEventPath('round-complete', 'review'), 'round-complete/review');
  assert.equal(buildEventPath('app-installed'), 'app-installed');
  assert.equal(buildEventPath('app-installed', 'x'), null);
  assert.equal(buildEventPath('answer-missed', 'scenario_05; drop'), null);
  assert.equal(buildEventPath('answer-missed', undefined), null);
  assert.equal(buildEventPath('round-start', 'free text'), null);
  assert.equal(buildEventPath('made-up-event', 'all'), null);
  assert.equal(buildEventPath('__proto__', 'all'), null);
});

test('free text can never be sent: checker only reports a level', () => {
  assert.equal(buildEventPath('checker-result', 'Send your OTP to 0803...'), null);
  assert.equal(buildEventPath('checker-result', 'high'), 'checker-result/high');
});

test('sends one pixel request per allowed event, flagged as an event', () => {
  const { a, sent } = make();
  a.track('answer-correct', 'scenario_12');
  a.track('nope', 'x');
  assert.equal(sent.length, 1);
  assert.match(sent[0], /^https:\/\/x\.goatcounter\.com\/count\?p=answer-correct%2Fscenario_12&e=true&rnd=/);
});

test('page views are counted without the event flag', () => {
  const { a, sent } = make();
  a.pageview();
  assert.match(sent[0], /\?p=%2F&rnd=/);
  assert.ok(!sent[0].includes('e=true'));
});

test('nothing is sent without an endpoint, after opt-out, or with DNT/GPC', () => {
  [{ endpoint: '' }, { isOptedOut: () => true }, { browserOptOut: () => true }].forEach((over) => {
    const { a, sent } = make(over);
    a.track('tool-opened', 'checker');
    a.pageview();
    assert.equal(sent.length, 0);
    assert.equal(a.isEnabled(), false);
  });
});

test('Do Not Track and Global Privacy Control are recognised', () => {
  assert.equal(browserSaysNoTracking({ doNotTrack: '1' }), true);
  assert.equal(browserSaysNoTracking({ globalPrivacyControl: true }), true);
  assert.equal(browserSaysNoTracking({ doNotTrack: '0' }), false);
  assert.equal(browserSaysNoTracking({}), false);
});

test('the event vocabulary contains no free-text slots', () => {
  Object.values(EVENTS).forEach((pattern) => {
    if (pattern) assert.ok(!pattern.test('hello world') && !pattern.test('0803 123 4567'));
  });
});

test('low-data mode follows the browser Data Saver hint when never chosen', () => {
  // No localStorage in Node, so the hint decides. Node 22 defines navigator as
  // a getter, hence defineProperty.
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const setNav = (value) =>
    Object.defineProperty(globalThis, 'navigator', { value, configurable: true });
  try {
    setNav({ connection: { saveData: true } });
    assert.equal(readLowData(), true);
    setNav({ connection: { saveData: false } });
    assert.equal(readLowData(), false);
    setNav({});
    assert.equal(readLowData(), false);
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original);
  }
});
