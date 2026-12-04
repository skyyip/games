import {waveTwoReceiptEvents} from './checkpoint-wave-two.js';
import {checkpointEvaluation,checkpointDuration} from './checkpoint-games.js';
const BUN_SCORES=[0,1,4,13,14,17,26,27,30,39];
// A canonical replay is evidence of an achievable score, not physical input.
// The original input is evaluated first; canonicalization preserves only its score.
export function canonicalBunEvents(seed,score){
 const climbs=BUN_SCORES.indexOf(score)*10;
 if(climbs<0)throw Error('invalid-score');
 const events=Array.from({length:climbs},(_,i)=>({t:i*100,type:'climb'}));
 for(const [i,at] of [2500,5000,7500].entries())if(at<climbs*100)events.push({t:at-1,type:'lane',lane:(seed+i+1)%3});
 return events.sort((a,b)=>a.t-b.t);
}
export function canonicalFishEvents(score){return Array.from({length:20},(_,id)=>id).filter(id=>id%5!==4).slice(0,score).map(id=>({t:Math.floor(id/2)*900,type:'pick',id}));}
export function checkpointReceiptEvents(kind,seed,events){
 if(kind==='tram')return [3000,6000,9000].map(at=>({t:at-1,type:'switch',lane:events.filter(e=>e.t<at).at(-1)?.lane??0}));
 const score=checkpointEvaluation(kind,seed,events,checkpointDuration(kind)).score;
 if(['dimsum','chop','beat','dragon'].includes(kind))return waveTwoReceiptEvents(kind,seed,score);
 if(kind==='fish')return canonicalFishEvents(score);
 if(kind==='bun')return canonicalBunEvents(seed,score);
 return events.map(e=>({...e}));
}
