import {progressionRules} from './progression-rules.mjs';
import {marketRules} from './market-rules.mjs';
import {STARTER_FUNDS,SUPPORT_GIFT,GEAR,CULTURE_CARDS,STANDARD_CARDS,LEGEND_CARDS,NORMAL_CARDS,FOIL_CARDS,DRAW_PRICE,GOLD_PRICE,DRAW_SLOTS,DRAW_COLUMNS,DRAW_ROWS,NORMAL_WEIGHT,FOIL_WEIGHT,GOLD_STRIDE,WEEKEND_PASS_PRICE,WEEKEND_LIMIT,WEEKEND_REWARD_PER_ANSWER,WEEKEND_LATE_REWARD,RETRY_PRICE} from '../src/economy.js';
import {CHECKPOINT_FRAMES} from '../src/checkpoint-bonus.js';
import {LEGEND_COLLECTION_STEP,LEGEND_GAMES_STEP} from '../src/legend-cards.js';
import {additionalRoomRules,roomQuestionReferences} from './room-topic-rules.mjs';
import {TOPICS,ROOM_POOLS,ROOM_PROGRESSION,ROOM_ASYNC_WINDOW,ROOM_INTERVAL,ROOM_DURATION,ROOM_GRACE,ROOM_FEE,ROOM_FEE_RESERVE} from '../src/session-engine.js';
import {QUESTION_PLANS,BANK_VERSION} from '../src/game.js';
const json=JSON.stringify;
// Card order is significant; CSV retains it without a literal expression per card.
const packedIds=ids=>{if(ids.some(id=>id.includes(',')))throw Error('Packed card IDs cannot contain commas');return json(ids.join(','))+".split(',')";};
export function rewardRules(){
 const prefixes=CULTURE_CARDS.reduce((out,c)=>{(out[c.series]??=[]).push(c.id);return out;},{});
 const stdSeries=Object.entries(prefixes).filter(([id])=>id!=='legend');
 const seriesIdx='{'+stdSeries.map(([id],i)=>`'${id}':${i}`).join(',')+'}';
 const seriesPacked=json(stdSeries.map(([,ids])=>ids.join(',')).join('|'));
 const placeholders={
  __ROOM_TOPICS__:json(TOPICS.map(topic=>topic.id)),__ROOM_FEE__:String(ROOM_FEE),__ROOM_RESERVE__:String(ROOM_FEE_RESERVE),
  __STARTER_FUNDS__:String(STARTER_FUNDS),
  __SUPPORT_GIFT__:String(SUPPORT_GIFT),
  __WEEKEND_RATE__:String(WEEKEND_REWARD_PER_ANSWER),__WEEKEND_LATE_RATE__:String(WEEKEND_LATE_REWARD),
  __RETRY_DAYSTEP__:json(QUESTION_PLANS[BANK_VERSION].map(p=>p.dayStep)),__RETRY_SLOTSTEP__:json(QUESTION_PLANS[BANK_VERSION].map(p=>p.slotStep)),__DRAW_PRICE__:String(DRAW_PRICE),__GOLD_PRICE__:String(GOLD_PRICE),__DRAW_SLOTS__:String(DRAW_SLOTS),__GOLD_STRIDE__:String(GOLD_STRIDE),__NORMAL_SLOTS__:String(NORMAL_CARDS.length*NORMAL_WEIGHT),__NORMAL_WEIGHT__:String(NORMAL_WEIGHT),__FOIL_WEIGHT__:String(FOIL_WEIGHT),__DRAW_COLUMNS__:String(DRAW_COLUMNS),__DRAW_ROWS__:String(DRAW_ROWS),__FOIL_COUNT__:String(FOIL_CARDS.length),__PASS_PRICE__:String(WEEKEND_PASS_PRICE),__PASS_LIMIT__:String(WEEKEND_LIMIT),__RETRY_UNIT__:String(RETRY_PRICE/10),
  __GEAR_PRICE__:json(Object.fromEntries(GEAR.map(g=>[g.id,g.price]))),
  __COMMON__:packedIds(NORMAL_CARDS),__FOIL__:packedIds(FOIL_CARDS),
  __SERIES_IDX__:seriesIdx,__SERIES_PACKED__:seriesPacked,
  __LEGEND__:packedIds(LEGEND_CARDS.map(c=>c.id)),__LEGEND_ZERO__:json(Object.fromEntries(LEGEND_CARDS.map(c=>[c.id,0]))),__LEGEND_COUNT__:String(LEGEND_CARDS.length),
  __STANDARD_ZERO__:json(Object.fromEntries(STANDARD_CARDS.map(c=>[c.id,0]))),__LEGEND_COLLECTION_STEP__:String(LEGEND_COLLECTION_STEP),__LEGEND_GAMES_STEP__:String(LEGEND_GAMES_STEP),
  __FRAMES__:json([...GEAR.filter(g=>g.kind==='frame').map(g=>g.id),...CHECKPOINT_FRAMES.map(f=>f.id)]),
  __THEMES__:json(GEAR.filter(g=>g.kind==='theme').map(g=>g.id)),
  __EXITS__:json(GEAR.filter(g=>g.kind==='exit').map(g=>g.id)),
  __SPORT_REFS__:json(roomQuestionReferences(ROOM_POOLS.sport.ids)),__PLACE_REFS__:json(roomQuestionReferences(ROOM_POOLS.places.ids)),
  __SPORT_STRIDE__:String(ROOM_POOLS.sport.stride),__PLACE_STRIDE__:String(ROOM_POOLS.places.stride),
  __ASYNC_SECONDS__:String(ROOM_ASYNC_WINDOW/1000),__BANK__:BANK_VERSION,__ROOM_INTERVAL__:String(ROOM_INTERVAL),__ROOM_DURATION__:String(ROOM_DURATION/1000),__ROOM_DEADLINE__:String((ROOM_DURATION+ROOM_GRACE)/1000)
 };
 let body=marketRules()+Object.entries(ROOM_PROGRESSION).filter(([topic])=>topic==='all').map(([topic,plan])=>progressionRules('orderedRoom_'+topic,plan)).join('\n')+additionalRoomRules()+String.raw`
  // Spendable funds are independent of the immutable pure-daily prize totals.
  function rwPath(uid){return /databases/$(database)/documents/hkm_wallets/$(uid);}
  function rrPath(id){return /databases/$(database)/documents/hkm_rooms/$(id);}
  function rsPath(uid,id){return /databases/$(database)/documents/hkm_players/$(uid)/sessions/$(id);}
  function rrSession(id,uid){return /databases/$(database)/documents/hkm_rooms/$(id)/sessions/$(uid);}
  function rwReceiptPath(uid,id){return /databases/$(database)/documents/hkm_wallets/$(uid)/receipts/$(id);}
  function rwActivePath(uid,w){return w.activeKind=='room'?rrSession(w.activeRoom,uid):rsPath(uid,w.activeSession);}
  function rwChanged(w,o,keys){return w.diff(o).affectedKeys().hasOnly(keys.concat(['revision','op','item','updatedAt']));}
  function rwWeekend(){let d=today();let n=(d+4)%7;return n==0?d-1:d+(6-n+7)%7;}
  function rwRetryPrice(day){let seed=(day*48271+1013904223)%2147483647;let bucket=((seed*48271+1013904223)%2147483647)%5;return __RETRY_UNIT__*(5+bucket);}
  function rwWeekendPrice(day){let seed=(day*69621+12345)%2147483647;let bucket=((seed*48271+1013904223)%2147483647)%5;return int(__PASS_PRICE__ / 10)*(5+bucket);}
  function rwIsWeekend(){return (today()+4)%7 in [0,6];}
  function rwStdZero(){return __STANDARD_ZERO__;}
  function rwLegZero(){return __LEGEND_ZERO__;}
  function rwLegendComplete(w){return w.cards.diff(rwLegZero()).changedKeys().size()==__LEGEND_COUNT__;}
  function rwPrefixOk(w){let i=__SERIES_IDX__.get(w.prefix,-1);return w.prefix==''||(w.prefix=='legend'?rwLegendComplete(w):i>=0&&w.cards.diff(rwStdZero()).changedKeys().hasAll(__SERIES_PACKED__.split('[|]')[i].split(',')));}
  function rwOwned(w){return (w.frame=='none'||(w.frame in __FRAMES__&&w.frame in w.owned))&&(w.theme=='default'||(w.theme=='theme-legend'&&rwLegendComplete(w))||(w.theme in __THEMES__&&w.theme in w.owned))&&(w.exit=='default'||(w.exit in __EXITS__&&w.exit in w.owned))&&rwPrefixOk(w);}
  function rwCreate(w,uid){
   return w.keys().hasOnly(['uid','spent','bonus','draws','normalDraws','legendDraws','cards','owned','frame','theme','exit','prefix','pass','passUses','retryBoughtDay','retryUsedDay','retryTicketPurchases','weekendPassPurchases','practiceDay','practiceEarned','activeSession','activeKind','activeRoom','revision','op','item','receipt','createdAt','updatedAt'])
    &&w.uid==uid&&w.spent is int&&w.spent==0&&w.bonus is int&&w.bonus==__STARTER_FUNDS__&&w.draws is int&&w.draws==0&&w.get('normalDraws',0) is int&&w.get('normalDraws',0)==0&&w.get('legendDraws',0) is int&&w.get('legendDraws',0)==0&&w.cards=={}&&w.owned==[]
    &&w.frame=='none'&&w.theme=='default'&&w.exit=='default'&&w.prefix==''&&w.pass is int&&w.pass==-1&&w.passUses is int&&w.passUses==0
    &&w.retryBoughtDay is int&&w.retryBoughtDay==-1&&w.retryUsedDay is int&&w.retryUsedDay==-1
    &&w.get('retryTicketPurchases',0) is int&&w.get('retryTicketPurchases',0)==0&&w.get('weekendPassPurchases',0) is int&&w.get('weekendPassPurchases',0)==0
    &&w.practiceDay is int&&w.practiceDay==-1&&w.practiceEarned is int&&w.practiceEarned==0&&w.activeSession==''&&w.activeKind==''&&w.activeRoom==''
    &&w.revision is int&&w.revision==0&&w.op=='create'&&w.item==''&&w.receipt==''&&w.createdAt==request.time&&w.updatedAt==request.time&&exists(player(uid));
  }
  function rwReceipt(w,o,uid){
   let r=getAfter(rwReceiptPath(uid,w.receipt)).data;
   return w.receipt is string&&w.receipt.matches('^[a-f0-9-]{36}$')&&r.uid==uid&&r.op==w.op&&r.item==w.item&&r.revision==w.revision&&r.cost==w.spent-o.spent&&r.createdAt==request.time;
  }
  function rwDrawMix(n,key){return ((((n*n+1)*48271+key)%2147483647)*48271+1013904223)%2147483647;}
  function rwDrawSlot(o){
   let n=o.get('normalDraws',0);let key=(o.createdAt.toMillis()%2147483647+int(n / __DRAW_SLOTS__)*104729)%2147483647;
   let x0=n%__DRAW_COLUMNS__;let y0=int((n%__DRAW_SLOTS__) / __DRAW_COLUMNS__);
   let x1=(x0+rwDrawMix(y0,key+17))%__DRAW_COLUMNS__;let y1=(y0+rwDrawMix(x1,key+101))%__DRAW_ROWS__;
   let x2=(x1+rwDrawMix(y1,key+307))%__DRAW_COLUMNS__;let y2=(y1+rwDrawMix(x2,key+701))%__DRAW_ROWS__;
   let x3=(x2+rwDrawMix(y2,key+1201))%__DRAW_COLUMNS__;let y3=(y2+rwDrawMix(x3,key+1999))%__DRAW_ROWS__;
   return y3*__DRAW_COLUMNS__+x3;
  }
  function rwDraw(w,o,gold){
   let seed=o.createdAt.toMillis();let slot=gold?0:rwDrawSlot(o);
   let id=gold?__FOIL__[(seed+o.draws*__GOLD_STRIDE__)%__FOIL_COUNT__]:(slot<__NORMAL_SLOTS__?__COMMON__[int(slot / __NORMAL_WEIGHT__)]:__FOIL__[int((slot-__NORMAL_SLOTS__) / __FOIL_WEIGHT__)]);
   return rwChanged(w,o,['spent','draws','cards','receipt'].concat(gold?[]:['normalDraws']))&&w.item==id&&w.spent==o.spent+(gold?__GOLD_PRICE__:__DRAW_PRICE__)&&w.draws is int&&w.draws==o.draws+1
    &&(gold||(w.normalDraws is int&&w.normalDraws==o.get('normalDraws',0)+1))
    &&w.cards.diff(o.cards).affectedKeys().hasOnly([id])&&w.cards[id] is int&&w.cards[id]==o.cards.get(id,0)+1;
  }
  function rwBuy(w,o){let price=__GEAR_PRICE__[w.item];return rwChanged(w,o,['spent','owned','receipt'])&&!(w.item in o.owned)&&w.owned==o.owned.concat([w.item])&&w.spent==o.spent+price;}
  function rwLegend(w,o,uid){
   let n=o.get('legendDraws',0);let id=__LEGEND__[(o.createdAt.toMillis()%20+(n%20)*7+int(n / 20)*3)%20];
   // Existing card writes allow positive counts only. changedKeys excludes missing,
   // zero and unknown keys, and never counts cards in the hidden collection.
   let collected=o.cards.diff(rwStdZero()).changedKeys().size();
   let earned=int(collected / __LEGEND_COLLECTION_STEP__)+int(get(player(uid)).data.games / __LEGEND_GAMES_STEP__);
   return rwChanged(w,o,['cards','legendDraws','receipt'])&&n is int&&n>=0&&n<earned&&w.legendDraws is int&&w.legendDraws==n+1&&w.item==id
    &&w.cards.diff(o.cards).affectedKeys().hasOnly([id])&&w.cards[id] is int&&w.cards[id]==o.cards.get(id,0)+1;
  }
  function rwAvailable(uid,o){
   let p=get(player(uid)).data;
   return p.total+p.get('dailyRewardTotal',0)+o.bonus+o.get('supportGift',0)-o.spent;
  }
  function rwShop(w,o,uid){
   return rwReceipt(w,o,uid)&&rwAvailable(uid,o)>=w.spent-o.spent&&(
    w.op=='draw'?rwDraw(w,o,false):w.op=='gold'?rwDraw(w,o,true):w.op=='legend'?rwLegend(w,o,uid):w.op=='buy'?rwBuy(w,o):
    w.op=='equip'?(rwChanged(w,o,['frame','theme','exit','prefix','receipt'])&&w.spent==o.spent&&w.item in ['frame','theme','exit','prefix']&&rwOwned(w)):
    (w.op=='pass'&&rwChanged(w,o,['pass','passUses','spent','receipt','weekendPassPurchases'])&&w.weekendPassPurchases is int&&w.weekendPassPurchases==o.get('weekendPassPurchases',0)+1&&o.pass!=rwWeekend()&&w.pass is int&&w.pass==rwWeekend()&&w.passUses==0&&w.spent==o.spent+rwWeekendPrice(today()))
    ||(w.op=='retry-ticket'&&rwChanged(w,o,['retryBoughtDay','spent','receipt','retryTicketPurchases'])&&w.retryTicketPurchases is int&&w.retryTicketPurchases==o.get('retryTicketPurchases',0)+1&&o.get('retryBoughtDay',-1)!=today()&&w.retryBoughtDay is int&&w.retryBoughtDay==today()&&w.spent==o.spent+rwRetryPrice(today())));
  }
  function rwStart(w,o,uid){
   let r=getAfter(rwActivePath(uid,w)).data;
   return rwChanged(w,o,['activeSession','activeKind','activeRoom','passUses','bonus','retryUsedDay'])&&o.activeSession==''&&w.item==r.id&&w.activeSession==r.id&&w.activeKind==r.kind&&w.activeRoom==r.room
    &&r.startedAt==request.time&&r.uid==uid&&r.phase=='playing'&&(
     r.kind=='weekend'?(w.passUses is int&&o.get('passUses',0)<__PASS_LIMIT__&&w.passUses==o.get('passUses',0)+1&&w.bonus==o.bonus&&w.get('retryUsedDay',-1)==o.get('retryUsedDay',-1)):
     (w.get('passUses',0)==o.get('passUses',0)&&w.bonus==o.bonus&&(r.kind=='retry'?(o.get('retryBoughtDay',-1)==today()&&o.get('retryUsedDay',-1)!=today()&&w.retryUsedDay is int&&w.retryUsedDay==today()):(r.kind=='room'&&w.get('retryUsedDay',-1)==o.get('retryUsedDay',-1)))));
  }
  function rwSettle(w,o,uid){
   let r=getAfter(rwActivePath(uid,o)).data;
   let oldEarned=o.practiceDay==r.day?o.practiceEarned:0;
   let credit=r.kind=='weekend'?(r.correct<=10?r.correct*__WEEKEND_RATE__:10*__WEEKEND_RATE__+(r.correct-10)*__WEEKEND_LATE_RATE__):r.kind=='retry'?r.payout:0;
   return rwChanged(w,o,['bonus','activeSession','activeKind','activeRoom','practiceDay','practiceEarned'])
    &&o.activeSession!=''&&w.item==o.activeSession&&get(rwActivePath(uid,o)).data.phase!='finished'&&r.phase=='finished'&&r.credited==true&&r.endedAt==request.time&&r.credit==credit
    &&w.bonus==o.bonus+credit&&w.activeSession==''&&w.activeKind==''&&w.activeRoom==''
    &&(r.kind=='weekend'?(r.day>=o.practiceDay&&w.practiceDay==r.day&&w.practiceEarned==oldEarned+credit):(w.practiceDay==o.practiceDay&&w.practiceEarned==o.practiceEarned));
  }
  function rwRoomDebit(w,o,uid){
   let r=getAfter(rrPath(w.item)).data;let cost=r.entryFee+rrReserve(r);
   return rwChanged(w,o,['spent'])&&uid in r.players&&r.updatedAt==request.time&&w.spent==o.spent+cost&&rwAvailable(uid,o)>=cost
    &&(w.op=='create-room'?(r.status=='lobby'&&r.hostUid==uid&&r.createdAt==request.time):(get(rrPath(w.item)).data.status=='lobby'&&!(uid in get(rrPath(w.item)).data.players)&&(r.status=='lobby'||(r.get('feeVersion',1)==3&&r.status=='playing'&&r.players.size()==r.targetPlayers))));
  }
  function rwRoomCredit(w,o,uid){
   let before=get(rrPath(w.item)).data;let after=getAfter(rrPath(w.item)).data;
   return rwChanged(w,o,['bonus'])&&uid in before.players&&after.updatedAt==request.time&&w.bonus==o.bonus+rrCreditAmount(before,uid)
    &&(before.rebates[uid]!=after.rebates[uid]||before.refunds[uid]!=after.refunds[uid]||before.paidTo!=after.paidTo);
  }
  function rwRetire(w,o,uid){
   return rwChanged(w,o,['activeSession','activeKind','activeRoom'])&&o.activeSession!=''&&w.item==o.activeSession&&w.activeSession==''&&w.activeKind==''&&w.activeRoom==''
    &&(!(o.activeKind in ['room','weekend','retry'])||(o.activeKind=='room'&&(!exists(rrPath(o.activeRoom))||!get(rrPath(o.activeRoom)).data.keys().hasAny(['entryFee'])))||!exists(rwActivePath(uid,o))||get(rwActivePath(uid,o)).data.phase=='finished');
  }
  function rwSupportGift(w,o){
   return rwChanged(w,o,['supportGift'])&&o.get('supportGift',0)==0&&w.supportGift is int&&w.supportGift==__SUPPORT_GIFT__&&w.item=='';
  }
  function rwUpdate(w,o,uid){
   return w.updatedAt==request.time&&w.revision is int&&w.revision==o.revision+1&&w.spent is int&&w.spent>=0&&w.spent<=1000000000000&&w.bonus is int&&w.bonus>=0&&w.bonus<=1000000000000
    &&(w.op=='checkpoint'?cpWallet(w,o,uid):w.op=='chop-answer'?cpAnswerWallet(w,o,uid):w.op=='support-gift'?rwSupportGift(w,o):w.op in ['draw','gold','legend','buy','equip','pass','retry-ticket']?rwShop(w,o,uid):w.op=='market-list'?mkWalletList(w,o,uid):w.op=='market-cancel'?mkWalletCancel(w,o,uid):w.op=='market-buy'?mkWalletBuy(w,o,uid):w.op=='start-session'?rwStart(w,o,uid):w.op=='settle-session'?rwSettle(w,o,uid):w.op=='retire-extra'?rwRetire(w,o,uid):w.op in ['create-room','join-room']?rwRoomDebit(w,o,uid):w.op in ['room-prize','room-refund','room-rebate']?rwRoomCredit(w,o,uid):false);
  }
  function rwReceiptCreate(v,uid,id){
   let w=getAfter(rwPath(uid)).data;
   return id.matches('^[a-f0-9-]{36}$')&&v.keys().hasOnly(['uid','op','item','cost','revision','createdAt'])&&v.createdAt==request.time&&v.uid==uid
    &&w.receipt==id&&w.op in ['draw','gold','legend','buy','equip','pass','retry-ticket']&&v.op==w.op&&v.item==w.item&&v.revision==w.revision&&w.updatedAt==request.time&&v.cost==w.spent-get(rwPath(uid)).data.spent;
  }
  match /hkm_wallets/{uid}{
   allow get:if owner(uid);allow list,delete:if false;
   allow create:if owner(uid)&&rwCreate(request.resource.data,uid);
   allow update:if (owner(uid)&&rwUpdate(request.resource.data,resource.data,uid))||(signedPlayer()&&mkSale(request.resource.data,resource.data,uid));
   match /chopAnswerReceipts/{id}{allow get:if owner(uid);allow create:if owner(uid)&&cpAnswerReceiptCreate(request.resource.data,uid,id);allow list,update,delete:if false;}
   match /checkpointReceipts/{id}{allow get:if owner(uid);allow create:if owner(uid)&&cpReceiptCreate(request.resource.data,uid,id);allow list,update,delete:if false;}
   match /marketReceipts/{id}{allow get:if owner(uid);allow create:if owner(uid)&&mkReceiptCreate(request.resource.data,uid,id);allow list,update,delete:if false;}
   match /receipts/{id}{
    allow get:if owner(uid);allow list,update,delete:if false;
    allow create:if owner(uid)&&rwReceiptCreate(request.resource.data,uid,id);
   }
  }
  match /hkm_styles/{uid}{
   allow get:if true;allow list,delete:if false;
   allow create,update:if owner(uid)&&request.resource.data.keys().hasOnly(['uid','frame','theme','prefix','updatedAt'])
    &&request.resource.data.uid==uid&&request.resource.data.updatedAt==request.time
    &&rwOwned(getAfter(rwPath(uid)).data)&&request.resource.data.frame==getAfter(rwPath(uid)).data.frame&&request.resource.data.theme==getAfter(rwPath(uid)).data.theme&&request.resource.data.prefix==getAfter(rwPath(uid)).data.prefix;
  }

  function rsRoomQuestion(seed,index,topic){
   let refs=(topic=='sport'?__SPORT_REFS__:__PLACE_REFS__).split(',');let stride=topic=='sport'?__SPORT_STRIDE__:__PLACE_STRIDE__;
   return additionalRoomPair(int(refs[(seed*17+index*stride)%refs.size()]));
  }
  function rsRetryQuestion(r){
   let tier=int(r.index / 5);let refs=legacyPool(tier);
   let offset=5+(r.seed%int((refs.size()-5) / 5))*5;
   let slot=(r.day*__RETRY_DAYSTEP__[tier]+(offset+r.index%5)*__RETRY_SLOTSTEP__[tier]+tier*11)%refs.size();return bankQuestion(int(refs[slot]));
  }
  function rsQuestion(r){
   return r.get('questionOrderEdition',1)>=2?(r.kind=='room'?(r.topic=='all'?(r.get('questionOrderEdition',1)>=3&&r.index in [3,7]?additionalRoomQuestion(r,'photos'):orderedRoom_all(r.seed,r.index,-1)):additionalRoomQuestion(r,r.topic)):orderedQuestion(r.kind=='retry'?r.day:r.seed,r.index,r.kind=='retry'?r.seed:-1)):
    r.kind=='room'?(r.topic=='all'?question(r.seed,r.index<3?r.index:r.index<7?r.index+2:r.index+3):rsRoomQuestion(r.seed,r.index,r.topic))
    :r.kind=='retry'?rsRetryQuestion(r):question(r.seed,r.index);
  }
  function rsTimely(r){return (r.get('roomMode','live')!='async'||request.time<r.deadlineAt)&&(r.kind=='room'||r.day==today())&&request.time>=r.questionAt&&request.time<=r.questionAt+duration.value(cap()+2000,'ms');}
  function rsCreate(r,uid,id,roomId){
   let w=getAfter(rwPath(uid)).data;
   return r.keys().hasOnly(['id','uid','kind','seed','topic','room','bankVersion','day','count','phase','index','correct','timeMs','startedAt','questionAt','answerAt','endedAt','outcome','choice','halfFor','phoneFor','audienceFor','answers','seen','payout','credit','credited','reason','updatedAt','roomMode','deadlineAt','questionOrderEdition'])
    &&r.get('questionOrderEdition',1) in [1,2,3]&&r.id==id&&r.id is string&&r.id.size()<=100&&r.uid==uid&&r.bankVersion=='__BANK__'&&r.seed is int&&r.seed>=0&&r.seed<=1000000000&&r.day is int&&(roomId!=''?r.day==int((get(rrPath(roomId)).data.startedAt.toMillis()+28800000) / 86400000):r.day==today())
    &&r.count is int&&r.phase=='playing'&&r.index is int&&r.index==0&&r.correct is int&&r.correct==0&&r.timeMs is int&&r.timeMs==0&&r.startedAt==request.time&&r.updatedAt==request.time
    &&r.answerAt==null&&r.endedAt==null&&r.outcome==''&&r.choice is int&&r.choice==-1&&r.halfFor is int&&r.halfFor==-1&&r.phoneFor is int&&r.phoneFor==-1&&r.audienceFor is int&&r.audienceFor==-1
    &&r.answers=={}&&r.seen==[]&&r.payout is int&&r.payout==0&&r.credit is int&&r.credit==0&&r.credited==false&&r.reason==''
    &&w.op=='start-session'&&w.item==id&&w.activeSession==id&&w.activeKind==r.kind&&w.activeRoom==r.room&&w.updatedAt==request.time
    &&(roomId!=''?(r.kind=='room'&&r.room==roomId&&id==roomId&&r.count==10&&get(rrPath(roomId)).data.status=='playing'&&uid in get(rrPath(roomId)).data.players&&r.seed==get(rrPath(roomId)).data.seed&&r.topic==get(rrPath(roomId)).data.topic&&r.get('questionOrderEdition',1)==get(rrPath(roomId)).data.get('questionOrderEdition',1)&&(get(rrPath(roomId)).data.get('mode','live')=='async'?(r.roomMode=='async'&&r.questionAt==request.time&&r.deadlineAt==get(rrPath(roomId)).data.startedAt+duration.value(__ASYNC_SECONDS__,'s')&&request.time<r.deadlineAt):(!r.keys().hasAny(['roomMode','deadlineAt'])&&r.questionAt==get(rrPath(roomId)).data.startedAt&&request.time<get(rrPath(roomId)).data.startedAt+duration.value(__ROOM_DURATION__,'s')))):
     (!r.keys().hasAny(['roomMode','deadlineAt'])&&r.room==''&&r.topic=='all'&&r.count==15&&r.questionAt==request.time&&((r.kind=='weekend'&&id.matches('^weekend_[a-f0-9-]{36}$')&&rwIsWeekend()&&get(rwPath(uid)).data.pass==rwWeekend()&&get(rwPath(uid)).data.get('passUses',0)<__PASS_LIMIT__)||(r.kind=='retry'&&id.matches('^retry_[a-f0-9-]{36}$')&&get(rwPath(uid)).data.get('retryBoughtDay',-1)==today()&&get(rwPath(uid)).data.get('retryUsedDay',-1)!=today()))));
  }
  function rsLife(r,o){
   let changed=r.diff(o).affectedKeys();
   return rsTimely(o)&&(
    changed.hasOnly(['halfFor','updatedAt'])?(o.halfFor==-1&&r.halfFor is int&&r.halfFor==o.index):
    changed.hasOnly(['phoneFor','updatedAt'])?(o.phoneFor==-1&&r.phoneFor is int&&r.phoneFor==o.index):
    (changed.hasOnly(['audienceFor','updatedAt'])&&o.audienceFor==-1&&r.audienceFor is int&&r.audienceFor==o.index));
  }
  function rsAnswer(r,o){
   let expected=rsQuestion(o);let item=r.answers[string(o.index)];
   return r.phase=='reveal'&&r.diff(o).affectedKeys().hasOnly(['phase','correct','answerAt','updatedAt','outcome','choice','answers','seen'])
    &&r.choice is int&&r.correct is int&&r.answerAt==request.time&&r.seen==o.seen.concat([expected[0]])&&r.answers.size()==o.answers.size()+1&&r.answers.diff(o.answers).affectedKeys().hasOnly([string(o.index)])
    &&item.keys().hasOnly(['qid','choice','outcome','startedAt','answeredAt'])&&item.qid==expected[0]&&item.choice==r.choice&&item.outcome==r.outcome&&item.startedAt==o.questionAt&&item.answeredAt==request.time
    &&((r.choice>=0&&r.choice<=3&&rsTimely(o)&&r.outcome==(r.choice==expected[1]?'correct':'wrong')&&r.correct==o.correct+(r.outcome=='correct'?1:0))
     ||(r.choice==-1&&r.correct==o.correct&&((r.outcome=='walk'&&rsTimely(o))||(r.outcome=='timeout'&&((o.kind!='room'&&o.day!=today())||(o.get('roomMode','live')=='async'&&request.time>=o.deadlineAt)||request.time>=o.questionAt+duration.value(cap(),'ms'))))));
  }
  function rsAdvance(r,o){
   return o.index<o.count-1&&(o.kind=='room'?o.outcome!='walk':(o.outcome=='correct'&&o.day==today()))
    &&r.diff(o).affectedKeys().hasOnly(['phase','index','timeMs','questionAt','answerAt','outcome','choice','updatedAt'])&&r.index is int&&r.index==o.index+1
    &&r.timeMs is int&&r.timeMs==o.timeMs+elapsed(o)&&r.answerAt==null&&r.outcome==''&&r.choice==-1
    &&(o.kind=='room'&&o.get('roomMode','live')!='async'?(r.questionAt==o.questionAt+duration.value(__ROOM_INTERVAL__,'ms')&&request.time>=r.questionAt):(r.questionAt==request.time&&(o.get('roomMode','live')!='async'||request.time<o.deadlineAt)));
  }
  function rsReason(o){
   return o.kind=='room'&&o.index==o.count-1?'complete':o.correct==15?'complete':o.outcome=='correct'?(o.kind!='room'&&o.day!=today()?'timeout':'walk'):o.outcome;
  }
  function rsFinish(r,o,uid){
   let w=getAfter(rwPath(uid)).data;let reason=rsReason(o);
   return r.phase=='finished'&&r.diff(o).affectedKeys().hasOnly(['phase','timeMs','payout','reason','endedAt','updatedAt','credit','credited'])
    &&r.reason==reason&&r.timeMs is int&&r.timeMs==o.timeMs+elapsed(o)&&r.payout is int&&r.payout==(o.kind=='room'?0:reason=='wrong'?floorPrize(o.correct):prize(o.correct))
    &&get(rwPath(uid)).data.activeSession==o.id&&get(rwPath(uid)).data.activeKind==o.kind&&get(rwPath(uid)).data.activeRoom==o.room
    &&r.endedAt==request.time&&r.credit is int&&r.credit>=0&&r.credited==true&&w.op=='settle-session'&&w.item==o.id&&w.activeSession==''&&w.updatedAt==request.time
    &&(o.kind=='room'?(get(rrPath(o.room)).data.status=='playing'&&(o.get('roomMode','live')!='async'||request.time<o.deadlineAt)?(getAfter(rrPath(o.room)).data.scores[uid].finished==true&&getAfter(rrPath(o.room)).data.scores[uid].finishedAt==request.time):(get(rrPath(o.room)).data.status in ['finished','cancelled']||(o.get('roomMode','live')=='async'&&request.time>=o.deadlineAt))):true);
  }
  function rsUpdate(r,o,uid){return r.updatedAt==request.time&&((o.phase in ['playing','reveal']&&r.diff(o).affectedKeys().hasOnly(['updatedAt']))||(o.phase=='playing'?(r.phase=='playing'?rsLife(r,o):rsAnswer(r,o)):o.phase=='reveal'?(r.phase=='playing'?rsAdvance(r,o):rsFinish(r,o,uid)):false));}
  match /hkm_players/{uid}/sessions/{id}{
   allow get:if owner(uid);allow list:if owner(uid)&&request.query.limit<=60;allow delete:if false;
   allow create:if owner(uid)&&rsCreate(request.resource.data,uid,id,'');
   allow update:if owner(uid)&&rsUpdate(request.resource.data,resource.data,uid);
  }

  function rrFeeTotal(r){return r.get('feeVersion',1)==3?6000:r.get('feeVersion',1)==2?__ROOM_FEE__:30000;}
  function rrReserve(r){return r.get('feeVersion',1)==3?int(6000 / r.targetPlayers):r.get('feeVersion',1)==2?__ROOM_RESERVE__:15000;}
  function rrPlayerFee(r,uid){return r.feeShare+(r.get('feeVersion',1)==3?0:(uid==r.hostUid?rrFeeTotal(r)%r.players.size():0));}
  function rrEmpty(){return {'correct':0,'timeMs':0,'finished':false,'finishedAt':null};}
  function rrDebit(uid,id,cost,op){let w=getAfter(rwPath(uid)).data;return w.op==op&&w.item==id&&w.updatedAt==request.time&&w.spent==get(rwPath(uid)).data.spent+cost;}
  function rrCreate(v,id){
   let uid=request.auth.uid;
   return v.keys().hasOnly(['id','hostUid','hostName','players','names','topic','entryFee','pool','feeShare','rebates','refunds','seed','status','scores','winner','winnerOrder','paidTo','createdAt','startedAt','updatedAt','mode','feeVersion','targetPlayers','questionOrderEdition'])
    &&id.matches('^[A-HJ-NP-Z2-9]{8}$')&&v.id==id&&v.hostUid==uid&&v.hostName==get(player(uid)).data.displayName&&v.players==[uid]&&v.names.size()==1&&v.names.keys().hasOnly([uid])&&v.names[uid]==v.hostName&&v.scores.size()==1&&v.scores.keys().hasOnly([uid])&&v.scores[uid]==rrEmpty()
    &&v.rebates.size()==1&&v.rebates.keys().hasOnly([uid])&&v.refunds.size()==1&&v.refunds.keys().hasOnly([uid])&&v.refunds[uid]==false
    &&v.entryFee is int&&v.entryFee>=1000&&v.entryFee<=1000000&&v.pool==v.entryFee
    &&(v.feeVersion==3?(v.targetPlayers is int&&v.targetPlayers in [2,3,4]&&v.feeShare==int(6000 / v.targetPlayers)&&v.rebates[uid]==true):(v.feeVersion==2&&!('targetPlayers' in v)&&v.feeShare==0&&v.rebates[uid]==false))
    &&v.get('questionOrderEdition',1) in [1,2,3]&&v.mode=='async'&&v.topic in __ROOM_TOPICS__&&(v.topic in ['all','sport','places']||v.get('questionOrderEdition',1)>=2)&&v.seed is int&&v.seed>=0&&v.seed<=1000000000
    &&v.status=='lobby'&&v.winner==''&&v.winnerOrder==-1&&v.paidTo==''&&v.createdAt==request.time&&v.startedAt==null&&v.updatedAt==request.time
    &&rrDebit(uid,id,v.entryFee+rrReserve(v),'create-room');
  }
  function rrJoin(v,o,id){
   let uid=request.auth.uid;let auto=o.get('feeVersion',1)==3&&o.players.size()+1==o.targetPlayers;
   return o.status=='lobby'&&request.time<o.createdAt+duration.value(1,'h')&&o.players.size()<o.get('targetPlayers',4)&&!(uid in o.players)
    &&(auto?(v.diff(o).affectedKeys().hasOnly(['players','names','scores','pool','rebates','refunds','status','startedAt','feeShare','updatedAt'])&&v.status=='playing'&&v.startedAt==request.time&&v.feeShare==int(6000 / o.targetPlayers)):v.diff(o).affectedKeys().hasOnly(['players','names','scores','pool','rebates','refunds','updatedAt']))
    &&v.players==o.players.concat([uid])&&v.names.diff(o.names).affectedKeys().hasOnly([uid])&&v.names[uid]==get(player(uid)).data.displayName
    &&v.scores.diff(o.scores).affectedKeys().hasOnly([uid])&&v.scores[uid]==rrEmpty()&&v.pool==o.pool+o.entryFee
    &&v.rebates.diff(o.rebates).affectedKeys().hasOnly([uid])&&v.rebates[uid]==(o.get('feeVersion',1)==3)&&v.refunds.diff(o.refunds).affectedKeys().hasOnly([uid])&&v.refunds[uid]==false
    &&rrDebit(uid,id,o.entryFee+rrReserve(o),'join-room');
  }
  function rrReport(v,o,id){
   let uid=request.auth.uid;let r=getAfter(rrSession(id,uid)).data;let item=v.scores[uid];
   return o.status=='playing'&&(o.get('mode','live')!='async'||request.time<o.startedAt+duration.value(__ASYNC_SECONDS__,'s'))&&uid in o.players&&o.scores[uid].finished==false&&v.diff(o).affectedKeys().hasOnly(['scores','updatedAt'])&&v.scores.diff(o.scores).affectedKeys().hasOnly([uid])
    &&get(rrSession(id,uid)).data.phase!='finished'&&r.phase=='finished'&&r.endedAt==request.time&&item.keys().hasOnly(['correct','timeMs','finished','finishedAt'])&&item.finished==true&&item.correct==r.correct&&item.timeMs==r.timeMs&&item.finishedAt==request.time;
  }
  function rrBeats(a,b,ai,bi){return !b.finished||a.correct>b.correct||(a.correct==b.correct&&(a.timeMs<b.timeMs||(a.timeMs==b.timeMs&&ai<=bi)));}
  function rrWinner(v,o){
   let i=v.winnerOrder;let a=o.scores[o.players[i]];
   return i is int&&i>=0&&i<o.players.size()&&v.winner==o.players[i]&&a.finished&&rrBeats(a,o.scores[o.players[0]],i,0)
    &&rrBeats(a,o.scores[o.players[1]],i,1)&&(o.players.size()<3||rrBeats(a,o.scores[o.players[2]],i,2))&&(o.players.size()<4||rrBeats(a,o.scores[o.players[3]],i,3));
  }
  function rrAll(o){return o.scores[o.players[0]].finished&&o.scores[o.players[1]].finished&&(o.players.size()<3||o.scores[o.players[2]].finished)&&(o.players.size()<4||o.scores[o.players[3]].finished);}
  function rrNone(o){return !o.scores[o.players[0]].finished&&!o.scores[o.players[1]].finished&&(o.players.size()<3||!o.scores[o.players[2]].finished)&&(o.players.size()<4||!o.scores[o.players[3]].finished);}
  function rrCreditAmount(o,uid){
   return (o.startedAt!=null&&!o.rebates[uid]?rrReserve(o)-rrPlayerFee(o,uid):0)+(o.status=='cancelled'&&!o.refunds[uid]?o.entryFee+(o.startedAt==null?rrReserve(o):0):0)+(o.status=='finished'&&o.winner==uid&&o.paidTo==''?o.pool:0);
  }
  function rrPayment(v,o,id){
   let uid=request.auth.uid;let w=getAfter(rwPath(uid)).data;
   return uid in o.players&&v.diff(o).affectedKeys().hasOnly(['rebates','refunds','paidTo','updatedAt'])
    &&v.rebates.diff(o.rebates).affectedKeys().hasOnly([uid])&&v.refunds.diff(o.refunds).affectedKeys().hasOnly([uid])
    &&v.rebates[uid]==(o.rebates[uid]||o.startedAt!=null||o.status=='cancelled')&&v.refunds[uid]==(o.refunds[uid]||o.status=='cancelled')
    &&v.paidTo==(o.status=='finished'&&o.winner==uid&&o.paidTo==''?uid:o.paidTo)
    &&(v.rebates!=o.rebates||v.refunds!=o.refunds||v.paidTo!=o.paidTo)
    &&w.op in ['start-session','room-prize','room-refund','room-rebate']&&w.item==id&&w.updatedAt==request.time&&w.bonus==get(rwPath(uid)).data.bonus+rrCreditAmount(o,uid);
  }
  function rrUpdate(v,o,id){
   let uid=request.auth.uid;let changed=v.diff(o).affectedKeys();
   return v.updatedAt==request.time&&(
    changed.hasOnly(['players','names','scores','pool','rebates','refunds','status','startedAt','feeShare','updatedAt'])&&v.players!=o.players?rrJoin(v,o,id):
    changed.hasOnly(['status','startedAt','feeShare','updatedAt'])&&v.status=='playing'?(o.status=='lobby'&&o.get('feeVersion',1)!=3&&uid==o.hostUid&&o.players.size()>=2&&request.time<o.createdAt+duration.value(1,'h')&&v.startedAt==request.time&&v.feeShare==int(rrFeeTotal(o) / o.players.size())):
    changed.hasOnly(['status','updatedAt'])&&v.status=='cancelled'&&o.status=='lobby'?(uid==o.hostUid):
    changed.hasOnly(['scores','updatedAt'])?rrReport(v,o,id):
    o.status=='playing'&&changed.hasOnly(['status','winner','winnerOrder','updatedAt'])?(uid in o.players&&(rrAll(o)||request.time>=o.startedAt+duration.value(o.get('mode','live')=='async'?__ASYNC_SECONDS__:__ROOM_DEADLINE__,'s'))&&(v.status=='finished'?rrWinner(v,o):(v.status=='cancelled'&&v.winner==''&&v.winnerOrder==-1&&rrNone(o)))):
    rrPayment(v,o,id));
  }
  match /hkm_rooms/{id}{
   allow get:if signedPlayer();allow list:if signedPlayer()&&request.query.limit<=20&&(request.auth.uid in resource.data.players||resource.data.status=='lobby');allow delete:if false;
   allow create:if signedPlayer()&&rrCreate(request.resource.data,id);
   allow update:if signedPlayer()&&rrUpdate(request.resource.data,resource.data,id);
   match /sessions/{uid}{
    allow get:if owner(uid);allow list,delete:if false;
    allow create:if owner(uid)&&rsCreate(request.resource.data,uid,id,id);
    allow update:if owner(uid)&&rsUpdate(request.resource.data,resource.data,uid);
   }
  }
`;
 for(const [key,value]of Object.entries(placeholders))body=body.replaceAll(key,value);
 return body;
}
