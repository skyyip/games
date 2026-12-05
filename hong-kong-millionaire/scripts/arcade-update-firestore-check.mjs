import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {emptyWallet,walletAction,weekendKey,isWeekend} from '../src/economy.js';
import {shop,wallet,startSession,moveSession,settleSession,createRoom,joinRoom,startRoom,getRoom} from '../src/features-cloud.js';
import {sessionQuestion} from '../src/session-engine.js';
import {hkDay} from '../src/game.js';

if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
const client=uid=>({...sdk,db:env.authenticatedContext(uid).firestore()});
const wRef=(c,uid)=>sdk.doc(c.db,'hkm_wallets',uid),pRef=(c,uid)=>sdk.doc(c.db,'hkm_players',uid);
let checks=0;const check=(a,b)=>{assert.deepEqual(a,b);checks++;};
async function fixture(uid,legacy=false,extra={}){
 const c=client(uid),stamp=sdk.Timestamp.now(),w={...emptyWallet(uid,stamp),supportGift:50000,...extra};
 if(legacy){delete w.retryTicketPurchases;delete w.weekendPassPurchases;}
 await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore();await sdk.setDoc(pRef({...c,db},uid),{uid,displayName:'遊樂場測試',total:1000000,games:0,bestPrize:0,titles:[],unlocked:[],wrong:[],favourites:[],activeDay:null,lastSettledDay:null,createdAt:stamp,updatedAt:stamp});await sdk.setDoc(wRef({...c,db},uid),w);});return c;
}
function roomEdition(c,edition){
 return {...c,runTransaction:(db,callback)=>sdk.runTransaction(db,t=>callback(new Proxy(t,{get(target,key){
  if(key==='set')return (ref,value,...rest)=>target.set(ref,ref.path.startsWith('hkm_rooms/')?{...value,questionOrderEdition:edition}:value,...rest);
  const value=Reflect.get(target,key);return typeof value==='function'?value.bind(target):value;
 }})))};
}
try{
 await env.clearFirestore();const day=hkDay();
 for(const legacy of [false,true])for(const type of ['pass','retry-ticket']){
  const uid='ticket-'+type+'-'+legacy,c=await fixture(uid,legacy),initial=await wallet(c,uid),field=type==='pass'?'weekendPassPurchases':'retryTicketPurchases';
  const id=crypto.randomUUID(),next=walletAction(initial.profile,initial.wallet,{type,requestId:id}),stamp=sdk.serverTimestamp(),bad=sdk.writeBatch(c.db);
  bad.set(wRef(c,uid),{...next,[field]:2,updatedAt:stamp});bad.set(sdk.doc(c.db,'hkm_wallets',uid,'receipts',id),{uid,op:type,item:next.item,cost:next.spent-initial.wallet.spent,revision:next.revision,createdAt:stamp});await assertFails(bad.commit());checks++;
  const requestId=crypto.randomUUID(),action={type,requestId};
  const attempts=await Promise.allSettled([shop(c,uid,action),shop(client(uid),uid,action)]);assert(attempts.some(r=>r.status==='fulfilled'));checks++;
  const result=await shop(c,uid,action);check(result.wallet[field],1);
  const before=result.wallet;await shop(c,uid,action);check((await wallet(c,uid)).wallet,before);
  await assertFails(sdk.updateDoc(wRef(c,uid),{[field]:9,updatedAt:sdk.serverTimestamp()}));checks++;
 }
 const renewal=await fixture('renewal',false,{retryBoughtDay:day-1,retryTicketPurchases:7,pass:weekendKey(day)-7,weekendPassPurchases:4});
 check((await shop(renewal,'renewal',{type:'retry-ticket'})).wallet.retryTicketPurchases,8);
 check((await shop(renewal,'renewal',{type:'pass'})).wallet.weekendPassPurchases,5);
 const host=await fixture('topic-host'),guest=await fixture('topic-guest');
 for(const entryFee of [undefined,0,1000.5,NaN]){await assert.rejects(()=>createRoom(host,'topic-host',{entryFee}),/invalid-entry/);checks++;}
 await assertFails(createRoom(roomEdition(host,1),'topic-host',{topic:'photos',entryFee:1000}));checks++;
 for(const [topic,edition] of [...['all','sport','places','transport','food','cantonese','culture','nature','photos'].map(topic=>[topic,2]),...['all','sport','places'].map(topic=>[topic,1])]){
  const id=await createRoom(roomEdition(host,edition),'topic-host',{topic,entryFee:1000});
  await joinRoom(guest,'topic-guest',id);await startRoom(host,'topic-host',id);
  check((await getRoom(host,'topic-host',id)).topic,topic);
  let run=await startSession(host,'topic-host',{kind:'room',room:id});const descriptor={kind:'room',id,room:id};
  for(let index=0;index<10;index++){
   const q=sessionQuestion(run);if(topic==='photos')check(q.choiceImages.length,4);
   run=await moveSession(host,'topic-host',descriptor,{type:'answer',choice:q.answer});
   if(index<9)run=await moveSession(host,'topic-host',descriptor,{type:'next'});
  }
  if(run.phase!=='finished')run=await settleSession(host,'topic-host',descriptor);
  check([run.correct,run.phase],[10,'finished']);
 }
 if(isWeekend(day)){
  const uid='uncapped-weekend',c=await fixture(uid,false,{pass:weekendKey(day),practiceDay:day,practiceEarned:900000});
  const initial=(await wallet(c,uid)).wallet.bonus;
  for(const count of [10,15]){
   let run=await startSession(c,uid,{kind:'weekend'});const descriptor={kind:'weekend',id:run.id};
   for(let index=0;index<count;index++){
    run=await moveSession(c,uid,descriptor,{type:'answer',choice:sessionQuestion(run).answer});
    if(index<count-1)run=await moveSession(c,uid,descriptor,{type:'next'});
   }
   if(run.phase!=='finished')run=await settleSession(c,uid,descriptor);
   check(run.credit,count===10?50000:100000);
   const before=(await wallet(c,uid)).wallet;await settleSession(c,uid,descriptor);check((await wallet(c,uid)).wallet,before);
  }
  const saved=(await wallet(c,uid)).wallet;check(saved.practiceEarned,1050000);check(saved.bonus,initial+150000);check(saved.passUses,2);
 }else console.log('Weekend start flow skipped outside Hong Kong Saturday/Sunday.');
 console.log(`Arcade update Firestore: ${checks} checks passed.`);
}finally{await env.cleanup();}
