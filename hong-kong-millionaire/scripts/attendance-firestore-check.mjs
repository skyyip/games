import {settleSession} from '../src/features-cloud.js';
import {newSession,sessionAct,sessionQuestion} from '../src/session-engine.js';
import {emptyWallet} from '../src/economy.js';
// Money and replay checks only against the local demo emulator.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {claimAttendance} from '../src/attendance-cloud.js';
import {hkDay} from '../src/game.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}}),day=hkDay();let checks=0;
const client=uid=>({...sdk,db:env.authenticatedContext(uid).firestore()});
async function seed(uid,kind,reason='wrong',{endedAt=Date.now(),phase='finished',profile={}}={}){
 const id=kind==='daily'?'':kind==='room'?'ABCDEFGH':'retry_test',room=kind==='room'?'ABCDEFGH':'',descriptor={id,kind,room,day};
 const path=kind==='daily'?['hkm_players',uid,'runs',String(day)]:kind==='room'?['hkm_rooms',room,'sessions',uid]:['hkm_players',uid,'sessions',id];
 await env.withSecurityRulesDisabled(async ctx=>{
  await sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_players',uid),{uid,total:0,bestPrize:0,games:0,dailyRewardTotal:0,attendanceDay:day-1,attendanceStreak:4,...profile});
  await sdk.setDoc(sdk.doc(ctx.firestore(),...path),{uid,id,kind,room,day,phase,reason,endedAt:sdk.Timestamp.fromMillis(endedAt)});
 });return descriptor;
}
try{
 await env.clearFirestore();
 for(const kind of ['daily','retry','weekend','room'])for(const reason of ['wrong','timeout','walk','complete']){
  const uid='attendance-'+kind+'-'+reason,d=await seed(uid,kind,reason),a=client(uid),b=client(uid);
  const result=await Promise.all([claimAttendance(a,uid,d),claimAttendance(b,uid,d)]);
  assert.equal(result.filter(r=>r.claimed).length,1);checks++;
  for(const r of result){assert.equal(r.profile.dailyRewardTotal,55000);assert.equal(r.profile.attendanceStreak,5);assert.equal(r.profile.games,0);assert.equal(r.profile.total,0);checks+=4;}
  assert.equal((await claimAttendance(a,uid,d)).profile.dailyRewardTotal,55000);checks++;
  await assertFails(sdk.deleteDoc(sdk.doc(a.db,'hkm_players',uid,'attendance',String(day))));checks++;
 }
 for(const [name,options]of [['unfinished',{phase:'playing'}],['yesterday',{endedAt:Date.now()-86400000}]]){
  const uid='attendance-'+name,d=await seed(uid,'retry','wrong',options);await assert.rejects(claimAttendance(client(uid),uid,d),/attendance-not-ready/);checks++;
 }
 const cross='attendance-cross-mode',daily=await seed(cross,'daily'),retry=await seed(cross,'retry');
 const concurrent=await Promise.all([claimAttendance(client(cross),cross,daily),claimAttendance(client(cross),cross,retry)]);
 assert.equal(concurrent.filter(r=>r.claimed).length,1);assert(concurrent.every(r=>r.profile.dailyRewardTotal===55000));checks+=2;
 const uid='attendance-forged',d=await seed(uid,'retry'),a=client(uid),ref=sdk.doc(a.db,'hkm_players',uid),receipt=sdk.doc(a.db,'hkm_players',uid,'attendance',String(day));
 for(const patch of [{amount:5001},{attendanceReward:100000},{total:1000000},{attendanceStreak:99},{dailyRewardTotal:1000000}]){
  const {amount=5000,attendanceReward=50000,...fields}=patch,stamp=sdk.serverTimestamp(),batch=sdk.writeBatch(a.db);
  batch.update(ref,{attendanceDay:day,attendanceStreak:5,dailyRewardTotal:amount+attendanceReward,updatedAt:stamp,...fields});
  batch.set(receipt,{uid,day,kind:d.kind,runId:d.id,runDay:day,room:'',amount,attendanceReward,createdAt:stamp});
  await assertFails(batch.commit());checks++;
 }
 const original=await claimAttendance(a,uid,d);assert.equal(original.profile.dailyRewardTotal,55000);checks++;
 await assertFails(sdk.getDoc(sdk.doc(client('intruder').db,'hkm_players',uid,'attendance',String(day))));checks++;
 const legacy='attendance-already-full',legacyRun=await seed(legacy,'daily','complete',{profile:{attendanceDay:day,attendanceStreak:5,dailyRewardTotal:50000}});
 assert.equal((await claimAttendance(client(legacy),legacy,legacyRun)).profile.dailyRewardTotal,55000);checks++;
 const autoUid='attendance-auto-settlement',autoId='retry_auto_attendance',start=Date.now()-1000;
 let live=newSession({id:autoId,uid:autoUid,kind:'retry',seed:1234},start);
 live=sessionAct(live,{type:'answer',choice:(sessionQuestion(live).answer+1)%4},start+300);
 const raw={...live,...Object.fromEntries(['startedAt','questionAt','answerAt','updatedAt'].map(k=>[k,sdk.Timestamp.fromMillis(live[k])])),answers:Object.fromEntries(Object.entries(live.answers).map(([k,a])=>[k,{...a,startedAt:sdk.Timestamp.fromMillis(a.startedAt),answeredAt:sdk.Timestamp.fromMillis(a.answeredAt)}]))};
 await env.withSecurityRulesDisabled(async ctx=>{
  await sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_players',autoUid),{uid:autoUid,total:0,games:0});
  await sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_players',autoUid,'sessions',autoId),raw);
  await sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_wallets',autoUid),{...emptyWallet(autoUid,sdk.Timestamp.fromMillis(start)),activeSession:autoId,activeKind:'retry'});
 });
 const auto=client(autoUid),finished=await settleSession(auto,autoUid,{id:autoId,kind:'retry',room:''});assert.equal(finished.phase,'finished');
 assert.equal((await sdk.getDoc(sdk.doc(auto.db,'hkm_players',autoUid))).data().dailyRewardTotal,5000);
 assert((await sdk.getDoc(sdk.doc(auto.db,'hkm_players',autoUid,'attendance',String(day)))).exists());checks+=3;
 console.log('Attendance Firestore: '+checks+' checks passed: four modes, four outcomes, concurrent devices, replay, old-day rejection, forged amounts and existing full-attendance credit.');
}finally{await env.cleanup();}
