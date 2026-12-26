import test from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, LANGUAGES, translate, format } from '../src/i18n/strings.js';
import { RULE_IDS, LINK_ISSUES } from '../src/utils/messageCheck.js';
import { REPORTING_CHANNELS } from '../src/data/reportingChannels.js';

const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test('every language has exactly the English keys', () => {
  const base = Object.keys(STRINGS.en).sort();
  LANGUAGES.forEach((lang) => {
    assert.deepEqual(Object.keys(STRINGS[lang]).sort(), base, `keys differ for ${lang}`);
  });
});

test('placeholders match across languages', () => {
  Object.entries(STRINGS.en).forEach(([key, value]) => {
    LANGUAGES.forEach((lang) => {
      assert.deepEqual(placeholders(STRINGS[lang][key]), placeholders(value), `${lang}:${key}`);
    });
  });
});

test('no string is empty', () => {
  LANGUAGES.forEach((lang) => {
    const empty = Object.entries(STRINGS[lang]).filter(([, v]) => v === '').map(([k]) => k);
    assert.deepEqual(empty, [], lang);
  });
});

test('the checker, link issues and reporting channels all have strings', () => {
  RULE_IDS.forEach((id) => {
    assert.ok(STRINGS.en[`check.rule.${id}.label`], `label for rule ${id}`);
    assert.ok(STRINGS.en[`check.rule.${id}.why`], `explanation for rule ${id}`);
  });
  LINK_ISSUES.forEach((issue) => assert.ok(STRINGS.en[`check.link.${issue}`], issue));
  REPORTING_CHANNELS.forEach((c) => {
    assert.ok(STRINGS.en[`help.ch.${c.id}.name`], `name for ${c.id}`);
    assert.ok(STRINGS.en[`help.ch.${c.id}.desc`], `description for ${c.id}`);
  });
});

test('translate falls back to English, then to the key', () => {
  assert.equal(translate('xx', 'common.close'), 'Close');
  assert.equal(translate('en', 'does.not.exist'), 'does.not.exist');
  assert.equal(format('{a} of {b}', { a: 1 }), '1 of {b}');
  assert.equal(translate('en', 'results.summary', { right: 4, total: 6 }), '4 of 6 right.');
});

test('reporting channels use https/mailto/tel links and have sources', () => {
  REPORTING_CHANNELS.forEach((c) => {
    if (!c.action) return;
    assert.match(c.action.href, /^(https:\/\/|mailto:|tel:)/, c.id);
    assert.ok(c.source?.startsWith('https://'), `${c.id} needs a source`);
  });
});
