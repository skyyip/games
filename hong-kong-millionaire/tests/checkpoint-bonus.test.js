import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act, hkDay, newRun, questionFor, questionLimit, remaining, removedOptions, spent, QUESTION_MS} from '../src/game.js';
import {canUseBonus, offerBonus, lemonExtraMs, LEMON_TARGET_VERSION, STREET_MS, STREET_WIN} from '../src/checkpoint-bonus.js';

const now = Date.UTC(2026,10,29,6);
const answer = (run, at=now) => act(run,{type:'answer',choice:questionFor(run).answer},at);
const next = (run, at=now) => act(run,{type:'next'},at);

function reachCheckpoint(count) {
  let run = {...newRun(hkDay(now),now),checkpointEdition:1};
  for (let i = 1; i <= count; i++) {
    run = answer(run);
    if (i !== count) run = next(run);
  }
  return run;
}

function playBonus(run,kind,score) {
  const started = act(run,{type:'bonus-start',kind},now);
  assert.equal(offerBonus(started),null);
  assert.throws(() => act(started,{type:'bonus-start',kind},now),/bonus-unavailable/);
  return act(started,{type:'bonus-finish',kind,score},now+8000);
}

test('lemon bonus starts at question five and extends just one chosen question', () => {
  assert.deepEqual([39,40,59,60].map(taps=>lemonExtraMs(taps,LEMON_TARGET_VERSION)),[0,5000,5000,10000]);
  assert.deepEqual([19,20,29,30].map(taps=>lemonExtraMs(taps,2)),[0,5000,5000,10000]);
  assert.deepEqual([14,15,21,22].map(taps=>lemonExtraMs(taps)),[0,5000,5000,10000]);
  const checkpoint = reachCheckpoint(5);
  assert.equal(offerBonus(checkpoint),'lemon');
  assert.throws(() => act(checkpoint,{type:'bonus-finish',kind:'lemon',score:30},now),/bonus-unavailable/);
  assert.equal(canUseBonus(next(checkpoint),'time'),false); // Skipping works with legacy runs, too.
  const failed = playBonus(checkpoint,'lemon',39);
  assert.equal(canUseBonus(next(failed,now+8000),'time'),false);
  const won = playBonus(checkpoint,'lemon',60);
  assert.throws(() => act(won,{type:'bonus-finish',kind:'lemon',score:60},now+8000),/bonus-unavailable/);
  const sixth = next(won,now+8000);
  const used = act(sixth,{type:'bonus-use',kind:'time'},sixth.questionAt+1000);
  assert.equal(used.questionAt,sixth.questionAt);
  assert.equal(questionLimit(used),QUESTION_MS+10000);
  assert.equal(remaining(used,sixth.questionAt+QUESTION_MS+1000),9000);
  const after = answer(used,sixth.questionAt+QUESTION_MS+1000);
  assert.equal(spent(after),QUESTION_MS+1000);
  const seventh = next(after,after.answerAt);
  assert.equal(questionLimit(seventh),QUESTION_MS);
  assert.equal(canUseBonus(seventh,'time'),false);
});

test('street reward blocks 50:50 in either order and leaves the unused reward available next question', () => {
  assert.equal(STREET_MS,10000);
  const checkpoint = reachCheckpoint(10);
  assert.equal(offerBonus(checkpoint),'street');
  assert.equal(canUseBonus(next(playBonus(checkpoint,'street',23),now+8000),'remove'),false);
  const eleventh = next(playBonus(checkpoint,'street',STREET_WIN),now+8000);
  const removeAction = {type:'bonus-use',kind:'remove'}, halfAction = {type:'life',kind:'half'};
  const halfFirst = act(eleventh,halfAction,eleventh.questionAt);
  assert.equal(removedOptions(halfFirst).length,2);
  assert.throws(() => act(halfFirst,removeAction,eleventh.questionAt),/bonus-unavailable/);
  assert.equal(canUseBonus(next(answer(halfFirst,eleventh.questionAt),eleventh.questionAt),'remove'),true);

  const removeFirst = act(eleventh,removeAction,eleventh.questionAt);
  const [removed] = removedOptions(removeFirst);
  assert.equal(removedOptions(removeFirst).length,1);
  assert.notEqual(removed,questionFor(removeFirst).answer);
  assert.throws(() => act(removeFirst,{type:'answer',choice:removed},eleventh.questionAt),/invalid-choice/);
  assert.throws(() => act(removeFirst,halfAction,eleventh.questionAt),/life-used/);
  const twelfth = next(answer(removeFirst,eleventh.questionAt),eleventh.questionAt);
  assert.deepEqual(removedOptions(twelfth),[]);
  assert.equal(canUseBonus(twelfth,'remove'),false);
  assert.equal(removedOptions(act(twelfth,halfAction,twelfth.questionAt)).length,2);
});

test('skipping or failing a bonus preserves the insurance reached', () => {
  for (const count of [5,10]) {
    const checkpoint = reachCheckpoint(count);
    const failed = playBonus(checkpoint,offerBonus(checkpoint),0);
    for (const result of [checkpoint,failed]) {
      const playing = next(result,now+8000);
      const wrong = act(playing,{type:'answer',choice:(questionFor(playing).answer+1)%4},playing.questionAt);
      assert.equal(wrong.payout,count===5?8000:60000);
    }
  }
});
