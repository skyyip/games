import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {VARIATION_QUESTIONS} from '../src/variation-questions.js';
import {QUESTIONS} from '../src/questions.js';
import {act,newRun,questionFor,questionId,QUESTION_PLANS,BANK_VERSION} from '../src/game.js';
import {newSession,sessionQid} from '../src/session-engine.js';
import {DAILY_FEATURE_BANKS,DAILY_FEATURE_EDITION,dailyFeatureQuestion} from '../src/daily-feature-questions.js';
import {learningTopic,weaknessSummary,revengeQuestions,reservedDailyQuestions} from '../src/learning-model.js';
const day=20786,uid='learner';
test('new reasoning records are unique, source-backed, grade correctly, and put the clue puzzles after the $60,000 safety line',()=>{
 assert.equal(VARIATION_QUESTIONS.length,28);assert.equal(new Set(VARIATION_QUESTIONS.map(q=>q.id)).size,28);
 assert.deepEqual([1,2,3].map(t=>VARIATION_QUESTIONS.filter(q=>q.tier===t).length),[12,8,8]);
 const found=new Map(),horizon=Math.max(...QUESTION_PLANS[BANK_VERSION].map(p=>p.ids.length))*2;
 for(let d=day;d<day+horizon;d++)for(let index=0;index<15;index++){const id=questionId(d,index);if(!found.has(id))found.set(id,{d,index});}
 for(const q of VARIATION_QUESTIONS){
  assert.equal(new Set(q.options).size,4);assert(q.explanation&&q.hint&&q.source.url.startsWith('https://'));
  const slot=found.get(q.id);assert(slot,q.id);const now=slot.d*86400000,run={...newRun(slot.d,now,uid),index:slot.index,correct:slot.index};
  assert.equal(questionFor(run),q);assert.equal(act(run,{type:'answer',choice:q.answer},now).outcome,'correct');assert.equal(act(run,{type:'answer',choice:(q.answer+1)%4},now).outcome,'wrong');
  if(q.clueReasoning){assert(slot.index>=10);assert(q.question.includes('線索①')&&q.question.includes('線索②'));assert(existsSync(new URL('../assets/'+q.art+'.webp',import.meta.url)));}
  if(q.polarity==='incorrect')assert(q.question.includes('【唔啱】'));
 }
 for(const kind of ['retry','weekend','room']){
  const seen=new Set();for(let seed=0;seed<horizon;seed++){const r=newSession({id:'coverage',uid,kind,seed},day*86400000);for(let i=0;i<r.count;i++)seen.add(sessionQid(r,i));}
  assert(VARIATION_QUESTIONS.every(q=>seen.has(q.id)),kind);
 }
});
test('nine spot-the-glitch packs contain one canonical wrong detail and appear occasionally among exactly two daily photos',()=>{
 const glitch=DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].photos.filter(q=>q.category.startsWith('四圖找破綻'));assert.equal(glitch.length,9);assert.deepEqual(glitch.map(q=>q.answer),[3,2,1,1,2,3,0,3,2]);
 let appearances=0;
 for(let d=day;d<day+370;d++){
  const photos=Array.from({length:15},(_,i)=>dailyFeatureQuestion(d,i,DAILY_FEATURE_EDITION)).filter(q=>q?.choiceImages);
  assert.equal(photos.length,2);assert.equal(new Set(photos.map(q=>q.id)).size,2);if(photos.some(q=>glitch.includes(q)))appearances++;
 }
 assert(appearances>30&&appearances<50);
 for(const q of glitch){assert.equal(q.polarity,'incorrect');assert.equal(new Set(q.choiceImages).size,4);for(const img of q.choiceImages)assert(existsSync(new URL('../'+img,import.meta.url)));}
});
const answer=(q,correct)=>({qid:q.id,choice:correct?q.answer:(q.answer+1)%4,outcome:correct?'correct':'wrong'});
const finished=(id,answers,extra={})=>({id,uid,kind:'retry',phase:'finished',day,answers:Object.fromEntries(answers.map((a,i)=>[i,a])),...extra});
test('weaknesses use actual owner answers, deduplicate runs, and exclude unanswered, unfinished, practice and malformed observations',()=>{
 const writing=QUESTIONS.filter(q=>learningTopic(q)==='書法與象形文字').slice(0,3),traffic=QUESTIONS.filter(q=>learningTopic(q)==='交通與城市規矩').slice(0,3);assert.equal(writing.length,3);assert.equal(traffic.length,3);
 const run=finished('one',[...writing.map((q,i)=>answer(q,i===0)),...traffic.map(q=>answer(q,true))]);
 const malformed=finished('bad',[{qid:writing[0].id,choice:writing[0].answer,outcome:'wrong'},{qid:'missing',choice:0,outcome:'wrong'},{qid:writing[0].id,choice:-1,outcome:'timeout'},{qid:writing[0].id,choice:-1,outcome:'walk'}]);
 const summary=weaknessSummary([run,run,malformed,{...run,id:'unfinished',phase:'playing'},{...run,id:'foreign',uid:'other'},{...run,id:'practice',kind:'revenge'}],uid);
 assert.equal(summary.attempts,6);assert.equal(summary.weakest.topic,'書法與象形文字');assert.equal(summary.weakest.correct,1);assert.equal(summary.weakest.attempts,3);assert.equal(summary.comparable,2);
 assert.equal(weaknessSummary([finished('small',[answer(writing[0],false),answer(writing[1],false)])],uid).weakest,null);
});
test('revenge practice never reveals any current daily edition or a question from the current round',()=>{
 for(const offset of [0,1,17,133,250]){
  const d=day+offset,reserved=reservedDailyQuestions(d,uid),run=finished('round',QUESTIONS.slice(0,3).map(q=>answer(q,false)));
  const questions=revengeQuestions('香港文化與歷史',{day:d,uid,run});assert.equal(questions.length,3);assert.equal(new Set(questions.map(q=>q.id)).size,3);
  assert(questions.every(q=>!reserved.has(q.id)&&!Object.values(run.answers).some(a=>a.qid===q.id)));assert.deepEqual(questions,revengeQuestions('香港文化與歷史',{day:d,uid,run}));
 }
});

test('visual weaknesses can use safe photo practice, including reverse-image questions',()=>{
 const photos=revengeQuestions('視覺觀察',{day,uid,run:finished('photos',[])}),reserved=reservedDailyQuestions(day,uid);
 assert.equal(photos.length,3);assert(photos.every(q=>q.choiceImages?.length===4&&!reserved.has(q.id)));
});
