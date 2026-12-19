// Sanity checks for src/data/scenarios.json. Run with: npm run validate
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PRACTICE_MODES } from '../src/utils/deck.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const scenarios = JSON.parse(
  readFileSync(join(root, 'src/data/scenarios.json'), 'utf8')
);

const errors = [];
const fail = (id, msg) => errors.push(`${id}: ${msg}`);

const PLATFORMS = ['WhatsApp', 'SMS', 'Voice Call', 'Email', 'Web Portal'];
const EMAIL_AUTH_PLATFORMS = ['Email', 'Web Portal'];
const REQUIRED = [
  'id', 'deviceType', 'platform', 'difficulty', 'category', 'sender',
  'isScam', 'messageParts', 'citizenExplanation', 'quickHint', 'analystData',
];
const ANALYST_FIELDS = [
  'spf', 'dkim', 'dmarc', 'domainAge', 'vulnerability', 'vulnerableCode', 'patchedCode',
];

const seenIds = new Set();
for (const s of scenarios) {
  const id = s.id ?? '(missing id)';
  for (const key of REQUIRED) if (s[key] === undefined) fail(id, `missing "${key}"`);

  if (seenIds.has(s.id)) fail(id, 'duplicate scenario id');
  seenIds.add(s.id);

  if (!PLATFORMS.includes(s.platform)) fail(id, `unknown platform "${s.platform}"`);
  if (!['mobile', 'pc'].includes(s.deviceType)) fail(id, `bad deviceType "${s.deviceType}"`);
  if (!['Easy', 'Medium', 'Hard'].includes(s.difficulty)) fail(id, `bad difficulty "${s.difficulty}"`);

  const partIds = new Set();
  let redFlags = 0;
  for (const p of s.messageParts ?? []) {
    if (partIds.has(p.id)) fail(id, `duplicate part id "${p.id}"`);
    partIds.add(p.id);
    if (typeof p.text !== 'string' || !p.text.trim()) fail(id, `part ${p.id} has no text`);
    if (p.isRedFlag) {
      redFlags += 1;
      if (!p.hint) fail(id, `red-flag part ${p.id} has no hint`);
    }
    if (p.isLink) {
      if (!p.trueUrl) fail(id, `link part ${p.id} has no trueUrl`);
      if (!s.isScam && p.trueUrl !== p.text) {
        fail(id, `legit link ${p.id} should have trueUrl equal to its text`);
      }
      if (s.isScam && p.isRedFlag && p.trueUrl === p.text) {
        fail(id, `scam link ${p.id} should differ from its trueUrl`);
      }
    }
  }

  if (s.isScam && redFlags === 0 && !s.senderIsRedFlag) {
    fail(id, 'scam scenario has no red-flag parts and no red-flag sender');
  }
  if (!s.isScam) {
    if (redFlags > 0 || s.senderIsRedFlag) fail(id, 'legit scenario has red flags');
    if (!Array.isArray(s.safeSignals) || s.safeSignals.length === 0) {
      fail(id, 'legit scenario needs safeSignals');
    }
  }

  for (const key of ANALYST_FIELDS) {
    if (s.analystData?.[key] === undefined) fail(id, `analystData.${key} missing`);
  }
  // SPF/DKIM/DMARC only exist for email, so other channels must say N/A.
  if (!EMAIL_AUTH_PLATFORMS.includes(s.platform)) {
    for (const key of ['spf', 'dkim', 'dmarc']) {
      if (!String(s.analystData?.[key]).startsWith('N/A')) {
        fail(id, `analystData.${key} must be N/A for ${s.platform}`);
      }
    }
  }
}

// Each practice mode needs a healthy mix so "always answer scam" cannot win.
for (const mode of PRACTICE_MODES) {
  const pool = scenarios.filter(mode.filter);
  if (pool.length === 0) {
    errors.push(`mode ${mode.id}: no scenarios`);
    continue;
  }
  const scamShare = pool.filter((s) => s.isScam).length / pool.length;
  if (scamShare > 0.7 || scamShare < 0.3) {
    errors.push(
      `mode ${mode.id}: ${Math.round(scamShare * 100)}% scams (${pool.length} scenarios); keep it between 30% and 70%`
    );
  }
}

if (errors.length) {
  console.error(`Found ${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`OK: ${scenarios.length} scenarios, ${PRACTICE_MODES.length} modes validated.`);
