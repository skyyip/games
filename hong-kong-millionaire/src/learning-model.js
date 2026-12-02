import {QUESTIONS} from './questions.js';
import {questionById,questionFor,newRun,hkDay,hash} from './game.js';
import {DAILY_FEATURE_BANKS,DAILY_FEATURE_QUESTIONS} from './daily-feature-questions.js';
export function learningTopic(q){
 if(q.learningTopic)return q.learningTopic;
 if(q.choiceImages)return '視覺觀察';
 const c=q.category;
 if(/書法|象形|篆|楷|隸|字源|筆畫/.test(c))return '書法與象形文字';
 if(/俗語|歇後語|粵語|行話|推理|暗號|口語/.test(c))return '粵語與生活暗號';
 if(/郊|山徑|遠足|行山|地質|濕地|生態|紅樹|自然|海岸|植物/.test(c))return '自然與郊野';
 if(/交通|港鐵|電車|的士|渡輪|路牌|道路|巴士/.test(c))return '交通與城市規矩';
 if(/地名|地理|景點|街道|文物徑|建築|古蹟|老店|街區|圍村/.test(c))return '地理與地方故事';
 if(/食|飲|茶樓|小吃|糖水|茶記|水吧/.test(c))return '飲食與茶記';
 if(/體育|運動|奧運|劍擊|賽馬/.test(c))return '體育與運動';
 if(/節|傳統|非遺|文化|工藝|習俗|戲曲|歷史/.test(c))return '香港文化與歷史';
 return '香港生活常識';
}
export const learningRunKey=r=>(r.kind??'daily')+':'+(r.id??r.day)+':'+(r.room??'');
export function weaknessSummary(runs,uid){
 const seen=new Set(),topics=new Map();let attempts=0,games=0;
 for(const r of runs){
  if(r?.uid!==uid||r.phase!=='finished'||r.kind&&!['daily','retry','weekend','room'].includes(r.kind)||seen.has(learningRunKey(r)))continue;seen.add(learningRunKey(r));games++;
  for(const answer of Object.values(r.answers??{})){
   const q=questionById(answer.qid);
   if(!q||!['correct','wrong'].includes(answer.outcome)||!Number.isInteger(answer.choice)||answer.choice<0||answer.choice>3||(answer.choice===q.answer)!==(answer.outcome==='correct'))continue;
   const topic=learningTopic(q),row=topics.get(topic)??{topic,attempts:0,correct:0,misses:0,wrongIds:[]};
   row.attempts++;attempts++;if(answer.outcome==='correct')row.correct++;else{row.misses++;if(!row.wrongIds.includes(q.id))row.wrongIds.push(q.id);}topics.set(topic,row);
  }
 }
 const rows=[...topics.values()].map(r=>({...r,accuracy:r.correct/r.attempts})).sort((a,b)=>a.accuracy-b.accuracy||b.attempts-a.attempts||a.topic.localeCompare(b.topic,'zh-HK'));
 const comparable=rows.filter(r=>r.attempts>=3),weakest=comparable[0];
 return {rows,games,attempts,comparable:comparable.length,weakest:weakest?.misses>=2?weakest:null};
}
export function reservedDailyQuestions(day,uid){
 const reserved=new Set(),base=newRun(day,day*86400000,uid);
 for(const edition of [null,...Object.keys(DAILY_FEATURE_BANKS)])for(let index=0;index<15;index++){
  const run={...base,index,...(edition?{dailyFeatures:true,dailyFeatureEdition:Number(edition)}:{})};reserved.add(questionFor(run).id);
 }
 return reserved;
}
export function revengeQuestions(topic,{day=hkDay(),uid,run,count=3}={}){
 const reserved=reservedDailyQuestions(day,uid);for(const a of Object.values(run?.answers??{}))reserved.add(a.qid);
 return [...QUESTIONS,...DAILY_FEATURE_QUESTIONS].filter(q=>learningTopic(q)===topic&&!reserved.has(q.id))
  .sort((a,b)=>hash(uid+':'+day+':'+learningRunKey(run??{})+':'+a.id)-hash(uid+':'+day+':'+learningRunKey(run??{})+':'+b.id)||a.id.localeCompare(b.id)).slice(0,count);
}
