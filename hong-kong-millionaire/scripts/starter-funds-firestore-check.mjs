// Local official Firestore Emulator; never connects to a production project.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {emptyWallet,STARTER_FUNDS,SUPPORT_GIFT} from '../src/economy.js';
import {wallet,shop} from '../src/features-cloud.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
let checks=0;
const ok=async p=>{const v=await assertSucceeds(p);checks++;return v;},no=async p=>{await assertFails(p);checks++;};
const client=uid=>({...sdk,db:env.authenticatedContext(uid).firestore()}),ref=(c,uid)=>sdk.doc(c.db,'hkm_wallets',uid);
async function player(uid){await env.withSecurityRulesDisabled(async ctx=>{const stamp=sdk.Timestamp.fromMillis(0);await sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_players',uid),{uid,displayName:'啟動金測試',total:0,bestPrize:0,games:0,titles:[],unlocked:[],wrong:[],favourites:[],activeDay:null,lastSettledDay:null,createdAt:stamp,updatedAt:stamp});});}
try{
 await env.clearFirestore();const uid='starter',a=client(uid),b=client(uid);await player(uid);
 // Both devices observe a missing wallet; the transaction must still mint once.
 const states=await ok(Promise.all([wallet(a,uid),wallet(b,uid)]));
 for(const state of states){assert.equal(state.balance,STARTER_FUNDS+SUPPORT_GIFT);assert.equal(state.wallet.bonus,STARTER_FUNDS);assert.equal(state.profile.total,0);assert.equal(state.profile.games,0);checks+=4;}
 const original=states[0].wallet;assert.deepEqual((await ok(wallet(client(uid),uid))).wallet,original);checks++;
 const requestId=crypto.randomUUID(),paid=await ok(shop(a,uid,{type:'draw',requestId}));assert.equal(paid.balance,50000);assert.equal(paid.wallet.draws,1);assert.equal(paid.profile.total,0);checks+=3;
 assert.deepEqual((await ok(shop(b,uid,{type:'draw',requestId}))).wallet,paid.wallet);checks++;
 for(let i=0;i<5;i++)await ok(shop(a,uid,{type:'draw',requestId:crypto.randomUUID()}));
 assert.equal((await ok(wallet(client(uid),uid))).balance,0);checks++;
 const latest=(await sdk.getDoc(ref(a,uid))).data(),grant=(amount)=>({supportGift:amount,op:'support-gift',item:'',revision:latest.revision+1,updatedAt:sdk.serverTimestamp()});
 await no(sdk.updateDoc(ref(a,uid),grant(50000)));
 await no(sdk.updateDoc(ref(a,uid),grant(100000)));
 await no(sdk.updateDoc(ref(a,uid),grant(sdk.deleteField())));
 await assert.rejects(shop(b,uid,{type:'draw',requestId:crypto.randomUUID()}),/insufficient-balance/);checks++;
 await no(sdk.deleteDoc(ref(a,uid)));await no(sdk.updateDoc(ref(a,uid),{bonus:20000,updatedAt:sdk.serverTimestamp()}));
 await no(sdk.setDoc(ref(a,uid),emptyWallet(uid,sdk.serverTimestamp())));
 const fresh='forged-starter',c=client(fresh);await player(fresh);
 for(const bonus of [0,-1,10001,20000])await no(sdk.setDoc(ref(c,fresh),{...emptyWallet(fresh,sdk.serverTimestamp()),bonus}));
 await no(sdk.setDoc(ref(a,fresh),emptyWallet(fresh,sdk.serverTimestamp())));
 await ok(sdk.setDoc(ref(c,fresh),emptyWallet(fresh,sdk.serverTimestamp())));
 await no(sdk.setDoc(ref(client('no-player'),'no-player'),emptyWallet('no-player',sdk.serverTimestamp())));
 // Existing zero-bonus wallets receive the campaign gift without changing earned funds.
 const old='legacy-starter';await player(old);await env.withSecurityRulesDisabled(ctx=>sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_wallets',old),{...emptyWallet(old,sdk.Timestamp.fromMillis(0)),bonus:0}));
 const legacy=await ok(wallet(client(old),old));assert.equal(legacy.balance,SUPPORT_GIFT);assert.equal(legacy.wallet.bonus,0);assert.equal(legacy.wallet.supportGift,SUPPORT_GIFT);checks+=3;
 assert.deepEqual((await ok(wallet(client(old),old))).wallet,legacy.wallet);checks++;
 // Grant rules reject forged amounts, mixed wallet changes and another player's writes.
 const forged='forged-gift';await player(forged);const f=client(forged);
 await ok(sdk.setDoc(ref(f,forged),emptyWallet(forged,sdk.serverTimestamp())));
 const patch=amount=>({supportGift:amount,revision:1,op:'support-gift',item:'',updatedAt:sdk.serverTimestamp()});
 for(const amount of [0,-1,49999,50001,100000,'50000'])await no(sdk.updateDoc(ref(f,forged),patch(amount)));
 await no(sdk.updateDoc(ref(f,forged),{...patch(SUPPORT_GIFT),bonus:20000}));
 await no(sdk.updateDoc(ref(f,forged),{...patch(SUPPORT_GIFT),spent:1}));
 await no(sdk.updateDoc(ref(a,forged),patch(SUPPORT_GIFT)));
 await ok(sdk.updateDoc(ref(f,forged),patch(SUPPORT_GIFT)));
 assert.equal((await ok(wallet(f,forged))).balance,STARTER_FUNDS+SUPPORT_GIFT);checks++;
 console.log('Starter funds Firestore: '+checks+' checks passed: concurrent devices, reconnect, zero leaderboard credit, six free draws, receipt replay, forged amounts, deletion/reset and legacy gift, protected campaign field and forged gift rejection.');
}finally{await env.cleanup();}
