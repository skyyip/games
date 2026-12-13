import test from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORT_TIP_URL, buildSupportUrl, consumeTippedFlag } from '../src/support.js';

test('buildSupportUrl returns Stripe link and attaches valid uid and email', () => {
  assert.equal(buildSupportUrl(), SUPPORT_TIP_URL);
  const withUser = new URL(buildSupportUrl({ uid: 'user_abc-123', email: 'player@example.com' }));
  assert.equal(withUser.origin, 'https://buy.stripe.com');
  assert.equal(withUser.searchParams.get('client_reference_id'), 'user_abc-123');
  assert.equal(withUser.searchParams.get('prefilled_email'), 'player@example.com');
  const invalid = new URL(buildSupportUrl({ uid: 'bad space!', email: 'no-at-sign' }));
  assert.equal(invalid.searchParams.get('client_reference_id'), null);
  assert.equal(invalid.searchParams.get('prefilled_email'), null);
});

test('consumeTippedFlag strips tipped=1 while preserving other query params', () => {
  let replaced = null;
  assert.equal(consumeTippedFlag('?foo=bar', next => { replaced = next; }), false);
  assert.equal(replaced, null);
  assert.equal(consumeTippedFlag('?tipped=1', next => { replaced = next; }), true);
  assert.equal(replaced, './');
  assert.equal(consumeTippedFlag('?tipped=1&mode=order', next => { replaced = next; }), true);
  assert.equal(replaced, '?mode=order');
});
