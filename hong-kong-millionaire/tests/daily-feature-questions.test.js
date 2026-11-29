import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {act,newRun,questionFor,questionById,questionId} from '../src/game.js';
import {QUESTIONS} from '../src/questions.js';
import {DAILY_FEATURE_QUESTIONS,DAILY_FEATURE_BANKS,DAILY_FEATURE_EDITION,SOLSTICE_QUESTION,dailyFeatureQuestion} from '../src/daily-feature-questions.js';

const day=20786,ms=86400000;
test('all featured questions have unique IDs, four choices and usable assets, and rotate through the daily schedule',()=>{
 const seen=new Set(QUESTIONS.map(q=>q.id));
 for(const q of DAILY_FEATURE_QUESTIONS){
  assert(!seen.has(q.id));seen.add(q.id);
  assert.equal(new Set(q.options).size,4);
  assert(q.answer>=0&&q.answer<4);
  assert(q.hint&&q.explanation&&q.source.url.startsWith('https://'));
  assert.equal(questionById(q.id),q);
 }
 for(const q of DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].photos){
  assert.equal(new Set(q.choiceImages).size,4);
  q.choiceImages.forEach(path=>assert(existsSync(new URL('../'+path,import.meta.url))));
 }
 const scheduled=new Set();
 for(let today=day;today<day+370;today++){
  const activePhoto=[];
  for(let i=0;i<15;i++){
   const q=dailyFeatureQuestion(today,i,DAILY_FEATURE_EDITION);
   if(!q)continue;
   assert.equal(q.tier,Math.floor(i/5)+1);
   if(q.choiceImages)activePhoto.push(q);
   if(i===7){
    const date=new Date(today*ms),month=date.getUTCMonth()+1;
    if(q===SOLSTICE_QUESTION)assert(month===12&&date.getUTCDate()>=20&&date.getUTCDate()<=23);
    else assert(DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].seasons[Math.floor(month%12/3)].includes(q));
   }
   scheduled.add(q.id);
  }
  assert.equal(activePhoto.length,Number(today%3===2));
 }
 assert.equal(scheduled.size,DAILY_FEATURE_QUESTIONS.length);
});

test('legacy daily IDs remain stable and a featured answer keeps its canonical index through settlement',()=>{
 const now=day*ms,legacy=newRun(day,now,'test');
 let run={...legacy,dailyFeatures:true};
 let target;
 for(let i=0;i<15;i++){
  assert.equal(questionFor({...legacy,index:i}).id,questionId(day,i,legacy.bankVersion));
  const q=questionFor(run);
  run=act(run,{type:'answer',choice:q.answer},now);
  assert.equal(run.answers[i].qid,q.id);
  if(q.choiceImages)target=q;
  if(i<14)run=act(run,{type:'next'},now);
 }
 assert(target);
 assert.equal(run.payout,1000000);
 assert.equal(run.correct,15);
});

test('each featured edition resolves its own photo question and the expansion retains the previous bank',()=>{
 const run={...newRun(day,day*ms,'test'),dailyFeatures:true};
 assert.equal(questionFor({...run,index:6}).id,'ph02');
 assert.equal(questionFor({...run,index:11}).id,questionId(day,11));
 assert.equal(questionFor({...run,index:11,dailyFeatureEdition:2}).id,'ph04');
 assert.equal(questionFor({...run,index:2,dailyFeatureEdition:3}).id,'ph06');
 assert.equal(questionFor({...run,index:2,dailyFeatureEdition:DAILY_FEATURE_EDITION}).id,'ph08');
 const nextPhotoDay=day+3;
 assert.equal(dailyFeatureQuestion(nextPhotoDay,6,DAILY_FEATURE_EDITION).id,'ph09');
 const {photos,colloquial,seasons,micro}=DAILY_FEATURE_BANKS[3];
 const previousIds=new Set([...photos,...colloquial,...seasons.flat(),SOLSTICE_QUESTION,...micro].map(q=>q.id));
 assert.equal(DAILY_FEATURE_QUESTIONS.filter(q=>!previousIds.has(q.id)).length,24);
 assert(DAILY_FEATURE_QUESTIONS.filter(q=>previousIds.has(q.id)).length===previousIds.size);
});
