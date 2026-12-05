// Everyday subjects introduce each difficulty stage before specialist subjects.
const everydayCategories = new Set([
 '景點','交通','飲食','生活','常識','港鐵','地理','體育','傳統節日','節慶',
 '社區','街市','街舖','街頭','街道','道路','巴士','電車','鐵路','小巴','的士',
 '茶餐廳','飲茶','小食','餅家','粥檔','粵語','用語','天氣','環保','公園','支付'
]);
export const isEverydayQuestion = question => everydayCategories.has(question.category.split(/[・·]/)[0]);
function gcd(a,b) {
 return b ? gcd(b,a%b) : a;
}
function stride(size,start) {
 while (gcd(size,start)!==1) start++;
 return start;
}
export function questionProgression(bank, counts = [5,5,5]) {
 const groups = [], positions = [];
 for (let tier = 1; tier <= 3; tier++) {
  const rows = bank.filter(question => question.tier === tier);
  const common = rows.filter(isEverydayQuestion), specialist = rows.filter(question => !isEverydayQuestion(question));
  const front = Math.ceil(counts[tier-1] / 2), back = counts[tier-1] - front;
  const parts = common.length >= front && specialist.length >= back
   ? [[common,front],[specialist,back]] : [[rows,counts[tier-1]]];
  for (const [questions,count] of parts) {
   const index = groups.length;
   groups.push({ids:questions.map(question => question.id), count, start:positions.length,
    dayStep:stride(questions.length,17), slotStep:stride(questions.length,7)});
   positions.push(...Array(count).fill(index));
  }
 }
 return {groups,positions};
}
export function progressionId(plan, day, index, retrySeed = -1) {
 const groupIndex = plan.positions[index], group = plan.groups[groupIndex], size = group.ids.length;
 const choices = Math.max(1, Math.floor((size-group.count)/group.count));
 const offset = retrySeed < 0 ? 0 : group.count + retrySeed % choices * group.count;
 const slot = (day*group.dayStep + (index-group.start+offset)*group.slotStep + groupIndex*11) % size;
 return group.ids[slot];
}

// Choose one whole disjoint block per difficulty group. Six blocks also cover
// the five questions a legacy run could have drawn from the same group.
export function secondProgressionId(plan,day,index,seen=[]){
 const group=plan.groups[plan.positions[index]];
 for(let seed=0;seed<6;seed++){
  if(Array.from({length:group.count},(_,i)=>progressionId(plan,day,group.start+i,seed)).every(id=>!seen.includes(id)))return progressionId(plan,day,index,seed);
 }
 throw Error('daily-question-pool');
}
