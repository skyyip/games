import {checkpointRules} from './checkpoint-rules.mjs';
import {FESTIVALS,FESTIVAL_WINDOWS} from '../src/calendar-features.js';
import {progressionRules,progressionBankRules} from './progression-rules.mjs';
import {DAILY_FEATURE_QUESTIONS,DAILY_FEATURE_BANKS,DAILY_FEATURE_EDITION,SOLSTICE_QUESTION} from '../src/daily-feature-questions.js';
import {ATTENDANCE_TARGET,ATTENDANCE_PRIZE,EGG_INTERVAL,EGG_START_DAY,EGG_PRIZE,EGG_EDITION,HARD_EGG_QUESTIONS,HK_2026_EGG_QUESTIONS} from '../src/daily-extras.js';
import {CHECK_IN_PRIZE} from '../src/attendance.js';
import {rewardRules} from './reward-rules.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {QUESTIONS} from '../src/questions.js';
import {PRIZES,BANK_VERSION,QUESTION_PROGRESSION,QUESTION_MS} from '../src/game.js';
import {LEMON_RULES,STREET_WIN,CHECKPOINT_EDITION,FISH_BONUS_MS} from '../src/checkpoint-bonus.js';
import {COLLECTIONS as C} from '../src/schema.js';
const json=JSON.stringify;
const eggBank=questions=>json(questions.map(egg=>egg.index+':'+egg.answer).join(','));
const lemonVersions=json(Object.keys(LEMON_RULES).map(Number).filter(v=>v<4));
const lemonField=key=>json([0,...Object.values(LEMON_RULES).map(rule=>rule[key])]);
const featurePairs=rows=>rows.map(q=>[q.id,q.answer]);
const featurePairRows=[],featurePairSlots=new Map(),featureBankRows=[],featureBankSlots=new Map();
const intern=(rows,slots,value)=>{if(!slots.has(value)){slots.set(value,rows.length);rows.push(value);}return slots.get(value);};
const featureBank=rows=>rows.map(q=>intern(featurePairRows,featurePairSlots,q.id+':'+q.answer)).join(',');
const solsticePair=json(featurePairs([SOLSTICE_QUESTION])[0]);
const festivalCsv=json(';'+Object.entries(FESTIVAL_WINDOWS).map(([day,id])=>day+':'+id).join(';')+';');
const featurePlan=(edition)=>{
 const {photos,colloquial,seasons,micro}=DAILY_FEATURE_BANKS[edition];
 return [photos.map(q=>q.index).join(','),featureBank(photos),featureBank(colloquial),seasons.map(featureBank),featureBank(micro),[photos.map((q,i)=>{for(let n=1;n<photos.length;n++){const slot=(i+n)%photos.length;if(photos[slot].index!==q.index&&(edition>=15?!photos[slot].rareVisual&&!photos[slot].category.includes('雙胞胎'):(edition<14||!photos[slot].category.includes('雙胞胎')||q.category.includes('雙胞胎'))))return slot;}throw Error('Missing different photo stage');}).join(','),featureBank(DAILY_FEATURE_BANKS[edition].reasoning??[])]];
};
const featureEditions=Object.keys(DAILY_FEATURE_BANKS).map(Number);
// Packed tables retain active editions (>=19) while sharing repeated rows.
if(featureEditions.some((edition,index)=>edition!==index+1))throw Error('Featured editions must remain contiguous');
const activeFeatureEditions=featureEditions.filter(edition=>edition>=19);
const featurePlans=activeFeatureEditions.map(edition=>{
 const [indexes,photos,colloquial,seasons,micro,extras]=featurePlan(edition);
 return [indexes,photos,colloquial,...seasons,micro,...extras].map(value=>intern(featureBankRows,featureBankSlots,value)).join(',');
}).join(';');
// Round two advances within the same subject bank and photo difficulty slot.
const nextFeaturePlans=activeFeatureEditions.map(edition=>{
 const nextFeature=new Map(),bank=DAILY_FEATURE_BANKS[edition];
 for(const rows of [bank.photos,bank.colloquial,...bank.seasons,bank.micro,bank.reasoning]){
  for(const q of rows){const peers=q.choiceImages?rows.filter(row=>row.index===q.index):rows;const next=peers[(peers.indexOf(q)+1)%peers.length];nextFeature.set(q.id+':'+q.answer,next.id+':'+next.answer);}
 }
 return featurePairRows.map(pair=>featurePairSlots.get(nextFeature.get(pair)??pair)).join(',');
}).join('|');
const allPhotoIndexes=[...new Set(featureEditions.flatMap(e=>DAILY_FEATURE_BANKS[e].photos.map(q=>q.index)))].sort((a,b)=>a-b);
if(allPhotoIndexes.some(i=>[3,7,12,13].includes(i)))throw Error('Photo indexes must not overlap special featured slots');
const photoIndexList=json(allPhotoIndexes);
const uniformSlotStep=new Set(QUESTION_PROGRESSION.groups.map(g=>g.slotStep)).size===1?QUESTION_PROGRESSION.groups[0].slotStep:null;
const uniformDayStep=new Set(QUESTION_PROGRESSION.groups.map(g=>g.dayStep)).size===1?QUESTION_PROGRESSION.groups[0].dayStep:null;
if(uniformSlotStep===null||uniformDayStep===null)throw Error('Expected uniform progression steps');
const progressionCounts=QUESTION_PROGRESSION.groups.map(group=>group.count);
let source=`rules_version = '2';
service cloud.firestore {
 match /databases/{database}/documents {
  function signedPlayer() { return request.auth != null && request.auth.token.get('firebase',{}).get('sign_in_provider','custom') != 'anonymous'; }
  function owner(uid) { return signedPlayer() && request.auth.uid == uid; }
  function today() { return int((request.time.toMillis()+28800000) / 86400000); }
  function seasonNow() { let t=request.time+duration.value(8,'h'); return string(t.year())+'-'+(t.month()<10?'0':'')+string(t.month()); }
  function player(uid) { return /databases/$(database)/documents/${C.players}/$(uid); }
  function run(uid,day) { let id=string(day); return /databases/$(database)/documents/${C.players}/$(uid)/runs/$(id); }
  function dailyId(r){return string(r.day)+(r.get('dailyRound',1)==2?'_2':'');}
  function activeDailyId(p){return p.get('activeRunId',null)==null?string(p.activeDay):p.activeRunId;}
  function settledDailyId(p){return p.get('lastSettledRunId',null)==null?string(p.lastSettledDay):p.lastSettledRunId;}
  function result(uid,day) { let id=uid+'_'+string(day); return /databases/$(database)/documents/${C.results}/$(id); }
  function rank(uid) { return /databases/$(database)/documents/${C.rankings}/$(uid); }
  function season(uid,s) { let id=uid+'_'+s; return /databases/$(database)/documents/${C.seasons}/$(id); }
${progressionBankRules()}
${progressionRules('orderedQuestion',QUESTION_PROGRESSION)}
  function regularDailyQuestion(r) {
   return r.get('dailyRound',1)==2?secondOrderedQuestion(r):orderedQuestion(r.day,r.index,-1);
  }
  function secondBlockClear(rows,sz,off,count,seen){
   return !(rows[off%sz].split(':')[0] in seen)
    && !(rows[(off+${uniformSlotStep})%sz].split(':')[0] in seen)
    && (count==2 || !(rows[(off+${uniformSlotStep*2})%sz].split(':')[0] in seen));
  }
  function secondOrderedQuestion(r){
   let group=${json(QUESTION_PROGRESSION.positions)}[r.index];let rows=progressionRows(group);let sz=rows.size();
   let count=${json(progressionCounts)}[group];let start=${json(QUESTION_PROGRESSION.groups.map(g=>g.start))}[group];
   let base=(r.day*${uniformDayStep}+group*11)%sz;let cs=count*${uniformSlotStep};let seen=r.firstSeen;
   let seed=secondBlockClear(rows,sz,base+cs,count,seen)?0:secondBlockClear(rows,sz,base+2*cs,count,seen)?1:secondBlockClear(rows,sz,base+3*cs,count,seen)?2:secondBlockClear(rows,sz,base+4*cs,count,seen)?3:secondBlockClear(rows,sz,base+5*cs,count,seen)?4:5;
   let pair=rows[(base+(r.index-start)*${uniformSlotStep}+(seed+1)*cs)%sz].split(':');
   return [pair[0],int(pair[1])];
  }
  function featureRow(row){let pair=${json(featurePairRows.join(','))}.split(',')[row].split(':');return [pair[0],int(pair[1])];}
  function secondFeaturePair(r,row){
   let next=${json(nextFeaturePlans)}.split('[|]')[r.dailyFeatureEdition>=20?1:0].split(',');let first=int(next[row]);
   return featureRow(featureRow(first)[0] in r.firstSeen?int(next[first]):first);
  }
  function featurePair(r,bank,slot){let row=int(bank.split(',')[slot]);return r.get('dailyRound',1)==2?secondFeaturePair(r,row):featureRow(row);}
  function featuredModPair(r,bank,num){let rows=bank.split(',');let row=int(rows[num%rows.size()]);return r.get('dailyRound',1)==2?secondFeaturePair(r,row):featureRow(row);}
  function fallbackFeature(r,bank){let rows=bank.split(',');let first=int(rows[0]);return featureRow(featureRow(first)[0] in r.firstSeen?int(rows[1]):first);}
  function festivalIndex(day){let hit=${festivalCsv}.split(';'+string(day)+':');return hit.size()==2?int(hit[1].split(';')[0]):-1;}
  function featuredPlanRow(r,slot){
   let edition=r.get('dailyFeatureEdition',1);
   let plan=${json(featurePlans)}.split(';')[edition>=20?1:0].split(',');
   let banks=${json(featureBankRows.join('|'))}.split('[|]');
   return slot>=0?banks[int(plan[slot])]:[banks[int(plan[0])],banks[int(plan[1])],banks[int(plan[8])]];
  }
  function featuredSolsticeOrSeason(r,edition){
   let date=r.startedAt+duration.value(8,'h');
   let seasonal=featuredPlanRow(r,3+int((date.month()%12) / 3));
   return date.month()==12&&date.day()>=(edition>=14?17:20)&&date.day()<=23?(r.get('dailyRound',1)==2?fallbackFeature(r,seasonal):${solsticePair}):featuredModPair(r,seasonal,int(r.day / 4));
  }
  function featuredIndex7(r){
   let edition=r.get('dailyFeatureEdition',1);
   let fest=edition>=14?festivalIndex(r.day):-1;
   return fest>=0?(r.get('dailyRound',1)==2?fallbackFeature(r,featuredPlanRow(r,3+int(((r.startedAt+duration.value(8,'h')).month()%12) / 3))):${json(FESTIVALS.map(f=>[f.question.id,f.question.answer]))}[fest])
    :(edition>=14?r.day%4<2:r.day%4==0)?featuredSolsticeOrSeason(r,edition)
    :regularDailyQuestion(r);
  }
  function featuredPhoto(r){
   let edition=r.get('dailyFeatureEdition',1);
   let rows=featuredPlanRow(r,-1);
   let indexes=rows[0].split(',');
   let rotationDay=edition>=14?r.day-int(r.day / 5):r.day;
   let seed=(rotationDay*48271+1013904223)%2147483647;
   let dailyPhoto=edition>=6;
   let rareCount=edition>=20?52:40;
   let photoSlot=edition>=14&&r.day%5==0?indexes.size()-rareCount+int(r.day / 5)%rareCount:edition>=9?seed%(edition>=15?indexes.size()-rareCount:indexes.size()):int(r.day / (dailyPhoto?1:3))%indexes.size();
   let comp=edition>=9&&(edition>=12||seed%2==1)?int(rows[2].split(',')[photoSlot]):-1;
   return (dailyPhoto||r.day%3==2)&&r.index==int(indexes[photoSlot])?featurePair(r,rows[1],photoSlot)
    :comp>=0&&r.index==int(indexes[comp])?featurePair(r,rows[1],comp)
    :regularDailyQuestion(r);
  }
  function featuredDailyQuestion(r) {
   // Route by question index first so non-feature slots skip feature tables and seasonal/festival lookups.
   return r.index in ${photoIndexList}?featuredPhoto(r)
    :r.index==13&&r.day%2==0&&r.get('dailyFeatureEdition',1)>=13?featuredModPair(r,featuredPlanRow(r,9),int(r.day / 2))
    :r.index==3&&r.day%2==0?featuredModPair(r,featuredPlanRow(r,2),int(r.day / 2))
    :r.index==7?featuredIndex7(r)
    :r.index==12&&r.day%3==1?featuredModPair(r,featuredPlanRow(r,7),int(r.day / 3))
    :regularDailyQuestion(r);
  }
  function dailyQuestion(r) {
   return r.get('dailyFeatures',false)?featuredDailyQuestion(r):regularDailyQuestion(r);
  }
  function prize(n) { return n==0?0:${json(PRIZES)}[n-1]; }
  function floorPrize(n) { return n>=10?60000:n>=5?8000:0; }
  function titles(n) { return n>=2000000?['ordinary','neighbour','expert','peak','millionaire','double-champion']:n>=1000000?['ordinary','neighbour','expert','peak','millionaire']:n>=500000?['ordinary','neighbour','expert','peak']:n>=60000?['ordinary','neighbour','expert']:n>=8000?['ordinary','neighbour']:['ordinary']; }
  function cap() { return ${QUESTION_MS}; }
  function lemonBonus(r) {
   let taps=r.get('lemonTaps',0);
   let version=r.get('lemonTargetVersion',1);
   return taps>=${lemonField('top')}[version]?10000:taps>=${lemonField('target')}[version]?5000:0;
  }
  function dailyCap(r) {
   let fish=r.get('fishTimeFor',-1)==r.index;let fullFish=fish&&r.get('checkpointEdition',1)>=6;
   return int((cap()+(r.get('bonusTimeFor',-1)==r.index?lemonBonus(r):0)+(!fullFish&&(fish||r.get('wokTimeFor',-1)==r.index)?8000:0)+(r.get('fencingTimeFor',-1)==r.index?15000:0))/(r.get('doubleMode',false)&&r.index>=10?2:1))+(fullFish?${FISH_BONUS_MS}:0);
  }
  function timely(r) { return r.day==today() && request.time<=r.questionAt+duration.value(dailyCap(r)+2000,'ms'); }
  function elapsed(r) { let ms=r.answerAt.toMillis()-r.questionAt.toMillis(); return ms>cap()?cap():ms; }
  function dailyElapsed(r) { let ms=r.answerAt.toMillis()-r.questionAt.toMillis(); let limit=dailyCap(r); return ms>limit?limit:ms; }
  function lifeLeft(r) { return (r.halfFor==-1?1:0)+(r.phoneFor==-1?1:0)+(r.audienceFor==-1?1:0); }
  function nameValid(name) { return name is string && name.size()>=2 && name.size()<=20; }
  function nameNext(t) {
   let hk=t+duration.value(8,'h');let y=hk.year()+int((hk.month()+2) / 12);let m=(hk.month()+2)%12+1;
   let last=timestamp.date(m==12?y+1:y,m==12?1:m+1,1)-duration.value(1,'d');let d=hk.day()<last.day()?hk.day():last.day();
   return timestamp.date(y,m,d)+hk.time()-duration.value(8,'h');
  }
  function nameChange(p,o) {
   return p.displayName==o.displayName?p.diff(o).affectedKeys().hasOnly(['favourites','updatedAt']):
    (nameValid(p.displayName)&&(o.get('nameChangedAt',null)==null||request.time>=nameNext(o.nameChangedAt))&&p.nameChangedAt==request.time);
  }
  function profileCreate(p,uid) {
   return p.keys().hasOnly(['uid','displayName','total','bestPrize','games','titles','unlocked','wrong','favourites','activeDay','activeKind','lastSettledDay','createdAt','updatedAt'])
    && p.uid==uid && p.get('activeKind','daily')=='daily' && nameValid(p.displayName) && p.total is int && p.total==0 && p.bestPrize is int && p.bestPrize==0 && p.games is int && p.games==0
    && p.titles==[] && p.unlocked==[] && p.wrong==[] && p.favourites==[] && p.activeDay==null && p.lastSettledDay==null && p.createdAt==request.time && p.updatedAt==request.time;
  }
  function start(r,uid,day) {
   return r.keys().hasOnly(['version','bankVersion','uid','day','season','phase','index','correct','timeMs','startedAt','questionAt','answerAt','endedAt','updatedAt','outcome','choice','halfFor','phoneFor','audienceFor','audienceHadHalf','answers','seen','payout','reason','dailyRewardsEnabled','eggEdition','dailyFeatures','dailyFeatureEdition','questionOrderEdition','checkpointEdition','dailyRound','firstSeen','eggAllowed'])
    && r.get('dailyRewardsEnabled',false) is bool && r.get('dailyFeatures',false) is bool
    && (!('eggEdition' in r) || (r.get('dailyRewardsEnabled',false) && r.eggEdition is int && r.eggEdition>=6 && r.eggEdition<=${EGG_EDITION}))
    && (r.get('dailyFeatures',false) ? (r.get('dailyFeatureEdition',0) is int && r.dailyFeatureEdition>=19 && r.dailyFeatureEdition<=${featureEditions.length}) : !('dailyFeatureEdition' in r))
    && r.get('checkpointEdition',1) in ${json(Array.from({length:CHECKPOINT_EDITION},(_,i)=>i+1))} && r.get('questionOrderEdition',1)==2 && r.version==1 && r.bankVersion=='${BANK_VERSION}' && r.uid==uid && r.day is int && day==dailyId(r) && r.day==today() && r.season==seasonNow()
    && r.phase=='playing' && r.index is int && r.index==0 && r.correct is int && r.correct==0 && r.timeMs is int && r.timeMs==0
    && r.startedAt==request.time && r.questionAt==request.time && r.updatedAt==request.time && r.answerAt==null && r.endedAt==null && r.outcome=='' && r.choice is int && r.choice==-1
    && r.halfFor is int && r.halfFor==-1 && r.phoneFor is int && r.phoneFor==-1 && r.audienceFor is int && r.audienceFor==-1 && r.audienceHadHalf==false
    && r.answers=={} && r.seen==[] && r.payout is int && r.payout==0 && r.reason=='' && get(player(uid)).data.activeDay==null && get(player(uid)).data.get('activeKind','daily')=='daily' && dailyStartQuota(r,uid) && getAfter(player(uid)).data.activeDay==r.day && activeDailyId(getAfter(player(uid)).data)==dailyId(r);
  }
  function dailyStartQuota(r,uid){
   return r.get('dailyRound',1)==1
    ? r.get('dailyRound',1)==1 && !('firstSeen' in r) && !('eggAllowed' in r) && get(player(uid)).data.lastSettledDay!=r.day
    : r.dailyRound==2 && r.dailyFeatures==true && r.dailyFeatureEdition==${DAILY_FEATURE_EDITION} && r.questionOrderEdition==2 && r.dailyRewardsEnabled==true && r.eggEdition==${EGG_EDITION}
      && get(run(uid,r.day)).data.phase=='finished' && r.firstSeen==get(run(uid,r.day)).data.seen && r.eggAllowed==(get(run(uid,r.day)).data.get('eggChoice',null)==null);
  }
  // Strict diff allowlists preserve immutable fields and valid untouched state; do not revalidate the whole run on every update.
  function lifeline(r,o) {
   let changed=r.diff(o).affectedKeys();
   return timely(o) && (
    (changed.hasOnly(['halfFor','updatedAt']) && o.halfFor==-1 && r.halfFor is int && r.halfFor==o.index && o.get('bonusRemoveFor',-1)!=o.index)
    || (changed.hasOnly(['phoneFor','updatedAt']) && o.phoneFor==-1 && r.phoneFor is int && r.phoneFor==o.index)
    || (changed.hasOnly(['audienceFor','audienceHadHalf','updatedAt']) && o.audienceFor==-1 && r.audienceFor is int && r.audienceFor==o.index && r.audienceHadHalf==(o.halfFor==o.index))
    || (changed.hasOnly(['bonusTimeFor','updatedAt']) && o.index>=5 && lemonBonus(o)>0 && o.get('bonusTimeFor',-1)==-1 && o.get('fencingTimeFor',-1)!=o.index && r.bonusTimeFor is int && r.bonusTimeFor==o.index)
    || (changed.hasOnly(['fencingTimeFor','updatedAt']) && o.index>=12 && o.get('fencingScore',0)>=1 && o.get('fencingTimeFor',-1)==-1 && o.get('bonusTimeFor',-1)!=o.index && r.fencingTimeFor is int && r.fencingTimeFor==o.index)
    || (changed.hasOnly(['bonusRemoveFor','bonusRemovedChoice','updatedAt']) && o.index>=10 && (o.get('streetSelection',0)==${STREET_WIN}||o.get('streetScore',0)>=1||o.get('dimsumScore',0)>=(o.get('checkpointEdition',1)==4?5:6)) && o.get('bonusRemoveFor',-1)==-1 && o.halfFor!=o.index
     && r.bonusRemoveFor is int && r.bonusRemoveFor==o.index && r.bonusRemovedChoice is int && r.bonusRemovedChoice>=0 && r.bonusRemovedChoice<=3 && r.bonusRemovedChoice!=dailyQuestion(o)[1])
   );
  }
${checkpointRules()}
  function checkpointResult(r,o,startKey,resultKey,maxScore,minMs) {
   let changed=r.diff(o).affectedKeys();
   let start=o.get(startKey,null);
   return cpPick(o)==(startKey=='lemonStartedAt'?'lemon':'street') && (
    (start==null && changed.hasAny([startKey]) && r[startKey]==request.time && (changed.hasOnly([startKey,'updatedAt'])
      || (startKey=='lemonStartedAt' && changed.hasOnly([startKey,'lemonTargetVersion','updatedAt']) && r.lemonTargetVersion is int && r.lemonTargetVersion in ${lemonVersions})))
    || (changed.hasOnly([resultKey,'updatedAt']) && start is timestamp && request.time>=start+duration.value(minMs,'ms') && o.get(resultKey,null)==null && r[resultKey] is int && r[resultKey]>=0 && r[resultKey]<=maxScore)
   );
  }
  function scheduledEgg(r) {
   let ed=r.get('eggEdition',1);
   let fest=ed>=6?festivalIndex(r.day):-1;
   let pair=(fest>=0?${eggBank(FESTIVALS.map(f=>f.egg))}.split(',')[fest]:(ed>=7?${eggBank(HK_2026_EGG_QUESTIONS)}:${eggBank(HARD_EGG_QUESTIONS)}).split(',')[int((r.day-${EGG_START_DAY}) / (ed>=3?${EGG_INTERVAL}:2))%(ed>=7?${HK_2026_EGG_QUESTIONS.length}:${HARD_EGG_QUESTIONS.length})]).split(':');
   return [int(pair[0]),int(pair[1])];
  }
  function eggDay(r) { let interval=r.get('eggEdition',1)>=3?${EGG_INTERVAL}:2; return r.day>=${EGG_START_DAY} && (r.day-${EGG_START_DAY})%interval==0; }
  function eggAnswer(r,o) {
   return o.get('dailyRewardsEnabled',false) && o.get('eggAllowed',true) && eggDay(o) && o.index==scheduledEgg(o)[0]
    && o.get('eggChoice',-1)==-1 && r.eggChoice is int && r.eggChoice>=0 && r.eggChoice<=3
    && r.diff(o).affectedKeys().hasOnly(['eggChoice','updatedAt']);
  }
  function doubleChoice(r,o) {
   return o.index==9 && o.correct==10 && o.get('doubleMode',null)==null && r.doubleMode is bool
    && r.diff(o).affectedKeys().hasOnly(['doubleMode','updatedAt']);
  }
  function checkpoint(r,o) {
   let changed=r.diff(o).affectedKeys();
   return o.outcome=='correct' && (changed.hasAny(['eggChoice'])?o.day==today()&&eggAnswer(r,o)
    :changed.hasAny(['doubleMode'])?o.day==today()&&doubleChoice(r,o)
    :checkpointGame(r,o,changed));
  }
  function checkpointGame(r,o,changed){
   let kind=cpPick(o);let ed=o.get('checkpointEdition',1);
   return changed.hasAny(['checkpointClockAt'])?cpClock(r,o,kind)
    :(ed>=4||(ed>=2&&kind in ['bun','tram','fish','scale','dimsum','chop','beat','dragon']))?cpNew(r,o,kind)
    :o.day==today()&&(kind=='lemon'
      ?checkpointResult(r,o,'lemonStartedAt','lemonTaps',${lemonField('top')}[o.get('lemonTargetVersion',1)],${lemonField('duration')}[o.get('lemonTargetVersion',1)])
      :kind=='street'&&checkpointResult(r,o,'streetStartedAt','streetSelection',63,0));
  }
  function answer(r,o) {
   let expected=dailyQuestion(o);
   let item=r.answers[string(o.index)];
   return r.phase=='reveal' && r.diff(o).affectedKeys().hasOnly(['phase','correct','answerAt','updatedAt','outcome','choice','answers','seen','chopCash','lionCash'])
    && cpAnswerCash(r,o) && r.choice is int && r.correct is int && r.answerAt==request.time && r.seen==o.seen.concat([expected[0]])
    && r.answers.size()==o.answers.size()+1 && r.answers.diff(o.answers).affectedKeys().hasOnly([string(o.index)])
    && item.keys().hasOnly(['qid','choice','outcome','startedAt','answeredAt']) && item.qid==expected[0] && item.choice==r.choice && item.outcome==r.outcome && item.startedAt==o.questionAt && item.answeredAt==request.time
    && ((r.choice>=0 && r.choice<=3 && timely(o) && (o.get('bonusRemoveFor',-1)!=o.index || r.choice!=o.bonusRemovedChoice) && r.outcome==(r.choice==expected[1]?'correct':'wrong') && r.correct==o.correct+(r.outcome=='correct'?1:0))
      || (r.choice==-1 && r.correct==o.correct && ((r.outcome=='walk' && !o.get('doubleMode',false) && timely(o)) || (r.outcome=='timeout' && (today()!=o.day || request.time>=o.questionAt+duration.value(dailyCap(o),'ms'))))));
  }
  function advance(r,o) {
   return !cpPending(o) && o.outcome=='correct' && o.correct<15 && o.day==today() && r.diff(o).affectedKeys().hasOnly(['phase','index','timeMs','questionAt','answerAt','outcome','choice','updatedAt'])
    && r.index is int && r.index==o.index+1 && r.timeMs is int && r.timeMs==o.timeMs+dailyElapsed(o) && r.questionAt==request.time && r.answerAt==null && r.outcome=='' && r.choice==-1;
  }
  function finishReason(r,o) {
   return (o.outcome=='wrong' && r.reason=='wrong') || (o.outcome=='walk' && r.reason=='walk') || (o.outcome=='timeout' && r.reason=='timeout')
    || (o.outcome=='correct' && ((o.correct==15 && r.reason=='complete') || (o.correct<15 && ((!o.get('doubleMode',false) && r.reason=='walk') || (r.reason=='timeout' && o.day!=today())))));
  }
  function finished(r,o,uid) {
   let afterP=getAfter(player(uid)).data;
   return !cpPending(o) && r.phase=='finished' && r.diff(o).affectedKeys().hasOnly(['phase','timeMs','payout','reason','endedAt','updatedAt','attendanceReward','checkInHandled']) && finishReason(r,o)
    && (!o.get('dailyRewardsEnabled',false) || r.get('attendanceReward',-1)>=0)
    && r.timeMs is int && r.timeMs==o.timeMs+dailyElapsed(o) && r.payout is int && r.payout==(o.get('doubleMode',false)?(r.reason=='complete'?2000000:r.reason in ['wrong','timeout']?0:prize(o.correct)):r.reason=='wrong'?floorPrize(o.correct):prize(o.correct)) && r.endedAt==request.time
    && afterP.activeDay==null && afterP.lastSettledDay==o.day && settledDailyId(afterP)==dailyId(o);
  }
  function runUpdate(r,o,uid) {
   return r.updatedAt==request.time && (o.phase=='playing'?(r.phase=='playing'?lifeline(r,o):answer(r,o))
    :o.phase=='reveal'?(r.phase=='playing'?advance(r,o):r.phase=='reveal'?checkpoint(r,o):finished(r,o,uid)):false);
  }
  function attendanceStreak(p,day) {
   return p.get('attendanceDay',-1)>=day?p.get('attendanceStreak',0):p.get('attendanceDay',-1)==day-1?p.get('attendanceStreak',0)%${ATTENDANCE_TARGET}+1:1;
  }
  function ferryHalf(c) {
   let half=int(prize(c) / 2)-floorPrize(c);
   return half>0?half:0;
  }
  function ferryShield(r) {
   let from=r.get('ferryShieldFrom',-1);
   return r.phase=='finished'&&r.reason=='wrong'&&!r.get('doubleMode',false)&&from is int&&from>=0&&r.answers.size()-1>=from?ferryHalf(r.correct):0;
  }
  function eggBonus(r) {
   let c=r.get('eggChoice',-1);
   return c is int&&c>=0&&r.get('dailyRewardsEnabled',false)&&r.get('eggAllowed',true)&&eggDay(r)&&c==scheduledEgg(r)[1]?${EGG_PRIZE}:0;
  }
  function legacyExtraRewards(p,o,r,egg,shield) {
   let streak=attendanceStreak(o,r.day);
   let attendance=o.get('attendanceDay',-1)<r.day&&streak==${ATTENDANCE_TARGET}?${ATTENDANCE_PRIZE}:0;
   return r.get('attendanceReward',-1)==-1
    ? p.get('attendanceDay',-1)==o.get('attendanceDay',-1) && p.get('attendanceStreak',0)==o.get('attendanceStreak',0) && p.get('dailyRewardTotal',0)==o.get('dailyRewardTotal',0)+shield
    : r.attendanceReward is int && r.attendanceReward==attendance && p.attendanceDay is int && p.attendanceDay==(o.get('attendanceDay',-1)>r.day?o.attendanceDay:r.day)
      && p.attendanceStreak is int && p.attendanceStreak==streak && p.dailyRewardTotal is int && p.dailyRewardTotal==o.get('dailyRewardTotal',0)+attendance+egg+shield;
  }
  function checkInExtra(p,o,r,bonus) {
   let d=today();let aPath=checkInPath(r.uid,d);
   return exists(aPath)
    ? r.attendanceReward==0&&p.get('attendanceDay',-1)==o.get('attendanceDay',-1)&&p.get('attendanceStreak',0)==o.get('attendanceStreak',0)&&p.dailyRewardTotal==o.get('dailyRewardTotal',0)+bonus
    : checkInCredit(p,o,getAfter(aPath).data,bonus,d,r.attendanceReward);
  }
  function extraRewards(p,o,r) {
   let shield=ferryShield(r);
   let egg=eggBonus(r);
   return r.get('checkInHandled',false)?checkInExtra(p,o,r,egg+shield):legacyExtraRewards(p,o,r,egg,shield);
  }
  function profileFinish(p,o,uid) {
   let runId=activeDailyId(o);let rPath=run(uid,runId);let r=getAfter(rPath).data;
   let failed=r.outcome=='correct'?[]:[r.seen[r.seen.size()-1]];
   let uSet=p.unlocked.toSet();let wSet=p.wrong.toSet();
   return o.activeDay is int && p.diff(o).affectedKeys().hasOnly(['total','bestPrize','games','titles','unlocked','wrong','activeDay','activeRunId','lastSettledDay','lastSettledRunId','updatedAt','attendanceDay','attendanceStreak','dailyRewardTotal'])
    && extraRewards(p,o,r) && get(rPath).data.phase!='finished' && r.phase=='finished' && p.activeDay==null && p.lastSettledDay==o.activeDay && p.get('activeRunId',null)==null && settledDailyId(p)==runId
    && p.total is int && p.total==o.total+r.payout && p.bestPrize==(o.bestPrize>r.payout?o.bestPrize:r.payout) && p.games==o.games+1 && p.titles==titles(p.bestPrize)
    && p.unlocked is list && p.unlocked.size()<=${QUESTIONS.length+DAILY_FEATURE_QUESTIONS.length} && uSet.size()==p.unlocked.size() && uSet==o.unlocked.toSet().union(r.seen.toSet())
    && p.wrong is list && wSet.size()==p.wrong.size() && wSet==o.wrong.toSet().union(failed.toSet())
    && getAfter(result(uid,dailyId(r))).data.completedAt==request.time && getAfter(rank(uid)).data.updatedAt==request.time && getAfter(season(uid,r.season)).data.updatedAt==request.time;
  }
  function retireExtraProfile(p,o,uid){
   return o.activeDay is int&&o.get('activeKind','daily')!='daily'&&!exists(run(uid,o.activeDay))&&p.diff(o).affectedKeys().hasOnly(['activeDay','activeKind','lastSettledDay','updatedAt'])
    &&p.activeDay==null&&p.get('activeKind','daily')=='daily'&&p.lastSettledDay==o.activeDay;
  }
  function checkInPath(uid,d){let id=string(d);return /databases/$(database)/documents/hkm_players/$(uid)/attendance/$(id);}
  function checkInSource(uid,a){return a.kind=='daily'?run(uid,a.runId):a.kind=='room'?/databases/$(database)/documents/hkm_rooms/$(a.room)/sessions/$(uid):/databases/$(database)/documents/hkm_players/$(uid)/sessions/$(a.runId);}
  function checkInLink(a,uid,r,d){
   return a.keys().hasOnly(['uid','day','kind','runId','runDay','room','amount','attendanceReward','createdAt'])&&a.uid==uid&&a.day==d&&a.kind in ['daily','retry','weekend','room']&&a.runDay is int&&a.runId is string&&a.room is string
    &&a.amount==${CHECK_IN_PRIZE}&&a.createdAt==request.time&&r.uid==uid&&r.phase=='finished'&&r.reason in ['wrong','timeout','walk','complete']&&r.endedAt is timestamp&&int((r.endedAt.toMillis()+28800000) / 86400000)==d
    &&r.day==a.runDay&&(a.kind=='daily'?a.runId==dailyId(r)&&a.room=='':r.kind==a.kind&&r.id==a.runId&&r.room==a.room);
  }
  function checkInCredit(p,o,a,extra,d,rAtt){
   let streak=attendanceStreak(o,d);let bonus=o.get('attendanceDay',-1)!=d&&streak==${ATTENDANCE_TARGET}?${ATTENDANCE_PRIZE}:0;
   return a.uid==p.uid&&a.day==d&&a.amount==${CHECK_IN_PRIZE}&&a.createdAt==request.time&&p.attendanceDay==d&&p.attendanceStreak==streak&&a.attendanceReward==bonus&&rAtt==bonus&&p.dailyRewardTotal is int&&p.dailyRewardTotal==o.get('dailyRewardTotal',0)+${CHECK_IN_PRIZE}+bonus+extra;
  }
  function checkInProfile(p,o,uid){
   let d=today();let aPath=checkInPath(uid,d);let a=getAfter(aPath).data;let streak=attendanceStreak(o,d);let bonus=o.get('attendanceDay',-1)!=d&&streak==${ATTENDANCE_TARGET}?${ATTENDANCE_PRIZE}:0;
   return !exists(aPath)&&checkInLink(a,uid,getAfter(checkInSource(uid,a)).data,d)&&p.diff(o).affectedKeys().hasOnly(['attendanceDay','attendanceStreak','dailyRewardTotal','updatedAt'])&&p.updatedAt==request.time
    &&p.attendanceDay==d&&p.attendanceStreak==streak&&a.attendanceReward==bonus&&p.dailyRewardTotal is int&&p.dailyRewardTotal==o.get('dailyRewardTotal',0)+${CHECK_IN_PRIZE}+bonus;
  }
  function checkInReceipt(a,uid){
   let d=today();let src=checkInSource(uid,a);let completed=getAfter(src).data;let before=get(player(uid)).data;let after=getAfter(player(uid)).data;
   let daily=a.kind=='daily'&&get(src).data.phase!='finished';
   let extra=daily?eggBonus(completed)+ferryShield(completed):0;
   return !exists(checkInPath(uid,d))&&checkInLink(a,uid,completed,d)&&after.updatedAt==request.time&&after.dailyRewardTotal==before.get('dailyRewardTotal',0)+${CHECK_IN_PRIZE}+a.attendanceReward+extra;
  }
  function profileUpdate(p,o,uid) {
   let changed=p.diff(o).affectedKeys();
   return p.updatedAt==request.time && (
    changed.hasOnly(['displayName','nameChangedAt','favourites','updatedAt'])?(nameChange(p,o) && p.favourites is list && p.favourites.toSet().size()==p.favourites.size() && p.favourites.hasOnly(o.unlocked))
    :changed.hasOnly(['activeDay','activeRunId','activeKind','updatedAt'])?(o.activeDay==null && p.get('activeKind','daily')=='daily' && p.activeDay is int && p.activeDay==today() && !exists(run(uid,activeDailyId(p))) && getAfter(run(uid,activeDailyId(p))).data.phase=='playing' && getAfter(run(uid,activeDailyId(p))).data.startedAt==request.time)
    :changed.hasOnly(['attendanceDay','attendanceStreak','dailyRewardTotal','updatedAt'])?checkInProfile(p,o,uid)
    :(retireExtraProfile(p,o,uid)||profileFinish(p,o,uid)));
  }
  match /${C.players}/{uid} {
   allow get: if owner(uid); allow list,delete: if false;
   allow create: if owner(uid) && profileCreate(request.resource.data,uid);
   allow update: if owner(uid) && profileUpdate(request.resource.data,resource.data,uid);
   match /attendance/{day}{allow get:if owner(uid);allow list,update,delete:if false;
    allow create:if owner(uid)&&day==string(today())&&checkInReceipt(request.resource.data,uid);
   }
   match /runs/{day} {
    allow get: if owner(uid); allow list: if owner(uid) && request.query.limit<=60; allow delete: if false;
    allow create: if owner(uid) && start(request.resource.data,uid,day);
    allow update: if owner(uid) && runUpdate(request.resource.data,resource.data,uid);
   }
  }
  function publicFinish(uid,p,r) { return owner(uid) && get(player(uid)).data.games+1==p.games && p.activeDay==null && r.phase=='finished' && r.endedAt==request.time; }
  function resultValid(v,id) {
   let p=getAfter(player(v.uid)).data;
   let r=getAfter(run(v.uid,settledDailyId(p))).data;
   return publicFinish(v.uid,p,r) && v.keys().hasOnly(['uid','day','displayName','prize','timeMs','lifelinesLeft','correct','reason','completedAt'])
    && id==v.uid+'_'+dailyId(r) && v.day==r.day && v.displayName==p.displayName && v.prize==r.payout && v.timeMs==r.timeMs && v.lifelinesLeft==lifeLeft(r) && v.correct==r.correct && v.reason==r.reason && v.completedAt==request.time;
  }
  function rankValid(v,uid) {
   let p=getAfter(player(uid)).data;
   let r=getAfter(run(uid,settledDailyId(p))).data;
   return publicFinish(uid,p,r) && v.keys().hasOnly(['uid','displayName','total','bestPrize','games','updatedAt']) && v.uid==uid && v.displayName==p.displayName
    && v.total==p.total && v.bestPrize==p.bestPrize && v.games==p.games && v.updatedAt==request.time;
  }
  function seasonValid(v,id,old) {
   let p=getAfter(player(v.uid)).data;
   let r=getAfter(run(v.uid,settledDailyId(p))).data;
   return publicFinish(v.uid,p,r) && v.keys().hasOnly(['uid','season','displayName','total','bestPrize','games','updatedAt'])
    && id==v.uid+'_'+r.season && v.season==r.season && v.displayName==p.displayName && v.updatedAt==request.time
    && v.total==old.total+r.payout && v.games==old.games+1 && v.bestPrize==(old.bestPrize>r.payout?old.bestPrize:r.payout);
  }
  match /${C.results}/{id} { allow get: if true; allow list: if request.query.limit<=50; allow create: if resultValid(request.resource.data,id); allow update,delete: if false; }
  match /${C.rankings}/{uid} { allow get: if true; allow list: if request.query.limit<=50; allow create,update: if rankValid(request.resource.data,uid); allow delete: if false; }
  match /${C.seasons}/{id} {
   allow get: if true; allow list: if request.query.limit<=50; allow delete: if false;
   allow create: if seasonValid(request.resource.data,id,{'total':0,'games':0,'bestPrize':0});
   allow update: if seasonValid(request.resource.data,id,resource.data);
  }
${rewardRules(featurePairSlots)}
  match /{document=**} { allow read,write: if false; }
 }
}
`;
// Keep collection-only helpers out of scopes inherited by unrelated collections.
// Each group is closed over its callers; shared helpers remain at the document root.
const collectionHelpers={
 "/hkm_players/{uid}":["activeDailyId","attendanceStreak","checkInCredit","checkInExtra","checkInLink","checkInPath","checkInProfile","checkInSource","eggBonus","extraRewards","ferryHalf","ferryShield","legacyExtraRewards","nameChange","nameNext","nameValid","profileCreate","profileFinish","profileUpdate","rank","result","retireExtraProfile","season","titles"],
 "/attendance/{day}":["checkInReceipt"],
 "/runs/{day}":["dailyStartQuota","secondBlockClear","secondOrderedQuestion","secondFeaturePair","fallbackFeature","advance","answer","checkpoint","checkpointGame","checkpointResult","cpAnswerCash","cpClock","cpDuration","cpMaxScore","cpNew","cpNewResult","cpPending","cpPick","cpPickAtCheckpoint","cpLegacyPick","cpWeightedPick","cpRestore","cpResultKey","cpUnresolved","dailyCap","dailyElapsed","dailyQuestion","doubleChoice","eggAnswer","featurePair","featuredDailyQuestion","featuredIndex7","featuredModPair","featuredPhoto","featuredPlanRow","featuredSolsticeOrSeason","finishReason","finished","lemonBonus","lifeline","regularDailyQuestion","runUpdate","seasonNow","start","timely"],
 "/hkm_results/{id}":["lifeLeft","resultValid"],
 "/hkm_rankings/{uid}":["rankValid"],
 "/hkm_seasons/{id}":["seasonValid"],
 "/hkm_market_listings/{id}":["mkListingCreate","mkListingUpdate","mkPrice"],
 "/hkm_market_trades/{id}":["mkTradeCreate"],
 "/hkm_wallets/{uid}":["cpAnswerLinked","cpAnswerWallet","cpLegacyOwned","cpUnlock","cpWallet","mkReceipt","mkReceiptLink","mkResult","mkSale","mkWalletBuy","mkWalletCancel","mkWalletList","rsPath","rwActivePath","rwAvailable","rwBuy","rwChanged","rwCreate","rwDraw","rwDrawMix","rwDrawSlot","rwLegend","rwReceipt","rwReceiptPath","rwRetire","rwRetryPrice","rwRoomCredit","rwRoomDebit","rwSettle","rwShop","rwStart","rwSupportGift","rwUpdate","rwWeekendPrice"],
 "/chopAnswerReceipts/{id}":["cpAnswerReceiptCreate"],
 "/checkpointReceipts/{id}":["cpBun","cpEvent","cpEvidence","cpFish","cpReceiptCreate","cpScale","cpTram","cpWaveTwo"],
 "/marketReceipts/{id}":["mkReceiptCreate"],
 "/receipts/{id}":["rwReceiptCreate"],
 "/hkm_rooms/{id}":["rrAll","rrBeats","rrCreate","rrDebit","rrEmpty","rrJoin","rrNone","rrPayment","rrReport","rrUpdate","rrWinner"],
};
for(const [scope,names] of Object.entries(collectionHelpers)){
 const bodies=names.map(name=>{
  const pattern=new RegExp('^  function '+name+'\\([^\\n]*\\) *\\{(?:[^\\n]*\\}\\n|[\\s\\S]*?\\n  \\}\\n)','m');
  const match=source.match(pattern);if(!match)throw Error('Missing collection-only function: '+name);
  source=source.replace(pattern,'');return match[0].trimEnd();
 });
 const escaped=scope.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const matches=[...source.matchAll(new RegExp('^([ \\t]*)match '+escaped+' *\\{','gm'))];
 if(matches.length!==1)throw Error('Expected one collection scope: '+scope);
 const match=matches[0],at=match.index+match[0].length,indent=match[1]+' ';
 const localized=bodies.map(body=>body.split('\n').map(line=>indent+line.slice(2)).join('\n')).join('\n');
 source=source.slice(0,at)+'\n'+localized+'\n'+source.slice(at);
}
// Compact static string lists (including schema field lists) without changing their values.
// Ignore array-like text inside existing strings or comments; values with escapes/commas are ineligible.
const protectedSpans=[...source.matchAll(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\n]*|\/\*[\s\S]*?\*\//g)].map(match=>[match.index,match.index+match[0].length]);
const stringItem='(?:"[A-Za-z0-9_.-]+"|\'[A-Za-z0-9_.-]+\')';
const stringLists=new RegExp('\\[\\s*'+stringItem+'(?:\\s*,\\s*'+stringItem+'){1,}\\s*\\]','g');
source=source.replace(stringLists,(list,offset)=>{
 if(protectedSpans.some(([start,end])=>offset>=start&&offset<end))return list;
 const values=[...list.matchAll(/["']([A-Za-z0-9_.-]+)["']/g)].map(match=>match[1]);
 return json(values.join(','))+".split(',')";
});
const file=new URL('../firestore.rules',import.meta.url);
if(process.argv.includes('--check')){if(await readFile(file,'utf8')!==source)throw Error('Generated rules differ from the current bank');console.log(`Rules match ${QUESTIONS.length} regular and ${DAILY_FEATURE_QUESTIONS.length} featured questions for ${BANK_VERSION}.`);}
else{await writeFile(file,source);console.log('Generated single-bank rules:',source.length,'characters');}
