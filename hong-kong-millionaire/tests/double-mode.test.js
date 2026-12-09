import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun,act,finish,hkDay,dayEnd,questionFor,questionLimit,remaining,doubleOffer,nextProfile,titleFor,leaderboardTitlesFor,shareText} from '../src/game.js';
import {transitionPatch} from '../src/cloud-transition.js';
import {exitQuote} from '../src/daily-extras.js';
import {resultBadges} from '../src/showtime-model.js';
import {newSession,sessionAct,sessionLimit} from '../src/session-engine.js';
const now=Date.UTC(2026,11,2,4),day=hkDay(now);
function checkpoint(){let r=newRun(day,now,'double-player');for(let i=0;i<10;i++){r=act(r,{type:'answer',choice:questionFor(r).answer},now+1000,{autoFinish:false});if(i<9)r=act(r,{type:'next'},now+1200);}return r;}
const enabled=()=>act(checkpoint(),{type:'double-choice',accept:true},now+1300);
test('Double is an explicit irreversible daily choice only after the tenth correct answer',()=>{
 let r=checkpoint();assert(doubleOffer(r));assert.equal(questionLimit(r),30000);
 for(const accept of [true,false]){const chosen=act(r,{type:'double-choice',accept},now+1300);assert.equal(chosen.doubleMode,accept);assert(!doubleOffer(chosen));assert.throws(()=>act(chosen,{type:'double-choice',accept:!accept},now+1400),/double-unavailable/);}
 for(const altered of [{index:8},{index:10},{correct:9},{outcome:'wrong'},{phase:'playing'},{kind:'retry'},{kind:'weekend'},{kind:'room'}])assert.throws(()=>act({...r,...altered},{type:'double-choice',accept:true},now+1300),/double-unavailable/);
 assert.throws(()=>act(r,{type:'double-choice',accept:'true'},now+1300),/double-unavailable/);
 const patch=transitionPatch(r,{type:'double-choice',accept:true},now+1300,()=>123);assert.deepEqual(patch,{updatedAt:123,doubleMode:true});
});
test('All five Double questions halve total time, including lemon bonuses; reload and lifelines retain the deadline',()=>{
 const r=enabled();for(let index=10;index<15;index++)for(const [taps,limit]of [[0,15000],[40,17500],[60,20000]]){const q={...r,index,phase:'playing',questionAt:now,lemonTargetVersion:3,lemonTaps:taps,bonusTimeFor:index};assert.equal(questionLimit(q),limit);assert.equal(remaining(JSON.parse(JSON.stringify(q)),now+limit-1),1);const life=act(q,{type:'life',kind:'phone'},now+1000);assert.equal(life.questionAt,now);assert.equal(questionLimit(life),limit);}
 for(let index=0;index<10;index++)assert.equal(questionLimit({...r,index}),30000);
 assert.equal(questionLimit(act(checkpoint(),{type:'double-choice',accept:false},now+1300)),30000);
});
for(let correct=10;correct<=14;correct++)for(const reason of ['wrong','timeout'])test(`Double ${reason} after ${correct} correct answers pays zero`,()=>{
 let r=enabled();r=act(r,{type:'next'},now+1400);for(let i=10;i<correct;i++){r=act(r,{type:'answer',choice:questionFor(r).answer},now+1500);r=act(r,{type:'next'},now+1600);}
 const at=r.questionAt+(reason==='timeout'?15000:1000);r=act(r,reason==='wrong'?{type:'answer',choice:(questionFor(r).answer+1)%4}:{type:reason},at);
 assert.equal(r.phase,'finished');assert.equal(r.reason,reason);assert.equal(r.payout,0);
 assert(!exitQuote(r).includes('仲有六萬'));assert(!shareText(r,'https://example.test').includes('退回保險線'));if(correct===14)assert(!resultBadges(r).some(b=>b.line.includes('回到保險線')));
});
test('Double disables walk, and timeout across Hong Kong midnight pays zero',()=>{
 assert.throws(()=>act(enabled(),{type:'walk'},now+2000),/walk-unavailable/);
 const nextQ=act(enabled(),{type:'next'},now+1400);
 assert.throws(()=>act(nextQ,{type:'walk'},now+2000),/walk-unavailable/);
 const r=act(enabled(),{type:'timeout'},dayEnd(day)+1);assert.equal(r.reason,'timeout');assert.equal(r.payout,0);
});
test('A full Double win pays two million, unlocks the permanent gold title, settles once and survives midnight',()=>{
 let r=enabled();for(let i=10;i<15;i++){r=act(r,{type:'next'},now+1400);r=act(r,{type:'answer',choice:questionFor(r).answer},now+2000,{autoFinish:false});}
 const done=finish(r,now+3000);assert.equal(done.payout,2000000);assert.equal(done.reason,'complete');assert.equal(titleFor(done.payout).name,'孖寶挑戰至尊');assert.throws(()=>act(done,{type:'finish'},now+4000),/already-finished/);
 assert.equal(act(r,{type:'timeout'},dayEnd(day)+1).payout,2000000);
 const p=nextProfile({total:3000,games:1,bestPrize:60000,titles:[],unlocked:[],wrong:[]},done);assert.equal(p.total,2003000);assert.equal(p.bestPrize,2000000);assert(p.titles.includes('double-champion'));assert.equal(titleFor(nextProfile(p,{...done,payout:0}).bestPrize).name,'孖寶挑戰至尊');
});
test('Declining keeps the standard million and insurance; extra modes reject Double',()=>{
 let r=act(checkpoint(),{type:'double-choice',accept:false},now+1300);r=act(r,{type:'next'},now+1400);assert.equal(act(r,{type:'answer',choice:(questionFor(r).answer+1)%4},now+2000).payout,60000);assert.equal(act(r,{type:'timeout'},now+31400).payout,60000);
 for(const kind of ['retry','weekend','room']){const s=newSession({id:'extra',uid:'double-player',kind,seed:1,...(kind==='room'?{roomMode:'async',deadlineAt:now+86400000}:{})},now);assert.equal(sessionLimit(s),30000);assert.throws(()=>sessionAct(s,{type:'double-choice',accept:true},now+1000),/unknown-action/);}
});


test('leaderboard keeps both top achievements for a double champion',()=>{
 const ids=prize=>leaderboardTitlesFor(prize).map(title=>title.id);
 assert.deepEqual(ids(2000000),['double-champion','millionaire']);
 assert.deepEqual(ids(1000000),['millionaire']);
 assert.deepEqual(ids(999999),['peak']);
 assert.deepEqual(ids(0),['ordinary']);
});
