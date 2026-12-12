import {festivalForDay} from '../src/calendar-features.js';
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
  if(q.choiceImageCells){
   assert.equal(new Set(q.choiceImageCells).size,4);
   assert.equal(q.choiceImageCells[q.answer],3);
  }else assert.equal(new Set(q.choiceImages).size,4);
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
    if(q===festivalForDay(today)?.question)assert.equal(q.index,7);
    else if(q===SOLSTICE_QUESTION)assert(month===12&&date.getUTCDate()>=17&&date.getUTCDate()<=23);
    else assert(DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].seasons[Math.floor(month%12/3)].includes(q));
   }
   scheduled.add(q.id);
  }
  const seed=(today*48271+1013904223)%2147483647;
  assert.equal(activePhoto.length,2);
  assert.equal(new Set(activePhoto.map(q=>q.id)).size,activePhoto.length);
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
 assert.equal(questionFor({...run,index:2,dailyFeatureEdition:4}).id,'ph08');
 for(const [offset,index,id] of [[13,11,'ph10'],[14,6,'ph11'],[15,2,'ph12'],[16,2,'ph13'],[17,6,'ph14'],[18,11,'ph15'],[19,2,'ph16'],[20,6,'ph17'],[21,11,'ph18'],[22,6,'ph19'],[23,11,'ph20'],[24,2,'ph21'],[25,11,'ph22'],[26,6,'ph23'],[27,6,'ph24'],[28,11,'ph25'],[29,2,'ph26'],[30,11,'ph27'],[31,6,'ph28'],[32,11,'ph29'],[33,6,'ph30'],[34,2,'ph31'],[35,6,'ph32'],[36,11,'ph33'],[37,2,'ph34'],[38,6,'ph35'],[39,2,'ph36'],[40,11,'ph37'],[41,11,'ph38'],[42,6,'ph39'],[43,2,'ph40'],[44,11,'ph41'],[45,6,'ph42'],[46,6,'ph43'],[47,2,'ph44'],[48,11,'ph45'],[49,2,'ph46'],[50,6,'ph47'],[51,2,'ph48'],[52,11,'ph49'],[53,6,'ph50'],[54,11,'ph51'],[0,6,'ph52'],[1,11,'ph53'],[2,11,'ph54'],[3,11,'ph55']]){
  assert.equal(dailyFeatureQuestion(day+offset,index,8).id,id);
 }
 const {photos,colloquial,seasons,micro}=DAILY_FEATURE_BANKS[4];
 const previousIds=new Set([...photos,...colloquial,...seasons.flat(),SOLSTICE_QUESTION,...micro].map(q=>q.id));
 assert.equal(DAILY_FEATURE_QUESTIONS.filter(q=>!previousIds.has(q.id)).length,280);
 assert(DAILY_FEATURE_QUESTIONS.filter(q=>previousIds.has(q.id)).length===previousIds.size);
});
