import {setChoiceImage} from './choice-image.js';
import {openModal,withDialogScroll} from './dialog-scroll.js';
import {ART} from './art.js';
import {questionById} from './game.js';
import {weaknessSummary,learningRunKey} from './learning-model.js';
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
export function installLearning({cloud,getUser}){
 const dialog=el('dialog','','wide-dialog learning-dialog');dialog.id='learning-dialog';dialog.setAttribute('aria-labelledby','learning-title');document.body.append(dialog);
 let uid=null,epoch=0,rows=null,loading=null,loadedAt=0,error=false,partial=false,review=null;const panels=new Set(),completed=new Map();
 function setIdentity(next){if(next===uid)return;uid=next;epoch++;rows=null;loading=null;loadedAt=0;error=false;partial=false;review=null;completed.clear();for(const p of panels)p.remove();panels.clear();dialog.close();}
 async function refresh(){
  if(!uid||loading)return;const actor=uid,version=epoch;error=false;
  loading=(async()=>{try{
   const value=await (cloud.learningHistory?.()??cloud.history());if(uid!==actor||epoch!==version)return;
   rows=Array.isArray(value)?value:value.runs;partial=!!value.partial;loadedAt=Date.now();
  }catch{if(uid===actor&&epoch===version)error=true;}finally{if(uid===actor&&epoch===version){loading=null;renderAll();}}})();
 }
 function allRuns(){return [...completed.values(),...(rows??[])];}
 function renderAll(){for(const p of panels){if(!p.isConnected){panels.delete(p);continue;}render(p);}}
 function render(panel){withDialogScroll(panel.closest('dialog'),()=>{
  panel.replaceChildren(el('h3','個人弱點雷達'));
  if(!rows&&!error){panel.append(el('p','正在整理你已完成的作答紀錄…','quiet'));return;}
  if(error){panel.append(el('p','暫時讀唔到紀錄；連線後可以再睇。','quiet'));const retry=el('button','重新讀取弱點紀錄','outline');retry.type='button';retry.onclick=()=>{rows=null;refresh();renderAll();};panel.append(retry);return;}
  const summary=weaknessSummary(allRuns(),uid);panel.append(el('p','根據最近可讀取的 '+summary.games+' 局、'+summary.attempts+' 次有效作答；未作答及超時不計命中率。'+(partial?'部分歷史紀錄暫未能讀取。':''),'learning-sample'));
  if(!summary.rows.length){panel.append(el('p','累積多幾次作答，就可以睇到自己邊方面最需要熱身。','quiet'));return;}
  const list=el('ul','','learning-topics');for(const row of summary.rows){const item=el('li'),label=el('span',row.topic),meter=el('meter'),count=el('small',row.correct+'／'+row.attempts+' · '+Math.round(row.accuracy*100)+'%');meter.min=0;meter.max=1;meter.value=row.accuracy;meter.setAttribute('aria-label',row.topic+'，答啱'+row.correct+'題，共'+row.attempts+'題');item.append(label,meter,count);list.append(item);}panel.append(list);
  const weakest=summary.weakest;
  if(!weakest){panel.append(el('p','累積更多同類作答，命中率比較會更有參考。','quiet'));return;}
  panel.append(el('p',summary.comparable>=2?'喺至少答過三題的範疇中，【'+weakest.topic+'】命中率暫時最低。':'【'+weakest.topic+'】暫時答啱 '+weakest.correct+'／'+weakest.attempts+' 題，值得再留意。','learning-weakest'));
  const actions=el('div','','learning-actions'),button=el('button','重溫失手題','outline');button.type='button';button.onclick=()=>beginReview(weakest.wrongIds.map(questionById).filter(Boolean).slice(0,5));actions.append(button);panel.append(actions);
 });}
 function mount(container,run){
  setIdentity(getUser()?.uid??null);if(!uid||run?.uid!==uid||run.phase!=='finished')return;
  completed.set(learningRunKey(run),run);while(completed.size>60)completed.delete(completed.keys().next().value);
  let panel=container.querySelector(':scope > .learning-radar');if(!panel){panel=el('section','','learning-radar');panel.setAttribute('aria-label','個人弱點雷達');container.append(panel);panels.add(panel);}
  if(!rows||Date.now()-loadedAt>60000)refresh();render(panel);
 }
 function beginReview(questions){if(!questions.length||getUser()?.uid!==uid)return;review={questions,index:0,owner:uid};drawReview();openModal(dialog);}
 function drawReview(){withDialogScroll(dialog,()=>{
  dialog.replaceChildren();const close=el('button','×','close-button');close.type='button';close.setAttribute('aria-label','關閉重溫失手題');close.onclick=()=>dialog.close();dialog.append(close);
  const title=el('h2','重溫失手題');title.id='learning-title';dialog.append(title);
  const q=review.questions[review.index];dialog.append(el('p',(review.index+1)+'／'+review.questions.length+' · '+q.category,'category'));
  if(!q.textOnly&&ART[q.art]){const image=el('img','','learning-image');image.src=ART[q.art];image.alt=q.imageAlt??'香港文化題目示意圖';dialog.append(image);}
  const prompt=el('h3',q.question);prompt.id='learning-prompt';dialog.append(prompt);
  if(q.polarity==='incorrect')dialog.append(el('p','今題搵：唯一錯誤','learning-instruction'));
  const options=el('div','','learning-options');options.setAttribute('role','list');options.setAttribute('aria-labelledby','learning-prompt');
  q.options.forEach((text,choice)=>{const item=el('div','','learning-choice');item.setAttribute('role','listitem');item.append(el('b','ABCD'[choice]));if(q.choiceImages){const image=el('img','','learning-choice-image');setChoiceImage(image,q,choice);item.append(image);}item.append(el('span',text));if(choice===q.answer){item.classList.add('learning-correct');item.append(el('strong','正確答案','learning-answer-label'));}options.append(item);});dialog.append(options);
  const feedback=el('p','答案：'+q.options[q.answer]+'。'+q.explanation,'learning-feedback');dialog.append(feedback);const source=el('a',q.source.label+' ↗');source.href=q.source.url;source.target='_blank';source.rel='noopener noreferrer';dialog.append(source);
  const next=el('button',review.index+1===review.questions.length?'完成回顧':'下一題','primary');next.type='button';next.onclick=()=>{if(!review||getUser()?.uid!==review.owner)return;if(review.index+1===review.questions.length){dialog.close();return;}review.index++;drawReview();};dialog.append(next);
 });}
 dialog.addEventListener('close',()=>{if(!dialog.open)review=null;});
 return {mount,setIdentity};
}
