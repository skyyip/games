import {checkpointReceiptEvents} from './checkpoint-receipt.js';
import {questionProgression,progressionId,secondProgressionId} from './question-progression.js';
import {DAILY_FEATURE_QUESTIONS,dailyFeatureQuestion,secondFeatureQuestion} from './daily-feature-questions.js';
import {offeredEgg} from './daily-extras.js';
import {chooseVisualMode,visualSpec} from './question-view.js';
import {QUESTIONS} from './questions.js';
import {checkpointEvaluation,checkpointEventsValid,checkpointDuration} from './checkpoint-games.js';
import {answerBonusPrize,NEW_CHECKPOINT_KINDS,LEGACY_V4_KINDS,CHECKPOINT_EDITION,checkpointReadyMs,checkpointMaxScore,fishRewardTarget,FISH_BONUS_MS,checkpointMinDuration,checkpointPending,checkpointSeed,restoredLife,canUseBonus,checkpointBonus,offerBonus,lemonExtraMs,LEMON_TARGET_VERSION,LEMON_V4_VERSION,LEMON_V5_VERSION,LEMON_RULES} from './checkpoint-bonus.js';
export const BANK_VERSION='hk-2026-11';
export const SUPPORTED_BANK_VERSIONS=Object.freeze([BANK_VERSION]);
export const DAY_MS=86400000,HK_OFFSET=28800000;
export const PRIZES=Object.freeze([1000,2000,3000,4000,8000,10000,20000,30000,40000,60000,80000,150000,250000,500000,1000000]);
export const TITLES=Object.freeze([{id:'ordinary',name:'運氣平平',min:0,note:'香港故事仲有好多，聽日再接再厲。'},{id:'neighbour',name:'街坊地保',min:8000,note:'街頭巷尾嘅香港常識，難唔到你。'},{id:'expert',name:'香港通',min:60000,note:'地理、節慶與文化，你都熟門熟路。'},{id:'peak',name:'太平山神',min:500000,note:'只差一步登頂，你已經站得好高。'},{id:'millionaire',name:'百萬富翁',min:1000000,note:'十五題全中，今晚香港由你話事！'},{id:'double-champion',name:'孖寶挑戰至尊',min:2000000,note:'地獄模式十五題全中，勇奪雙倍獎金與專屬金色稱號！'}]);
export const MODES=Object.freeze(['original','text']);
export const MODE_NAMES=Object.freeze({original:'香港知識',text:'地膽常識'});
const byId=new Map([...QUESTIONS,...DAILY_FEATURE_QUESTIONS].map(q=>[q.id,q]));
const gcd=(a,b)=>b?gcd(b,a%b):a;
function stride(size,start){while(gcd(size,start)!==1)start++;return start;}
function plan(bank){return Object.freeze([1,2,3].map(tier=>{const ids=Object.freeze(bank.filter(q=>q.tier===tier).map(q=>q.id));return Object.freeze({ids,dayStep:stride(ids.length,17),slotStep:stride(ids.length,7)});}));}
// The game uses one current question bank.
export const QUESTION_PROGRESSION=questionProgression(QUESTIONS);
export const QUESTION_PLANS=Object.freeze({[BANK_VERSION]:plan(QUESTIONS)});
export const hkDay=(now=Date.now())=>Math.floor((now+HK_OFFSET)/DAY_MS);
export const dayEnd=day=>(day+1)*DAY_MS-HK_OFFSET;
export const seasonForDay=day=>new Date(day*DAY_MS).toISOString().slice(0,7);
export const dayLabel=day=>new Intl.DateTimeFormat('zh-HK',{timeZone:'UTC',month:'long',day:'numeric'}).format(new Date(day*DAY_MS));
export const challengeNumber=day=>Math.max(1,day-hkDay(Date.UTC(2026,10,25,16))+1);
export function hash(text){let h=2166136261;for(const c of String(text))h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0;}
export function questionId(day,index,version=BANK_VERSION,orderEdition=2){if(orderEdition>=2){if(version!==BANK_VERSION)throw Error('bank-version');return progressionId(QUESTION_PROGRESSION,day,index);}const tier=Math.floor(index/5),pool=QUESTION_PLANS[version]?.[tier];if(!pool)throw Error('bank-version');const slot=(day*pool.dayStep+(index%5)*pool.slotStep+tier*11)%pool.ids.length;return pool.ids[slot];}
export const questionById=id=>byId.get(id);
export function questionFor(run){
 if(run.dailyRound===2)return (run.dailyFeatures&&secondFeatureQuestion(run.day,run.index,run.firstSeen,run.dailyFeatureEdition))||byId.get(secondProgressionId(QUESTION_PROGRESSION,run.day,run.index,run.firstSeen));
 return (run.dailyFeatures&&dailyFeatureQuestion(run.day,run.index,run.dailyFeatureEdition))||byId.get(questionId(run.day,run.index,run.bankVersion,run.questionOrderEdition??1));
}
export function presentation(day,index,version=BANK_VERSION){const q=byId.get(questionId(day,index,version)),mode=chooseVisualMode(q,day,index);return visualSpec(q,mode);}
export const QUESTION_MS=30000;
export const isLastTenSeconds=remainingMs=>remainingMs>0&&remainingMs<=10000;
export const limitMs=()=>QUESTION_MS;
export const doubleOffer=run=>!!run&&(!run.kind||run.kind==='daily')&&run.phase==='reveal'&&run.index===9&&run.correct===10&&run.outcome==='correct'&&run.doubleMode==null;
export function questionLimit(run){
 const fish=run.fishTimeFor===run.index,fullFish=fish&&(run.checkpointEdition??1)>=6;
 const scaled=limitMs(run.index)+(run.bonusTimeFor===run.index?lemonExtraMs(run.lemonTaps,run.lemonTargetVersion):0)
  +(!fullFish&&(fish||run.wokTimeFor===run.index)?8000:0)+(run.fencingTimeFor===run.index?15000:0);
 return scaled/(run.doubleMode===true&&run.index>=10?2:1)+(fullFish?FISH_BONUS_MS:0);
}
export const earned=count=>count?PRIZES[count-1]:0;
export const insurance=count=>count>=10?60000:count>=5?8000:0;
export const titleFor=prize=>TITLES.filter(t=>prize>=t.min).at(-1);
export const titleIdsFor=prize=>TITLES.filter(t=>prize>=t.min).map(t=>t.id);
export function leaderboardTitlesFor(prize){
 const highest=titleFor(prize);
 return highest.id==='double-champion'?[highest,TITLES.find(title=>title.id==='millionaire')]:[highest];
}
export function newRun(day=hkDay(),now=Date.now(),uid='guest'){return {version:1,checkpointEdition:CHECKPOINT_EDITION,bankVersion:BANK_VERSION,questionOrderEdition:2,uid,day,season:seasonForDay(day),phase:'playing',index:0,correct:0,timeMs:0,startedAt:now,questionAt:now,answerAt:null,endedAt:null,updatedAt:now,outcome:'',choice:-1,halfFor:-1,phoneFor:-1,audienceFor:-1,audienceHadHalf:false,answers:{},seen:[],payout:0,reason:''};}
export const elapsedQuestion=run=>run.answerAt===null?0:Math.max(0,Math.min(questionLimit(run),run.answerAt-run.questionAt));
export const spent=run=>run.timeMs+(run.phase==='reveal'?elapsedQuestion(run):0);
export const remaining=(run,now=Date.now())=>run.phase==='playing'?Math.max(0,Math.min(run.questionAt+questionLimit(run),dayEnd(run.day))-now):0;
export const livesLeft=run=>[run.halfFor,run.phoneFor,run.audienceFor].filter(n=>n===-1).length;
export const terminal=run=>run.phase==='reveal'&&(run.outcome!=='correct'||run.correct===15);
export function removedOptions(run){if(run.bonusRemoveFor===run.index)return [run.bonusRemovedChoice];if(run.halfFor!==run.index)return [];const q=questionFor(run),wrong=[0,1,2,3].filter(n=>n!==q.answer),keep=wrong[hash(run.day+q.id)%3];return wrong.filter(n=>n!==keep);}
export function audience(run){const q=questionFor(run),hidden=run.bonusRemoveFor===run.index||run.audienceHadHalf?removedOptions({...run,halfFor:run.audienceHadHalf?run.index:run.halfFor}):[],available=[0,1,2,3].filter(n=>!hidden.includes(n)),seed=hash(run.day+q.id+'audience'),misled=seed%100<(q.tier===1?8:q.tier===2?28:48),leader=misled?available.filter(n=>n!==q.answer)[seed%Math.max(1,available.length-1)]:q.answer,weights=[0,1,2,3].map(i=>hidden.includes(i)?0:i===leader?(q.tier===1?90:q.tier===2?58:39):12+(hash(seed+':'+i)%19)),total=weights.reduce((a,b)=>a+b,0),values=weights.map(n=>Math.floor(n/total*100));let rest=100-values.reduce((a,b)=>a+b,0);for(let i=0;rest;i=(i+1)%4)if(!hidden.includes(i)){values[i]++;rest--;}return values;}
function answered(run,choice,now,outcome){const q=questionFor(run),boost=outcome==='correct'?answerBonusPrize(run):null,key=boost&&boost.kind+'Cash';return {...run,...(boost?{[key]:(run[key]??0)+boost.amount}:{}),phase:'reveal',correct:run.correct+(outcome==='correct'?1:0),answerAt:now,updatedAt:now,outcome,choice,seen:[...run.seen,q.id],answers:{...run.answers,[run.index]:{qid:q.id,choice,outcome,startedAt:run.questionAt,answeredAt:now}}};}
export function finish(run,now=Date.now(),reason=null){if(checkpointPending(run))throw Error('checkpoint-pending');if(run.phase!=='reveal')throw Error('not-ready');const why=reason??(run.correct===15&&run.outcome==='correct'?'complete':run.outcome==='correct'?'walk':run.outcome);if(why==='walk'&&run.doubleMode===true)throw Error('walk-unavailable');if(why==='complete'&&run.correct!==15)throw Error('not-complete');const payout=run.doubleMode===true?(why==='complete'?2000000:0):why==='wrong'?insurance(run.correct):earned(run.correct);return {...run,phase:'finished',timeMs:spent(run),payout,reason:why,endedAt:now,updatedAt:now};}
export const checkpointV4Duration=(kind,ed=CHECKPOINT_EDITION)=>checkpointMinDuration(kind,ed)||checkpointDuration(kind,ed);
// Edition 4 and later complete checkpoints through the same receipt path.
function finishV4(run,action,now){
 const {kind,score}=action,key=kind+'Score',start=run[kind+'StartedAt'],ed=run.checkpointEdition??1,playAt=start+checkpointReadyMs(ed),elapsed=now-playAt,ed5=ed>=5,duration=checkpointV4Duration(kind,ed),events=action.events??[];
 if(checkpointBonus(run)!==kind||start==null||run[key]!=null||!Number.isInteger(score)||score<0||score>checkpointMaxScore(kind,ed)||elapsed<0||run.day>hkDay(now)||playAt+duration>dayEnd(run.day))throw Error('bonus-unavailable');
 if(kind==='lemon'){if(elapsed<duration)throw Error('bonus-unavailable');}
 else if(kind==='street'){if(score===2&&elapsed>(ed5?8000:10000))throw Error('bonus-unavailable');}
 else{const result=checkpointEvaluation(kind,checkpointSeed(run),events,Math.min(elapsed,duration),ed);if(!checkpointEventsValid(kind,events,ed)||!result.done||result.score!==score)throw Error('bonus-unavailable');}
 const next={...run,[key]:score,updatedAt:now},to=run.index+1;
 if(kind==='lemon')next.lemonTaps=score;
 if(kind==='fish'&&score>=fishRewardTarget(ed))next.fishTimeFor=to;
 if(kind==='wok'&&score>=(ed5?6:5))next.wokTimeFor=to;
 if(kind==='chop'&&score>=(ed5?6:5)){next.chopBonusFrom=to;next.chopCash=0;}
 if(kind==='lion'&&score>=3){next.lionBonusFrom=to;next.lionCash=0;}
 const restored=restoredLife(next,kind);if(restored){next[restored]=-1;next.checkpointRestoredLife=restored;}
 return next;
}
export function act(run,action,now=Date.now(),{autoFinish=true}={}){
 if(!SUPPORTED_BANK_VERSIONS.includes(run.bankVersion))throw Error('bank-version');if(run.phase==='finished')throw Error('already-finished');
 if(checkpointPending(run)&&['next','finish','walk','timeout'].includes(action.type))throw Error('checkpoint-pending');
 if(action.type==='bonus-finish'&&(run.checkpointEdition??1)>=4&&LEGACY_V4_KINDS.includes(action.kind))return finishV4(run,action,now);
 if(action.type==='bonus-finish'&&NEW_CHECKPOINT_KINDS.includes(action.kind)){
  const {kind,score}=action;
   const key=kind+'Score',events=action.events??[],elapsed=now-run[kind+'StartedAt'];
   if(checkpointBonus(run)!==kind||run[kind+'StartedAt']==null||run[key]!=null||!Number.isInteger(score)||!checkpointEventsValid(kind,events)||elapsed<0||run.day>hkDay(now)||run[kind+'StartedAt']+(kind==='scale'&&events.length?events[0].t:checkpointDuration(kind))>dayEnd(run.day)||kind!=='scale'&&elapsed<checkpointDuration(kind)||kind==='scale'&&events.length&&events[0].t>elapsed||checkpointEvaluation(kind,checkpointSeed(run),events,Math.min(elapsed,checkpointDuration(kind))).score!==score)throw Error('bonus-unavailable');
   const next={...run,[key]:score,[kind+'Events']:checkpointReceiptEvents(kind,checkpointSeed(run),events),updatedAt:now};
   if(kind==='fish'&&score===12)next.fishTimeFor=run.index+1;
   if(kind==='chop'&&score===7){next.chopBonusFrom=run.index+1;next.chopCash=0;}
   const restored=restoredLife(next,kind);if(restored){next[restored]=-1;next.checkpointRestoredLife=restored;}
   return next;
 }
 if(run.day!==hkDay(now)){const expired=run.phase==='playing'?answered(run,-1,now,'timeout'):run;return autoFinish?finish(expired,now,expired.outcome==='wrong'?'wrong':expired.correct===15&&expired.outcome==='correct'?'complete':'timeout'):expired;}
 if(run.phase==='playing'&&remaining(run,now)<=0){const expired=answered(run,-1,now,'timeout');return autoFinish?finish(expired,now):expired;}
 if(action.type==='double-choice'){
  if(!doubleOffer(run)||typeof action.accept!=='boolean')throw Error('double-unavailable');
  return {...run,doubleMode:action.accept,updatedAt:now};
 }
 if(action.type==='egg-answer'){
  if(!offeredEgg(run)||!Number.isInteger(action.choice)||action.choice<0||action.choice>3)throw Error('invalid-choice');
  return {...run,eggChoice:action.choice,updatedAt:now};
 }
 if(action.type==='bonus-start'){
  const ed=run.checkpointEdition??1,v4=ed>=4,reserve=v4?checkpointV4Duration(action.kind,ed):NEW_CHECKPOINT_KINDS.includes(action.kind)?checkpointDuration(action.kind):0;if(!action.kind||offerBonus(run)!==action.kind||reserve&&now+checkpointReadyMs(ed)+reserve>dayEnd(run.day))throw Error('bonus-unavailable');
  return {...run,[`${action.kind}StartedAt`]:now,...(action.kind==='lemon'?{lemonTargetVersion:ed>=5?LEMON_V5_VERSION:v4?LEMON_V4_VERSION:LEMON_TARGET_VERSION}:{}),updatedAt:now};
 }
 if(action.type==='bonus-finish'){
  const {kind,score}=action;
  const key=kind==='lemon'?'lemonTaps':'streetSelection';
  const maxScore=kind==='lemon'?LEMON_RULES[run.lemonTargetVersion??1].top:63;
  if(!kind||checkpointBonus(run)!==kind||run[`${kind}StartedAt`]==null||run[key]!=null||!Number.isInteger(score)||score<0||score>maxScore)throw Error('bonus-unavailable');
  return {...run,[key]:score,updatedAt:now};
 }
 if(action.type==='bonus-use'){
  if(!canUseBonus(run,action.kind))throw Error('bonus-unavailable');
  if(action.kind==='time')return {...run,bonusTimeFor:run.index,updatedAt:now};if(action.kind==='fencing-time')return {...run,fencingTimeFor:run.index,updatedAt:now};
  const wrong=[0,1,2,3].filter(choice=>choice!==questionFor(run).answer);
  return {...run,bonusRemoveFor:run.index,bonusRemovedChoice:wrong[Math.floor(Math.random()*wrong.length)],updatedAt:now};
 }
 if(action.type==='life'){if(run.phase!=='playing')throw Error('not-playing');const key={half:'halfFor',phone:'phoneFor',audience:'audienceFor'}[action.kind];if(!key||run[key]!==-1||action.kind==='half'&&run.bonusRemoveFor===run.index)throw Error('life-used');return {...run,[key]:run.index,...(action.kind==='audience'?{audienceHadHalf:run.halfFor===run.index}:{}),updatedAt:now};}
 if(action.type==='answer'){if(run.phase!=='playing'||!Number.isInteger(action.choice)||action.choice<0||action.choice>3||removedOptions(run).includes(action.choice))throw Error('invalid-choice');const next=answered(run,action.choice,now,action.choice===questionFor(run).answer?'correct':'wrong');return autoFinish&&terminal(next)?finish(next,now):next;}
 if(action.type==='walk'&&run.doubleMode===true)throw Error('walk-unavailable');
 if(action.type==='walk'||action.type==='timeout'){if(action.type==='timeout'&&run.phase==='playing'&&remaining(run,now)>0)throw Error('not-expired');const next=run.phase==='playing'?answered(run,-1,now,action.type):run;return autoFinish?finish(next,now,action.type):next;}
 if(action.type==='next'){if(run.phase!=='reveal'||terminal(run))throw Error('not-ready');return {...run,phase:'playing',index:run.index+1,timeMs:spent(run),questionAt:now,answerAt:null,outcome:'',choice:-1,updatedAt:now};}
 if(action.type==='finish')return finish(run,now,action.reason);
 throw Error('unknown-action');
}
export function shareText(run,url){const line=Object.values(run.answers).map(a=>a.outcome==='correct'?'🟩':a.outcome==='wrong'?'🟥':a.outcome==='timeout'?'⏱️':'⬜').join(''),used=[run.halfFor>=0?'50:50':null,run.phoneFor>=0?'來電':null,run.audienceFor>=0?'觀眾':null].filter(Boolean),reason=run.doubleMode===true?{wrong:'「孖寶（Double or Nothing）」挑戰答錯，本局歸零',walk:'「孖寶（Double or Nothing）」挑戰割禾青',timeout:'「孖寶（Double or Nothing）」挑戰超時，本局歸零',complete:'「孖寶（Double or Nothing）」挑戰十五題全中'}[run.reason]:{wrong:'答錯退回保險線',walk:'割禾青',timeout:'時間到',complete:'十五題全中'}[run.reason];return `💰 香港百萬富翁 #Day${challengeNumber(run.day)}\n🏆 ${titleFor(run.payout).name}（$${run.payout.toLocaleString('en-HK')}）\n${line}\n${reason} · ${used.length?'錦囊：'+used.join('／'):'三個錦囊全部留低'}\n來挑戰你的香港知識：${url}`;}
export function nextProfile(profile,run){const seen=Object.values(run.answers).map(a=>a.qid),wrong=Object.values(run.answers).filter(a=>a.outcome!=='correct').map(a=>a.qid),bestPrize=Math.max(profile.bestPrize,run.payout);return {...profile,total:profile.total+run.payout,games:profile.games+1,bestPrize,titles:titleIdsFor(bestPrize),unlocked:[...new Set([...profile.unlocked,...seen])],wrong:[...new Set([...profile.wrong,...wrong])],activeDay:null,lastSettledDay:run.day};}
