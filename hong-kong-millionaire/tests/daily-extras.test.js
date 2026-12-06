import {festivalForDay} from '../src/calendar-features.js';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {act, insurance, newRun, questionFor} from '../src/game.js';
import {ATTENDANCE_PRIZE, EGG_EDITION, EGG_PRIZE, EGG_START_DAY, HARD_EGG_QUESTIONS, HK_2026_EGG_QUESTIONS, dailyRewards, eggPrize, eggQuestion, exitQuote, offeredEgg} from '../src/daily-extras.js';
import {walletBalance} from '../src/economy.js';

test('full attendance pays every five consecutive settled Hong Kong days and gaps restart the count',()=>{
  let profile={};
  for(let i=0;i<6;i++){
    profile=dailyRewards(profile,{day:EGG_START_DAY+i});
    assert.equal(profile.attendanceStreak,i%5+1);
    assert.equal(profile.attendanceReward,i===4?ATTENDANCE_PRIZE:0);
  }
  profile=dailyRewards(profile,{day:EGG_START_DAY+7});
  assert.equal(profile.attendanceStreak,1);
  assert.equal(profile.dailyRewardTotal,ATTENDANCE_PRIZE);
  assert.equal(walletBalance({total:3000,...profile},{bonus:0,spent:1000}),2000+ATTENDANCE_PRIZE);
});

test('an optional egg is offered once on its scheduled question and pays independently of insurance',()=>{
  assert.equal(eggQuestion(EGG_START_DAY-4),null);
  assert.equal(eggQuestion(EGG_START_DAY+1),null);
  assert.deepEqual([0,2,4,6].map(offset=>eggQuestion(EGG_START_DAY+offset).index),[2,6,11,2]);
  const expanded=Array.from({length:9},(_,i)=>eggQuestion(EGG_START_DAY+2*i,2));
  assert.equal(new Set(expanded.map(q=>q.question)).size,9);
  assert.equal(eggQuestion(EGG_START_DAY+18,2),expanded[0]);
  assert.equal(eggQuestion(EGG_START_DAY+7,2),null);
  assert.equal(eggPrize({day:EGG_START_DAY+6,dailyRewardsEnabled:true,eggEdition:2,eggChoice:expanded[3].answer}),EGG_PRIZE);
  const day=EGG_START_DAY,now=day*86400000;
  let run={...newRun(day,now,'test'),dailyRewardsEnabled:true};
  const egg=eggQuestion(day);
  for(let i=0;i<=egg.index;i++){
    assert.equal(offeredEgg(run),null);
    run=act(run,{type:'answer',choice:questionFor(run).answer},now);
    if(i<egg.index)run=act(run,{type:'next'},now);
  }
  assert.equal(offeredEgg(run),egg);
  assert.equal(offeredEgg({...run,dailyRewardsEnabled:undefined}),null);
  const wrong=act(run,{type:'egg-answer',choice:(egg.answer+1)%4},now);
  assert.equal(wrong.phase,'reveal');
  assert.equal(eggPrize(wrong),0);
  assert.equal(act(wrong,{type:'next'},now).index,egg.index+1);
  const right=act(run,{type:'egg-answer',choice:egg.answer},now);
  assert.equal(eggPrize(right),EGG_PRIZE);
  assert.equal(right.correct,run.correct);
  assert.throws(()=>act(right,{type:'egg-answer',choice:egg.answer},now),/invalid-choice/);
  const later=act(right,{type:'next'},now);
  const failed=act(later,{type:'answer',choice:(questionFor(later).answer+1)%4},now);
  assert.equal(failed.payout,insurance(run.correct));
  assert.equal(dailyRewards({},failed).dailyRewardTotal,EGG_PRIZE);
});

test('exit copy covers lockouts and voluntary exits without adding a financial consolation prize',()=>{
  assert.notEqual(exitQuote({reason:'wrong',correct:0}),exitQuote({reason:'wrong',correct:13}));
  assert.match(exitQuote({reason:'walk',payout:60000}),/識時務者為俊傑/);
  assert.ok(exitQuote({reason:'timeout'}));
  assert.equal(exitQuote({reason:'complete'}),'');
});

test('current edition schedules exactly one rotating egg every day, with four choices and independent prize',()=>{
 assert.equal(HK_2026_EGG_QUESTIONS.length,51);
 assert.equal(new Set(HK_2026_EGG_QUESTIONS.map(q=>q.question)).size,51);
 for(let offset=0;offset<84;offset++){
  const day=EGG_START_DAY+offset,q=eggQuestion(day,EGG_EDITION);
  assert.equal(q,festivalForDay(day)?.egg??HK_2026_EGG_QUESTIONS[offset%51]);
  assert.equal(new Set(q.options).size,4);
  assert.equal(eggPrize({day,dailyRewardsEnabled:true,eggEdition:EGG_EDITION,eggChoice:q.answer}),EGG_PRIZE);
  assert.equal(eggPrize({day,dailyRewardsEnabled:true,eggEdition:EGG_EDITION,eggChoice:(q.answer+1)%4}),0);
  const run={day,index:q.index,phase:'reveal',outcome:'correct',dailyRewardsEnabled:true,eggEdition:EGG_EDITION};
  assert.equal(offeredEgg(run),q);
  assert.equal(offeredEgg({...run,eggChoice:q.answer}),null);
  assert.equal(offeredEgg({...run,index:q.index+1}),null);
 }
 assert.equal(eggQuestion(EGG_START_DAY-1,EGG_EDITION),null);
});
