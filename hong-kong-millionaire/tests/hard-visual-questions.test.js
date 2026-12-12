import test from 'node:test';
import assert from 'node:assert/strict';
import {HARD_VISUAL_QUESTIONS} from '../src/hard-visual-questions.js';
import {DAILY_FEATURE_BANKS,DAILY_FEATURE_EDITION,dailyFeatureQuestion} from '../src/daily-feature-questions.js';
import {questionById,newRun,act,hkDay,questionFor} from '../src/game.js';

test('all 43 three-true image sets are replaced and retired tram floors stay out of new rounds',()=>{
 const previous=DAILY_FEATURE_BANKS[20].photos;
 const current=DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].photos;
 const retired=previous.filter(q=>q.category.startsWith('三真一錯'));
 assert.equal(retired.length,44);
 assert.equal(HARD_VISUAL_QUESTIONS.length,43);
 assert.equal(new Set(HARD_VISUAL_QUESTIONS.map(q=>q.replaces)).size,43);
 for(const old of retired){
  assert(!current.some(q=>q.id===old.id),old.id);
  assert.equal(questionById(old.id),old,'old answers remain reviewable');
  if(old.id!=='ph121')assert(HARD_VISUAL_QUESTIONS.some(q=>q.replaces===old.id),old.id);
 }
 for(const q of HARD_VISUAL_QUESTIONS){
  assert(current.includes(q));
  assert.deepEqual([...q.choiceImageCells].sort(),[0,1,2,3]);
  assert.equal(q.choiceImageCells[q.answer],3,'only the faulty panel grades as correct');
  assert(!q.question.includes('三層電車'));
 }
});

test('every replacement is playable and grades correctly through the daily entry point',()=>{
 const found=new Set(),start=hkDay(Date.UTC(2026,11,12,4));
 for(let day=start;day<start+1200&&found.size<HARD_VISUAL_QUESTIONS.length;day++){
  for(let index=0;index<15;index++){
   const q=dailyFeatureQuestion(day,index,DAILY_FEATURE_EDITION);
   if(!q||!HARD_VISUAL_QUESTIONS.includes(q)||found.has(q.id))continue;
   const now=day*86400000+14400000;
   const run={...newRun(day,now,'visual-review'),index,correct:index,dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION};
   assert.equal(questionFor(run),q);
   assert.equal(act(run,{type:'answer',choice:q.answer},now+100).outcome,'correct');
   assert.equal(act(run,{type:'answer',choice:(q.answer+1)%4},now+100).outcome,'wrong');
   found.add(q.id);
  }
 }
 assert.equal(found.size,43);
});
