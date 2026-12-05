// Exercise current ticket prices against the local rules, including forged discount quotes.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {emptyWallet,walletAction,retryPrice,weekendPassPrice,SUPPORT_GIFT} from '../src/economy.js';
import {shop} from '../src/features-cloud.js';
import {hkDay} from '../src/game.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
try{
 let checks=0;
 for(const type of ['pass','retry-ticket']){
  const uid='discount-'+type,day=hkDay(),price=type==='pass'?weekendPassPrice(day):retryPrice(day),profile={uid,total:1000000,games:0};
  const initial={...emptyWallet(uid,sdk.Timestamp.fromMillis(0)),supportGift:SUPPORT_GIFT};
  await env.withSecurityRulesDisabled(async ctx=>{await sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_players',uid),profile);await sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_wallets',uid),initial);});
  const c={...sdk,db:env.authenticatedContext(uid).firestore()},ref=sdk.doc(c.db,'hkm_wallets',uid);
  for(const adjustment of [-10000,10000]){
   const requestId=crypto.randomUUID(),next=walletAction(profile,initial,{type,day,price,requestId},day),stamp=sdk.serverTimestamp(),batch=sdk.writeBatch(c.db);
   next.spent+=adjustment;
   batch.set(ref,{...next,updatedAt:stamp});
   batch.set(sdk.doc(c.db,'hkm_wallets',uid,'receipts',requestId),{uid,op:type,item:next.item,cost:next.spent,revision:next.revision,createdAt:stamp});
   await assertFails(batch.commit());checks++;
  }
  const requestId=crypto.randomUUID(),result=await assertSucceeds(shop(c,uid,{type,day,price,requestId}));
  assert.equal(result.wallet.spent,price);assert.equal(result.balance,1000000+10000+SUPPORT_GIFT-price);checks+=3;
  assert.equal((await shop(c,uid,{type,day,price,requestId})).wallet.spent,price);checks++;
 }
 console.log('Ticket discounts Firestore: '+checks+' checks passed: independent prices, exact debits, forged quotes and receipt replay.');
}finally{await env.cleanup();}
