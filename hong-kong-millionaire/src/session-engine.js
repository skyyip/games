import {questionProgression,progressionId} from './question-progression.js';
import {chooseVisualMode,visualSpec} from './question-view.js';
import {DAILY_FEATURE_BANKS,DAILY_FEATURE_EDITION} from './daily-feature-questions.js';
import {QUESTIONS} from './questions.js';
import {questionId,questionById,QUESTION_PLANS,QUESTION_PROGRESSION,BANK_VERSION,hkDay,dayEnd,hash,PRIZES,QUESTION_MS} from './game.js';
export const ROOM_ASYNC_HOURS=24,LEGACY_ROOM_ASYNC_HOURS=12;
export const roomAnswerHours=room=>room.answerWindowHours??LEGACY_ROOM_ASYNC_HOURS;
export const roomAnswerWindow=room=>roomAnswerHours(room)*3600000;
export const asyncRoom=run=>run?.roomMode==='async';
export const ROOM_QUESTIONS=10,ROOM_REVEAL_MS=2500,ROOM_INTERVAL=QUESTION_MS+ROOM_REVEAL_MS,ROOM_ALL_PHOTO_SLOTS=Object.freeze([3,7]);
export const TOPICS=Object.freeze([{id:'all',name:'香港綜合'},{id:'sport',name:'體育專場'},{id:'places',name:'地理與景點'},{id:'transport',name:'交通與城市規矩'},{id:'food',name:'飲食與茶記'},{id:'cantonese',name:'粵語與雙線索推理'},{id:'culture',name:'文化歷史與傳統'},{id:'nature',name:'自然郊野與天氣'},{id:'photos',name:'看圖找碴與細節辨識'}]);
const topicMatch={all:()=>true,sport:q=>/體育|奧運|賽馬|劍擊|運動/.test(q.category),places:q=>/景點|郊遊|地質|水塘|地名|圍村|文物徑|地理|山|海岸|古蹟/.test(q.category),transport:q=>/交通|港鐵|電車|鐵路|的士|小巴|巴士|渡輪|道路/.test(q.category),food:q=>/飲食|茶餐廳|茶樓|茶記|飲茶|食|餅|小吃|小食/.test(q.category),cantonese:q=>/粵語|俗語|歇後語|行話|暗號|口語|推理|廣東話|語感|一字多義|雙線索/.test(q.category),culture:q=>/歷史|文化|節慶|節日|傳統|非遺|工藝|書法|象形/.test(q.category),nature:q=>/郊|行山|自然|生態|天氣|植物|地質|山徑/.test(q.category)};
const topicQuestions=topic=>topic==='photos'?DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].photos:QUESTIONS.filter(topicMatch[topic]);
const gcd=(a,b)=>b?gcd(b,a%b):a;
export const ROOM_POOLS=Object.freeze(Object.fromEntries(TOPICS.map(t=>{const ids=topicQuestions(t.id).map(q=>q.id);let stride=7;while(gcd(stride,ids.length)!==1)stride++;return [t.id,Object.freeze({ids:Object.freeze(ids),stride})];})));
export const ROOM_PROGRESSION=Object.fromEntries(TOPICS.map(topic=>[topic.id,questionProgression(topicQuestions(topic.id),[3,4,3])]));
export function sessionQid(run,index=run.index){
 if(run.questionOrderEdition>=2){
  const photoSlot=run.kind==='room'&&run.questionOrderEdition>=3&&ROOM_ALL_PHOTO_SLOTS.includes(index);
  const plan=run.kind==='room'?ROOM_PROGRESSION[photoSlot?'photos':run.topic]:QUESTION_PROGRESSION;
  return progressionId(plan,run.kind==='retry'?run.day:run.seed,index,run.kind==='retry'?run.seed:-1);
 }
 if(run.kind==='retry'){const tier=Math.floor(index/5),pool=QUESTION_PLANS[run.bankVersion][tier],offset=5+(run.seed%Math.floor((pool.ids.length-5)/5))*5;return pool.ids[(run.day*pool.dayStep+(offset+index%5)*pool.slotStep+tier*11)%pool.ids.length];}
 if(run.kind==='room'&&run.topic==='all')return questionId(run.seed,index<3?index:index<7?index+2:index+3,run.bankVersion,1);
 if(run.kind==='room'){const pool=ROOM_POOLS[run.topic];if(!pool)throw Error('invalid-topic');return pool.ids[(run.seed*17+index*pool.stride)%pool.ids.length];}
 return questionId(run.seed,index,run.bankVersion,1);
}
export const sessionQuestion=run=>questionById(sessionQid(run));
export const sessionLimit=()=>QUESTION_MS;
export const sessionRemaining=(run,now=Date.now())=>run.phase==='playing'?Math.max(0,Math.min(run.questionAt+sessionLimit(run),run.kind==='room'?(asyncRoom(run)?run.deadlineAt:Infinity):dayEnd(run.day))-now):0;
export const sessionTerminal=(run,now=Date.now())=>run.phase==='reveal'&&(asyncRoom(run)&&now>=run.deadlineAt|| (run.kind==='room'?run.index===run.count-1||run.outcome==='walk':run.outcome!=='correct'||run.correct===15));
export const sessionSpent=run=>run.timeMs+(run.answerAt===null?0:Math.max(0,Math.min(sessionLimit(run),run.answerAt-run.questionAt)));
export function newSession({id,uid,kind,seed,topic='all',room='',roomMode,deadlineAt,questionOrderEdition=2},now=Date.now(),roomStartedAt=null){
 if(!['weekend','retry','room'].includes(kind)||!Number.isInteger(seed)||seed<0||seed>1000000000||!ROOM_POOLS[topic])throw Error('invalid-session');
 return {id,uid,kind,seed,topic,room,questionOrderEdition,...(kind==='room'&&roomMode==='async'?{roomMode,deadlineAt}:{}),bankVersion:BANK_VERSION,day:hkDay(now),count:kind==='room'?ROOM_QUESTIONS:15,phase:'playing',index:0,correct:0,timeMs:0,startedAt:now,questionAt:kind==='room'&&roomMode!=='async'?roomStartedAt:now,answerAt:null,endedAt:null,outcome:'',choice:-1,halfFor:-1,phoneFor:-1,audienceFor:-1,answers:{},seen:[],payout:0,credit:0,credited:false,reason:'',updatedAt:now};
}
export function sessionRemoved(run){if(run.halfFor!==run.index)return [];const q=sessionQuestion(run),wrong=[0,1,2,3].filter(i=>i!==q.answer),keep=wrong[hash(run.seed+q.id)%3];return wrong.filter(i=>i!==keep);}
export function sessionVotes(run){
 const q=sessionQuestion(run),removed=sessionRemoved(run),seed=hash(run.seed+q.id+'poll'),possible=[0,1,2,3].filter(i=>!removed.includes(i)),wrong=possible.filter(i=>i!==q.answer);
 const leader=seed%100<(q.tier===1?8:q.tier===2?28:48)?wrong[seed%wrong.length]:q.answer;
 const weights=[0,1,2,3].map(i=>removed.includes(i)?0:i===leader?61:10+(hash(seed+':'+i)%20)),total=weights.reduce((a,b)=>a+b),votes=weights.map(n=>Math.floor(n/total*100));
 let rest=100-votes.reduce((a,b)=>a+b);for(let i=0;rest;i=(i+1)%4)if(!removed.includes(i)){votes[i]++;rest--;}return votes;
}
export function sessionPresentation(run,now=Date.now()){const q=sessionQuestion(run),revealed=run.phase!=='playing'&&(run.kind!=='room'||!asyncRoom(run)&&now>=run.questionAt+QUESTION_MS),mode=revealed?'original':chooseVisualMode(q,run.seed,run.index);return visualSpec(q,mode);}
export function sessionReviewReady(run,room,now=Date.now()){
 if(run?.phase!=='finished')return false;
 if(run.kind!=='room')return true;
 const complete=room?.id===run.room&&(room.status==='finished'||room.status==='cancelled'||roomComplete(room));
 return complete||!asyncRoom(run)&&now>=run.questionAt+QUESTION_MS;
}
function reveal(run,choice,outcome,now){return {...run,phase:'reveal',choice,outcome,correct:run.correct+(outcome==='correct'?1:0),answerAt:now,updatedAt:now,seen:[...run.seen,sessionQid(run)],answers:{...run.answers,[run.index]:{qid:sessionQid(run),choice,outcome,startedAt:run.questionAt,answeredAt:now}}};}
export function sessionFinish(run,now=Date.now()){
 if(run.phase!=='reveal')throw Error('not-ready');
 const reason=run.kind==='room'&&run.index===run.count-1?'complete':run.correct===15?'complete':run.outcome==='correct'?(run.kind!=='room'&&run.day!==hkDay(now)?'timeout':'walk'):run.outcome;
 const payout=run.kind==='room'?0:reason==='wrong'?(run.correct>=10?60000:run.correct>=5?8000:0):run.correct?PRIZES[run.correct-1]:0;
 return {...run,phase:'finished',reason,payout,timeMs:sessionSpent(run),endedAt:now,updatedAt:now};
}
export function sessionAct(run,action,now=Date.now()){
 if(run.phase==='finished')throw Error('already-finished');
 if(run.phase==='playing'&&sessionRemaining(run,now)<=0)return reveal(run,-1,'timeout',now);
 if(asyncRoom(run)&&now>=run.deadlineAt&&run.phase==='reveal')return sessionFinish(run,now);
 if(run.kind!=='room'&&run.day!==hkDay(now))return sessionFinish(run,now);
 if(action.type==='answer'){
  if(run.phase!=='playing'||!Number.isInteger(action.choice)||action.choice<0||action.choice>3||sessionRemoved(run).includes(action.choice))throw Error('invalid-choice');
  return reveal(run,action.choice,action.choice===sessionQuestion(run).answer?'correct':'wrong',now);
 }
 if(action.type==='walk')return run.phase==='playing'?reveal(run,-1,'walk',now):sessionFinish(run,now);
 if(action.type==='timeout')throw Error('not-expired');
 if(action.type==='life'){const key={half:'halfFor',phone:'phoneFor',audience:'audienceFor'}[action.kind];if(run.phase!=='playing'||!key||run[key]!==-1)throw Error('life-used');return {...run,[key]:run.index,updatedAt:now};}
 if(action.type==='next'){
  if(run.phase!=='reveal'||sessionTerminal(run,now))throw Error('not-ready');
  const questionAt=run.kind==='room'&&!asyncRoom(run)?run.questionAt+ROOM_INTERVAL:now;if(now<questionAt)throw Error('room-wait');
  return {...run,phase:'playing',index:run.index+1,timeMs:sessionSpent(run),questionAt,answerAt:null,choice:-1,outcome:'',updatedAt:now};
 }
 if(action.type==='finish')return sessionFinish(run,now);
 throw Error('unknown-action');
}
export function roomWinner(room,sessions){return room.players.map((uid,order)=>({uid,order,run:sessions[uid]})).filter(p=>p.run?.phase==='finished').sort((a,b)=>b.run.correct-a.run.correct||a.run.timeMs-b.run.timeMs||a.order-b.order)[0]?.uid??'';}

export const ROOM_LIMIT=4,MAX_HOSTED_ROOMS=1,MAX_JOINED_ROOMS=1,ROOM_FEE=10000,ROOM_FEE_RESERVE=5000,ROOM_FEE_V3=6000,ROOM_ENTRY_MAX=1000000,ROOM_TARGET_OPTIONS=Object.freeze([2,3,4]),ROOM_DURATION=ROOM_QUESTIONS*ROOM_INTERVAL,ROOM_GRACE=30000;
export const ROOM_LOBBY_WINDOW=18*60*60*1000;
export const roomIsActive=(r,now=Date.now())=>!!r&&(r.status==='playing'||r.status==='lobby'&&(r.createdAt??0)>now-ROOM_LOBBY_WINDOW);
export const activeHostedRooms=(rooms,uid,now=Date.now())=>(rooms??[]).filter(r=>r?.hostUid===uid&&roomIsActive(r,now));
export const activeJoinedRooms=(rooms,uid,now=Date.now())=>(rooms??[]).filter(r=>r?.hostUid!==uid&&Array.isArray(r?.players)&&r.players.includes(uid)&&roomIsActive(r,now));
export const roomTargetValid=count=>Number.isInteger(count)&&count>=2&&count<=ROOM_LIMIT;
export const roomTargetPlayers=room=>roomTargetValid(room?.targetPlayers)?room.targetPlayers:ROOM_LIMIT;
export const roomFeeShare=(count,total=ROOM_FEE)=>{if(!roomTargetValid(count))throw Error('room-size');return Math.floor(total/count);};
export const roomFeeTotal=room=>room?.feeVersion===3?ROOM_FEE_V3:room?.feeVersion===2?ROOM_FEE:30000;
export const roomFeeReserve=room=>room?.feeVersion===3?roomFeeShare(roomTargetPlayers(room),ROOM_FEE_V3):room?.feeVersion===2?ROOM_FEE_RESERVE:15000;
export const roomPlayerFee=(room,uid)=>room?.feeVersion===3?roomFeeShare(roomTargetPlayers(room),ROOM_FEE_V3):roomFeeShare(room.players.length,roomFeeTotal(room))+(uid===room.hostUid?roomFeeTotal(room)%room.players.length:0);
export const roomComplete=room=>room.players.every(uid=>room.scores[uid]?.finished);
export const roomDeadline=room=>room.startedAt+(room.mode==='async'?roomAnswerWindow(room):ROOM_DURATION+ROOM_GRACE);
export const roomCanFinish=(room,now=Date.now())=>room.status==='playing'&&(roomComplete(room)||now>=roomDeadline(room));
export function roomCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',a=new Uint8Array(8);crypto.getRandomValues(a);return Array.from(a,n=>chars[n%chars.length]).join('');}
export function roomEntry(value){if(!Number.isInteger(value)||value<1000||value>ROOM_ENTRY_MAX)throw Error('invalid-entry');return value;}
