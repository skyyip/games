import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newRun,hkDay,act,questionLimit} from '../src/game.js';
import {checkpointSeed,checkpointBonus,checkpointCash,checkpointFrame} from '../src/checkpoint-bonus.js';
const now=Date.UTC(2026,11,3,3),day=hkDay(now);
const offered=(kind,index=4)=>{for(let offset=0;offset<100;offset++){const r={...newRun(day,now+offset*1000),checkpointEdition:3,phase:'reveal',index,correct:index+1,outcome:'correct'};if(checkpointBonus(r)===kind)return r;}throw Error('missing-offer');};
test('new daily rotation is stable, distinct, and excludes extra modes',()=>{
 for(let n=0;n<100;n++){const r={...newRun(day,now+n*1000),checkpointEdition:2};assert.equal(r.checkpointEdition,2);assert.equal(checkpointSeed(r),checkpointSeed(structuredClone(r)));const a=checkpointBonus({...r,phase:'reveal',index:4,outcome:'correct'}),b=checkpointBonus({...r,phase:'reveal',index:9,outcome:'correct'});assert.notEqual(a,b);assert.equal(checkpointBonus({...r,kind:'retry',phase:'reveal',index:4,outcome:'correct'}),null);}
 const old={...newRun(day,now),checkpointEdition:1,phase:'reveal',outcome:'correct'};assert.equal(checkpointBonus({...old,index:4}),'lemon');assert.equal(checkpointBonus({...old,index:9}),'street');
});
test('cash and frame are independent from main prize and failures including Double',()=>{
 const r={...offered('bun'),bunScore:39,tramScore:3};assert.equal(checkpointCash(r),15800);assert.equal(checkpointFrame(r),true);assert.equal(checkpointFrame({...r,bunScore:26}),false);
 const playing=act({...r,index:10,phase:'playing',questionAt:now,answerAt:null,doubleMode:true},{type:'timeout'},now+16000);assert.equal(playing.payout,0);assert.equal(checkpointCash(playing),15800);
});
test('fish seconds apply only to immediately next question and stack before Double divisor',()=>{
 const base={...newRun(day,now),checkpointEdition:3,phase:'playing',index:10,doubleMode:true,fishTimeFor:10,lemonTaps:60,lemonTargetVersion:3,bonusTimeFor:10};assert.equal(questionLimit(base),24000);assert.equal(questionLimit({...base,index:11}),15000);
});
test('new game finishes reject invented scores and terminal replay',()=>{
 const r=offered('fish'),start=act(r,{type:'bonus-start',kind:'fish'},now+100000);
 assert.throws(()=>act(start,{type:'bonus-finish',kind:'fish',score:12,events:[]},now+110000),/bonus-unavailable/);
 const end=act(start,{type:'bonus-finish',kind:'fish',score:0,events:[]},now+110000);assert.equal(end.fishScore,0);assert.throws(()=>act(end,{type:'bonus-finish',kind:'fish',score:0,events:[]},now+110000),/bonus-unavailable/);
});

test('canonical checkpoint receipts preserve every reachable bun tier across seeds',async()=>{
 const {canonicalBunEvents,checkpointReceiptEvents}=await import('../src/checkpoint-receipt.js');
 const {checkpointEvaluation}=await import('../src/checkpoint-games.js');
 for(let seed=0;seed<30;seed++)for(const score of [0,1,4,13,14,17,26,27,30,39]){
  const events=canonicalBunEvents(seed,score);
  assert.equal(checkpointEvaluation('bun',seed,events,10000).score,score);
  assert.deepEqual(checkpointReceiptEvents('bun',seed,events),events);
 }
});
test('successful scale restores one used life and leaves recorded answers unchanged',async()=>{
 const {checkpointEvaluation}=await import('../src/checkpoint-games.js');
 const old={...offered('scale'),halfFor:0,phoneFor:1,answers:{0:{qid:'original',outcome:'correct'}}};
 const start=act(old,{type:'bonus-start',kind:'scale'},now+100000),seed=checkpointSeed(start);
 let t=0;while(!checkpointEvaluation('scale',seed,[{t,type:'stop'}],t).score)t++;
 const done=act(start,{type:'bonus-finish',kind:'scale',score:1,events:[{t,type:'stop'}]},now+100000+t);
 assert.ok(['halfFor','phoneFor'].includes(done.checkpointRestoredLife));assert.equal(done[done.checkpointRestoredLife],-1);assert.deepEqual(done.answers,old.answers);assert.equal(checkpointCash(done),8000);
 for(const extra of [{halfFor:-1,phoneFor:-1},{checkpointRestoredLife:'halfFor',halfFor:2,phoneFor:3}]){
  const r={...start,...extra};const result=act(r,{type:'bonus-finish',kind:'scale',score:1,events:[{t,type:'stop'}]},now+100000+t);
  assert.equal(result.halfFor,r.halfFor);assert.equal(result.phoneFor,r.phoneFor);assert.equal(checkpointCash(result),8000);
 }
});
