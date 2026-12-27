// Writes src/data/scenarioIndex.json: the few fields the app needs on the home
// screen (to build the Learn path and count cases). The full scenario text is
// loaded later, only when a round starts, so the first page load stays small.
// Runs automatically before `npm run dev` and `npm run build`.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export function buildIndex(scenarios) {
  return scenarios.map(({ id, platform, difficulty, isScam, category }) => ({
    id,
    platform,
    difficulty,
    isScam,
    category,
  }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const scenarios = JSON.parse(readFileSync(join(root, 'src/data/scenarios.json'), 'utf8'));
  const out = JSON.stringify(buildIndex(scenarios)) + '\n';
  writeFileSync(join(root, 'src/data/scenarioIndex.json'), out);
  console.log(`scenarioIndex.json: ${scenarios.length} scenarios, ${out.length} bytes`);
}
