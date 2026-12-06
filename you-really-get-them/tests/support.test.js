import test from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORT_TIP_URL, buildSupportUrl, consumeTippedFlag } from '../src/support.js';

test('buildSupportUrl returns Stripe Payment Link with safe optional uid and email params', () => {
  assert.match(SUPPORT_TIP_URL, /^https:\/\/buy\.stripe\.com\//);
  assert.equal(buildSupportUrl(), SUPPORT_TIP_URL);

  const signedIn = new URL(buildSupportUrl({ uid: 'user_abc123', email: 'player@example.com' }));
  assert.equal(signedIn.searchParams.get('client_reference_id'), 'user_abc123');
  assert.equal(signedIn.searchParams.get('prefilled_email'), 'player@example.com');

  const invalid = new URL(buildSupportUrl({ uid: 'bad uid with spaces!', email: 'not-an-email' }));
  assert.equal(invalid.searchParams.get('client_reference_id'), null);
  assert.equal(invalid.searchParams.get('prefilled_email'), null);
});

test('consumeTippedFlag detects tipped=1 and strips only the tipped query parameter', () => {
  let replaced = null;
  assert.equal(consumeTippedFlag('', (next) => { replaced = next; }), false);
  assert.equal(replaced, null);

  assert.equal(consumeTippedFlag('?tipped=1', (next) => { replaced = next; }), true);
  assert.equal(replaced, './');

  assert.equal(consumeTippedFlag('?tipped=1&challenge=xyz', (next) => { replaced = next; }), true);
  assert.equal(replaced, '?challenge=xyz');
});
