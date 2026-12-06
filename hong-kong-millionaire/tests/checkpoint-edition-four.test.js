import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHECKPOINT_EDITION,
  CHECKPOINT_KINDS,
  CHECKPOINT_FRAMES,
  CHECKPOINT_CARDS,
  checkpointPick,
  checkpointCashFor,
  checkpointUnlockedItem,
  checkpointCash,
  answerBonusPrize,
  canUseBonus,
  restoredLife
} from '../src/checkpoint-bonus.js';
import {checkpointReward} from '../src/checkpoint-cloud.js';
import {ferryShieldPrize, dailyRewards} from '../src/daily-extras.js';
import {newRun, act, finish, hkDay, questionFor, questionLimit, earned, insurance} from '../src/game.js';
import {transitionPatch} from '../src/cloud-transition.js';
import {emptyWallet, walletAction} from '../src/economy.js';

const now = Date.UTC(2026, 11, 5, 4);
const day = hkDay(now);

test('Edition 4 starts by default and covers all 210 ordered pairs across 15 games while preserving editions 1-3', () => {
  assert.equal(CHECKPOINT_EDITION, 4);
  assert.equal(newRun(day, now).checkpointEdition, 4);
  assert.equal(CHECKPOINT_KINDS.length, 15);
  const pairs = new Set();
  for (let seed = 0; seed < 210; seed++) {
    const r = {day: 0, startedAt: seed * 1000, checkpointEdition: 4};
    const first = checkpointPick(r, 4), second = checkpointPick(r, 9);
    assert.notEqual(first, second);
    pairs.add(`${first}:${second}`);
  }
  assert.equal(pairs.size, 210);
  const e3 = {day: 0, startedAt: 13000, checkpointEdition: 3};
  assert.equal(checkpointPick(e3, 4), CHECKPOINT_KINDS[13 % 10]);
});

test('all 15 games map to 7 frames and 8 cards, pay accurate Edition 4 cash, and deduplicate wallet unlocks', () => {
  assert.equal(CHECKPOINT_FRAMES.length, 7);
  assert.equal(CHECKPOINT_CARDS.length, 8);
  const cases = [
    ['lemon', 22, 0, null], ['lemon', 36, 0, 'frame-lemon'],
    ['street', 1, 0, null], ['street', 2, 0, 'card-street-sign'],
    ['bun', 26, 5200, null], ['bun', 27, 5400, 'frame-bun'],
    ['tram', 2, 8000, null], ['tram', 3, 8000, 'card-tram-switch'],
    ['fish', 8, 8000, null], ['fish', 10, 8000, 'card-curry-fishball'],
    ['scale', 1, 8000, null], ['scale', 2, 8000, 'frame-scale'],
    ['dimsum', 5, 8000, null], ['dimsum', 6, 8000, 'card-dimsum-cage'],
    ['chop', 5, 8000, null], ['chop', 6, 8000, 'card-siu-mei'],
    ['beat', 6, 8000, null], ['beat', 7, 8000, 'frame-beat'],
    ['dragon', 9, 8000, null], ['dragon', 11, 8000, 'card-fire-dragon'],
    ['lion', 3, 0, null], ['lion', 4, 0, 'card-lion-dance'],
    ['rainbow', 1, 8000, null], ['rainbow', 2, 8000, 'frame-rainbow'],
    ['ferry', 1, 0, null], ['ferry', 2, 0, 'card-star-ferry'],
    ['wok', 5, 0, null], ['wok', 7, 0, 'frame-wok'],
    ['fencing', 1, 8000, null], ['fencing', 2, 8000, 'frame-fencing']
  ];
  for (const [kind, score, cash, unlocked] of cases) {
    assert.equal(checkpointCashFor(kind, score, 4), cash, `${kind} score ${score} cash`);
    assert.equal(checkpointUnlockedItem(kind, score, 4), unlocked, `${kind} score ${score} unlock`);
  }
  // Repeat collectible win pays cash without duplicating owned ID
  const oldRun = {uid: 'u', day, index: 4, checkpointEdition: 4};
  const nextRun = {...oldRun, rainbowScore: 3};
  const firstReward = checkpointReward(oldRun, nextRun, {bonus: 0, owned: [], revision: 0}, 'u', 999);
  assert.equal(firstReward.wallet.bonus, 8000);
  assert.deepEqual(firstReward.wallet.owned, ['frame-rainbow']);
  assert.equal(firstReward.receipt.unlocked, 'frame-rainbow');
  const repeatReward = checkpointReward(oldRun, nextRun, {bonus: 8000, owned: ['frame-rainbow'], revision: 1}, 'u', 1000);
  assert.equal(repeatReward.wallet.bonus, 16000);
  assert.deepEqual(repeatReward.wallet.owned, ['frame-rainbow']);
  assert.equal(repeatReward.receipt.unlocked, '');
  assert.equal(checkpointCash({...oldRun, rainbowScore: 2, fencingScore: 2, bunScore: 30}), 16000);
});

test('lion (+6000 x2) and chop (+4000 x2) credit non-overlapping answer windows without inflating ranked payout', () => {
  let r = {...newRun(day, now, 'u'), index: 5, correct: 5, phase: 'playing', chopScore: 5, chopBonusFrom: 5, chopCash: 0};
  assert.deepEqual(answerBonusPrize(r), {kind: 'chop', amount: 4000});
  r = act(r, {type: 'answer', choice: questionFor(r).answer}, now + 500, {autoFinish: false});
  assert.equal(r.chopCash, 4000);
  let r2 = {...r, index: 10, correct: 10, phase: 'playing', lionScore: 3, lionBonusFrom: 10, lionCash: 0};
  assert.deepEqual(answerBonusPrize(r2), {kind: 'lion', amount: 6000});
  const patch = transitionPatch(r2, {type: 'answer', choice: questionFor(r2).answer}, now + 800, () => 777);
  assert.equal(patch.lionCash, 6000);
  assert.equal(patch.chopCash, undefined);
});

test('ferry shield credits saved half-prize above insurance into unranked dailyRewardTotal in normal mode only', () => {
  // Wrong on Q6 (index 5, correct 5, earned 8000, floor 8000) -> 0 extra
  const q6Wrong = {day, phase: 'finished', reason: 'wrong', correct: 5, payout: 8000, ferryShieldFrom: 5, answers: {5: {outcome: 'wrong'}}};
  assert.equal(ferryShieldPrize(q6Wrong), 0);
  // Wrong on Q9 (index 8, correct 8, earned 30000, floor 8000) -> 15000 - 8000 = 7000 extra
  const q9Wrong = {day, phase: 'finished', reason: 'wrong', correct: 8, payout: insurance(8), ferryShieldFrom: 5, answers: {0:{},1:{},2:{},3:{},4:{},5:{},6:{},7:{},8:{outcome:'wrong'}}};
  assert.equal(earned(8), 30000);
  assert.equal(q9Wrong.payout, 8000);
  assert.equal(ferryShieldPrize(q9Wrong), 7000);
  assert.equal(dailyRewards({attendanceDay: day, attendanceStreak: 1, dailyRewardTotal: 5000}, q9Wrong).dailyRewardTotal, 12000);
  // Wrong on Q14 in normal mode (correct 13, earned 250000, floor 60000) -> 125000 - 60000 = 65000; Q15 (correct 14, earned 500000) -> 250000 - 60000 = 190000
  const q15Wrong = {...q9Wrong, correct: 14, payout: 60000, ferryShieldFrom: 10, answers: Object.fromEntries(Array.from({length: 15}, (_, i) => [i, {}]))};
  assert.equal(ferryShieldPrize(q15Wrong), 190000);
  // Double mode disables shield
  assert.equal(ferryShieldPrize({...q15Wrong, doubleMode: true, payout: 0}), 0);
});

test('wok (+8s automatic) and fencing (+15s manual on Q13-Q15) respect mutual exclusion and Double divisor without 18s clamp', () => {
  const wokQ = {...newRun(day, now), phase: 'playing', index: 5, wokTimeFor: 5};
  assert.equal(questionLimit(wokQ), 38000);
  // Both fishTimeFor and wokTimeFor on same index still grant +8000ms once
  assert.equal(questionLimit({...wokQ, fishTimeFor: 5}), 38000);

  const q13 = {...newRun(day, now), phase: 'playing', index: 12, lemonTaps: 36, lemonTargetVersion: 4, fencingScore: 2};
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

test('all 7 checkpoint reward frames equip cleanly when owned and reject direct shop purchase', () => {
  const profile = {uid: 'u', total: 1000000};
  let wallet = emptyWallet('u', now);
  for (const frame of CHECKPOINT_FRAMES) {
    assert.throws(() => walletAction(profile, wallet, {type: 'buy', id: frame.id, requestId: '00000000-0000-0000-0000-000000000001'}, day), /already-owned/);
    assert.throws(() => walletAction(profile, wallet, {type: 'equip', slot: 'frame', id: frame.id, requestId: '00000000-0000-0000-0000-000000000002'}, day), /not-owned/);
    const withOwned = {...wallet, owned: [frame.id]};
    const equipped = walletAction(profile, withOwned, {type: 'equip', slot: 'frame', id: frame.id, requestId: '00000000-0000-0000-0000-000000000003'}, day);
    assert.equal(equipped.frame, frame.id);
  }
  // rainbow & wok join the restoration pool
  const restoreRun = {checkpointEdition: 4, startedAt: 1000, day: 1, index: 4, halfFor: 0, rainbowScore: 1};
  assert.equal(restoredLife(restoreRun, 'rainbow'), 'halfFor');
  assert.equal(restoredLife({...restoreRun, rainbowScore: 0, wokScore: 5}, 'wok'), 'halfFor');
});

test('Edition 4 bonus-start/bonus-finish round-trips all 15 kinds without storing event arrays', async () => {
  const {checkpointEvaluation} = await import('../src/checkpoint-games.js');
  const {checkpointBonus, checkpointPending, checkpointSeed} = await import('../src/checkpoint-bonus.js');
  const {checkpointV4Duration} = await import('../src/game.js');
  for (const kind of CHECKPOINT_KINDS) {
    let r = null;
    for (let n = 0; n < 400 && !r; n++) { const c = {...newRun(day, now + n * 1000), phase: 'reveal', index: 4, correct: 5, outcome: 'correct'}; if (checkpointBonus(c) === kind) r = c; }
    assert.ok(r, kind);
    const start = act(r, {type: 'bonus-start', kind}, now + 100000);
    assert.equal(checkpointPending(start), kind);
    const end = now + 100000 + checkpointV4Duration(kind);
    const score = ['lemon', 'street'].includes(kind) ? 1 : checkpointEvaluation(kind, checkpointSeed(start), [], checkpointV4Duration(kind), 4).score;
    if (kind === 'lemon') assert.throws(() => act(start, {type: 'bonus-finish', kind, score}, end - 1), /bonus-unavailable/);
    const done = act(start, {type: 'bonus-finish', kind, score, events: []}, end);
    assert.equal(done[kind + 'Score'], score);
    assert.equal(done[kind + 'Events'], undefined);
    assert.equal(checkpointPending(done), null);
    assert.throws(() => act(start, {type: 'bonus-finish', kind, score: 99, events: []}, end), /bonus-unavailable/);
  }
});
