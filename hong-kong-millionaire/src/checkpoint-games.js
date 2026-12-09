import {FISH_CARD_TARGET} from './checkpoint-bonus.js';
import {waveTwoDuration, waveTwoEventsValid, waveTwoEvaluation} from './checkpoint-wave-two.js';
import {waveThreeDuration, waveThreeEventsValid, waveThreeEvaluation} from './checkpoint-wave-three.js';
// Deterministic replay of bounded input receipts. Times are integer milliseconds
// from the persisted attempt start; rendering never advances the simulation clock.
const LIMITS = {bun:256,tram:32,fish:32,scale:1};
const FISH_OPPORTUNITIES = 36;
export const fishInputLimit = edition => edition >= 7 ? 39 : edition >= 6 ? FISH_OPPORTUNITIES : LIMITS.fish;
export function checkpointDuration(kind, edition = 3) {
  return waveThreeDuration(kind) || waveTwoDuration(kind, edition) || (kind === 'scale' ? 6000 : kind in LIMITS ? 10000 : 0);
}
export function checkpointEventsValid(kind, events, edition = 3) {
  if (waveThreeDuration(kind)) return waveThreeEventsValid(kind, events);
  if (waveTwoDuration(kind, edition)) return waveTwoEventsValid(kind, events, edition);
  if (!Array.isArray(events) || !(kind in LIMITS) || events.length > (kind === 'fish' ? fishInputLimit(edition) : LIMITS[kind])) return false;
  let previous = -1;
  return events.every(e => {
    if (!e || !Number.isInteger(e.t) || e.t < previous || e.t < 0 || e.t >= checkpointDuration(kind, edition)) return false;
    previous = e.t;
    const type = kind === 'bun' ? ['climb','lane'].includes(e.type) : e.type === ({tram:'switch',fish:'pick',scale:'stop'})[kind];
    const payload = e.type === 'lane' || e.type === 'switch' ? Number.isInteger(e.lane) && e.lane >= 0 && e.lane <= (kind === 'bun' ? 2 : 1)
      : e.type === 'pick' ? Number.isInteger(e.id) && e.id >= 0 && e.id < (edition >= 6 ? fishInputLimit(edition) : 20) : true;
    const keys = e.type === 'lane' || e.type === 'switch' ? ['t','type','lane'] : e.type === 'pick' ? ['t','type','id'] : ['t','type'];
    return type && payload && Object.keys(e).every(k => keys.includes(k));
  });
}
function number(seed, index, range) { return ((Math.abs(Math.trunc(seed)) * 31 + index * 19 + index * index * 6) % range); }
function needle(t, edition = 3) {
  if (edition >= 5) { const phase = t % 5400; return phase <= 2700 ? -90 + phase / 15 : 270 - phase / 15; }
  if (edition >= 4) { const phase = t % 7500; return phase <= 3750 ? -90 + phase * .048 : 270 - phase * .048; }
  const phase = t % 6000; return phase <= 3000 ? -90 + phase * .06 : 270 - phase * .06;
}
export function checkpointEvaluation(kind, seed, events = [], elapsedMs = 0, edition = 3) {
  if (waveThreeDuration(kind)) return waveThreeEvaluation(kind, seed, events, elapsedMs, edition);
  if (waveTwoDuration(kind, edition)) return waveTwoEvaluation(kind, seed, events, elapsedMs, edition);
  const duration = checkpointDuration(kind, edition);
  const elapsed = Math.max(0,Math.min(duration,Number.isFinite(elapsedMs) ? elapsedMs : 0));
  const valid = checkpointEventsValid(kind,events,edition);
  const inputs = valid ? events.filter(e => e.t <= elapsed) : [];
  const base = {score:0,valid,elapsed,done:elapsed >= duration};
  if (kind === 'bun') {
    const step = edition >= 4 ? 2 : 1, lockMs = edition >= 5 ? 950 : edition >= 4 ? 750 : 1000, warnMs = edition >= 5 ? 650 : edition >= 4 ? 950 : 750, drop = edition >= 5 ? 6 : 4;
    const times = edition >= 5 ? [1800,3400,5000,6600,8200] : [2500,5000,7500];
    const obstacles = times.map((at,i) => ({at,lane:number(seed,i,3)}));
    const timeline = [...inputs,...obstacles.filter(o => o.at <= elapsed).map(o => ({t:o.at,type:'obstacle',lane:o.lane}))].sort((a,b) => a.t-b.t || (Number(b.type === 'obstacle') - Number(a.type === 'obstacle')));
    let lane=1,height=0,maxHeight=0,lockedUntil=0,lastClimb=-100;
    for (const e of timeline) {
      if (e.type === 'obstacle') { if (e.lane === lane) { height=Math.max(0,height-drop);lockedUntil=e.t+lockMs; } }
      else if (e.t >= lockedUntil) {
        if(e.type === 'lane') lane=e.lane;
        else if(e.t-lastClimb >= 100) {height=Math.min(90,height+step);maxHeight=Math.max(maxHeight,height);lastClimb=e.t;}
      }
    }
    const tiers=Math.floor(maxHeight/10);
    const score=Array.from({length:tiers},(_,i) => [1,3,9][i%3]).reduce((a,b)=>a+b,0);
    return {...base,score:valid?score:0,lane,height,maxHeight,tiers,locked:elapsed<lockedUntil,obstacles,warning:obstacles.find(o => elapsed>=o.at-warnMs && elapsed<o.at)??null};
  }
  if (kind === 'tram') {
    const departures = (edition >= 4 ? [2600,5200,7800] : [3000,6000,9000]).map((at,i)=>({at,lane:number(seed,i,2)}));
    let lane=0,score=0;
    for(const departure of departures.filter(d=>d.at<=elapsed)) {
      lane=inputs.filter(e=>e.t<departure.at).at(-1)?.lane??0;
      if(lane===departure.lane) score++;
    }
    lane=inputs.at(-1)?.lane??0;
    return {...base,score:valid?score:0,lane,departures,next:departures.find(d=>d.at>elapsed)??null,departed:departures.filter(d=>d.at<=elapsed).length};
  }
  if (kind === 'fish') {
    const windowMs = edition >= 5 ? 1050 : edition >= 4 ? 1300 : 1200, lockMs = edition >= 7 ? 650 : edition >= 5 ? 950 : edition >= 4 ? 700 : 1000;
    const expanded=edition>=6, perWave=expanded?3:2, waveMs=edition>=7?750:expanded?800:900;
    const opportunities=Array.from({length:expanded?fishInputLimit(edition):20},(_,id)=>{
      const wave=Math.floor(id/perWave),start=wave*waveMs;
      return {id,start,end:Math.min(duration,start+windowMs),slot:(id+number(seed,0,6))%6,hazard:expanded?id<FISH_OPPORTUNITIES&&id%6===number(seed,wave-wave%2,6):id%5===4};
    });
    const picked=new Set();let score=0,lockedUntil=0;
    for(const e of inputs) {
      const item=opportunities[e.id];
      if(e.t<lockedUntil || picked.has(e.id) || e.t<item.start || e.t>=item.end) continue;
      picked.add(e.id);
      if(item.hazard) lockedUntil=e.t+lockMs;
      else score=Math.min(expanded?FISH_CARD_TARGET:12,score+1);
    }
    return {...base,score:valid?score:0,opportunities,visible:opportunities.filter(f=>elapsed>=f.start&&elapsed<f.end&&!picked.has(f.id)),locked:elapsed<lockedUntil};
  }
  if (kind === 'scale') {
    const targetAngle=-45+number(seed,0,91);
    const stop=inputs[0];const angle=needle(stop?.t??elapsed, edition);
    const diff=Math.abs(angle-targetAngle);
    const score=!valid||!stop?0:edition>=5?(diff<=4?2:diff<=10?1:0):edition>=4?(diff<=6?2:diff<=15?1:0):(diff<=12?1:0);
    return {...base,score,targetAngle,angle,stopTiming:stop?(angle-targetAngle)*(stop.t%(edition>=5?5400:edition>=4?7500:6000)<(edition>=5?2700:edition>=4?3750:3000)?1:-1):0,stopped:!!stop,done:base.done||!!stop};
  }
  return {...base,valid:false};
}
