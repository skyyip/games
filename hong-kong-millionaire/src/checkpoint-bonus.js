export const STREET_MS = 10000;
export const STREET_V4_MS = 12000;
export const CHECKPOINT_EDITION = 4;
export const LEMON_TARGET_VERSION = 3;
export const LEMON_V4_VERSION = 4;
export const LEMON_RULES = {
  1:{duration:5000, target:15, top:22},
  2:{duration:5000, target:20, top:30},
  3:{duration:10000, target:40, top:60},
  4:{duration:10000, target:22, top:36}
};
export const {duration:LEMON_MS, target:LEMON_TARGET, top:LEMON_TOP_TARGET} = LEMON_RULES[LEMON_TARGET_VERSION];
export const STREET_WIN = 15; // The first four cards in each set are genuine.

export const CHECKPOINT_KINDS=Object.freeze(['lemon','street','bun','tram','fish','scale','dimsum','chop','beat','dragon','lion','rainbow','ferry','wok','fencing']);
export const NEW_CHECKPOINT_KINDS=Object.freeze(['bun','tram','fish','scale','dimsum','chop','beat','dragon']);
export const V4_CHECKPOINT_KINDS=CHECKPOINT_KINDS;
const edition=run=>run?.checkpointEdition??1;
// Kinds completed through finishCheckpoint + checkpointReceipts for a run's edition.
export const receiptKinds=run=>edition(run)>=4?CHECKPOINT_KINDS:NEW_CHECKPOINT_KINDS;
// Edition 4 score bounds (lemon taps are clamped to the top target by the UI).
export const CHECKPOINT_MAX_SCORE=Object.freeze({lemon:36,street:2,bun:39,tram:3,fish:12,scale:2,dimsum:8,chop:7,beat:8,dragon:12,lion:4,rainbow:3,ferry:2,wok:10,fencing:2});
export const checkpointMinDuration=kind=>kind==='lemon'?LEMON_RULES[4].duration:kind==='street'?STREET_V4_MS:0;

const frame=(id,game,name,description,unlockHint)=>Object.freeze({id,kind:'frame',game,name,rewardOnly:true,description,unlockHint});
const card=(id,game,name,art,story,source,unlockHint)=>Object.freeze({id,kind:'card',game,name,rewardOnly:true,art,story,source,unlockHint});
const ICH='https://www.icho.hk/tc/web/icho/home.html',TOURISM='https://www.discoverhongkong.com/tc/culture.html';
export const BUN_FRAME=frame('frame-bun','bun','長洲平安包','搶包山遊戲取得27分解鎖的永久頭像框，不能買賣。','搶包山取得 27 分或以上');
export const CHECKPOINT_FRAMES=Object.freeze([
 BUN_FRAME,
 frame('frame-lemon','lemon','冰室凍檸片','篤檸檬篤到爆汁先拎到嘅冰室檸檬片框，不能買賣。','篤檸檬 10 秒內篤滿 36 下'),
 frame('frame-scale','scale','懷舊磅重盤','磅重機指針停得啱啱好嘅懷舊磅盤框，不能買賣。','磅重機指針停喺 ±8° 金心'),
 frame('frame-beat','beat','鵝頸橋吉慶鑼','打小人打得夠準先有嘅吉慶鑼框，不能買賣。','打小人打中 7 個或以上'),
 frame('frame-rainbow','rainbow','荔園彩虹代幣','掟彩虹掟中黃區或紅心嘅懷舊代幣框，不能買賣。','掟彩虹代幣停喺黃區或紅心'),
 frame('frame-wok','wok','大牌檔金鑊氣','炒出 7 秒鑊氣嘅大牌檔金鑊框，不能買賣。','猛火拋鑊累積 7 秒鑊氣'),
 frame('frame-fencing','fencing','香江金劍榮耀','0.35 秒內一劍封喉嘅金劍框，不能買賣。','黃金一劍 0.35 秒內刺中')
]);
export const CHECKPOINT_CARD=card('card-fire-dragon','dragon','香港非物質文化遺產・大坑舞火龍','checkpoint-fire-dragon.webp','大坑舞火龍與中秋節慶相連，社區成員以協作延續這項傳統。',ICH,'舞火龍插中 11 支或以上香枝');
export const CHECKPOINT_CARDS=Object.freeze([
 CHECKPOINT_CARD,
 card('card-street-sign','street','街角藍白路牌','checkpoint-street-sign.svg','藍底白字嘅街牌指住香港大街小巷，中英對照，一眼認得出係邊區。',TOURISM,'街牌搜查 8 秒內揀齊 4 張真貨'),
 card('card-tram-switch','tram','叮叮雙軌轉轍','checkpoint-tram-switch.svg','電車路軌交匯處要靠轉轍，叮叮先知行邊條線；一撥一轉，港島街道照樣準時。','https://www.hktramways.com/tc/','撥道岔三班電車全中'),
 card('card-curry-fishball','fish','街頭咖喱魚蛋檔','checkpoint-curry-fishball.svg','一鑊咖喱汁滾住魚蛋，竹籤一篤，街頭小食模式即刻啟動。',TOURISM,'篤魚蛋篤中 10 粒或以上'),
 card('card-dimsum-cage','dimsum','茶樓竹籠點心山','checkpoint-dimsum-cage.svg','蒸籠一層疊一層，推車姐姐一聲「蝦餃燒賣」，茶樓即刻熱鬧起嚟。',TOURISM,'疊籠仔疊到 6 層或以上'),
 card('card-siu-mei','chop','燒味明檔斬料','checkpoint-siu-mei.svg','燒味師傅一刀落去，叉燒燒肉件件均勻；斬料加餸，一家人晚飯就有着落。',TOURISM,'斬料 7 刀斬中 6 刀或以上'),
 card('card-lion-dance','lion','醒獅梅花樁採青','checkpoint-lion-dance.svg','醒獅踏住高低梅花樁，一躍採青，鑼鼓一響，好意頭即刻到。',ICH,'梅花樁四樁完美跳過並採青'),
 card('card-star-ferry','ferry','天星維港泊岸','checkpoint-star-ferry.svg','水手一拋船纜套中繫船柱，天星小輪穩穩泊岸，維港渡海又一程。','https://www.starferry.com.hk/tc','第一拋就套中繫船柱')
]);
export const checkpointCard=run=>(run?.dragonScore??0)>=12;
export const checkpointRemoval=run=>run?.streetSelection===STREET_WIN||(run?.streetScore??0)>=1||(run?.dimsumScore??0)>=(edition(run)>=4?5:6);

const V4_CASH_WIN={tram:2,fish:8,scale:1,dimsum:5,chop:5,beat:6,dragon:9,rainbow:1,fencing:1};
const LEGACY_CASH_WIN={tram:3,fish:12,scale:1,dimsum:6,chop:7,beat:8,dragon:12};
export function checkpointCashFor(kind,score,ed=CHECKPOINT_EDITION){
 if(!Number.isInteger(score))return 0;
 if(kind==='bun')return score*200;
 const need=(ed>=4?V4_CASH_WIN:LEGACY_CASH_WIN)[kind];
 return need!=null&&score>=need?8000:0;
}
const V4_UNLOCK={lemon:[36,'frame-lemon'],street:[2,'card-street-sign'],bun:[27,'frame-bun'],tram:[3,'card-tram-switch'],fish:[10,'card-curry-fishball'],scale:[2,'frame-scale'],dimsum:[6,'card-dimsum-cage'],chop:[6,'card-siu-mei'],beat:[7,'frame-beat'],dragon:[11,'card-fire-dragon'],lion:[4,'card-lion-dance'],rainbow:[2,'frame-rainbow'],ferry:[2,'card-star-ferry'],wok:[7,'frame-wok'],fencing:[2,'frame-fencing']};
export function checkpointUnlockedItem(kind,score,ed=CHECKPOINT_EDITION){
 if(!Number.isInteger(score))return null;
 if(ed<4)return kind==='bun'&&score>=27?'frame-bun':kind==='dragon'&&score>=12?'card-fire-dragon':null;
 const rule=V4_UNLOCK[kind];return rule&&score>=rule[0]?rule[1]:null;
}
export const checkpointCash=run=>Math.min(16000,CHECKPOINT_KINDS.reduce((sum,kind)=>sum+checkpointCashFor(kind,run?.[kind+'Score'],edition(run)),0));
export const checkpointFrame=run=>(run?.bunScore??0)>=27;

const chopWindow=run=>run?.phase==='playing'&&(run.chopScore??0)>=(edition(run)>=4?5:7)&&Number.isInteger(run.chopBonusFrom)&&run.index>=run.chopBonusFrom&&run.index<run.chopBonusFrom+2&&(run.chopCash??0)<8000;
const lionWindow=run=>run?.phase==='playing'&&(run.lionScore??0)>=3&&Number.isInteger(run.lionBonusFrom)&&run.index>=run.lionBonusFrom&&run.index<run.lionBonusFrom+2&&(run.lionCash??0)<12000;
export const chopAnswerPrize=run=>chopWindow(run)?4000:0;
export const lionAnswerPrize=run=>lionWindow(run)?6000:0;
export function answerBonusPrize(run){
 if(chopWindow(run))return {kind:'chop',amount:4000};
 if(lionWindow(run))return {kind:'lion',amount:6000};
 return null;
}
export function checkpointSeed(run){return (Math.floor((run.startedAt?.toMillis?.()??run.startedAt)/1000)+run.day)%1000003;}
export function checkpointPick(run,index=run.index){
 if(index!==4&&index!==9)return null;
 const ed=edition(run);
 if(ed<2)return index===4?'lemon':'street';
 const size=ed>=4?15:ed>=3?10:6,seed=checkpointSeed(run),first=seed%size,second=(first+1+Math.floor(seed/size)%(size-1))%size;
 return CHECKPOINT_KINDS[index===4?first:second];
}
const RESTORE_OFFSET={tram:1,scale:2,beat:3,rainbow:4,wok:5};
function restores(run,kind){
 const v4=edition(run)>=4,score=run[kind+'Score'];
 if(kind==='tram')return v4?score>=2:score===3;
 if(kind==='scale')return v4?score>=1:score===1;
 if(kind==='beat')return v4?score>=6:score===8;
 return v4&&(kind==='rainbow'&&score>=1||kind==='wok'&&score>=5);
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
