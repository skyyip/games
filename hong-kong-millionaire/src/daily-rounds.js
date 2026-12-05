export const dailyRunId=run=>String(run.day)+(run.dailyRound===2?'_2':'');
export const activeRunId=profile=>profile.activeRunId??String(profile.activeDay);
export const runDay=id=>Number(String(id).split('_')[0]);
export function secondRoundFields(first){
 if(first?.phase!=='finished')throw Error('unfinished-day');
 return {dailyRound:2,firstSeen:[...first.seen],eggAllowed:first.eggChoice==null};
}
const millis=value=>value?.toMillis?.()??value??0;
export function bestDailyResults(rows){
 const sorted=[...rows].sort((a,b)=>b.prize-a.prize||a.timeMs-b.timeMs||b.lifelinesLeft-a.lifelinesLeft||millis(a.completedAt)-millis(b.completedAt));
 const seen=new Set();return sorted.filter(row=>{if(seen.has(row.uid))return false;seen.add(row.uid);return true;});
}
