import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DAILY_FEATURE_BANKS,DAILY_FEATURE_EDITION,dailyFeatureQuestion} from '../src/daily-feature-questions.js';
import {act,newRun,questionFor} from '../src/game.js';
test('the harder expansion adds twenty late-stage photos and twelve late-stage reasoning questions with unambiguous grading',()=>{
 const oldIds=new Set(DAILY_FEATURE_BANKS[12].photos.map(q=>q.id));
 const current=DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION],photos=current.photos.filter(q=>!oldIds.has(q.id));
 assert.equal(photos.length,20);assert.equal(current.reasoning.length,12);
 for(const q of [...photos,...current.reasoning]){
  assert.equal(q.tier,3);
  let scheduled;
  for(let day=20790;day<21790&&!scheduled;day++)for(const index of [11,13])if(dailyFeatureQuestion(day,index,DAILY_FEATURE_EDITION)?.id===q.id){scheduled={day,index};break;}
  assert(scheduled,q.id+' must be reachable');
  const now=scheduled.day*86400000,run={...newRun(scheduled.day,now,'hard-quiz'),dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION,index:scheduled.index,correct:scheduled.index};
  assert.equal(questionFor(run).id,q.id);
  const correct=act(run,{type:'answer',choice:q.answer},now),wrong=act(run,{type:'answer',choice:(q.answer+1)%4},now);
  assert.equal(correct.outcome,'correct');assert.equal(wrong.reason,'wrong');assert.equal(wrong.payout,60000);
 }
});
