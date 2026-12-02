import {openModal,withDialogScroll} from './dialog-scroll.js';
import {ART} from './art.js';
import {questionById,hkDay} from './game.js';
import {weaknessSummary,learningRunKey,revengeQuestions} from './learning-model.js';
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
export function installLearning({cloud,getUser}){
 const dialog=el('dialog','','wide-dialog learning-dialog');dialog.id='learning-dialog';dialog.setAttribute('aria-labelledby','learning-title');document.body.append(dialog);
 let uid=null,epoch=0,rows=null,loading=null,loadedAt=0,error=false,partial=false,current=null,practice=null;const panels=new Set(),completed=new Map();
 function setIdentity(next){if(next===uid)return;uid=next;epoch++;rows=null;loading=null;loadedAt=0;error=false;partial=false;current=null;practice=null;completed.clear();for(const p of panels)p.remove();panels.clear();dialog.close();}
 async function refresh(){
  if(!uid||loading)return;const actor=uid,version=epoch;error=false;
  loading=(async()=>{try{
   const value=await (cloud.learningHistory?.()??cloud.history());if(uid!==actor||epoch!==version)return;
   rows=Array.isArray(value)?value:value.runs;partial=!!value.partial;loadedAt=Date.now();
  }catch{if(uid===actor&&epoch===version)error=true;}finally{if(uid===actor&&epoch===version){loading=null;renderAll();}}})();
 }
 function allRuns(){return [...completed.values(),...(rows??[])];}
 function renderAll(){for(const p of panels){if(!p.isConnected){panels.delete(p);continue;}render(p,p.run);}}
 function render(panel,run){withDialogScroll(panel.closest('dialog'),()=>{
  panel.replaceChildren(el('h3','個人弱點雷達'));
  if(!rows&&!error){panel.append(el('p','正在整理你已完成的作答紀錄…','quiet'));return;}
  if(error){panel.append(el('p','暫時讀唔到紀錄；連線後可以再睇。','quiet'));const retry=el('button','重新讀取弱點紀錄','outline');retry.type='button';retry.onclick=()=>{rows=null;refresh();renderAll();};panel.append(retry);return;}
  const summary=weaknessSummary(allRuns(),uid);panel.append(el('p','根據最近可讀取的 '+summary.games+' 局、'+summary.attempts+' 次有效作答；未作答、超時及練習不計命中率。'+(partial?'部分歷史紀錄暫未能讀取。':''),'learning-sample'));
  if(!summary.rows.length){panel.append(el('p','累積多幾次作答，就可以睇到自己邊方面最需要熱身。','quiet'));return;}
  const list=el('ul','','learning-topics');for(const row of summary.rows){const item=el('li'),label=el('span',row.topic),meter=el('meter'),count=el('small',row.correct+'／'+row.attempts+' · '+Math.round(row.accuracy*100)+'%');meter.min=0;meter.max=1;meter.value=row.accuracy;meter.setAttribute('aria-label',row.topic+'，答啱'+row.correct+'題，共'+row.attempts+'題');item.append(label,meter,count);list.append(item);}panel.append(list);
  const weakest=summary.weakest;
  if(!weakest){panel.append(el('p','同類至少答過三題、失手兩題後，會出現復仇練習機會。','quiet'));return;}
  panel.append(el('p',summary.comparable>=2?'喺至少答過三題的範疇中，【'+weakest.topic+'】命中率暫時最低。':'【'+weakest.topic+'】暫時答啱 '+weakest.correct+'／'+weakest.attempts+' 題，值得再熱身。','learning-weakest'));
  const actions=el('div','','learning-actions'),review=el('button','重溫失手題','outline');review.type='button';review.onclick=()=>begin(weakest.wrongIds.map(questionById).filter(Boolean).slice(0,5),true);actions.append(review);
  const questions=revengeQuestions(weakest.topic,{uid,day:hkDay(),run});if(questions.length>=2){const revenge=el('button','復仇：挑戰 '+questions.length+' 條同類題','primary');revenge.type='button';revenge.onclick=()=>begin(questions,false);actions.append(revenge);}panel.append(actions);
 });}
 function mount(container,run){
  setIdentity(getUser()?.uid??null);if(!uid||run?.uid!==uid||run.phase!=='finished')return;
  current=run;completed.set(learningRunKey(run),run);while(completed.size>60)completed.delete(completed.keys().next().value);
  let panel=container.querySelector(':scope > .learning-radar');if(!panel){panel=el('section','','learning-radar');panel.setAttribute('aria-label','個人弱點雷達');container.append(panel);panels.add(panel);}panel.run=run;
  if(!rows||Date.now()-loadedAt>60000)refresh();render(panel,run);
 }
 function begin(questions,review){if(!questions.length||getUser()?.uid!==uid)return;practice={questions,index:0,score:0,choice:null,revealed:review,review,owner:uid};draw();openModal(dialog);}
 function draw(){withDialogScroll(dialog,()=>{
  dialog.replaceChildren();const close=el('button','×','close-button');close.type='button';close.setAttribute('aria-label','關閉復仇練習');close.onclick=()=>dialog.close();dialog.append(close);
  const title=el('h2',practice.review?'重溫失手題':'復仇練習');title.id='learning-title';dialog.append(title,el('p','免費、不扣券；不派獎，不計正式成績、排行榜或報到。','quiet'));
  if(practice.index>=practice.questions.length){dialog.append(el('p',practice.review?'回顧完成，下一次留意同類線索。':'今次答啱 '+practice.score+'／'+practice.questions.length+' 題。記住線索，正式挑戰再見！','learning-finish'));const done=el('button','完成練習','primary');done.type='button';done.onclick=()=>dialog.close();dialog.append(done);return;}
  const q=practice.questions[practice.index];dialog.append(el('p',(practice.index+1)+'／'+practice.questions.length+' · '+q.category,'category'));
  if(!q.textOnly&&ART[q.art]){const image=el('img','','learning-image');image.src=ART[q.art];image.alt=q.imageAlt??'香港文化題目示意圖';dialog.append(image);}
  const prompt=el('h3',q.question);prompt.id='learning-prompt';dialog.append(prompt);
  if(q.polarity==='incorrect')dialog.append(el('p','今題搵：唯一錯誤','learning-instruction'));
  if(!practice.review||q.choiceImages){const options=el('div','','learning-options');options.setAttribute('role','group');options.setAttribute('aria-labelledby','learning-prompt');q.options.forEach((text,choice)=>{const button=el('button',text,'outline');button.type='button';button.dataset.choice=choice;if(q.choiceImages){button.textContent='';const image=el('img','','learning-choice-image');image.src=q.choiceImages[choice];image.alt=text;button.append(image,el('span','相片 '+'ABCD'[choice]));button.setAttribute('aria-label','相片 '+'ABCD'[choice]+'：'+text);}button.disabled=practice.revealed;button.setAttribute('aria-pressed',String(practice.choice===choice));if(practice.revealed&&choice===q.answer)button.classList.add('learning-correct');button.onclick=()=>{if(!practice||practice.revealed||getUser()?.uid!==practice.owner)return;practice.choice=choice;draw();};options.append(button);});dialog.append(options);}
  if(practice.revealed){const feedback=el('p',(practice.review?'答案：':practice.choice===q.answer?'答啱！答案：':'今次未啱。答案：')+q.options[q.answer]+'。'+q.explanation,'learning-feedback');feedback.setAttribute('role','status');dialog.append(feedback);const source=el('a',q.source.label+' ↗');source.href=q.source.url;source.target='_blank';source.rel='noopener noreferrer';dialog.append(source);const next=el('button',practice.index+1===practice.questions.length?'查看練習結果':'下一題','primary');next.type='button';next.onclick=()=>{if(!practice||getUser()?.uid!==practice.owner)return;practice.index++;practice.choice=null;practice.revealed=practice.review;draw();};dialog.append(next);}
  else{const confirm=el('button','確認練習答案','primary');confirm.type='button';confirm.disabled=practice.choice===null;confirm.onclick=()=>{if(!practice||practice.revealed||practice.choice===null||getUser()?.uid!==practice.owner)return;practice.revealed=true;if(practice.choice===q.answer)practice.score++;draw();};dialog.append(confirm);}
 });}
 return {mount,setIdentity};
}
