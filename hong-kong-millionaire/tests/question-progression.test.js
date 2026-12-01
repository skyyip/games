import test from 'node:test';
import assert from 'node:assert/strict';
import {QUESTION_PROGRESSION,newRun,questionFor} from '../src/game.js';
import {newSession,sessionQuestion,TOPICS} from '../src/session-engine.js';
import {isEverydayQuestion} from '../src/question-progression.js';

test('new daily rounds introduce everyday subjects before specialist subjects at each difficulty',()=>{
 for(let day=20790;day<20850;day++){
  const run=newRun(day,day*86400000,'player');
  const questions=Array.from({length:15},(_,index)=>questionFor({...run,index}));
  assert.equal(new Set(questions.map(q=>q.id)).size,15);
  for(let tier=0;tier<3;tier++){
   const stage=questions.slice(tier*5,tier*5+5);
   assert(stage.every(q=>q.tier===tier+1));
   assert(stage.slice(0,3).every(isEverydayQuestion));
   assert(stage.slice(3).every(q=>!isEverydayQuestion(q)));
  }
 }
 assert.equal(QUESTION_PROGRESSION.positions.length,15);
});

test('extra challenges progress in difficulty and retry tickets supply different daily questions',()=>{
 const day=20790,now=day*86400000;
 const daily=new Set(Array.from({length:15},(_,index)=>questionFor({...newRun(day,now),index}).id));
 for(const kind of ['retry','weekend','room'])for(const topic of kind==='room'?TOPICS.map(t=>t.id):['all']){
  const run=newSession({id:'test',uid:'player',kind,topic,seed:12345},now);
  const questions=Array.from({length:run.count},(_,index)=>sessionQuestion({...run,index}));
  assert.equal(new Set(questions.map(q=>q.id)).size,run.count);
  assert(questions.every((q,i)=>i===0||q.tier>=questions[i-1].tier));
  if(kind==='retry')assert(questions.every(q=>!daily.has(q.id)));
 }
});
