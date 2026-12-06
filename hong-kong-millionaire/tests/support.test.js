import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SUPPORT_TIP_URL, buildSupportUrl, consumeTippedFlag } from '../src/support.js';

test('buildSupportUrl returns Stripe Payment Link with safe optional uid and email params', () => {
  assert.equal(SUPPORT_TIP_URL, 'https://buy.stripe.com/28E28saIseCe3sqgfSasg02');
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

  assert.equal(consumeTippedFlag('?tipped=1&room=ABC123', (next) => { replaced = next; }), true);
  assert.equal(replaced, '?room=ABC123');
});

test('index.html and app.js wire Stripe support entry buttons and dialogs', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.ok(html.includes('id="lobby-support"'));
  assert.ok(html.includes('id="result-support"'));
  assert.ok(html.includes('id="support-tip-dialog"'));
  assert.ok(html.includes('id="support-thanks-dialog"'));
  assert.ok(html.includes('https://buy.stripe.com/28E28saIseCe3sqgfSasg02'));
  assert.ok(html.includes('透過 Stripe 安全結帳'));
  assert.ok(app.includes('buildSupportUrl') && app.includes('consumeTippedFlag'));
});
