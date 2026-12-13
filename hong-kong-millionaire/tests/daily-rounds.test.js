import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun,questionFor,doubleOffer} from '../src/game.js';
import {DAILY_FEATURE_EDITION} from '../src/daily-feature-questions.js';
import {secondRoundFields,bestDailyResults,dailyRunId} from '../src/daily-rounds.js';
import {checkpointCash,chopAnswerPrize} from '../src/checkpoint-bonus.js';
import {offeredEgg,eggPrize,eggQuestion} from '../src/daily-extras.js';
import {weaknessSummary} from '../src/learning-model.js';

test('both rounds have two visual questions and thirty distinct questions across seasons and festivals',()=>{
 for(let day=20788;day<21154;day++){
  const first={...newRun(day),dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION};
  const questions=Array.from({length:15},(_,index)=>questionFor({...first,index}));
  const second={...first,...secondRoundFields({...first,phase:'finished',seen:questions.map(q=>q.id)})};
  const next=Array.from({length:15},(_,index)=>questionFor({...second,index}));
  assert.equal(questions.filter(q=>q.choiceImages).length,2,'first '+day);
  assert.equal(next.filter(q=>q.choiceImages).length,2,'second '+day);
  assert.equal(new Set([...questions,...next].map(q=>q.id)).size,30,'repeated '+day);
 }
});
test('second round shares the egg allowance but has independent Double and flash rewards',()=>{
 const first={...newRun(20792),phase:'finished',seen:['q001'],eggChoice:0,doubleMode:true,chopScore:7,chopCash:8000,scaleScore:2};
 const second={...newRun(20792),...secondRoundFields(first)};
 assert.equal(dailyRunId(first),'20792');assert.equal(dailyRunId(second),'20792_2');
 assert.equal(second.eggAllowed,false);
 assert.equal(doubleOffer({...second,phase:'reveal',index:9,correct:10,outcome:'correct'}),true);
 assert.equal(checkpointCash({...second,chopScore:7,scaleScore:2}),16000);
 assert.equal(chopAnswerPrize({...second,phase:'playing',index:5,chopScore:7,chopBonusFrom:5}),4000);
 const egg=eggQuestion(second.day,6),reveal={...second,dailyRewardsEnabled:true,eggEdition:6,index:egg.index,phase:'reveal',outcome:'correct'};
 assert.equal(offeredEgg(reveal),null);assert.equal(eggPrize({...reveal,eggChoice:egg.answer}),0);
});
test('daily board deduplicates players using the server tie-break ordering',()=>{
 const rows=[{uid:'a',prize:8000,timeMs:20,lifelinesLeft:1,completedAt:1},{uid:'b',prize:8000,timeMs:10,lifelinesLeft:0,completedAt:3},{uid:'a',prize:8000,timeMs:10,lifelinesLeft:2,completedAt:5},{uid:'c',prize:8000,timeMs:10,lifelinesLeft:2,completedAt:4}];
 assert.deepEqual(bestDailyResults(rows).map(r=>r.uid),['c','a','b']);
});
test('learning history counts both rounds and still deduplicates repeated fetches',()=>{
 const first={...newRun(20792,0,'learner'),phase:'finished'},second={...first,...secondRoundFields(first)};
 assert.equal(weaknessSummary([first,second,first,second],'learner').games,2);
});
test('round two avoids answered questions from old question-order and feature editions',()=>{
 for(const questionOrderEdition of [1,2])for(let edition=1;edition<=DAILY_FEATURE_EDITION;edition++)for(let day=20792;day<21158;day+=31){
  const first={...newRun(day),questionOrderEdition,dailyFeatures:true,dailyFeatureEdition:edition};
  const seen=Array.from({length:15},(_,index)=>questionFor({...first,index}).id);
  const second={...newRun(day),dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION,...secondRoundFields({...first,phase:'finished',seen})};
  const next=Array.from({length:15},(_,index)=>questionFor({...second,index}).id);
  assert.equal(new Set([...seen,...next]).size,30,`${day}/${edition}/${questionOrderEdition}`);
 }
});
test('firestore rules accept active feature editions 19..current for round two',async()=>{
 const {readFileSync}=await import('node:fs');
 const rules=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8');
 assert.match(rules,new RegExp(`dailyRound==2 && r\\.dailyFeatures==true && r\\.dailyFeatureEdition>=19 && r\\.dailyFeatureEdition<=${DAILY_FEATURE_EDITION}`));
 assert.ok(rules.includes("o.get(start,null)==null&&start in r&&r[start]==request.time"));
});
