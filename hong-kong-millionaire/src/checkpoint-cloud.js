import {transitionPatch,normalizeRun} from './cloud-transition.js';
import {readServer} from './cloud-read.js';
import {dailyRunId} from './daily-rounds.js';
import {CHECKPOINT_KINDS,LEGACY_V4_KINDS,checkpointPending,checkpointCash,checkpointFrame,checkpointCard,checkpointUnlockedItem,BUN_FRAME,CHECKPOINT_CARD} from './checkpoint-bonus.js';
import {sessionClock} from './session-clock.js';
const perfNow=()=>globalThis.performance?.now?.()??Date.now();
// The deterministic day/checkpoint key makes retries and two-device claims idempotent.
export const checkpointReceiptId=(day,index)=>`${day}_${index}`;
export function checkpointReward(old,next,wallet,uid,stamp){
 const amount=checkpointCash(next)-checkpointCash(old),kinds=(old.checkpointEdition??1)>=5?CHECKPOINT_KINDS:LEGACY_V4_KINDS,kind=kinds.find(kind=>next[kind+'Score']!==old[kind+'Score']),base={uid,day:old.day,...(old.dailyRound===2?{runId:dailyRunId(old)}:{}),index:old.index,kind,amount},walletBase={bonus:wallet.bonus+amount,revision:wallet.revision+1,op:'checkpoint',item:checkpointReceiptId(dailyRunId(old),old.index),updatedAt:stamp};
 if((old.checkpointEdition??1)>=4){
  // Repeat wins still pay cash; an already-owned collectible is never duplicated.
  const item=checkpointUnlockedItem(kind,next[kind+'Score'],old.checkpointEdition??1),unlocked=item&&!wallet.owned.includes(item)?item:'';
  return {wallet:{...walletBase,owned:unlocked?[...wallet.owned,unlocked]:[...wallet.owned]},receipt:{...base,unlocked,revision:wallet.revision+1,createdAt:stamp}};
 }
 const frame=checkpointFrame(next)&&!wallet.owned.includes(BUN_FRAME.id),card=checkpointCard(next)&&!wallet.owned.includes(CHECKPOINT_CARD.id);
 return {wallet:{...walletBase,owned:[...wallet.owned,...(frame?[BUN_FRAME.id]:[]),...(card?[CHECKPOINT_CARD.id]:[])]},receipt:{...base,frame,card,revision:wallet.revision+1,createdAt:stamp}};
}
export async function checkpointClock(c,uid,day){
 const ref=c.doc(c.db,'hkm_players',uid,'runs',String(day)),sent=perfNow();
 await c.updateDoc(ref,{checkpointClockAt:c.serverTimestamp(),updatedAt:c.serverTimestamp()});
 const run=normalizeRun((await readServer(c,ref)).data());
 if(!Number.isFinite(run?.checkpointClockAt))throw Error('checkpoint-clock-missing');
 sessionClock.observe(run.checkpointClockAt,sent,perfNow());
 return run.checkpointClockAt;
}
export async function finishCheckpoint(c,uid,day,action,expected){
 const rRef=c.doc(c.db,'hkm_players',uid,'runs',String(day)),wRef=c.doc(c.db,'hkm_wallets',uid);
 const initial=await readServer(c,rRef);if(!initial.exists())throw Error('run-missing');
 const index=expected?.index??initial.data().index,receiptRef=c.doc(c.db,'hkm_wallets',uid,'checkpointReceipts',checkpointReceiptId(day,index));
 const duplicate=receipt=>{if(!receipt.exists())return false;if(receipt.data().kind!==action.kind)throw Error('receipt-mismatch');return true;};
 if(duplicate(await readServer(c,receiptRef)))return;
 const old=normalizeRun(initial.data());
 if(expected&&(old.index!==expected.index||old.questionAt!==expected.questionAt||old.phase!==expected.phase))return;
 if(checkpointPending(old)!==action.kind)throw Error('bonus-unavailable');
 let now;
 try{now=await checkpointClock(c,uid,day);}catch(error){if(duplicate(await readServer(c,receiptRef)))return;throw error;}
 const {wallet}=await import('./features-cloud.js');await wallet(c,uid);
 await c.runTransaction(c.db,async t=>{
  const [r,w,receipt]=await Promise.all([t.get(rRef),t.get(wRef),t.get(receiptRef)]);
  if(duplicate(receipt))return;if(!r.exists())throw Error('run-missing');
  const old=normalizeRun(r.data()),patch=transitionPatch(r.data(),action,now,c.serverTimestamp,expected);if(!patch)return;
  if(patch[action.kind+'Score']==null)throw Error('bonus-unavailable');
  const reward=checkpointReward(old,{...old,...patch},w.data(),uid,c.serverTimestamp());
  t.update(rRef,patch);t.update(wRef,reward.wallet);t.set(receiptRef,reward.receipt);
 });
}

export const chopAnswerReceiptId=(day,index)=>`${day}_${index}`;
// Capture the original question before any retry. Its immutable receipt survives
// advancement and a lost response, so a retry cannot reward the next question.
export async function answerWithCheckpoint(c,uid,day,action,now,expected=null){
 const rRef=c.doc(c.db,'hkm_players',uid,'runs',String(day));let index=expected?.index;
 const receiptRef=()=>c.doc(c.db,'hkm_wallets',uid,'chopAnswerReceipts',chopAnswerReceiptId(day,index));
 try{await c.runTransaction(c.db,async t=>{
  const r=await t.get(rRef);if(!r.exists())throw Error('run-missing');
  const old=normalizeRun(r.data());index??=old.index;
  if(old.index!==index||old.phase!=='playing')return;
  const patch=transitionPatch(r.data(),action,now,c.serverTimestamp,expected);if(!patch)return;
  const amount=(patch.chopCash??old.chopCash??0)-(old.chopCash??0)+(patch.lionCash??old.lionCash??0)-(old.lionCash??0);
  if(amount){
   const wRef=c.doc(c.db,'hkm_wallets',uid),ref=receiptRef();
   const [w,receipt]=await Promise.all([t.get(wRef),t.get(ref)]);if(receipt.exists())return;
   if(!w.exists())throw Error('wallet-missing');
   const wallet=w.data(),stamp=c.serverTimestamp();
   t.update(wRef,{bonus:wallet.bonus+amount,revision:wallet.revision+1,op:'chop-answer',item:chopAnswerReceiptId(day,index),updatedAt:stamp});
   t.set(ref,{uid,day:old.day,...(old.dailyRound===2?{runId:dailyRunId(old)}:{}),index,amount,qid:patch['answers.'+index].qid,revision:wallet.revision+1,createdAt:stamp});
  }
  t.update(rRef,patch);
 });}catch(error){
  // Only the original immutable receipt can reconcile a competing or lost credit.
  if(index!=null)try{if((await readServer(c,receiptRef())).exists())return;}catch{}
  throw error;
 }
}
