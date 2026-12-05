import {attendanceUpdate} from '../src/attendance-cloud.js';
import * as sdk from 'firebase/firestore';
import {claimAttendance} from '../src/attendance-cloud.js';
import {dailyFeatureQuestion,DAILY_FEATURE_EDITION} from '../src/daily-feature-questions.js';
// Actual production transition payloads, executed only against a demo Firestore Emulator.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,getDoc,setDoc,updateDoc,writeBatch,serverTimestamp,Timestamp,collection,getDocs,query,limit} from 'firebase/firestore';
import {newRun,act,questionFor,hkDay,spent,nextProfile,livesLeft,questionLimit,QUESTION_MS} from '../src/game.js';
import {ATTENDANCE_PRIZE, dailyRewards, eggQuestion, eggPrize, EGG_EDITION} from '../src/daily-extras.js';
import {LEMON_MS,LEMON_TARGET_VERSION,LEMON_TOP_TARGET,STREET_WIN} from '../src/checkpoint-bonus.js';
import {normalizeRun,transitionPatch} from '../src/cloud-transition.js';
import {COLLECTIONS as C} from '../src/schema.js';
if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Run with firebase emulators:exec; no production access.');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
const other=env.authenticatedContext('other').firestore(),anon=env.unauthenticatedContext().firestore();
let checks=0;
async function begin(uid,rewardAware=false,featured=false){
 const db=env.authenticatedContext(uid).firestore(),day=hkDay(),pRef=doc(db,C.players,uid),rRef=doc(db,C.players,uid,'runs',String(day)),stamp=serverTimestamp();
 await assertSucceeds(setDoc(pRef,{uid,displayName:'規則測試街坊',total:0,bestPrize:0,games:0,titles:[],unlocked:[],wrong:[],favourites:[],activeDay:null,lastSettledDay:null,createdAt:stamp,updatedAt:stamp}));checks++;
 const run=newRun(day,Date.now(),uid),batch=writeBatch(db);batch.set(rRef,{...run,...(rewardAware?{dailyRewardsEnabled:true,eggEdition:EGG_EDITION}:{}),...(featured?{dailyFeatures:true}:{}),...(typeof featured==='number'?{dailyFeatureEdition:featured}:{}),startedAt:stamp,questionAt:stamp,updatedAt:stamp});batch.update(pRef,{activeDay:day,updatedAt:stamp});await assertSucceeds(batch.commit());checks++;
 return {uid,db,day,pRef,rRef};
}
async function raw(a){return (await getDoc(a.rRef)).data();}
async function move(a,action){const before=await raw(a),patch=transitionPatch(before,action,Date.now(),serverTimestamp);if(patch)await assertSucceeds(updateDoc(a.rRef,patch));checks++;return normalizeRun(await raw(a));}
async function settle(a,{payout=null,allowed=true}={}){
 const run=normalizeRun(await raw(a)),profile=(await getDoc(a.pRef)).data(),done={...act(run,{type:'finish'},Date.now()),...(payout==null?{}:{payout})},p=nextProfile(profile,done),stamp=serverTimestamp();
 const seasonRef=doc(a.db,C.seasons,a.uid+'_'+run.season),previous=(await getDoc(seasonRef)).data()??{total:0,bestPrize:0,games:0};
 const attendanceRef=doc(a.db,C.players,a.uid,'attendance',String(hkDay())),receipt=await getDoc(attendanceRef),checkIn=attendanceUpdate(profile,receipt.exists(),a.uid,{kind:'daily',day:a.day},hkDay(),stamp),rewards={attendanceReward:checkIn.attendanceReward,dailyRewardTotal:(checkIn.profilePatch.dailyRewardTotal??profile.dailyRewardTotal??0)+eggPrize(run)};
 const batch=writeBatch(a.db);if(checkIn.receipt)batch.set(attendanceRef,checkIn.receipt);
 batch.update(a.rRef,{phase:'finished',timeMs:done.timeMs,payout:done.payout,reason:done.reason,...(rewards?{attendanceReward:rewards.attendanceReward,checkInHandled:true}:{}),endedAt:stamp,updatedAt:stamp});
 batch.update(a.pRef,{total:p.total,bestPrize:p.bestPrize,games:p.games,titles:p.titles,unlocked:p.unlocked,wrong:p.wrong,activeDay:null,lastSettledDay:a.day,...checkIn.profilePatch,dailyRewardTotal:rewards.dailyRewardTotal,updatedAt:stamp});
 batch.set(doc(a.db,C.results,a.uid+'_'+a.day),{uid:a.uid,day:a.day,displayName:profile.displayName,prize:done.payout,timeMs:done.timeMs,lifelinesLeft:livesLeft(done),correct:done.correct,reason:done.reason,completedAt:stamp});
 batch.set(doc(a.db,C.rankings,a.uid),{uid:a.uid,displayName:profile.displayName,total:p.total,bestPrize:p.bestPrize,games:p.games,updatedAt:stamp});
 batch.set(seasonRef,{uid:a.uid,season:run.season,displayName:profile.displayName,total:previous.total+done.payout,bestPrize:Math.max(previous.bestPrize,done.payout),games:previous.games+1,updatedAt:stamp});
 await (allowed?assertSucceeds:assertFails)(batch.commit());checks++;return done;
}

async function reach(a,count){for(let i=0;i<count;i++){const r=normalizeRun(await raw(a));await move(a,{type:'answer',choice:questionFor(r).answer});if(i<count-1)await move(a,{type:'next'});}}
async function rejectPatch(a,patch){await assertFails(updateDoc(a.rRef,{...patch,updatedAt:serverTimestamp()}));checks++;}
async function expire(a,ms=18000){await env.withSecurityRulesDisabled(ctx=>updateDoc(doc(ctx.firestore(),C.players,a.uid,'runs',String(a.day)),{questionAt:Timestamp.fromMillis(Date.now()-ms)}));}
try{
 await env.clearFirestore();
 const a=await begin('double-full-win',true,DAILY_FEATURE_EDITION);
 await rejectPatch(a,{doubleMode:true});await reach(a,10);
 for(const value of ['true',1,null])await rejectPatch(a,{doubleMode:value});
 await move(a,{type:'double-choice',accept:true});await rejectPatch(a,{doubleMode:false});
 for(let i=10;i<15;i++){await move(a,{type:'next'});await rejectPatch(a,{doubleMode:false});if(i===10)await rejectPatch(a,{questionAt:serverTimestamp()});const r=normalizeRun(await raw(a));await move(a,{type:'answer',choice:questionFor(r).answer});}
 const won=await settle(a);assert.equal(won.payout,2000000);
 const p=(await getDoc(a.pRef)).data();assert.equal(p.total,2000000);assert(p.titles.includes('double-champion'));assert.equal(p.dailyRewardTotal,5000);
 for(const ref of [doc(a.db,C.results,a.uid+'_'+a.day),doc(a.db,C.rankings,a.uid),doc(a.db,C.seasons,a.uid+'_'+won.season)]){const data=(await getDoc(ref)).data();assert.equal(data.prize??data.total,2000000);checks++;}
 await rejectPatch(a,{payout:4000000});await assertFails(updateDoc(a.pRef,{total:4000000,updatedAt:serverTimestamp()}));checks++;
 for(const reason of ['wrong','timeout']){
  const b=await begin('double-'+reason,true,DAILY_FEATURE_EDITION);await reach(b,10);await move(b,{type:'double-choice',accept:true});await move(b,{type:'next'});
  if(reason==='timeout'){await expire(b);const before=await raw(b),r=normalizeRun(before),patch=transitionPatch(before,{type:'answer',choice:questionFor(r).answer},r.questionAt+1000,serverTimestamp);await assertFails(updateDoc(b.rRef,patch));checks++;await move(b,{type:'timeout'});}else{const r=normalizeRun(await raw(b));await move(b,{type:'answer',choice:(questionFor(r).answer+1)%4});}
  await settle(b,{payout:60000,allowed:false});const done=await settle(b);assert.equal(done.payout,0);assert.equal((await getDoc(b.pRef)).data().dailyRewardTotal,5000);
 }
 const w=await begin('double-no-walk',true,DAILY_FEATURE_EDITION);await reach(w,10);await move(w,{type:'double-choice',accept:true});await move(w,{type:'next'});
 await assertFails(updateDoc(w.rRef,{phase:'reveal',outcome:'walk',choice:-1,answerAt:serverTimestamp(),updatedAt:serverTimestamp()}));checks++;
 const c=await begin('double-decline');await reach(c,10);await move(c,{type:'double-choice',accept:false});await rejectPatch(c,{doubleMode:true});await move(c,{type:'next'});await rejectPatch(c,{doubleMode:true});
 for(let i=10;i<15;i++){const r=normalizeRun(await raw(c));await move(c,{type:'answer',choice:questionFor(r).answer});if(i<14)await move(c,{type:'next'});}
 await settle(c,{payout:2000000,allowed:false});assert.equal((await settle(c)).payout,1000000);
 const d=await begin('double-lemon-limit');await reach(d,5);
 await env.withSecurityRulesDisabled(ctx=>updateDoc(doc(ctx.firestore(),C.players,d.uid,'runs',String(d.day)),{lemonStartedAt:Timestamp.fromMillis(Date.now()-11000),lemonTargetVersion:3,lemonTaps:60}));
 await move(d,{type:'next'});for(let i=5;i<10;i++){const r=normalizeRun(await raw(d));await move(d,{type:'answer',choice:questionFor(r).answer});if(i<9)await move(d,{type:'next'});}
 await move(d,{type:'double-choice',accept:true});await move(d,{type:'next'});await move(d,{type:'bonus-use',kind:'time'});
 await expire(d,19000);await move(d,{type:'life',kind:'phone'});await expire(d,23000);
 const rawD=await raw(d),rD=normalizeRun(rawD),late=transitionPatch(rawD,{type:'answer',choice:questionFor(rD).answer},rD.questionAt+1000,serverTimestamp);await assertFails(updateDoc(d.rRef,late));checks++;
 await move(d,{type:'timeout'});assert.equal((await settle(d)).payout,0);
 console.log('Double Firestore: '+checks+' checks passed: irreversible choice, half-time deadlines, lemon bonus, $0/$60000/$1000000/$2000000 settlement, permanent title, rankings and replay protection.');
}finally{await env.cleanup();}
