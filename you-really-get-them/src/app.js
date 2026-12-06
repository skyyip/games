import {normalizeCards} from './wallet-model.js';
import {bondStage,bondMessage,advanceProgress} from './progression.js';
import {addStoryEvents,resolveStoryQuestion,editedMessage} from './story-events.js';
import {companionBanter} from './banter.js';
import {SKILLS,EFFECTS,equippedCompanion,createCompanionRun,useCompanion,companionBonus,canUseCompanionOnQuestion,pickEliminateIndex,pickRadarIndex,applyShieldDamage} from './companions.js';
import {CARDS,RARITIES,DRAW_COST,DUPLICATE_REFUND,purchaseDraw} from './gacha.js';
import {settleRun} from './settlement.js';
import {comicReveal,answerRecord,buildIncidentReport} from './comedy.js';
import {addComedyEvents,planTraps,getTrapPrompt,getTrapOutcomeNote,getAtmosphereState} from './comedy-mechanics.js';
import {PICTURE_BANK} from './picture-questions.js';
import {drawFromStoredBag,questionKey} from './question-bag.js';
import {buildSupportUrl,consumeTippedFlag} from './support.js';
import {MODIFIERS,getModifier,getActInfo,getNagThresholds,getNagLine,pickReflexAmbush,BADGES,evaluateBadges,ENDINGS,resolveEnding,recordEnding} from './pacing-badges.js';
import {BANK,AIR_BANK,MIXED_BANK,FACTIONS} from './questions.js';import {beep,setMuted,isMuted} from './audio.js';import {loadSave,save,setSaveScope,getSaveScope,restoreSaveScope,addCoins,addCard} from './storage.js';import {drawPoster,exportPoster} from './poster/poster.js';import {initCloud,getCloudUser,getCloudPlayerName,signInGoogle,signInEmail,signUpEmail,signInAnonymous,signOutGoogle,saveCloudProfile,saveCloudFavoriteCards,recordCloudRun,getCloudRuns,getLeaderboard,createChallenge,joinChallenge,submitChallengeResult,getChallenge,initializeCloudWallet,watchCloudWallet,readCloudCards,settleCloudWallet,drawCloudWallet} from './firebase/cloud.js';
const $=id=>document.getElementById(id);
restoreSaveScope();
// Explicit asset references survive the upload build's content-hashed filenames.
const iconSources={
 lightning:new URL('../assets/icons/lightning.png',import.meta.url).href,
 sneaker:new URL('../assets/icons/sneaker.png',import.meta.url).href,
 press:new URL('../assets/icons/press.png',import.meta.url).href,
 dog:new URL('../assets/icons/dog.png',import.meta.url).href,
 treat:new URL('../assets/icons/treat.png',import.meta.url).href,
 'paw-cup':new URL('../assets/icons/paw-cup.png',import.meta.url).href,
 pig:new URL('../assets/icons/pig.png',import.meta.url).href
};
const icon=(name,cls='ui-icon')=>`<img class="${cls}" src="${iconSources[name]}" alt="" aria-hidden="true">`;const questionIcons={'✨':'spark','🧠':'spark','⚡':'lightning','🐶':'dog','🐱':'cat','💅':'woman','🧢':'man','🫶':'duo'};const factionIllustrations={women:'woman',men:'man',dog:'dog',cat:'cat',duo:'duo'};const sceneArt={woman:[0,'她的心思','💅'],man:[1,'他的心思','🧢'],dog:[2,'狗狗心思','🐶'],cat:[3,'貓主子心思','🐱'],duo:[4,'雙人默契','🫶']};
const picturePackSources={
 'pack-0':new URL('../assets/illustrations/picture-stories-pack-0.jpg',import.meta.url).href,
 'pack-1':new URL('../assets/illustrations/picture-stories-pack-1.jpg',import.meta.url).href,
 'pack-2':new URL('../assets/illustrations/picture-stories-pack-2.jpg',import.meta.url).href,
 'pack-3':new URL('../assets/illustrations/picture-stories-pack-3.svg',import.meta.url).href,
 'pack-4':new URL('../assets/illustrations/picture-stories-pack-4.jpg',import.meta.url).href,
 'pack-5':new URL('../assets/illustrations/picture-stories-pack-5.jpg',import.meta.url).href,
 'pack-6':new URL('../assets/illustrations/picture-stories-pack-6.jpg',import.meta.url).href,
 'pack-7':new URL('../assets/illustrations/picture-stories-pack-7.jpg',import.meta.url).href,
 'pack-8':new URL('../assets/illustrations/picture-stories-pack-8.jpg',import.meta.url).href,
 'pack-9':new URL('../assets/illustrations/picture-stories-pack-9.jpg',import.meta.url).href,
 'pack-10':new URL('../assets/illustrations/picture-stories-pack-10.svg',import.meta.url).href,
 'pack-11':new URL('../assets/illustrations/picture-stories-pack-11.svg',import.meta.url).href,
 'pack-12':new URL('../assets/illustrations/picture-stories-pack-12.svg',import.meta.url).href,
 'pack-13':new URL('../assets/illustrations/picture-stories-pack-13.svg',import.meta.url).href,
 'pack-14':new URL('../assets/illustrations/picture-stories-pack-14.svg',import.meta.url).href,
 'pack-15':new URL('../assets/illustrations/picture-stories-pack-15.svg',import.meta.url).href,
 'pack-16':new URL('../assets/illustrations/picture-stories-pack-16.svg',import.meta.url).href,
 'pack-17':new URL('../assets/illustrations/picture-stories-pack-17.svg',import.meta.url).href,
 'pack-18':new URL('../assets/illustrations/picture-stories-pack-18.svg',import.meta.url).href,
 'pack-19':new URL('../assets/illustrations/picture-stories-pack-19.svg',import.meta.url).href,
 'pack-20':new URL('../assets/illustrations/picture-stories-pack-20.svg',import.meta.url).href,
 'pack-21':new URL('../assets/illustrations/picture-stories-pack-21.svg',import.meta.url).href,
 'pack-22':new URL('../assets/illustrations/picture-stories-pack-22.svg',import.meta.url).href,
 'pack-23':new URL('../assets/illustrations/picture-stories-pack-23.svg',import.meta.url).href,
 'pack-24':new URL('../assets/illustrations/picture-stories-pack-24.svg',import.meta.url).href,
 'pack-25':new URL('../assets/illustrations/picture-stories-pack-25.svg',import.meta.url).href,
 'pack-26':new URL('../assets/illustrations/picture-stories-pack-26.svg',import.meta.url).href,
 'pack-27':new URL('../assets/illustrations/picture-stories-pack-27.svg',import.meta.url).href,
 'pack-28':new URL('../assets/illustrations/picture-stories-pack-28.svg',import.meta.url).href,
 'pack-29':new URL('../assets/illustrations/picture-stories-pack-29.svg',import.meta.url).href,
 'pack-30':new URL('../assets/illustrations/picture-stories-pack-30.svg',import.meta.url).href,
 'pack-31':new URL('../assets/illustrations/picture-stories-pack-31.svg',import.meta.url).href,
 'pack-32':new URL('../assets/illustrations/picture-stories-pack-32.svg',import.meta.url).href,
 'pack-33':new URL('../assets/illustrations/picture-stories-pack-33.svg',import.meta.url).href,
 'pack-34':new URL('../assets/illustrations/picture-stories-pack-34.svg',import.meta.url).href,
 'pack-35':new URL('../assets/illustrations/picture-stories-pack-35.svg',import.meta.url).href,
 'pack-36':new URL('../assets/illustrations/picture-stories-pack-36.svg',import.meta.url).href,
 'pack-37':new URL('../assets/illustrations/picture-stories-pack-37.svg',import.meta.url).href,
 'pack-38':new URL('../assets/illustrations/picture-stories-pack-38.svg',import.meta.url).href,
 'pack-39':new URL('../assets/illustrations/picture-stories-pack-39.svg',import.meta.url).href,
 'pack-40':new URL('../assets/illustrations/picture-stories-pack-40.svg',import.meta.url).href,
 'pack-41':new URL('../assets/illustrations/picture-stories-pack-41.svg',import.meta.url).href,
 'pack-42':new URL('../assets/illustrations/picture-stories-pack-42.svg',import.meta.url).href,
 'pack-43':new URL('../assets/illustrations/picture-stories-pack-43.svg',import.meta.url).href,
 'pack-44':new URL('../assets/illustrations/picture-stories-pack-44.svg',import.meta.url).href,
 'pack-45':new URL('../assets/illustrations/picture-stories-pack-45.svg',import.meta.url).href,
 'pack-46':new URL('../assets/illustrations/picture-stories-pack-46.svg',import.meta.url).href,
 'pack-47':new URL('../assets/illustrations/picture-stories-pack-47.svg',import.meta.url).href,
 'pack-48':new URL('../assets/illustrations/picture-stories-pack-48.svg',import.meta.url).href,
 'pack-49':new URL('../assets/illustrations/picture-stories-pack-49.svg',import.meta.url).href,
 'pack-50':new URL('../assets/illustrations/picture-stories-pack-50.svg',import.meta.url).href
};
const illustration=(name,picture=null)=>{
 const isPack=Boolean(picture?.atlas&&picturePackSources[picture.atlas]);
 const [slot,label,emoji]=picture?[isPack?picture.slot:picture.art-(picture.atlas==='everyday'?9:0),picture.title,'📷']:(sceneArt[name]||sceneArt.woman);
 const columns=isPack?2:picture?.atlas==='everyday'?4:3,rows=isPack?2:picture?3:2;
 const src=isPack?picturePackSources[picture.atlas]:picture?.atlas==='everyday'?new URL('../assets/illustrations/picture-stories-everyday.webp',import.meta.url).href:picture?new URL('../assets/illustrations/picture-stories.webp',import.meta.url).href:new URL('../assets/illustrations/question-polaroids.webp',import.meta.url).href;
 return `<figure class="scene-polaroid${picture?' picture-polaroid':''}" data-scene="${name}" ${picture?'':'aria-hidden="true"'}><span class="scene-photo" ${picture?`role="group" aria-label="${picture.alt}"`:''}><img class="scene-illustration" src="${src}" style="left:-${slot%columns*100}%;top:-${Math.floor(slot/columns)*100}%;width:${columns*100}%;height:${rows*100}%" alt="" loading="eager" decoding="async" onerror="${picture?"this.closest('figure').querySelector('details')?.setAttribute('open','');":''}this.replaceWith(Object.assign(document.createElement('span'),{className:'scene-fallback',textContent:'${emoji}'}))"></span><figcaption>${label}</figcaption>${picture?`<details class="picture-description"><summary>圖片文字描述</summary><p>${picture.alt}</p></details>`:''}</figure>`;
};const screens=['home','game','result','collection'];let challengeId=new URLSearchParams(location.search).get('challenge'),challengeData=null,challengeSeed=null,challengeRunPending=false,challengeLoading=false,playerName='',playerNameUpdatedAt=0,playerNameModalOpen=false,pendingPlayerNamePrompt=false,pendingStartAfterAuth=false;let faction='women',mode='mixed',questions=[],questionCount=12,nextTimer=null,airScores=[0,0,0,0,0],classicCorrect=0,index=0,hp=100,correct=0,streak=0,hints=2,timer=35,tick=null,interactionTimer=null,interactionDone=false,interactionPenaltyApplied=false,answered=false,runId=0,lastResult=null,saveData=loadSave();
let runAnswers=[],runSettled=false,companionRun=null,messageChoice=null,banterCount=0,runContext=null;
let trapSlots=new Set(),trapUsedForQuestion=false,trapState=null,trapTimer=null,trapOriginalChoice=null,trapOriginalRight=false,tenSecWarned=false,timerAlertTimeout=null;
let selectedModifier='none',activeModifier='none',runMaxHp=100,questionTimeLimit=35,maxStreak=0,runAnswerTimes=[],clutchCorrectCount=0,bossClutch=false,act3CorrectCount=0,panicNagCount=0,reflexHits=0,reflexTotal=0,reflexUsedIds=[],reflexTimer=null,reflexAdvanceTimer=null,zeroHpRound=null,nagFiredTiers=new Set(),nagTimeout=null,actBannerTimeout=null;
let walletOwner=null,walletReady=false,walletSyncing=false,walletStop=null,walletEpoch=0,walletError='',liveWallet=null,flushingUid=null;
const pendingMemory=new Map();

function operationId(kind){return `${kind}_${crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'_'+Array.from(crypto.getRandomValues(new Uint32Array(3))).map(value=>value.toString(36)).join('')}`}
function bondLabel(count){const stage=bondStage(count);return `羈絆 · ${stage.name} · ${stage.count}${stage.next?' / '+stage.next:''}局`}
function pendingFor(uid){const cached=loadSave(uid).pendingRewards||[],memory=[...pendingMemory.entries()].filter(([key])=>key.startsWith(uid+':')).map(([,receipt])=>receipt);return [...new Map([...cached,...memory].map(receipt=>[receipt.id,receipt])).values()]}
function renderWalletUI(){
 const account=getSaveScope()!=='guest';
 if(!drawing){
  const status=$('gachaStatus');
  if(account&&!walletReady){status.textContent=walletError||'帳戶SC尚未同步，暫時不能抽卡。';status.dataset.walletIssue='true'}
  else if(status.dataset.walletIssue){status.textContent='';delete status.dataset.walletIssue}
 }
 $('collectionCoins').textContent=`${saveData.coins} SC`;
 $('gachaDraw').disabled=drawing||(account&&!walletReady)||(!saveData.pendingDraw&&saveData.coins<DRAW_COST);
}
function walletErrorMessage(error){
 if(error.code==='permission-denied'||error.code==='firestore/permission-denied')return '帳戶SC暫未開通，請聯絡遊戲管理員；獎勵會保留。';
 if(error.code==='wallet/account-changed')return '請登入原帳戶核對SC。';
 return '帳戶SC暫未同步，獎勵會保留待核對。';
}
function applyCloudWallet(uid,wallet,cards){
 if(uid!==walletOwner||getSaveScope()!==uid)return;
 if(liveWallet&&wallet.revision<liveWallet.revision)return;
 liveWallet=wallet;const data=loadSave(uid);data.coins=wallet.coins;data.walletRevision=wallet.revision;data.bonds={...wallet.bonds};data.contracts=[...wallet.contracts];if(cards)data.cards=cards;save(data,uid);updateSaveUI();
 if(!$('collection').classList.contains('hidden'))renderCollection();
}
async function beginWalletSync(user,force=false){
 const uid=user&&!user.isAnonymous?user.uid:null;
 if(!uid){walletEpoch++;walletStop?.();walletStop=null;walletOwner=null;walletReady=false;walletSyncing=false;walletError='';liveWallet=null;updateSaveUI();return}
 if(walletOwner===uid&&!force&&(walletReady||walletSyncing))return;
 const epoch=++walletEpoch;walletStop?.();walletStop=null;walletOwner=uid;walletReady=false;walletSyncing=true;walletError='';liveWallet=null;updateSaveUI();
 try{
  const initial=await initializeCloudWallet(uid,loadSave(uid).cards);if(epoch!==walletEpoch||getSaveScope()!==uid)return;
  walletReady=true;applyCloudWallet(uid,initial.wallet,initial.cards);
  walletStop=watchCloudWallet((wallet,{fromCache})=>{
   if(epoch!==walletEpoch||getSaveScope()!==uid)return;
   const changed=!liveWallet||wallet.revision>liveWallet.revision;walletReady=!fromCache;walletError='';applyCloudWallet(uid,wallet);
   if(changed&&!fromCache){const revision=wallet.revision;readCloudCards(uid).then(cards=>{if(epoch===walletEpoch&&liveWallet?.revision===revision)applyCloudWallet(uid,wallet,cards)}).catch(()=>{})}
  },error=>{if(epoch===walletEpoch){walletReady=false;walletError=walletErrorMessage(error);updateSaveUI()}},uid);
  await flushWalletRewards();
  if(epoch===walletEpoch&&loadSave(uid).pendingDraw&&!drawing)drawGacha();
 }catch(error){if(epoch===walletEpoch){walletReady=false;walletError=walletErrorMessage(error);updateSaveUI()}}
 finally{if(epoch===walletEpoch)walletSyncing=false}
}
async function flushWalletRewards(){
 const uid=getSaveScope();if(uid==='guest'||walletOwner!==uid||!walletReady||flushingUid===uid)return;
 flushingUid=uid;
 try{
  for(const receipt of pendingFor(uid)){
   if(getSaveScope()!==uid||walletOwner!==uid)return;
   const outcome=await settleCloudWallet(receipt,uid),data=loadSave(uid);data.pendingRewards=data.pendingRewards.filter(item=>item.id!==receipt.id);save(data,uid);pendingMemory.delete(`${uid}:${receipt.id}`);
   if(getSaveScope()!==uid||walletOwner!==uid)return;
   walletError='';applyCloudWallet(uid,outcome.wallet,outcome.cards);
   if(lastResult?.receiptId===receipt.id&&lastResult.owner===uid){lastResult.rewardPending=false;lastResult.syncedBondCount=outcome.wallet.bonds[lastResult.companionId]||0;renderProgressResult(lastResult);const target=lastResult,buffer=document.createElement('canvas');await drawPoster(target,buffer);if(lastResult===target&&getSaveScope()===uid){$('posterPreview').width=buffer.width;$('posterPreview').height=buffer.height;$('posterPreview').getContext('2d').drawImage(buffer,0,0)}}
  }
 }catch(error){if(getSaveScope()===uid){walletError=walletErrorMessage(error);updateSaveUI()}}
 finally{if(flushingUid===uid)flushingUid=null}
}
function renderProgressResult(result){
 const panel=$('progressResult'),parts=[];
 if(result.companionId){const card=CARDS.find(card=>card.id===result.companionId),count=result.rewardPending?result.bondBefore:result.syncedBondCount??loadSave(result.owner).bonds[result.companionId]??0;parts.push(`<article><strong>${escapeText(card.name)}</strong><p>${escapeText(bondLabel(count))}</p>${bondMessage(result.companionId,count)?`<blockquote>${escapeText(bondMessage(result.companionId,count))}</blockquote>`:''}${result.rewardPending?'<small>羈絆待同步</small>':result.completed<12?'<small>完成 12 題才累積羈絆</small>':''}</article>`)}
 panel.hidden=!parts.length;panel.innerHTML=parts.join('');
}
window.addEventListener('online',()=>beginWalletSync(getCloudUser(),true));
window.addEventListener('offline',()=>{if(getSaveScope()!=='guest'){walletReady=false;walletError='目前離線，獎勵會保留待同步；抽卡暫停。';updateSaveUI()}});
window.addEventListener('storage',event=>{if(event.key===`yrgt-save-v2:${getSaveScope()}`){updateSaveUI();flushWalletRewards()}});

function seededShuffle(items,seed){let state=seed>>>0;const random=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296};const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
function show(name){screens.forEach(s=>$(s).classList.toggle('hidden',s!==name));window.scrollTo({top:0,behavior:'smooth'})}function shuffle(a){const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}function updateSaveUI(){saveData=loadSave();if(walletOwner===getSaveScope()&&liveWallet)saveData={...saveData,coins:liveWallet.coins,bonds:liveWallet.bonds,contracts:liveWallet.contracts};$('cardCount').textContent=saveData.cards.length;renderWalletUI()}
function persistFavoriteCards(cards){if(getCloudUser()&&!getCloudUser().isAnonymous)saveCloudFavoriteCards(cards).catch(error=>console.error('收藏同步失敗',error))}
function selectFaction(id){duoTestPhase=false;faction=id;document.querySelectorAll('.faction-card').forEach(b=>b.classList.toggle('selected',b.dataset.faction===id));const bar=$('modifierBar');if(bar)bar.hidden=id==='duo'}
let duoSetupQuestions=[],duoExpected=[],duoTestAnswers=[],duoTestPhase=false;
function isSignedInUser(){const user=getCloudUser();return Boolean(user&&!user.isAnonymous)}
function updateStartGateUI(){
 const signedIn=isSignedInUser(),btn=$('startBtn'),hint=$('startAuthHint');
 if(btn){btn.innerHTML=signedIn?'開始求生 <span>→</span>':'登入並開始求生 <span>→</span>';btn.dataset.requiresAuth=String(!signedIn)}
 if(hint)hint.hidden=signedIn;
}
function startDuoSetup(){if(!isSignedInUser()){pendingStartAfterAuth=true;showAuthModal('請先登入帳戶才能開始雙人互測挑戰！');return}companionRun=null;renderCompanion();const pickDuo=(pool,count,name)=>drawFromStoredBag(pool,count,`duo:${name}`,{loadSave,save,shuffleFn:shuffle});duoSetupQuestions=shuffle([...pickDuo(BANK.duo,4,'bank'),...pickDuo(PICTURE_BANK.duo,1,'picture')]);duoExpected=[];duoTestAnswers=[];duoTestPhase=false;$('game').classList.remove('duo-mode');runContext=null;$('modalContent').className='duo-flow';$('modal').showModal();renderDuoSetup(0)}
function renderDuoSetup(step){$('modal').scrollTop=0;const content=$('modalContent');content.className='duo-flow';if(step>=5){content.innerHTML=`<div class="duo-role-label">STEP 1 · 出題者</div><div class="duo-complete-icon">✓</div><h2>交接手機！</h2><p class="duo-lead">5 條題目的答案已經記錄。現在請把手機交給另一位玩家。</p><div class="duo-notice"><b>測試者請留意</b><span>不要向出題者詢問答案，接下來要猜的是「對方會怎樣選」。</span></div><button class="primary-btn duo-main-action" id="duoBeginTest">我已接過手機，開始作答 <span>→</span></button><p class="duo-footnote">測試期間不會顯示出題者的答案。</p>`;return}const q=duoSetupQuestions[step];content.innerHTML=`<div class="duo-flow-head"><span class="duo-role-label">STEP 1 · 出題者設定</span><span class="duo-step-count">${step+1} / 5</span></div><h2>你會怎樣選？</h2>${step===0?'<p class="duo-lead">先選自己的答案，再交給對方猜。</p>':''}<div class="duo-progress" aria-label="設定進度">${Array.from({length:5},(_,i)=>`<i class="${i<=step?'active':''}"></i>`).join('')}</div>${q.picture?illustration('duo',q.picture):''}<h3 class="duo-question-text">${q.text}</h3><div class="answers duo-setup-answers">${q.opts.map((o,i)=>`<button class="answer-btn" data-duo-expected="${i}"><span class="duo-option-letter">${String.fromCharCode(65+i)}</span><span>${o}</span></button>`).join('')}</div><p class="duo-footnote">選擇後會自動進入下一題，不能返回修改。</p>`; }
function beginDuoTest(){duoTestPhase=true;index=0;questionCount=5;duoTestAnswers=[];hp=100;correct=0;$('game').classList.add('duo-mode');show('game');renderQuestion()}
function renderDuoTestQuestion(){clearTrap();clearRunOverlays();$('game').dataset.act='';$('game').dataset.boss='';if($('actChip'))$('actChip').hidden=true;if($('streakBadge'))$('streakBadge').hidden=true;const q=duoSetupQuestions[index];answered=false;$('roundFaction').textContent='雙人互測';$('questionNo').textContent=String(index+1).padStart(2,'0');$('game').querySelector('.game-title h2 small').textContent=' / 5';$('hpValue').textContent='—';$('hpBar').style.width='100%';$('subtextPanel').hidden=true;$('answers').hidden=false;$('timer').parentElement.classList.add('hidden');$('questionTag').textContent='測試者作答 · 不設時限';$('questionVisual').classList.toggle('has-picture-question',!!q.picture);$('questionVisual').innerHTML=`${illustration('duo',q.picture)}`;$('questionText').textContent=q.text;$('questionHint').textContent='選出你認為「出題者本人」會選擇的答案。';$('answers').innerHTML='';q.opts.forEach((o,i)=>{const b=document.createElement('button');b.className='answer-btn';b.innerHTML=`<span class="duo-option-letter">${String.fromCharCode(65+i)}</span><span>${o}</span>`;b.addEventListener('click',()=>answerDuoTest(i));$('answers').append(b)});$('interaction').classList.add('hidden');$('pigHintBtn').classList.add('hidden');$('hintLeft').classList.add('hidden');$('runCoins').textContent='雙人互測';$('progressDots').innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<index?'done':''}"></i>`).join('');$('progressDots').setAttribute('aria-valuenow',String(index));$('progressDots').setAttribute('aria-valuemax','5');$('progressDots').setAttribute('aria-label',`已完成 ${index} / 5 題`)}
function answerDuoTest(choice){if(answered)return;answered=true;duoTestAnswers.push(choice);[...$('answers').children].forEach((b,i)=>{b.disabled=true;if(i===choice)b.classList.add('duo-selected')});$('questionHint').textContent='✓ 已記錄你的選擇，答案會在最後一併揭曉。';nextTimer=setTimeout(()=>{index++;if(index>=5)finishDuoTest();else renderQuestion()},650)}
function finishDuoTest(){show('home');$('game').classList.remove('duo-mode');const rows=duoSetupQuestions.map((q,i)=>({q,expected:duoExpected[i],actual:duoTestAnswers[i],match:duoExpected[i]===duoTestAnswers[i]}));const score=rows.filter(r=>r.match).length;$('modalContent').className='duo-flow duo-results';$('modalContent').innerHTML=`<div class="duo-role-label">雙人互測 · 結果報告</div><p class="duo-kicker">你們的默契指數</p><div class="duo-score">${score}<small>/ 5</small></div><h2>${score===5?'心有靈犀！':score>=3?'有啲默契！':'答案完全兩個世界！'}</h2><p class="duo-lead">答中 ${score} 題，答案吻合度 <b>${score*20}%</b></p><div class="duo-result-list">${rows.map((r,i)=>`<article class="duo-result-row ${r.match?'is-match':'is-miss'}"><div class="duo-result-heading"><b>第 ${i+1} 題</b><strong>${r.match?'✓ 答案一致':'✕ 答案不同'}</strong></div><p>${r.q.text}</p><div class="duo-answer-compare"><div><small>出題者的答案</small><b>${String.fromCharCode(65+r.expected)}. ${r.q.opts[r.expected]}</b></div><div><small>測試者的猜測</small><b>${String.fromCharCode(65+r.actual)}. ${r.q.opts[r.actual]}</b></div></div></article>`).join('')}</div><button class="primary-btn duo-main-action" id="duoPlayAgain">再玩一次 <span>↻</span></button><button class="secondary-btn duo-secondary-action" id="duoCloseResult">完成</button>`;$('modal').showModal()}
function openModal(html){$('modal').removeAttribute('aria-labelledby');$('modalContent').className='';$('modalContent').innerHTML=html;$('modal').showModal()}function start(){if(!isSignedInUser()){pendingStartAfterAuth=true;showAuthModal('請先登入帳戶才能開始求生挑戰！登入後即可同步你的求生幣、閃卡收藏與排行榜戰績。');return}if(faction==='duo'){startDuoSetup();return}$('game').classList.remove('duo-mode');if(challengeId&&!getCloudUser()){openModal('<h2>先登入才能接受挑戰</h2><p>使用 Google 登入後即可開始朋友邀請的挑戰。</p>');return}if(faction==='duo'&&saveData.runs<3&&!challengeRunPending)return;const pick=(pool,count,offset,name)=>challengeRunPending&&challengeSeed!=null?seededShuffle(pool,challengeSeed+offset).slice(0,count):drawFromStoredBag(pool,count,`${faction}:${name}`,{loadSave,save,shuffleFn:shuffle});const classic=[...pick(BANK[faction],3,11,'bank'),...pick(PICTURE_BANK[faction],2,17,'picture')].map(q=>({...q,kind:'classic',legacyIndex:BANK[faction].indexOf(q)}));const air=pick(AIR_BANK[faction],4,23,'air').map(q=>({...q,kind:'air'}));const hybrid=pick(MIXED_BANK[faction],3,37,'mixed').map(q=>({...q,kind:'hybrid',correct:q.profiles.reduce((best,profile,i,all)=>profile.reduce((s,v)=>s+v,0)>all[best].reduce((s,v)=>s+v,0)?i:best,0)}));const pool=[...classic,...air,...hybrid];questions=challengeRunPending&&challengeSeed!=null?seededShuffle(pool,challengeSeed+53):shuffle(pool);questions=addStoryEvents(questions,faction,{enabled:!challengeId&&!challengeRunPending});questions=addComedyEvents(questions,faction,{enabled:!challengeId&&!challengeRunPending});trapSlots=planTraps(questions,{enabled:!challengeId&&!challengeRunPending});activeModifier=challengeId||challengeRunPending?'none':selectedModifier;const mod=getModifier(activeModifier);runMaxHp=mod.maxHp;banterCount=0;questionCount=12;index=0;hp=runMaxHp;correct=0;classicCorrect=0;runSettled=false;streak=0;maxStreak=0;hints=mod.disableHints?0:2;airScores=[0,0,0,0,0];runAnswers=[];runAnswerTimes=[];clutchCorrectCount=0;bossClutch=false;act3CorrectCount=0;panicNagCount=0;reflexHits=0;reflexTotal=0;reflexUsedIds=[];zeroHpRound=null;clearRunOverlays();runId=saveData.runs+1;companionRun=createCompanionRun(loadSave(),{enabled:!challengeId&&!challengeRunPending,scope:companionScope()});runContext={uid:getSaveScope(),id:operationId('run'),companionId:companionRun?.card.id||'',bondBefore:loadSave().bonds?.[companionRun?.card.id]||0};$('game').dataset.bondLevel=bondStage(runContext.bondBefore).level;show('game');renderQuestion()}
function clearTrap(){clearInterval(trapTimer);trapTimer=null;trapState=null;const panel=$('trapPanel');if(panel){panel.hidden=true;panel.innerHTML=''}renderCompanion()}
function updateAtmosphere(){if(duoTestPhase)return;const badge=$('vibeBadge');if(!badge)return;const state=getAtmosphereState(hp,faction);badge.textContent=state.label;badge.dataset.tier=state.tier}
function renderSubtextScene(q){
 const panel=$('subtextPanel');
 if(!q.subtext){panel.hidden=true;panel.innerHTML='';$('answers').hidden=false;return}
 panel.hidden=false;$('answers').hidden=true;
 panel.innerHTML=`<div class="subtext-chat"><div class="subtext-head"><strong>${escapeText(q.subtext.sender)}</strong><span>${escapeText(q.subtext.status)}</span></div><div class="subtext-bubble">${escapeText(q.subtext.incoming)}</div></div><div class="subtext-step1"><p class="subtext-prompt">STEP 1 · 先用 X 光機猜這句的潛台詞（不扣血）</p><div class="subtext-reads">${q.subtext.reads.map((r,i)=>`<button type="button" class="secondary-btn subtext-read-btn" data-subtext-read="${i}">${escapeText(r.label)}</button>`).join('')}</div></div><div class="subtext-xray" hidden></div>`;
 panel.querySelectorAll('[data-subtext-read]').forEach(btn=>{
  btn.onclick=()=>{
   if(answered)return;
   const pick=Number(btn.dataset.subtextRead),read=q.subtext.reads[pick];
   panel.querySelectorAll('[data-subtext-read]').forEach((b,i)=>{b.disabled=true;b.classList.toggle('is-picked',i===pick);b.classList.toggle('is-real',i===q.subtext.realIndex)});
   const xray=panel.querySelector('.subtext-xray');
   xray.hidden=false;
   xray.innerHTML=`<strong>${escapeText(read.verdict)}</strong><p>${escapeText(q.subtext.xraySummary)}</p><small>STEP 2 · 選出你的神回覆 ↓</small>`;
   $('answers').hidden=false;renderCompanion();beep(pick===q.subtext.realIndex?'good':'click');
  };
 });
}
function hideTimerAlert(){clearTimeout(timerAlertTimeout);timerAlertTimeout=null;const el=$('timerAlert');if(el)el.hidden=true}
function showTimerAlert(){const el=$('timerAlert');if(!el)return;clearTimeout(timerAlertTimeout);el.hidden=false;beep('tick');timerAlertTimeout=setTimeout(()=>{el.hidden=true;timerAlertTimeout=null},2800)}
function hideNagBubble(){clearTimeout(nagTimeout);nagTimeout=null;const el=$('nagBubble');if(el)el.hidden=true}
function showNagBubble(tier,durationMs){const el=$('nagBubble');if(!el)return;clearTimeout(nagTimeout);el.dataset.tier=tier;el.textContent=getNagLine(faction,tier,index);el.hidden=false;if(durationMs>0)nagTimeout=setTimeout(()=>{el.hidden=true;nagTimeout=null},durationMs)}
function hideActBanner(){clearTimeout(actBannerTimeout);actBannerTimeout=null;const el=$('actBanner');if(el)el.hidden=true}
function showActBanner(act){const el=$('actBanner');if(!el||!act.transitionTitle)return;clearTimeout(actBannerTimeout);$('actBannerTitle').textContent=act.transitionTitle;$('actBannerSub').textContent=act.transitionSub||'';el.classList.toggle('is-boss',Boolean(act.isBoss));el.hidden=false;actBannerTimeout=setTimeout(()=>{el.hidden=true;actBannerTimeout=null},2300)}
function clearReflexAmbush(){clearInterval(reflexTimer);reflexTimer=null;clearTimeout(reflexAdvanceTimer);reflexAdvanceTimer=null;const panel=$('reflexPanel');if(panel){panel.hidden=true;panel.innerHTML=''}document.querySelector('.question-card')?.classList.remove('hidden')}
function clearRunOverlays(){hideTimerAlert();hideNagBubble();hideActBanner();clearReflexAmbush()}
function updateStreakUI(){const el=$('streakBadge');if(!el)return;if(!duoTestPhase&&streak>=3){el.textContent=`🔥 ${streak} 連擊・手感發燙`;el.hidden=false}else el.hidden=true}
function recordAnswerOutcome(isRight,timeLeft){if(isRight){if(streak>maxStreak)maxStreak=streak;if(timeLeft<=5.05){clutchCorrectCount++;if(index===questionCount-1)bossClutch=true}if(index>=8)act3CorrectCount++}if(hp<=0&&zeroHpRound===null)zeroHpRound=index+1;updateStreakUI()}
function startReflexAmbush(){
 clearTrap();clearRunOverlays();clearInterval(tick);clearTimeout(interactionTimer);clearTimeout(nextTimer);
 const item=pickReflexAmbush(faction,reflexUsedIds);reflexUsedIds.push(item.id);reflexTotal++;
 const panel=$('reflexPanel'),card=document.querySelector('.question-card');
 if(!panel){renderQuestion();return}
 card?.classList.add('hidden');$('companionBar').hidden=true;panel.hidden=false;
 let left=5.0,resolved=false;
 panel.innerHTML=`<div class="reflex-head"><span class="reflex-tag">⚡ 突發靈魂拷問 · 5 秒二選一</span><b class="reflex-timer" id="reflexTimer">5.0s</b></div><div class="reflex-bar-wrap"><div class="reflex-bar" id="reflexBar" style="width:100%"></div></div><h3 class="reflex-prompt">${escapeText(item.prompt)}</h3><div class="reflex-choices">${item.opts.map((opt,i)=>`<button type="button" class="reflex-choice-btn" data-reflex-choice="${i}">${String.fromCharCode(65+i)}. ${escapeText(opt)}</button>`).join('')}</div><p class="reflex-verdict" id="reflexVerdict" hidden></p><button type="button" class="primary-btn reflex-next-btn" id="reflexNextBtn" hidden>繼續求生 →</button>`;
 beep('tick');
 const proceed=()=>{clearReflexAmbush();renderQuestion();$('questionVisual').scrollIntoView({block:'start',behavior:'auto'})};
 const settle=choice=>{
  if(resolved)return;resolved=true;clearInterval(reflexTimer);reflexTimer=null;
  const isRight=choice===item.correct;
  panel.querySelectorAll('[data-reflex-choice]').forEach((btn,i)=>{btn.disabled=true;if(i===item.correct)btn.classList.add('is-right');else if(i===choice)btn.classList.add('is-wrong')});
  if(isRight){reflexHits++;hp=Math.min(runMaxHp,hp+5);beep('good')}
  else{hp=Math.max(0,hp-10);if(hp<=0&&zeroHpRound===null)zeroHpRound=index;beep('bad')}
  updateHP();
  const verdict=$('reflexVerdict'),nextBtn=$('reflexNextBtn');
  if(verdict){verdict.hidden=false;verdict.textContent=isRight?`✅ 過關！（+5 HP）${item.goodLine}`:`${choice===null?'⏰ 時間到！':'💥 踩雷！'}（−10 HP）${item.badLine}`}
  if(nextBtn){nextBtn.hidden=false;nextBtn.onclick=proceed}
  reflexAdvanceTimer=setTimeout(proceed,1800);
 };
 panel.querySelectorAll('[data-reflex-choice]').forEach(btn=>{btn.onclick=()=>settle(Number(btn.dataset.reflexChoice))});
 reflexTimer=setInterval(()=>{if(resolved){clearInterval(reflexTimer);return}if($('modal').open)return;left=Math.max(0,left-.1);const t=$('reflexTimer'),b=$('reflexBar');if(t)t.textContent=`${left.toFixed(1)}s`;if(b)b.style.width=`${(left/5)*100}%`;if(left<=0)settle(null)},100);
}
function renderQuestion(){clearTrap();clearRunOverlays();tenSecWarned=false;nagFiredTiers=new Set();trapUsedForQuestion=false;trapOriginalChoice=null;trapOriginalRight=false;stopCompanionPause();resetComicReview();if(duoTestPhase){renderDuoTestQuestion();return}clearInterval(tick);clearTimeout(interactionTimer);clearTimeout(nextTimer);answered=false;interactionDone=false;interactionPenaltyApplied=false;const act=getActInfo(index,questionCount,activeModifier);questionTimeLimit=act.timeLimit;timer=questionTimeLimit;const nagThresholds=getNagThresholds(questionTimeLimit);$('game').dataset.act=act.id;$('game').dataset.boss=act.isBoss?'true':'';const actChip=$('actChip');if(actChip){const modTag=activeModifier!=='none'?` · ${getModifier(activeModifier).shortLabel}`:'';actChip.textContent=`${act.label}${modTag}`;actChip.hidden=false}updateStreakUI();if(act.transitionTitle)showActBanner(act);const q=resolveStoryQuestion(questions[index],runAnswers);questions[index]=q;updateRewardPreview();$('roundFaction').textContent=FACTIONS[faction].name;$('questionNo').textContent=String(index+1).padStart(2,'0');$('game').querySelector('.game-title h2 small').textContent=` / ${questionCount}`;$('hpValue').textContent=hp;$('hpBar').style.width=hp+'%';$('hpBar').style.background=hp<=30?'#ef5350':hp<=60?'#ffe853':'#80d77c';updateAtmosphere();$('timer').textContent=questionTimeLimit.toFixed(1);$('timer').parentElement.classList.remove('hidden');$('timer').classList.remove('danger');$('questionTag').textContent=q.subtext?'潛台詞 X 光機':q.message?'訊息搶救室':q.story?.type==='callback'?'回力鏢劇情':q.picture?'圖片情境題':{classic:'經典求生',air:'閱讀空氣',hybrid:'混合情境'}[q.kind];$('questionVisual').classList.toggle('has-picture-question',!!q.picture);$('questionVisual').innerHTML=`${illustration(factionIllustrations[faction]||'woman',q.picture)}<div id="nagBubble" class="nag-bubble" role="status" aria-live="polite" hidden></div>`;$('questionText').textContent=q.text;$('questionHint').textContent='';$('answers').innerHTML='';q.opts.forEach((o,i)=>{const b=document.createElement('button');b.className='answer-btn';b.innerHTML=`<span class="answer-letter">${String.fromCharCode(65+i)}</span><span class="answer-copy">${escapeText(o)}</span>`;b.setAttribute('aria-label',`${String.fromCharCode(65+i)}. ${o}`);if(q.message)b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>q.message?previewMessage(i):answer(i));$('answers').append(b)});renderStoryEvent(q);renderSubtextScene(q);renderCompanion();$('interaction').classList.add('hidden');$('hintLeft').textContent=`× ${hints}`;$('pigHintBtn').classList.toggle('hidden',q.kind!=='classic');$('hintLeft').classList.toggle('hidden',q.kind!=='classic');$('pigHintBtn').disabled=q.kind!=='classic'||hints<=0||hp<=5;$('progressDots').innerHTML=Array.from({length:questionCount},(_,i)=>`<i class="${i<index?'done':''}"></i>`).join('');$('progressDots').setAttribute('aria-valuenow',String(index));$('progressDots').setAttribute('aria-valuemax',String(questionCount));$('progressDots').setAttribute('aria-label',`已完成 ${index} / ${questionCount} 題`);if(q.kind==='classic')startInteraction(q.legacyIndex);else $('interaction').classList.add('hidden');tick=setInterval(()=>{if(trapState)return;if(companionRun?.pauseUntil){if(companionRun.scope===companionScope()&&performance.now()<companionRun.pauseUntil)return;stopCompanionPause()}timer=Math.max(0,timer-.1);$('timer').textContent=timer.toFixed(1);for(const t of nagThresholds){if(!nagFiredTiers.has(t.tier)&&timer<=t.at&&timer>0){nagFiredTiers.add(t.tier);showNagBubble(t.tier,t.durationMs);if(t.tier==='panic')panicNagCount++}}if(!tenSecWarned&&timer<=10.05&&timer>0){tenSecWarned=true;showTimerAlert()}if(timer<=3){$('timer').classList.add('danger');if(Math.round(timer*10)%5===0)beep('tick')}if(timer<=0){clearInterval(tick);if(!answered){const previousHp=hp,shielded=companionRun?.shieldRound===index,penalty=shielded?applyShieldDamage(40):40;if(shielded)companionRun.shieldRound=-1;hp=Math.max(0,hp-penalty);streak=0;beep('bad');feedback(shielded?`時間到！🛡️ 護盾減傷 −${penalty} HP`:'時間到！−40 HP',previousHp);}}},100)}
function feedback(msg,previousHp=hp){clearTrap();clearRunOverlays();runAnswerTimes.push(questionTimeLimit);if(hp<=0&&zeroHpRound===null)zeroHpRound=index+1;updateStreakUI();answered=true;clearInterval(tick);clearTimeout(interactionTimer);const q=questions[index],sp=$('subtextPanel');if(q?.subtext&&sp){const step1=sp.querySelector('.subtext-step1'),xray=sp.querySelector('.subtext-xray');if(step1)step1.hidden=true;if(xray&&xray.hidden){const real=q.subtext.reads[q.subtext.realIndex];xray.hidden=false;xray.innerHTML=`<strong>${escapeText(real.verdict)}</strong><p>${escapeText(q.subtext.xraySummary)}</p>`}}sp?.querySelectorAll('button').forEach(b=>b.disabled=true);$('answers').hidden=false;$('questionHint').textContent=msg;document.querySelector('.question-card').classList.add('shake');setTimeout(()=>document.querySelector('.question-card')?.classList.remove('shake'),300);updateHP();showComicReview(null,false,previousHp)}
function openDoubleCheckTrap(choice,q){
 hideNagBubble();
 const wasRight=q.kind==='classic'||q.kind==='hybrid'?choice===q.correct:q.profiles[choice].reduce((s,v)=>s+v,0)>=12;
 trapUsedForQuestion=true;trapOriginalChoice=choice;trapOriginalRight=wasRight;
 trapState={choice,left:5.0,openedAt:performance.now()};
 renderCompanion();
 const prompt=getTrapPrompt(faction,index),panel=$('trapPanel');
 [...$('answers').children].forEach((b,i)=>{b.disabled=true;b.classList.toggle('trap-pending',i===choice)});
 panel.hidden=false;
 panel.innerHTML=`<p class="trap-line">${escapeText(prompt.line)}</p><div class="trap-bar-wrap"><div class="trap-bar" id="trapBar" style="width:100%"></div></div><div class="trap-actions"><button type="button" id="trapConfirmBtn" class="primary-btn">${escapeText(prompt.confirmLabel)} (<span id="trapSec">5.0</span>s)</button><button type="button" id="trapRethinkBtn" class="secondary-btn">${escapeText(prompt.rethinkLabel)}</button></div>`;
 beep('tick');
 $('trapConfirmBtn').onclick=()=>{if(!trapState)return;const c=trapState.choice;clearTrap();commitAnswer(c,true,false)};
 $('trapRethinkBtn').onclick=()=>{if(!trapState)return;if(companionRun?.pauseUntil>trapState.openedAt)companionRun.pauseUntil+=performance.now()-trapState.openedAt;clearTrap();[...$('answers').children].forEach(b=>{b.disabled=b.classList.contains('is-eliminated')||b.classList.contains('is-rewound');b.classList.remove('trap-pending')});beep('click')};
 trapTimer=setInterval(()=>{if(!trapState){clearInterval(trapTimer);return}if($('modal').open)return;trapState.left=Math.max(0,trapState.left-.1);const sec=$('trapSec'),bar=$('trapBar');if(sec)sec.textContent=trapState.left.toFixed(1);if(bar)bar.style.width=`${(trapState.left/5)*100}%`;if(trapState.left<=0){const c=trapState.choice;clearTrap();commitAnswer(c,true,false)}},100);
}
function answer(choice){if(duoTestPhase){answerDuoTest(choice);return}if(answered||trapState)return;const q=questions[index];if(trapSlots.has(index)&&!trapUsedForQuestion&&!q.message&&!q.subtext){openDoubleCheckTrap(choice,q);return}commitAnswer(choice,trapUsedForQuestion,trapUsedForQuestion&&choice!==trapOriginalChoice)}
function commitAnswer(choice,fromTrap=false,changedAfterTrap=false){if(answered)return;const q=questions[index],buttons=[...$('answers').children];buttons.forEach(b=>b.classList.remove('trap-pending'));if(companionRun?.rewindRound===index){const ok=q.kind==='classic'?choice===q.correct:q.kind==='hybrid'?choice===q.correct:q.profiles[choice].reduce((s,v)=>s+v,0)>=12;if(!ok){companionRun.rewindRound=-1;trapSlots.delete(index);trapUsedForQuestion=false;buttons[choice].classList.add('is-rewound');buttons.forEach((b,i)=>{b.disabled=i===choice||b.classList.contains('is-eliminated')||b.classList.contains('is-rewound');b.classList.remove('message-selected');if(q.message)b.setAttribute('aria-pressed','false')});if(q.message){messageChoice=null;$('sendMessageBtn').disabled=true;$('messageConfirm').hidden=true;$('messageStatus').textContent=''}$('questionHint').textContent='⏪ 時光倒流發動！剛才不算，再選一次！';renderCompanion();beep('good');return}companionRun.rewindRound=-1}const timeLeft=timer;answered=true;clearTrap();clearRunOverlays();runAnswerTimes.push(Math.max(0,questionTimeLimit-timeLeft));clearInterval(tick);clearTimeout(interactionTimer);$('subtextPanel')?.querySelectorAll('button').forEach(b=>b.disabled=true);const previousHp=hp;if(q.kind!=='classic'){answerAir(choice,q,buttons,previousHp,fromTrap,changedAfterTrap,timeLeft);return;}if(choice===q.correct)classicCorrect++;if(!interactionDone&&!interactionPenaltyApplied&&q.legacyIndex===6&&(faction==='dog'||faction==='cat')){hp=Math.max(0,hp-8);interactionPenaltyApplied=true;$('questionHint').textContent='救援任務失敗！−8 HP';}buttons.forEach(b=>b.disabled=true);const isRight=choice===q.correct,trapNote=fromTrap?` ${getTrapOutcomeNote({changed:changedAfterTrap,wasRight:trapOriginalRight,isRight})}`:'';let fatal=false;if(isRight){if(companionRun?.shieldRound===index)companionRun.shieldRound=-1;correct++;streak++;buttons[choice].style.background='#a8ef9b';beep('good');$('questionHint').textContent=`答對！${streak>1?`🔥 ${streak} 連擊！`:''} ${q.why}${trapNote}`}else{streak=0;const optionDamage=q.damageByOption?.[choice];fatal=optionDamage===100;let damage=fatal?hp:typeof optionDamage==='number'?optionDamage:25+(index>=7?10:0);const shielded=companionRun?.shieldRound===index;if(shielded){companionRun.shieldRound=-1;damage=applyShieldDamage(damage,{fatal});fatal=false}hp=Math.max(0,hp-damage);buttons[choice].style.background='#ffb4b4';buttons[q.correct].style.background='#a8ef9b';beep('bad');document.querySelector('.question-card')?.classList.add('shake');setTimeout(()=>document.querySelector('.question-card')?.classList.remove('shake'),300);$('questionHint').textContent=`${shielded?'🛡️ 護盾減傷！':fatal?'一擊必殺！':'答錯！'}−${damage} HP。${q.why}${trapNote}`}recordAnswerOutcome(isRight,timeLeft);updateHP();showComicReview(choice,isRight,previousHp)}
function answerAir(choice,q,buttons,previousHp,fromTrap=false,changedAfterTrap=false,timeLeft=timer){
  const profile=q.profiles[choice];profile.forEach((value,i)=>airScores[i]+=value);
  const rawQuality=profile.reduce((sum,value)=>sum+value,0);const quality=q.kind==='hybrid'&&choice!==q.correct?Math.min(rawQuality,11):q.kind==='hybrid'?Math.max(rawQuality,16):rawQuality;
  let damage=quality>=16?0:quality>=12?8:quality>=8?16:24;
  const shielded=damage>0&&companionRun?.shieldRound===index;
  if(companionRun?.shieldRound===index)companionRun.shieldRound=-1;
  if(shielded)damage=applyShieldDamage(damage);
  hp=Math.max(0,hp-damage);
  const isRight=quality>=12,trapNote=fromTrap?` ${getTrapOutcomeNote({changed:changedAfterTrap,wasRight:trapOriginalRight,isRight})}`:'';
  if(isRight){correct++;streak++;buttons[choice].style.background='#a8ef9b';beep('good');$('questionHint').textContent=`${shielded?`🛡️ 護盾減傷 −${damage} HP！`:''}判斷不錯！${streak>1?`🔥 ${streak} 連擊！`:''} ${q.why}${trapNote}`}
  else{streak=0;buttons[choice].style.background='#ffb4b4';beep('bad');document.querySelector('.question-card')?.classList.add('shake');setTimeout(()=>document.querySelector('.question-card')?.classList.remove('shake'),300);$('questionHint').textContent=`${shielded?'🛡️ 護盾減傷！':''}−${damage} HP。${q.why}${trapNote}`}
  buttons.forEach(b=>b.disabled=true);recordAnswerOutcome(isRight,timeLeft);updateHP();showComicReview(choice,isRight,previousHp);
}
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function resetComicReview(){
  $('answerReview').hidden=true;$('storyPanel').hidden=true;$('messagePanel').hidden=true;$('messageConfirm').hidden=true;$('companionBanter').hidden=true;messageChoice=null;
  $('questionVisual').classList.remove('is-reviewing');
}
function showComicReview(choice,success,previousHp){
  stopCompanionPause();renderCompanion();
  const q=questions[index],reveal=comicReveal(q,{choice,success,faction,run:runId});
  runAnswers.push(answerRecord(q,{round:index+1,choice,success,hpLost:Math.max(0,previousHp-hp)}));
  if(q.message){$('messagePanel').hidden=true;$('messageState').textContent=choice===null?'時間到 · 未發送':'已發送';$('messageOriginalLabel').textContent=choice===null?'原稿 · 未發送':'發送前原稿';$('sendMessageBtn').hidden=true}
  const banter=!challengeId&&!challengeRunPending&&banterCount<2&&companionRun?.scope===companionScope()?companionBanter(companionRun.card,q):null;
  if(banter){banterCount++;$('companionBanter').hidden=false;$('companionBanter').textContent=`${companionRun.card.name}：「${banter}」`}
  $('answers').querySelectorAll('button').forEach(button=>button.disabled=true);
  $('interaction').classList.add('hidden');$('pigHintBtn').disabled=true;
  const photo=$('questionVisual').querySelector('.scene-polaroid'),front=[...photo.children];
  const back=document.createElement('div');back.className='polaroid-back';
  back.innerHTML=`<h4>${escapeText(reveal.speaker)}</h4><p class="comic-said">嘴上說的：${escapeText(reveal.said)}</p><blockquote>${escapeText(reveal.thought)}</blockquote>`;
  photo.removeAttribute('aria-hidden');photo.append(back);$('questionVisual').classList.add('is-reviewing');
  const flip=document.createElement('button');flip.type='button';flip.className='photo-flip-btn';flip.id='photoFlipBtn';
  let isBack=true;
  const turn=()=>{front.forEach(node=>node.hidden=isBack);back.hidden=!isBack;photo.classList.toggle('is-back',isBack);flip.textContent=isBack?'↩ 翻回現場照片':'↪ 查看心聲字幕';flip.setAttribute('aria-pressed',String(isBack))};
  flip.onclick=()=>{isBack=!isBack;turn()};turn();$('questionVisual').append(flip);
  $('answerReview').hidden=false;
  const next=$('nextQuestionBtn');next.disabled=false;next.textContent=hp<=0||index+1>=questionCount?'查看本日事故報告 →':'下一題 →';
  next.onclick=()=>{if(!answered||next.disabled)return;next.disabled=true;if(hp<=0)finish();else nextQuestion()};
  $('questionVisual').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
function incidentMarkup(report){
  const evidence=(record,best=false)=>record?`<article class="incident-evidence ${best?'is-best':''}" data-round="${record.round}"><h4>${best?'最佳操作':'主要事故'} · 第 ${record.round} 題</h4><p>${escapeText(best?record.best:record.incident)}</p><details><summary>翻查本題口供</summary><p>${escapeText(record.question)}</p><blockquote>我選了：${escapeText(record.choice)}</blockquote></details></article>`:`<article class="incident-evidence"><h4>${best?'最佳操作':'主要事故'}</h4><p>${best?'本局尚未錄得達標操作；下一局繼續累積求生經驗。':'本局暫未錄得判斷事故，字幕組準時收工。'}</p></article>`;
  return `<div class="incident-heading"><h3>本日求生事故報告</h3><strong class="incident-badge">現場稱號：${escapeText(report.title)}</strong><p>${report.summary}</p></div>${evidence(report.incident)}${evidence(report.best,true)}`;
}
function renderStoryEvent(q){
 if(q.evidence){
  const panel=$('storyPanel');panel.hidden=false;
  panel.innerHTML=`<strong>翻查第 ${q.evidence.round} 題口供</strong><p>${escapeText(q.evidence.question)}</p><blockquote>${escapeText(q.evidence.choice)}</blockquote>`;
 }
 if(!q.message)return;
 $('messagePanel').hidden=false;$('messageRecipient').textContent=`準備傳給${q.message.speaker}`;$('messageOriginalLabel').textContent='未發送原稿';
 $('messageDraft').replaceChildren(...q.message.draft.map(line=>{const p=document.createElement('p');p.textContent=line;return p}));
 $('sendMessageBtn').hidden=false;$('sendMessageBtn').disabled=true;$('messageState').textContent='預覽 · 尚未發送';$('messageStatus').textContent='';
}
function previewMessage(choice){
 const q=questions[index];if(answered||!q.message)return;
 messageChoice=choice;const changed=q.message.edits[choice][0];
 $('messagePreview').replaceChildren(...editedMessage(q,choice).map((line,i)=>{const p=document.createElement('p');p.textContent=line;p.classList.toggle('is-edited',i===changed);return p}));
 $('answers').querySelectorAll('button').forEach((button,i)=>{button.classList.toggle('message-selected',i===choice);button.setAttribute('aria-pressed',String(i===choice))});
 $('messageConfirm').hidden=false;$('sendMessageBtn').disabled=false;$('messageStatus').textContent=`已修改${['開場','中段','結尾'][changed]}，尚未發送。`;
 $('messageConfirm').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
function sendMessage(){if(answered||!questions[index]?.message||messageChoice===null)return;answer(messageChoice)}

function nextQuestion(){index++;if(index>=questionCount)finish();else if(!duoTestPhase&&!challengeId&&!challengeRunPending&&hp>0&&(index===4||index===8)){startReflexAmbush()}else{renderQuestion();$('questionVisual').scrollIntoView({block:'start',behavior:'auto'})}}
function startInteraction(i){const host=$('interaction');host.classList.remove('hidden');if(i===5){host.innerHTML=`${illustration(factionIllustrations[faction]||'woman')}<h4>${icon('sneaker')} 逃跑選項</h4><p>抓緊時機點選</p>`;const b=[...$('answers').children][Math.min(2,$('answers').children.length-1)];b.classList.add('runaway-answer');let tries=0;b.addEventListener('pointerenter',()=>{if(tries++<5){b.style.transform=`translate(${Math.random()*110-55}px,${Math.random()*70-35}px)`;beep('click')}});b.addEventListener('focus',()=>b.style.transform='none')}else if(i===6&&faction==='dog'){host.innerHTML=`${illustration('dog')}<h4>${icon('dog')} 肉泥救援</h4><p>3 秒內出手</p><button class="tap-button" id="treatBtn">${icon('treat')} 遞上肉泥</button>`;let done=false;$('treatBtn').onclick=()=>{if(!done){done=true;interactionDone=true;$('questionHint').textContent='成功分散注意力！本題互動已完成。';beep('good')}};interactionTimer=setTimeout(()=>{if(!done){done=true;host.innerHTML+='<p>肉泥來不及了！</p>';hp=Math.max(0,hp-8);interactionPenaltyApplied=true;updateHP()}},3000)}else if(i===6&&faction==='cat'){host.innerHTML=`${illustration('cat')}<h4>${icon('paw-cup')} 貓掌突襲</h4><p>3 秒內保住杯子</p><button class="tap-button" id="cupBtn">${icon('paw-cup')} 保護杯子！</button>`;let done=false;$('cupBtn').onclick=()=>{if(!done){done=true;interactionDone=true;beep('good');$('questionHint').textContent='杯子保住了！求生欲認證成功。'}};interactionTimer=setTimeout(()=>{if(!done){done=true;hp=Math.max(0,hp-8);interactionPenaltyApplied=true;updateHP();host.innerHTML+='<p>杯子已經落地了……−8 HP</p>'}},3000)}else{host.innerHTML=`<h4>${icon('pig')} 豬隊友觀察中</h4><p>保持冷靜，讀完題目再作答。你可以隨時選擇答案。</p>`;host.classList.add('hidden')}}
function updateRewardPreview(){if(!duoTestPhase)$('runCoins').textContent=`預計 ${settleRun(hp,faction,eligibleCompanion()).coins} SC`}
function updateHP(){$('hpValue').textContent=hp;$('hpBar').style.width=hp+'%';$('hpBar').style.background=hp<=30?'#ef5350':hp<=60?'#ffe853':'#80d77c';updateAtmosphere();updateRewardPreview()}

function useHint(){if(questions[index]?.kind!=='classic'||hints<=0||hp<=5||answered)return;hints--;hp=Math.max(0,hp-5);updateHP();$('hintLeft').textContent=`× ${hints}`;$('pigHintBtn').disabled=hints<=0||hp<=5;const q=questions[index],wrong=q.opts.map((_,i)=>i).filter(i=>i!==q.correct);const misleading=wrong[Math.floor(Math.random()*wrong.length)];$('questionHint').innerHTML=`${icon('pig','ui-icon tiny-icon')} 豬隊友：「我覺得選 ${String.fromCharCode(65+misleading)} 啦！我通常都很準……大概。」（−5 HP）`;beep('bad')}
async function finish(){
 if(runSettled)return;runSettled=true;clearTrap();clearRunOverlays();clearInterval(tick);clearTimeout(interactionTimer);clearTimeout(nextTimer);
 const owner=runContext?.uid||getSaveScope(),settlement=settleRun(hp,faction,eligibleCompanion()),assisted=Boolean(companionRun?.used),{survived,title,quote}=settlement,total=settlement.coins;
 const dimensionNames=['觀察力','同理心','角色理解','洞察力','時機感'];const dimensions=airScores.map((score,i)=>({name:dimensionNames[i],score:Math.round(score/(7*4)*100)}));const airAverage=Math.round(dimensions.reduce((sum,item)=>sum+item.score,0)/dimensions.length);const understandingScore=Math.round(classicCorrect/5*100);
 const receiptId=runContext?.id||operationId('run'),companionId=runContext?.companionId||'';
 const evidence={completed:runAnswers.length,timeouts:runAnswers.filter(record=>record.timedOut).length,hintsUsed:(getModifier(activeModifier).disableHints?0:2)-hints,skillUsed:!!companionRun?.used,hp};
 const incidentReport=buildIncidentReport(runAnswers,{faction,questionCount});
 const data=loadSave(owner);data.runs++;data.bestHp=Math.max(data.bestHp,hp);
 const runMetrics={faction,survived,hp,maxStreak,questionCount,runAnswerTimes,clutchCorrectCount,bossClutch,act3CorrectCount,panicNagCount,reflexHits,modifier:activeModifier,zeroHpRound};
 const badgeEval=evaluateBadges(runMetrics,data.badges,data.clearedFactions);
 const ending=resolveEnding(faction,runMetrics);
 const endingRec=recordEnding(ending,data.endings);
 data.badges=badgeEval.badges;data.clearedFactions=badgeEval.clearedFactions;data.endings=endingRec.endings;
 const modifierLabel=activeModifier!=='none'?getModifier(activeModifier).label:'';
 const result={settlement,incidentReport,ending,endingIsNew:endingRec.isNew,newBadges:badgeEval.newlyUnlocked,modifierLabel,faction,mode:'mixed',questionCount,dimensions,airAverage,understandingScore,survived,hp,coins:total,correct,title,quote,assisted,companionId,completed:runAnswers.length,bondBefore:runContext?.bondBefore||0,owner,receiptId,rewardPending:owner!=='guest'};
 result.run=data.runs;
 if(owner==='guest'){data.coins+=total;Object.assign(data,advanceProgress(data,{completed:runAnswers.length,companionId}));save(data,owner)}
 else{
  const receipt={id:receiptId,result:{faction,mode:'mixed',questionCount:12,dimensions,survived,hp,coins:total,correct},...evidence,companionId};
  if(!data.pendingRewards.some(item=>item.id===receiptId))data.pendingRewards.push(receipt);
  if(!save(data,owner))pendingMemory.set(`${owner}:${receiptId}`,receipt);
 }
 lastResult=result;
 const endingEl=$('endingCard');
 if(endingEl){endingEl.hidden=false;endingEl.innerHTML=`<div class="ending-card-head"><span class="ending-tier tier-${ending.tier.toLowerCase()}">${ending.tier} 級結局</span>${endingRec.isNew?'<span class="ending-new-stamp">NEW 結局解鎖！</span>':''}${modifierLabel?`<span class="ending-tier">${escapeText(getModifier(activeModifier).icon+' '+modifierLabel)}</span>`:''}</div><h3>${ending.icon} ${escapeText(ending.title)}</h3><p>${escapeText(ending.epilogue)}</p><small>關係結局圖鑑進度：${Object.keys(data.endings).length} / ${ENDINGS.length}${reflexTotal?` · 5 秒靈魂拷問答對 ${reflexHits}/${reflexTotal}`:''}</small>`}
 const badgeEl=$('badgeUnlockPanel');
 if(badgeEl){
  const totalBadges=Object.keys(data.badges).length;
  if(badgeEval.newlyUnlocked.length){badgeEl.hidden=false;badgeEl.innerHTML=`<div class="badge-unlock-head"><span>🏆 本局新解鎖勳章（+${badgeEval.newlyUnlocked.length}）</span><span>${totalBadges} / ${BADGES.length}</span></div><div class="badge-unlock-list">${badgeEval.newlyUnlocked.map(b=>`<span class="badge-chip" title="${escapeText(b.desc)}">${b.icon} ${escapeText(b.name)}</span>`).join('')}</div>`}
  else badgeEl.hidden=true;
 }
 $('resultTitle').textContent=title;$('resultSubtitle').textContent=quote;$('resultCertification').hidden=!settlement.certification;$('resultCertification').textContent=settlement.certification?`認證：${settlement.certification}`:'';$('rewardBreakdown').innerHTML=survived?`<div class="reward-total"><span>通關 100 SC + 血量 ${settlement.hpBonus}${settlement.companionReward?' + 收工津貼 20':''}</span><b>${total} SC</b></div>`:'<div class="reward-total"><span>陣亡醫藥費</span><b>10 SC</b></div>';if(assisted||settlement.companionReward){const note=document.createElement('div');note.className='companion-result';note.textContent=settlement.companionReward?companionRun.card.quip:'隊友助陣 · 本局不計入公開排行榜';if(settlement.companionReward){const scene=document.createElement('div');scene.className='companion-payday';scene.setAttribute('aria-hidden','true');scene.innerHTML=`${cardArt(companionRun.card,'')}<span class="payday-coins"><i>SC</i><i>SC</i><i>SC</i></span><span class="payday-coupon">優惠券<b>已過期</b></span>`;note.prepend(scene)};$('rewardBreakdown').append(note)}$('resultCorrect').previousElementSibling.textContent='TOTAL READS';$('resultHp').textContent=hp;$('resultCoins').textContent=`${total} SC`;$('resultCorrect').textContent=`${correct} / ${questionCount}`;$('incidentReport').innerHTML=incidentMarkup(incidentReport);$('airReport').classList.remove('hidden');$('airReport').innerHTML=`<div class="air-report-head"><strong>雙重求生能力分析</strong><b>${Math.round((understandingScore+airAverage)/2)}<small> / 100</small></b></div><div class="air-score-row"><span>了解對方</span><div class="air-score-track"><i style="width:${understandingScore}%"></i></div><b>${understandingScore}</b></div><div class="air-score-row"><span>讀懂氣氛</span><div class="air-score-track"><i style="width:${airAverage}%"></i></div><b>${airAverage}</b></div><details class="air-details"><summary>查看五維細項</summary>${dimensions.map(item=>`<div class="air-score-row"><span>${item.name}</span><div class="air-score-track"><i style="width:${item.score}%"></i></div><b>${item.score}</b></div>`).join('')}</details>`;
 renderProgressResult(result);
 await drawPoster(result,$('posterPreview'));if(lastResult!==result||getSaveScope()!==owner)return;
 beep(survived?'win':'lose');updateSaveUI();show('result');
 if(owner!=='guest')flushWalletRewards();else if(getCloudUser())recordCloudRun(result,{leaderboard:!assisted}).catch(console.error);
 if(getCloudUser()&&challengeId&&challengeRunPending){submitChallengeResult(challengeId,result).catch(error=>openModal(`<h2>挑戰結果同步失敗</h2><p>${escapeText(error.message)}</p>`));challengeRunPending=false}
}
async function download(){if(!lastResult)return;await document.fonts?.ready;const blob=await exportPoster($('posterPreview'));if(!blob){openModal('<h2>匯出失敗</h2><p>你的瀏覽器暫時無法匯出圖片，請嘗試重新載入。</p>');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`survival-report-${lastResult.run}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}async function share(){if(!lastResult)return;await document.fonts?.ready;const blob=await exportPoster($('posterPreview'));if(!blob){openModal('<h2>匯出失敗</h2><p>你的瀏覽器暫時無法匯出圖片，請嘗試重新載入。</p>');return}const file=new File([blob],`survival-report-${lastResult.run}.png`,{type:'image/png'});if(navigator.canShare?.({files:[file]})&&navigator.share){try{await navigator.share({title:'我的求生事故報告',text:`我獲得「${lastResult.title}」，本局 ${lastResult.coins} SC。${lastResult.incidentReport.summary}。你敢挑戰嗎？`,files:[file]})}catch(e){if(e.name!=='AbortError')download()}}else download()}

async function makeChallenge(){
  try{
    if(!getCloudUser()){openModal('<h2>先登入 Google</h2><p>登入後即可建立專屬邀請連結。</p>');return}
    const invite=await createChallenge(faction);challengeId=invite.id;challengeSeed=invite.seed;challengeRunPending=true;
    history.replaceState(null,'',invite.url);
    openModal(`<h2>好友挑戰已建立</h2><p>分享這條連結，朋友可用相同題目順序完成挑戰：</p><p class="invite-url">${invite.url}</p><button class="primary-btn" id="copyInvite">複製邀請連結</button>`);
    $('copyInvite').onclick=()=>navigator.clipboard.writeText(invite.url).then(()=>$('copyInvite').textContent='已複製！');
  }catch(e){openModal(`<h2>建立失敗</h2><p>${e.message}</p>`)}
}
async function acceptChallenge(){
  try{
    challengeData=await joinChallenge(challengeId);faction=challengeData.faction;challengeSeed=challengeData.seed;challengeRunPending=true;
    document.querySelectorAll('.faction-card').forEach(b=>b.classList.toggle('selected',b.dataset.faction===faction));
    openModal(`<h2>收到好友挑戰！</h2><p>${challengeData.ownerName} 邀請你挑戰「${FACTIONS[faction].name}」。</p><button class="primary-btn" id="beginChallenge">接受並開始</button>`);
    $('beginChallenge').onclick=()=>{$('modal').close();start()};
  }catch(e){openModal(`<h2>無法接受挑戰</h2><p>${e.message}</p>`)}
}
async function showHistory(){
  if(!getCloudUser()){openModal('<h2>請先 Google 登入</h2><p>登入後即可查看跨裝置同步的歷史戰績。</p>');return}
  try{
    const rows=await getCloudRuns();
    const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const content=rows.length?'<div class="score-list history-list">'+rows.map(r=>`<article class="score-row history-row"><div class="score-main"><strong>${safe(FACTIONS[r.faction]?.name||r.faction)} · ${r.mode==='mixed'?'雙重求生':r.mode==='air'?'閱讀空氣':'經典求生'}</strong><small>${safe(r.createdAt||'時間未提供')}</small></div><div class="score-metrics"><span><small>達標</small><b>${Number(r.correct)||0}/${Number(r.questionCount)||12}</b></span><span><small>剩餘 HP</small><b>${Number(r.hp)||0}</b></span><span><small>求生幣</small><b>${Number(r.coins)||0} SC</b></span></div><span class="score-status ${r.survived?'is-survived':'is-failed'}">${r.survived?'成功生還':'挑戰失敗'}</span></article>`).join('')+'</div>':'<p class="score-empty">尚無雲端戰績，完成一場挑戰後就會出現在這裡。</p>';
    openModal(`<h2>我的戰績</h2><p class="score-intro">最近 30 場雲端同步紀錄</p>${content}`);
  }catch(e){openModal(`<h2>讀取失敗</h2><p>${e.message}</p>`)}
}
async function showLeaderboard(selected=faction){
  const render=async active=>{
    const rows=await getLeaderboard(active);
    const content=rows.length?'<div class="score-list leaderboard-list" role="table" aria-label="陣營排行榜"><div class="leaderboard-head" role="row"><span role="columnheader">名次</span><span role="columnheader">玩家名稱</span><span role="columnheader">最高 HP</span><span role="columnheader">答對題數</span></div>'+rows.map((r,i)=>`<article class="leaderboard-row ${i<3?'top-rank':''}" role="row"><b class="rank-number" role="cell">${i+1}</b><strong class="leader-name" role="cell">${safe(r.displayName||'玩家')}</strong><b class="leader-hp" role="cell">${Number(r.bestHp)||0}<small> HP</small></b><b class="leader-correct" role="cell">${Number(r.bestCorrect)||0}<small>/12</small></b></article>`).join('')+'</div>':'<p class="score-empty">這個陣營暫時沒有上榜玩家，完成一場挑戰即可登榜。</p>';
    $('leaderboardContent').innerHTML=content;
    document.querySelectorAll('[data-leaderboard-faction]').forEach(button=>{
      button.classList.toggle('active',button.dataset.leaderboardFaction===active);
      button.setAttribute('aria-pressed',String(button.dataset.leaderboardFaction===active));
    });
  };
  const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  openModal(`<h2>陣營排行榜 TOP 50</h2><p class="score-intro">各陣營獨立排名，先比較最高剩餘 HP，再比較答對題數。每個陣營獨立計算；此榜單為玩家自評紀錄。</p><div class="leaderboard-faction-tabs" role="group" aria-label="選擇排行榜陣營">${Object.entries(FACTIONS).map(([id,item])=>`<button type="button" class="leaderboard-faction-tab" data-leaderboard-faction="${id}" aria-pressed="false">${safe(item.name)}</button>`).join('')}</div><div id="leaderboardContent" aria-live="polite"><p class="score-empty">排行榜載入中…</p></div>`);
  document.querySelectorAll('[data-leaderboard-faction]').forEach(button=>{
    button.onclick=()=>render(button.dataset.leaderboardFaction).catch(e=>{
      $('leaderboardContent').innerHTML=`<p class="score-empty">排行榜暫時無法讀取：${safe(e.message)}</p>`;
    });
  });
  try{await render(selected)}catch(e){$('leaderboardContent').innerHTML=`<p class="score-empty">排行榜暫時無法讀取：${safe(e.message)}</p>`}
}
async function showChallengeStatus(){
  if(!getCloudUser()){openModal('<h2>請先 Google 登入</h2><p>登入後才能查看好友挑戰成績。</p>');return}
  if(!challengeId){openModal('<h2>尚未建立好友挑戰</h2><p>先建立邀請連結並完成自己的挑戰。</p>');return}
  try{const d=await getChallenge(challengeId);if(!d){openModal('<h2>找不到挑戰</h2><p>邀請可能已失效。</p>');return}
    const score=r=>r?`${r.hp} HP · ${r.correct}/12 題答對 · ${r.survived?'生還':'未生還'}`:'尚未完成';
    openModal(`<h2>好友挑戰結果</h2><p>${d.ownerName}：${score(d.ownerResult)}</p><p>${d.guestName||'受邀玩家'}：${score(d.guestResult)}</p><p>${d.status==='completed'?'雙方已完成，可以比較成績。':'等待另一位玩家完成挑戰。'}</p>`);
  }catch(e){openModal(`<h2>讀取失敗</h2><p>${e.message}</p>`)}
}
function clearChallengeUrl(){
  const url=new URL(location.href);
  url.searchParams.delete('challenge');
  history.replaceState(null,'',url);
}
async function loadChallengeContext(){
  if(challengeLoading||!challengeId)return;
  challengeLoading=true;
  try{
    const d=await getChallenge(challengeId);
    if(d&&[d.ownerUid,d.guestUid].includes(getCloudUser().uid)){
      challengeData=d;faction=d.faction;challengeSeed=d.seed;
      challengeRunPending=d.ownerUid===getCloudUser().uid?!d.ownerResult:!d.guestResult;
      document.querySelectorAll('.faction-card').forEach(b=>b.classList.toggle('selected',b.dataset.faction===faction));
      clearChallengeUrl();
      if(challengeRunPending){openModal(`<h2>好友挑戰已載入</h2><p>與 ${d.ownerName} 進行相同題目挑戰。</p><button class="primary-btn" id="resumeChallenge">開始挑戰</button>`);$('resumeChallenge').onclick=()=>{$('modal').close();start()}}
      return;
    }
    await acceptChallenge();
    if(challengeData)clearChallengeUrl();
  }catch(e){openModal(`<h2>無法載入挑戰</h2><p>${e.message}</p>`)}
  finally{challengeLoading=false}
}

function updatePlayerNameUI(){
  const button=$('playerNameBtn'),user=getCloudUser();
  button.hidden=!(user&&!user.isAnonymous);
  button.textContent=playerName?`玩家：${playerName}`:'設定玩家名稱';
  const nextChangeAt=playerNameUpdatedAt+90*24*60*60*1000;
  button.title=playerName?(playerNameUpdatedAt&&Date.now()<nextChangeAt? `玩家名稱：${playerName}（${new Date(nextChangeAt).toLocaleDateString('zh-HK')} 後可更改）`:`玩家名稱：${playerName}（點擊修改）`):'設定你的玩家名稱';
}
function showPlayerNameModal(){
  if(!getCloudUser()||playerNameModalOpen)return;
  if($('modal').open&&$('emailAuthForm'))return;
  const nextChangeAt=playerNameUpdatedAt+90*24*60*60*1000;
  if(playerName&&playerNameUpdatedAt&&Date.now()<nextChangeAt){
    openModal(`<h2>玩家名稱暫不可更改</h2><p>玩家名稱每 90 日只可更改一次。</p><p>下次可更改日期：<b>${new Date(nextChangeAt).toLocaleDateString('zh-HK')}</b></p>`);
    return;
  }
  playerNameModalOpen=true;
  openModal(`<h2>設定玩家名稱</h2>
    <p>選一個遊戲內顯示的名稱，會用於你的玩家標記、排行榜及好友挑戰。</p>
    <form id="playerNameForm" class="auth-form">
      <label for="playerNameInput">玩家名稱</label>
      <input id="playerNameInput" name="playerName" type="text" maxlength="20" autocomplete="nickname" required placeholder="例如：港島求生王">
      <button class="primary-btn" type="submit">儲存玩家名稱</button>
      <p class="auth-feedback" id="playerNameFeedback" role="status" aria-live="polite"></p>
    </form>`);
  $('playerNameInput').value=playerName;
  $('playerNameForm').addEventListener('submit',async event=>{
    event.preventDefault();
    const name=$('playerNameInput').value.trim(),feedback=$('playerNameFeedback');
    if(!name||name.length>20){feedback.textContent='請輸入 1 至 20 個字元的名稱。';return}
    const submit=$('playerNameForm').querySelector('button[type="submit"]');
    submit.disabled=true;feedback.textContent='儲存中…';
    try{
      await saveCloudProfile({playerName:name});
      playerName=name;playerNameUpdatedAt=Date.now();updatePlayerNameUI();
      const user=getCloudUser();
      $('authBtn').textContent=user?(user.isAnonymous?'訪客 · 升級':`登出 · ${playerName.slice(0,8)}`):'登入';
      $('modal').close();playerNameModalOpen=false;
      if(pendingStartAfterAuth&&isSignedInUser()){pendingStartAfterAuth=false;start()}
    }catch(error){feedback.textContent=`儲存失敗：${error.message||'請稍後再試。'}`;submit.disabled=false}
  });
}
function showAuthModal(lead='選擇登入方式，同步你的求生幣、閃卡收藏與排行榜戰績。'){
  openModal(`<h2>登入／建立帳戶</h2>
    <p>${escapeText(lead)}</p>
    <button class="primary-btn auth-wide" type="button" id="googleSignIn">Google 登入</button>
    <div class="auth-divider">或使用 Email 登入</div>
    <form id="emailAuthForm" class="auth-form">
      <label for="authEmail">Email</label>
      <input id="authEmail" name="email" type="email" autocomplete="email" required placeholder="name@example.com">
      <label for="authPassword">密碼</label>
      <input id="authPassword" name="password" type="password" autocomplete="current-password" minlength="6" required placeholder="至少 6 個字元">
      <div class="auth-actions">
        <button class="primary-btn" type="submit" data-auth-mode="signin">Email 登入</button>
        <button class="secondary-btn" type="button" id="emailSignUp">建立 Email 帳戶</button>
      </div>
    </form>
    ${getCloudUser()?.isAnonymous?'<button class="text-btn auth-wide" type="button" id="anonymousSignOut">登出訪客帳戶</button>':''}
    <p class="auth-feedback" id="authFeedback" role="status" aria-live="polite"></p>`);
  const email=()=>$('authEmail').value.trim(),password=()=>$('authPassword').value;
  const run=async action=>{
    const feedback=$('authFeedback');feedback.textContent='處理中…';
    const controls=[...$('emailAuthForm').querySelectorAll('button'),$('googleSignIn'),$('anonymousSignOut')].filter(Boolean);
    controls.forEach(button=>button.disabled=true);
    try{await action();$('modal').close();updateStartGateUI();if(pendingPlayerNamePrompt){pendingPlayerNamePrompt=false;if(getCloudUser()&&!playerName){showPlayerNameModal();return}}if(pendingStartAfterAuth&&isSignedInUser()){pendingStartAfterAuth=false;start()}}
    catch(error){
      const messages={
        'auth/invalid-email':'Email 格式不正確。','auth/invalid-credential':'Email 或密碼不正確。',
        'auth/wrong-password':'Email 或密碼不正確。','auth/user-not-found':'找不到這個 Email 帳戶。',
        'auth/email-already-in-use':'這個 Email 已註冊，請直接登入。','auth/weak-password':'密碼至少需要 6 個字元。',
        'auth/operation-not-allowed':'Firebase Console 尚未啟用此登入方式。',
        'auth/unauthorized-domain':'目前網站網域未加入 Firebase Authentication 的授權網域。',
        'auth/popup-blocked':'瀏覽器封鎖了登入視窗，請允許彈出視窗後重試。',
        'auth/popup-closed-by-user':'登入視窗已關閉，尚未完成登入。',
        'auth/cancelled-popup-request':'登入程序已被取消，請重新嘗試。',
        'auth/web-storage-unsupported':'瀏覽器封鎖了登入所需的儲存功能，請允許網站使用 Cookie／網站資料。',
        'auth/credential-already-in-use':'這個 Google 帳戶已綁定其他玩家帳戶；請先登出目前帳戶再登入。',
        'auth/account-exists-with-different-credential':'此 Email 已使用其他登入方式註冊，請先使用原登入方式。',
        'auth/provider-already-linked':'此帳戶已綁定 Google。',
        'auth/network-request-failed':'網路連線失敗，請稍後再試。'
      };
      feedback.textContent=messages[error.code]||`登入失敗：${error.message||'請稍後再試。'}`;
      controls.forEach(button=>button.disabled=false);
    }
  };
  $('emailAuthForm').addEventListener('submit',e=>{e.preventDefault();if($('emailAuthForm').reportValidity())run(()=>signInEmail(email(),password()))});
  $('emailSignUp').onclick=()=>{if($('emailAuthForm').reportValidity())run(()=>signUpEmail(email(),password()))};
  $('googleSignIn').onclick=()=>run(signInGoogle);
  if($('anonymousSignOut'))$('anonymousSignOut').onclick=()=>run(signOutGoogle);
}
let drawing=false;
const collectionFilters={faction:'all',ownership:'all',rarity:'all'};
const collectionFactions=[['women','w_'],['men','m_'],['dog','d_'],['cat','c_']];
const normalColorIds=["w_4","m_4","d_4","c_4","w_5","m_5","d_5","c_5","d_8","d_9","c_8","c_9","w_8","m_8","d_16","c_16","w_12","m_12","d_20","c_20","w_16","m_16","d_24","c_24","w_22","m_22","d_30","c_30","w_26","m_26","d_34","c_34","w_30","m_30","d_38","c_38"];
function cardArt(card,label,large=false){
  const bond=bondStage(saveData.bonds?.[card.id]||0);
  const normalIndex=normalColorIds.indexOf(card.id),art=normalIndex>=0?normalIndex%12:card.art;
  const columns=4,rows=normalIndex>=0?3:card.atlas==='bonus'?2:card.atlas?4:3,x=art%columns*100/(columns-1),y=Math.floor(art/columns)*100/(rows-1);
  return `<figure class="flash-card-polaroid bond-level-${bond.level} rarity-${card.rarity.toLowerCase()}${card.rarity==='SSR'?' holo-card':''}${large?' flash-card-polaroid-large':''}" ${card.rarity==='SSR'?'tabindex="0"':''}><div class="flash-card-art${normalIndex>=0?` normal-color-art normal-color-${Math.floor(normalIndex/12)}`:card.atlas==='homecoming'?' homecoming-card-art':card.atlas==='outing'?' outing-card-art':card.atlas==='commute'?' commute-card-art':card.atlas==='night'?' night-card-art':card.atlas==='metro'?' metro-card-art':card.atlas==='bonus'?' bonus-card-art':card.atlas==='weekend'?' weekend-card-art':card.atlas==='festival'?' festival-card-art':card.atlas==='life'?' life-card-art':card.atlas==='pets'?' pet-card-art':card.atlas==='new'?' new-card-art':''}" role="img" aria-label="${escapeText(label)}" style="--art-x:${x}%;--art-y:${y}%"></div>${bond.level?`<span class="bond-sticker" aria-hidden="true">${bond.sticker}</span>`:''}<figcaption>${escapeText(label)}</figcaption></figure>`;
}
function followHologram(root){
  root.onpointermove=root.onpointerdown=event=>{
    const card=event.target.closest('.holo-card')||event.target.closest('.collect-card')?.querySelector('.holo-card');if(!card||card.closest('.locked')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const rect=card.getBoundingClientRect(),x=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width)),y=Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
    card.style.setProperty('--light-x',`${x*100}%`);card.style.setProperty('--light-y',`${y*100}%`);card.style.setProperty('--rx',`${(y-.5)*-12}deg`);card.style.setProperty('--ry',`${(x-.5)*12}deg`);
  };
  root.onpointerout=root.onpointercancel=event=>{const card=event.target.closest('.holo-card')||event.target.closest('.collect-card')?.querySelector('.holo-card');if(card&&!card.contains(event.relatedTarget)){card.style.removeProperty('--rx');card.style.removeProperty('--ry');card.style.removeProperty('--light-x');card.style.removeProperty('--light-y')}};
}

function companionScope(){const user=getCloudUser();return user&&!user.isAnonymous?user.uid:'guest'}
function eligibleCompanion(){return companionBonus(companionRun,hp,companionScope())?companionRun.card:null}
function stopCompanionPause(){if(companionRun)companionRun.pauseUntil=0;$('companionBar').classList.remove('is-paused');$('timer').removeAttribute('aria-label');if(companionRun?.used)renderCompanion()}
function renderCompanion(){
 const run=companionRun,bar=$('companionBar');bar.hidden=!run||duoTestPhase||run.card.kind==='bonus';
 if(bar.hidden)return;
 const card=run.card,valid=run.scope===companionScope(),q=questions[index],usable=canUseCompanionOnQuestion(run,q,{answersVisible:!$('answers').hidden});
 const button=$('companionUse');button.hidden=card.kind==='bonus';button.disabled=answered||runSettled||run.used||!valid||Boolean(trapState)||!usable;
 button.textContent=run.used?'已出手':!usable?`${card.skillName} · 本題不適用`:`${card.skillName} · 使用`;
 $('companionLine').textContent=!valid?'帳戶已切換，本局隊友休息。':run.used?(run.pauseUntil>performance.now()?'倒數暫停中 · ':run.shieldRound===index?'🛡️ 護盾生效中 · ':run.rewindRound===index?'⏪ 倒流待命中 · ':'')+card.quip:'';
}
function activateCompanion(){
 if(trapState)return;
 const q=questions[index],usable=canUseCompanionOnQuestion(companionRun,q,{answersVisible:!$('answers').hidden});
 if(duoTestPhase||challengeId||challengeRunPending||!q||!useCompanion(companionRun,{scope:companionScope(),answered,settled:runSettled,now:performance.now(),clue:q.clue,roundIndex:index,canUse:usable}))return;
 const {card}=companionRun,buttons=[...$('answers').children];
 if(card.kind==='clue'){
  const at=q.text.indexOf(q.clue),mark=document.createElement('mark');mark.className='companion-clue';mark.textContent=q.clue;
  $('questionText').replaceChildren(document.createTextNode(q.text.slice(0,at)),mark,document.createTextNode(q.text.slice(at+q.clue.length)));
 }else if(card.kind==='time'){
  $('companionBar').classList.add('is-paused');$('timer').setAttribute('aria-label','題目倒數暫停五秒');
 }else if(card.kind==='eliminate'){
  const idx=pickEliminateIndex(q);if(idx>=0&&buttons[idx]){buttons[idx].classList.add('is-eliminated');buttons[idx].disabled=true;if(q.message&&messageChoice===idx){buttons[idx].classList.remove('message-selected');buttons[idx].setAttribute('aria-pressed','false');messageChoice=null;$('sendMessageBtn').disabled=true;$('messageConfirm').hidden=true;$('messageStatus').textContent=''}}
 }else if(card.kind==='radar'){
  const idx=pickRadarIndex(q);if(idx>=0&&buttons[idx]){buttons[idx].classList.add('is-radar-danger');const tag=document.createElement('span');tag.className='radar-tag';tag.textContent='💣 高危';buttons[idx].append(tag)}
 }else if(card.kind==='reroll'){
  const bagName=q.kind==='classic'?'bank':q.kind==='air'?'air':'mixed';
  const bank=q.kind==='classic'?BANK[faction]:q.kind==='air'?AIR_BANK[faction]:MIXED_BANK[faction];
  const excludeKeys=new Set(questions.map(questionKey));
  const [nextQ]=drawFromStoredBag(bank,1,`${faction}:${bagName}`,{loadSave,save,shuffleFn:shuffle,excludeKeys});
  if(nextQ){
   questions[index]=q.kind==='classic'?{...nextQ,kind:'classic',legacyIndex:BANK[faction].indexOf(nextQ)}:q.kind==='hybrid'?{...nextQ,kind:'hybrid',correct:nextQ.profiles.reduce((best,profile,i,all)=>profile.reduce((s,v)=>s+v,0)>all[best].reduce((s,v)=>s+v,0)?i:best,0)}:{...nextQ,kind:'air'};
   trapSlots.delete(index);renderQuestion();
  }
 }
 if(bondStage(runContext?.bondBefore||0).level>=3){const pop=document.createElement('span');pop.className='bond-skill-pop';pop.setAttribute('aria-hidden','true');pop.textContent='默契出擊！';$('companionBar').append(pop);setTimeout(()=>pop.remove(),650)}
 renderCompanion();beep('good');
}
function equipCompanion(id){
 const data=loadSave();data.equippedCard=id;
 if(id&&!equippedCompanion(data))return false;
 save(data);
 if(loadSave().equippedCard!==id){$('companionSaveStatus').textContent='未能儲存隊友，請允許網站儲存資料後再試。';return false;}
 renderCollection();$('companionSaveStatus').textContent='';return true;
}

function renderCollection(){
  saveData=loadSave();const owns=card=>saveData.cards.includes(card.id)||saveData.cards.includes(card.name);
  const starters=CARDS.filter(card=>['w_1','m_1'].includes(card.id)&&!owns(card));
  if(starters.length){saveData.cards.push(...starters.map(card=>card.id));save(saveData);persistFavoriteCards(saveData.cards)}
  updateSaveUI();
  $('collectionCount').textContent=`已收藏 ${CARDS.filter(owns).length} / ${CARDS.length} 張`;
  $('gachaDraw').disabled=drawing||(getSaveScope()!=='guest'&&!walletReady)||(!saveData.pendingDraw&&saveData.coins<DRAW_COST);
  $('gachaDraw').setAttribute('aria-label',drawing?'開盲盒中，請稍候':`花費 ${DRAW_COST} SC 抽一張閃卡`);
  $('gachaPrice').textContent=drawing?'核對抽卡中…':saveData.pendingDraw?'核對上次抽卡':`${DRAW_COST} SC / 每抽`;
  $('gachaDraw').onclick=drawGacha;
  renderCollectionGrid();
  renderGalleries();
  const detail=$('modalContent').querySelector('.card-detail');
  if($('modal').open&&detail){const focused=document.activeElement?.matches('[data-equip]');renderCardDetail(detail.dataset.card);if(focused)($('modalContent').querySelector('[data-equip]:not(:disabled)')||$('modalClose')).focus({preventScroll:true})}
}
function renderGalleries(){
  const endings=saveData.endings||{},badges=saveData.badges||{};
  const endCount=$('endingCount'),endGrid=$('endingGrid');
  if(endCount)endCount.textContent=`${Object.keys(endings).length} / ${ENDINGS.length}`;
  if(endGrid)endGrid.innerHTML=ENDINGS.map(e=>{const rec=endings[e.id];return `<article class="ending-tile${rec?'':' is-locked'}"><div class="ending-tile-top"><span class="ending-tile-icon" aria-hidden="true">${rec?e.icon:'🔒'}</span><span class="ending-tier tier-${e.tier.toLowerCase()}">${e.tier}</span></div><strong>${escapeText(rec?e.title:'未解鎖結局')}</strong><small>${escapeText(rec?e.epilogue:`解鎖條件：${e.hint}`)}</small></article>`}).join('');
  const badgeCount=$('badgeCount'),badgeGrid=$('badgeGrid');
  if(badgeCount)badgeCount.textContent=`${Object.keys(badges).length} / ${BADGES.length}`;
  if(badgeGrid)badgeGrid.innerHTML=BADGES.map(b=>{const rec=badges[b.id];return `<article class="badge-tile${rec?'':' is-locked'}"><div class="badge-tile-top"><span class="badge-tile-icon" aria-hidden="true">${rec?b.icon:'🔒'}</span>${rec?`<span class="badge-tile-count">×${rec.count||1}</span>`:''}</div><strong>${escapeText(b.name)}</strong><small>${escapeText(b.desc)}</small></article>`}).join('');
}
function ownsCard(card){return saveData.cards.includes(card.id)||saveData.cards.includes(card.name)}
function renderCollectionGrid(){
  const focused=document.activeElement?.closest('.collect-card')?.dataset.card;
  $('collectionGrid').replaceChildren();
  const {faction,ownership,rarity}=collectionFilters,rarityOrder=RARITIES.map(tier=>tier.id);
  document.querySelectorAll('[data-collection-faction]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.collectionFaction===faction)));
  let visible=0;
  for(const [factionId,prefix]of collectionFactions){
    if(faction!=='all'&&factionId!==faction)continue;
    const all=CARDS.filter(card=>card.id.startsWith(prefix));
    const cards=all.filter(card=>(ownership==='all'||ownsCard(card)===(ownership==='owned'))&&(rarity==='all'||card.rarity===rarity)).sort((a,b)=>rarityOrder.indexOf(a.rarity)-rarityOrder.indexOf(b.rarity));
    if(!cards.length)continue;
    const group=document.createElement('section');group.className=`collection-faction faction-${factionId}`;group.dataset.cardFaction=factionId;group.setAttribute('aria-labelledby',`collection-${factionId}`);
    group.innerHTML=`<div class="collection-faction-heading"><h3 id="collection-${factionId}">${FACTIONS[factionId].name}</h3><span aria-label="此陣營已收藏 ${all.filter(ownsCard).length} 張，共 ${all.length} 張">${all.filter(ownsCard).length} / ${all.length}</span></div><div class="collection-grid"></div>`;
    for(const card of cards){
      const has=ownsCard(card),equipped=has&&saveData.equippedCard===card.id,item=document.createElement('article');item.className=`collect-card rarity-${card.rarity.toLowerCase()}${has?'':' locked'}${equipped?' is-equipped':''}`;item.dataset.card=card.id;
      item.innerHTML=`<button type="button" class="card-open" aria-haspopup="dialog" aria-label="${escapeText(card.name)} · ${card.rarity}${!has?' · 未收藏':equipped?' · 出戰中':''}"></button><span class="rarity" aria-hidden="true">${card.rarity}${has?'':' · 🔒'}</span>${cardArt(card,card.name)}${equipped?'<span class="equipped-badge" aria-hidden="true">✓ 出戰中</span>':''}`;
      item.querySelector('[tabindex]')?.removeAttribute('tabindex');item.querySelector('figure').setAttribute('aria-hidden','true');group.querySelector('.collection-grid').append(item);
    }
    $('collectionGrid').append(group);visible+=cards.length;
  }
  $('collectionEmpty').hidden=visible>0;$('collectionResults').textContent=`${visible} 張閃卡`;
  followHologram($('collectionGrid'));
  if(focused)$('collectionGrid').querySelector(`[data-card="${focused}"] .card-open`)?.focus({preventScroll:true});
}
function renderCardDetail(id){
 const card=CARDS.find(card=>card.id===id);if(!card)return;
 const owned=ownsCard(card),skill=SKILLS[id],equipped=owned&&saveData.equippedCard===id;
 $('modalContent').innerHTML=`<section class="card-detail" data-card="${card.id}" aria-labelledby="cardDetailTitle"><div class="card-detail-art"><div class="card-detail-art-wrap">${cardArt(card,card.name,true)}<span class="rarity">${card.rarity}${owned?'':' · 🔒'}</span></div></div><div class="card-detail-copy"><h2 id="cardDetailTitle">${escapeText(card.name)}</h2><p>${escapeText(card.desc)}</p><div class="detail-skill"><h3>${escapeText(skill.name)}</h3><p>${escapeText(EFFECTS[skill.kind].description)}</p></div>${owned?`<p class="detail-bond">${escapeText(bondLabel(saveData.bonds?.[card.id]||0))}</p><button type="button" class="primary-btn" data-equip="${card.id}" aria-pressed="${equipped}">${equipped?'卸下':'出戰'}</button>`:''}<p id="cardDetailStatus" role="status" aria-live="polite"></p></div></section>`;
 $('modalContent').querySelector('[tabindex]')?.removeAttribute('tabindex');followHologram($('modalContent'));
}
function openCardDetail(id){
 renderCardDetail(id);$('modalContent').className='';$('modal').setAttribute('aria-labelledby','cardDetailTitle');$('modal').showModal();$('modalClose').focus({preventScroll:true});
}
function resetCollectionFilters(){
 Object.assign(collectionFilters,{faction:'all',ownership:'all',rarity:'all'});$('collectionOwnership').value='all';$('collectionRarity').value='all';renderCollectionGrid();$('collectionFactions').querySelector('button').focus({preventScroll:true});
}
function showCollection(){if(getSaveScope()!=='guest'&&(!walletReady||walletError))beginWalletSync(getCloudUser(),true);$('gachaShopDetails').open=true;renderCollection();if(!drawing)$('gachaStatus').textContent=getSaveScope()!=='guest'&&!walletReady?'帳戶SC尚未同步，暫時不能抽卡。':saveData.pendingDraw?'上次抽卡待核對，不會再次扣款。':saveData.coins<DRAW_COST?'求生幣不足 100 SC':'';show('collection')}
async function drawGacha(){
 if(drawing)return;const scope=getSaveScope(),account=scope!=='guest';
 if(account&&!walletReady){$('gachaStatus').textContent='帳戶SC尚未同步，暫時不能抽卡。';return}
 const original=loadSave(scope);let outcome;
 if(!account){
  outcome=purchaseDraw(original);if(!outcome){renderCollection();$('gachaStatus').textContent='求生幣不足100 SC。';return}
  if(!save(outcome.save,scope)){renderCollection();$('gachaStatus').textContent='未能儲存抽卡結果，請允許網站儲存資料後再試。';return}
 }else{
  let pending=original.pendingDraw;
  if(!pending){const candidate=purchaseDraw({...original,coins:saveData.coins});if(!candidate){$('gachaStatus').textContent='雲端SC不足100。';return}pending={id:operationId('draw'),cardId:candidate.card.id};original.pendingDraw=pending;if(!save(original,scope)){$('gachaStatus').textContent='未能保留抽卡流水，請允許網站儲存資料後再試。';return}}
  drawing=true;$('gachaDraw').disabled=true;$('gachaPrice').textContent='開盲盒中…';$('gachaStatus').textContent='正在核對帳戶SC…';
  try{
   outcome=await drawCloudWallet(pending,scope);const cached=loadSave(scope);cached.pendingDraw=null;save(cached,scope);applyCloudWallet(scope,outcome.wallet,outcome.cards);
  }catch(error){
   if(error.code==='wallet/insufficient-funds'){const cached=loadSave(scope);cached.pendingDraw=null;save(cached,scope);beginWalletSync(getCloudUser(),true)}
   drawing=false;if(getSaveScope()===scope){renderCollection();$('gachaStatus').textContent=error.code==='wallet/insufficient-funds'?error.message:'抽卡結果未確認，連線恢復後會核對，不會重複扣款。';walletError=walletErrorMessage(error);renderWalletUI()}
   return;
  }
  if(getSaveScope()!==scope){drawing=false;return}
 }
 drawing=true;if(!account)persistFavoriteCards(outcome.save.cards);updateSaveUI();$('collectionCoins').textContent=`${saveData.coins} SC`;
 $('gachaDraw').disabled=true;$('gachaDraw').setAttribute('aria-label','開盲盒中，請稍候');$('gachaPrice').textContent='開盲盒中…';$('gachaMachine').setAttribute('aria-busy','true');$('gachaMachine').classList.add('is-drawing');$('gachaStatus').textContent='';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduced&&!isMuted())navigator.vibrate?.([60,30,90]);beep('click');
 setTimeout(()=>{
  drawing=false;$('gachaMachine').classList.remove('is-drawing');$('gachaMachine').setAttribute('aria-busy','false');if(getSaveScope()!==scope)return;
  updateSaveUI();
  if(!$('collection').classList.contains('hidden')){
   renderCollection();const {card,duplicate}=outcome;$('gachaStatus').textContent='';
   openModal(`<section class="gacha-result rarity-${card.rarity.toLowerCase()}"><h2>${duplicate?'重複閃卡！':card.rarity+' 閃卡入手！'}</h2>${cardArt(card,card.name,true)}<p>${card.desc}</p><p class="card-skill"><strong>${SKILLS[card.id].name}</strong><small>${EFFECTS[SKILLS[card.id].kind].description}</small></p><p class="gacha-receipt">花費 ${DRAW_COST} SC${duplicate?` · 重複回收 ${DUPLICATE_REFUND} SC`:''}</p><button type="button" class="primary-btn" id="keepGachaCard">收進收藏冊 →</button></section>`);
   $('keepGachaCard').onclick=()=>$('modal').close();followHologram($('modalContent'));beep(card.rarity==='SSR'?'win':'good');
  }
 },reduced?0:1250);
}

$('companionUse').onclick=activateCompanion;$('sendMessageBtn').onclick=sendMessage;$('collectionGrid').addEventListener('click',event=>{const button=event.target.closest('[data-card]');if(button)openCardDetail(button.dataset.card)});
$('collectionFactions').addEventListener('click',event=>{const button=event.target.closest('[data-collection-faction]');if(button){collectionFilters.faction=button.dataset.collectionFaction;renderCollectionGrid()}});
$('collectionOwnership').onchange=()=>{collectionFilters.ownership=$('collectionOwnership').value;renderCollectionGrid()};
$('collectionRarity').onchange=()=>{collectionFilters.rarity=$('collectionRarity').value;renderCollectionGrid()};
$('clearCollectionFilters').onclick=resetCollectionFilters;
$('modalContent').addEventListener('click',event=>{const button=event.target.closest('.card-detail [data-equip]');if(!button)return;if(equipCompanion(loadSave().equippedCard===button.dataset.equip?null:button.dataset.equip))$('modal').close();else $('cardDetailStatus').textContent=$('companionSaveStatus').textContent||'此帳戶尚未收藏這張閃卡。'});
$('modal').addEventListener('close',()=>{$('modal').removeAttribute('aria-labelledby');const id=$('modalContent').querySelector('.card-detail')?.dataset.card;if(id)$('collectionGrid').querySelector(`[data-card="${id}"] .card-open`)?.focus({preventScroll:true})});
function openSupportModal(){
 const user=getCloudUser();
 const href=buildSupportUrl({uid:user&&!user.isAnonymous?user.uid:'',email:user&&!user.isAnonymous?user.email||'':''});
 openModal(`<h2>請我喝杯咖啡 ☕</h2><p>「你真的懂他／她／牠嗎？」完全免費遊玩。如果這些高血壓題目有逗笑你，歡迎自由贊助支持我們持續畫新漫畫與出新題庫（透過 Stripe 安全結帳）。</p><p><a class="primary-btn support-cta-btn" href="${escapeText(href)}" target="_blank" rel="noopener noreferrer"><span class="support-icon" aria-hidden="true">☕</span><span>請我喝杯咖啡 →</span></a></p><p><small>純屬自願打賞，不影響任何遊戲數值、抽卡機率或排行榜。</small></p>`);
}
$('playerNameBtn').onclick=showPlayerNameModal;$('authBtn').onclick=async()=>{try{if(getCloudUser()&&!getCloudUser().isAnonymous)await signOutGoogle();else showAuthModal()}catch(e){openModal(`<h2>登出失敗</h2><p>${e.message}</p>`)}};$('leaderboardBtn').onclick=()=>showLeaderboard();$('historyBtn').onclick=showHistory;$('inviteBtn').onclick=makeChallenge;$('supportBtn').onclick=openSupportModal;$('resultSupportBtn').onclick=openSupportModal;$('challengeAgainBtn').onclick=makeChallenge;$('challengeStatusBtn').onclick=showChallengeStatus;$('homeLink').onclick=e=>{e.preventDefault();if(!$('game').classList.contains('hidden')){$('quitBtn').click();return}if(!$('modal').open)show('home')};$('startBtn').onclick=start;$('factionGrid').addEventListener('click',e=>{const b=e.target.closest('[data-faction]');if(b)selectFaction(b.dataset.faction)});$('modifierBar')?.addEventListener('click',e=>{const b=e.target.closest('[data-modifier]');if(!b)return;selectedModifier=b.dataset.modifier;document.querySelectorAll('.modifier-pill').forEach(p=>{const active=p.dataset.modifier===selectedModifier;p.classList.toggle('is-active',active);p.setAttribute('aria-pressed',String(active))});beep('click')});$('howBtn').onclick=()=>openModal('<h2>雙重求生玩法</h2><ol><li>每局 12 題：3 題經典求生、2 題圖片情境、4 題閱讀空氣、3 題混合情境，題型會隨機交錯。單人局會以一段前後呼應劇情替換兩題經典、一題訊息搶救室替換一題混合情境，總題數不變。</li><li>每題 35 秒，初始 100 HP；答錯會扣血，超時扣 40 HP。</li><li>經典題保留逃跑選項、寵物救援及豬隊友提示；圖片題可開啟文字描述，沿用相同計分；情境題按觀察力、同理心、角色理解、洞察力及時機感評分。</li><li>訊息搶救室每次只改原稿一句，可重新選擇並預覽，按「發送訊息」才確認作答；倒數不會因預覽重設。回力鏢後題會展示本局真正的前題口供。隊友遇到相關情境會在作答後插嘴，每局最多兩次，不加分扣血，也不消耗技能。</li><li>作答後會翻到拍立得背面揭曉角色心聲；計時暫停，按「下一題」繼續。</li><li>答對可累積連擊；求生幣只在本局結算時發放：成功存活固定獲得 100 SC，再加剩餘 HP × 2（滿血共 300 SC）；陣亡固定獲得 10 SC 醫藥費。</li><li>收藏冊可選一張已擁有閃卡作下局隊友，共有 8 種技能（重讀線索、暫停 5 秒、排雷刪錯、求生護盾、地雷雷達、甩鍋換題、時光倒流、收工津貼）。7 種主動技每局限用一次，使用後保留個人戰績與 SC，但不計入公開排行榜；只領收工津貼（生還額外 +20 SC）仍可上榜；雙人互測及好友挑戰不設隊友。</li><li>每次抽卡消耗 100 SC；N 57%、R 30%、SR 10%、SSR 3%；重複卡回收 25 SC。</li><li>結果會分開顯示「了解對方」及「讀懂氣氛」兩項能力，並按本局實際選擇生成可下載分享的求生事故報告。</li></ol><p>本遊戲純屬娛樂，不代表真實人物心理或動物行為診斷。</p>');$('quitBtn').onclick=()=>openModal('<h2>確定放棄治療？</h2><p>離開本局不會獲得求生幣或紀錄。</p><button class="primary-btn" id="confirmQuit">確認離開</button>');$('modalContent').addEventListener('click',e=>{if(e.target.closest('[data-duo-expected]')){duoExpected.push(Number(e.target.closest('[data-duo-expected]').dataset.duoExpected));renderDuoSetup(duoExpected.length)}if(e.target.closest('#duoBeginTest')){ $('modal').close();beginDuoTest()}if(e.target.id==='duoPlayAgain'){ $('modal').close();startDuoSetup()}if(e.target.id==='duoCloseResult')$('modal').close();if(e.target.id==='confirmQuit'){$('modal').close();duoTestPhase=false;runSettled=true;runContext=null;clearTrap();clearRunOverlays();clearInterval(tick);clearTimeout(interactionTimer);clearTimeout(nextTimer);companionRun=null;renderCompanion();show('home')}});$('pigHintBtn').onclick=useHint;$('collectionBtn').onclick=showCollection;$('backBtn').onclick=()=>show('home');$('againBtn').onclick=start;$('downloadPoster').onclick=download;$('sharePoster').onclick=share;$('soundBtn').onclick=()=>{setMuted(!isMuted());$('soundBtn').classList.toggle('is-muted',isMuted());$('soundBtn').setAttribute('aria-label',isMuted()?'開啟音效':'關閉音效')};$('modal').addEventListener('close',()=>{playerNameModalOpen=false;if(!isSignedInUser())pendingStartAfterAuth=false});$('modalClose').onclick=()=>$('modal').close();updateSaveUI();updateStartGateUI();$('authBtn').textContent='登入狀態載入中…';$('authBtn').disabled=true;initCloud((user,profile,{profileLoaded=false,profileError}={})=>{const nextScope=user&&!user.isAnonymous?user.uid:'guest';if(runContext&&!runSettled&&runContext.uid!==nextScope){clearTrap();clearRunOverlays();clearInterval(tick);clearTimeout(interactionTimer);clearTimeout(nextTimer);runSettled=true;companionRun=null;show('home')}setSaveScope(nextScope);beginWalletSync(user);const scopedSave=loadSave();if(user&&!user.isAnonymous&&profileLoaded){const cloudCards=Array.isArray(profile?.favoriteCards)?profile.favoriteCards:scopedSave.cards;scopedSave.cards=normalizeCards([...cloudCards,...scopedSave.cards]);save(scopedSave);if(!Array.isArray(profile?.favoriteCards))persistFavoriteCards(scopedSave.cards)}saveData=loadSave();playerName=profile?.playerName||getCloudPlayerName()||'';playerNameUpdatedAt=profile?.playerNameUpdatedAt?.toMillis?.()||0;updatePlayerNameUI();updateStartGateUI();$('playerNameBtn').disabled=Boolean(user&&!profileLoaded&&!profileError);const b=$('authBtn');b.disabled=false;b.title=user&&!profileLoaded?(profileError?'已登入；雲端玩家資料暫時未能同步。':'已登入；雲端玩家資料同步中…'):'';b.textContent=user?(user.isAnonymous?'訪客 · 升級':`登出 · ${(playerName||user.displayName||user.email||'玩家').slice(0,8)}`):'登入';updateSaveUI();if(!$('collection').classList.contains('hidden'))renderCollection();if(companionRun){if(companionRun.scope!==companionScope())stopCompanionPause();renderCompanion()}if(user&&profileLoaded&&!playerName){if($('modal').open&&$('emailAuthForm'))pendingPlayerNamePrompt=true;else showPlayerNameModal()}if(user&&profileLoaded&&challengeId&&!challengeData)loadChallengeContext()}).then(({ready})=>{if(!ready){$('playerNameBtn').hidden=true;$('authBtn').disabled=true;$('authBtn').textContent='Google 登入未設定';$('authBtn').title='請先設定 Firebase Web App';['leaderboardBtn','historyBtn','inviteBtn','challengeAgainBtn','challengeStatusBtn'].forEach(id=>$(id).disabled=true)}}).catch(e=>{ $('authBtn').disabled=true;$('authBtn').textContent='登入服務暫時不可用';$('authBtn').title=e.message||'Firebase 初始化失敗';console.error('Firebase initialization failed:',e) });if(challengeId&&getCloudUser())loadChallengeContext();if(consumeTippedFlag(location.search,next=>history.replaceState(null,'',next+location.hash)))openModal('<h2>謝謝你的贊助支持！☕</h2><p>非常感謝你請開發者喝咖啡！你的支持會變成更多高血壓神題與手繪拍立得漫畫，祝你每局都滿血生還！</p><button type="button" class="primary-btn" id="closeTipThanks">繼續求生 →</button>');if($('closeTipThanks'))$('closeTipThanks').onclick=()=>$('modal').close();if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));


// Close the header menu after an action, or when the user clicks away / presses Escape.
const actionMenu = $('actionMenu');
actionMenu.addEventListener('click', event => {
  if (event.target.closest('button')) actionMenu.open = false;
});
document.addEventListener('click', event => {
  if (actionMenu.open && !actionMenu.contains(event.target)) actionMenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') actionMenu.open = false;
});
