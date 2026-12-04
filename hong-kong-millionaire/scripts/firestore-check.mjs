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
async function begin(uid,rewardAware=false,featured=false,checkpointEdition=2){
 const db=env.authenticatedContext(uid).firestore(),day=hkDay(),pRef=doc(db,C.players,uid),rRef=doc(db,C.players,uid,'runs',String(day)),stamp=serverTimestamp();
 await assertSucceeds(setDoc(pRef,{uid,displayName:'規則測試街坊',total:0,bestPrize:0,games:0,titles:[],unlocked:[],wrong:[],favourites:[],activeDay:null,lastSettledDay:null,createdAt:stamp,updatedAt:stamp}));checks++;
 const run=newRun(day,Date.now(),uid),batch=writeBatch(db);batch.set(rRef,{...run,checkpointEdition,...(rewardAware?{dailyRewardsEnabled:true,eggEdition:EGG_EDITION}:{}),...(featured?{dailyFeatures:true}:{}),...(typeof featured==='number'?{dailyFeatureEdition:featured}:{}),startedAt:stamp,questionAt:stamp,updatedAt:stamp});batch.update(pRef,{activeDay:day,updatedAt:stamp});await assertSucceeds(batch.commit());checks++;
 return {uid,db,day,pRef,rRef};
}
async function raw(a){return (await getDoc(a.rRef)).data();}
async function move(a,action){const before=await raw(a),patch=transitionPatch(before,action,Date.now(),serverTimestamp);if(patch)await assertSucceeds(updateDoc(a.rRef,patch));checks++;return normalizeRun(await raw(a));}
async function settle(a){
 const run=normalizeRun(await raw(a)),profile=(await getDoc(a.pRef)).data(),done=act(run,{type:'finish'},Date.now()),p=nextProfile(profile,done),stamp=serverTimestamp();
 const seasonRef=doc(a.db,C.seasons,a.uid+'_'+run.season),previous=(await getDoc(seasonRef)).data()??{total:0,bestPrize:0,games:0};
 const rewards=run.dailyRewardsEnabled?dailyRewards(profile,run):null;
 const batch=writeBatch(a.db);
 batch.update(a.rRef,{phase:'finished',timeMs:done.timeMs,payout:done.payout,reason:done.reason,...(rewards?{attendanceReward:rewards.attendanceReward}:{}),endedAt:stamp,updatedAt:stamp});
 batch.update(a.pRef,{total:p.total,bestPrize:p.bestPrize,games:p.games,titles:p.titles,unlocked:p.unlocked,wrong:p.wrong,activeDay:null,lastSettledDay:a.day,...(rewards?{attendanceDay:rewards.attendanceDay,attendanceStreak:rewards.attendanceStreak,dailyRewardTotal:rewards.dailyRewardTotal}:{}),updatedAt:stamp});
 batch.set(doc(a.db,C.results,a.uid+'_'+a.day),{uid:a.uid,day:a.day,displayName:profile.displayName,prize:done.payout,timeMs:done.timeMs,lifelinesLeft:livesLeft(done),correct:done.correct,reason:done.reason,completedAt:stamp});
 batch.set(doc(a.db,C.rankings,a.uid),{uid:a.uid,displayName:profile.displayName,total:p.total,bestPrize:p.bestPrize,games:p.games,updatedAt:stamp});
 batch.set(seasonRef,{uid:a.uid,season:run.season,displayName:profile.displayName,total:previous.total+done.payout,bestPrize:Math.max(previous.bestPrize,done.payout),games:previous.games+1,updatedAt:stamp});
 await assertSucceeds(batch.commit());checks++;return done;
}
try{
 await env.clearFirestore();const a=await begin('rules-player');
 const anonymousAuth=env.authenticatedContext('rules-player',{firebase:{sign_in_provider:'anonymous'}}).firestore();
 await assertFails(getDoc(doc(anonymousAuth,C.players,a.uid)));await assertFails(updateDoc(doc(anonymousAuth,C.players,a.uid),{displayName:'匿名嘗試',updatedAt:serverTimestamp()}));checks+=2;
 await assertFails(getDoc(doc(other,C.players,a.uid)));await assertFails(getDoc(doc(anon,C.players,a.uid)));await assertFails(updateDoc(a.pRef,{total:1000000,updatedAt:serverTimestamp()}));checks+=3;
 await assertFails(updateDoc(a.rRef,{index:14,correct:14,updatedAt:serverTimestamp()}));await assertFails(updateDoc(a.pRef,{activeDay:null,updatedAt:serverTimestamp()}));checks+=2;
 const initial=await raw(a),old=normalizeRun(initial),good=transitionPatch(initial,{type:'answer',choice:questionFor(old).answer},Date.now(),serverTimestamp);
 for(const patch of [
  {...good,correct:15},
  {...good,uid:'other'},
  {...good,questionAt:serverTimestamp()},
  {...good,payout:1000000},
  {...good,'answers.0':{...good['answers.0'],qid:'forged'}},
  {...good,'answers.0':{...good['answers.0'],startedAt:Timestamp.fromMillis(0)}},
  {...good,answerAt:Timestamp.fromMillis(0)},
 ]){await assertFails(updateDoc(a.rRef,patch));checks++;}
 for(const kind of ['half','phone','audience'])await move(a,{type:'life',kind});
 assert.equal((await raw(a)).questionAt.isEqual(initial.questionAt),true);checks++;
 await assertFails(updateDoc(a.rRef,{halfFor:-1,updatedAt:serverTimestamp()}));checks++;
 console.log('Rules regression: submitting the first correct answer with the production payload.');
 let run=await move(a,{type:'answer',choice:questionFor(old).answer});assert.equal(run.correct,1);assert.equal(run.phase,'reveal');checks++;
 await assertFails(updateDoc(a.rRef,good));checks++;
 for(let i=1;i<15;i++){run=await move(a,{type:'next'});run=await move(a,{type:'answer',choice:questionFor(run).answer});assert.equal(run.correct,i+1);checks++;}
 await assertFails(setDoc(doc(a.db,C.results,a.uid+'_'+a.day),{uid:a.uid,day:a.day,displayName:'偽造',prize:1000000,timeMs:0,lifelinesLeft:3,correct:15,reason:'complete',completedAt:serverTimestamp()}));checks++;
 console.log('Rules regression: atomic run/profile/daily/ranking/season settlement.');
 const won=await settle(a);assert.equal(won.payout,1000000);assert.equal((await getDoc(a.pRef)).data().total,1000000);checks++;
 await assertFails(updateDoc(a.pRef,{total:2000000,games:2,updatedAt:serverTimestamp()}));await assertFails(updateDoc(a.rRef,{phase:'playing',updatedAt:serverTimestamp()}));checks+=2;
 await assertSucceeds(getDocs(query(collection(anon,C.results),limit(20))));await assertFails(getDocs(collection(anon,C.results)));checks+=2;
 // The previous 25s rules reject this ordinary answer even with their 2s grace.
 const late=await begin('rules-late-answer');
 await env.withSecurityRulesDisabled(async context=>{const stamp=Timestamp.fromMillis(Date.now()-28000);await updateDoc(doc(context.firestore(),C.players,late.uid,'runs',String(late.day)),{questionAt:stamp,startedAt:stamp});});
 const lateRun=normalizeRun(await raw(late));const accepted=await move(late,{type:'answer',choice:questionFor(lateRun).answer});assert.equal(accepted.outcome,'correct');checks++;
 const bonus=await begin('rules-bonus',false,false,1);
 const bonusWrite=fields=>updateDoc(bonus.rRef,{...fields,updatedAt:serverTimestamp()});
 await assertFails(bonusWrite({lemonStartedAt:serverTimestamp()}));checks++;
 let checkpoint=normalizeRun(await raw(bonus));
 for(let i=0;i<11;i++){
  if(i===10){
   const wrong=[0,1,2,3].find(choice=>choice!==questionFor(checkpoint).answer);
   await assertFails(bonusWrite({bonusRemoveFor:10,bonusRemovedChoice:questionFor(checkpoint).answer}));checks++;
   await move(bonus,{type:'life',kind:'half'});
   await assertFails(bonusWrite({bonusRemoveFor:10,bonusRemovedChoice:wrong}));checks++;
  }
  checkpoint=await move(bonus,{type:'answer',choice:questionFor(checkpoint).answer});
  if(i===4){
   await assertFails(bonusWrite({lemonTaps:LEMON_TOP_TARGET}));checks++;
   await move(bonus,{type:'bonus-start',kind:'lemon'});
   assert.equal((await raw(bonus)).lemonTargetVersion,LEMON_TARGET_VERSION);checks++;
   await assertFails(bonusWrite({lemonTaps:LEMON_TOP_TARGET}));checks++;
   await env.withSecurityRulesDisabled(async ctx=>updateDoc(doc(ctx.firestore(),C.players,bonus.uid,'runs',String(bonus.day)),{lemonStartedAt:Timestamp.fromMillis(Date.now()-LEMON_MS-100)}));
   await assertFails(bonusWrite({lemonTaps:LEMON_TOP_TARGET+1}));checks++;
   await move(bonus,{type:'bonus-finish',kind:'lemon',score:LEMON_TOP_TARGET});
   await assertFails(bonusWrite({lemonTaps:15}));checks++;
  }
  if(i===9){
   await move(bonus,{type:'bonus-start',kind:'street'});
   await move(bonus,{type:'bonus-finish',kind:'street',score:STREET_WIN});
  }
  checkpoint=await move(bonus,{type:'next'});
  if(i===4){
   checkpoint=await move(bonus,{type:'bonus-use',kind:'time'});
   assert.equal(questionLimit(checkpoint),40000);checks++;
   await env.withSecurityRulesDisabled(async ctx=>updateDoc(doc(ctx.firestore(),C.players,bonus.uid,'runs',String(bonus.day)),{questionAt:Timestamp.fromMillis(Date.now()-34000)}));
   checkpoint=normalizeRun(await raw(bonus));
  }
 }
 assert.equal((await move(bonus,{type:'bonus-use',kind:'remove'})).bonusRemoveFor,11);checks++;
 await assertFails(bonusWrite({halfFor:11}));checks++;
 const removeFirst=await begin('rules-remove-first',false,false,1);
 let second=normalizeRun(await raw(removeFirst));
 for(let i=0;i<10;i++){
  second=await move(removeFirst,{type:'answer',choice:questionFor(second).answer});
  if(i===9){await move(removeFirst,{type:'bonus-start',kind:'street'});await move(removeFirst,{type:'bonus-finish',kind:'street',score:STREET_WIN});}
  second=await move(removeFirst,{type:'next'});
 }
 second=await move(removeFirst,{type:'bonus-use',kind:'remove'});
 await assertFails(updateDoc(removeFirst.rRef,{halfFor:10,updatedAt:serverTimestamp()}));checks++;
 const removed=second.bonusRemovedChoice;
 const hiddenAnswer=transitionPatch({...await raw(removeFirst),bonusRemoveFor:9},{type:'answer',choice:removed},Date.now(),serverTimestamp);
 await assertFails(updateDoc(removeFirst.rRef,hiddenAnswer));checks++;
 second=await move(removeFirst,{type:'answer',choice:questionFor(second).answer});
 await move(removeFirst,{type:'next'});
 assert.equal((await move(removeFirst,{type:'life',kind:'half'})).halfFor,11);checks++;
 // Both first-answer failure and voluntary exit must use the same protected transition and settlement.
 for(const type of ['wrong','walk','timeout']){
  const b=await begin('rules-'+type);
  if(type==='timeout')await env.withSecurityRulesDisabled(async context=>{await updateDoc(doc(context.firestore(),C.players,b.uid,'runs',String(b.day)),{questionAt:Timestamp.fromMillis(Date.now()-QUESTION_MS-1000),startedAt:Timestamp.fromMillis(Date.now()-QUESTION_MS-2000)});});
  const r=normalizeRun(await raw(b));await move(b,type==='wrong'?{type:'answer',choice:(questionFor(r).answer+1)%4}:{type});
  const done=await settle(b);assert.equal(done.reason,type);assert.equal(done.payout,0);assert.equal((await getDoc(b.pRef)).data().games,1);checks+=3;
 }
 // New clients settle signed-in attendance and optional egg rewards in the same batch as daily results.
 const extra=await begin('rules-daily-extras',true);
 const egg=eggQuestion(extra.day,EGG_EDITION);
 await env.withSecurityRulesDisabled(async ctx=>updateDoc(doc(ctx.firestore(),C.players,extra.uid),{attendanceDay:extra.day-1,attendanceStreak:4,dailyRewardTotal:1000}));
 await assertFails(updateDoc(extra.pRef,{dailyRewardTotal:999999,updatedAt:serverTimestamp()}));checks++;
 await assertFails(updateDoc(extra.rRef,{eggChoice:0,updatedAt:serverTimestamp()}));checks++;
 let rewardRun=normalizeRun(await raw(extra));
 if(egg){
  for(let i=0;i<=egg.index;i++){
   rewardRun=await move(extra,{type:'answer',choice:questionFor(rewardRun).answer});
   if(i<egg.index){
    await assertFails(updateDoc(extra.rRef,{eggChoice:egg.answer,updatedAt:serverTimestamp()}));checks++;
    rewardRun=await move(extra,{type:'next'});
   }
  }
  rewardRun=await move(extra,{type:'egg-answer',choice:egg.answer});
  await assertFails(updateDoc(extra.rRef,{eggChoice:(egg.answer+1)%4,updatedAt:serverTimestamp()}));checks++;
  rewardRun=await move(extra,{type:'next'});
 }
 rewardRun=await move(extra,{type:'walk'});
 const extraDone=await settle(extra),credited=(await getDoc(extra.pRef)).data();
 assert.equal((await raw(extra)).attendanceReward,ATTENDANCE_PRIZE);
 assert.equal(credited.attendanceStreak,5);
 assert.equal(credited.dailyRewardTotal,1000+ATTENDANCE_PRIZE+eggPrize(rewardRun));
 assert.equal(credited.total,extraDone.payout);
 assert.equal((await getDoc(doc(extra.db,C.results,extra.uid+'_'+extra.day))).data().prize,extraDone.payout);checks+=5;
 await assertFails(updateDoc(extra.rRef,{attendanceReward:20000,updatedAt:serverTimestamp()}));checks++;
 // Featured daily runs use the same canonical IDs in the client transition and in the rules.
 const originalFeatured=await begin('rules-featured',true,true);
 const previousFeatured=await begin('rules-featured-previous',true,2);
 const expandedFeatured=await begin('rules-featured-expanded',true,DAILY_FEATURE_EDITION);
 for(const featured of [originalFeatured,previousFeatured,expandedFeatured]){
  let featuredRun=normalizeRun(await raw(featured));
  const edition=featuredRun.dailyFeatureEdition;
  await assertFails(updateDoc(featured.rRef,{dailyFeatureEdition:(edition??1)===1?DAILY_FEATURE_EDITION:1,updatedAt:serverTimestamp()}));checks++;
  for(let index=0;index<15;index++){
   const q=questionFor(featuredRun),scheduled=dailyFeatureQuestion(featured.day,index,edition);
   if(scheduled){
    assert.equal(q.id,scheduled.id);
    const stale=await raw(featured);
    const oldQuestion=questionFor({...featuredRun,dailyFeatures:false});
    const oldPatch=transitionPatch({...stale,dailyFeatures:false},{type:'answer',choice:oldQuestion.answer},Date.now(),serverTimestamp);
    await assertFails(updateDoc(featured.rRef,oldPatch));checks++;
   }
   featuredRun=await move(featured,{type:'answer',choice:q.answer});
   assert.equal(featuredRun.answers[index].qid,q.id);checks++;
   if(index<14)featuredRun=await move(featured,{type:'next'});
  }
  assert.equal((await settle(featured)).payout,1000000);checks++;
 }
 // Old-date timeouts still resolve the featured question from the run's Hong Kong season.
 for(const day of [0,3,6,9].map(month=>Math.floor(Date.UTC(2026,month,8)/86400000/4)*4).concat(Math.ceil(Date.UTC(2025,11,20)/86400000/4)*4)){
  const now=day*86400000+4*3600000,stamp=Timestamp.fromMillis(now);
  const featured=expandedFeatured;
  const archived={...featured,day,rRef:doc(featured.db,C.players,featured.uid,'runs',String(day))};
  await env.withSecurityRulesDisabled(async ctx=>{
   const original=newRun(day,now,featured.uid);
   await setDoc(doc(ctx.firestore(),C.players,featured.uid,'runs',String(day)),{...original,dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION,index:7,correct:7,startedAt:stamp,questionAt:stamp,updatedAt:stamp});
  });
  const expired=await move(archived,{type:'timeout'});
  assert.equal(expired.answers[7].qid,dailyFeatureQuestion(day,7,DAILY_FEATURE_EDITION).id);checks++;
 }

 // Both photo slots on a two-photo day resolve through the production timeout payload.
 const twoPhotoDay=Array.from({length:10},(_,i)=>expandedFeatured.day-i-1).find(day=>(day*48271+1013904223)%2147483647%2===1);
 for(const index of [2,6,11]){
  const q=dailyFeatureQuestion(twoPhotoDay,index,DAILY_FEATURE_EDITION);
  if(!q?.choiceImages)continue;
  const now=twoPhotoDay*86400000+4*3600000,stamp=Timestamp.fromMillis(now);
  const archived={...expandedFeatured,day:twoPhotoDay,rRef:doc(expandedFeatured.db,C.players,expandedFeatured.uid,'runs',String(twoPhotoDay))};
  await env.withSecurityRulesDisabled(async ctx=>setDoc(doc(ctx.firestore(),C.players,expandedFeatured.uid,'runs',String(twoPhotoDay)),{
   ...newRun(twoPhotoDay,now,expandedFeatured.uid),dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION,index,correct:index,startedAt:stamp,questionAt:stamp,updatedAt:stamp
  }));
  const expired=await move(archived,{type:'timeout'});
  assert.equal(expired.answers[index].qid,q.id);checks++;
 }
 // Release-specific collections are not part of the game schema.
 await assertFails(getDoc(doc(a.db,'hkm_v4_players',a.uid)));checks++;
 console.log(JSON.stringify({checks,project:'demo-hk-millionaire',rules:'compiled and executed by Firestore Emulator',payload:'production transitionPatch',bank:won.bankVersion}));
}finally{await env.cleanup();}
