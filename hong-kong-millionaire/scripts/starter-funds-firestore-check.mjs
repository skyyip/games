// Local official Firestore Emulator; never connects to a production project.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {emptyWallet,STARTER_FUNDS} from '../src/economy.js';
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
 for(const state of states){assert.equal(state.balance,10000);assert.equal(state.wallet.bonus,STARTER_FUNDS);assert.equal(state.profile.total,0);assert.equal(state.profile.games,0);checks+=4;}
 const original=states[0].wallet;assert.deepEqual((await ok(wallet(client(uid),uid))).wallet,original);checks++;
 const requestId=crypto.randomUUID(),paid=await ok(shop(a,uid,{type:'draw',requestId}));assert.equal(paid.balance,0);assert.equal(paid.wallet.draws,1);assert.equal(paid.profile.total,0);checks+=3;
 assert.deepEqual((await ok(shop(b,uid,{type:'draw',requestId}))).wallet,paid.wallet);checks++;
 assert.equal((await ok(wallet(client(uid),uid))).balance,0);checks++;
 await assert.rejects(shop(b,uid,{type:'draw',requestId:crypto.randomUUID()}),/insufficient-balance/);checks++;
 await no(sdk.deleteDoc(ref(a,uid)));await no(sdk.updateDoc(ref(a,uid),{bonus:20000,updatedAt:sdk.serverTimestamp()}));
 await no(sdk.setDoc(ref(a,uid),emptyWallet(uid,sdk.serverTimestamp())));
 const fresh='forged-starter',c=client(fresh);await player(fresh);
 for(const bonus of [0,-1,10001,20000])await no(sdk.setDoc(ref(c,fresh),{...emptyWallet(fresh,sdk.serverTimestamp()),bonus}));
 await no(sdk.setDoc(ref(a,fresh),emptyWallet(fresh,sdk.serverTimestamp())));
 await ok(sdk.setDoc(ref(c,fresh),emptyWallet(fresh,sdk.serverTimestamp())));
 await no(sdk.setDoc(ref(client('no-player'),'no-player'),emptyWallet('no-player',sdk.serverTimestamp())));
 // Existing zero-bonus wallets remain zero; no implicit migration or top-up.
 const old='legacy-starter';await player(old);await env.withSecurityRulesDisabled(ctx=>sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_wallets',old),{...emptyWallet(old,sdk.Timestamp.fromMillis(0)),bonus:0}));
 const legacy=await ok(wallet(client(old),old));assert.equal(legacy.balance,0);assert.equal(legacy.wallet.bonus,0);checks+=2;
 console.log('Starter funds Firestore: '+checks+' checks passed: concurrent devices, reconnect, zero leaderboard credit, one free draw, receipt replay, forged amounts, deletion/reset and legacy wallet preservation.');
}finally{await env.cleanup();}
