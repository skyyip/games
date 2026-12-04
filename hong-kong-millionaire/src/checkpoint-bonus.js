export const STREET_MS = 10000;
export const LEMON_TARGET_VERSION = 3;
export const LEMON_RULES = {
  1:{duration:5000, target:15, top:22},
  2:{duration:5000, target:20, top:30},
  3:{duration:10000, target:40, top:60}
};
export const {duration:LEMON_MS, target:LEMON_TARGET, top:LEMON_TOP_TARGET} = LEMON_RULES[LEMON_TARGET_VERSION];
export const STREET_WIN = 15; // The first four cards in each set are genuine.

export const CHECKPOINT_KINDS=Object.freeze(['lemon','street','bun','tram','fish','scale','dimsum','chop','beat','dragon']);
export const NEW_CHECKPOINT_KINDS=Object.freeze(['bun','tram','fish','scale','dimsum','chop','beat','dragon']);
export const BUN_FRAME=Object.freeze({id:'frame-bun',kind:'frame',name:'長洲平安包',rewardOnly:true,description:'搶包山遊戲取得27分解鎖的永久頭像框，不能買賣。'});
export const CHECKPOINT_CARD=Object.freeze({id:'card-fire-dragon',kind:'card',name:'香港非物質文化遺產・大坑舞火龍',rewardOnly:true,art:'checkpoint-fire-dragon.webp'});
export const checkpointCard=run=>(run?.dragonScore??0)>=12;
export const checkpointRemoval=run=>run?.streetSelection===STREET_WIN||(run?.dimsumScore??0)>=6;
export const chopAnswerPrize=run=>run?.phase==='playing'&&run.chopScore===7&&Number.isInteger(run.chopBonusFrom)&&run.index>=run.chopBonusFrom&&run.index<run.chopBonusFrom+2&&(run.chopCash??0)<8000?4000:0;
export function checkpointSeed(run){return (Math.floor((run.startedAt?.toMillis?.()??run.startedAt)/1000)+run.day)%1000003;}
export function checkpointPick(run,index=run.index){
 if(index!==4&&index!==9)return null;
 if((run.checkpointEdition??1)<2)return index===4?'lemon':'street';
 const size=(run.checkpointEdition??1)>=3?10:6,seed=checkpointSeed(run),first=seed%size,second=(first+1+Math.floor(seed/size)%(size-1))%size;
 return CHECKPOINT_KINDS[index===4?first:second];
}
export const checkpointCash=run=>Math.min(16000,(run?.bunScore??0)*200+(run?.tramScore===3?8000:0)+(run?.fishScore===12?8000:0)+(run?.scaleScore===1?8000:0)+((run?.dimsumScore??0)>=6?8000:0)+(run?.chopScore===7?8000:0)+(run?.beatScore===8?8000:0)+(run?.dragonScore===12?8000:0));
export const checkpointFrame=run=>(run?.bunScore??0)>=27;
export function restoredLife(run,kind){
 if(run.checkpointRestoredLife||!(kind==='tram'&&run.tramScore===3||kind==='scale'&&run.scaleScore===1||kind==='beat'&&run.beatScore===8))return null;
 const eligible=['halfFor','phoneFor','audienceFor'].filter(key=>run[key]>=0&&run[key]<=run.index);
 return eligible.length?eligible[(Math.floor(checkpointSeed(run)/((run.checkpointEdition??1)>=3?90:30))+(kind==='tram'?1:kind==='scale'?2:3))%eligible.length]:null;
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
  if (kind === 'time') return run.index >= 5 && lemonExtraMs(run.lemonTaps, run.lemonTargetVersion) > 0 && run.bonusTimeFor == null;
  return kind === 'remove' && run.index >= 10 && checkpointRemoval(run) &&
    run.bonusRemoveFor == null && run.halfFor !== run.index;
}

export function checkpointPending(run){
 const kind=run?.phase==='reveal'&&checkpointPick(run);
 return NEW_CHECKPOINT_KINDS.includes(kind)&&run[kind+'StartedAt']!=null&&run[kind+'Score']==null?kind:null;
}
