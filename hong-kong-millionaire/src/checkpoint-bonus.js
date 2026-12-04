export const STREET_MS = 10000;
export const LEMON_TARGET_VERSION = 3;
export const LEMON_RULES = {
  1:{duration:5000, target:15, top:22},
  2:{duration:5000, target:20, top:30},
  3:{duration:10000, target:40, top:60}
};
export const {duration:LEMON_MS, target:LEMON_TARGET, top:LEMON_TOP_TARGET} = LEMON_RULES[LEMON_TARGET_VERSION];
export const STREET_WIN = 15; // The first four cards in each set are genuine.

export const CHECKPOINT_KINDS=Object.freeze(['lemon','street','bun','tram','fish','scale']);
export const NEW_CHECKPOINT_KINDS=Object.freeze(['bun','tram','fish','scale']);
export const BUN_FRAME=Object.freeze({id:'frame-bun',kind:'frame',name:'長洲平安包',rewardOnly:true,description:'搶包山遊戲取得27分解鎖的永久頭像框，不能買賣。'});
export function checkpointSeed(run){return (Math.floor((run.startedAt?.toMillis?.()??run.startedAt)/1000)+run.day)%1000003;}
export function checkpointPick(run,index=run.index){
 if(index!==4&&index!==9)return null;
 if((run.checkpointEdition??1)<2)return index===4?'lemon':'street';
 const seed=checkpointSeed(run),first=seed%6,second=(first+1+Math.floor(seed/6)%5)%6;
 return CHECKPOINT_KINDS[index===4?first:second];
}
export const checkpointCash=run=>Math.min(16000,(run?.bunScore??0)*200+(run?.tramScore===3?8000:0)+(run?.fishScore===12?8000:0)+(run?.scaleScore===1?8000:0));
export const checkpointFrame=run=>(run?.bunScore??0)>=27;
export function restoredLife(run,kind){
 if(run.checkpointRestoredLife||!(kind==='tram'&&run.tramScore===3||kind==='scale'&&run.scaleScore===1))return null;
 const eligible=['halfFor','phoneFor','audienceFor'].filter(key=>run[key]>=0&&run[key]<=run.index);
 return eligible.length?eligible[(Math.floor(checkpointSeed(run)/30)+(kind==='tram'?1:2))%eligible.length]:null;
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
  return kind === 'remove' && run.index >= 10 && run.streetSelection === STREET_WIN &&
    run.bonusRemoveFor == null && run.halfFor !== run.index;
}

export function checkpointPending(run){
 const kind=run?.phase==='reveal'&&checkpointPick(run);
 return NEW_CHECKPOINT_KINDS.includes(kind)&&run[kind+'StartedAt']!=null&&run[kind+'Score']==null?kind:null;
}
