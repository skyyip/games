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
async function settle(a){
 const run=normalizeRun(await raw(a)),profile=(await getDoc(a.pRef)).data(),done=act(run,{type:'finish'},Date.now()),p=nextProfile(profile,done),stamp=serverTimestamp();
 const seasonRef=doc(a.db,C.seasons,a.uid+'_'+run.season),previous=(await getDoc(seasonRef)).data()??{total:0,bestPrize:0,games:0};
 const attendanceRef=doc(a.db,C.players,a.uid,'attendance',String(hkDay())),receipt=await getDoc(attendanceRef),checkIn=attendanceUpdate(profile,receipt.exists(),a.uid,{kind:'daily',day:a.day},hkDay(),stamp),rewards={attendanceReward:checkIn.attendanceReward,dailyRewardTotal:(checkIn.profilePatch.dailyRewardTotal??profile.dailyRewardTotal??0)+eggPrize(run)};
 const batch=writeBatch(a.db);if(checkIn.receipt)batch.set(attendanceRef,checkIn.receipt);
 batch.update(a.rRef,{phase:'finished',timeMs:done.timeMs,payout:done.payout,reason:done.reason,...(rewards?{attendanceReward:rewards.attendanceReward,checkInHandled:true}:{}),endedAt:stamp,updatedAt:stamp});
 batch.update(a.pRef,{total:p.total,bestPrize:p.bestPrize,games:p.games,titles:p.titles,unlocked:p.unlocked,wrong:p.wrong,activeDay:null,lastSettledDay:a.day,...checkIn.profilePatch,dailyRewardTotal:rewards.dailyRewardTotal,updatedAt:stamp});
 batch.set(doc(a.db,C.results,a.uid+'_'+a.day),{uid:a.uid,day:a.day,displayName:profile.displayName,prize:done.payout,timeMs:done.timeMs,lifelinesLeft:livesLeft(done),correct:done.correct,reason:done.reason,completedAt:stamp});
 batch.set(doc(a.db,C.rankings,a.uid),{uid:a.uid,displayName:profile.displayName,total:p.total,bestPrize:p.bestPrize,games:p.games,updatedAt:stamp});
 batch.set(seasonRef,{uid:a.uid,season:run.season,displayName:profile.displayName,total:previous.total+done.payout,bestPrize:Math.max(previous.bestPrize,done.payout),games:previous.games+1,updatedAt:stamp});
 await assertSucceeds(batch.commit());checks++;return done;
}
try{
 await env.clearFirestore();const a=await begin('check-in-daily-payload',true,true),old=await raw(a);
 await move(a,{type:'answer',choice:(questionFor(old).answer+1)%4});await settle(a);
 let profile=(await getDoc(a.pRef)).data();assert.equal(profile.attendanceDay,a.day);assert.equal(profile.dailyRewardTotal,5000);
 const result=await claimAttendance({...sdk,db:a.db},a.uid,{kind:'daily',day:a.day});assert.equal(result.profile.dailyRewardTotal,5000);assert.equal(result.profile.attendanceDay,a.day);
 const rank=(await getDoc(doc(a.db,C.rankings,a.uid))).data();assert.equal(rank.total,0);
 const b=await begin('check-in-egg-full-attendance',true,true),egg=eggQuestion(b.day,EGG_EDITION);
 await env.withSecurityRulesDisabled(ctx=>updateDoc(doc(ctx.firestore(),C.players,b.uid),{attendanceDay:b.day-1,attendanceStreak:4}));
 for(let index=0;index<=egg.index;index++){const current=await raw(b);await move(b,{type:'answer',choice:questionFor(normalizeRun(current)).answer});if(index<egg.index)await move(b,{type:'next'});}
 await move(b,{type:'egg-answer',choice:egg.answer});await move(b,{type:'next'});await move(b,{type:'walk'});const done=await settle(b);
 const paid=(await getDoc(b.pRef)).data();assert.equal(paid.dailyRewardTotal,60000);assert.equal(paid.attendanceStreak,5);assert.equal(paid.total,done.payout);
 assert.equal((await claimAttendance({...sdk,db:b.db},b.uid,{kind:'daily',day:b.day})).profile.dailyRewardTotal,60000);
 console.log('Daily settlement + check-in: atomic $5,000 award, egg plus full-attendance bonus, replay protection and no leaderboard inflation.');
}finally{await env.cleanup();}
