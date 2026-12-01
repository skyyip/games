import {QUESTIONS} from '../src/questions.js';
const answers=new Map(QUESTIONS.map(question=>[question.id,question.answer]));
export function progressionRules(name,plan){
 const field=key=>JSON.stringify(plan.groups.map(group=>group[key]));
 const banks=JSON.stringify(plan.groups.map(group=>group.ids.map(id=>id+':'+answers.get(id)).join(',')));
 return `
  function ${name}(day,index,retrySeed){
   let group=${JSON.stringify(plan.positions)}[index];
   let rows=${banks}[group].split(',');
   let count=${field('count')}[group];
   let repeats=int((rows.size()-count) / count);
   let offset=retrySeed<0?0:count+(retrySeed%(repeats>0?repeats:1))*count;
   let slot=(day*${field('dayStep')}[group]+(index-${field('start')}[group]+offset)*${field('slotStep')}[group]+group*11)%rows.size();
   let pair=rows[slot].split(':');
   return [pair[0],int(pair[1])];
  }`;
}
