import {openModal} from './dialog-scroll.js';
import {dailyRunId} from './daily-rounds.js';
export function installAttendance({cloud,getUser,onChange}){
 const dialog=document.createElement('dialog');dialog.id='attendance-dialog';dialog.setAttribute('aria-labelledby','attendance-title');
 dialog.innerHTML='<h2 id="attendance-title">今日有報到</h2><p>今日有報到，獎勵$5000，繼續加油！</p><p id="attendance-extra" class="quiet"></p><button class="primary" type="button">繼續加油</button>';
 dialog.querySelector('button').onclick=()=>dialog.close();document.body.append(dialog);
 const notice=document.createElement('div');notice.className='attendance-sync-notice';notice.hidden=true;notice.setAttribute('role','status');notice.innerHTML='<span>報到獎等待連線確認。</span> <button type="button" class="outline">重試領取報到獎</button>';document.body.append(notice);
 const completed=new Set(),pending=new Set(),shown=new Set();let retry=null,identity=null;
 function setIdentity(uid){if(uid===identity)return;identity=uid;retry=null;notice.hidden=true;dialog.close();}
 async function finish(run){
  const uid=getUser()?.uid;setIdentity(uid);if(!uid||run?.uid!==uid||run?.phase!=='finished'||typeof cloud.claimAttendance!=='function')return;
  const source={kind:run.kind??'daily',id:run.id??dailyRunId(run),day:run.day,room:run.room??''},key=uid+':'+source.kind+':'+(source.id||source.day);
  if(completed.has(key)||pending.has(key))return;pending.add(key);
  try{
   const result=await cloud.claimAttendance(source);if(getUser()?.uid!==uid)return;
   completed.add(key);retry=null;notice.hidden=true;onChange(result);
   const receipt=result.receipt,sameSource=receipt?.kind===source.kind&&receipt?.runId===String(source.id||source.day),seenKey='sky.hkm.attendance.seen.'+uid+':'+receipt?.day;
   if(!receipt||!sameSource||shown.has(seenKey))return;
   try{if(localStorage.getItem(seenKey))return;localStorage.setItem(seenKey,'1');}catch{}
   shown.add(seenKey);dialog.querySelector('#attendance-extra').textContent=receipt.attendanceReward?'連續五天全勤獎另加 $50,000！連續登入天數已重置，下次報到重新計算。':'';openModal(dialog);
  }catch(error){if(getUser()?.uid===uid){if(error?.message==='attendance-not-ready'){retry=null;notice.hidden=true;}else{retry=()=>finish(run);(document.querySelector('#arcade-dialog[open]')??document.body).append(notice);notice.hidden=false;}}}
  finally{pending.delete(key);}
 }
 notice.querySelector('button').onclick=()=>retry?.();window.addEventListener('online',()=>retry?.());
 return {finish,setIdentity};
}
