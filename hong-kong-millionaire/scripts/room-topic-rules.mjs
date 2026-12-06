import {QUESTION_PROGRESSION,questionById} from '../src/game.js';
import {ROOM_PROGRESSION} from '../src/session-engine.js';

// Reference the existing packed regular pools instead of duplicating their
// question/answer strings for every overlapping room topic.
const groupOffsets=QUESTION_PROGRESSION.groups.map((_,i)=>QUESTION_PROGRESSION.groups.slice(0,i).reduce((sum,g)=>sum+g.ids.length,0));
const regularIds=QUESTION_PROGRESSION.groups.flatMap(group=>group.ids);
const references=new Map(regularIds.map((id,i)=>[id,i]));
export const roomQuestionReferences=ids=>ids.map(id=>references.get(id)).join(',');
export function additionalRoomRules(){
 const extra=[],pools=[],plans={};
 for(const [topic,plan] of Object.entries(ROOM_PROGRESSION)){
  if(topic==='all')continue;
  const groups=plan.groups.map(group=>{
   const rows=group.ids.map(id=>{
    if(references.has(id))return references.get(id);
    const q=questionById(id);let slot=extra.indexOf(id+':'+q.answer);
    if(slot<0){slot=extra.length;extra.push(id+':'+q.answer);}return regularIds.length+slot;
   }).join(',');
   let slot=pools.indexOf(rows);if(slot<0){slot=pools.length;pools.push(rows);}return slot;
  });
  plans[topic]=[plan.positions.join(','),...['start','dayStep','slotStep'].map(key=>plan.groups.map(group=>group[key]).join(',')),groups.join(',')].join(';');
 }
 return `
  function additionalRoomPair(ref){
   let group=${groupOffsets.slice(1).map((offset,i)=>'ref<'+offset+'?'+i).join(':')+':'+(groupOffsets.length-1)};
   let pair=(ref>=${regularIds.length}?${JSON.stringify(extra.join(','))}.split(',')[ref-${regularIds.length}]:progressionRows(group)[ref-${JSON.stringify(groupOffsets)}[group]]).split(':');
   return [pair[0],int(pair[1])];
  }
  function additionalRoomQuestion(r,topic){
   let plan=${JSON.stringify(plans)}[topic].split(';');
   let group=int(plan[0].split(',')[r.index]);
   let rows=${JSON.stringify(pools.join('|'))}.split('[|]')[int(plan[4].split(',')[group])].split(',');
   let slot=(r.seed*int(plan[2].split(',')[group])+(r.index-int(plan[1].split(',')[group]))*int(plan[3].split(',')[group])+group*11)%rows.size();
   return additionalRoomPair(int(rows[slot]));
  }
`;
}
