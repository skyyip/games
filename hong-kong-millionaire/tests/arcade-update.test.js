import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyWallet,walletAction,practiceReward} from '../src/economy.js';
import {TOPICS,newSession,sessionQuestion,ROOM_PROGRESSION,roomEntry} from '../src/session-engine.js';

test('successful tickets increment independent counters; rejected payments leave counts unchanged',()=>{
 const day=20792,profile={total:1000000};let wallet=emptyWallet('buyer',0);
 wallet=walletAction(profile,wallet,{type:'retry-ticket'},day);
 assert.equal(wallet.retryTicketPurchases,1);assert.equal(wallet.weekendPassPurchases,0);
 wallet=walletAction(profile,wallet,{type:'pass'},day);
 assert.equal(wallet.retryTicketPurchases,1);assert.equal(wallet.weekendPassPurchases,1);
 assert.throws(()=>walletAction(profile,wallet,{type:'retry-ticket'},day),/retry-bought/);
 assert.throws(()=>walletAction(profile,wallet,{type:'pass'},day),/already-owned/);
 wallet=walletAction(profile,wallet,{type:'retry-ticket'},day+1);
 wallet=walletAction(profile,wallet,{type:'pass'},day+7);
 assert.equal(wallet.retryTicketPurchases,2);assert.equal(wallet.weekendPassPurchases,2);
 const poor={...wallet,bonus:0,spent:0};
 assert.throws(()=>walletAction({total:0},poor,{type:'retry-ticket'},day+2),/insufficient-balance/);
 assert.equal(poor.retryTicketPurchases,2);
});
test('legacy wallets start counting new ticket purchases without losing prior state',()=>{
 const old=emptyWallet('legacy',0);delete old.retryTicketPurchases;delete old.weekendPassPurchases;
 const next=walletAction({total:1000000},old,{type:'pass'},20792);
 assert.equal(next.weekendPassPurchases,1);assert.equal(next.retryTicketPurchases,undefined);
});
test('weekend rewards increase at question eleven and ignore earlier daily earnings',()=>{
 for(const [correct,want] of [[0,0],[1,5000],[9,45000],[10,50000],[11,60000],[14,90000],[15,100000]]){
  assert.equal(practiceReward(correct),want);assert.equal(practiceReward(correct,900000),want);
 }
});
test('new room topics draw ten distinct questions with increasing difficulty, including four-photo questions',()=>{
 for(const topic of ['transport','food','cantonese','culture','nature','photos']){
  assert(TOPICS.some(t=>t.id===topic));assert(ROOM_PROGRESSION[topic]);
  for(const seed of [0,31,48271]){
   const run=newSession({id:'ROOM1234',uid:'player',kind:'room',topic,seed},Date.now(),Date.now());
   const questions=Array.from({length:10},(_,index)=>sessionQuestion({...run,index}));
   assert.equal(new Set(questions.map(q=>q.id)).size,10);
   assert.deepEqual(questions.map(q=>q.tier),[1,1,1,2,2,2,2,3,3,3]);
   if(topic==='photos')assert(questions.every(q=>q.choiceImages?.length===4));
  }
 }
 for(const value of [undefined,'',1000.5,NaN])assert.throws(()=>roomEntry(value),/invalid-entry/);
});
