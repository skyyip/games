import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {CHECKPOINT_KINDS, CHECKPOINT_FRAMES, CHECKPOINT_CARDS} from '../src/checkpoint-bonus.js';

const rulesUrl = new URL('../firestore.rules', import.meta.url);
const rules = readFileSync(rulesUrl, 'utf8');

test('Edition 4 rules cover all 15 kinds, collectibles and perk markers', () => {
  for (const kind of CHECKPOINT_KINDS) assert.ok(rules.includes(`'${kind}'`), kind);
  for (const item of [...CHECKPOINT_FRAMES, ...CHECKPOINT_CARDS]) assert.ok(rules.includes(item.id), item.id);
  for (const key of ['fencingTimeFor', 'wokTimeFor', 'lionBonusFrom', 'lionCash', 'ferryShieldFrom', 'lemonScore', 'streetScore']) assert.ok(rules.includes(key), key);
  assert.match(rules, /checkpointEdition/);
  assert.ok(rules.includes('4000') && rules.includes('6000'), 'chop 4000 and lion 6000 answer receipts');
});

test('Edition 4 rules stay compact and avoid new event-replay trees', () => {
  assert.ok(statSync(rulesUrl).size < 155000, 'source size budget');
  assert.ok(!rules.includes('lionEvents') && !rules.includes('wokEvents') && !rules.includes('fencingEvents'), 'no wave-3 event arrays in rules');
});
