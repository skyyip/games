import {canonicalBunEvents,canonicalFishEvents} from '../src/checkpoint-receipt.js';
import {CHECKPOINT_SLOTS,V5_CHECKPOINT_KINDS,LEGACY_V4_KINDS,NEW_CHECKPOINT_KINDS,CHECKPOINT_MAX_SCORE,LEGACY_MAX_SCORE,FISH_CASH_TARGET,FISH_CARD_TARGET,CHECKPOINT_READY_MS} from '../src/checkpoint-bonus.js';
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
 const cpKinds=JSON.stringify(V5_CHECKPOINT_KINDS);
 const legacyKinds=JSON.stringify(LEGACY_V4_KINDS);
 const newCpKinds=JSON.stringify(NEW_CHECKPOINT_KINDS);
 const cpIdxMap='{'+LEGACY_V4_KINDS.map((k,i)=>`'${k}':${i}`).join(',')+'}';
 const cpMaxCsv=JSON.stringify(LEGACY_V4_KINDS.map(k=>CHECKPOINT_MAX_SCORE[k]??-1).join(','));
 const legacyMaxCsv=JSON.stringify(LEGACY_V4_KINDS.map(k=>LEGACY_MAX_SCORE[k]).join(','));
 return String.raw`
  function cpSeed(r){return (int(r.startedAt.toMillis() / 1000)+r.day)%1000003;}
  function cpIdx(k){return __CP_IDX__.get(k,-1);}
  function cpPick(r){
   return r.index in [4,9]?cpPickAtCheckpoint(r):'';
  }
  function cpPickAtCheckpoint(r){
   let ed=r.get('checkpointEdition',1);
   return ed>=6?cpWeightedPick(cpSeed(r),r.index):ed>=2?cpLegacyPick(cpSeed(r),r.index,ed):r.index==4?'lemon':'street';
  }
  function cpLegacyPick(seed,index,ed){
   let size=ed>=5?11:ed>=4?15:ed>=3?10:6;let first=seed%size;
   return (ed>=5?__CP_KINDS__:__LEGACY_KINDS__)[index==4?first:(first+1+int(seed / size)%(size-1))%size];
  }
  function cpWeightedPick(seed,index){
   let slots=${JSON.stringify(CHECKPOINT_SLOTS)};let size=slots.size();let first=seed%size;
   let weight=first<4?2:1;let start=first-first%weight;let candidate=int(seed / size)%(size-weight);
   return slots[index==4?first:candidate<start?candidate:candidate+weight];
  }
  function cpResultKey(o,kind){return o.get('checkpointEdition',1)>=4?kind+'Score':kind=='lemon'?'lemonTaps':kind=='street'?'streetSelection':kind+'Score';}
  function cpUnresolved(o,kind){return kind!=''&&o.get(kind+'StartedAt',null) is timestamp&&o.get(cpResultKey(o,kind),null)==null;}
  function cpPending(o){let ed=o.get('checkpointEdition',1);let k=cpPick(o);return o.index in [4,9]&&(ed>=4?k!='':ed>=2&&k in __NEW_CP_KINDS__)&&cpUnresolved(o,k);}
  function cpClock(r,o,kind){return r.diff(o).affectedKeys().hasOnly(['checkpointClockAt','updatedAt'])&&r.checkpointClockAt==request.time&&kind!=''&&o.get(cpResultKey(o,kind),null)==null;}
  function cpReceipt(uid,day,index){let id=string(day)+'_'+string(index);return /databases/$(database)/documents/hkm_wallets/$(uid)/checkpointReceipts/$(id);}
  function cpDuration(kind,ed){return kind=='scale'?6000:kind=='fencing'?8000:kind=='street'?(ed>=5?9000:12000):kind=='dragon'?(ed>=5?7800:ed<4?8000:10000):10000;}
  function cpMaxScore(kind,ed){let i=cpIdx(kind);return ed>=6&&kind=='fish'?${FISH_CARD_TARGET}:i<0?-1:int((ed>=5?__CP_MAX__:__LEGACY_MAX__).split(',')[i]);}
  function cpCash(kind,score,ed){
   let i=cpIdx(kind);
   return i<0||kind=='wok'?0:kind=='bun'?score*200:score>=(ed>=6&&kind=='fish'?${FISH_CASH_TARGET}:int((ed>=5?"999,999,0,999,10,1,6,6,7,999,999,999,999,999,1":ed>=4?"999,999,0,2,8,1,5,5,6,9,999,1,999,999,1":"999,999,0,3,12,1,6,7,8,12,999,999,999,999,999").split(',')[i]))?8000:0;
  }
  function cpUnlock(kind,score,owned,ed){
   let i=cpIdx(kind);
   let pair=i>=0?(ed>=5?"50:frame-lemon,2:card-street-sign,30:frame-bun,999:,12:card-curry-fishball,2:frame-scale,7:card-dimsum-cage,7:card-siu-mei,8:frame-beat,999:,4:card-lion-dance,999:,999:,8:frame-wok,2:frame-fencing":ed>=4?"36:frame-lemon,2:card-street-sign,27:frame-bun,3:card-tram-switch,10:card-curry-fishball,2:frame-scale,6:card-dimsum-cage,6:card-siu-mei,7:frame-beat,11:card-fire-dragon,4:card-lion-dance,2:frame-rainbow,2:card-star-ferry,7:frame-wok,2:frame-fencing":"999:,999:,27:frame-bun,999:,999:,999:,999:,999:,999:,12:card-fire-dragon,999:,999:,999:,999:,999:").split(',')[i].split(':'):['999',''];
   return score>=(ed>=6&&kind=='fish'?${FISH_CARD_TARGET}:int(pair[0]))&&!(pair[1] in owned)?pair[1]:'';
  }
  function cpLegacyOwned(w,o,kind,after,receipt){
   let frame=kind=='bun'&&after.bunScore>=27&&!('frame-bun' in o.owned);
   let card=kind=='dragon'&&after.dragonScore==12&&!('card-fire-dragon' in o.owned);
   return w.owned==o.owned.concat(frame?['frame-bun']:[]).concat(card?['card-fire-dragon']:[])&&receipt.frame==frame&&receipt.get('card',false)==card;
  }
  function cpRestore(o,kind,score){
   let ed=o.get('checkpointEdition',1);
   let eligible=(o.halfFor>=0&&o.halfFor<=o.index?['halfFor']:[]).concat(o.phoneFor>=0&&o.phoneFor<=o.index?['phoneFor']:[]).concat(o.audienceFor>=0&&o.audienceFor<=o.index?['audienceFor']:[]);
   let ok=ed>=5?((kind=='scale'&&score>=1)||(kind=='beat'&&score>=7)||(kind=='wok'&&score>=6)):ed>=4?((kind=='tram'&&score>=2)||(kind=='scale'&&score>=1)||(kind=='beat'&&score>=6)||(kind=='rainbow'&&score>=1)||(kind=='wok'&&score>=5)):((kind=='tram'&&score==3)||(kind=='scale'&&score==1)||(kind=='beat'&&score==8));
   return o.get('checkpointRestoredLife','')==''&&ok&&eligible.size()>0?eligible[(int(cpSeed(o) / (ed>=4?210:ed>=3?90:30))+{'tram':1,'scale':2,'beat':3,'rainbow':4,'wok':5}.get(kind,0))%eligible.size()]:'';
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
   let ed=o.get('checkpointEdition',1);let key=kind+'Score';let started=o.get(kind+'StartedAt',null);let changed=r.diff(o).affectedKeys();
   let score=r.get(key,0);let lead=ed>=7?${CHECKPOINT_READY_MS}:0;let restore=cpRestore(o,kind,score);let recPath=cpReceipt(o.uid,dailyId(o),o.index);let paid=getAfter(recPath).data;
   return o.day<=today()&&started is timestamp&&o.get(key,null)==null&&r[key] is int&&score>=0
    &&(ed>=4
     ?(changed.hasOnly([key].concat("lemonTaps,fishTimeFor,wokTimeFor,chopCash,chopBonusFrom,lionCash,lionBonusFrom,ferryShieldFrom,checkpointRestoredLife,halfFor,phoneFor,audienceFor,updatedAt".split(',')))&&changed.hasAll([key])
      &&started.toMillis()+lead+cpDuration(kind,ed)<=(o.day+1)*86400000-28800000&&score<=cpMaxScore(kind,ed)
      &&request.time>=started+duration.value(lead+(kind in ['scale','street','lion','rainbow','ferry','fencing']?0:kind=='dragon'?(ed>=5?7800:8800):10000),'ms')
      &&(kind!='street'||score<2||request.time<=started+duration.value(10000+lead,'ms'))
      &&r.get('lemonTaps',-1)==(kind=='lemon'?r.lemonScore:o.get('lemonTaps',-1))
      &&r.get('wokTimeFor',-1)==(kind=='wok'&&score>=(ed>=5?6:5)?o.index+1:o.get('wokTimeFor',-1))
      &&r.get('lionCash',0)==o.get('lionCash',0)&&r.get('lionBonusFrom',-1)==(kind=='lion'&&score>=3?o.index+1:o.get('lionBonusFrom',-1))
      &&r.get('ferryShieldFrom',-1)==(ed<5&&kind=='ferry'&&score>=1?o.index+1:o.get('ferryShieldFrom',-1)))
     :(changed.hasOnly([key,kind+'Events'].concat("fishTimeFor,chopCash,chopBonusFrom,checkpointRestoredLife,halfFor,phoneFor,audienceFor,updatedAt".split(',')))&&changed.hasAll([key,kind+'Events'])
      &&started.toMillis()+(kind=='scale'?(r[kind+'Events'].size()==1?r[kind+'Events'][0].t:6000):cpDuration(kind,ed))<=(o.day+1)*86400000-28800000
      &&request.time>=started+duration.value(kind=='scale'?0:cpDuration(kind,ed),'ms')
      &&(r[kind+'Events'].size()==0||request.time>=started+duration.value(r[kind+'Events'][r[kind+'Events'].size()-1].t,'ms'))))
    &&r.get('chopCash',0)==o.get('chopCash',0)
    &&r.get('chopBonusFrom',-1)==(kind=='chop'&&score>=(ed>=5?6:ed>=4?5:7)?o.index+1:o.get('chopBonusFrom',-1))
    &&r.get('fishTimeFor',-1)==(kind=='fish'&&score>=(ed>=6?${FISH_CASH_TARGET}:ed>=5?10:ed>=4?8:12)?o.index+1:o.get('fishTimeFor',-1))
    &&r.get('checkpointRestoredLife','')==(restore!=''?restore:o.get('checkpointRestoredLife',''))
    &&r.halfFor==(restore=='halfFor'?-1:o.halfFor)&&r.phoneFor==(restore=='phoneFor'?-1:o.phoneFor)&&r.audienceFor==(restore=='audienceFor'?-1:o.audienceFor)
    &&!exists(recPath)&&paid.kind==kind&&paid.amount==cpCash(kind,score,ed)&&paid.createdAt==request.time;
  }
  function cpNew(r,o,kind){
   let start=kind+'StartedAt';let changed=r.diff(o).affectedKeys();let ed=o.get('checkpointEdition',1);
   return (ed>=4?kind!='':ed>=2&&kind in __NEW_CP_KINDS__)
    &&(changed.hasAny([start])?(o.day==today()&&request.time.toMillis()+(ed>=7?${CHECKPOINT_READY_MS}:0)+cpDuration(kind,ed)<=(o.day+1)*86400000-28800000&&o.get(start,null)==null&&r[start]==request.time
      &&(ed>=4&&kind=='lemon'?changed.hasOnly(['lemonStartedAt','lemonTargetVersion','updatedAt'])&&changed.hasAll(['lemonTargetVersion'])&&r.lemonTargetVersion==(ed>=5?5:4):changed.hasOnly([start,'updatedAt']))):cpNewResult(r,o,kind));
  }
  function cpAnswerReceipt(uid,day,index){let id=string(day)+'_'+string(index);return /databases/$(database)/documents/hkm_wallets/$(uid)/chopAnswerReceipts/$(id);}
  function cpAnswerAmount(o){return o.get('chopScore',0)>=(o.get('checkpointEdition',1)>=5?6:o.get('checkpointEdition',1)>=4?5:7)&&o.index>=o.get('chopBonusFrom',99)&&o.index<o.get('chopBonusFrom',99)+2&&o.get('chopCash',0)<8000?4000:o.get('lionScore',0)>=3&&o.index>=o.get('lionBonusFrom',99)&&o.index<o.get('lionBonusFrom',99)+2&&o.get('lionCash',0)<12000?6000:0;}
  function cpAnswerCash(r,o){
   let amt=r.outcome=='correct'&&(o.get('chopBonusFrom',99)<=o.index||o.get('lionBonusFrom',99)<=o.index)?cpAnswerAmount(o):0;
   let recPath=amt>0?cpAnswerReceipt(o.uid,dailyId(o),o.index):null;
   let receipt=amt>0?getAfter(recPath).data:{};
   return r.get('chopCash',0)==o.get('chopCash',0)+(amt==4000?4000:0)&&r.get('lionCash',0)==o.get('lionCash',0)+(amt==6000?6000:0)
    &&(amt==0||(!exists(recPath)&&receipt.amount==amt&&receipt.createdAt==request.time));
  }
  function cpAnswerLinked(before,after,amt){
   return before.phase=='playing'&&after.phase=='reveal'&&before.index==after.index&&amt>0&&after.outcome=='correct'
    &&after.get('chopCash',0)==before.get('chopCash',0)+(amt==4000?4000:0)&&after.get('lionCash',0)==before.get('lionCash',0)+(amt==6000?6000:0)&&after.updatedAt==request.time;
  }
  function cpAnswerWallet(w,o,uid){
   let parts=w.item.split('_');let day=int(parts[0]);let index=int(parts[parts.size()-1]);let runId=parts.size()==3?parts[0]+'_2':parts[0];
   let rPath=run(uid,runId);let before=get(rPath).data;let after=getAfter(rPath).data;let recPath=cpAnswerReceipt(uid,runId,index);let receipt=getAfter(recPath).data;let amt=cpAnswerAmount(before);
   return w.item.matches('^[0-9]+(_2)?_([0-9]|1[0-4])$')&&day==today()&&before.index==index&&cpAnswerLinked(before,after,amt)&&!exists(recPath)
    &&rwChanged(w,o,['bonus'])&&w.bonus==o.bonus+amt&&receipt.amount==amt&&receipt.revision==w.revision&&receipt.createdAt==request.time;
  }
  function cpAnswerReceiptCreate(v,uid,id){
   let runId=v.get('runId',string(v.day));let rPath=run(uid,runId);let before=get(rPath).data;let after=getAfter(rPath).data;let w=getAfter(rwPath(uid)).data;let amt=cpAnswerAmount(before);
   return v.keys().hasOnly(['uid','day','runId','index','amount','qid','revision','createdAt'])&&v.uid==uid&&v.day==today()&&v.index is int&&v.index>=0&&v.index<15&&id==dailyId(before)+'_'+string(v.index)&&runId==dailyId(before)&&before.day==v.day
    &&before.index==v.index&&cpAnswerLinked(before,after,amt)&&v.qid==after.answers[string(v.index)].qid&&v.amount==amt&&v.createdAt==request.time
    &&w.op=='chop-answer'&&w.item==id&&w.updatedAt==request.time&&w.revision==v.revision;
  }
  function cpWallet(w,o,uid){
   let parts=w.item.split('_');let runId=parts.size()==3?parts[0]+'_2':parts[0];
   let rPath=run(uid,runId);let before=get(rPath).data;let after=getAfter(rPath).data;
   let recPath=cpReceipt(uid,runId,parts[parts.size()-1]);let receipt=getAfter(recPath).data;let kind=receipt.kind;let ed=before.get('checkpointEdition',1);
   let unlocked=ed>=4?cpUnlock(kind,after[kind+'Score'],o.owned,ed):'';
   return w.item.matches('^[0-9]+(_2)?_(4|9)$')&&int(parts[0])<=today()&&before.index==int(parts[parts.size()-1])&&before.get(kind+'Score',null)==null
    &&after.updatedAt==request.time&&after[kind+'Score'] is int&&receipt.createdAt==request.time&&!exists(recPath)
    &&rwChanged(w,o,['bonus','owned'])&&w.bonus==o.bonus+cpCash(kind,after[kind+'Score'],ed)
    &&receipt.amount==w.bonus-o.bonus&&receipt.revision==w.revision
    &&(ed>=4?(w.owned==o.owned.concat(unlocked!=''?[unlocked]:[])&&receipt.unlocked==unlocked):cpLegacyOwned(w,o,kind,after,receipt));
  }
  function cpReceiptCreate(v,uid,id){
   let runId=v.get('runId',string(v.day));let rPath=run(uid,runId);let before=get(rPath).data;let after=getAfter(rPath).data;let w=getAfter(rwPath(uid)).data;let ed=before.get('checkpointEdition',1);
   return v.uid==uid&&v.day<=today()&&v.index in [4,9]&&id==dailyId(before)+'_'+string(v.index)&&runId==dailyId(before)&&before.day==v.day
    &&before.index==v.index&&before.get(v.kind+'Score',null)==null&&after.updatedAt==request.time
    &&(ed>=4?(v.keys().hasOnly(['uid','day','runId','index','kind','amount','unlocked','revision','createdAt'])&&v.kind in (ed>=5?__CP_KINDS__:__LEGACY_KINDS__)&&v.unlocked is string&&v.unlocked.size()<=32)
      :(v.keys().hasOnly(['uid','day','runId','index','kind','amount','frame','card','revision','createdAt'])&&v.kind in __NEW_CP_KINDS__&&cpEvidence(after[v.kind+'Events'],v.kind,after[v.kind+'Score'],cpSeed(before))&&v.frame is bool&&v.get('card',false) is bool))
    &&v.amount==cpCash(v.kind,after[v.kind+'Score'],ed)&&v.amount is int&&v.amount>=0&&v.amount<=8000&&v.createdAt==request.time
    &&w.op=='checkpoint'&&w.item==id&&w.updatedAt==request.time&&w.revision==v.revision;
  }
`.replaceAll('__CP_KINDS__',cpKinds).replaceAll('__LEGACY_KINDS__',legacyKinds).replaceAll('__NEW_CP_KINDS__',newCpKinds).replaceAll('__CP_IDX__',cpIdxMap).replaceAll('__CP_MAX__',cpMaxCsv).replaceAll('__LEGACY_MAX__',legacyMaxCsv).replace('__FISH_EXPECTED__',fishExpected).replace('__BUN_EXPECTED__',bunExpected).replace('__DIMSUM_EXPECTED__',dimsum).replace('__CHOP_EXPECTED__',chop).replace('__BEAT0_EXPECTED__',beat[0]).replace('__BEAT1_EXPECTED__',beat[1]).replace('__BEAT2_EXPECTED__',beat[2]).replace('__DRAGON_EXPECTED__',dragon);}
