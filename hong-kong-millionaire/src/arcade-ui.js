import {setChoiceImage} from './choice-image.js';
import {withDialogScroll,openModal} from './dialog-scroll.js';
import {createTransitionRetry,timingWait} from './transition-retry.js';
import {liveSessionPrize} from './session-prize.js';
import {questionView} from './question-view.js';
import {paintQuestionImage} from './visual-effects.js';
import {optionOrder} from './choice-order.js';
import {ART} from './art.js';
import {titleFor,PRIZES,MODE_NAMES,questionById,QUESTION_MS,hkDay,isLastTenSeconds} from './game.js';
import {isWeekend,weekendKey,WEEKEND_LIMIT,WEEKEND_PASS_PRICE,RETRY_PRICE,retryPrice,retryDiscount,weekendDiscount,weekendPassPrice} from './economy.js';
import {TOPICS,asyncRoom,roomDeadline,roomAnswerHours,ROOM_ASYNC_HOURS,sessionQuestion,sessionRemaining,sessionRemoved,sessionVotes,sessionPresentation,sessionReviewReady,sessionTerminal,ROOM_INTERVAL,ROOM_DURATION,ROOM_FEE_RESERVE,ROOM_FEE_V3,ROOM_ENTRY_MAX,ROOM_TARGET_OPTIONS,MAX_HOSTED_ROOMS,MAX_JOINED_ROOMS,activeHostedRooms,activeJoinedRooms,roomTargetPlayers,roomFeeShare,roomCode,roomFeeReserve,roomPlayerFee,roomCanFinish} from './session-engine.js';
import {celebrateMillion} from './celebrations.js';
import {playExit} from './reward-effects.js';
const money=n=>'$'+Number(n).toLocaleString('en-HK'),el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
const snapshotKey=r=>r?[r.id,r.index,r.phase,r.questionAt,r.halfFor,r.phoneFor,r.audienceFor,r.correct,r.credited].join(':'):'';
export function installArcade({cloud,getUser,getProfile,login,onShop=()=>{},onChange=()=>{},onComplete=()=>{},onLearning=()=>{},canStart=()=>true,soundEnabled=()=>false,showtime=null}){
 const dialog=el('dialog','','wide-dialog arcade-dialog');dialog.id='arcade-dialog';dialog.setAttribute('aria-labelledby','arcade-title');
 dialog.innerHTML='<div class="arcade-top"><header class="arcade-header"><div><h2 id="arcade-title">街坊遊樂場</h2></div><button class="close-button" type="button" aria-label="關閉遊樂場">×</button></header><nav class="arcade-toolbar" aria-label="遊樂場操作"><button id="arcade-lobby" class="outline arcade-back-button" type="button">遊樂場首頁</button><button id="arcade-retry" class="outline" type="button">重新整理</button></nav></div><p id="arcade-status" class="status" role="status" aria-live="polite"></p><button id="arcade-ticket-recover" class="outline" type="button" hidden>核對上次購票</button><main id="arcade-content"></main>';
 document.body.append(dialog);const $=id=>dialog.querySelector('#'+id);dialog.querySelector('.close-button').onclick=()=>{if(view==='game'){view='home';render();refreshMyRooms();}else dialog.close();};
 const hint=el('dialog');hint.id='arcade-hint';hint.innerHTML='<button class="close-button" type="button" aria-label="關閉提示">×</button><h2 id="arcade-hint-title"></h2><div id="arcade-hint-body"></div>';document.body.append(hint);hint.querySelector('button').onclick=()=>hint.close();
 const alerts=[dialog,hint].map((container,i)=>{
  const node=el('p','最後 10 秒，記得鎖定答案！','ten-second-alert');
  node.id=i?'arcade-hint-ten-second-alert':'arcade-ten-second-alert';
  node.setAttribute('role','status');node.hidden=true;
  container.prepend(node);return node;
 });
 const confirm=el('dialog');confirm.id='arcade-ticket-confirm';confirm.setAttribute('aria-labelledby','arcade-ticket-title');confirm.innerHTML='<h2 id="arcade-ticket-title"></h2><p id="arcade-ticket-copy"></p><button id="arcade-ticket-buy" class="primary" type="button">確認購買</button><button class="outline" type="button">先再看看</button>';document.body.append(confirm);confirm.querySelector('.outline').onclick=()=>confirm.close();
 let visualObserver=null,visualAnimation=null;
 let uid=null,epoch=0,state=null,room=null,run=null,view='home',lastView='home',selection=null,pending=null,stopRoom=null,stopRun=null,starting=false,auto=false,lastRender='',paintedQuizKey='',loadId=0,roomFetch=0,openRoomList=null,myRoomList=[];
 let ticketIntent=null,renderedDay=hkDay();
 const purchaseKey=()=>uid?'sky.hkm.shop.pending.'+uid:null;
 function purchasePending(){try{return JSON.parse(localStorage.getItem(purchaseKey()));}catch{return null;}}
 const isTicket=action=>['pass','retry-ticket'].includes(action?.type);
 const status=text=>{const node=$('arcade-status');if(node.textContent!==text)node.textContent=text;};
 const button=(text,fn,disabled=false,cls='outline')=>{const b=el('button',text,cls);b.type='button';b.disabled=!!disabled;b.onclick=fn;return b;};
 const now=()=>cloud.sessionNow?.()??Date.now();
 const reviewReady=()=>sessionReviewReady(run,room,cloud.sessionSafeNow?.()??now());
 const transitionRetry=createTransitionRetry();
 let autoPaused=false,retryAt=0,failureCount=0;const rebated=new Set();
 const resetFailures=()=>{autoPaused=false;retryAt=0;failureCount=0;};
 const automaticReady=()=>!autoPaused&&performance.now()>=retryAt;
 function failed(error){if(timingWait(error)){retryAt=performance.now()+400;return;}failureCount++;const code=String(error?.code??error?.message??'').replace(/^firestore\//,'');autoPaused=['permission-denied','unauthenticated','not-configured'].includes(code)||failureCount>=3;retryAt=performance.now()+Math.min(8000,1000*2**(failureCount-1));}
 const descriptor=r=>({id:r.id,kind:r.kind,room:r.room});
 function setIdentity(next){if(uid===next)return;resetFailures();transitionRetry.reset();rebated.clear();uid=next;epoch++;loadId++;stopRoom?.();stopRun?.();stopRoom=stopRun=null;run=room=state=pending=null;myRoomList=[];openRoomList=null;ticketIntent=null;starting=auto=false;view='home';dialog.close();hint.close();confirm.close();}
 function refreshMyRooms(){if(!uid||typeof cloud.myRooms!=='function')return Promise.resolve();const actor=uid,version=epoch;return cloud.myRooms().then(rows=>{if(uid===actor&&epoch===version){myRoomList=rows;if(view==='home'||view==='create'||view==='join'||view==='room')render();}}).catch(()=>{});}
 async function bounded(promise){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Object.assign(Error('request-timeout'),{code:'unavailable'})),10000);})]);}finally{clearTimeout(timer);}}
 async function wallet(){const actor=uid,version=epoch,next=await cloud.wallet();if(uid===actor&&epoch===version){if(!state||next.wallet.revision>=state.wallet.revision){state=next;onChange(next);if(view==='home')render();}}return next;}
 async function operation(key,fn,label='正在連接…'){
  if(pending||!uid)return false;const token={key,epoch};pending=token;status(label);render();
  try{await bounded(fn(()=>epoch===token.epoch&&pending===token));if(epoch===token.epoch){resetFailures();status('');}return true;}
  catch(error){if(epoch===token.epoch){failed(error);status(cloud.errorText(error)+(autoPaused?' 自動重試已暫停；請按「重新整理」核對。':' 稍後會重試；亦可按「重新整理」。'));}return false;}
  finally{if(pending===token){pending=null;render();}}
 }
 function requestTicket(action,title,cost){
  if(pending||!uid||!state)return;if(purchasePending()){status('請先核對上次操作，再開始新的購買。');render();return;}
  ticketIntent={action,uid,epoch,day:hkDay()};confirm.querySelector('h2').textContent=title;confirm.querySelector('p').textContent='將使用 '+money(cost)+' 獎金。目前可用 '+money(state.balance)+'。';openModal(confirm);
 }
 confirm.querySelector('#arcade-ticket-buy').onclick=()=>{
  const intent=ticketIntent;confirm.close();ticketIntent=null;if(!intent||intent.uid!==uid||intent.epoch!==epoch)return;
  if(intent.day!==hkDay()||isTicket(intent.action)&&intent.action.price!==(intent.action.type==='pass'?weekendPassPrice():retryPrice())){status('今日折扣已更新，請重新確認價格。');render();return;}
  buyTicket(intent.action);
 };
 function clearPurchase(key,requestId){try{if(JSON.parse(localStorage.getItem(key))?.requestId===requestId)localStorage.removeItem(key);}catch{}}
 async function confirmPurchase(action,current){
  const key=purchaseKey(),version=epoch,next=await cloud.purchaseStatus(action);if(!current()||epoch!==version||key!==purchaseKey())return false;
  if(!state||next.wallet.revision>=state.wallet.revision){state=next;onChange(next);}
  if(next.confirmed){clearPurchase(key,action.requestId);return true;}return false;
 }
 async function buyTicket(action){
  if(pending||!uid||!isTicket(action))return;const saved=purchasePending();if(saved&&saved.requestId!==action.requestId){status('請先核對上次操作，再開始新的購買。');render();return;}
  const key=purchaseKey(),version=epoch,payload={...action,day:action.day??hkDay(),requestId:action.requestId??crypto.randomUUID()};let quoteExpired=false;
  const clearReceipt=()=>clearPurchase(key,payload.requestId);
  const ok=await operation('ticket',async current=>{
   try{localStorage.setItem(key,JSON.stringify(payload));}catch{}
   try{const next=await cloud.shop(payload);if(current()){state=next;onChange(next);clearReceipt();}}
   catch(error){if(current()){try{if(await confirmPurchase(payload,current))return;}catch{}if(current()&&String(error.code??error.message).replace(/^firestore\//,'')==='quote-expired'){quoteExpired=true;clearReceipt();}}throw error;}
  },'正在核對購票…');
  if(epoch===version&&key===purchaseKey()){
   if(ok)status(action.type==='pass'?'已購買本週末通行券，星期六、日可開始挑戰。':'已購買今天的再挑戰券，可以開始挑戰。');
   else if(quoteExpired)status(action.type==='pass'?'週末通行券已換期，請重新確認本週末購票。':'今日折扣已更新，請重新確認價格。');
   else if(purchasePending()?.requestId===payload.requestId)status($('arcade-status').textContent+' 購票結果仍未確認，請按「核對上次購票」；同一收據不會重複扣款。');
   render();
  }
 }
 async function recoverPurchase(){
  const action=purchasePending(),actor=uid,version=epoch;if(!isTicket(action)){if(action){dialog.close();onShop();}return;}
  let confirmed=false;const ok=await operation('receipt',async current=>{confirmed=await confirmPurchase(action,current);},'正在核對購票…');
  if(!ok||uid!==actor||epoch!==version)return;if(confirmed){status('購票已確認，資格與剩餘次數已同步。');render();}else if(purchasePending()?.requestId===action.requestId)buyTicket(action);
 }
 async function bindRun(value,{calibrate=true}={}){
  if(!value)return;const version=epoch;if(calibrate&&value.phase!=='finished'&&typeof cloud.syncSessionClock==='function')value=await (typeof cloud.resumeSession==='function'?cloud.resumeSession(descriptor(value)):cloud.syncSessionClock(descriptor(value)));if(version!==epoch)return;stopRun?.();stopRun=null;acceptRun(value);view='game';
  if(!asyncRoom(value)&&typeof cloud.watchSession==='function'){const stop=await cloud.watchSession(descriptor(value),next=>{if(epoch===version&&run?.id===value.id&&next?.id===value.id)acceptRun(next);},error=>{if(epoch===version){failed(error);status(cloud.errorText(error)+' 請重新整理。');}});if(version!==epoch)stop?.();else stopRun=stop;}
  render();
  if(value.kind==='room'&&!rebated.has(value.room)){const actor=uid;rebated.add(value.room);cloud.claimRoom(value.room).then(next=>{if(uid===actor&&epoch===version){room=next.room;state=next;onChange(next);updateRoomProgress();}}).catch(()=>{});}
 }
 function acceptRun(next){
  if(run?.id===next.id){if(next.index<run.index||run.phase==='finished'&&next.phase!=='finished')return;if(next.index===run.index&&run.phase==='reveal'&&next.phase==='playing')return;}
  const changed=snapshotKey(next)!==snapshotKey(run),finished=next.phase==='finished'&&run?.phase!=='finished';run=next;if(changed){selection=null;lastRender='';hint.close();render();}
  if(finished)onComplete(next);
  if(finished)wallet().then(()=>{if(run?.id===next.id){render();celebrateMillion(next);}}).catch(()=>{});
 }
 const photoLoads=new Map();
 async function preloadRoomPhotos(value){
  if(value.kind!=='room')return;
  const images=sessionQuestion(value)?.choiceImages;if(!images)return;
  await Promise.all(images.map(url=>{
   if(!photoLoads.has(url))photoLoads.set(url,new Promise((resolve,reject)=>{const image=new Image();image.onload=resolve;image.onerror=()=>{photoLoads.delete(url);reject(Error('image-unavailable'));};image.src=url;}));
   return photoLoads.get(url);
  }));
 }
 async function move(action,{automatic=false}={}){
  if(automatic&&!automaticReady())return;if(!automatic){resetFailures();transitionRetry.reset();}
  if(!run||run.phase==='finished'||pending)return;const old=run;
  await operation('move',async current=>{
   if(action.type==='next'){await preloadRoomPhotos({...old,index:old.index+1});if(!current())return;}
   let next,calibrated=false;const canCalibrate=typeof cloud.syncSessionClock==='function';
   try{next=await cloud.moveSession(descriptor(old),action,{expected:{index:old.index,phase:old.phase,questionAt:old.questionAt}});}
   catch(error){if(current()&&error.run?.uid===uid&&error.run.id===old.id)acceptRun(error.run);if(!canCalibrate||!timingWait(error)||!current())throw error;next=await cloud.syncSessionClock(descriptor(old));calibrated=true;}
   if(current()&&canCalibrate&&!calibrated&&snapshotKey(next)===snapshotKey(old))next=await cloud.syncSessionClock(descriptor(old));
   if(current()&&next)acceptRun(next);
  },action.type==='answer'?'答案傳送中…':automatic?'正在同步下一題…':action.type==='next'?'正在載入下一題…':action.type==='life'?'正在取用錦囊…':'正在結算本局…');
 }
 async function startWeekend(kind='weekend'){if(!canStart()){status('先完成目前的每日熱座，再加入額外挑戰。');return;}await operation('start',async current=>{const next=await cloud.startSession({kind});if(current()){await bindRun(next,{calibrate:false});wallet().catch(()=>{});}});}
 async function startRoomSession(manual=false){
  if(manual===true)resetFailures();if(!automaticReady())return;
  if(starting||pending||!room||room.status!=='playing'||!room.players.includes(uid)||run?.room===room.id&&run.phase==='finished'||!canStart())return;
  starting=true;const id=room.id,version=epoch;
  try{await operation('start-room',async current=>{await preloadRoomPhotos({kind:'room',topic:room.topic,seed:room.seed,index:0,questionOrderEdition:room.questionOrderEdition??1});if(!current())return;const next=await cloud.startSession({kind:'room',room:id});if(current()&&room?.id===id){await bindRun(next,{calibrate:false});wallet().catch(()=>{});}});}finally{if(version===epoch)starting=false;}
 }
 async function attach(id){
  const version=epoch;stopRoom?.();stopRoom=null;const request=++roomFetch,next=await cloud.getRoom(id);if(version!==epoch||request!==roomFetch)return;if(!next)throw Error('room-missing');room=next;view='room';render();
  if(next.mode==='async'&&next.status!=='lobby')return;
  const stop=await cloud.watchRoom(id,value=>{if(epoch!==version||request!==roomFetch||!value)return;room=value;
   // A peer's roster/score update never starts another generic task or rebuilds answer controls.
   if(view==='room'){render();if(value.mode!=='async'&&value.status==='playing'&&value.players.includes(uid)&&!(run?.room===id&&run.phase==='finished'))queueMicrotask(startRoomSession);}
   else updateRoomProgress();
  },error=>{if(epoch===version)status(cloud.errorText(error));});if(version!==epoch)stop?.();else stopRoom=stop;
 }
 function updateRoomProgress(){const info=$('room-live');if(info&&room)info.textContent=room.players.filter(p=>room.scores[p]?.finished).length+'／'+room.players.length+' 人已交卷';const ready=$('room-finish');if(ready)ready.disabled=!!pending||!roomCanFinish(room,cloud.sessionSafeNow?.()??now());const review=$('arcade-review-open');if(review)review.disabled=!reviewReady();const note=$('arcade-review-wait');if(note)note.hidden=reviewReady();const result=$('arcade-content').querySelector('.arcade-result');if(result&&run?.kind==='room'&&reviewReady()&&!result.querySelector('.learning-radar'))onLearning(result,run);}
 function showHint(kind){const body=hint.querySelector('#arcade-hint-body');body.replaceChildren();hint.querySelector('h2').textContent=kind==='phone'?'香港地膽・模擬朋友':'模擬現場觀眾';if(kind==='phone'){body.append(el('p',sessionQuestion(run).hint),el('small','題庫預設的方向提示，不保證直接提供答案。'));}else{const votes=sessionVotes(run);optionOrder(run,sessionQuestion(run).id).forEach((choice,i)=>{const v=votes[choice];const row=el('div','','audience-row'),bar=el('progress');bar.max=100;bar.value=v;row.append(el('b','ABCD'[i]),bar,el('span',v+'%'));body.append(row);});body.append(el('small','系統模擬投票，觀眾亦可能答錯。'));}openModal(hint);}
 async function life(kind){const key={half:'halfFor',phone:'phoneFor',audience:'audienceFor'}[kind];if(run[key]>=0)return;await move({type:'life',kind});if(run?.[key]===run.index&&kind!=='half')showHint(kind);}
 const isRevealed=()=>run?.phase==='reveal'&&(run.kind!=='room'||asyncRoom(run)||now()>=run.questionAt+QUESTION_MS);
 function quiz(list){
  if(!run)return;const q=sessionQuestion(run),revealed=isRevealed(),head=el('div','','arcade-score');head.append(el('strong',run.kind==='room'?'街坊對戰':run.kind==='retry'?'再挑戰一次':'週末狂熱'),el('span','第 '+(run.index+1)+'／'+run.count+' 題'),el('b','答對 '+run.correct+' 題'));list.append(head);
  if(run.phase==='finished'){
   const result=el('section','','arcade-result');result.append(el('div','','gacha-icon'));result.firstChild.dataset.icon='trophy';result.append(el('h3',run.kind==='room'?'已交卷！':run.kind==='weekend'?'週末狂熱完成！':titleFor(run.payout).name),el('strong',run.kind==='room'?run.correct+'／10':money(run.kind==='weekend'?run.credit:run.payout),'result-prize'),el('p',run.kind==='room'?(asyncRoom(run)?run.endedAt>=run.deadlineAt?'本局已逾交卷期限，不列入房間勝負；請到房間核對結算。':'全員交卷或作答期限屆滿後可結算。請到房間更新狀態，勝出者取得全池獎金。':'等齊街坊即可立即結算。勝出者取得全池獎金。'):run.kind==='weekend'?'本場獎金已入帳；不計入每日榜。':'本場入帳 '+money(run.credit)+'；不計入每日榜。'));
   const review=button('查看本局解說',()=>{if(!reviewReady())return;hint.querySelector('h2').textContent='本局香港故事';const body=hint.querySelector('#arcade-hint-body');body.replaceChildren();for(const a of Object.values(run.answers)){const question=questionById(a.qid);if(question){const item=el('article','','arcade-review');item.append(el('h3',questionView(question).question),el('p','答案：'+question.options[question.answer]),el('p',question.explanation));body.append(item);}}openModal(hint);},!reviewReady());review.id='arcade-review-open';result.append(review);
   if(run.kind==='room'){const note=el('small',asyncRoom(run)?'全員交卷或房間結算後，即可查看解說。':'本題揭曉或全員交卷後，即可查看解說。');note.id='arcade-review-wait';result.append(note);}
   if(run.kind==='room'){result.append(button('查看房間及結算',()=>operation('room',()=>attach(run.room)),false,'primary'));const live=el('p');live.id='room-live';result.append(live);}
   else result.append(button('返回遊樂場',()=>{view='home';render();}));list.append(result);if(run.kind!=='room'||reviewReady())onLearning(result,run);updateRoomProgress();celebrateMillion(run);onComplete(run);if(run.reason==='walk')playExit(run,state?.wallet?.exit,soundEnabled());return;
  }
  const prize=liveSessionPrize(run);if(prize!==null){const live=el('div','','arcade-live-prize');live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.append(el('span','本場累積'),el('strong',money(prize)),el('small','結算後入賬'));list.append(live);}
  const timer=el('div','','arcade-timer');timer.id='arcade-clock';timer.setAttribute('role','timer');list.append(timer);
  const p=sessionPresentation(run,now()),shown=questionView(q,p.mode),visual=el('div','','arcade-visual');let image=null;
  if(q.choiceImages){visual.hidden=true;}else if(p.mode==='text'||q.textOnly){const art=el('span','','quiz-mascot');art.dataset.icon='bao';visual.append(art);}else{image=new Image();image.src=ART[q.art];visual.append(image);}
  const badge=el('small',revealed&&!asyncRoom(run)?'完整插畫':MODE_NAMES[p.mode]);visual.append(badge);if(selection!==null&&run.phase==='playing'&&showtime)visual.append(el('small',showtime.prompt(run),'arcade-host-caption'));list.append(visual,el('h3',shown.question,'arcade-question'));
  if(image){const paint=()=>{visualAnimation?.cancel();visualAnimation=paintQuestionImage(image,visual,q,{...p,complete:revealed&&!asyncRoom(run),key:run.uid+':'+run.id+':'+run.index},now()-run.questionAt,QUESTION_MS);};paint();visualObserver=new ResizeObserver(paint);visualObserver.observe(visual);}
  const options=el('div','',q.choiceImages?'arcade-options photo-options':'arcade-options'),removed=sessionRemoved(run);for(const [display,i]of optionOrder(run,q.id).entries()){const b=button('',()=>{selection=i;render();},run.phase!=='playing'||removed.includes(i),'answer-option');b.append(el('span','ABCD'[display],'answer-letter'));if(q.choiceImages&&!removed.includes(i)){const image=new Image();setChoiceImage(image,q,i);b.append(image);b.setAttribute('aria-label','相片 '+ 'ABCD'[display]+'：'+q.options[i]);}else b.append(el('span',removed.includes(i)?'已刪除':q.options[i],'answer-text'));b.dataset.choice=i;b.setAttribute('aria-pressed',String(selection===i||run.phase==='reveal'&&run.choice===i));if(revealed&&!asyncRoom(run)){if(i===q.answer)b.classList.add('correct');if(i===run.choice&&run.outcome==='wrong')b.classList.add('wrong');}options.append(b);}list.append(options);
  if(run.phase==='playing'){
   const actions=el('div','',run.kind==='room'?'arcade-actions':'arcade-actions quiz-actions');actions.append(button(selection===null?'選一個答案':'確定答案',()=>move({type:'answer',choice:selection}),selection===null,'primary arcade-confirm-answer'),button(run.kind==='room'?'提早交卷':'割禾青',()=>{hint.querySelector('h2').textContent='確定提早離場？';hint.querySelector('#arcade-hint-body').replaceChildren(el('p',run.kind==='room'?'剩餘題目不作答，按目前成績交卷。':run.kind==='weekend'?'本場按答啱題數結算：首10題每題 $5,000，第11–15題每題 $10,000。':'帶走 '+money(run.correct?PRIZES[run.correct-1]:0)+' 成績。'),button('確認離場',()=>{hint.close();move({type:'walk'});},false,'primary'));openModal(hint);},false));list.append(actions);
   const lives=el('div','','arcade-lives');for(const [kind,label,key]of [['half','50:50','halfFor'],['phone','問朋友','phoneFor'],['audience','問觀眾','audienceFor']])lives.append(button(label,()=>life(kind),run[key]>=0));list.append(lives);
  }else if(!revealed)list.append(el('p','已作答，倒數結束後一起揭曉。','arcade-await'));
  else if(asyncRoom(run)){const reveal=el('section','','arcade-reveal'),done=sessionTerminal(run,now());reveal.append(el('h3','答案已記錄'),el('p','各人分開作答；全員交卷或房間結算後開放解說。'),button(done?'完成交卷':'下一題',()=>move({type:done?'finish':'next'}),false,'primary'+(done?'':' arcade-next-question')));list.append(reveal);}
  else{const reveal=el('section','','arcade-reveal'),done=sessionTerminal(run,now());reveal.append(el('h3',run.outcome==='correct'?'答啱！':'本題'+({wrong:'答錯',timeout:'時間到',walk:'已放棄'}[run.outcome]??'已結束')));if(run.kind!=='room')reveal.append(el('p',q.explanation),button(done?'查看本局結果':'下一題',()=>move({type:done?'finish':'next'}),false,'primary'+(done?'':' arcade-next-question')));else reveal.append(el('p','答案：'+q.options[q.answer]),button('查看解說',()=>{hint.querySelector('h2').textContent='香港小知識';hint.querySelector('#arcade-hint-body').replaceChildren(el('p',q.explanation));openModal(hint);}));list.append(reveal);}
  clock(false);
 }
 async function startRoomFromHome(roomId){
  if(!canStart()){status('先完成目前的每日熱座，再加入額外挑戰。');return;}
  const ok=await operation('find',()=>attach(roomId));
  if(ok&&room?.id===roomId&&room.status==='playing'&&!room.scores[uid]?.finished)await startRoomSession(true);
 }
 function homeActiveSection(list,w,hosted,joined){
  const activeRooms=[...hosted,...joined];
  const unclaimed=(myRoomList??[]).filter(r=>r.players?.includes(uid)&&(r.status==='finished'&&r.winner===uid&&!r.paidTo||r.status==='cancelled'&&!r.refunds?.[uid]));
  const activeRoomHandled=w?.activeKind==='room'&&activeRooms.some(r=>r.id===w.activeRoom&&r.status==='playing'&&!r.scores?.[uid]?.finished);
  if(w?.activeSession&&!activeRoomHandled)list.append(button('繼續未完成挑戰',resumeChallenge,!canStart(),'primary arcade-resume-button'));
  if(!activeRooms.length&&!unclaimed.length)return;
  const panel=el('section','','arcade-active-panel');
  panel.append(el('h3','我的進行中挑戰'));
  for(const r of activeRooms){
   const target=roomTargetPlayers(r),topicName=TOPICS.find(t=>t.id===r.topic)?.name??'香港綜合',isHost=r.hostUid===uid;
   const card=el('article','','arcade-active-card');
   const top=el('div','','open-room-top');
   const stateText=r.status==='lobby'?`等候中 ${r.players.length}／${target} 人`:r.scores?.[uid]?.finished?'已交卷':'對戰中';
   top.append(el('strong',topicName),el('span',(isHost?'我開的房':'已參加')+' · '+stateText,'open-room-seats'));
   const meta=el('div','','open-room-meta');meta.append(el('span',`代號 ${r.id}`),el('span',`獎金池 ${money(r.pool)}`));
   const actions=el('div','','arcade-active-actions');
   if(r.status==='playing'&&!r.scores?.[uid]?.finished){
    const isCurrentActive=w?.activeKind==='room'&&w.activeRoom===r.id;
    const otherActive=!!w?.activeSession&&!isCurrentActive;
    const expired=r.mode==='async'&&now()>=roomDeadline(r);
    if(isCurrentActive){
     actions.append(button('繼續未完成挑戰',resumeChallenge,!canStart()||!!pending,'primary arcade-resume-button'));
    }else if(otherActive){
     actions.append(button('先完成目前進行中的挑戰',()=>{},true,'primary'),button('查看房間',()=>operation('find',()=>attach(r.id)),!!pending,'outline'));
    }else{
     actions.append(button(expired?'已逾截止 · 查看房間':'開始我的挑戰',()=>expired?operation('find',()=>attach(r.id)):startRoomFromHome(r.id),!canStart()&&!expired||!!pending,'primary arcade-resume-button'));
    }
   }else if(r.status==='playing'&&r.scores?.[uid]?.finished){
    const doneCount=r.players.filter(p=>r.scores?.[p]?.finished).length,ready=roomCanFinish(r,cloud.sessionSafeNow?.()??now());
    actions.append(button(ready?'立即核對全場結果':`查看房間進度（${doneCount}／${r.players.length} 人已交卷）`,()=>operation('find',()=>attach(r.id)),!!pending,ready?'primary':'outline'));
   }else{
    actions.append(button(`查看／管理房間（尚欠 ${Math.max(0,target-r.players.length)} 人）`,()=>operation('find',()=>attach(r.id)),!!pending,'outline'));
   }
   card.append(top,meta,actions);panel.append(card);
  }
  for(const r of unclaimed){
   const topicName=TOPICS.find(t=>t.id===r.topic)?.name??'香港綜合',isWin=r.status==='finished'&&r.winner===uid&&!r.paidTo;
   const card=el('article','','arcade-active-card is-claim');
   const top=el('div','','open-room-top');top.append(el('strong',topicName),el('span',isWin?'待領獎金':'待領退款','open-room-seats is-claim'));
   const meta=el('div','','open-room-meta');meta.append(el('span',`代號 ${r.id}`),el('span',isWin?`全池 ${money(r.pool)}`:'房間已取消'));
   const actions=el('div','','arcade-active-actions');
   actions.append(button(isWin?`領取全池 ${money(r.pool)}`:'進入領回退款',()=>operation('find',()=>attach(r.id)),!!pending,'primary arcade-resume-button'));
   card.append(top,meta,actions);panel.append(card);
  }
  list.append(panel);
 }
 function home(list){
  renderedDay=hkDay();const w=state?.wallet,blocked=!!pending||!state||!!purchasePending(),balance=el('div','','wallet-summary arcade-balance');balance.append(el('span','可用獎金'),el('strong',state?money(state.balance):'—'));list.append(balance);
  const hosted=activeHostedRooms(myRoomList,uid,now()),atHostLimit=hosted.length>=MAX_HOSTED_ROOMS;
  const joined=activeJoinedRooms(myRoomList,uid,now()),atJoinLimit=joined.length>=MAX_JOINED_ROOMS;
  homeActiveSection(list,w,hosted,joined);
  const createCopy=atHostLimit?`已開 ${hosted.length}／${MAX_HOSTED_ROOMS} 間 · 點此查看／管理`:`同時最多開 ${MAX_HOSTED_ROOMS} 間 · 滿員自動開賽`;
  const joinCopy=atJoinLimit?`已參加 ${joined.length}／${MAX_JOINED_ROOMS} 間 · 點此查看該房`:`同時最多參加 ${MAX_JOINED_ROOMS} 間 · 瀏覽房間或輸入代號`;
  const grid=el('div','','arcade-entry-grid');for(const [to,title,copy,icon]of [['create','我來開房',createCopy,'tram'],['join','加入街坊房',joinCopy,'lantern']]){const card=button('',()=>{view=to;if(to==='join'){openRoomList=null;render();loadOpenRooms();refreshMyRooms();}else{render();if(to==='create')refreshMyRooms();}},false,'arcade-entry');const picture=el('span','','arcade-entry-art');picture.dataset.icon=icon;card.append(picture,el('strong',title),el('small',copy));grid.append(card);}list.append(grid);
  const today=hkDay(),cost=retryPrice(today),retry=el('section','','weekend-compact retry-compact'),ready=w?.retryBoughtDay===today&&w?.retryUsedDay!==today,bought=w?.retryBoughtDay===today,price=el('div','','ticket-price');
  price.append(el('del',money(RETRY_PRICE),'original-price'),el('span','今日'+retryDiscount(today)+'折','daily-discount'),el('strong',money(cost),'reward-price'));
  retry.append(el('h3','再挑戰一次'),el('p','全新隨機15題，最高1,000,000。每天最多購買及使用一次，不計入每日榜。'),price,el('b',ready?'今天尚有1次機會':bought?'今天機會已使用':'今日限用一次'),button(ready?'開始再挑戰':bought?'明天再嚟':'購買今天再挑戰券',()=>ready?startWeekend('retry'):requestTicket({type:'retry-ticket',day:today,price:cost},'購買今天再挑戰券？',cost),blocked||bought&&!ready||!bought&&state?.balance<cost,'primary'+(bought&&!ready?' ticket-closed-label':!bought?' ticket-buy-button':'')));
  const passCost=weekendPassPrice(today),passPrice=el('div','','ticket-price');
  passPrice.append(el('del',money(WEEKEND_PASS_PRICE),'original-price'),el('span','今日'+weekendDiscount(today)+'折','daily-discount'),el('strong',money(passCost),'reward-price'));
  const passDay=weekendKey(),dates=[passDay,passDay+1].map(d=>new Intl.DateTimeFormat('zh-HK',{timeZone:'UTC',month:'numeric',day:'numeric'}).format(new Date(d*86400000))).join('—'),pass=el('section','','weekend-compact');
  pass.append(el('h3','週末狂熱'),el('p',dates+'（香港時間）· 隨機15題，整個週末合共最多玩5次。第1–10題每題 $5,000，第11–15題每題 $10,000；全中 $100,000。不計入每日榜。'));
  const owned=w?.pass===passDay,left=owned?Math.max(0,WEEKEND_LIMIT-(w.passUses??0)):0;pass.append(passPrice,el('b',owned?'本週末剩餘 '+left+'／5 次':'一張通行券，五次挑戰'),button(owned?(isWeekend()?'開始週末挑戰':'星期六、日開放'):'購買本週末通行',()=>owned?startWeekend():requestTicket({type:'pass',day:today,price:passCost},'購買週末通行？',passCost),blocked||owned&&(!isWeekend()||!left)||!owned&&state?.balance<passCost,'primary'+(owned&&!isWeekend()?' ticket-closed-label':owned?' arcade-boost-control':' ticket-buy-button')));list.append(button('我的房間紀錄',()=>loadRooms(),false,'outline arcade-boost-control'),retry,pass);
 }
 function create(list){
  const hosted=activeHostedRooms(myRoomList,uid,now()),atLimit=hosted.length>=MAX_HOSTED_ROOMS;
  const quota=el('section','','room-quota-banner'+(atLimit?' is-full':''));
  quota.append(el('strong',atLimit?`你目前已開 ${hosted.length}／${MAX_HOSTED_ROOMS} 間街坊房（已達上限）`:`目前開房額度：${hosted.length}／${MAX_HOSTED_ROOMS} 間（每人同時最多開 ${MAX_HOSTED_ROOMS} 間）`));
  if(atLimit){
   quota.append(el('p','請先進入現有房間取消（未開賽可全額退款），或等比賽結算後再新開房間。','quiet'));
   const wrap=el('div','','room-quota-list');
   for(const r of hosted){
    const target=roomTargetPlayers(r),topicName=TOPICS.find(t=>t.id===r.topic)?.name??'香港綜合',stateLabel=r.status==='lobby'?'等候街坊加入':'進行中';
    const card=button('',()=>operation('find',()=>attach(r.id)),!!pending,'open-room-card');
    const top=el('div','','open-room-top');top.append(el('strong',topicName),el('span',`${stateLabel} · ${r.players.length}／${target} 人`,'open-room-seats'));
    const meta=el('div','','open-room-meta');meta.append(el('span',`代號 ${r.id}`),el('span','點擊進入查看／取消 →'));
    card.append(top,meta);wrap.append(card);
   }
   quota.append(wrap);
  }
  list.append(quota);
  const form=el('form','','room-form');form.innerHTML=`<h3>開個街坊房</h3><label>題目專場<select name="topic"></select></label><label>滿人自動開賽人數<select name="targetPlayers"></select></label><label>每人參加費（全數入獎金池）<input name="entryFee" type="number" inputmode="numeric" min="1000" max="${ROOM_ENTRY_MAX}" step="1" placeholder="請輸入整數金額" required></label><div class="room-cost-preview"></div><p class="quiet">開房費 ${money(ROOM_FEE_V3)} 由選定人數均分；集齊人數系統即自動開賽，${ROOM_ASYNC_HOURS}小時內各自作答。開賽前取消全數退還。</p><button class="primary" type="submit">${atLimit?`已達上限（${MAX_HOSTED_ROOMS}／${MAX_HOSTED_ROOMS} 間）`:'確認開房'}</button>`;
  const topics=form.querySelector('select[name=topic]');topics.replaceChildren(...TOPICS.filter(topic=>topic.id!=='photos').map(topic=>{const option=el('option',topic.name);option.value=topic.id;return option;}));
  const targets=form.querySelector('select[name=targetPlayers]');targets.replaceChildren(...ROOM_TARGET_OPTIONS.map(n=>{const option=el('option',`${n} 人（每人開房費 ${money(roomFeeShare(n,ROOM_FEE_V3))}）`);option.value=String(n);return option;}));
  const input=form.querySelector('input'),preview=form.querySelector('.room-cost-preview'),submitBtn=form.querySelector('button[type=submit]');
  submitBtn.disabled=atLimit||!!pending;
  const update=()=>{
   const target=Number(targets.value),share=roomFeeShare(target,ROOM_FEE_V3),fee=Number(input.value);
   preview.textContent=input.value&&Number.isInteger(fee)&&fee>=1000&&fee<=ROOM_ENTRY_MAX
    ?`每人開房費 ${money(share)} ＋ 參加費 ${money(fee)} ＝ 每人實付 ${money(fee+share)} · 滿 ${target} 人自動開賽（獎金池 ${money(fee*target)}）`
    :`已選 ${target} 人房 · 每人開房費 ${money(share)}（滿 ${target} 人自動開賽）· 請輸入 $1,000–$1,000,000 的整數參加費。`;
  };
  targets.onchange=update;input.oninput=update;update();
  form.onsubmit=e=>{e.preventDefault();if(atLimit){status(`你目前已開 ${MAX_HOSTED_ROOMS} 間街坊房，請先完成或取消現有房間。`);return;}if(!canStart()){status('請先完成每日熱座。');return;}const values=new FormData(form),payload={topic:values.get('topic'),targetPlayers:Number(values.get('targetPlayers')),entryFee:Number(values.get('entryFee')),code:roomCode()};try{localStorage.setItem('sky.hkm.pending-room.'+uid,JSON.stringify(payload));}catch{}createWith(payload);};list.append(form);
 }
 async function createWith(payload){await operation('create',async current=>{const id=await cloud.createRoom(payload);if(current()){try{localStorage.removeItem('sky.hkm.pending-room.'+uid);}catch{}await attach(id);wallet().catch(()=>{});refreshMyRooms();}});}
 async function loadOpenRooms(){
  if(typeof cloud.openRooms!=='function'){openRoomList=[];if(view==='join')render();return;}
  await operation('open-rooms',async current=>{const rows=await cloud.openRooms();if(current()){openRoomList=rows;if(view==='join')render();}},'正在搜尋開放房間…');
 }
 function join(list){
  const joinedRooms=activeJoinedRooms(myRoomList,uid,now()),atJoinLimit=joinedRooms.length>=MAX_JOINED_ROOMS;
  const quota=el('section','','room-quota-banner'+(atJoinLimit?' is-full':''));
  quota.append(el('strong',atJoinLimit?`你目前已參加 ${joinedRooms.length}／${MAX_JOINED_ROOMS} 間其他街坊建立的房間（已達上限）`:`目前參賽額度：${joinedRooms.length}／${MAX_JOINED_ROOMS} 間（每人同時最多參加 ${MAX_JOINED_ROOMS} 間他人房間）`));
  if(atJoinLimit){
   quota.append(el('p','請先完成該場挑戰或等房間結算／取消後，才可再加入其他街坊的房間。','quiet'));
   const wrap=el('div','','room-quota-list');
   for(const r of joinedRooms){
    const target=roomTargetPlayers(r),topicName=TOPICS.find(t=>t.id===r.topic)?.name??'香港綜合',stateLabel=r.status==='lobby'?'等候開賽':'進行中';
    const card=button('',()=>operation('find',()=>attach(r.id)),!!pending,'open-room-card');
    const top=el('div','','open-room-top');top.append(el('strong',topicName),el('span',`${stateLabel} · ${r.players.length}／${target} 人`,'open-room-seats'));
    const meta=el('div','','open-room-meta');meta.append(el('span',`房主：${r.hostName} · 代號 ${r.id}`),el('span','點擊進入房間 →'));
    card.append(top,meta);wrap.append(card);
   }
   quota.append(wrap);
  }
  list.append(quota);
  const panel=el('section','','open-rooms-panel'),head=el('div','','open-rooms-head');
  head.append(el('h3','開放中的街坊房'));
  panel.append(head);
  if(openRoomList===null)panel.append(el('p','正在載入開放中的街坊房…','quiet'));
  else if(!openRoomList.length)panel.append(el('p','目前未有開放中的街坊房，不如由你開一間等街坊加入！','quiet'),button('我去開房',()=>{view='create';render();},false,'primary'));
  else{
   const wrap=el('div','','open-room-list');
   for(const r of openRoomList){
    const target=roomTargetPlayers(r),share=roomFeeReserve(r),topicName=TOPICS.find(t=>t.id===r.topic)?.name??'香港綜合',joined=r.players.includes(uid);
    const card=button('',()=>operation('find',()=>attach(r.id)),!!pending,'open-room-card');
    const top=el('div','','open-room-top');top.append(el('strong',topicName),el('span',`${r.players.length}／${target} 人`,'open-room-seats'));
    const meta=el('div','','open-room-meta');meta.append(el('span',`房主：${r.hostName}`),el('span',`代號 ${r.id}`));
    const cost=el('div','','open-room-cost');cost.append(el('b',joined?'你已在房內 · 點擊查看':`實付 ${money(r.entryFee+share)}（參加費 ${money(r.entryFee)} ＋ 開房費 ${money(share)}）`),el('small',`滿員獎金池 ${money(r.entryFee*target)}`));
    card.append(top,meta,cost);wrap.append(card);
   }
   panel.append(wrap);
  }
  list.append(panel);
  const form=el('form','','room-form');form.innerHTML='<h3>或輸入 8 位房間代號</h3><label>房間代號<input name="code" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" minlength="8" maxlength="8" placeholder="例如 AB23CD45" required></label><p class="quiet">先查看參加費和街坊，再決定加入。</p><button class="primary" type="submit">查看房間</button>';form.onsubmit=e=>{e.preventDefault();const code=new FormData(form).get('code').trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{8}$/.test(code)){status('請輸入8位房間代號。');return;}operation('find',()=>attach(code));};list.append(form);
 }
 function roomView(list){
  if(!room){view='home';home(list);return;}const member=room.players.includes(uid),target=roomTargetPlayers(room),v3=room.feeVersion===3,box=el('section','','room-code-panel');box.append(el('span','房間代號'),el('strong',room.id),button('複製代號',async()=>{try{await navigator.clipboard.writeText(room.id);status('代號已複製。');}catch{status('房間代號：'+room.id);}}));list.append(box);
  const summary=el('div','','room-summary');summary.append(el('p',TOPICS.find(t=>t.id===room.topic)?.name??'香港綜合'),el('b','每人 '+money(room.entryFee)),el('strong','獎金池 '+money(room.pool)));list.append(summary);
  const roster=el('div','','room-roster');for(let i=0;i<target;i++){const p=room.players[i],seat=el('div','','room-seat');const won=room.status==='finished'&&p===room.winner;seat.classList.toggle('is-winner',won);const art=el('span','','seat-avatar');art.dataset.icon=won?'trophy':p?'bao':'lantern';seat.append(art,el(won?'mark':'b',p?room.names[p]:'等街坊加入',won?'winner-name':''),el('small',p?(room.status==='lobby'?'已報名':room.scores[p]?.finished?room.scores[p].correct+'／10・已交卷':room.mode==='async'?'尚未交卷':'作答中'):'空位'));roster.append(seat);}list.append(roster);
  if(room.status==='lobby'){
   list.append(el('p',`${v3?`集齊 ${target} 人自動開賽`:'2人起鎖定名單 · 最多4人'} · ${roomAnswerHours(room)}小時內各自作答 · 每題30秒`,'room-help'));
   if(!member){
    const joinedRooms=activeJoinedRooms(myRoomList,uid,now()),atJoinLimit=joinedRooms.length>=MAX_JOINED_ROOMS;
    if(atJoinLimit){
     const currentJoined=joinedRooms[0];
     list.append(el('p',`你目前已參加了一間其他街坊的房間（代號 ${currentJoined.id}），每人同時最多參加 ${MAX_JOINED_ROOMS} 間；請先完成或等該房結算後再加入新房。`,'quiet'),button('前往我已參加的房間',()=>operation('find',()=>attach(currentJoined.id)),!!pending,'outline'),button(`已達參賽上限（${MAX_JOINED_ROOMS}／${MAX_JOINED_ROOMS} 間）`,()=>{},true,'primary'));
    }else{
     list.append(el('p',v3?`加入實付 ${money(room.entryFee+roomFeeReserve(room))}（參加費 ${money(room.entryFee)} ＋ 開房費 ${money(roomFeeReserve(room))}），滿 ${target} 人即自動開賽。`:'加入先預收 '+money(room.entryFee+roomFeeReserve(room))+'，開局後按人數退回差額。','quiet'),button('確認付款並加入',()=>operation('join',async current=>{const next=await cloud.joinRoom(room.id);if(current()){room=next;wallet().catch(()=>{});refreshMyRooms();}}),!!pending,'primary'));
    }
   }
   if(room.hostUid===uid){
    if(v3)list.append(el('p',`等待街坊加入（尚欠 ${Math.max(0,target-room.players.length)} 人），集齊 ${target} 人系統即自動開始比賽。`,'room-fee-note'),button('取消房間並退款',()=>operation('cancel',async current=>{const next=await cloud.cancelRoom(room.id);if(current()){room=next;const credit=await cloud.claimRoom(room.id);if(current()){state=credit;onChange(credit);}refreshMyRooms();}}),!!pending));
    else list.append(button(room.players.length<2?'等多一位街坊':'鎖定名單，開放挑戰',()=>operation('room-start',async current=>{const next=await cloud.startRoom(room.id);if(current())room=next;}),!!pending||room.players.length<2,'primary'),button('取消房間並退款',()=>operation('cancel',async current=>{const next=await cloud.cancelRoom(room.id);if(current()){room=next;const credit=await cloud.claimRoom(room.id);if(current()){state=credit;onChange(credit);}refreshMyRooms();}}),!!pending));
   }
   if(!v3&&room.players.length>=2)list.append(el('small','你的開房費 '+money(roomPlayerFee(room,uid))+'；開始後自動退回 '+money(roomFeeReserve(room)-roomPlayerFee(room,uid))+'。','room-fee-note'));
  }else if(room.status==='playing'){
   if(member){
    const w=state?.wallet,otherActive=!!w?.activeSession&&(w.activeKind!=='room'||w.activeRoom!==room.id);
    if(!room.scores[uid]?.finished&&(!run||run.room!==room.id||run.phase!=='finished')){
     list.append(button(otherActive?'先完成目前進行中的挑戰':room.mode==='async'?'開始／繼續我的挑戰':'繼續對戰',()=>startRoomSession(true),!!pending||otherActive||room.mode==='async'&&now()>=roomDeadline(room),'primary'));
    }
    const ready=roomCanFinish(room,cloud.sessionSafeNow?.()??now()),finish=button(ready?'立即核對全場結果':'等街坊交卷',()=>operation('finalise',async current=>{const next=await cloud.finaliseRoom(room.id);if(current()){room=next;refreshMyRooms();}}),!!pending||!ready,'primary');finish.id='room-finish';list.append(finish);
   }const count=el('p');count.id='room-live';list.append(count,el('small',room.mode==='async'?'全員交卷或作答期限屆滿後可結算；逾期只比較期限內已交卷的成績。':'全部交卷即能結算；有人斷線，最遲開局355秒後結算。'));
   if(room.mode==='async')list.append(el('p','截止：'+new Intl.DateTimeFormat('zh-HK',{timeZone:'Asia/Hong_Kong',dateStyle:'medium',timeStyle:'short'}).format(roomDeadline(room))+'（香港時間）'));
  }else{
   const heading=el('h3',room.status==='cancelled'?'房間已取消':'勝出街坊：');if(room.status==='finished')heading.append(el('mark',room.names[room.winner]??'—','winner-name'));list.append(heading);
   const canClaim=member&&(!room.rebates[uid]||room.status==='cancelled'&&!room.refunds[uid]||room.winner===uid&&!room.paidTo);
   if(canClaim)list.append(button(room.winner===uid&&!room.paidTo?'領取全池 '+money(room.pool):'領回退款／開房費差額',()=>operation('claim',async current=>{const next=await cloud.claimRoom(room.id);if(current()){room=next.room;state=next;onChange(next);refreshMyRooms();}}),!!pending,'primary'));else if(member)list.append(el('p','本局獎金及差額已處理。','quiet'));
  }
  if(member&&room.mode==='async'&&now()>=roomDeadline(room)&&state?.wallet?.activeKind==='room'&&state.wallet.activeRoom===room.id)list.append(button('結束逾期挑戰',()=>operation('expired-room',async current=>{const saved=await cloud.getSession({id:room.id,kind:'room',room:room.id});if(current()&&saved)await bindRun(saved);}),!!pending));
  if(member&&(room.scores[uid]?.finished||run?.room===room.id&&run.phase==='finished'))list.append(button('查看我的答卷',()=>operation('room-review',async current=>{const saved=await cloud.getSession({id:room.id,kind:'room',room:room.id});if(current()&&saved)await bindRun(saved,{calibrate:false});}),!!pending));
  updateRoomProgress();
 }
 async function loadRooms(){await operation('rooms',async current=>{const rows=await cloud.myRooms();if(!current())return;myRoomList=rows;view='history';const list=$('arcade-content');list.replaceChildren(el('h3','我的房間紀錄'));const wrap=el('div','','open-room-list');for(const r of rows){const topicName=TOPICS.find(t=>t.id===r.topic)?.name??'香港綜合',role=r.hostUid===uid?'我開的房':'已參加',statusText={lobby:'等候中',playing:'對戰中',finished:'已結算',cancelled:'已取消'}[r.status]??r.status,unclaimed=r.status==='finished'&&r.winner===uid&&!r.paidTo?'待領獎金':r.status==='cancelled'&&!r.refunds?.[uid]?'待領退款':'';const card=button('',()=>operation('room',()=>attach(r.id)),false,'open-room-card');const top=el('div','','open-room-top');top.append(el('strong',topicName),el('span',unclaimed||`${role} · ${statusText}`,'open-room-seats'+(unclaimed?' is-claim':'')));const meta=el('div','','open-room-meta');meta.append(el('span',`代號 ${r.id} · 獎金池 ${money(r.pool)}`),el('span',`${r.players.length}／${roomTargetPlayers(r)} 人`));card.append(top,meta);wrap.append(card);}if(rows.length)list.append(wrap);else list.append(el('p','開房或參加對戰後，會在這裏留下紀錄。'));});}
 function syncPending(){
  if(view==='game')for(const b of $('arcade-content').querySelectorAll('button')){if(!b.hasAttribute('data-base-disabled'))b.dataset.baseDisabled=String(b.disabled);b.disabled=!!pending||b.dataset.baseDisabled==='true';}
  $('arcade-retry').disabled=!!pending;$('arcade-lobby').disabled=!!pending;
 }
 function render(){
  const viewChanged=lastView!==view;lastView=view;
  const result=withDialogScroll(dialog,()=>{
  if(!dialog.open)return;dialog.classList.toggle('arcade-playing',view==='game'&&run?.phase!=='finished');dialog.classList.toggle('arcade-finished',view==='game'&&run?.phase==='finished');dialog.dataset.view=view;
  const purchase=purchasePending();$('arcade-ticket-recover').hidden=view!=='home'||!purchase;$('arcade-ticket-recover').disabled=!!pending;$('arcade-ticket-recover').textContent=isTicket(purchase)?'核對上次購票':'前往收藏核對上次操作';
  $('arcade-lobby').hidden=view==='home';
  $('arcade-retry').textContent={home:'重新整理',create:'重新整理額度',join:'重新整理列表',room:'更新房間狀態',history:'重新整理紀錄',game:'重新整理進度'}[view]??'重新整理';
  const list=$('arcade-content'),key=view==='game'&&run?.phase!=='finished'?[snapshotKey(run),selection,isRevealed(),liveSessionPrize(run)].join('|'):'';
  if(key&&key===paintedQuizKey&&list.querySelector('.arcade-score')){syncPending();updateRoomProgress();return;}
  paintedQuizKey=key;visualObserver?.disconnect();visualAnimation?.cancel();visualObserver=visualAnimation=null;
  if(view==='history'){updateRoomProgress();return;}list.replaceChildren();if(view==='game')quiz(list);else if(view==='room')roomView(list);else if(view==='create')create(list);else if(view==='join')join(list);else home(list);
  syncPending();updateRoomProgress();if(view==='room'&&room?.status==='playing'&&room.mode!=='async'&&!pending&&!starting&&automaticReady()&&room.players.includes(uid)&&!(run?.room===room.id&&run.phase==='finished')&&now()<room.startedAt+ROOM_DURATION)queueMicrotask(startRoomSession);
  });
  if(viewChanged&&dialog.open)dialog.scrollTo({top:0,behavior:'instant'});
  return result;
 }
 function clock(allowAction=true){
  const clockAt=now();
  const left=dialog.open&&view==='game'&&run?sessionRemaining(run,clockAt):0;
  const warning=isLastTenSeconds(left);
  for(const alert of alerts)if(alert.hidden===warning)alert.hidden=!warning;
  if(!dialog.open)return;if(view==='home'&&renderedDay!==hkDay()){if(confirm.open){confirm.close();ticketIntent=null;status('香港日期已更新，請重新確認挑戰券。');}render();}updateRoomProgress();if(view==='room'&&room?.status==='playing'&&room.mode!=='async'&&!pending&&!starting&&automaticReady()){startRoomSession();return;}if(view!=='game'||!run||run.phase==='finished')return;const node=$('arcade-clock');if(node)node.textContent=run.phase==='playing'?'剩餘 '+Math.ceil(left/1000)+' 秒':run.kind==='room'&&!asyncRoom(run)?(isRevealed()?'下一題 ':'揭曉倒數 ')+Math.max(0,((isRevealed()?run.questionAt+ROOM_INTERVAL:run.questionAt+QUESTION_MS)-clockAt)/1000).toFixed(1)+' 秒':'本題已揭曉';
  const key=snapshotKey(run)+':'+isRevealed();if(allowAction&&lastRender!==key){lastRender=key;render();return;}if(visualAnimation)visualAnimation.currentTime=Math.max(0,Math.min(QUESTION_MS,clockAt-run.questionAt));
  if(!allowAction||auto||pending||!automaticReady())return;const safeAt=cloud.sessionSafeNow?.()??clockAt,action=sessionTerminal(run,safeAt)&&(run.kind!=='room'||asyncRoom(run)||isRevealed())?{type:'finish'}:run.phase==='playing'&&sessionRemaining(run,safeAt)<=0?{type:'timeout'}:run.kind==='room'&&!asyncRoom(run)&&run.phase==='reveal'&&safeAt>=run.questionAt+ROOM_INTERVAL?{type:'next'}:null;if(action){const key=snapshotKey(run)+':'+action.type;if(transitionRetry.exhausted(key)){autoPaused=true;status('本題同步暫停；已提交的答案仍保留。請按「重新整理」核對。');return;}if(!transitionRetry.begin(key))return;auto=true;move(action,{automatic:true}).finally(()=>{auto=false;});}
 }
 async function resumeChallenge(){if(pending)return;if(!canStart()){status('先完成目前的每日熱座，再繼續額外挑戰。');return;}resetFailures();transitionRetry.reset();await operation('resume',async current=>{const next=await cloud.activeSession();if(!current())return;if(next){await bindRun(next);if(next.kind==='room'&&room?.id!==next.room){await attach(next.room);view='game';}}await wallet();});}
 async function syncActiveGame(){if(pending||!run)return;resetFailures();transitionRetry.reset();await operation('sync-game',async current=>{const next=await cloud.getSession(descriptor(run));if(!current())return;if(next){await bindRun(next);if(next.kind==='room'&&room?.id!==next.room){await attach(next.room);view='game';}}await wallet();});}
 async function refreshView(){
  if(pending)return;resetFailures();transitionRetry.reset();
  if(view==='home'&&purchasePending()){recoverPurchase();return;}
  if(view==='join'){await loadOpenRooms();await refreshMyRooms();return;}
  if(view==='history'){await loadRooms();return;}
  if(view==='game'){await syncActiveGame();return;}
  await operation('refresh',async current=>{
   if(view==='room'&&room){await attach(room.id);if(current())await wallet();return;}
   await wallet();if(!current())return;
   if(view==='home'){
    if(state?.wallet?.activeSession&&canStart()){const active=await cloud.activeSession();if(!current())return;if(!active)await wallet();}
    let payload;try{payload=JSON.parse(localStorage.getItem('sky.hkm.pending-room.'+uid));}catch{}
    if(payload){const id=await cloud.createRoom(payload);if(current()){localStorage.removeItem('sky.hkm.pending-room.'+uid);await attach(id);}}
   }
   await refreshMyRooms();
  });
 }
 async function open(){setIdentity(getUser()?.uid??null);if(!uid){login();return;}openModal(dialog);view='home';if(!pending){resetFailures();transitionRetry.reset();}render();const ticket=++loadId;const ok=await operation('open',async current=>{await wallet();if(!current())return;const action=purchasePending();if(isTicket(action))await confirmPurchase(action,current);if(!current())return;if(state?.wallet?.activeSession&&canStart()){const active=await cloud.activeSession();if(!current()||ticket!==loadId)return;if(!active)await wallet();}await refreshMyRooms();});if(!ok)return;if(!canStart())status('請先完成目前的每日熱座。');else if(view==='home'&&purchasePending())status('有一筆未確認操作，請先核對上次結果。');}
 function reconnectVisible(){if(!document.hidden&&dialog.open&&view==='game'&&run?.phase!=='finished'&&!pending)syncActiveGame();}
 document.addEventListener('visibilitychange',reconnectVisible);window.addEventListener('pageshow',event=>{if(event.persisted)reconnectVisible();});
 $('arcade-ticket-recover').onclick=recoverPurchase;$('arcade-retry').onclick=refreshView;$('arcade-lobby').onclick=()=>{view='home';render();refreshMyRooms();};dialog.addEventListener('close',()=>{dialog.classList.remove('arcade-playing','arcade-finished');hint.close();confirm.close();ticketIntent=null;visualObserver?.disconnect();visualAnimation?.cancel();visualObserver=visualAnimation=null;});setInterval(clock,150);
 for(const type of ['copy','cut','contextmenu','selectstart','dragstart'])dialog.addEventListener(type,event=>{if(view==='game'&&run?.phase!=='finished'&&event.target.closest?.('.arcade-question,.arcade-options,.arcade-visual'))event.preventDefault();});
 return {open,setIdentity,get run(){return run;},get visibleRun(){return dialog.open&&view==='game'?run:null;},get visibleTimeLeft(){return dialog.open&&view==='game'&&run?sessionRemaining(run,now()):0;}};
}
