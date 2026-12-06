import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {claimDailyRound,settleDailyRound} from '../src/daily-cloud.js';
import {dailyRunId,secondRoundFields,bestDailyResults} from '../src/daily-rounds.js';
import {newRun,hkDay,questionFor,doubleOffer,seasonForDay} from '../src/game.js';
import {normalizeRun,transitionPatch} from '../src/cloud-transition.js';
import {offeredEgg} from '../src/daily-extras.js';
import {checkpointBonus,checkpointSeed} from '../src/checkpoint-bonus.js';
import {finishCheckpoint,answerWithCheckpoint} from '../src/checkpoint-cloud.js';
import {waveTwoReceiptEvents} from '../src/checkpoint-wave-two.js';
import {emptyWallet} from '../src/economy.js';
import {claimAttendance} from '../src/attendance-cloud.js';

if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
const client=uid=>({...sdk,db:env.authenticatedContext(uid).firestore()});
const ref=(c,uid,id)=>sdk.doc(c.db,'hkm_players',uid,'runs',String(id));
const read=async(c,uid,id)=>normalizeRun((await sdk.getDoc(ref(c,uid,id))).data());
let checks=0;
const check=(actual,expected)=>{assert.deepEqual(actual,expected);checks++;};
const reject=async promise=>{await assertFails(promise);checks++;};
async function player(uid){const c=client(uid),stamp=sdk.serverTimestamp();await sdk.setDoc(sdk.doc(c.db,'hkm_players',uid),{uid,displayName:'兩局測試',total:0,bestPrize:0,games:0,titles:[],unlocked:[],wrong:[],favourites:[],activeDay:null,lastSettledDay:null,createdAt:stamp,updatedAt:stamp});return c;}
async function action(c,uid,id,a){const raw=(await sdk.getDoc(ref(c,uid,id))).data();await sdk.updateDoc(ref(c,uid,id),transitionPatch(raw,a,Date.now(),sdk.serverTimestamp));return read(c,uid,id);}
async function complete(c,uid,run){
 const id=dailyRunId(run);
 for(let index=run.index;index<15;index++){
  run=await action(c,uid,id,{type:'answer',choice:questionFor(run).answer});
  const egg=offeredEgg(run);if(egg)run=await action(c,uid,id,{type:'egg-answer',choice:egg.answer});
  if(doubleOffer(run))run=await action(c,uid,id,{type:'double-choice',accept:true});
  if(index<14)run=await action(c,uid,id,{type:'next'});
 }
 return (await Promise.all([settleDailyRound(c,uid,id),settleDailyRound(client(uid),uid,id)]))[0];
}
try{
 await env.clearFirestore();const uid='two-rounds',c=await player(uid),day=hkDay();
 console.log('STEP first claim',day);const starts=await Promise.all([claimDailyRound(c,uid),claimDailyRound(client(uid),uid)]);
 check(starts.map(dailyRunId),[String(day),String(day)]);
 check(dailyRunId(await claimDailyRound(c,uid)),String(day));
 const forged={...newRun(day,Date.now(),uid),dailyRound:2,firstSeen:[],eggAllowed:true,dailyRewardsEnabled:true,eggEdition:6,dailyFeatures:true,dailyFeatureEdition:19,startedAt:sdk.serverTimestamp(),questionAt:sdk.serverTimestamp(),updatedAt:sdk.serverTimestamp()};
 await reject(sdk.setDoc(ref(c,uid,day+'_2'),forged));
 const early=sdk.writeBatch(c.db);early.set(ref(c,uid,day+'_2'),forged);early.update(sdk.doc(c.db,'hkm_players',uid),{activeRunId:day+'_2',updatedAt:sdk.serverTimestamp()});await reject(early.commit());
 console.log('STEP first complete');const first=await complete(c,uid,starts[0]);check(first.payout,2000000);
 check((await sdk.getDoc(sdk.doc(c.db,'hkm_players',uid))).data().games,1);
 console.log('STEP second claim');const next=await Promise.all([claimDailyRound(c,uid),claimDailyRound(client(uid),uid)]);check(next.map(dailyRunId),[day+'_2',day+'_2']);
 check(next[0].eggAllowed,false);
 await reject(sdk.updateDoc(ref(c,uid,day+'_2'),{eggAllowed:true,updatedAt:sdk.serverTimestamp()}));
 await reject(sdk.updateDoc(ref(c,uid,day+'_2'),{firstSeen:[],updatedAt:sdk.serverTimestamp()}));
 console.log('STEP second complete');const second=await complete(c,uid,next[0]);check(second.payout,2000000);
 const pRef=sdk.doc(c.db,'hkm_players',uid),profile=(await sdk.getDoc(pRef)).data();
 check([profile.total,profile.games,profile.dailyRewardTotal],[4000000,2,10000]);
 const season=(await sdk.getDoc(sdk.doc(c.db,'hkm_seasons',uid+'_'+seasonForDay(day)))).data();check([season.total,season.games],[4000000,2]);
 const results=(await sdk.getDocs(sdk.query(sdk.collection(c.db,'hkm_results'),sdk.where('uid','==',uid),sdk.limit(50)))).docs.map(d=>d.data());check(results.length,2);check(bestDailyResults(results).length,1);
 await Promise.all([settleDailyRound(c,uid,day),settleDailyRound(client(uid),uid,day+'_2')]);check((await sdk.getDoc(pRef)).data(),profile);
 check((await claimDailyRound(c,uid)).phase,'finished');
 await reject(sdk.setDoc(ref(c,uid,day+'_3'),{...forged,dailyRound:3}));
 const batch=sdk.writeBatch(c.db);batch.set(ref(c,uid,day+'_3'),{...forged,dailyRound:3});batch.update(pRef,{activeDay:day,activeRunId:day+'_3',updatedAt:sdk.serverTimestamp()});await reject(batch.commit());
 check((await claimAttendance(c,uid,{kind:'daily',id:day+'_2',day})).claimed,false);
 // Old first-round profiles have no activeRunId. Settle and reserve round two.
 const legacy='legacy-first',lc=await player(legacy),old={...newRun(day,Date.now(),legacy),questionOrderEdition:1};
 const create=sdk.writeBatch(lc.db),stamp=sdk.serverTimestamp();create.set(ref(lc,legacy,day),{...old,startedAt:stamp,questionAt:stamp,updatedAt:stamp});create.update(sdk.doc(lc.db,'hkm_players',legacy),{activeDay:day,updatedAt:stamp});await create.commit();
 await action(lc,legacy,day,{type:'walk'});await settleDailyRound(lc,legacy,day);
 const legacySecond=await claimDailyRound(lc,legacy);check([legacySecond.dailyRound,legacySecond.eggAllowed],[2,true]);
 await action(lc,legacy,day+'_2',{type:'walk'});await settleDailyRound(lc,legacy,day+'_2');
 check((await sdk.getDoc(sdk.doc(lc.db,'hkm_players',legacy))).data().dailyRewardTotal,5000);
 // An unfinished second round from yesterday must settle before today's quota.
 const overdueUid='overdue-second',oc=await player(overdueUid),past=day-1;
 const overdue={...newRun(past,Date.now()-86400000,overdueUid),dailyRound:2,firstSeen:[],eggAllowed:true,dailyFeatures:true,dailyFeatureEdition:19};
 const oldStamp=sdk.Timestamp.fromMillis(overdue.startedAt);
 await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore();await sdk.setDoc(ref({...oc,db},overdueUid,past+'_2'),{...overdue,startedAt:oldStamp,questionAt:oldStamp,updatedAt:oldStamp});await sdk.updateDoc(sdk.doc(db,'hkm_players',overdueUid),{activeDay:past,activeRunId:past+'_2'});});
 await assert.rejects(()=>claimDailyRound(oc,overdueUid),/unfinished-day/);checks++;
 await action(oc,overdueUid,past+'_2',{type:'timeout'});await settleDailyRound(oc,overdueUid,past+'_2');
 check(dailyRunId(await claimDailyRound(oc,overdueUid)),String(day));
 // Each round has its own checkpoint and follow-up receipt namespace.
 const cashUid='independent-cash',cc=await player(cashUid),wRef=sdk.doc(cc.db,'hkm_wallets',cashUid);
 await env.withSecurityRulesDisabled(ctx=>sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_wallets',cashUid),{...emptyWallet(cashUid,sdk.Timestamp.now()),supportGift:50000}));
 const initialCash=(await sdk.getDoc(wRef)).data().bonus;
 for(const round of [1,2]){
  let run;
  for(let n=0;n<1000;n++){
   const candidate={...newRun(day,Date.now()-120000-n*1000,cashUid),checkpointEdition:3,...(round===2?{dailyRound:2,firstSeen:[],eggAllowed:true}:{}),index:4,correct:5,phase:'reveal',outcome:'correct',questionAt:Date.now()-20000,answerAt:Date.now()-19000,chopStartedAt:Date.now()-15000,halfFor:0,phoneFor:1,audienceFor:2};
   if(checkpointBonus(candidate)==='chop'&&checkpointBonus({...candidate,index:9})==='tram'){run=candidate;break;}
  }
  assert(run,'checkpoint seed');const id=dailyRunId(run),raw={...run};
  for(const field of ['startedAt','questionAt','answerAt','updatedAt','chopStartedAt'])raw[field]=sdk.Timestamp.fromMillis(raw[field]);
  await env.withSecurityRulesDisabled(ctx=>sdk.setDoc(ref({...cc,db:ctx.firestore()},cashUid,id),raw));
  await finishCheckpoint(cc,cashUid,id,{type:'bonus-finish',kind:'chop',score:7,events:waveTwoReceiptEvents('chop',checkpointSeed(run),7)},{index:4,phase:'reveal',questionAt:run.questionAt});
  for(let index=5;index<=9;index++){
   run=await action(cc,cashUid,id,{type:'next'});
   await answerWithCheckpoint(cc,cashUid,id,{type:'answer',choice:questionFor(run).answer},Date.now(),{index,phase:'playing',questionAt:run.questionAt});
  }
  run=await read(cc,cashUid,id);check(run.chopCash,8000);
  await env.withSecurityRulesDisabled(ctx=>sdk.updateDoc(ref({...cc,db:ctx.firestore()},cashUid,id),{tramStartedAt:sdk.Timestamp.fromMillis(Date.now()-15000)}));
  const seed=checkpointSeed(run),events=[0,1,2].map(i=>({t:2999+i*3000,type:'switch',lane:(seed*31+[0,25,62][i])%2}));
  const expected={index:9,phase:'reveal',questionAt:run.questionAt},a={type:'bonus-finish',kind:'tram',score:3,events};
  await finishCheckpoint(cc,cashUid,id,a,expected);
  await finishCheckpoint(client(cashUid),cashUid,id,a,expected);
  check((await sdk.getDoc(wRef)).data().bonus,initialCash+round*24000);
 }
 check((await sdk.getDoc(sdk.doc(cc.db,'hkm_wallets',cashUid,'checkpointReceipts',day+'_2_4'))).data().runId,day+'_2');
 // Historical timeouts exercise the real generated question resolver for seasons,
 // festival fallback, both visual slots and the legacy block collision path.
 const sampled=new Set();
 for(let d=day-1;d>day-367;d--){
  const first={...newRun(d),dailyFeatures:true,dailyFeatureEdition:19};
  const questions=Array.from({length:15},(_,index)=>questionFor({...first,index}));
  const base={...first,...secondRoundFields({...first,phase:'finished',seen:questions.map(q=>q.id)})};
  for(let index=0;index<15;index++){
   const q=questionFor({...base,index});
   const category=q.choiceImages?'photo-'+index:q.id.startsWith('q')?'regular-'+Math.floor(index/3):q.category;
   const key=category+':'+new Date(d*86400000).getUTCMonth();if(sampled.has(key))continue;sampled.add(key);
   const sampleUid='question-'+sampled.size,db=client(sampleUid),stamp=sdk.Timestamp.fromMillis(d*86400000+14400000);
   const run={...base,uid:sampleUid,index,correct:index,startedAt:stamp,questionAt:stamp,updatedAt:stamp};
   await env.withSecurityRulesDisabled(ctx=>sdk.setDoc(ref({...db,db:ctx.firestore()},sampleUid,d+'_2'),run));
   await sdk.updateDoc(ref(db,sampleUid,d+'_2'),transitionPatch(run,{type:'timeout'},Date.now(),sdk.serverTimestamp));
   check((await read(db,sampleUid,d+'_2')).answers[index].qid,q.id);
  }
 }
 console.log(`Daily two-round Firestore checks passed: ${checks}`);
}finally{await env.cleanup();}
