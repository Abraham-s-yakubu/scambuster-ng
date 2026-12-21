import test from 'node:test';
import assert from 'node:assert/strict';
import { createClock, formatTime } from '../src/utils/clock.js';

test('clock ticks, resets and notifies subscribers', () => {
  const clock = createClock();
  let calls = 0;
  const off = clock.subscribe(() => calls++);
  clock.tick();
  clock.tick();
  assert.equal(clock.get(), 2);
  assert.equal(calls, 2);
  clock.reset();
  assert.equal(clock.get(), 0);
  assert.equal(calls, 3);
  clock.reset(); // already zero: no notification
  assert.equal(calls, 3);
  off();
  clock.tick();
  assert.equal(calls, 3);
});

test('formatTime pads minutes and seconds', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(65), '01:05');
  assert.equal(formatTime(3599), '59:59');
});
