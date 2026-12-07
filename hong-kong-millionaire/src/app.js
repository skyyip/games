import {dailyRunId,secondRoundFields} from './daily-rounds.js';
import {installLearning} from './learning-ui.js';
import {installAttendance} from './attendance-ui.js';
import {openModal,withDialogScroll} from './dialog-scroll.js';
import {ATTENDANCE_TARGET, ATTENDANCE_PRIZE, eggQuestion, offeredEgg, eggPrize, ferryShieldPrize, exitQuote} from './daily-extras.js';
import {nextNameChange} from './name-policy.js';
import {questionView,visualSpec} from './question-view.js';
import {paintQuestionImage} from './visual-effects.js';
import {optionOrder} from './choice-order.js';
import {installIcons,iconSVG} from './hk-icons.js';
import {installCollection,prefixLabel,achievementLabel,renderPrefixedTitle} from './collection-ui.js';
import {installArcade} from './arcade-ui.js';
import {installCheckpointBonus, CHECKPOINT_LABELS} from './checkpoint-bonus-ui.js';
import {checkpointRemoval, checkpointPending, checkpointBonus, offerBonus, canUseBonus, lemonExtraMs, STREET_WIN} from './checkpoint-bonus.js';
import {installShowtime} from './showtime.js';
import {resultBadges} from './showtime-model.js';
import {playExit,downloadResultCard} from './reward-effects.js';
import {celebrateMillion} from './celebrations.js';
import {createQuestionCard,questionShareText} from './question-share.js';
import {QUESTIONS} from './questions.js';
import {ART} from './art.js';
import {DailyLedger,pendingAccount} from './ledger.js';
import {newRun,act,hkDay,dayEnd,dayLabel,challengeNumber,questionFor,questionById,MODE_NAMES,PRIZES,TITLES,titleFor,earned,insurance,remaining,questionLimit,doubleOffer,livesLeft,removedOptions,audience,shareText,terminal,spent} from './game.js';
import {buildSupportUrl,consumeTippedFlag} from './support.js';
import * as cloud from './cloud.js';
import '../../grid-rush/src/site-updates.js';
const $=id=>document.getElementById(id),money=n=>'$'+Number(n).toLocaleString('en-HK'),put=(id,value)=>{const n=$(id);if(n.textContent!==String(value))n.textContent=value;},show=(id,value)=>{$(id).hidden=!value;};
let storage;try{storage=localStorage;}catch{storage={getItem(){return null;},setItem(){throw Error('storage-required');},removeItem(){}};}
const ledger=new DailyLedger({storage});let run=null,owner=null,user=null,profile=null,busy=false,pending=false,selected=null,screen='lobby',visualKey='',blur=null,authReady=false,authBusy=false,googleAttempt=null,authVersion=0,identityVersion=0,actionVersion=0,accountLoading=false,authRestored=false,accountRequested=false,stopAuth,boardType='daily',bookType='wrong',detailId=null,deadlineCall=false,lastSecond=-1,lastAnnounced=-1,historyRows=[],boardVersion=0;
const boardCache=new Map(),prepared=new Map();
let collectionUI=null,arcadeUI=null;
const showtime=installShowtime();
const checkpointUI=installCheckpointBonus({getRun:()=>screen==='game'?run:null,perform,announce,advance:()=>advanceDaily(),syncClock:day=>typeof cloud.checkpointClock==='function'?timeout(cloud.checkpointClock(dailyRunId(run))):Promise.resolve(Date.now())});
let lobbyDay=hkDay(),pendingAttempt=null,syncMessage='';
const questionState=r=>({index:r.index,questionAt:r.questionAt,phase:r.phase});
const serverNow=()=>cloud.sessionNow?.()??Date.now(),safeNow=()=>cloud.sessionSafeNow?.()??Date.now();
function syncProblem(error,stage='progress-read'){const names={'answer-write':'提交答案','progress-write':'保存進度','progress-read':'核對雲端進度',settlement:'結算成績'},code=String(error?.code??'unknown').replace(/[^a-z0-9_/-]/gi,'').slice(0,70)||'unknown';syncMessage=(names[error?.stage??stage]??'同步進度')+'未完成（'+code+'）。'+cloud.errorText(error);put('game-status',syncMessage);}
function announce(text){put('announcer',text);}
function dialog(id){openModal($(id));}
function close(id){if($(id).open)$(id).close();}
function closeRoundDialogs(){for(const id of ['walk-dialog','phone-dialog','audience-dialog','double-dialog'])close(id);}
function timeout(task,ms=14000){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Object.assign(Error('request-timeout'),{code:'unavailable'})),ms);Promise.resolve(task).then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});});}
function preload(q){
 const urls=q.choiceImages??(q.textOnly?[]:[ART[q.art]]);
 return Promise.all(urls.map(url=>{
  if(!prepared.has(url))prepared.set(url,new Promise((resolve,reject)=>{
   const image=new Image();
   image.onload=resolve;
   image.onerror=()=>{prepared.delete(url);reject(Error('image-unavailable'));};
   image.src=url;
  }));
  return prepared.get(url);
 }));
}
const detailArt=q=>q.choiceImages?.[q.answer]??ART[q.art];
function page(next){if(next!=='game')checkpointUI.close();selected=null;screen=next;show('lobby',next==='lobby');show('game-screen',next==='game');show('result-screen',next==='result');document.body.classList.toggle('is-playing',next==='game');if(next==='game')window.scrollTo({top:0,behavior:'instant'});}
function renderLadders(){for(const id of ['prize-ladder','modal-ladder']){const list=$(id);list.replaceChildren();for(let i=14;i>=0;i--){const li=document.createElement('li');li.classList.toggle('safe',run?.doubleMode!==true&&(i===4||i===9));li.classList.toggle('current',!!run&&run.phase!=='finished'&&run.index===i);li.classList.toggle('reached',!!run&&i<run.correct);if(li.classList.contains('current'))li.setAttribute('aria-current','step');const no=document.createElement('span'),value=document.createElement('b'),mark=document.createElement('span');no.textContent=String(i+1).padStart(2,'0');value.textContent=money(run?.doubleMode===true&&i===14?2000000:PRIZES[i]);mark.innerHTML=i===4||i===9?iconSVG('lantern'):i===14?iconSVG('trophy'):'';li.append(no,value,mark);list.append(li);}}}
// Legacy guest saves stay untouched; only authenticated cloud runs can be played.
const canRecordAccount=()=>ledger.available&&ledger.read()?.owner!=='guest';
function activeAction(version,actor){return version===actionVersion&&owner===actor&&user?.uid===actor;}
function renderLobby(){
 const day=hkDay(),today=run?.day===day&&owner===user?.uid;
 lobbyDay=day;put('today-label',dayLabel(day));put('challenge-label','第 '+challengeNumber(day)+' 回');
 $('start').disabled=busy||!!user&&accountLoading;
 put('start',!user?'登入／註冊，坐上熱座 ↗':today?(run.phase==='finished'?(run.dailyRound===2?'查看今日成績 ↗':'開始今日第2局 ↗'):'返回今日第'+(run.dailyRound??1)+'局 ↗'):accountLoading?'正在連接帳戶…':'開始今日挑戰 ↗');
 put('lobby-status',!user?'保存成績、收藏香港故事，挑戰街坊排行榜。':'');
}
function renderAttendanceProgress(day=hkDay()){
 const attendance=profile?.attendanceDay===day?profile.attendanceStreak:
   profile?.attendanceDay===day-1?(profile.attendanceStreak??0)%ATTENDANCE_TARGET:0;
 show('attendance-progress',!!user&&!!profile);
 put('attendance-progress-text','全勤進度 '+(attendance??0)+'／'+ATTENDANCE_TARGET+' 天 · 全勤獎 '+money(ATTENDANCE_PRIZE));
}
function renderVisual(){
 if(!run)return;
 const q=questionFor(run),frame=$('visual-frame');
 show('visual-frame',!q.choiceImages);
 if(q.choiceImages){visualKey='';blur?.cancel();blur=null;return;}
 const p=visualSpec(q),mode=run.phase==='playing'?p.mode:'original',rect=frame.getBoundingClientRect(),key=run.day+':'+run.index+':'+mode+':'+rect.width+':'+rect.height;
 if(key===visualKey)return;visualKey=key;blur?.cancel();blur=null;const text=mode==='text';show('text-visual',text);show('question-image',!text);put('mode-label',mode==='text'||run.phase==='playing'?MODE_NAMES[mode]:'完整插畫');
 if(!text){const image=$('question-image');image.src=ART[q.art];blur=paintQuestionImage(image,frame,q,{...p,mode,complete:run.phase!=='playing',key:run.uid+':'+run.day+':'+run.index},Math.max(0,serverNow()-run.questionAt),questionLimit(run));}
}
function renderAnswerSelection(){
 const playing=run.phase==='playing'&&!pending;
 show('confirm-answer',playing);
 put('confirm-answer',selected===null?'選一個答案':'確定答案');
 $('confirm-answer').disabled=busy||!playing||selected===null;
 for(const button of $('options').children)button.setAttribute('aria-pressed',String(playing&&Number(button.dataset.choice)===selected?.choice));
}
function renderOptions(){
 const q=questionFor(run),order=optionOrder(run,q.id),removed=removedOptions(run),list=$('options'),photo=!!q.choiceImages;
 if(run.phase!=='playing'||selected?.index!==run.index||selected.questionAt!==run.questionAt||removed.includes(selected.choice))selected=null;
 show('photo-note',photo);
 list.classList.toggle('photo-options',photo);
 list.replaceChildren();
 for(const [i,choice]of order.entries()){
  const button=document.createElement('button'),letter=document.createElement('span');
  button.type='button';button.className='option';button.dataset.choice=choice;
  letter.className='option-letter';letter.textContent='ABCD'[i];
  const eliminated=removed.includes(choice)&&run.phase==='playing',description=eliminated?'已刪去':q.options[choice];
  button.append(letter);
  if(photo&&!eliminated){
   const image=document.createElement('img');
   image.src=q.choiceImages[choice];image.alt=description;image.draggable=false;
   button.append(image);
  }else{
   const text=document.createElement('span');text.textContent=description;button.append(text);
  }
  button.setAttribute('aria-label',(photo?'相片 ':'選項 ')+letter.textContent+'：'+description);
  button.disabled=busy||pending||run.phase!=='playing'||removed.includes(choice);
  button.classList.toggle('is-removed',eliminated);
  if(run.phase==='reveal'){
   button.classList.toggle('is-correct',choice===q.answer);
   button.classList.toggle('is-wrong',choice===run.choice&&run.outcome==='wrong');
  }
  button.onclick=()=>{
   if(busy||pending||run.phase!=='playing')return;
   selected={choice,index:run.index,questionAt:run.questionAt};
   renderAnswerSelection();
  };
  list.append(button);
 }
 renderAnswerSelection();
}
function renderGame(){if(!run)return;const q=questionFor(run);put('round-label',dayLabel(run.day)+' · 第'+challengeNumber(run.day)+'回每日挑戰');put('question-number','第 '+(run.index+1)+'／15 題');put('category',q.category);put('question-title',questionView(q).question);$('question-value').replaceChildren(document.createTextNode('這一題，挑戰 '));const award=document.createElement('strong');award.className='question-award';award.textContent=money(run.doubleMode===true&&run.index===14?2000000:PRIZES[run.index]);$('question-value').append(award);put('current-prize',money(earned(run.correct)));$('game-screen').classList.toggle('is-double',run.doubleMode===true);show('double-mode-note',run.doubleMode===true);for(const note of document.querySelectorAll('.ladder-note'))note.textContent=run.doubleMode===true?'「孖寶（Double or Nothing）」挑戰：第11至15題總限時減半；不設割禾青，答錯／超時歸零。':'◇ 第5、10題是保險線；答錯跌回保險線，割禾青或超時保留已累積獎金。';put('insurance-note',run.doubleMode===true?'「孖寶（Double or Nothing）」挑戰已啟用 · 答錯／超時 $0 · 不設割禾青':insurance(run.correct)?'保險線已到 '+money(insurance(run.correct)):'尚未抵達保險線');renderVisual();renderOptions();renderLadders();for(const [kind,key]of [['half','halfFor'],['phone','phoneFor'],['audience','audienceFor']]){const button=$('life-'+kind);button.disabled=busy||pending||run.phase!=='playing'||run[key]>=0||kind==='half'&&run.bonusRemoveFor===run.index;}const reveal=run.phase==='reveal'||pending;show('reveal',reveal);show('next-question',run.phase==='reveal'&&!terminal(run)&&!pending);show('retry-sync',pending);renderBonusControls();renderEgg();$('next-question').disabled=busy||!!checkpointPending(run);$('retry-sync').disabled=busy;show('walk',run.phase==='playing'&&!pending&&run.doubleMode!==true);$('walk').disabled=busy||pending||!!checkpointPending(run)||run.doubleMode===true||run.phase==='finished'||run.phase==='reveal'&&terminal(run);if(reveal){put('reveal-title',pending?'今日進度等待同步':run.outcome==='correct'?'答啱！累積 '+money(earned(run.correct)):'挑戰已完結，正在結算。');put('reveal-explanation',pending?(syncMessage||'連線未完成，進度與今日機會仍然保留。重新整理後會核對最新狀態。'):q.explanation);}tick();}
function renderBonusControls(){
 const ed4=(run.checkpointEdition??1)>=4,inWindow=(score,from,min)=>!pending&&run.phase==='reveal'&&run.outcome==='correct'&&(run[score]??0)>=min&&Number.isInteger(run[from])&&run.index>=run[from]&&run.index<run[from]+2;
 const chopPaid=inWindow('chopScore','chopBonusFrom',ed4?5:7)&&(run.chopCash??0)>=4000,lionPaid=inWindow('lionScore','lionBonusFrom',3)&&(run.lionCash??0)>=6000;
 const shieldOn=run.phase==='playing'&&run.doubleMode!==true&&Number.isInteger(run.ferryShieldFrom)&&run.index>=run.ferryShieldFrom;
 const perkNote=chopPaid?'斬料加碼 +$4,000 · 已加入可用餘額':lionPaid?'採青好意頭 +$6,000 · 已加入可用餘額':shieldOn?'維穩免死金牌生效中：答錯保留一半獎金退場':'';
 show('chop-answer-reward',!!perkNote);if(perkNote)put('chop-answer-reward',perkNote);
 const checkpoint=checkpointBonus(run);
 const resultKey=ed4||(checkpoint!=='lemon'&&checkpoint!=='street')?`${checkpoint}Score`:checkpoint==='lemon'?'lemonTaps':'streetSelection';
 const resume=checkpoint&&run[`${checkpoint}StartedAt`]!=null&&run[resultKey]==null?checkpoint:null;
 const offer=!pending&&(run.day===hkDay()||resume)?(offerBonus(run)??resume):null;
 show('bonus-open',!!offer);
 $('reveal').classList.toggle('has-bonus-offer',!!offer);
 if(offer)put('bonus-open',(resume?'繼續':'玩')+CHECKPOINT_LABELS[offer]);
 $('bonus-open').disabled=busy;
 put('next-question',checkpointPending(run)?'先完成快閃獎勵核對':offer?'跳過快閃，繼續答題 ↗':'繼續上百萬之路 ↗');
 $('next-question').classList.toggle('primary',!offer);
 $('next-question').classList.toggle('outline',!!offer);
 const extra=lemonExtraMs(run.lemonTaps,run.lemonTargetVersion)/1000;
 const time=run.phase==='playing'&&run.index>=5&&extra>0&&run.bonusTimeFor==null;
 const fencing=run.phase==='playing'&&run.index>=12&&(run.fencingScore??0)>=1&&run.fencingTimeFor==null;
 const remove=run.phase==='playing'&&run.index>=10&&checkpointRemoval(run)&&run.bonusRemoveFor==null;
 show('bonus-rewards',time||remove||fencing);
 show('bonus-time',time);
 show('bonus-remove',remove);show('bonus-fencing-time',fencing);$('bonus-fencing-time').disabled=busy||pending||!canUseBonus(run,'fencing-time');put('bonus-fencing-time','黃金一劍 +'+(run.doubleMode===true?7.5:15)+' 秒');
 $('bonus-time').disabled=busy||pending||!canUseBonus(run,'time');
 $('bonus-remove').disabled=busy||pending||!canUseBonus(run,'remove');
 put('bonus-time','加 '+(run.doubleMode===true?extra/2:extra)+' 秒');
 put('bonus-remove',run.halfFor===run.index?'本題已用 50:50 · 刪錯項留待下題':'刪一個錯項');
}
function renderEgg(){
 const egg=offeredEgg(run);
 const answered=run.phase==='reveal'&&run.eggChoice!=null&&eggQuestion(run.day,run.eggEdition)?.index===run.index;
 show('egg-question',!pending&&(!!egg||answered));
 if(pending||(!egg&&!answered))return;
 const question=egg??eggQuestion(run.day,run.eggEdition);
 put('egg-prompt',question.question);
 const options=$('egg-options');
 show('egg-result',answered);
 if(answered){
  options.replaceChildren();
  put('egg-result',(eggPrize(run)?'答啱！結算時加 $5,000。':'今次估錯，主線繼續。')+' '+question.explanation);
  return;
 }
 options.replaceChildren(...question.options.map((label,choice)=>{
  const button=document.createElement('button');
  button.type='button';
  button.className='outline';
  button.textContent=label;
  button.disabled=busy;
  button.onclick=()=>perform({type:'egg-answer',choice});
  return button;
 }));
}
function renderExitReview(){
 const quote=exitQuote(run),q=questionById(run.answers?.[run.index]?.qid);
 show('exit-review',!!quote&&!!q);
 if(!quote||!q)return;
 put('exit-quote',(run.reason==='wrong'?'失手安慰獎 · ':'')+quote);
 put('exit-question',questionView(q).question);
 put('exit-answer','正確答案：'+q.options[q.answer]);
 put('exit-explanation',q.explanation);
}
function renderDailyRewards(){
 const rewards=[];
 if(run.attendanceReward)rewards.push('全勤獎 '+money(run.attendanceReward));
 if(eggPrize(run))rewards.push('彩蛋獎金 '+money(eggPrize(run)));
 if(ferryShieldPrize(run))rewards.push('維穩免死金牌 '+money(ferryShieldPrize(run)));
 show('result-rewards',rewards.length>0);
 put('result-rewards',rewards.join(' · ')+(rewards.length?' · 已存入可用獎金':''));
}
function renderDailyRoundOffer(){const today=run.day===hkDay(),another=today&&run.dailyRound!==2;show('next-daily-round',another);$('next-daily-round').disabled=busy;put('tomorrow-title',!today?'今日新挑戰已開放。':another?'今日仲有第2局。':'熱座聽日再見。');}
function renderResult(){renderDailyRoundOffer();attendanceUI.finish(run);learningUI.mount($('result-screen'),run);closeRoundDialogs();renderExitReview();renderDailyRewards();showtime.renderBadges(run);const title=titleFor(run.payout);put('result-day',dayLabel(run.day)+' · 第'+challengeNumber(run.day)+'回 · 第'+(run.dailyRound??1)+'局');renderPrefixedTitle($('result-title'),collectionUI?.wallet,title.name,owner,cloud.millionaireWins);put('result-reason',run.doubleMode===true?{wrong:'「孖寶（Double or Nothing）」挑戰失手，本局獎金歸零。下次再挑戰！',timeout:'「孖寶（Double or Nothing）」挑戰超時，本局獎金歸零。下次手快啲！',walk:'「孖寶（Double or Nothing）」挑戰識收手，保留當前累積獎金。',complete:'「孖寶（Double or Nothing）」挑戰全中！雙倍 $2,000,000，金色「孖寶挑戰至尊」稱號到手！'}[run.reason]:{wrong:'答錯了，帶走最近保險線的獎金。',walk:'識得收手，安全帶走已累積的獎金。',timeout:'時間到，保留已累積的獎金。',complete:'十五條全中，今晚你就係百萬富翁！'}[run.reason]);$('result-reason').classList.toggle('double-failure',run.doubleMode===true&&['wrong','timeout'].includes(run.reason));put('result-prize',money(run.payout));put('title-note',title.id==='neighbour'?'':title.note);show('title-note',title.id!=='neighbour');put('result-correct',run.correct+'／15');put('result-time',(run.timeMs/1000).toFixed(1)+'秒');put('result-lives',livesLeft(run)+'／3');const grid=$('result-grid');grid.replaceChildren();for(let i=0;i<15;i++){const cell=document.createElement('span'),a=run.answers[i];if(a)cell.className=a.outcome;cell.setAttribute('aria-label','第'+(i+1)+'題：'+(a?{correct:'答對',wrong:'答錯',walk:'未作答',timeout:'超時'}[a.outcome]:'未到達'));grid.append(cell);}show('native-share',typeof navigator.share==='function');tick();celebrateMillion(run);if(owner!=='guest'&&run.reason==='walk')playExit(run,collectionUI?.wallet?.exit,collectionUI?.soundEnabled());}
function render(){renderLobby();renderAccount();if(screen==='game')renderGame();if(screen==='result'&&run)renderResult();}
function renderBookPlayer(){
 put('book-player-name',user?profile?.displayName??'香港街坊':'');
 show('book-player-titles',!!user&&!!profile);
 if(user&&profile)renderPrefixedTitle($('book-player-titles'),collectionUI?.wallet,titleFor(profile.bestPrize).name,user.uid,cloud.millionaireWins);
 renderAttendanceProgress();
}
function renderAccount(){learningUI.setIdentity(user?.uid??null);attendanceUI.setIdentity(user?.uid??null);put('support-gift-join',user?'開始遊戲':'立即加入');collectionUI?.setIdentity(user?.uid??null);arcadeUI?.setIdentity(user?.uid??null);collectionUI?.restore();put('account-title',user?'帳戶設定':'加入香港熱座');show('signed-in',!!user);show('signed-out',!user);put('account-label',user?profile?.displayName??'香港街坊':'登入／註冊');put('account-avatar',user?(profile?.displayName??'香港')[0]:'港');$('account-avatar').className='profile-avatar header-avatar '+(user?collectionUI?.wallet?.frame??'none':'none');$('account-open').setAttribute('aria-label',user?'我的香港足跡：'+(profile?.displayName??'香港街坊'):'我的香港足跡：登入／註冊');renderBookPlayer();if(!user&&$('book-dialog').open)close('book-dialog');$('google-login').disabled=!authReady||authBusy;$('email-login').disabled=!authReady||authBusy;$('reset-password').disabled=!authReady||authBusy;$('logout').disabled=authBusy;show('google-open',!!googleAttempt?.popup?.ready&&!googleAttempt.popup.opened);show('auth-cancel',!!googleAttempt?.popup?.standalone);if(user){const nameAt=nextNameChange(profile?.nameChangedAt),locked=nameAt>Date.now();$('display-name').disabled=authBusy||locked;$('name-form').querySelector('button').disabled=authBusy||locked;put('name-change-note',locked?'下次可更改：'+new Intl.DateTimeFormat('zh-HK',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(nameAt):'每三個月可更改一次稱呼。');put('account-identity',user.email??'已登入 Google 帳戶');if(document.activeElement!==$('display-name'))$('display-name').value=profile?.displayName??'';}}
async function releaseFailedStart(mark,current){
 if(!pendingAccount(mark)||user?.uid!==mark.owner)return false;
 // Only a fresh, successful server read can establish that an old reservation never became a run.
 return accountClaimLock(async()=>{
  if(!current()||user?.uid!==mark.owner)return false;
  const existing=await timeout(cloud.currentRun(mark.day,{server:true}));if(!current()||user?.uid!==mark.owner)return false;
  const latest=ledger.readAccount(mark.owner);if(latest?.token!==mark.token||!pendingAccount(latest))return false;
  if(existing){ledger.markCloud(mark.owner,existing);return false;}
  return ledger.releaseUnclaimed(mark.owner,mark.token);
 });
}
// Keep recovery behind another tab's in-flight claim, including requests outliving a UI timeout.
const accountClaimLock=task=>navigator.locks?navigator.locks.request('hk-millionaire-cloud-start',task):task();
async function start(){
 if(!user){dialog('account-dialog');return;}
 if(busy||!authRestored||accountLoading)return;
 const day=hkDay();if((run?.day===day&&(run.phase!=='finished'||run.dailyRound===2)||checkpointPending(run))&&owner===user.uid){page(run.phase==='finished'?'result':'game');render();return;}
 accountRequested=true;
 const version=++actionVersion,uid=user.uid;let reservation=null;busy=true;renderLobby();put('lobby-status','正在連接帳戶挑戰…');
 const current=()=>version===actionVersion&&user?.uid===uid;
 try{
  const state=await timeout(cloud.resumeAccount());if(!current())return;profile=state.profile;
  if(state.run?.day===day&&(state.run.phase!=='finished'||state.run.dailyRound===2)||checkpointPending(state.run)){run=state.run;owner=uid;if(canRecordAccount()&&run.day===hkDay())ledger.markCloud(uid,run);}
  else{
   const preview={...newRun(day),...(state.run?.day===day&&state.run.phase==='finished'?secondRoundFields(state.run):{})};
   await preload(questionFor(preview));if(!current())return;
   const next=await timeout(accountClaimLock(async()=>{
    if(!current())return null;
    if(canRecordAccount())reservation=await ledger.start(uid);if(!current())return null;
    return cloud.claimDaily();
   }));if(!current())return;
   run=next;owner=uid;if(canRecordAccount()&&run.day===hkDay())ledger.markCloud(uid,run);
  }
  pending=false;pendingAttempt=null;syncMessage='';visualKey='';put('game-status','');page(run.phase==='finished'?'result':'game');announce('今日挑戰開始。第一條問題，準備好。');
 }catch(error){if(current()){
  let released=false;
  // A timed-out claim can still commit. Clear only after a server-only absence check.
  if(reservation&&error.code==='permission-denied')try{released=await releaseFailedStart(reservation,current);}catch{}
  if(!current())return;
  put('lobby-status',(error.message==='image-unavailable'?'題圖未能載入，尚未開始挑戰；請重新連線再試。':cloud.errorText(error))+(released?' 伺服器確認今日尚未開局，可重試帳戶挑戰。':''));
 }}finally{if(version===actionVersion){busy=false;if(screen!=='lobby')render();else $('start').disabled=!!user&&accountLoading;}}
}
async function perform(action){
 if(!run||busy||pending||run.phase==='finished')return;if(!user||user.uid!==owner){dialog('account-dialog');return;}
 const version=++actionVersion,actor=owner,previous=run;busy=true;renderGame();
 const current=()=>activeAction(version,actor);
 try{
  if(action.type==='next'){await preload(questionFor({...previous,index:previous.index+1}));if(!current())return;}
  let next;
  if(previous.phase==='reveal'&&action.type==='walk')next=await timeout(cloud.settle(dailyRunId(previous),'walk'));
  else if(previous.phase==='reveal'&&previous.day!==hkDay()&&action.type!=='bonus-finish')next=await timeout(cloud.settle(dailyRunId(previous)));
  else next=await timeout(cloud.move(dailyRunId(previous),action,{expected:questionState(previous)}));
  if(!current())return;run=next;if(action.type==='answer'&&previous.phase==='playing'&&run.phase!=='playing')showtime.feedback(run);
  if(run.phase==='finished'){
   boardCache.clear();
   try{const nextProfile=await timeout(cloud.account());if(!current())return;profile=nextProfile;}catch{}
   if(!current())return;page('result');announce('挑戰結束，'+titleFor(run.payout).name+'，'+money(run.payout)+'港幣。');
  }else if(run.phase==='reveal')announce(run.outcome==='correct'?'答啱！累積'+money(earned(run.correct)):'挑戰已結束。');
  if(action.type==='life'&&run.phase==='playing'){if(action.kind==='phone')openPhone();if(action.kind==='audience')openAudience();}
  if(action.type==='bonus-finish'||action.type==='answer'&&((run.chopCash??0)>(previous.chopCash??0)||(run.lionCash??0)>(previous.lionCash??0)))void collectionUI?.reload();
  return run;
 }catch(error){
  if(!current())return;
  if(error.run?.uid===actor)run=error.run;pendingAttempt=['answer','bonus-finish','double-choice'].includes(action.type)?{action:{...action},expected:questionState(previous)}:null;pending=true;syncProblem(error,action.type==='answer'?'answer-write':previous.phase==='reveal'?'settlement':'progress-write');
 }finally{if(current()){busy=false;if(run?.phase!=='playing')closeRoundDialogs();render();deadlineCall=false;}}
}
async function reconcile(){
 if(busy||!user||owner!==user.uid||!run)return;
 const version=++actionVersion,actor=owner,day=dailyRunId(run),current=()=>activeAction(version,actor);busy=true;renderGame();
 try{
  let next=await timeout(cloud.currentRun(day,{server:true}));if(!current())return;if(!next)throw Error('run-missing');
  // Inspect the authoritative state before resending. Accepted answers are never sent twice.
  run=next;
  const attempt=pendingAttempt,same=attempt&&next.phase===attempt.expected.phase&&next.index===attempt.expected.index&&next.questionAt===attempt.expected.questionAt;
  const bonusRecorded=attempt?.action.type==='double-choice'?next.doubleMode!=null:attempt?.action.type==='bonus-finish'&&next[(next.checkpointEdition??1)>=4||(attempt.action.kind!=='lemon'&&attempt.action.kind!=='street')?`${attempt.action.kind}Score`:attempt.action.kind==='lemon'?'lemonTaps':'streetSelection']!=null;
  const expired=next.phase==='playing'&&remaining(next,safeNow())<=0;
  if((same||attempt?.action.type==='bonus-finish')&&!bonusRecorded&&!(attempt?.action.type==='answer'&&expired))next=await timeout(cloud.move(day,attempt.action,{expected:attempt.expected}));
  else if(expired)next=await timeout(cloud.move(day,{type:'timeout'},{expected:questionState(next)}));
  if(!current())return;if(attempt?.action.type==='bonus-finish'&&next[(next.checkpointEdition??1)>=4||(attempt.action.kind!=='lemon'&&attempt.action.kind!=='street')?`${attempt.action.kind}Score`:attempt.action.kind==='lemon'?'lemonTaps':'streetSelection']==null)throw Error('checkpoint-pending');run=next;
  if(terminal(next)){next=await timeout(cloud.settle(day));if(!current())return;run=next;}
  pending=false;pendingAttempt=null;syncMessage='';put('game-status','');
  if(attempt?.action.type==='bonus-finish'||attempt?.action.type==='answer'&&(next.chopCash>0||next.lionCash>0))void collectionUI?.reload();
  if(run.phase==='finished'){
   page('result');
   try{const nextProfile=await timeout(cloud.account());if(!current())return;profile=nextProfile;}catch{}
  }
 }catch(error){if(current()){if(error.run?.uid===actor)run=error.run;pending=true;syncProblem(error,terminal(run)?'settlement':'progress-read');}}
 finally{if(current()){busy=false;render();}}
}
function openPhone(){put('phone-title','香港地膽・模擬來電');put('phone-intro','朋友提供題庫預設提示，協助你思考。');put('phone-hint','「'+questionFor(run).hint+'」');put('phone-ending','提示未必直接給出答案；倒數照常繼續。');dialog('phone-dialog');}
function openAudience(){const values=audience(run),order=optionOrder(run,questionFor(run).id),list=$('audience-chart');list.replaceChildren();for(const [i,choice]of order.entries()){const row=document.createElement('div'),label=document.createElement('b'),track=document.createElement('div'),fill=document.createElement('div'),percent=document.createElement('span');row.className='audience-row';label.textContent='ABCD'[i];track.className='audience-track';fill.className='audience-fill';fill.style.width=values[choice]+'%';percent.textContent=values[choice]+'%';row.setAttribute('aria-label',label.textContent+'：'+values[choice]+'%');track.append(fill);row.append(label,track,percent);list.append(row);}dialog('audience-dialog');}
let sharedQuestion=null,questionCardURL=null,questionCardFile=null,questionCardVersion=0;
async function openQuestionShare(q){
 if(!q)return;
 const version=++questionCardVersion;sharedQuestion=q;questionCardFile=null;
 if(questionCardURL){URL.revokeObjectURL(questionCardURL);questionCardURL=null;}
 show('question-share-preview',false);show('native-question-share',false);$('download-question-card').disabled=true;
 put('question-share-prompt',q.sharePrompt??'呢啲香港日常設計，你又留意過未？');put('question-share-status','正在製作不附答案的分享圖…');dialog('question-share-dialog');
 try{
  const blob=await createQuestionCard(q,ART[q.art]);if(version!==questionCardVersion)return;
  questionCardFile=new File([blob],'hk-millionaire-'+q.id+'.png',{type:'image/png'});questionCardURL=URL.createObjectURL(blob);
  $('question-share-preview').src=questionCardURL;show('question-share-preview',true);$('download-question-card').disabled=false;
  show('native-question-share',typeof navigator.share==='function'&&!!navigator.canShare?.({files:[questionCardFile]}));put('question-share-status','圖片已準備好，可儲存或自行選擇分享。');
 }catch{if(version===questionCardVersion)put('question-share-status','圖片暫時未能製作，仍可複製題目文字。');}
}
function renderTimerAlert(left){
 const seconds=run?.doubleMode===true?5:10,warning=left>0&&left<=seconds*1000;
 put('ten-second-alert','最後 '+seconds+' 秒，記得鎖定答案！');
 if($('ten-second-alert').hidden===warning)show('ten-second-alert',warning);
}
function tick(){checkpointUI.tick();const timeLeft=screen==='game'&&run?Math.min(questionLimit(run),remaining(run,serverNow())):0;renderTimerAlert(timeLeft);const roomRun=arcadeUI?.visibleRun;showtime.update(roomRun??run,!!roomRun||screen==='game',roomRun?arcadeUI.visibleTimeLeft:timeLeft);if(screen==='lobby'&&!busy&&lobbyDay!==hkDay()){run=null;owner=null;pending=false;pendingAttempt=null;syncMessage='';renderLobby();renderAttendanceProgress();}if(run&&screen==='game'){const left=timeLeft,seconds=Math.ceil(left/1000);if(lastSecond!==seconds){put('timer',run.phase==='playing'?seconds:'—');lastSecond=seconds;}const urgent=seconds<=5&&run.phase==='playing';document.querySelector('.timer-box').classList.toggle('urgent',urgent);document.querySelector('.time-track').classList.toggle('urgent',urgent);$('timer-fill').style.transform='scaleX('+(run.phase==='playing'?Math.max(0,Math.min(1,left/questionLimit(run))):0)+')';if(seconds>0&&seconds<=5&&lastAnnounced!==seconds&&run.phase==='playing'){lastAnnounced=seconds;announce('剩餘'+seconds+'秒。');}if(run.phase==='playing'&&remaining(run,safeNow())<=0&&!busy&&!pending&&!deadlineCall){deadlineCall=true;closeRoundDialogs();perform({type:'timeout'});}else if(run.phase==='reveal'&&run.day!==hkDay()&&!checkpointPending(run)&&!busy&&!pending){perform({type:'timeout'});}}if(screen==='result'){renderDailyRoundOffer();const ms=Math.max(0,dayEnd(hkDay())-Date.now()),h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60;put('next-day-countdown',run?.day===hkDay()&&run.dailyRound!==2?'第1局已結算，可即刻開始第2局。':run?.day===hkDay()?`${h}小時 ${String(m).padStart(2,'0')}分 ${String(s).padStart(2,'0')}秒後，新一回開場。`:'今日新挑戰已開放，返回大堂即可開始。');}}
async function initAuth(){
 const version=++authVersion;identityVersion++;put('account-status','正在準備登入服務…');show('auth-retry',false);
 try{
  await timeout(cloud.prepareAuth(),10000);if(version!==authVersion)return;authReady=true;stopAuth?.();
  stopAuth=await cloud.observeAuth(async next=>{
   if(version!==authVersion)return;const identity=++identityVersion,previousUid=user?.uid;
   const current=()=>version===authVersion&&identity===identityVersion&&user?.uid===next?.uid;
   user=next?.isAnonymous?null:next;profile=null;authRestored=true;accountLoading=!!user;
   if(previousUid!==user?.uid){actionVersion++;busy=false;deadlineCall=false;pending=false;pendingAttempt=null;syncMessage='';closeRoundDialogs();run=null;owner=null;visualKey='';put('game-status','');page('lobby');}
   render();
   if(!user){accountLoading=false;put('account-status','登入或建立帳戶，開始今日挑戰。');render();return;}
   put('account-status','正在連接你的香港足跡…');
   try{
    const mark=ledger.readAccount(user.uid),requested=accountRequested||mark?.owner===user.uid;
    const state=await timeout(cloud.resumeAccount());
    if(!current())return;profile=state.profile;
    if(state.run?.uid===user.uid){run=state.run;owner=user.uid;pending=false;pendingAttempt=null;syncMessage='';visualKey='';put('game-status','');if(canRecordAccount()&&run.day===hkDay())ledger.markCloud(owner,run);}
    put('account-status',requested?'帳戶已連接。':'已登入，可以開始今日挑戰。');
   }catch(error){if(!current())return;put('account-status',cloud.errorText(error));show('auth-retry',true);}
   finally{if(current()){accountLoading=false;render();}}
  });
  if(!user)put('account-status','登入或建立帳戶，開始今日挑戰。');
 }catch(error){if(version!==authVersion)return;authReady=false;authRestored=true;accountLoading=false;put('account-status',cloud.errorText(error));show('auth-retry',true);}
 render();
}
function beginGoogle(){if(authBusy||!authReady)return;accountRequested=true;authBusy=true;put('account-status','正在準備 Google 登入…');try{const attempt=cloud.googleLogin({onReady:()=>{if(googleAttempt!==attempt)return;put('account-status','登入視窗已準備好，請按下方按鈕開啟。');renderAccount();}});googleAttempt=attempt;renderAccount();timeout(attempt.task,120000).then(()=>{if(googleAttempt===attempt&&(!user||accountLoading))put('account-status','Google 登入完成，正在載入紀錄。');}).catch(error=>{if(googleAttempt===attempt)put('account-status',cloud.errorText(error));}).finally(()=>{if(googleAttempt!==attempt)return;attempt.popup.dispose();googleAttempt=null;authBusy=false;renderAccount();});}catch(error){authBusy=false;put('account-status',cloud.errorText(error));renderAccount();}}
async function loadBoard(type=boardType){
 boardType=type;
 const version=++boardVersion;
 for(const button of $('board-tabs').children)button.setAttribute('aria-pressed',String(button.dataset.board===type));
 put('board-note',type==='daily'?'每日兩局取最佳一局；同獎金比較作答時間，再比較剩餘錦囊。顯示前50名。':type==='season'?'今月累積獎金，顯示前50名。':'生涯累積獎金，顯示前50名。');
 put('board-status','正在讀取排行榜…');
 try{
  const key=type+':'+hkDay(),cached=boardCache.get(key);
  const rows=cached&&Date.now()-cached.at<10000?cached.rows:await timeout(cloud.leaderboard(type));
  if(version!==boardVersion)return;
  boardCache.set(key,{at:Date.now(),rows});
  const uids=rows.map(row=>row.uid);
  const [styles,bestPrizes]=uids.length?await Promise.all([
   timeout(cloud.publicStyles(uids),5000).catch(()=>({})),
   type==='all'?{}:timeout(cloud.publicBestPrizes(uids),5000).catch(()=>({}))
  ]):[{},{}];
  if(version!==boardVersion)return;
  const entries=document.createDocumentFragment();
  for(const [i,row] of rows.entries()){
   const li=document.createElement('li'),no=document.createElement('span'),name=document.createElement('span');
   const titles=document.createElement('span'),value=document.createElement('strong'),meta=document.createElement('small');
   const style=styles[row.uid],prefix=prefixLabel(style?.prefix);
   const rank=i+1;
   no.className='rank-no';
   no.setAttribute('role','img');
   no.setAttribute('aria-label','第'+rank+'名');
   if(style?.frame&&style.frame!=='none'){
    const avatar=document.createElement('span');
    no.classList.add('has-frame');
    avatar.className='profile-avatar rank-avatar '+style.frame;
    avatar.textContent=rank;
    avatar.setAttribute('translate','no');
    avatar.setAttribute('aria-hidden','true');
    no.append(avatar);
   }else no.textContent=rank;
   name.className='rank-name';
   name.setAttribute('translate','no');
   name.textContent=row.displayName;
   titles.className='player-titles';
   titles.setAttribute('translate','yes');
   if(prefix)titles.append(prefix);
   titles.append(achievementLabel(titleFor(bestPrizes[row.uid]??row.bestPrize??row.prize??0).name,row.uid,cloud.millionaireWins));
   meta.setAttribute('translate','yes');
   meta.textContent=type==='daily'?(row.timeMs/1000).toFixed(1)+'秒 · 錦囊剩'+row.lifelinesLeft:'完成'+row.games+'次每日挑戰';
   name.append(titles,meta);
   value.className='rank-value';
   value.textContent=money(row.prize??row.total);
   li.append(no,name,value);
   entries.append(li);
  }
  withDialogScroll($('board-dialog'),()=>$('board-list').replaceChildren(entries));
  put('board-status',rows.length?'':'暫時未有人上榜，第一位香港通可能就係你。');
 }catch(error){if(version===boardVersion)put('board-status',cloud.errorText(error));}
}
function questionCard(q,meta=''){const button=document.createElement('button'),image=document.createElement('img'),copy=document.createElement('span'),small=document.createElement('small'),title=document.createElement('b'),arrow=document.createElement('span');button.type='button';button.className='book-card';image.src=detailArt(q);image.alt='';image.loading='lazy';small.textContent=q.category+(meta?' · '+meta:'');title.textContent=questionView(q).question;copy.append(small,title);arrow.textContent='↗';button.append(image,copy,arrow);button.onclick=()=>openDetail(q.id);return button;}
let bookRequest=0;
function filterBook(){const query=$('book-search').value.trim().toLocaleLowerCase();for(const card of $('book-list').children)card.hidden=!!query&&!card.textContent.toLocaleLowerCase().includes(query);}
function historyCard(r){
 const button=document.createElement('button'),copy=document.createElement('span'),title=document.createElement('b'),meta=document.createElement('small'),value=document.createElement('span'),prize=document.createElement('strong'),hint=document.createElement('small');
 button.type='button';button.className='history-card';copy.className='history-copy';value.className='history-prize';
 title.textContent=new Intl.DateTimeFormat('zh-HK',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'}).format(new Date(r.day*86400000))+' · '+(r.kind==='weekend'?'週末練習':titleFor(r.payout).name);
 meta.textContent='答對 '+r.correct+'／'+(r.count??15)+' 題 · '+(r.timeMs/1000).toFixed(1)+' 秒'+(resultBadges(r).length?' · '+resultBadges(r).map(b=>b.name).join('／'):'');prize.textContent=money(r.kind==='weekend'?r.credit:r.payout);hint.textContent=(r.kind&&r.kind!=='weekend'?'入帳 '+money(r.credit)+' · ':'')+'查看本局故事 ↗';copy.append(title,meta);value.append(prize,hint);button.append(copy,value);button.onclick=()=>openReview(r);return button;
}
async function openBook(type=bookType){
 if(!user){dialog('account-dialog');put('account-status','登入後可累積永久稱號、錯題本與收藏。');return;}
 const request=++bookRequest,uid=user.uid;bookType=type;dialog('book-dialog');
 for(const b of $('book-tabs').children)b.setAttribute('aria-pressed',String(b.dataset.book===type));
 $('book-search').value='';put('book-status','正在載入…');
 try{
  const nextProfile=await timeout(cloud.account());if(request!==bookRequest||user?.uid!==uid)return;profile=nextProfile;
  renderBookPlayer();
  const summary=$('book-summary');summary.replaceChildren();
  for(const [value,label]of [[money(profile.total),'每日累積獎金'],[profile.games,'每日挑戰紀錄']]){const cell=document.createElement('div'),b=document.createElement('b'),small=document.createElement('span');b.textContent=value;small.textContent=label;cell.append(b,small);summary.append(cell);}
  const collection=$('title-collection');collection.replaceChildren();
  for(const t of TITLES){const span=document.createElement('span');span.className='title-pill'+(profile.titles.includes(t.id)?' unlocked':'');if(profile.titles.includes(t.id))span.append(achievementLabel(t.name,uid,cloud.millionaireWins));else span.textContent=t.name;if(profile.titles.includes(t.id))span.insertAdjacentHTML('afterbegin',iconSVG('trophy'));collection.append(span);}
  if(type==='history'){
   const rows=await timeout(cloud.history());if(request!==bookRequest||user?.uid!==uid)return;historyRows=rows;
   withDialogScroll($('book-dialog'),()=>{$('book-list').replaceChildren();for(const r of rows)$('book-list').append(historyCard(r));});put('book-status',rows.length?'最近 '+rows.length+' 次已完成挑戰（含額外模式）；點選成績查看作答回顧。':'完成一次登入挑戰，這裏就會留下你的第一筆成績。');
  }else{
   const ids=type==='wrong'?profile.wrong:profile.favourites;
   withDialogScroll($('book-dialog'),()=>{$('book-list').replaceChildren();for(const id of ids){const q=questionById(id);if(q)$('book-list').append(questionCard(q,type==='wrong'?'曾答錯或未作答':''));}});
   put('book-status',ids.length?type==='wrong'?'點選題目，看看答案與解說。':'你親手收藏的香港故事。':type==='wrong'?'目前沒有錯題，完成挑戰後可回來重溫。':'在題目詳情按「收藏」，就能隨時回來重溫。');
  }
 }catch(error){if(request===bookRequest&&user?.uid===uid)put('book-status',cloud.errorText(error));}
}
$('book-search').oninput=filterBook;

function openReview(value=run){if(!value)return;put('review-title',dayLabel(value.day)+' · 本局香港故事');$('review-list').replaceChildren();for(const [i,a]of Object.entries(value.answers)){const q=questionById(a.qid);if(q)$('review-list').append(questionCard(q,'第'+(Number(i)+1)+'題 · '+{correct:'答啱',wrong:'答錯',walk:'未作答',timeout:'超時'}[a.outcome]));}dialog('review-dialog');}
function openDetail(id){const q=questionById(id);if(!q)return;detailId=id;$('detail-image').src=detailArt(q);$('detail-image').alt=q.choiceImages?'合成示意相 · '+q.options[q.answer]:'香港文化漫畫插畫';put('detail-category',q.category);put('detail-title',questionView(q).question);put('detail-answer','正確答案：'+q.options[q.answer]);put('detail-explanation',q.explanation);$('detail-source').href=q.source.url;put('detail-source','延伸閱讀：'+q.source.label+' ↗');const canFavourite=!!user&&profile?.unlocked.includes(id);show('favourite-question',canFavourite);put('favourite-question',profile?.favourites.includes(id)?'★ 已收藏，按此取消':'☆ 收藏這段香港故事');dialog('detail-dialog');}
for(const button of document.querySelectorAll('[data-close]'))button.onclick=()=>close(button.dataset.close);
$('support-gift-join').onclick=()=>{close('support-gift-dialog');if(!user)dialog('account-dialog');};
$('start').onclick=()=>{showtime.unlock();start();};$('rules-open').onclick=()=>dialog('rules-dialog');$('ladder-open').onclick=()=>{renderLadders();dialog('ladder-dialog');};$('account-open').onclick=()=>{if(user&&profile){openBook();return;}dialog('account-dialog');if(user&&!profile&&!accountLoading){accountRequested=true;initAuth();}};$('book-account-settings').onclick=()=>{bookRequest++;close('book-dialog');dialog('account-dialog');};$('board-open').onclick=()=>{dialog('board-dialog');loadBoard();};$('board-refresh').onclick=()=>loadBoard();for(const b of $('board-tabs').children)b.onclick=()=>loadBoard(b.dataset.board);for(const b of $('book-tabs').children)b.onclick=()=>openBook(b.dataset.book);
$('confirm-answer').onclick=()=>{if(run?.phase==='playing'&&selected)perform({type:'answer',choice:selected.choice});};$('walk').onclick=()=>{if(run?.doubleMode===true)return;put('walk-value',money(earned(run.correct)));dialog('walk-dialog');};$('confirm-walk').onclick=()=>{if(run?.doubleMode===true)return;close('walk-dialog');perform({type:'walk'});};async function advanceDaily(){if(!run||busy||pending)return;if(doubleOffer(run)&&run.day===hkDay()){dialog('double-dialog');return;}visualKey='';lastAnnounced=-1;return perform({type:'next'});}
$('next-question').onclick=advanceDaily;
for(const [id,accept]of [['double-accept',true],['double-decline',false]])$(id).onclick=async()=>{if(!run||busy||pending||!doubleOffer(run))return;const actor=owner,day=run.day;close('double-dialog');const next=await perform({type:'double-choice',accept});if(next&&owner===actor&&run?.day===day&&run.phase==='reveal'&&run.index===9)await advanceDaily();};$('retry-sync').onclick=reconcile;
$('bonus-time').onclick=()=>perform({type:'bonus-use',kind:'time'});
$('bonus-remove').onclick=()=>perform({type:'bonus-use',kind:'remove'});
$('bonus-fencing-time').onclick=()=>perform({type:'bonus-use',kind:'fencing-time'});
for(const kind of ['half','phone','audience'])$('life-'+kind).onclick=()=>{if(!run||run.phase!=='playing')return;const key={half:'halfFor',phone:'phoneFor',audience:'audienceFor'}[kind];if(run[key]>=0)return;perform({type:'life',kind});};
$('google-login').onclick=beginGoogle;$('google-open').onclick=()=>{try{googleAttempt?.popup.open();put('account-status','正在連接 Google，請在登入視窗選擇帳戶。');renderAccount();}catch(error){put('account-status',cloud.errorText(error));}};$('auth-cancel').onclick=()=>{googleAttempt?.popup.cancel?.();};$('auth-retry').onclick=initAuth;
$('register-account').onchange=()=>{const register=$('register-account').checked;put('email-login',register?'建立電郵帳戶':'電郵登入');$('password').autocomplete=register?'new-password':'current-password';};$('email-form').onsubmit=async e=>{e.preventDefault();if(authBusy||!authReady)return;accountRequested=true;authBusy=true;renderAccount();put('account-status','正在驗證帳戶…');try{await timeout(cloud.emailLogin($('email').value.trim(),$('password').value,$('register-account').checked));$('password').value='';}catch(error){put('account-status',cloud.errorText(error));}finally{authBusy=false;renderAccount();}};
$('reset-password').onclick=async()=>{if(!$('email').value||!$('email').checkValidity()){$('email').reportValidity();put('account-status','請先填上有效電郵。');return;}try{await timeout(cloud.resetPassword($('email').value.trim()));put('account-status','若此電郵已登記，會收到重設密碼郵件。');}catch(error){put('account-status',['auth/user-not-found','auth/invalid-email'].includes(error.code)?'若此電郵已登記，會收到重設密碼郵件。':cloud.errorText(error));}};
$('logout').onclick=async()=>{if(authBusy)return;authBusy=true;renderAccount();try{await timeout(cloud.logout());put('account-status','已登出；今日已用的機會不會重置。');}catch(error){put('account-status',cloud.errorText(error));}finally{authBusy=false;renderAccount();}};
$('name-form').onsubmit=async e=>{e.preventDefault();try{profile=await timeout(cloud.saveName($('display-name').value));put('account-status','稱呼已保存，新上傳的成績會使用此稱呼。');renderAccount();}catch(error){put('account-status',cloud.errorText(error));}};
$('favourite-question').onclick=async()=>{if(!detailId||!user)return;$('favourite-question').disabled=true;try{profile=await timeout(cloud.favourite(detailId));openDetail(detailId);}catch(error){put('detail-explanation',cloud.errorText(error));}finally{$('favourite-question').disabled=false;}};
$('review-today').onclick=()=>openReview();
function returnToLobby(){if(run?.day!==hkDay()){run=null;owner=null;}page('lobby');render();window.scrollTo({top:0,behavior:'instant'});}
$('result-home').onclick=$('result-close').onclick=returnToLobby;
$('next-daily-round').onclick=start;
$('question-challenge').onclick=()=>{if(run?.phase!=='finished')return;const answered=Object.values(run.answers),failed=answered.find(a=>a.outcome==='wrong');openQuestionShare(questionById((failed??answered.at(-1))?.qid));};
$('share-detail-question').onclick=()=>openQuestionShare(questionById(detailId));
$('question-share-dialog').addEventListener('close',()=>{questionCardVersion++;if(questionCardURL)URL.revokeObjectURL(questionCardURL);questionCardURL=null;questionCardFile=null;});
$('download-question-card').onclick=()=>{if(!questionCardURL||!questionCardFile)return;const link=document.createElement('a');link.href=questionCardURL;link.download=questionCardFile.name;document.body.append(link);link.click();link.remove();put('question-share-status','已準備下載圖片；可將圖片傳送畀朋友。');};
$('native-question-share').onclick=async()=>{if(!questionCardFile||!sharedQuestion)return;try{await navigator.share({title:'香港百萬富翁・考考朋友',text:sharedQuestion.sharePrompt??'你又知唔知呢個香港日常設計？',files:[questionCardFile]});}catch(error){if(error.name!=='AbortError')put('question-share-status','暫時未能分享圖片，可先儲存再傳送。');}};
$('copy-question-share').onclick=async()=>{if(!sharedQuestion)return;try{await navigator.clipboard.writeText(questionShareText(sharedQuestion,new URL('./',location.href).href));put('question-share-status','已複製題目與選項，不包含答案或解說。');}catch{put('question-share-status','未能自動複製，可儲存題目圖片分享。');}};
function resultShareText(){const badge=showtime.shareBadge(run);return shareText(run,new URL('./',location.href).href)+(badge?'\n🎟 今場徽章：'+badge:'');}
$('copy-share').onclick=async()=>{const text=resultShareText();try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);else{const area=document.createElement('textarea');area.value=text;area.style.cssText='position:fixed;left:-9999px';document.body.append(area);area.select();if(!document.execCommand('copy'))throw Error();area.remove();}put('share-status','已複製！貼去 WhatsApp、IG 或 Facebook，唔會劇透題目。');}catch{put('share-status','未能自動複製，請使用「分享畀朋友」或瀏覽器的分享功能。');}};
$('native-share').onclick=async()=>{try{await navigator.share({title:'香港百萬富翁',text:resultShareText()});}catch(error){if(error.name!=='AbortError')put('share-status','暫時未能分享，仍可複製成績。');}};
// Limit clipboard and image extraction only for the current challenge content.
// This is a browser deterrent; scoring and timing are still enforced by Firestore rules.
const protectedQuestionSelector='#question-title,#options,#visual-frame,#phone-hint,#audience-chart';
const challengeActive=()=>screen==='game'&&run&&run.phase!=='finished';
const protectedQuestionTarget=node=>(node instanceof Element?node:node?.parentElement)?.closest(protectedQuestionSelector);
function selectedQuestion(){
 const selection=window.getSelection();if(!selection||selection.isCollapsed)return false;
 const nodes=document.querySelectorAll(protectedQuestionSelector);
 for(let i=0;i<selection.rangeCount;i++)for(const node of nodes)if(selection.getRangeAt(i).intersectsNode(node))return true;
 return false;
}
for(const type of ['copy','cut'])document.addEventListener(type,event=>{
 if(!challengeActive()||event.target instanceof Element&&event.target.closest('input,textarea,[contenteditable="true"]'))return;
 if(protectedQuestionTarget(event.target)||selectedQuestion()){
  event.preventDefault();event.clipboardData?.clearData();
  announce('挑戰期間不能複製題目、選項或提示；完成後可回顧及分享。');
 }
},true);
for(const type of ['selectstart','contextmenu','dragstart'])document.addEventListener(type,event=>{
 if(challengeActive()&&protectedQuestionTarget(event.target))event.preventDefault();
},true);
document.addEventListener('keydown',event=>{if(document.querySelector('dialog[open]'))return;if(screen==='game'&&run?.phase==='playing'&&!busy&&!pending&&/^[1-4]$/.test(event.key)){event.preventDefault();$('options').children[Number(event.key)-1]?.click();}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(blur&&run?.phase==='playing')blur.currentTime=Math.max(0,serverNow()-run.questionAt);tick();}});
new ResizeObserver(()=>{if(screen==='game'&&run){visualKey='';renderVisual();}}).observe($('visual-frame'));

function rewardChanged(next){if(!next?.profile||!user||next.profile.uid!==user.uid)return;profile=next.profile;boardCache.clear();renderAccount();if(screen==='result'&&run)renderResult();}
const learningUI=installLearning({cloud,getUser:()=>user});
const attendanceUI=installAttendance({cloud,getUser:()=>user,onChange:rewardChanged});
collectionUI=installCollection({cloud,getUser:()=>user,getProfile:()=>profile,login:()=>dialog('account-dialog'),onChange:rewardChanged,onArcade:()=>arcadeUI.open()});
arcadeUI=installArcade({cloud,getUser:()=>user,getProfile:()=>profile,login:()=>dialog('account-dialog'),onShop:tab=>collectionUI.open(tab),onChange:rewardChanged,onComplete:run=>attendanceUI.finish(run),onLearning:(container,run)=>learningUI.mount(container,run),soundEnabled:()=>collectionUI.soundEnabled(),showtime,canStart:()=>!run||run.phase==='finished'});
for(const id of ['collection-open','lobby-collection','result-collection'])$(id).onclick=()=>{close('book-dialog');collectionUI.open();};
for(const id of ['arcade-open','lobby-arcade','result-arcade'])$(id).onclick=()=>{close('book-dialog');arcadeUI.open();};
function openSupportModal(){const link=$('support-tip-link');if(link)link.href=buildSupportUrl({uid:user?.uid??'',email:user?.email??''});dialog('support-tip-dialog');}
for(const id of ['lobby-support','result-support']){const btn=$(id);if(btn)btn.onclick=openSupportModal;}
$('download-result-card').onclick=async()=>{try{await downloadResultCard({run,name:profile?.displayName??'香港街坊',wallet:collectionUI.wallet,badge:showtime.shareBadge(run)});put('share-status','分享卡已準備下載；不含題目及答案。');}catch{put('share-status','圖片未能產生，仍可複製成績。');}};

installIcons();
renderLadders();render();if(run?.phase==='playing'&&remaining(run,safeNow())<=0)perform({type:'timeout'});initAuth();
if(consumeTippedFlag(location.search,next=>history.replaceState(null,'',next+location.hash)))dialog('support-thanks-dialog');
else try{if(localStorage.getItem('sky.hkm.support-gift.seen.v1')!=='1'){dialog('support-gift-dialog');localStorage.setItem('sky.hkm.support-gift.seen.v1','1');}}catch{dialog('support-gift-dialog');}
setInterval(tick,250);
