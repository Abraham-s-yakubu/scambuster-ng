import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildIndex } from '../scripts/build-scenario-index.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('scenarioIndex.json is up to date (run: node scripts/build-scenario-index.mjs)', () => {
  assert.deepEqual(read('../src/data/scenarioIndex.json'), buildIndex(read('../src/data/scenarios.json')));
});
