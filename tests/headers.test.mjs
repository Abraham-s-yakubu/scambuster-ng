import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

// Vercel reads vercel.json; Cloudflare and Netlify read public/_headers.
function vercelGlobalHeaders() {
  const entry = JSON.parse(read('vercel.json')).headers.find((h) => h.source === '/(.*)');
  return Object.fromEntries(entry.headers.map((h) => [h.key, h.value]));
}

function underscoreHeadersGlobal() {
  const text = read('public/_headers').replace(/^#.*\n/gm, '');
  const block = text.split(/\n\n/).find((b) => b.trimStart().startsWith('/*'));
  return Object.fromEntries(
    block
      .split('\n')
      .slice(1)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()])
  );
}

test('both hosting configs send the same security headers', () => {
  assert.deepEqual(underscoreHeadersGlobal(), vercelGlobalHeaders());
});

test('the content security policy blocks framing, plugins and foreign scripts', () => {
  const csp = vercelGlobalHeaders()['Content-Security-Policy'];
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self'(;|$)/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.ok(!/unsafe-inline|unsafe-eval/.test(csp.match(/script-src[^;]*/)[0]));
});
