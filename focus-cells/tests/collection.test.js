import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COIN_CLEAR_REWARD,
  COIN_ZERO_MISTAKE_BONUS,
  CARTOON_UNLOCK_COST,
  COIN_QUEST_REWARD,
  COIN_FIRST_CLEAR_BONUS,
  COIN_PB_BONUS,
  FREE_SHAPES,
  LOCKABLE_SHAPES,
  isShapeUnlocked,
  streakBonusFor,
  dailyQuestsFor,
  settleRunRewards,
  unlockShapeInState
} from '../src/collection.js';

function blankState() {
  return {
    coins: 0,
    unlockedShapes: [],
    clearedModes: [],
    streak: { count: 0, lastDay: null },
    dailyQuestState: { day: null, counts: {}, claimed: [] },
    rewardedRunIds: []
  };
}

test('geometric shapes are free by default while all 37 cartoon shapes across 4 series require 100 coins to unlock', () => {
  assert.equal(CARTOON_UNLOCK_COST, 100);
  assert.equal(FREE_SHAPES.length, 6);
  assert.equal(LOCKABLE_SHAPES.length, 37);
  for (const id of FREE_SHAPES) assert.equal(isShapeUnlocked(id, []), true);
  for (const id of LOCKABLE_SHAPES) assert.equal(isShapeUnlocked(id, []), false);

  const state = blankState();
  state.coins = 95;
  assert.deepEqual(unlockShapeInState(state, 'chiikawa'), { ok: false, reason: 'insufficient_coins', needed: 5 });
  assert.deepEqual(unlockShapeInState(state, 'hellokitty'), { ok: false, reason: 'insufficient_coins', needed: 5 });
  assert.deepEqual(unlockShapeInState(state, 'pikachu'), { ok: false, reason: 'insufficient_coins', needed: 5 });
  assert.deepEqual(unlockShapeInState(state, 'totoro'), { ok: false, reason: 'insufficient_coins', needed: 5 });

  state.coins = CARTOON_UNLOCK_COST + 15;
  const unlocked = unlockShapeInState(state, 'chiikawa');
  assert.equal(unlocked.ok, true);
  assert.equal(state.coins, 15);
  assert.equal(isShapeUnlocked('chiikawa', state.unlockedShapes), true);
  assert.equal(unlockShapeInState(state, 'chiikawa').reason, 'already_unlocked');
  assert.equal(unlockShapeInState(state, 'circle').reason, 'not_lockable');
});

test('settleRunRewards grants clear (+10), zero-mistake (+5), first-clear (+15), streak (+5..+20), PB (+5), and daily quests (+15 each)', () => {
  const state = blankState();
  const day1 = '2026-12-13';
  const r1 = settleRunRewards(state, { id: 'run-1', mode: 'order', mistakes: 0 }, { day: day1, pb: true, hadPreviousBest: false });
  // +10 clear + 5 zero-mistake + 15 first-clear + 5 day-1 streak + 15 zero_mistake quest = 50
  assert.equal(r1.total, COIN_CLEAR_REWARD + COIN_ZERO_MISTAKE_BONUS + COIN_FIRST_CLEAR_BONUS + 5 + COIN_QUEST_REWARD);
  assert.equal(state.coins, 50);
  assert.equal(state.streak.count, 1);
  assert.equal(state.streak.lastDay, day1);
  assert.deepEqual(state.clearedModes, ['order']);

  // Duplicate run ID cannot claim coins twice.
  const dup = settleRunRewards(state, { id: 'run-1', mode: 'order', mistakes: 0 }, { day: day1, pb: true, hadPreviousBest: true });
  assert.equal(dup.total, 0);
  assert.equal(state.coins, 50);

  // Second run same mode & same day with 1 mistake + breaking previous PB: +10 clear + 5 PB = 15.
  const r2 = settleRunRewards(state, { id: 'run-2', mode: 'order', mistakes: 1 }, { day: day1, pb: true, hadPreviousBest: true });
  assert.equal(r2.total, COIN_CLEAR_REWARD + COIN_PB_BONUS);
  assert.equal(state.coins, 65);

  // Third run same day finishes play_3 daily quest (+15) on top of clear (+10) = 25.
  const r3 = settleRunRewards(state, { id: 'run-3', mode: 'order', mistakes: 2 }, { day: day1, pb: false, hadPreviousBest: true });
  assert.equal(r3.total, COIN_CLEAR_REWARD + COIN_QUEST_REWARD);
  assert.equal(state.coins, 90);

  // Next consecutive day increments streak to 2 (+8 bonus) and resets daily quests.
  const day2 = '2026-12-14';
  const r4 = settleRunRewards(state, { id: 'run-4', mode: 'order', mistakes: 2 }, { day: day2, pb: false, hadPreviousBest: true });
  assert.equal(r4.total, COIN_CLEAR_REWARD + streakBonusFor(2));
  assert.equal(state.streak.count, 2);
  assert.equal(state.dailyQuestState.day, day2);

  // Skipping a day resets streak back to 1 (+5 bonus).
  const day4 = '2026-12-16';
  const r5 = settleRunRewards(state, { id: 'run-5', mode: 'order', mistakes: 2 }, { day: day4, pb: false, hadPreviousBest: true });
  assert.equal(r5.total, COIN_CLEAR_REWARD + streakBonusFor(1));
  assert.equal(state.streak.count, 1);

  assert.equal(streakBonusFor(1), 5);
  assert.equal(streakBonusFor(2), 8);
  assert.equal(streakBonusFor(6), 20);
  assert.equal(streakBonusFor(30), 20);
  assert.equal(dailyQuestsFor(day1).length, 3);
});
