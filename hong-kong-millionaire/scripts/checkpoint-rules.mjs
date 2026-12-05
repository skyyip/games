import {canonicalBunEvents,canonicalFishEvents} from '../src/checkpoint-receipt.js';
// Reward authorization is intentionally separate from client animation replay.
// Rules enforce deterministic offers, bounded score evidence, restoration and atomic
// immutable receipts. Client-only input is neither human attestation nor bot proof.
export function checkpointRules(){
 const fishExpected=Array.from({length:12},(_,i)=>`(score>${i}?${JSON.stringify(canonicalFishEvents(i+1).slice(-1))}:[])`).join('.concat(')+')'.repeat(11);
 const thresholds=[1,4,13,14,17,26,27,30,39];
 const bunExpected=thresholds.map((score,i)=>{
  const previous=i?canonicalBunEvents(0,thresholds[i-1]).length:0;
  const chunk=canonicalBunEvents(0,score).slice(previous).map(e=>e.type==='lane'?`{'t':${e.t},'type':'lane','lane':(seed+${[2499,4999,7499].indexOf(e.t)+1})%3}`:JSON.stringify(e));
  return `(score>=${score}?[${chunk.join(',')}]:[])`;
 }).join('.concat(')+')'.repeat(8);
 const prefix=(length,event)=>Array.from({length},(_,i)=>`(score>${i}?[${event(i)}]:[])`).join('.concat(')+')'.repeat(length-1);
 const x=i=>`(25+(seed*31+${i*19+i*i*6})%51)`;
 const dimsum=prefix(8,i=>`{'t':${1380+i*1100},'type':'tray','x':${x(i)}}`)+".concat(score<8?[{'t':score>0?1401+(score-1)*1100:0,'type':'tray','x':0}]:[])";
 const chop=prefix(7,i=>`{'t':${i*1000}+${x(i)}*5,'type':'cut'}`);
 const beat=[0,1,2].map(p=>prefix(8,n=>{const id=Array.from({length:12},(_,i)=>i).filter(i=>i%3!==p)[n];return JSON.stringify({t:2350+id*650,type:'paper',id});}));
 const dragon=prefix(12,i=>JSON.stringify({t:i*100,type:'incense',id:i}));
 return String.raw`
  function cpSeed(r){return (int(r.startedAt.toMillis() / 1000)+r.day)%1000003;}
  function cpPick(r){
   let seed=cpSeed(r);let size=r.get('checkpointEdition',1)>=3?10:6;let first=seed%size;let second=(first+1+int(seed / size)%(size-1))%size;
   return r.index in [4,9]?(r.get('checkpointEdition',1)>=2?['lemon','street','bun','tram','fish','scale','dimsum','chop','beat','dragon'][r.index==4?first:second]:r.index==4?'lemon':'street'):'';
  }
  function cpUnresolved(o,kind){return kind!=''&&o.get(kind+'StartedAt',null) is timestamp&&o.get(kind=='lemon'?'lemonTaps':kind=='street'?'streetSelection':kind+'Score',null)==null;}
  function cpPending(o){return o.index in [4,9]&&o.get('checkpointEdition',1)>=2&&cpPick(o) in ['bun','tram','fish','scale','dimsum','chop','beat','dragon']&&cpUnresolved(o,cpPick(o));}
  function cpClock(r,o,kind){return r.diff(o).affectedKeys().hasOnly(['checkpointClockAt','updatedAt'])&&r.checkpointClockAt==request.time&&kind in ['lemon','street','bun','tram','fish','scale','dimsum','chop','beat','dragon']&&o.get(kind=='lemon'?'lemonTaps':kind=='street'?'streetSelection':kind+'Score',null)==null;}
  function cpReceipt(uid,day,index){let id=string(day)+'_'+string(index);return /databases/$(database)/documents/hkm_wallets/$(uid)/checkpointReceipts/$(id);}
  function cpDuration(kind){return kind=='scale'?6000:kind=='dragon'?8000:10000;}
  function cpCash(kind,score){return kind=='bun'?score*200:((kind=='tram'&&score==3)||(kind=='fish'&&score==12)||(kind=='scale'&&score==1)||(kind=='dimsum'&&score>=6)||(kind=='chop'&&score==7)||(kind=='beat'&&score==8)||(kind=='dragon'&&score==12))?8000:0;}
  function cpRestore(o,kind,score){
   let eligible=(o.halfFor>=0&&o.halfFor<=o.index?['halfFor']:[]).concat(o.phoneFor>=0&&o.phoneFor<=o.index?['phoneFor']:[]).concat(o.audienceFor>=0&&o.audienceFor<=o.index?['audienceFor']:[]);
   return o.get('checkpointRestoredLife','')==''&&((kind=='tram'&&score==3)||(kind=='scale'&&score==1)||(kind=='beat'&&score==8))&&eligible.size()>0?eligible[(int(cpSeed(o) / (o.get('checkpointEdition',1)>=3?90:30))+(kind=='tram'?1:kind=='scale'?2:3))%eligible.size()]:'';
  }
  function cpEvent(e,kind){
   return e is map&&e.t is int&&e.t>=0&&e.t<(kind=='scale'?6000:10000)
    &&(kind=='bun'?(e.type=='climb'?e.keys().hasOnly(['t','type']):e.type=='lane'&&e.keys().hasOnly(['t','type','lane'])&&e.lane in [0,1,2]):kind=='tram'?e.type=='switch'&&e.keys().hasOnly(['t','type','lane'])&&e.lane in [0,1]:kind=='fish'?e.type=='pick'&&e.keys().hasOnly(['t','type','id'])&&e.id is int&&e.id>=0&&e.id<20:e.type=='stop'&&e.keys().hasOnly(['t','type']));
  }
  function cpFish(events,score){return score>=0&&score<=12&&events==__FISH_EXPECTED__;}
  function cpBun(events,score,seed){return score in [0,1,4,13,14,17,26,27,30,39]&&events==__BUN_EXPECTED__;}
  function cpTram(events,score,seed){
   return events.size()==3&&events[0].t==2999&&events[1].t==5999&&events[2].t==8999
    &&cpEvent(events[0],'tram')&&cpEvent(events[1],'tram')&&cpEvent(events[2],'tram')
    &&score==(events[0].lane==(seed*31)%2?1:0)+(events[1].lane==(seed*31+25)%2?1:0)+(events[2].lane==(seed*31+62)%2?1:0);
  }
  function cpScale(events,score,seed){
   let n=events.size();let stop=n==1?events[0].t:0;let angle=stop<=3000?-90+stop*0.06:270-stop*0.06;let target=-45+(seed*31)%91;
   return n<=1&&(n==0||cpEvent(events[0],'scale'))&&score in [0,1]&&(score==0?(n==0||angle-target>12||target-angle>12):n==1&&angle-target<=12&&target-angle<=12);
  }
  function cpWaveTwo(events,kind,score,seed){return score>=0&&(kind=='dimsum'?score<=8&&events==__DIMSUM_EXPECTED__:kind=='chop'?score<=7&&events==__CHOP_EXPECTED__:kind=='beat'?score<=8&&events==(seed%3==0?__BEAT0_EXPECTED__:seed%3==1?__BEAT1_EXPECTED__:__BEAT2_EXPECTED__):score<=12&&events==__DRAGON_EXPECTED__);}
  function cpEvidence(events,kind,score,seed){return events is list&&(kind=='bun'?cpBun(events,score,seed):kind=='tram'?cpTram(events,score,seed):kind=='fish'?cpFish(events,score):kind=='scale'?cpScale(events,score,seed):cpWaveTwo(events,kind,score,seed));}
  function cpNewResult(r,o,kind){
   let key=kind+'Score';let events=kind+'Events';let started=o.get(kind+'StartedAt',null);let changed=r.diff(o).affectedKeys();
   let score=r.get(key,0);let restore=cpRestore(o,kind,score);
   let paid=getAfter(cpReceipt(o.uid,dailyId(o),o.index)).data;
   return changed.hasOnly([key,events,'fishTimeFor','chopCash','chopBonusFrom','checkpointRestoredLife','halfFor','phoneFor','audienceFor','updatedAt'])&&changed.hasAll([key,events])
    &&o.day<=today()&&started is timestamp&&started.toMillis()+(kind=='scale'?(r[events].size()==1?r[events][0].t:6000):cpDuration(kind))<=(o.day+1)*86400000-28800000&&o.get(key,null)==null&&r[key] is int&&r[key]>=0&&request.time>=started+duration.value(kind=='scale'?0:cpDuration(kind),'ms')
    &&(r[events].size()==0||request.time>=started+duration.value(r[events][r[events].size()-1].t,'ms'))
    &&r.get('chopCash',0)==o.get('chopCash',0)
    &&r.get('chopBonusFrom',-1)==(kind=='chop'&&score==7?o.index+1:o.get('chopBonusFrom',-1))
    &&r.get('fishTimeFor',-1)==(kind=='fish'&&score==12?o.index+1:o.get('fishTimeFor',-1))
    &&r.get('checkpointRestoredLife','')==(restore!=''?restore:o.get('checkpointRestoredLife',''))
    &&r.halfFor==(restore=='halfFor'?-1:o.halfFor)&&r.phoneFor==(restore=='phoneFor'?-1:o.phoneFor)&&r.audienceFor==(restore=='audienceFor'?-1:o.audienceFor)
    &&!exists(cpReceipt(o.uid,dailyId(o),o.index))&&paid.kind==kind&&paid.amount==cpCash(kind,score)&&paid.createdAt==request.time;
  }
  function cpNew(r,o,kind){
   let start=kind+'StartedAt';let changed=r.diff(o).affectedKeys();
   return o.get('checkpointEdition',1)>=2&&kind in ['bun','tram','fish','scale','dimsum','chop','beat','dragon']
    &&(changed.hasOnly([start,'updatedAt'])&&changed.hasAny([start])&&o.day==today()&&request.time.toMillis()+cpDuration(kind)<=(o.day+1)*86400000-28800000&&o.get(start,null)==null&&r[start]==request.time||cpNewResult(r,o,kind));
  }
  function cpAnswerReceipt(uid,day,index){let id=string(day)+'_'+string(index);return /databases/$(database)/documents/hkm_wallets/$(uid)/chopAnswerReceipts/$(id);}
  function cpAnswerEligible(o){return o.get('chopScore',0)==7&&o.index>=o.get('chopBonusFrom',99)&&o.index<o.get('chopBonusFrom',99)+2&&o.get('chopCash',0)<8000;}
  function cpAnswerCash(r,o){
   let boosted=cpAnswerEligible(o)&&r.outcome=='correct';
   let receipt=boosted?getAfter(cpAnswerReceipt(o.uid,dailyId(o),o.index)).data:{};
   return r.get('chopCash',0)==o.get('chopCash',0)+(boosted?4000:0)&&(!boosted||!exists(cpAnswerReceipt(o.uid,dailyId(o),o.index))&&receipt.amount==4000&&receipt.createdAt==request.time);
  }
  function cpAnswerLinked(before,after){return before.phase=='playing'&&after.phase=='reveal'&&before.index==after.index&&cpAnswerEligible(before)&&after.outcome=='correct'&&after.get('chopCash',0)==before.get('chopCash',0)+4000&&after.updatedAt==request.time;}
  function cpAnswerWallet(w,o,uid){
   let parts=w.item.split('_');let day=int(parts[0]);let index=int(parts[parts.size()-1]);let runId=parts.size()==3?parts[0]+'_2':parts[0];
   let before=get(run(uid,runId)).data;let after=getAfter(run(uid,runId)).data;let receipt=getAfter(cpAnswerReceipt(uid,runId,index)).data;
   return w.item.matches('^[0-9]+(_2)?_([0-9]|1[0-4])$')&&day==today()&&before.index==index&&cpAnswerLinked(before,after)&&!exists(cpAnswerReceipt(uid,runId,index))
    &&rwChanged(w,o,['bonus'])&&w.bonus==o.bonus+4000&&receipt.amount==4000&&receipt.revision==w.revision&&receipt.createdAt==request.time;
  }
  function cpAnswerReceiptCreate(v,uid,id){
   let before=get(run(uid,v.get('runId',string(v.day)))).data;let after=getAfter(run(uid,v.get('runId',string(v.day)))).data;let w=getAfter(rwPath(uid)).data;
   return v.keys().hasOnly(['uid','day','runId','index','amount','qid','revision','createdAt'])&&v.uid==uid&&v.day==today()&&v.index is int&&v.index>=0&&v.index<15&&id==dailyId(before)+'_'+string(v.index)&&v.get('runId',string(v.day))==dailyId(before)&&before.day==v.day
    &&before.index==v.index&&cpAnswerLinked(before,after)&&v.qid==after.answers[string(v.index)].qid&&v.amount==4000&&v.createdAt==request.time
    &&w.op=='chop-answer'&&w.item==id&&w.updatedAt==request.time&&w.revision==v.revision;
  }
  function cpWallet(w,o,uid){
   let parts=w.item.split('_');let day=int(parts[0]);let index=int(parts[parts.size()-1]);let runId=parts.size()==3?parts[0]+'_2':parts[0];
   let before=get(run(uid,runId)).data;let after=getAfter(run(uid,runId)).data;
   let receipt=getAfter(cpReceipt(uid,runId,index)).data;let kind=receipt.kind;
   let frame=kind=='bun'&&after.bunScore>=27&&!('frame-bun' in o.owned);
   let card=kind=='dragon'&&after.dragonScore==12&&!('card-fire-dragon' in o.owned);
   return w.item.matches('^[0-9]+(_2)?_(4|9)$')&&day<=today()&&before.index==index&&before.get(kind+'Score',null)==null
    &&after.updatedAt==request.time&&after[kind+'Score'] is int&&receipt.createdAt==request.time&&!exists(cpReceipt(uid,runId,index))
    &&rwChanged(w,o,['bonus','owned'])&&w.bonus==o.bonus+cpCash(kind,after[kind+'Score'])&&w.owned==o.owned.concat(frame?['frame-bun']:[]).concat(card?['card-fire-dragon']:[])
    &&receipt.amount==w.bonus-o.bonus&&receipt.frame==frame&&receipt.get('card',false)==card&&receipt.revision==w.revision;
  }
  function cpReceiptCreate(v,uid,id){
   let before=get(run(uid,v.get('runId',string(v.day)))).data;let after=getAfter(run(uid,v.get('runId',string(v.day)))).data;let w=getAfter(rwPath(uid)).data;
   return v.keys().hasOnly(['uid','day','runId','index','kind','amount','frame','card','revision','createdAt'])&&v.uid==uid&&v.day<=today()&&v.index in [4,9]&&id==dailyId(before)+'_'+string(v.index)&&v.get('runId',string(v.day))==dailyId(before)&&before.day==v.day
    &&v.kind in ['bun','tram','fish','scale','dimsum','chop','beat','dragon']&&cpEvidence(after[v.kind+'Events'],v.kind,after[v.kind+'Score'],cpSeed(before))&&before.index==v.index&&before.get(v.kind+'Score',null)==null&&after.updatedAt==request.time
    &&v.amount==cpCash(v.kind,after[v.kind+'Score'])&&v.amount is int&&v.amount>=0&&v.amount<=8000&&v.frame is bool&&v.get('card',false) is bool&&v.createdAt==request.time
    &&w.op=='checkpoint'&&w.item==id&&w.updatedAt==request.time&&w.revision==v.revision;
  }
`.replace('__FISH_EXPECTED__',fishExpected).replace('__BUN_EXPECTED__',bunExpected).replace('__DIMSUM_EXPECTED__',dimsum).replace('__CHOP_EXPECTED__',chop).replace('__BEAT0_EXPECTED__',beat[0]).replace('__BEAT1_EXPECTED__',beat[1]).replace('__BEAT2_EXPECTED__',beat[2]).replace('__DRAGON_EXPECTED__',dragon);}
