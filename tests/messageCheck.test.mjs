import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { analyzeMessage, LEVELS } from '../src/utils/messageCheck.js';

const scenarios = JSON.parse(
  fs.readFileSync(new URL('../src/data/scenarios.json', import.meta.url), 'utf8')
);

const ids = (text) => analyzeMessage(text).findings.map((f) => f.id);

test('empty or non-string input has no findings', () => {
  assert.equal(analyzeMessage('').level, LEVELS.NONE);
  assert.equal(analyzeMessage('   ').findings.length, 0);
  assert.equal(analyzeMessage(undefined).score, 0);
});

test('asking for an OTP is flagged, warning about OTPs is not', () => {
  assert.ok(ids('Please send your OTP to confirm the reversal.').includes('ask_secret'));
  assert.ok(ids('Verify your BVN now to avoid delay').includes('ask_secret'));
  assert.ok(!ids('Your OTP is 482913. Never share this code with anyone.').includes('ask_secret'));
  assert.ok(!ids('Do not share your PIN or password with anyone, including bank staff.').includes('ask_secret'));
  assert.ok(!ids("Don't give your BVN to anyone who calls you.").includes('ask_secret'));
});

test('a negation in an earlier clause does not hide a later request', () => {
  assert.ok(ids("Don't tell anyone, send your PIN now").includes('ask_secret'));
});

test('call-forwarding codes are high risk and not double counted as USSD', () => {
  const r = analyzeMessage('Dial *21*09050001234# to activate your reward');
  assert.ok(r.findings.some((f) => f.id === 'call_forward'));
  assert.ok(!r.findings.some((f) => f.id === 'ussd'));
  assert.ok(ids('Dial *737# to check your balance').includes('ussd'));
});

test('link checks: shorteners, cheap TLDs, plain http and lookalike brands', () => {
  const issues = (t) => (analyzeMessage(t).findings.find((f) => f.id === 'link')?.links || []).map((l) => l.issue);
  assert.ok(issues('Click bit.ly/3abc to claim').includes('shortener'));
  assert.ok(issues('Visit http://promo-now.xyz/win').includes('cheap_tld'));
  assert.ok(issues('Visit http://promo-now.xyz/win').includes('http'));
  assert.ok(issues('Login at https://gtbank-verify.com/login').includes('lookalike'));
  assert.ok(issues('Login at https://gtbank.verify-now.com').includes('lookalike'));
  assert.ok(issues('Login at https://login.mircosoft-ng.com').includes('lookalike'));
  assert.deepEqual(issues('Sign in at https://www.gtbank.com'), []);
  assert.deepEqual(issues('Email me at ada@gmail.com'), []);
});

test('fees, prizes, refund-by-mistake and urgency are detected', () => {
  assert.ok(ids('Pay a ₦5,000 processing fee to release your parcel').includes('upfront_fee'));
  assert.ok(ids('Congratulations! You have won ₦500,000').includes('prize'));
  assert.ok(ids('I sent you money by mistake, abeg refund me').includes('refund_mistake'));
  assert.ok(!ids('Thanks for the refund').includes('refund_mistake'));
  assert.ok(ids('Do it immediately, last warning').includes('urgency'));
});

test('score is capped at 100 and level thresholds apply', () => {
  const heavy = analyzeMessage(
    'URGENT: send your OTP and pay a ₦5,000 processing fee. You have won! Click bit.ly/x. Don\'t tell anyone.'
  );
  assert.equal(heavy.score, 100);
  assert.equal(heavy.level, LEVELS.HIGH);
  assert.equal(analyzeMessage('Hello, are we still meeting tomorrow?').level, LEVELS.NONE);
});

test('on the bundled scenarios: no legit message is medium/high, most scams are', () => {
  const run = (s) =>
    analyzeMessage(
      [s.subject, ...s.messageParts.map((p) => (p.isLink ? p.trueUrl || p.text : p.text))]
        .filter(Boolean)
        .join('\n')
    );
  const legit = scenarios.filter((s) => !s.isScam);
  const scams = scenarios.filter((s) => s.isScam);
  const falseAlarms = legit.filter((s) => [LEVELS.MEDIUM, LEVELS.HIGH].includes(run(s).level));
  assert.deepEqual(falseAlarms.map((s) => s.id), []);
  const caught = scams.filter((s) => [LEVELS.MEDIUM, LEVELS.HIGH].includes(run(s).level));
  assert.ok(caught.length / scams.length >= 0.9, `caught ${caught.length}/${scams.length}`);
});

test('a "relative in trouble" call script is flagged high', () => {
  const r = analyzeMessage(
    "Mummy, it is me. I had an accident and my phone is spoilt, this is a friend's line. Do not call my number and do not tell Daddy, just send it now."
  );
  assert.ok(r.findings.some((f) => f.id === 'emergency_story'));
  assert.ok(r.findings.some((f) => f.id === 'secrecy'));
  assert.equal(r.level, LEVELS.HIGH);
});

test('a push to install an app update is flagged', () => {
  assert.ok(ids('Your mobile banking app version has expired. Download the new apk now.').includes('app_update'));
});

test('a document that wants your email password is flagged', () => {
  assert.ok(ids('You will be asked to sign in with your email password to open the file.').includes('email_password'));
});

test('ordinary portal, appointment and update text is not flagged', () => {
  [
    'Sign in with your matric number and portal password to view results.',
    'Reminder: your appointment is on Friday at 10:00. Reply C to cancel, or call the clinic on the number on your card.',
    'Update your app from the official store whenever a new version is available.',
  ].forEach((t) => assert.equal(analyzeMessage(t).level, LEVELS.NONE, t));
});
