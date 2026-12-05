// Local official emulator only. Tests generated production authorization rules.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {newRun,hkDay,dayEnd} from '../src/game.js';
import {checkpointBonus,checkpointSeed} from '../src/checkpoint-bonus.js';
import {checkpointEvaluation} from '../src/checkpoint-games.js';
import {emptyWallet} from '../src/economy.js';
import {transitionPatch} from '../src/cloud-transition.js';
import {checkpointReward,checkpointReceiptId,finishCheckpoint,checkpointClock} from '../src/checkpoint-cloud.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
let checks=0;const yes=async p=>{const v=await assertSucceeds(p);checks++;return v;},no=async p=>{await assertFails(p);checks++;};
const client=uid=>({...sdk,db:env.authenticatedContext(uid).firestore()});
const runRef=(c,uid,day)=>sdk.doc(c.db,'hkm_players',uid,'runs',String(day)),walletRef=(c,uid)=>sdk.doc(c.db,'hkm_wallets',uid);
async function fixture(uid,kind,{used=false,index=4,dayOffset=0,startedAt=null}={}){
 const now=Date.now(),day=hkDay(now)+dayOffset;let run;
 for(let n=0;n<100;n++){const candidate={...newRun(day,now-120000-n*1000,uid),checkpointEdition:2,phase:'reveal',index,correct:index+1,outcome:'correct',answerAt:now-30000,questionAt:now-31000,[kind+'StartedAt']:startedAt??(dayOffset?dayEnd(day)-11000:now-20000),...(used?{halfFor:0,phoneFor:1}:{} )};if(checkpointBonus(candidate)===kind){run=candidate;break;}}
 if(!run)throw Error('offer fixture');
 const c=client(uid),stamp=sdk.Timestamp.fromMillis(now-200000),w={...emptyWallet(uid,stamp),supportGift:50000};
 await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore(),r={...run};for(const k of ['startedAt','updatedAt','questionAt','answerAt',kind+'StartedAt'])r[k]=sdk.Timestamp.fromMillis(r[k]);await sdk.setDoc(sdk.doc(db,'hkm_players',uid),{uid,displayName:'Checkpoint',total:0,bestPrize:0,games:0,titles:[],unlocked:[],wrong:[],favourites:[],activeDay:day,lastSettledDay:null,createdAt:stamp,updatedAt:stamp});await sdk.setDoc(sdk.doc(db,'hkm_players',uid,'runs',String(day)),r);await sdk.setDoc(sdk.doc(db,'hkm_wallets',uid),w);});return {c,run,w};
}
function winEvents(kind,seed){
 if(kind==='scale'){for(let t=0;t<6000;t++)if(checkpointEvaluation(kind,seed,[{t,type:'stop'}],t).score)return [{t,type:'stop'}];}
 if(kind==='fish')return Array.from({length:20},(_,id)=>({t:Math.floor(id/2)*900,type:'pick',id})).filter(e=>e.id%5!==4).slice(0,12);
 if(kind==='tram')return checkpointEvaluation(kind,seed,[],10000).departures.map(({at,lane})=>({t:at-100,type:'switch',lane}));
 if(kind==='bun')return Array.from({length:90},(_,n)=>({t:n*100,type:'climb'}));
}
async function batch(f,action,mutate=()=>{}){
 const raw=(await sdk.getDoc(runRef(f.c,f.run.uid,f.run.day))).data(),old={...f.run},patch=transitionPatch(raw,action,Date.now(),sdk.serverTimestamp),next={...old,...patch},reward=checkpointReward(old,next,f.w,old.uid,sdk.serverTimestamp());
 mutate({patch,reward});const b=sdk.writeBatch(f.c.db);b.update(runRef(f.c,old.uid,old.day),patch);b.update(walletRef(f.c,old.uid),reward.wallet);b.set(sdk.doc(f.c.db,'hkm_wallets',old.uid,'checkpointReceipts',checkpointReceiptId(old.day,old.index)),reward.receipt);return b.commit();
}
try{
 await env.clearFirestore();
 for(const kind of ['scale','tram','fish','bun']){
  const f=await fixture('cp-'+kind,kind,{used:true}),events=winEvents(kind,checkpointSeed(f.run)),score=checkpointEvaluation(kind,checkpointSeed(f.run),events,10000).score,action={type:'bonus-finish',kind,events,score};
  await no(batch(f,action,({reward})=>{reward.wallet.bonus++;}));
  await no(batch(f,action,({reward})=>{reward.receipt.amount++;}));
  await no(batch(f,action,({patch})=>{patch[kind+'Score']=kind==='bun'?40:99;}));
  await yes(batch(f,action,({reward})=>{if(kind==='scale')delete reward.receipt.card;}));
  const saved=(await sdk.getDoc(walletRef(f.c,f.run.uid))).data();assert.equal(saved.bonus,f.w.bonus+(kind==='bun'?score*200:8000));checks++;
  if(['scale','tram'].includes(kind)){const r=(await sdk.getDoc(runRef(f.c,f.run.uid,f.run.day))).data();assert.ok(r.checkpointRestoredLife);assert.equal(r[r.checkpointRestoredLife],-1);checks+=2;}
  await yes(finishCheckpoint(f.c,f.run.uid,f.run.day,action));assert.deepEqual((await sdk.getDoc(walletRef(f.c,f.run.uid))).data(),saved);checks++;
  await no(sdk.updateDoc(sdk.doc(f.c.db,'hkm_wallets',f.run.uid,'checkpointReceipts',checkpointReceiptId(f.run.day,f.run.index)),{amount:16000}));
 }
 // An in-flight checkpoint cannot be skipped by a stale second device.
 for(const resultFirst of [false,true]){
  const f=await fixture('cp-race-'+resultFirst,'fish'),expected={index:4,phase:'reveal',questionAt:f.run.questionAt},action={type:'bonus-finish',kind:'fish',score:12,events:winEvents('fish',checkpointSeed(f.run))};
  const advance={phase:'playing',index:5,timeMs:1000,questionAt:sdk.serverTimestamp(),answerAt:null,outcome:'',choice:-1,updatedAt:sdk.serverTimestamp()};
  if(!resultFirst)await no(sdk.updateDoc(runRef(f.c,f.run.uid,f.run.day),advance));
  await yes(finishCheckpoint(f.c,f.run.uid,f.run.day,action,expected));
  await yes(sdk.updateDoc(runRef(f.c,f.run.uid,f.run.day),advance));
  const saved=(await sdk.getDoc(walletRef(f.c,f.run.uid))).data();
  await yes(finishCheckpoint(f.c,f.run.uid,f.run.day,action,expected));assert.deepEqual((await sdk.getDoc(walletRef(f.c,f.run.uid))).data(),saved);checks++;
 }
 // A completed pre-midnight attempt can reconcile on its original day ledger.
 for(const kind of ['bun','tram','fish','scale']){
  const f=await fixture('cp-old-'+kind,kind,{used:true,dayOffset:-1}),events=winEvents(kind,checkpointSeed(f.run)),score=checkpointEvaluation(kind,checkpointSeed(f.run),events,10000).score;
  await yes(finishCheckpoint(f.c,f.run.uid,f.run.day,{type:'bonus-finish',kind,score,events},{index:4,phase:'reveal',questionAt:f.run.questionAt}));
  const receipt=(await sdk.getDoc(sdk.doc(f.c.db,'hkm_wallets',f.run.uid,'checkpointReceipts',checkpointReceiptId(f.run.day,4)))).data();assert.equal(receipt.kind,kind);assert.equal(receipt.day,f.run.day);assert.equal((await sdk.getDoc(walletRef(f.c,f.run.uid))).data().bonus,f.w.bonus+receipt.amount);checks+=3;
 }
 const scaleStop=await fixture('cp-old-scale-stop','scale',{dayOffset:-1,startedAt:dayEnd(hkDay()-1)-1000}),stopEvents=[{t:500,type:'stop'}],stopScore=checkpointEvaluation('scale',checkpointSeed(scaleStop.run),stopEvents,500).score;
 await yes(finishCheckpoint(scaleStop.c,scaleStop.run.uid,scaleStop.run.day,{type:'bonus-finish',kind:'scale',score:stopScore,events:stopEvents}));
 await no(sdk.updateDoc(runRef(scaleStop.c,scaleStop.run.uid,scaleStop.run.day),{checkpointClockAt:sdk.serverTimestamp(),updatedAt:sdk.serverTimestamp()}));
 const late=await fixture('cp-too-late','fish',{dayOffset:-1,startedAt:dayEnd(hkDay()-1)-9999});
 await assert.rejects(finishCheckpoint(late.c,late.run.uid,late.run.day,{type:'bonus-finish',kind:'fish',score:0,events:[]}),/bonus-unavailable/);checks++;
 const latePatch={fishScore:0,fishEvents:[],updatedAt:sdk.serverTimestamp()},lateReward=checkpointReward(late.run,{...late.run,...latePatch},late.w,late.run.uid,sdk.serverTimestamp()),lateBatch=sdk.writeBatch(late.c.db);lateBatch.update(runRef(late.c,late.run.uid,late.run.day),latePatch);lateBatch.update(walletRef(late.c,late.run.uid),lateReward.wallet);lateBatch.set(sdk.doc(late.c.db,'hkm_wallets',late.run.uid,'checkpointReceipts',checkpointReceiptId(late.run.day,4)),lateReward.receipt);await no(lateBatch.commit());
 // Only the owner may touch the server clock, and only while this offer is unresolved.
 for(const kind of ['lemon','street','bun','tram','fish','scale']){
  const f=await fixture('cp-clock-'+kind,kind),stamp=await yes(checkpointClock(f.c,f.run.uid,f.run.day));assert.ok(Number.isFinite(stamp));checks++;
  await no(sdk.updateDoc(runRef(f.c,f.run.uid,f.run.day),{checkpointClockAt:sdk.Timestamp.fromMillis(1),updatedAt:sdk.serverTimestamp()}));
  await no(sdk.updateDoc(runRef(client('outsider'),f.run.uid,f.run.day),{checkpointClockAt:sdk.serverTimestamp(),updatedAt:sdk.serverTimestamp()}));
  await no(sdk.updateDoc(runRef(f.c,f.run.uid,f.run.day),{checkpointClockAt:sdk.serverTimestamp(),bonusTimeFor:5,updatedAt:sdk.serverTimestamp()}));
 }
 const unopened=await fixture('cp-clock-unopened','fish');
 await env.withSecurityRulesDisabled(async ctx=>{await sdk.updateDoc(sdk.doc(ctx.firestore(),'hkm_players',unopened.run.uid,'runs',String(unopened.run.day)),{fishStartedAt:sdk.deleteField()});});
 await yes(sdk.updateDoc(runRef(unopened.c,unopened.run.uid,unopened.run.day),{checkpointClockAt:sdk.serverTimestamp(),updatedAt:sdk.serverTimestamp()}));
 const f=await fixture('cp-forge','scale'),events=winEvents('scale',checkpointSeed(f.run)),action={type:'bonus-finish',kind:'scale',score:1,events};
 await no(batch(f,action,({patch})=>{patch.halfFor=-1;patch.checkpointRestoredLife='halfFor';}));
 const patch=transitionPatch((await sdk.getDoc(runRef(f.c,f.run.uid,f.run.day))).data(),action,Date.now(),sdk.serverTimestamp);await no(sdk.updateDoc(runRef(f.c,f.run.uid,f.run.day),patch));
 await no(sdk.updateDoc(walletRef(f.c,f.run.uid),{bonus:18000,revision:1,op:'checkpoint',item:checkpointReceiptId(f.run.day,4),updatedAt:sdk.serverTimestamp()}));
 await no(sdk.getDoc(runRef(client('outsider'),f.run.uid,f.run.day)));
 console.log('Checkpoint Firestore: '+checks+' checks passed.');
}finally{await env.cleanup();}
