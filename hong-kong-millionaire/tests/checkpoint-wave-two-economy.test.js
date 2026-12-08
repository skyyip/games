import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun,act,questionFor,hkDay} from '../src/game.js';
import * as bonus from '../src/checkpoint-bonus.js';
import {checkpointReward} from '../src/checkpoint-cloud.js';
const now=Date.UTC(2026,11,4,3),day=hkDay(now);
test('edition three covers 90 ordered distinct offers while old editions stay fixed',()=>{
 assert.equal(newRun(day,now).checkpointEdition,5);
 const pairs=new Set();for(let seed=0;seed<90;seed++){
  const r={day:0,startedAt:seed*1000,checkpointEdition:3};const a=bonus.checkpointPick(r,4),b=bonus.checkpointPick(r,9);assert.notEqual(a,b);pairs.add(a+':'+b);
  const old={...r,checkpointEdition:2};assert.equal(bonus.checkpointPick(old,4),['lemon','street','bun','tram','fish','scale'][seed%6]);assert.equal(bonus.checkpointPick(old,9),['lemon','street','bun','tram','fish','scale'][(seed%6+1+Math.floor(seed/6)%5)%6]);
 }assert.equal(pairs.size,90);assert.equal(bonus.checkpointPick({day:0,startedAt:0},4),'lemon');
});
test('wave two rewards share removal and direct cap; dragon card grants once',()=>{
 const r={dimsumScore:6,chopScore:7,beatScore:8,dragonScore:12};assert.equal(bonus.checkpointCash(r),16000);assert.equal(bonus.checkpointRemoval(r),true);assert.equal(bonus.checkpointCard(r),true);
 const old={day,index:4},next={...old,dragonScore:12},wallet={bonus:0,owned:[],revision:0};const result=checkpointReward(old,next,wallet,'u',1);assert.equal(result.receipt.card,true);assert.deepEqual(result.wallet.owned,['card-fire-dragon']);assert.equal(checkpointReward(old,next,{...wallet,owned:['card-fire-dragon']},'u',1).receipt.card,false);
 const play={...newRun(day,now),phase:'playing',index:10,...r};assert.equal(bonus.canUseBonus(play,'remove'),true);assert.equal(bonus.canUseBonus({...play,halfFor:10},'remove'),false);assert.equal(bonus.canUseBonus({...play,bonusRemoveFor:10},'remove'),false);
});
test('chopping fixed boost is next two positions and never affects ladder payout',()=>{
 const base={...newRun(day,now),index:5,correct:5,chopScore:7,chopBonusFrom:5};assert.equal(bonus.chopAnswerPrize(base),4000);assert.equal(bonus.chopAnswerPrize({...base,index:6}),4000);assert.equal(bonus.chopAnswerPrize({...base,index:7}),0);
 const first=act(base,{type:'answer',choice:questionFor(base).answer},now+100);assert.equal(first.chopCash,4000);assert.equal(first.payout,0);assert.equal(bonus.chopAnswerPrize(first),0);
 const next=act(first,{type:'next'},now+200);const second=act(next,{type:'answer',choice:questionFor(next).answer},now+300);assert.equal(second.chopCash,8000);assert.equal(second.correct,7);
 const wrong=act(base,{type:'answer',choice:(questionFor(base).answer+1)%4},now+100,{autoFinish:false});assert.equal(wrong.chopCash??0,0);
});
test('restoration entropy spans all lives for each wave-two offered position',()=>{
 for(const edition of [2,3])for(const kind of edition===2?['tram','scale']:['tram','scale','beat'])for(const index of [4,9]){
  const seen=new Set();for(let seed=0;seed<900;seed++){const r={checkpointEdition:edition,startedAt:seed*1000,day:0,index,halfFor:0,phoneFor:1,audienceFor:2,[kind+'Score']:kind==='tram'?3:kind==='scale'?1:8};if(bonus.checkpointPick(r)===kind)seen.add(bonus.restoredLife(r,kind));}
  assert.deepEqual([...seen].sort(),['audienceFor','halfFor','phoneFor']);
 }
});
test('correct chopping answer credits persist through Double failure and never move the window',()=>{
 const r={...newRun(day,now),index:10,correct:10,chopScore:7,chopBonusFrom:10,doubleMode:true};
 const first=act(r,{type:'answer',choice:questionFor(r).answer},now+100),second=act(first,{type:'next'},now+200),failed=act(second,{type:'answer',choice:(questionFor(second).answer+1)%4},now+300);
 assert.equal(failed.chopCash,4000);assert.equal(failed.payout,0);assert.equal(failed.reason,'wrong');assert.equal(bonus.chopAnswerPrize({...r,index:12}),0);
 assert.equal(bonus.checkpointCash({...r,beatScore:8})+8000,24000);
 assert.equal(bonus.checkpointCash({...r,checkpointEdition:3,dragonScore:12})+8000,24000);
});
test('lost boosted-answer response confirms its original receipt after advancement',async()=>{
 const {answerWithCheckpoint}=await import('../src/checkpoint-cloud.js');
 const r={...newRun(day,now,'u'),index:5,correct:5,chopScore:7,chopBonusFrom:5},rKey=`hkm_players/u/runs/${day}`,wKey='hkm_wallets/u',receiptKey=`hkm_wallets/u/chopAnswerReceipts/${day}_5`;
 const records=new Map([[rKey,r],[wKey,{bonus:0,revision:0,supportGift:50000}]]),snapshot=ref=>({exists:()=>records.has(ref),data:()=>records.get(ref)});
 const c={db:{},doc:(_, ...path)=>path.join('/'),serverTimestamp:()=>now+100,getDocFromServer:async ref=>snapshot(ref),getDoc:async ref=>snapshot(ref),runTransaction:async(_,fn)=>{await fn({get:async ref=>snapshot(ref),update:(ref,patch)=>records.set(ref,{...records.get(ref),...patch}),set:(ref,value)=>records.set(ref,value)});throw Error('lost-response');}};
 const expected={index:5,phase:'playing',questionAt:now},action={type:'answer',choice:questionFor(r).answer};
 await answerWithCheckpoint(c,'u',day,action,now+100,expected);assert.equal(records.get(wKey).bonus,4000);assert.equal(records.get(receiptKey).amount,4000);
 records.set(rKey,{...records.get(rKey),index:6,phase:'playing'});await answerWithCheckpoint(c,'u',day,action,now+200,expected);assert.equal(records.get(wKey).bonus,4000);assert.equal(records.get(rKey).index,6);
});
test('permanent dragon card remains outside purchase, trade and legend pools',async()=>{
 const {GEAR,CULTURE_CARDS,LEGEND_CARDS,gearById}=await import('../src/economy.js');
 assert.equal(gearById('card-fire-dragon'),undefined);for(const pool of [GEAR,CULTURE_CARDS,LEGEND_CARDS])assert.equal(pool.some(item=>item.id==='card-fire-dragon'),false);
});
