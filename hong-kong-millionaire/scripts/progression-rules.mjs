import {QUESTION_PROGRESSION} from '../src/game.js';
import {QUESTIONS} from '../src/questions.js';
const answers=new Map(QUESTIONS.map(question=>[question.id,question.answer]));
const sharedGroups=QUESTION_PROGRESSION.groups;
const offsets=sharedGroups.map((_,i)=>sharedGroups.slice(0,i).reduce((n,g)=>n+g.ids.length,0));
const references=new Map(sharedGroups.flatMap(g=>g.ids).map((id,i)=>[id,i]));
export const regularReferences=ids=>ids.map(id=>{if(!references.has(id))throw Error('Unknown regular question '+id);return references.get(id);}).join(',');
export function progressionBankRules(){
 const banks=sharedGroups.map(group=>group.ids.map(id=>id+':'+answers.get(id)).join(',')).join('|');
 return `
  function progressionRows(group){return ${JSON.stringify(banks)}.split('[|]')[group].split(',');}
  function bankQuestion(ref){
   let group=${offsets.slice(1).map((n,i)=>'ref<'+n+'?'+i).join(':')+':'+(offsets.length-1)};
   let pair=progressionRows(group)[ref-${JSON.stringify(offsets)}[group]].split(':');
   return [pair[0],int(pair[1])];
  }
`;
}
export function progressionRules(name,plan){
 const shared=plan.groups.length===sharedGroups.length&&plan.groups.every((group,i)=>group.ids.length===sharedGroups[i].ids.length&&group.ids.every((id,j)=>id===sharedGroups[i].ids[j]));
 const field=key=>JSON.stringify(plan.groups.map(group=>group[key]));
 const banks=JSON.stringify(plan.groups.map(group=>group.ids.map(id=>id+':'+answers.get(id)).join(',')));
 return `
  function ${name}(day,index,retrySeed){
   let group=${JSON.stringify(plan.positions)}[index];
   let rows=${shared?'progressionRows(group)':banks+"[group].split(',')"};
   let count=${field('count')}[group];
   let repeats=int((rows.size()-count) / count);
   let offset=retrySeed<0?0:count+(retrySeed%(repeats>0?repeats:1))*count;
   let slot=(day*${field('dayStep')}[group]+(index-${field('start')}[group]+offset)*${field('slotStep')}[group]+group*11)%rows.size();
   let pair=rows[slot].split(':');
   return [pair[0],int(pair[1])];
  }`;
}
