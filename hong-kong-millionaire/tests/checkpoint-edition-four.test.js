import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun, act, hkDay, questionFor, questionLimit, earned, insurance} from '../src/game.js';
import {
  CHECKPOINT_EDITION,
  checkpointReadyMs,
  CHECKPOINT_KINDS,
  V5_CHECKPOINT_KINDS,
  CHECKPOINT_FRAMES,
  CHECKPOINT_CARDS,
  LEMON_RULES,
  lemonExtraMs,
  checkpointCashFor,
  checkpointUnlockedItem,
  checkpointCash,
  checkpointPick,
  answerBonusPrize,
  answerPerkNote,
  canUseBonus,
  restoredLife
} from '../src/checkpoint-bonus.js';
import {transitionPatch} from '../src/cloud-transition.js';
import {checkpointReward} from '../src/checkpoint-cloud.js';
import {dailyRewards} from '../src/daily-extras.js';
import {emptyWallet, walletAction} from '../src/economy.js';

const now = Date.UTC(2026, 11, 5, 4), day = hkDay(now);

test('Edition 5 covers all 110 ordered pairs across 11 games while preserving editions 1-4', () => {
  assert.equal(V5_CHECKPOINT_KINDS.length, 11);
  const pairs = new Set();
  for (let seed = 0; seed < 110; seed++) {
    const r = {day: 0, startedAt: seed * 1000, checkpointEdition: 5};
    const first = checkpointPick(r, 4), second = checkpointPick(r, 9);
    assert.notEqual(first, second);
    pairs.add(`${first}:${second}`);
  }
  assert.equal(pairs.size, 110);
  const e3 = {day: 0, startedAt: 13000, checkpointEdition: 3};
  assert.equal(checkpointPick(e3, 4), ['lemon', 'street', 'bun', 'tram', 'fish', 'scale', 'dimsum', 'chop', 'beat', 'dragon'][13 % 10]);
  const e4 = {day: 0, startedAt: 11000, checkpointEdition: 4};
  assert.ok(['tram', 'dragon', 'rainbow', 'ferry', ...V5_CHECKPOINT_KINDS].includes(checkpointPick(e4, 4)));
});

test('all 11 games map to 6 frames and 5 cards, pay accurate Edition 5 cash, and deduplicate wallet unlocks', () => {
  assert.equal(CHECKPOINT_FRAMES.length, 6);
  assert.equal(CHECKPOINT_CARDS.length, 5);
  assert.deepEqual(LEMON_RULES[5], {duration: 10000, target: 30, top: 50});
  assert.deepEqual([29, 30, 49, 50].map(t => lemonExtraMs(t, 5)), [0, 5000, 5000, 10000]);

  const cases = [
    ['lemon', 30, 0, null], ['lemon', 36, 0, null], ['lemon', 50, 0, 'frame-lemon'],
    ['street', 1, 0, null], ['street', 2, 0, 'card-street-sign'],
    ['bun', 27, 5400, null], ['bun', 30, 6000, 'frame-bun'],
    ['fish', 9, 0, null], ['fish', 10, 8000, null], ['fish', 12, 8000, 'card-curry-fishball'],
    ['scale', 1, 8000, null], ['scale', 2, 8000, 'frame-scale'],
    ['dimsum', 5, 0, null], ['dimsum', 6, 8000, null], ['dimsum', 7, 8000, 'card-dimsum-cage'],
    ['chop', 5, 0, null], ['chop', 6, 8000, null], ['chop', 7, 8000, 'card-siu-mei'],
    ['beat', 6, 0, null], ['beat', 7, 8000, null], ['beat', 8, 8000, 'frame-beat'],
    ['lion', 3, 0, null], ['lion', 4, 0, 'card-lion-dance'],
    ['wok', 7, 0, null], ['wok', 8, 0, 'frame-wok'],
    ['fencing', 1, 8000, null], ['fencing', 2, 8000, 'frame-fencing']
  ];
  for (const [kind, score, cash, unlocked] of cases) {
    assert.equal(checkpointCashFor(kind, score, 5), cash, `${kind} score ${score} cash`);
    assert.equal(checkpointUnlockedItem(kind, score, 5), unlocked, `${kind} score ${score} unlock`);
  }
  const oldRun = {uid: 'u', day, index: 4, checkpointEdition: 5};
  const nextRun = {...oldRun, fencingScore: 2};
  const firstReward = checkpointReward(oldRun, nextRun, {bonus: 0, owned: [], revision: 0}, 'u', 999);
  assert.equal(firstReward.wallet.bonus, 8000);
  assert.deepEqual(firstReward.wallet.owned, ['frame-fencing']);
  assert.equal(firstReward.receipt.unlocked, 'frame-fencing');
  const repeatReward = checkpointReward(oldRun, nextRun, {bonus: 8000, owned: ['frame-fencing'], revision: 1}, 'u', 1000);
  assert.equal(repeatReward.wallet.bonus, 16000);
  assert.deepEqual(repeatReward.wallet.owned, ['frame-fencing']);
  assert.equal(repeatReward.receipt.unlocked, '');
  assert.equal(checkpointCash({...oldRun, chopScore: 6, fencingScore: 2, bunScore: 30}), 16000);
});

test('lion (+6000 x2) and chop (+4000 x2) credit non-overlapping answer windows without inflating ranked payout', () => {
  let r = {...newRun(day, now, 'u'), index: 5, correct: 5, phase: 'playing', chopScore: 6, chopBonusFrom: 5, chopCash: 0};
  assert.deepEqual(answerBonusPrize(r), {kind: 'chop', amount: 4000});
  r = act(r, {type: 'answer', choice: questionFor(r).answer}, now + 500, {autoFinish: false});
  assert.equal(r.chopCash, 4000);
  let r2 = {...r, index: 10, correct: 10, phase: 'playing', lionScore: 3, lionBonusFrom: 10, lionCash: 0};
  assert.deepEqual(answerBonusPrize(r2), {kind: 'lion', amount: 6000});
  const patch = transitionPatch(r2, {type: 'answer', choice: questionFor(r2).answer}, now + 800, () => 777);
  assert.equal(patch.lionCash, 6000);
  assert.equal(patch.chopCash, undefined);
  assert.equal(answerPerkNote({...r2, ...patch, phase: 'reveal', outcome: 'correct'}), '採青好意頭 +$6,000 · 已加入可用餘額');
  assert.equal(answerPerkNote({...r2, ...patch, index: 12, phase: 'reveal', outcome: 'correct'}), '');
  assert.equal(answerPerkNote({...r2, ...patch, phase: 'playing', outcome: 'correct'}), '');
  assert.equal(answerPerkNote({...r2, ...patch, phase: 'reveal', outcome: 'correct'}, true), '');
});

test('wok (+8s automatic) and fencing (+15s manual on Q13-Q15) respect mutual exclusion and Double divisor without 18s clamp', () => {
  const wokQ = {...newRun(day, now), phase: 'playing', index: 5, wokTimeFor: 5};
  assert.equal(questionLimit(wokQ), 38000);
  assert.equal(questionLimit({...wokQ, fishTimeFor: 5}), 38000);

  const q13 = {...newRun(day, now), phase: 'playing', index: 12, lemonTaps: 50, lemonTargetVersion: 5, fencingScore: 2};
  assert.equal(canUseBonus({...q13, index: 11}, 'fencing-time'), false);
  assert.equal(canUseBonus(q13, 'fencing-time'), true);
  assert.equal(canUseBonus(q13, 'time'), true);

  const usedFencing = act(q13, {type: 'bonus-use', kind: 'fencing-time'}, now + 500);
  assert.equal(usedFencing.fencingTimeFor, 12);
  assert.equal(canUseBonus(usedFencing, 'time'), false, 'lemon time must be blocked on same question as fencing time');
  assert.equal(canUseBonus({...usedFencing, index: 13}, 'time'), true, 'lemon time remains available on Q14');
  assert.equal(questionLimit(usedFencing), 45000);
  assert.equal(questionLimit({...usedFencing, doubleMode: true}), 22500);
});

test('all 6 checkpoint reward frames equip cleanly when owned and reject direct shop purchase', () => {
  const profile = {uid: 'u', total: 1000000};
  let wallet = emptyWallet('u', now);
  for (const frame of CHECKPOINT_FRAMES) {
    assert.throws(() => walletAction(profile, wallet, {type: 'buy', id: frame.id, requestId: '00000000-0000-0000-0000-000000000001'}, day), /already-owned/);
    assert.throws(() => walletAction(profile, wallet, {type: 'equip', slot: 'frame', id: frame.id, requestId: '00000000-0000-0000-0000-000000000002'}, day), /not-owned/);
    const withOwned = {...wallet, owned: [frame.id]};
    const equipped = walletAction(profile, withOwned, {type: 'equip', slot: 'frame', id: frame.id, requestId: '00000000-0000-0000-0000-000000000003'}, day);
    assert.equal(equipped.frame, frame.id);
  }
  const restoreRun = {checkpointEdition: 5, startedAt: 1000, day: 1, index: 4, halfFor: 0, wokScore: 5};
  assert.equal(restoredLife(restoreRun, 'wok'), null);
  assert.equal(restoredLife({...restoreRun, wokScore: 6}, 'wok'), 'halfFor');
  assert.equal(restoredLife({...restoreRun, wokScore: 0, beatScore: 6}, 'beat'), null);
  assert.equal(restoredLife({...restoreRun, wokScore: 0, beatScore: 7}, 'beat'), 'halfFor');
});

test('Edition 5 bonus-start/bonus-finish round-trips all 11 kinds without storing event arrays', async () => {
  const {checkpointEvaluation} = await import('../src/checkpoint-games.js');
  const {checkpointBonus, checkpointPending, checkpointSeed} = await import('../src/checkpoint-bonus.js');
  const {checkpointV4Duration} = await import('../src/game.js');
  for (const kind of V5_CHECKPOINT_KINDS) {
    let r = null;
    for (let n = 0; n < 400 && !r; n++) { const c = {...newRun(day, now + n * 1000), checkpointEdition: 5, phase: 'reveal', index: 4, correct: 5, outcome: 'correct'}; if (checkpointBonus(c) === kind) r = c; }
    assert.ok(r, kind);
    const start = act(r, {type: 'bonus-start', kind}, now + 100000);
    assert.equal(checkpointPending(start), kind);
    const dur = checkpointV4Duration(kind, 5);
    const end = now + 100000 + dur;
    const score = ['lemon', 'street'].includes(kind) ? 1 : checkpointEvaluation(kind, checkpointSeed(start), [], dur, 5).score;
    if (kind === 'lemon') {
      assert.equal(start.lemonTargetVersion, 5);
      assert.throws(() => act(start, {type: 'bonus-finish', kind, score}, end - 1), /bonus-unavailable/);
    }
    const done = act(start, {type: 'bonus-finish', kind, score, events: []}, end);
    assert.equal(done[kind + 'Score'], score);
    assert.equal(done[kind + 'Events'], undefined);
    assert.equal(checkpointPending(done), null);
    assert.throws(() => act(start, {type: 'bonus-finish', kind, score: 99, events: []}, end), /bonus-unavailable/);
  }
});


test('Current edition rotates ten games with no repeats and double weight for lemon and street', () => {
  assert.equal(CHECKPOINT_EDITION, 7);
  assert.equal(newRun(day, now).checkpointEdition, CHECKPOINT_EDITION);
  assert.equal(CHECKPOINT_KINDS.length, 10);
  assert(!CHECKPOINT_KINDS.includes('bun'));
  const firstCounts = new Map(), secondCounts = new Map(), pairs = new Set();
  for (let seed = 0; seed < 1320; seed++) {
    const run = {day: 0, startedAt: seed * 1000, checkpointEdition: CHECKPOINT_EDITION};
    const first = checkpointPick(run, 4), second = checkpointPick(run, 9);
    assert.notEqual(first, second);
    assert(CHECKPOINT_KINDS.includes(first) && CHECKPOINT_KINDS.includes(second));
    pairs.add(first + ':' + second);
    firstCounts.set(first, (firstCounts.get(first) ?? 0) + 1);
    secondCounts.set(second, (secondCounts.get(second) ?? 0) + 1);
  }
  assert.equal(pairs.size, 90);
  for (const kind of CHECKPOINT_KINDS) {
    const preferred = kind === 'lemon' || kind === 'street';
    assert.equal(firstCounts.get(kind), preferred ? 220 : 110);
    assert.equal(secondCounts.get(kind), preferred ? 204 : 114);
  }
});

test('Current fish receipts enforce the 20 and 30 thresholds and award a full 8 seconds once', async () => {
  const {checkpointEvaluation} = await import('../src/checkpoint-games.js');
  const {checkpointSeed} = await import('../src/checkpoint-bonus.js');
  const run = Array.from({length: 132}, (_, i) => ({
    ...newRun(day, now - i * 1000, 'fish-current'),
    phase: 'reveal', index: 9, correct: 10, outcome: 'correct', doubleMode: true
  })).find(r => checkpointPick(r) === 'fish');
  assert.ok(run);
  const start = act(run, {type: 'bonus-start', kind: 'fish'}, now + 100000);
  const finishedAt = start.fishStartedAt + checkpointReadyMs(start.checkpointEdition) + 10000;
  const seed = checkpointSeed(start);
  const {opportunities} = checkpointEvaluation('fish', seed, [], 0, CHECKPOINT_EDITION);
  const picks = opportunities.filter(item => !item.hazard).map(item => ({
    t: item.start + 100 + item.id % 3 * 100, type: 'pick', id: item.id
  }));
  assert.equal(picks.length, 33);
  for (const score of [19, 20, 29, 30]) {
    const action = {type: 'bonus-finish', kind: 'fish', score, events: picks.slice(0, score)};
    assert.throws(()=>act(start, action, finishedAt - 1), /bonus-unavailable/);
    const end = act(start, action, finishedAt);
    assert.equal(end.fishScore, score);
    const reward = checkpointReward(start, end, emptyWallet(run.uid, now), run.uid, now);
    assert.equal(reward.receipt.amount, score >= 20 ? 8000 : 0);
    assert.deepEqual(reward.wallet.owned, score === 30 ? ['card-curry-fishball'] : []);
    if (score === 30) {
      const repeat = checkpointReward(start, end, reward.wallet, run.uid, now);
      assert.deepEqual(repeat.wallet.owned, reward.wallet.owned);
      assert.equal(repeat.receipt.unlocked, '');
    }
    const next = act(end, {type: 'next'}, now + 114000);
    assert.equal(questionLimit(next), score >= 20 ? 23000 : 15000);
    assert.equal(questionLimit({...next, index: 11}), 15000);
  }
  assert.throws(() => act(start, {type: 'bonus-finish', kind: 'fish', score: 30, events: picks.slice(0, 29)}, finishedAt), /bonus-unavailable/);
});
