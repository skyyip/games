import {DAILY_FEATURE_EDITION} from './daily-feature-questions.js';
import {EGG_EDITION,eggPrize,ferryShieldPrize} from './daily-extras.js';
import {dailyRunId,runDay,secondRoundFields} from './daily-rounds.js';
import {newRun,finish,hkDay,nextProfile,spent,livesLeft,seasonForDay} from './game.js';
import {normalizeRun} from './cloud-transition.js';
import {checkpointPending} from './checkpoint-bonus.js';
import {attendanceUpdate} from './attendance-cloud.js';
import {readServer} from './cloud-read.js';
import {sessionClock} from './session-clock.js';
const perfNow=()=>globalThis.performance?.now?.()??Date.now();

const runRef=(c,uid,id)=>c.doc(c.db,'hkm_players',uid,'runs',String(id));
export async function latestDailyRun(c,uid,day=hkDay()){
 const second=await readServer(c,runRef(c,uid,day+'_2'));
 return normalizeRun((second.exists()?second:await readServer(c,runRef(c,uid,day))).data())??null;
}
export async function claimDailyRound(c,uid,day=hkDay()){
 const pRef=c.doc(c.db,'hkm_players',uid),firstRef=runRef(c,uid,day),secondRef=runRef(c,uid,day+'_2');let id,sent=null;
 try{await c.runTransaction(c.db,async t=>{
  sent=null;const [p,first,second]=await Promise.all([t.get(pRef),t.get(firstRef),t.get(secondRef)]);
  const profile=p.data(),old=first.data();
  if(!profile)throw Error('login-required');
  // The reservation is the run itself. Racing devices return the same run;
  // starting round two always requires a previously committed settlement.
  if(second.exists()){id=day+'_2';return;}
  if(first.exists()&&old.phase!=='finished'){id=String(day);return;}
  if(profile.activeDay!==null)throw Error('unfinished-day');
  if(!first.exists()&&profile.lastSettledDay===day)throw Error('daily-used');
  const next={...newRun(day,Date.now(),uid),...(old?secondRoundFields(old):{}),dailyRewardsEnabled:true,eggEdition:EGG_EDITION,dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION};
  id=dailyRunId(next);const stamp=c.serverTimestamp();
  sent=perfNow();
  t.set(old?secondRef:firstRef,{...next,startedAt:stamp,questionAt:stamp,updatedAt:stamp});
  t.update(pRef,{activeDay:day,activeRunId:id,updatedAt:stamp});
 });}catch(error){
  // A competing reservation can win before Rules evaluate this transaction.
  // Only a server-confirmed run at the exact intended ID resolves that race.
  if(!id||!(await readServer(c,runRef(c,uid,id)).catch(()=>null))?.exists())throw error;
 }
 const saved=normalizeRun((await readServer(c,runRef(c,uid,id))).data());
 if(sent!==null&&saved)sessionClock.observe(saved.updatedAt,sent,perfNow());
 return saved;
}
export async function settleDailyRound(c,uid,id,reason=null){
 const day=runDay(id),pRef=c.doc(c.db,'hkm_players',uid),rRef=runRef(c,uid,id),sRef=c.doc(c.db,'hkm_seasons',uid+'_'+seasonForDay(day));
 try{await c.runTransaction(c.db,async t=>{
  const attendanceDay=hkDay(),aRef=c.doc(c.db,'hkm_players',uid,'attendance',String(attendanceDay));
  const [p,r,s,a]=await Promise.all([t.get(pRef),t.get(rRef),t.get(sRef),t.get(aRef)]);
  if(!r.exists())throw Error('run-missing');const old=normalizeRun(r.data());
  if(old.phase==='finished')return;if(checkpointPending(old))throw Error('checkpoint-pending');
  const forced=old.day!==hkDay()&&old.outcome==='correct'&&old.correct<15?'timeout':reason;
  const next=finish(old,Date.now(),forced),profile=p.data(),updated=nextProfile(profile,next),stamp=c.serverTimestamp();
  const checkIn=attendanceUpdate(profile,a.exists(),uid,{kind:'daily',id:dailyRunId(old),day},attendanceDay,stamp);
  const rewardTotal=(checkIn.profilePatch.dailyRewardTotal??profile.dailyRewardTotal??0)+eggPrize(next)+ferryShieldPrize(next);
  const season=s.exists()?s.data():{total:0,games:0,bestPrize:0};
  t.update(rRef,{phase:'finished',timeMs:spent(old),payout:next.payout,reason:next.reason,attendanceReward:checkIn.attendanceReward,checkInHandled:true,endedAt:stamp,updatedAt:stamp});
  t.update(pRef,{total:updated.total,bestPrize:updated.bestPrize,games:updated.games,titles:updated.titles,unlocked:updated.unlocked,wrong:updated.wrong,activeDay:null,activeRunId:null,lastSettledDay:day,lastSettledRunId:dailyRunId(old),...checkIn.profilePatch,dailyRewardTotal:rewardTotal,updatedAt:stamp});
  if(checkIn.receipt)t.set(aRef,checkIn.receipt);
  t.set(c.doc(c.db,'hkm_results',uid+'_'+dailyRunId(old)),{uid,day,displayName:profile.displayName,prize:next.payout,timeMs:next.timeMs,lifelinesLeft:livesLeft(next),correct:next.correct,reason:next.reason,completedAt:stamp});
  t.set(c.doc(c.db,'hkm_rankings',uid),{uid,displayName:profile.displayName,total:updated.total,bestPrize:updated.bestPrize,games:updated.games,updatedAt:stamp});
  t.set(sRef,{uid,season:seasonForDay(day),displayName:profile.displayName,total:season.total+next.payout,bestPrize:Math.max(season.bestPrize,next.payout),games:season.games+1,updatedAt:stamp});
 });}catch(error){
  const saved=await readServer(c,rRef).catch(()=>null);
  if(!saved?.exists()||saved.data().phase!=='finished')throw error;
 }
 return normalizeRun((await readServer(c,rRef)).data());
}
