import {hkDay} from './game.js';
import {readServer} from './cloud-read.js';
import {checkInRewards,CHECK_IN_PRIZE} from './attendance.js';
export async function claimAttendance(c,uid,descriptor){
 const {kind='daily',id='',room='',day:runDay}=descriptor??{};
 if(!['daily','retry','weekend','room'].includes(kind)||!Number.isInteger(runDay)||kind!=='daily'&&!/^[A-Za-z0-9_-]{1,80}$/.test(id)||kind==='room'&&!/^[A-HJ-NP-Z2-9]{8}$/.test(room))throw Error('invalid-session');
 const dailyId=id||String(runDay);
 if(kind==='daily'&&dailyId!==String(runDay)&&dailyId!==runDay+'_2')throw Error('invalid-session');
 const pRef=c.doc(c.db,'hkm_players',uid),source=kind==='daily'?c.doc(c.db,'hkm_players',uid,'runs',dailyId):kind==='room'?c.doc(c.db,'hkm_rooms',room,'sessions',uid):c.doc(c.db,'hkm_players',uid,'sessions',id);
 let receiptRef,claimed=false;
 try{await c.runTransaction(c.db,async t=>{
  claimed=false;const day=hkDay(),ref=c.doc(c.db,'hkm_players',uid,'attendance',String(day));receiptRef=ref;
  const [p,r,receipt]=await Promise.all([t.get(pRef),t.get(source),t.get(ref)]);
  if(!p.exists())throw Error('login-required');if(receipt.exists())return;
  const completed=r.data(),ended=completed?.endedAt?.toMillis?.()??completed?.endedAt;
  if(!r.exists()||completed.uid!==uid||completed.phase!=='finished'||!['wrong','timeout','walk','complete'].includes(completed.reason)||!Number.isFinite(ended)||hkDay(ended)!==day)throw Error('attendance-not-ready');
  const rewards=checkInRewards(p.data(),day),stamp=c.serverTimestamp();
  t.update(pRef,{attendanceDay:rewards.attendanceDay,attendanceStreak:rewards.attendanceStreak,dailyRewardTotal:rewards.dailyRewardTotal,updatedAt:stamp});
  t.set(ref,{uid,day,kind,runId:kind==='daily'?dailyId:id,runDay,room,amount:CHECK_IN_PRIZE,attendanceReward:rewards.attendanceReward,createdAt:stamp});claimed=true;
 });}catch(error){
  // A competing device may commit before this transaction's rules are evaluated.
  const saved=receiptRef?await readServer(c,receiptRef).catch(()=>null):null;
  if(!saved?.exists())throw error;claimed=false;
 }
 const [p,receipt]=await Promise.all([readServer(c,pRef),readServer(c,receiptRef)]);
 return {profile:p.data(),receipt:receipt.data(),claimed};
}

// Include this patch in the same transaction as a newly completed challenge.
export function attendanceUpdate(profile,alreadyClaimed,uid,source,day,stamp){
 if(alreadyClaimed)return {profilePatch:{},attendanceReward:0,receipt:null};
 const rewards=checkInRewards(profile,day),kind=source.kind??'daily';
 return {profilePatch:{attendanceDay:day,attendanceStreak:rewards.attendanceStreak,dailyRewardTotal:rewards.dailyRewardTotal,updatedAt:stamp},attendanceReward:rewards.attendanceReward,
  receipt:{uid,day,kind,runId:kind==='daily'?source.id||String(source.day):source.id,runDay:source.day,room:source.room??'',amount:CHECK_IN_PRIZE,attendanceReward:rewards.attendanceReward,createdAt:stamp}};
}
