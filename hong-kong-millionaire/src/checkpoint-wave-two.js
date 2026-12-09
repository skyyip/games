// Pure replay engines. Only persisted, bounded inputs advance these scenes.
const LIMITS={dimsum:256,chop:7,beat:32,dragon:48};
const number=(seed,index,range)=>(Math.abs(Math.trunc(seed))*31+index*19+index*index*6)%range;
export const waveTwoDuration=(kind,edition=3)=>kind==='dragon'?(edition>=5?7800:edition>=4?8800:8000):Object.hasOwn(LIMITS,kind)?10000:0;
export function waveTwoEventsValid(kind,events,edition=3){
 if(!Object.hasOwn(LIMITS,kind)||!Array.isArray(events)||events.length>LIMITS[kind])return false;
 let previous=-1;const duration=waveTwoDuration(kind,edition);
 return events.every(e=>{
  if(!e||!Number.isInteger(e.t)||e.t<0||e.t<previous||e.t>=duration)return false;
  previous=e.t;
  const type={dimsum:'tray',chop:'cut',beat:'paper',dragon:'incense'}[kind];
  const payload=kind==='dimsum'?'x':kind==='chop'?null:'id';
  return e.type===type&&(!payload||(Number.isInteger(e[payload])&&e[payload]>=0&&e[payload]<=(payload==='x'?100:11)))&&Object.keys(e).every(k=>['t','type',payload].includes(k));
 });
}
export function waveTwoSchedule(kind,seed,edition=3){
 if(kind==='dimsum')return Array.from({length:8},(_,id)=>({id,at:1400+id*1100,x:edition>=7&&id===0?50:25+number(seed,id,51)}));
 if(kind==='chop')return Array.from({length:7},(_,id)=>({id,x:25+number(seed,id,51)}));
 if(kind==='beat'){const pad=edition>=5?240:edition>=4?280:300;return Array.from({length:12},(_,id)=>({id,start:2000+id*650-(edition>=5?0:edition>=4?40:0),at:2350+id*650,end:2350+id*650+pad,patron:id%3===number(seed,0,3)}));}
 if(kind==='dragon')return Array.from({length:12},(_,id)=>({id,x:19+(id%4)*21,y:25+Math.floor(id/4)*23}));
 return [];
}
export function waveTwoBlade(t,edition=3){if(edition>=5){const phase=t%1000;return phase<=500?phase/5:200-phase/5;}if(edition>=4){const phase=t%1300;return phase<=650?phase/6.5:(1300-phase)/6.5;}const phase=t%1000;return phase<=500?phase/5:200-phase/5;}
export const chopTolerance=(edition,cut)=>edition>=7?(cut<2?18:12):edition>=5?9:edition>=4?12:9;
export function waveTwoEvaluation(kind,seed,events=[],elapsedMs=0,edition=3){
 const duration=waveTwoDuration(kind,edition),elapsed=Math.max(0,Math.min(duration,Number.isFinite(elapsedMs)?elapsedMs:0));
 const valid=waveTwoEventsValid(kind,events,edition),inputs=valid?events.filter(e=>e.t<=elapsed):[];
 const base={score:0,valid,elapsed,done:elapsed>=duration},schedule=waveTwoSchedule(kind,seed,edition);
 if(kind==='dimsum'){
  const maxOffset=edition>=5?20:edition>=4?25:24,maxBalance=edition>=5?22:edition>=4?30:22;
  let layers=0,balance=0,collapsed=false,recoveredAt=null;const caught=[],missed=[];
  for(const basket of schedule.filter(o=>o.at<=elapsed)){
   const input=inputs.filter(e=>e.t<=basket.at).at(-1);
   if(!input&&edition<7){missed.push(basket.id);continue;}
   const tray=input?.x??50,offset=basket.x-tray;
   if(collapsed||Math.abs(offset)>maxOffset){missed.push(basket.id);continue;}
   balance+=offset;
   if(Math.abs(balance)>maxBalance){
    if(edition>=7&&recoveredAt===null){recoveredAt=basket.at;balance=0;missed.push(basket.id);}
    else collapsed=true;
    continue;
   }
   layers++;caught.push({id:basket.id,offset,balance});
  }
  return {...base,score:valid&&(edition>=4||!collapsed)?layers:0,layers,balance,collapsed,recoveredAt,caught,missed,tray:inputs.at(-1)?.x??50,opportunities:schedule,next:schedule.find(o=>o.at>elapsed)??null};
 }
 if(kind==='chop'){
  const cuts=inputs.map((e,id)=>({id,t:e.t,x:waveTwoBlade(e.t,edition),target:schedule[id].x,accurate:Math.abs(waveTwoBlade(e.t,edition)-schedule[id].x)<=chopTolerance(edition,id)}));
  return {...base,score:valid?cuts.filter(c=>c.accurate).length:0,cuts,pieces:cuts.length+1,blade:waveTwoBlade(elapsed,edition),guides:schedule,next:schedule[cuts.length]??null};
 }
 if(kind==='beat'){
  const beatWin=edition>=5?190:edition>=4?260:180;
  const attempted=new Set(),hits=[];let patronHits=0,lastAttempt=null;
  for(const e of inputs){const paper=schedule[e.id];if(attempted.has(e.id)||e.t<paper.start||e.t>=paper.end)continue;attempted.add(e.id);const timing=e.t-paper.at;lastAttempt={t:e.t,status:paper.patron?'patron':timing < -beatWin?'early':timing > beatWin?'late':'hit'};if(paper.patron)patronHits++;else if(lastAttempt.status==='hit')hits.push(e.id);}
  return {...base,score:valid?(edition>=7?Math.max(0,hits.length-patronHits):patronHits?0:hits.length):0,papers:schedule,hits,patronHits,lastAttempt,attempted:[...attempted],visible:schedule.filter(o=>elapsed>=o.start&&elapsed<o.end&&!attempted.has(o.id))};
 }
 if(kind==='dragon'){
  const placed=[...new Set(inputs.map(e=>e.id))];return {...base,score:valid?placed.length:0,placed,targets:schedule};
 }
 return {...base,valid:false};
}
// Canonical, score-equivalent evidence for small immutable server receipts.
export function waveTwoReceiptEvents(kind,seed,score){
 const schedule=waveTwoSchedule(kind,seed);
 if(kind==='dimsum')return [...schedule.slice(0,score).map(o=>({t:o.at-20,type:'tray',x:o.x})),...(score<8?[{t:score?schedule[score-1].at+1:0,type:'tray',x:0}]:[])];
 if(kind==='chop')return schedule.slice(0,score).map(o=>({t:o.id*1000+o.x*5,type:'cut'}));
 if(kind==='beat')return schedule.filter(o=>!o.patron).slice(0,score).map(o=>({t:o.at,type:'paper',id:o.id}));
 if(kind==='dragon')return schedule.slice(0,score).map(o=>({t:o.id*100,type:'incense',id:o.id}));
 return [];
}
