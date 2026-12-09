export const STREET_MS = 10000;
export const STREET_V4_MS = 12000;
export const STREET_V5_MS = 9000;
export const CHECKPOINT_EDITION = 7;
export const CHECKPOINT_READY_MS = 4000;
export const checkpointReadyMs=edition=>edition>=7?CHECKPOINT_READY_MS:0;
export const LEMON_TARGET_VERSION = 3;
export const LEMON_V4_VERSION = 4;
export const LEMON_V5_VERSION = 5;
export const LEMON_RULES = {
  1:{duration:5000, target:15, top:22},
  2:{duration:5000, target:20, top:30},
  3:{duration:10000, target:40, top:60},
  4:{duration:10000, target:22, top:36},
  5:{duration:10000, target:30, top:50}
};
export const {duration:LEMON_MS, target:LEMON_TARGET, top:LEMON_TOP_TARGET} = LEMON_RULES[LEMON_TARGET_VERSION];
export const STREET_WIN = 15; // The first four cards in each set are genuine.

export const V5_CHECKPOINT_KINDS=Object.freeze(['lemon','street','bun','fish','scale','dimsum','chop','beat','lion','wok','fencing']);
export const CHECKPOINT_KINDS=Object.freeze(V5_CHECKPOINT_KINDS.filter(kind=>kind!=='bun'));
export const CHECKPOINT_SLOTS=Object.freeze(['lemon','lemon','street','street',...CHECKPOINT_KINDS.slice(2)]);
export const LEGACY_V4_KINDS=Object.freeze(['lemon','street','bun','tram','fish','scale','dimsum','chop','beat','dragon','lion','rainbow','ferry','wok','fencing']);
export const NEW_CHECKPOINT_KINDS=Object.freeze(['bun','tram','fish','scale','dimsum','chop','beat','dragon']);
export const V4_CHECKPOINT_KINDS=V5_CHECKPOINT_KINDS;
const edition=run=>run?.checkpointEdition??1;
// Kinds completed through finishCheckpoint + checkpointReceipts for a run's edition.
export const receiptKinds=run=>edition(run)>=6?CHECKPOINT_KINDS:edition(run)>=5?V5_CHECKPOINT_KINDS:edition(run)>=4?LEGACY_V4_KINDS:NEW_CHECKPOINT_KINDS;
// Edition 5 score bounds (lemon taps are clamped to the top target by the UI).
export const CHECKPOINT_MAX_SCORE=Object.freeze({lemon:50,street:2,bun:39,fish:12,scale:2,dimsum:8,chop:7,beat:8,lion:4,wok:10,fencing:2});
export const LEGACY_MAX_SCORE=Object.freeze({...CHECKPOINT_MAX_SCORE,lemon:36,tram:3,dragon:12,rainbow:3,ferry:2});
export const FISH_CASH_TARGET=20;
export const FISH_CARD_TARGET=30;
export const FISH_BONUS_MS=8000;
export const fishRewardTarget=ed=>ed>=6?FISH_CASH_TARGET:ed>=5?10:ed>=4?8:12;
export const checkpointMaxScore=(kind,ed)=>kind==='fish'&&ed>=6?FISH_CARD_TARGET:(ed>=5?CHECKPOINT_MAX_SCORE:LEGACY_MAX_SCORE)[kind];
export const checkpointMinDuration=(kind,ed=CHECKPOINT_EDITION)=>kind==='lemon'?LEMON_RULES[ed>=5?5:4].duration:kind==='street'?(ed>=5?STREET_V5_MS:STREET_V4_MS):0;

const frame=(id,game,name,description,unlockHint)=>Object.freeze({id,kind:'frame',game,name,rewardOnly:true,description,unlockHint});
const card=(id,game,name,art,story,source,unlockHint)=>Object.freeze({id,kind:'card',game,name,rewardOnly:true,art,story,source,unlockHint});
const ICH='https://www.icho.hk/tc/web/icho/home.html',TOURISM='https://www.discoverhongkong.com/tc/culture.html';
export const BUN_FRAME=frame('frame-bun','bun','長洲平安包','搶包山遊戲取得30分解鎖的永久頭像框，不能買賣。','舊版快閃限定');
export const CHECKPOINT_FRAMES=Object.freeze([
 BUN_FRAME,
 frame('frame-lemon','lemon','冰室凍檸片','篤檸檬篤到爆汁先拎到嘅冰室檸檬片框，不能買賣。','篤檸檬 10 秒內篤滿 50 下'),
 frame('frame-scale','scale','懷舊磅重盤','磅重機指針停得啱啱好嘅懷舊磅盤框，不能買賣。','磅重機指針停喺 ±4° 金心'),
 frame('frame-beat','beat','鵝頸橋吉慶鑼','打小人打中全部 8 個小人先有嘅吉慶鑼框，不能買賣。','打小人打中全部 8 個小人'),
 frame('frame-wok','wok','大牌檔金鑊氣','炒出 8 秒鑊氣嘅大牌檔金鑊框，不能買賣。','猛火拋鑊累積 8 秒鑊氣'),
 frame('frame-fencing','fencing','香江金劍榮耀','0.23 秒內一劍封喉嘅金劍框，不能買賣。','黃金一劍 0.23 秒內刺中')
]);
export const CHECKPOINT_CARD=card('card-fire-dragon','dragon','香港非物質文化遺產・大坑舞火龍','checkpoint-fire-dragon.webp','大坑舞火龍與中秋節慶相連，社區成員以協作延續這項傳統。',ICH,'舞火龍插滿全部 12 支香枝');
export const CHECKPOINT_CARDS=Object.freeze([
 card('card-street-sign','street','街角藍白路牌','checkpoint-street-sign.jpg','藍底白字嘅街牌指住香港大街小巷，中英對照，一眼認得出係邊區。',TOURISM,'街牌搜查 6 秒內揀齊 4 張真貨'),
 card('card-curry-fishball','fish','街頭咖喱魚蛋檔','checkpoint-curry-fishball.jpg','一鑊咖喱汁滾住魚蛋，竹籤一篤，街頭小食模式即刻啟動。',TOURISM,`篤魚蛋夾中 ${FISH_CARD_TARGET} 粒`),
 card('card-dimsum-cage','dimsum','茶樓竹籠點心山','checkpoint-dimsum-cage.jpg','蒸籠一層疊一層，推車姐姐一聲「蝦餃燒賣」，茶樓即刻熱鬧起嚟。',TOURISM,'疊籠仔疊到 7 層或以上'),
 card('card-siu-mei','chop','燒味明檔斬料','checkpoint-siu-mei.jpg','燒味師傅一刀落去，叉燒燒肉件件均勻；斬料加餸，一家人晚飯就有着落。',TOURISM,'斬料 7 刀全部準確'),
 card('card-lion-dance','lion','醒獅梅花樁採青','checkpoint-lion-dance.jpg','醒獅踏住高低梅花樁，一躍採青，鑼鼓一響，好意頭即刻到。',ICH,'梅花樁四樁完美跳過並採青')
]);
export const checkpointCard=run=>(run?.dragonScore??0)>=12;
export const checkpointRemoval=run=>run?.streetSelection===STREET_WIN||(run?.streetScore??0)>=1||(run?.dimsumScore??0)>=(edition(run)>=5?6:edition(run)>=4?5:6);

const V5_CASH_WIN={fish:10,scale:1,dimsum:6,chop:6,beat:7,fencing:1};
const V4_CASH_WIN={tram:2,fish:8,scale:1,dimsum:5,chop:5,beat:6,dragon:9,rainbow:1,fencing:1};
const LEGACY_CASH_WIN={tram:3,fish:12,scale:1,dimsum:6,chop:7,beat:8,dragon:12};
export function checkpointCashFor(kind,score,ed=CHECKPOINT_EDITION){
 if(!Number.isInteger(score))return 0;
 if(kind==='bun')return score*200;
 const need=kind==='fish'?fishRewardTarget(ed):(ed>=5?V5_CASH_WIN:ed>=4?V4_CASH_WIN:LEGACY_CASH_WIN)[kind];
 return need!=null&&score>=need?8000:0;
}
const V5_UNLOCK={lemon:[50,'frame-lemon'],street:[2,'card-street-sign'],bun:[30,'frame-bun'],fish:[12,'card-curry-fishball'],scale:[2,'frame-scale'],dimsum:[7,'card-dimsum-cage'],chop:[7,'card-siu-mei'],beat:[8,'frame-beat'],lion:[4,'card-lion-dance'],wok:[8,'frame-wok'],fencing:[2,'frame-fencing']};
const V4_UNLOCK={lemon:[36,'frame-lemon'],street:[2,'card-street-sign'],bun:[27,'frame-bun'],tram:[3,'card-tram-switch'],fish:[10,'card-curry-fishball'],scale:[2,'frame-scale'],dimsum:[6,'card-dimsum-cage'],chop:[6,'card-siu-mei'],beat:[7,'frame-beat'],dragon:[11,'card-fire-dragon'],lion:[4,'card-lion-dance'],rainbow:[2,'frame-rainbow'],ferry:[2,'card-star-ferry'],wok:[7,'frame-wok'],fencing:[2,'frame-fencing']};
export function checkpointUnlockedItem(kind,score,ed=CHECKPOINT_EDITION){
 if(!Number.isInteger(score))return null;
 if(ed<4)return kind==='bun'&&score>=27?'frame-bun':kind==='dragon'&&score>=12?'card-fire-dragon':null;
 const rule=ed>=6&&kind==='fish'?[FISH_CARD_TARGET,V5_UNLOCK.fish[1]]:(ed>=5?V5_UNLOCK:V4_UNLOCK)[kind];return rule&&score>=rule[0]?rule[1]:null;
}
export const checkpointCash=run=>Math.min(16000,receiptKinds(run).reduce((sum,kind)=>sum+checkpointCashFor(kind,run?.[kind+'Score'],edition(run)),0));
export const checkpointFrame=run=>(run?.bunScore??0)>=(edition(run)>=5?30:27);

const chopWindow=run=>run?.phase==='playing'&&(run.chopScore??0)>=(edition(run)>=5?6:edition(run)>=4?5:7)&&Number.isInteger(run.chopBonusFrom)&&run.index>=run.chopBonusFrom&&run.index<run.chopBonusFrom+2&&(run.chopCash??0)<8000;
const lionWindow=run=>run?.phase==='playing'&&(run.lionScore??0)>=3&&Number.isInteger(run.lionBonusFrom)&&run.index>=run.lionBonusFrom&&run.index<run.lionBonusFrom+2&&(run.lionCash??0)<12000;
export const chopAnswerPrize=run=>chopWindow(run)?4000:0;
export const lionAnswerPrize=run=>lionWindow(run)?6000:0;
export function answerBonusPrize(run){
 if(chopWindow(run))return {kind:'chop',amount:4000};
 if(lionWindow(run))return {kind:'lion',amount:6000};
 return null;
}
export function answerPerkNote(run,pending=false){
 if(!run||pending||run.phase!=='reveal'||run.outcome!=='correct')return '';
 const ed=edition(run),inWin=(score,from,min)=>(run[score]??0)>=min&&Number.isInteger(run[from])&&run.index>=run[from]&&run.index<run[from]+2;
 if(inWin('chopScore','chopBonusFrom',ed>=5?6:ed>=4?5:7)&&(run.chopCash??0)>=4000)return '斬料加碼 +$4,000 · 已加入可用餘額';
 if(inWin('lionScore','lionBonusFrom',3)&&(run.lionCash??0)>=6000)return '採青好意頭 +$6,000 · 已加入可用餘額';
 return '';
}
export function checkpointSeed(run){return (Math.floor((run.startedAt?.toMillis?.()??run.startedAt)/1000)+run.day)%1000003;}
export function checkpointPick(run,index=run.index){
 if(index!==4&&index!==9)return null;
 const ed=edition(run);
 if(ed<2)return index===4?'lemon':'street';
 const seed=checkpointSeed(run);
 if(ed>=6){
  const size=CHECKPOINT_SLOTS.length,first=seed%size;
  const weight=first<4?2:1,firstSlot=first-first%weight;
  const candidate=Math.floor(seed/size)%(size-weight);
  return CHECKPOINT_SLOTS[index===4?first:candidate<firstSlot?candidate:candidate+weight];
 }
 const list=ed>=5?V5_CHECKPOINT_KINDS:ed>=4?LEGACY_V4_KINDS:['lemon','street',...NEW_CHECKPOINT_KINDS];
 const size=ed>=5?11:ed>=4?15:ed>=3?10:6,first=seed%size,second=(first+1+Math.floor(seed/size)%(size-1))%size;
 return list[index===4?first:second];
}
const RESTORE_OFFSET={tram:1,scale:2,beat:3,rainbow:4,wok:5};
function restores(run,kind){
 const ed=edition(run),score=run[kind+'Score'];
 if(kind==='tram')return ed===4?score>=2:ed<4&&score===3;
 if(kind==='scale')return ed>=4?score>=1:score===1;
 if(kind==='beat')return ed>=5?score>=7:ed===4?score>=6:score===8;
 if(kind==='rainbow')return ed===4&&score>=1;
 if(kind==='wok')return ed>=5?score>=6:ed===4&&score>=5;
 return false;
}
export function restoredLife(run,kind){
 if(run.checkpointRestoredLife||!restores(run,kind))return null;
 const eligible=['halfFor','phoneFor','audienceFor'].filter(key=>run[key]>=0&&run[key]<=run.index),ed=edition(run);
 return eligible.length?eligible[(Math.floor(checkpointSeed(run)/(ed>=4?210:ed>=3?90:30))+RESTORE_OFFSET[kind])%eligible.length]:null;
}
export function checkpointBonus(run) {
  if (run?.kind && run.kind!=='daily' || run?.phase !== 'reveal' || run.outcome !== 'correct') return null;
  return checkpointPick(run);
}

export function offerBonus(run) {
  const kind = checkpointBonus(run);
  return kind && run[`${kind}StartedAt`] == null ? kind : null;
}

export function lemonExtraMs(taps, version) {
  const {target,top} = LEMON_RULES[version ?? 1];
  if (taps >= top) return 10000;
  if (taps >= target) return 5000;
  return 0;
}

export function canUseBonus(run, kind) {
  if (run.phase !== 'playing' || run.index > 14) return false;
  if (kind === 'time') return run.index >= 5 && lemonExtraMs(run.lemonTaps, run.lemonTargetVersion) > 0 && run.bonusTimeFor == null && run.fencingTimeFor !== run.index;
  if (kind === 'fencing-time') return run.index >= 12 && (run.fencingScore ?? 0) >= 1 && run.fencingTimeFor == null && run.bonusTimeFor !== run.index;
  return kind === 'remove' && run.index >= 10 && checkpointRemoval(run) &&
    run.bonusRemoveFor == null && run.halfFor !== run.index;
}

export function checkpointPending(run){
 const kind=run?.phase==='reveal'&&checkpointPick(run);
 return receiptKinds(run).includes(kind)&&run[kind+'StartedAt']!=null&&run[kind+'Score']==null?kind:null;
}
