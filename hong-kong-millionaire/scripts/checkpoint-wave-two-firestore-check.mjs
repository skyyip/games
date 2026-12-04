import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {newRun,hkDay,dayEnd,questionFor} from '../src/game.js';
import {checkpointBonus,checkpointSeed,restoredLife} from '../src/checkpoint-bonus.js';
import {waveTwoReceiptEvents} from '../src/checkpoint-wave-two.js';
import {emptyWallet} from '../src/economy.js';
import {transitionPatch} from '../src/cloud-transition.js';
import {checkpointReward,checkpointReceiptId,finishCheckpoint,answerWithCheckpoint} from '../src/checkpoint-cloud.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
let checks=0;const yes=async p=>{const v=await assertSucceeds(p);checks++;return v;},no=async p=>{await assertFails(p);checks++;};
const client=uid=>({...sdk,db:env.authenticatedContext(uid).firestore()});
const rRef=f=>sdk.doc(f.c.db,'hkm_players',f.run.uid,'runs',String(f.run.day)),wRef=f=>sdk.doc(f.c.db,'hkm_wallets',f.run.uid);
async function fixture(uid,kind,{score,owned=[],dayOffset=0,index=4,edition=3,extra={}}={}){
 const now=Date.now(),day=hkDay(now)+dayOffset;let run;
 for(let n=0;n<200;n++){const r={...newRun(day,now-120000-n*1000,uid),checkpointEdition:edition,dailyFeatures:true,dailyFeatureEdition:19,phase:'reveal',index,correct:index+1,outcome:'correct',answerAt:now-30000,questionAt:now-31000,[kind+'StartedAt']:dayOffset?dayEnd(day)-11000:now-20000,halfFor:0,phoneFor:1,audienceFor:2,...extra};if(checkpointBonus(r)===kind){run=r;break;}}
 if(!run)throw Error('offer fixture');
 const c=client(uid),stamp=sdk.Timestamp.fromMillis(now-200000),w={...emptyWallet(uid,stamp),owned,supportGift:50000};
 await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore(),raw={...run};for(const k of ['startedAt','updatedAt','questionAt','answerAt',kind+'StartedAt'])raw[k]=sdk.Timestamp.fromMillis(raw[k]);await sdk.setDoc(sdk.doc(db,'hkm_players',uid),{uid,displayName:'Checkpoint',total:0,bestPrize:0,games:0,titles:[],unlocked:[],wrong:[],favourites:[],activeDay:day,lastSettledDay:null,createdAt:stamp,updatedAt:stamp});await sdk.setDoc(sdk.doc(db,'hkm_players',uid,'runs',String(day)),raw);await sdk.setDoc(sdk.doc(db,'hkm_wallets',uid),w);});
 const events=waveTwoReceiptEvents(kind,checkpointSeed(run),score??({dimsum:8,chop:7,beat:8,dragon:12}[kind]));return {c,run,w,action:{type:'bonus-finish',kind,events,score:score??({dimsum:8,chop:7,beat:8,dragon:12}[kind])}};
}
async function batch(f,mutate=()=>{}){
 const raw=(await sdk.getDoc(rRef(f))).data(),patch=transitionPatch(raw,f.action,Date.now(),sdk.serverTimestamp),reward=checkpointReward(f.run,{...f.run,...patch},f.w,f.run.uid,sdk.serverTimestamp());
 mutate({patch,reward});const b=sdk.writeBatch(f.c.db);b.update(rRef(f),patch);b.update(wRef(f),reward.wallet);b.set(sdk.doc(f.c.db,'hkm_wallets',f.run.uid,'checkpointReceipts',checkpointReceiptId(f.run.day,f.run.index)),reward.receipt);return b.commit();
}
const expected=f=>({index:f.run.index,phase:f.run.phase,questionAt:f.run.questionAt});
async function readRun(f){return (await sdk.getDoc(rRef(f))).data();}
async function answerFixture(uid,extra={}){
 const f=await fixture(uid,'chop',{extra});await yes(finishCheckpoint(f.c,uid,f.run.day,f.action,expected(f)));
 const raw=await readRun(f),patch=transitionPatch(raw,{type:'next'},Date.now(),sdk.serverTimestamp);await yes(sdk.updateDoc(rRef(f),patch));return f;
}
async function answer(f,choice){const raw=await readRun(f),e={index:raw.index,phase:raw.phase,questionAt:raw.questionAt.toMillis()};await yes(answerWithCheckpoint(f.c,f.run.uid,f.run.day,{type:'answer',choice},Date.now(),e));return e;}
try{
 await env.clearFirestore();
 for(const kind of ['dimsum','chop','beat','dragon'])for(const score of [0,{dimsum:6,chop:7,beat:8,dragon:12}[kind]]){
  const f=await fixture('wave2-'+kind+'-'+score,kind,{score});
  await no(batch(f,({reward})=>{reward.wallet.bonus++;}));
  await no(batch(f,({patch})=>{patch[kind+'Events']=[{t:0,type:'forged'}];}));
  await no(batch(f,({reward})=>{reward.receipt.card=!reward.receipt.card;}));
  await yes(batch(f));const wallet=(await sdk.getDoc(wRef(f))).data(),saved=await readRun(f);assert.equal(wallet.bonus,f.w.bonus+(score?8000:0));checks++;
  if(kind==='dragon'){assert.equal(wallet.owned.includes('card-fire-dragon'),score===12);checks++;}
  if(kind==='chop'&&score){assert.equal(saved.chopBonusFrom,5);checks++;}
  if(kind==='beat'&&score){assert.equal(saved[saved.checkpointRestoredLife],-1);checks++;}
  await yes(finishCheckpoint(f.c,f.run.uid,f.run.day,f.action,expected(f)));assert.deepEqual((await sdk.getDoc(wRef(f))).data(),wallet);checks++;
 }
 for(const kind of ['dimsum','chop','beat','dragon']){
  const f=await fixture('wave2-old-'+kind,kind,{dayOffset:-1});await yes(finishCheckpoint(f.c,f.run.uid,f.run.day,f.action,expected(f)));
 }
 const repeat=await fixture('wave2-dragon-repeat','dragon',{owned:['card-fire-dragon']});await yes(batch(repeat));assert.deepEqual((await sdk.getDoc(wRef(repeat))).data().owned,['card-fire-dragon']);checks++;
 const beat=await fixture('wave2-beat-cap','beat',{extra:{checkpointRestoredLife:'halfFor'}});await yes(batch(beat));assert.equal((await readRun(beat)).halfFor,0);checks++;
 // Full two-question credit, deterministic original-index replay after advancement.
 console.log('STEP production answers');const f=await answerFixture('wave2-answer');let raw=await readRun(f);const initialBonus=(await sdk.getDoc(wRef(f))).data().bonus;
 const e=await answer(f,questionFor(raw).answer);assert.equal((await readRun(f)).chopCash,4000);checks++;
 await yes(answerWithCheckpoint(f.c,f.run.uid,f.run.day,{type:'answer',choice:questionFor(raw).answer},Date.now(),e));
 raw=await readRun(f);await yes(sdk.updateDoc(rRef(f),transitionPatch(raw,{type:'next'},Date.now(),sdk.serverTimestamp)));
 await yes(answerWithCheckpoint(f.c,f.run.uid,f.run.day,{type:'answer',choice:questionFor(raw).answer},Date.now(),e));assert.equal((await readRun(f)).phase,'playing');checks++;
 raw=await readRun(f);await answer(f,questionFor(raw).answer);assert.equal((await readRun(f)).chopCash,8000);assert.equal((await sdk.getDoc(wRef(f))).data().bonus,initialBonus+8000);checks+=2;
 const receipt=sdk.doc(f.c.db,'hkm_wallets',f.run.uid,'chopAnswerReceipts',f.run.day+'_5');await no(sdk.updateDoc(receipt,{amount:8000}));
 // A valid correct answer cannot bypass its atomic wallet/receipt; forged main-answer evidence still fails.
 console.log('STEP forgery');const forged=await answerFixture('wave2-answer-forged');raw=await readRun(forged);const p=transitionPatch(raw,{type:'answer',choice:questionFor(raw).answer},Date.now(),sdk.serverTimestamp);await no(sdk.updateDoc(rRef(forged),p));
 const b=sdk.writeBatch(forged.c.db),stamp=sdk.serverTimestamp(),w=(await sdk.getDoc(wRef(forged))).data();b.update(rRef(forged),{...p,outcome:'correct',choice:(questionFor(raw).answer+1)%4});b.update(wRef(forged),{bonus:w.bonus+4000,revision:w.revision+1,op:'chop-answer',item:raw.day+'_5',updatedAt:stamp});b.set(sdk.doc(forged.c.db,'hkm_wallets',raw.uid,'chopAnswerReceipts',raw.day+'_5'),{uid:raw.uid,day:raw.day,index:5,qid:p['answers.5'].qid,amount:4000,revision:w.revision+1,createdAt:stamp});await no(b.commit());
 console.log('STEP forfeits');for(const type of ['wrong','timeout','walk']){const x=await answerFixture('wave2-forfeit-'+type);raw=await readRun(x);const before=(await sdk.getDoc(wRef(x))).data().bonus;if(type==='wrong')await answer(x,(questionFor(raw).answer+1)%4);else{if(type==='timeout')await env.withSecurityRulesDisabled(async ctx=>sdk.updateDoc(sdk.doc(ctx.firestore(),'hkm_players',raw.uid,'runs',String(raw.day)),{questionAt:sdk.Timestamp.fromMillis(Date.now()-40000)}));raw=await readRun(x);await yes(sdk.updateDoc(rRef(x),transitionPatch(raw,{type},Date.now(),sdk.serverTimestamp)));}assert.equal((await readRun(x)).chopCash??0,0);assert.equal((await sdk.getDoc(wRef(x))).data().bonus,before);checks+=2;}
 // Two devices submit the same original answer concurrently; one receipt wins.
 console.log('STEP race');const race=await answerFixture('wave2-answer-race');raw=await readRun(race);const raceExpected={index:raw.index,phase:raw.phase,questionAt:raw.questionAt.toMillis()},raceAction={type:'answer',choice:questionFor(raw).answer},raceBefore=(await sdk.getDoc(wRef(race))).data().bonus;
 await yes(Promise.all([answerWithCheckpoint(race.c,raw.uid,raw.day,raceAction,Date.now(),raceExpected),answerWithCheckpoint(client(raw.uid),raw.uid,raw.day,raceAction,Date.now(),raceExpected)]));assert.equal((await sdk.getDoc(wRef(race))).data().bonus,raceBefore+4000);checks++;
 // The Q10 perk uses Q11/Q12 positions and stays fixed under Double.
 const late=await fixture('wave2-q10-chop','chop',{index:9,extra:{doubleMode:true,dimsumScore:6}});await yes(finishCheckpoint(late.c,late.run.uid,late.run.day,late.action,expected(late)));
 for(let n=0;n<2;n++){raw=await readRun(late);await yes(sdk.updateDoc(rRef(late),transitionPatch(raw,{type:'next'},Date.now(),sdk.serverTimestamp)));raw=await readRun(late);await answer(late,questionFor(raw).answer);}
 assert.equal((await readRun(late)).chopCash,8000);checks++;
 // Dim-sum and street use one removal slot, with 50:50 excluded in both orders.
 const remove=await fixture('wave2-removal','dimsum',{index:9,score:8,extra:{doubleMode:false}});await yes(finishCheckpoint(remove.c,remove.run.uid,remove.run.day,remove.action,expected(remove)));raw=await readRun(remove);await yes(sdk.updateDoc(rRef(remove),transitionPatch(raw,{type:'next'},Date.now(),sdk.serverTimestamp)));raw=await readRun(remove);await yes(sdk.updateDoc(rRef(remove),transitionPatch(raw,{type:'bonus-use',kind:'remove'},Date.now(),sdk.serverTimestamp)));await no(sdk.updateDoc(rRef(remove),{halfFor:10,updatedAt:sdk.serverTimestamp()}));await no(sdk.updateDoc(rRef(remove),{bonusRemoveFor:11,updatedAt:sdk.serverTimestamp()}));
 const half=await fixture('wave2-half-first','dimsum',{index:9,score:8});await yes(finishCheckpoint(half.c,half.run.uid,half.run.day,half.action,expected(half)));raw=await readRun(half);await yes(sdk.updateDoc(rRef(half),transitionPatch(raw,{type:'next'},Date.now(),sdk.serverTimestamp)));raw=await readRun(half);await env.withSecurityRulesDisabled(async ctx=>sdk.updateDoc(sdk.doc(ctx.firestore(),'hkm_players',raw.uid,'runs',String(raw.day)),{halfFor:10}));await no(sdk.updateDoc(rRef(half),{bonusRemoveFor:10,bonusRemovedChoice:(questionFor(raw).answer+1)%4,updatedAt:sdk.serverTimestamp()}));
 // Ordinary answer has no wallet dependency.
 console.log('STEP ordinary');const ordinary=await answerFixture('wave2-ordinary');await env.withSecurityRulesDisabled(async ctx=>sdk.updateDoc(sdk.doc(ctx.firestore(),'hkm_players',ordinary.run.uid,'runs',String(ordinary.run.day)),{chopBonusFrom:10}));raw=await readRun(ordinary);await answer(ordinary,questionFor(raw).answer);assert.equal((await readRun(ordinary)).chopCash??0,0);checks++;
 console.log('Wave-two Firestore: '+checks+' checks passed.');
}finally{await env.cleanup();}
