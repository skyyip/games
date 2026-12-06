import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,newRun,hkDay,dayEnd,finish} from '../src/game.js';
import * as bonus from '../src/checkpoint-bonus.js';
import {checkpointDuration,checkpointEvaluation} from '../src/checkpoint-games.js';
import {normalizeRun} from '../src/cloud-transition.js';
const now=Date.UTC(2026,11,3,3),day=hkDay(now);
function offered(kind,index=4){for(let n=0;n<100;n++){const r={...newRun(day,now+n*1000),checkpointEdition:3,phase:'reveal',index,correct:index+1,outcome:'correct'};if(bonus.checkpointBonus(r)===kind)return r;}throw Error('offer');}
test('started new checkpoint blocks every progression path until resolved',()=>{
 for(const kind of bonus.NEW_CHECKPOINT_KINDS){const r=act(offered(kind),{type:'bonus-start',kind},now);assert.equal(bonus.checkpointPending(r),kind);for(const type of ['next','walk','finish','timeout'])assert.throws(()=>act(r,{type},now+12000),/checkpoint-pending/);assert.throws(()=>finish(r,now+12000),/checkpoint-pending/);const done=act(r,{type:'bonus-finish',kind,score:checkpointEvaluation(kind,bonus.checkpointSeed(r),[],10000).score,events:[]},now+12000);assert.equal(bonus.checkpointPending(done),null);assert.equal(act(done,{type:'next'},now+12000).index,5);}
 assert.equal(bonus.checkpointPending(offered('bun')),null);
});
test('timely new checkpoint results reconcile after midnight without expiring or losing kind',()=>{
 for(const kind of bonus.NEW_CHECKPOINT_KINDS){const r={...offered(kind),[kind+'StartedAt']:dayEnd(day)-11000},events=kind==='scale'?[{t:100,type:'stop'}]:[],score=checkpointEvaluation(kind,bonus.checkpointSeed(r),events,10000).score;const done=act(r,{type:'bonus-finish',kind,score,events},dayEnd(day)+1000);assert.equal(done.phase,'reveal');assert.equal(done[kind+'Score'],score);assert.equal(bonus.checkpointPending(done),null);assert.equal(act(done,{type:'finish'},dayEnd(day)+1000).reason,'timeout');}
 const r={...offered('bun'),bunStartedAt:dayEnd(day)-9999};assert.throws(()=>act(r,{type:'bonus-finish',kind:'bun',score:0,events:[]},dayEnd(day)+1000),/bonus-unavailable/);
 const expired=offered('bun');assert.throws(()=>act(expired,{type:'bonus-finish',kind:'bun',score:0,events:[]},dayEnd(day)+1000),/bonus-unavailable/);
});
test('new starts reserve a full attempt before midnight and allow the exact boundary',()=>{
 for(const kind of bonus.NEW_CHECKPOINT_KINDS){const r=offered(kind),duration=checkpointDuration(kind);assert.equal(act(r,{type:'bonus-start',kind},dayEnd(day)-duration)[kind+'StartedAt'],dayEnd(day)-duration);assert.throws(()=>act(r,{type:'bonus-start',kind},dayEnd(day)-duration+1),/bonus-unavailable/);}
});
test('scale midnight eligibility follows its stop event, including failure, rather than six seconds',()=>{
 const r={...offered('scale'),scaleStartedAt:dayEnd(day)-1000};
 for(const t of [0,999,1000]){const events=[{t,type:'stop'}],score=checkpointEvaluation('scale',bonus.checkpointSeed(r),events,t).score;assert.equal(act(r,{type:'bonus-finish',kind:'scale',events,score},dayEnd(day)+1000).scaleScore,score);}
 const events=[{t:1001,type:'stop'}],score=checkpointEvaluation('scale',bonus.checkpointSeed(r),events,1001).score;assert.throws(()=>act(r,{type:'bonus-finish',kind:'scale',events,score},dayEnd(day)+1000),/bonus-unavailable/);
});
test('each offered restoration game independently reaches all three used lifelines',()=>{
 for(const kind of ['tram','scale'])for(const index of [4,9]){const seen=new Set();for(let n=0;n<900;n++){const r={...newRun(day,now+n*1000),checkpointEdition:3,phase:'reveal',index,outcome:'correct',halfFor:0,phoneFor:1,audienceFor:2,[kind+'Score']:kind==='tram'?3:1};if(bonus.checkpointBonus(r)===kind)seen.add(bonus.restoredLife(r,kind));}assert.deepEqual([...seen].sort(),['audienceFor','halfFor','phoneFor']);}
});
test('server checkpoint clock stamp normalizes to milliseconds',()=>assert.equal(normalizeRun({checkpointClockAt:{toMillis:()=>1234}}).checkpointClockAt,1234));
function fakeCloud(run,serverNow){
 const records=new Map(),rRef=`hkm_players/u/runs/${day}`,wRef='hkm_wallets/u';records.set(rRef,run);records.set(wRef,{owned:[],bonus:0,revision:0,supportGift:50000});
 const snap=ref=>({exists:()=>records.has(ref),data:()=>records.get(ref)}),writes=[];
 const c={db:{},doc:(_, ...path)=>path.join('/'),serverTimestamp:()=>serverNow,getDocFromServer:async ref=>snap(ref),updateDoc:async(ref,patch)=>{writes.push(patch);records.set(ref,{...records.get(ref),...patch});},runTransaction:async(_,fn)=>fn({get:async ref=>snap(ref),update:(ref,patch)=>records.set(ref,{...records.get(ref),...patch}),set:(ref,v)=>records.set(ref,v)})};return {c,records,rRef,wRef,writes};
}
test('receipt retry uses original index after another device advances',async()=>{
 const {finishCheckpoint}=await import('../src/checkpoint-cloud.js'),r={...offered('fish'),phase:'playing',index:5},f=fakeCloud(r,now);f.records.set(`hkm_wallets/u/checkpointReceipts/${day}_4`,{kind:'fish'});
 await finishCheckpoint(f.c,'u',day,{type:'bonus-finish',kind:'fish',score:12,events:[]},{index:4,phase:'reveal',questionAt:r.questionAt});assert.equal(f.records.size,3);assert.equal(f.writes.length,0);
 await assert.rejects(finishCheckpoint(f.c,'u',day,{type:'bonus-finish',kind:'bun',score:0,events:[]},{index:4}),/receipt-mismatch/);
});
test('finish calibration tolerates device wall clocks ten seconds ahead and behind',async()=>{
 const {finishCheckpoint}=await import('../src/checkpoint-cloud.js'),realNow=Date.now;
 try{for(const skew of [-10000,10000]){const r={...offered('fish'),fishStartedAt:now},f=fakeCloud(r,now+10001);Date.now=()=>now+10001+skew;await finishCheckpoint(f.c,'u',day,{type:'bonus-finish',kind:'fish',score:0,events:[]},{index:r.index,phase:r.phase,questionAt:r.questionAt});assert.equal(f.records.get(f.rRef).fishScore,0);assert.equal(f.records.get(`hkm_wallets/u/checkpointReceipts/${day}_4`).kind,'fish');assert.equal(f.records.get(f.rRef).checkpointClockAt,now+10001);}}
 finally{Date.now=realNow;}
});
