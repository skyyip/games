import {dailyRunId} from './daily-rounds.js';
const celebrated=new Set();
export function celebrateMillion(run){
 if(run?.kind==='weekend'||run?.phase!=='finished'||run.reason!=='complete'||run.correct!==15||![1000000,2000000].includes(run.payout))return;
 const key='sky.hkm.celebration.'+(run.id??run.uid+':'+dailyRunId(run)+':'+(run.kind??'daily'));
 if(celebrated.has(key))return;
 try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1');}catch{}
 celebrated.add(key);const dialog=document.getElementById('celebration-dialog');if(!dialog)return;
 dialog.querySelector('.celebration-prize').textContent='$'+run.payout.toLocaleString('en-HK');
 let note=dialog.querySelector('.celebration-mode-note');if(!note){note=document.createElement('p');note.className='celebration-mode-note';dialog.append(note);}
 note.textContent=run.doubleMode===true?'「孖寶（Double or Nothing）」挑戰成功！$2,000,000 與金色「孖寶（Double or Nothing）」挑戰至尊稱號已解鎖。':'十五題全中！恭喜登上香港知識頂峰。';
 const field=document.getElementById('celebration-confetti');field.replaceChildren();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(let i=0;i<48;i++){
  const piece=document.createElement('i');piece.style.cssText='--x:'+((i*37)%101)+'%;--delay:'+(i%9*-.17)+'s;--turn:'+((i*71)%360)+'deg;--color:'+['#d74d35','#e9bd51','#4a8b70','#6a9ab5'][i%4];field.append(piece);
 }
 dialog.showModal();setTimeout(()=>field.replaceChildren(),6500);
}
