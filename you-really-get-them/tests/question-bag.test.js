import test from 'node:test';
import assert from 'node:assert/strict';
import { questionKey, drawFromBag, drawFromStoredBag } from '../src/question-bag.js';
import { BANK, AIR_BANK, MIXED_BANK } from '../src/questions.js';
import { PICTURE_BANK } from '../src/picture-questions.js';
import { loadSave, save, setSaveScope } from '../src/storage.js';

const identityShuffle = (items) => [...items];

test('questionKey produces unique stable keys across all 1327 questions without collisions', () => {
  const all = [BANK, AIR_BANK, MIXED_BANK, PICTURE_BANK].flatMap((b) => Object.values(b).flat());
  const keys = all.map(questionKey);
  assert.equal(keys.length, 1327);
  assert.equal(new Set(keys).size, 1327);
  for (const q of PICTURE_BANK.women) {
    assert.equal(questionKey(q), `p:${q.picture.art}`);
  }
});

test('consecutive runs draw zero duplicates until an entire pool is exhausted, with clean wrap-around', () => {
  const pool = PICTURE_BANK.women; // 24 questions -> 12 full runs of 2
  let seen = [];
  const drawnAll = [];
  for (let run = 0; run < 12; run++) {
    const res = drawFromBag(pool, 2, seen, { shuffleFn: identityShuffle });
    assert.equal(res.picked.length, 2);
    drawnAll.push(...res.picked.map(questionKey));
    seen = res.nextSeen;
  }
  assert.equal(new Set(drawnAll).size, 24);

  // Wrap-around on an uneven pool (5 items, drawing 3 per run):
  const small = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5'].map((text) => ({ text }));
  const r1 = drawFromBag(small, 3, [], { shuffleFn: identityShuffle });
  assert.deepEqual(r1.picked.map((q) => q.text), ['Q1', 'Q2', 'Q3']);

  // Run 2 gets remaining Q4, Q5 first, then 1 reshuffled item (Q1), never duplicating within the run:
  const r2 = drawFromBag(small, 3, r1.nextSeen, { shuffleFn: identityShuffle });
  assert.deepEqual(r2.picked.map((q) => q.text), ['Q4', 'Q5', 'Q1']);
  assert.equal(new Set(r2.picked.map((q) => q.text)).size, 3);

  // Run 3 immediately after wrap-around does NOT repeat Q4, Q5, or Q1 from Run 2:
  const r3 = drawFromBag(small, 2, r2.nextSeen, { shuffleFn: identityShuffle });
  assert.deepEqual(r3.picked.map((q) => q.text), ['Q2', 'Q3']);
});

test('drawFromBag respects excludeKeys for reroll and prunes stale/corrupt seen keys', () => {
  const pool = ['A', 'B', 'C', 'D'].map((text) => ({ text }));
  const excludeKeys = new Set([questionKey(pool[0]), questionKey(pool[1])]);
  const res = drawFromBag(pool, 1, ['stale-key-999', questionKey(pool[2])], {
    shuffleFn: identityShuffle,
    excludeKeys
  });
  assert.deepEqual(res.picked.map((q) => q.text), ['D']);
  assert.ok(!res.nextSeen.includes('stale-key-999'));

  // Non-array corrupt seenList is safely ignored
  const safe = drawFromBag(pool, 2, null, { shuffleFn: identityShuffle });
  assert.equal(safe.picked.length, 2);
});

test('drawFromStoredBag persists per account scope without leaking between players', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => store.get(k) || null,
    setItem: (k, v) => store.set(k, v)
  };
  const pool = ['P1', 'P2', 'P3', 'P4'].map((text) => ({ text }));
  try {
    setSaveScope('alice');
    const a1 = drawFromStoredBag(pool, 2, 'women:bank', { loadSave, save, shuffleFn: identityShuffle });
    const a2 = drawFromStoredBag(pool, 2, 'women:bank', { loadSave, save, shuffleFn: identityShuffle });
    assert.deepEqual(a1.map((q) => q.text), ['P1', 'P2']);
    assert.deepEqual(a2.map((q) => q.text), ['P3', 'P4']);

    // Bob has a clean independent bag
    setSaveScope('bob');
    const b1 = drawFromStoredBag(pool, 2, 'women:bank', { loadSave, save, shuffleFn: identityShuffle });
    assert.deepEqual(b1.map((q) => q.text), ['P1', 'P2']);
  } finally {
    setSaveScope(null);
    delete globalThis.localStorage;
  }
});
