import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
const require = createRequire(new URL('../package.json', import.meta.url));
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, getDocs, collection, query, limit, orderBy, serverTimestamp, Timestamp, deleteField, writeBatch, runTransaction, deleteDoc } = require('firebase/firestore');
if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Run through firebase emulators:exec --project demo-focus-cells --only firestore.');
const env = await initializeTestEnvironment({projectId:'demo-focus-cells',firestore:{host:'127.0.0.1',port:8090,rules:await readFile('firestore.rules','utf8')}});
const db=uid=>uid?env.authenticatedContext(uid).firestore():env.unauthenticatedContext().firestore();
const alice=db('alice'), bob=db('bob'), guest=db();
async function claim(database, uid, name, ignoreTaken=false) {
  const key=name.toLowerCase();
  return runTransaction(database, async transaction => {
    const profile=doc(database,'fc_profiles',uid), target=doc(database,'fc_names',key);
    const [player, taken]=await Promise.all([transaction.get(profile),transaction.get(target)]);
    if(!ignoreTaken && taken.exists() && taken.data().uid!==uid) throw new Error('taken');
    const previous=player.data()?.nicknameKey;
    transaction.set(target,{uid,nickname:name});
    transaction.set(profile,{nickname:name,nicknameKey:key,nicknameChangedAt:serverTimestamp()},{merge:true});
    if(previous && previous!==key) transaction.delete(doc(database,'fc_names',previous));
  });
}
const recordRef=(database,uid='alice')=>doc(database,'fc_boards','order','records',uid);
const run={id:'12345678-1234-1234-1234-123456789abc',uid:'alice',nickname:'專注玩家',mode:'order',shape:'circle',daily:null,rawMs:10000,penaltyMs:2000,totalCs:1200,mistakes:1,score:180,achievedAt:Date.now(),updatedAt:serverTimestamp()};
let count=0;
async function check(name,fn){await fn();count++;console.log('PASS '+name);}
try {
await env.clearFirestore();
await check('claims blocked before legacy migration completes',()=>assertFails(claim(alice,'alice','專注玩家')));
await env.withSecurityRulesDisabled(async context=>setDoc(doc(context.firestore(),'fc_settings','nicknames'),{ready:true}));
await check('players cannot enable migration gate',()=>assertFails(setDoc(doc(alice,'fc_settings','nicknames'),{ready:true})));
await check('owner can create a profile',()=>assertSucceeds(claim(alice,'alice','專注玩家')));
await check('guest cannot read private profile',()=>assertFails(getDoc(doc(guest,'fc_profiles','alice'))));
await check('another user cannot read profile',()=>assertFails(getDoc(doc(bob,'fc_profiles','alice'))));
await check('profile collection cannot be enumerated',()=>assertFails(getDocs(collection(alice,'fc_profiles'))));
await check('owner can submit valid run',()=>assertSucceeds(setDoc(recordRef(alice),run)));
await check('guest can query limited leaderboard',()=>assertSucceeds(getDocs(query(collection(guest,'fc_boards','order','records'),orderBy('totalCs'),orderBy('mistakes'),orderBy('achievedAt'),limit(50)))));
await check('public score queries support rank aggregation',()=>assertSucceeds(getDocs(collection(guest,'fc_boards','order','records'))));
await check('guest cannot submit',()=>assertFails(setDoc(recordRef(guest),run)));
await check('another user cannot overwrite a record',()=>assertFails(setDoc(recordRef(bob),run)));
await check('worse record cannot overwrite PB',()=>assertFails(updateDoc(recordRef(alice),{rawMs:11000,totalCs:1300,updatedAt:serverTimestamp()})));
await check('lower errors win a time tie',()=>assertSucceeds(updateDoc(recordRef(alice),{rawMs:12000,penaltyMs:0,mistakes:0,updatedAt:serverTimestamp()})));
await check('wrong nickname cannot be injected',()=>assertFails(updateDoc(recordRef(alice),{nickname:'Another',updatedAt:serverTimestamp()})));
await check('false penalty arithmetic rejected',()=>assertFails(updateDoc(recordRef(alice),{rawMs:9000,penaltyMs:0,totalCs:900,mistakes:1,updatedAt:serverTimestamp()})));
await check('impossible speed rejected',()=>assertFails(updateDoc(recordRef(alice),{rawMs:10,totalCs:1,updatedAt:serverTimestamp()})));
await check('future achievement rejected',()=>assertFails(updateDoc(recordRef(alice),{rawMs:9000,totalCs:900,achievedAt:Date.now()+900000,updatedAt:serverTimestamp()})));
await check('client timestamp rejected',()=>assertFails(updateDoc(recordRef(alice),{rawMs:9000,totalCs:900,updatedAt:1})));
await check('best score can improve',()=>assertSucceeds(updateDoc(recordRef(alice),{rawMs:9000,totalCs:900,updatedAt:serverTimestamp()})));
await check('rename blocked within 90-day cooldown',()=>assertFails(claim(alice,'alice','專注旅人')));
await check('re-stamping nicknameChangedAt without changing nickname rejected',()=>assertFails(claim(alice,'alice','專注玩家')));
await check('forging or deleting nicknameChangedAt rejected',async()=>{
  const past=Timestamp.fromMillis(Date.now()-91*24*60*60*1000);
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{nicknameChangedAt:past}));
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{nicknameChangedAt:deleteField()}));
});
await check('atomic rename succeeds after 90-day cooldown and updates public nickname',async()=>{
  const expired=Timestamp.fromMillis(Date.now()-91*24*60*60*1000);
  await env.withSecurityRulesDisabled(async context=>updateDoc(doc(context.firestore(),'fc_profiles','alice'),{nicknameChangedAt:expired}));
  const batch=writeBatch(alice);
  batch.set(doc(alice,'fc_names','專注旅人'),{uid:'alice',nickname:'專注旅人'});
  batch.delete(doc(alice,'fc_names','專注玩家'));
  batch.update(doc(alice,'fc_profiles','alice'),{nickname:'專注旅人',nicknameKey:'專注旅人',nicknameChangedAt:serverTimestamp()});
  batch.update(recordRef(alice),{nickname:'專注旅人',updatedAt:serverTimestamp()});
  await assertSucceeds(batch.commit());
});
await check('legacy profile without nicknameChangedAt can rename once then enters 90-day cooldown',async()=>{
  await env.withSecurityRulesDisabled(async context=>{
    await setDoc(doc(context.firestore(),'fc_profiles','legacy'),{nickname:'舊版玩家',nicknameKey:'舊版玩家'});
    await setDoc(doc(context.firestore(),'fc_names','舊版玩家'),{uid:'legacy',nickname:'舊版玩家'});
  });
  await assertSucceeds(claim(db('legacy'),'legacy','新版玩家'));
  await assertFails(claim(db('legacy'),'legacy','再改一次'));
});
await check('private history capped at 30',()=>assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{history:Array(31).fill({})})));
await check('valid progression fields update succeeds on fc_profiles',async()=>{
  await assertSucceeds(updateDoc(doc(alice,'fc_profiles','alice'),{
    coins:250,
    unlockedShapes:['chiikawa','hachiware'],
    clearedModes:['order','snake','peak'],
    streak:{count:5,lastDay:'2026-12-13'}
  }));
  await assertSucceeds(updateDoc(doc(alice,'fc_profiles','alice'),{
    streak:{count:0,lastDay:null}
  }));
});
await check('negative or out-of-range coins rejected on fc_profiles',async()=>{
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{coins:-1}));
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{coins:1000001}));
});
await check('oversized unlockedShapes and clearedModes rejected on fc_profiles',async()=>{
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{unlockedShapes:Array(14).fill('chiikawa')}));
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{clearedModes:Array(15).fill('order')}));
});
await check('malformed streak rejected on fc_profiles',async()=>{
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{streak:{count:2,lastDay:'2026/12/13'}}));
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{streak:{count:-1,lastDay:'2026-12-13'}}));
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{streak:{count:2}}));
  await assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{streak:{count:2,lastDay:'2026-12-13',extra:1}}));
});
await check('unknown collections are denied',()=>assertFails(setDoc(doc(alice,'other','alice'),{value:1})));
await check('profile cannot bypass nickname claim',()=>assertFails(setDoc(doc(bob,'fc_profiles','bob'),{nickname:'專注旅人',nicknameKey:'專注旅人'})));
await check('another player cannot steal a nickname',()=>assertFails(claim(bob,'bob','專注旅人',true)));
await check('claim cannot be created without matching profile',()=>assertFails(setDoc(doc(bob,'fc_names','orphan'),{uid:'bob',nickname:'Orphan'})));
await check('nicknames cannot be enumerated',()=>assertFails(getDocs(collection(alice,'fc_names'))));
await check('guest cannot inspect name claims',()=>assertFails(getDoc(doc(guest,'fc_names','專注旅人'))));
await check('signed-in player can check availability',()=>assertSucceeds(getDoc(doc(bob,'fc_names','專注旅人'))));
await check('claim cannot be released while in use',()=>assertFails(deleteDoc(doc(alice,'fc_names','專注旅人'))));
await check('another player cannot delete a claim',()=>assertFails(deleteDoc(doc(bob,'fc_names','專注旅人'))));
await check('rename releases previous nickname',()=>assertSucceeds(claim(bob,'bob','專注玩家')));
await check('case variants share one nickname',async()=>{
  const expired=Timestamp.fromMillis(Date.now()-91*24*60*60*1000);
  await env.withSecurityRulesDisabled(async context=>updateDoc(doc(context.firestore(),'fc_profiles','bob'),{nicknameChangedAt:expired}));
  await assertSucceeds(claim(bob,'bob','Focus_123'));
  await assertFails(claim(bob,'bob','focus_123'));
  await assertFails(claim(alice,'alice','focus_123',true));
});
await check('simultaneous claims have exactly one winner',async()=>{
  const results=await Promise.allSettled([claim(db('carl'),'carl','Race_123'),claim(db('dana'),'dana','race_123')]);
  if(results.filter(r=>r.status==='fulfilled').length!==1) throw new Error('Expected exactly one winner');
});
await check('supplementary Chinese characters match client validation',()=>assertSucceeds(claim(db('han'),'han','𠮷野家')));
await check('too-short nicknames rejected by server',()=>assertFails(claim(db('short'),'short','Ab')));
await check('emoji nicknames rejected by server',()=>assertFails(claim(db('emoji'),'emoji','abc😀')));
await check('too-long nicknames rejected by server',()=>assertFails(claim(db('long'),'long','abcdefghijklmnopq')));
const extreme={...run,nickname:'專注旅人',mode:'extreme',rounds:3,rawMs:9000,penaltyMs:3000,totalCs:1200};
await check('three-round extreme score uses new board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','extreme3','records','alice'),extreme)));
await check('old five-round score rejected on new board',()=>assertFails(setDoc(doc(alice,'fc_boards','extreme3','records','alice'),{...extreme,rounds:5,rawMs:8000,totalCs:1100})));
await check('old extreme board rejects new scores',()=>assertFails(setDoc(doc(alice,'fc_boards','extreme','records','alice'),extreme)));
await check('daily boards rejected for non-peak modes',()=>assertFails(setDoc(doc(alice,'fc_boards','daily_2026-12-12_extreme3','records','alice'),{...extreme,daily:'2026-12-12'})));
await check('missing extreme round count rejected',()=>{const {rounds,...missing}=extreme;return assertFails(setDoc(doc(alice,'fc_boards','extreme3','records','alice'),missing));});
const snake={...run,nickname:'專注旅人',mode:'snake',shape:'heart',rawMs:9000,penaltyMs:2000,totalCs:1100,mistakes:1};
await check('valid snake run accepted on snake board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','snake','records','alice'),snake)));
await check('snake rejects wrong penalty arithmetic',()=>assertFails(setDoc(doc(alice,'fc_boards','snake','records','alice'),{...snake,rawMs:8000,penaltyMs:3000,totalCs:1100,mistakes:1})));
await check('snake rejects impossible speed under 2000ms',()=>assertFails(setDoc(doc(alice,'fc_boards','snake','records','alice'),{...snake,rawMs:1500,penaltyMs:0,totalCs:150,mistakes:0})));
await check('snake rejects unexpected rounds field',()=>assertFails(setDoc(doc(alice,'fc_boards','snake','records','alice'),{...snake,rounds:3,rawMs:7000,totalCs:900})));
const snakeHard={...snake,mode:'snake_hard',rawMs:14000,penaltyMs:2000,totalCs:1600,mistakes:1};
await check('valid snake_hard run accepted on snake_hard board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','snake_hard','records','alice'),snakeHard)));
await check('snake_hard rejects wrong board name',()=>assertFails(setDoc(doc(alice,'fc_boards','snake','records','alice'),{...snakeHard,rawMs:7000,totalCs:900})));
await check('snake_hard rejects impossible speed under 2000ms',()=>assertFails(setDoc(doc(alice,'fc_boards','snake_hard','records','alice'),{...snakeHard,rawMs:1800,penaltyMs:0,totalCs:180,mistakes:0})));
const chromaSingle={...snake,mode:'chroma_single',rawMs:11000,penaltyMs:2000,totalCs:1300,mistakes:1};
await check('valid chroma_single run accepted on chroma_single board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','chroma_single','records','alice'),chromaSingle)));
await check('chroma_single rejects wrong penalty arithmetic',()=>assertFails(setDoc(doc(alice,'fc_boards','chroma_single','records','alice'),{...chromaSingle,rawMs:9000,penaltyMs:3000,totalCs:1200,mistakes:1})));
const chromaCycle={...snake,mode:'chroma_cycle',rawMs:15000,penaltyMs:2000,totalCs:1700,mistakes:1};
await check('valid chroma_cycle run accepted on chroma_cycle board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','chroma_cycle','records','alice'),chromaCycle)));
await check('chroma_cycle rejects impossible speed under 2000ms',()=>assertFails(setDoc(doc(alice,'fc_boards','chroma_cycle','records','alice'),{...chromaCycle,rawMs:1500,penaltyMs:0,totalCs:150,mistakes:0})));
await check('chroma_cycle rejects unexpected rounds field',()=>assertFails(setDoc(doc(alice,'fc_boards','chroma_cycle','records','alice'),{...chromaCycle,rounds:3,rawMs:9000,totalCs:1100})));
const fogWave4={...snake,mode:'memory_fog',rawMs:24000,penaltyMs:0,mistakes:3,clearedCells:25,wavesCleared:4,totalCs:(60-25)*10000000+2400};
const fogMaster={...fogWave4,rawMs:52000,mistakes:1,clearedCells:60,wavesCleared:8,totalCs:5200};
await check('valid memory_fog survival run accepted',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','memory_fog','records','alice'),fogWave4)));
await check('memory_fog higher clearedCells beats faster lower run',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','memory_fog','records','alice'),fogMaster)));
await check('memory_fog lower clearedCells cannot overwrite master clear',()=>assertFails(setDoc(doc(alice,'fc_boards','memory_fog','records','alice'),{...fogWave4,rawMs:10000,totalCs:(60-25)*10000000+1000})));
await check('memory_fog rejects mismatched wavesCleared and clearedCells',()=>assertFails(setDoc(doc(alice,'fc_boards','memory_fog','records','alice'),{...fogMaster,clearedCells:59,wavesCleared:8,mistakes:3,totalCs:10005200})));
await check('non-memory_fog mode rejects clearedCells field',()=>assertFails(setDoc(doc(alice,'fc_boards','order','records','alice'),{...run,nickname:'專注旅人',rawMs:8000,totalCs:1000,clearedCells:60,wavesCleared:8})));
const blitzLow={...snake,mode:'blitz',rawMs:60000,penaltyMs:3000,mistakes:1,blitzPoints:4200,hits:20,maxCombo:9,totalCs:1000000-4200};
const blitzHigh={...blitzLow,blitzPoints:14800,hits:40,maxCombo:18,mistakes:0,penaltyMs:0,totalCs:1000000-14800};
await check('valid blitz run accepted on blitz board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','blitz','records','alice'),blitzLow)));
await check('higher blitzPoints overwrites lower PB',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','blitz','records','alice'),blitzHigh)));
await check('lower blitzPoints cannot overwrite higher PB',()=>assertFails(setDoc(doc(alice,'fc_boards','blitz','records','alice'),blitzLow)));
await check('blitz rejects forged points above hits ceiling',()=>assertFails(setDoc(doc(alice,'fc_boards','blitz','records','alice'),{...blitzHigh,blitzPoints:90000,hits:10,maxCombo:10,totalCs:1000000-90000})));
await check('non-blitz mode rejects blitzPoints field',()=>assertFails(setDoc(doc(alice,'fc_boards','order','records','alice'),{...run,nickname:'專注旅人',rawMs:7500,totalCs:950,blitzPoints:1000,hits:10,maxCombo:5})));
const peakShort={...snake,mode:'peak',shape:'circle',rawMs:12000,penaltyMs:0,mistakes:1,pathLength:18,optimalLength:45,totalCs:(60-18)*10000000+1200};
const peakLong={...peakShort,rawMs:45000,mistakes:0,pathLength:41,optimalLength:45,totalCs:(60-41)*10000000+4500};
const peakDaily={...peakLong,daily:'2026-12-13'};
await check('valid peak run accepted on peak board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','peak','records','alice'),peakShort)));
await check('longer peak path overwrites faster shorter PB',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','peak','records','alice'),peakLong)));
await check('shorter peak path cannot overwrite longer PB',()=>assertFails(setDoc(doc(alice,'fc_boards','peak','records','alice'),peakShort)));
await check('daily peak run accepted on daily_YYYY-MM-DD_peak board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','daily_2026-12-13_peak','records','alice'),peakDaily)));
await check('peak rejects pathLength exceeding optimalLength',()=>assertFails(setDoc(doc(alice,'fc_boards','peak','records','alice'),{...peakLong,pathLength:46,optimalLength:45,totalCs:(60-46)*10000000+4500})));
await check('non-peak mode rejects pathLength field',()=>assertFails(setDoc(doc(alice,'fc_boards','order','records','alice'),{...run,nickname:'專注旅人',rawMs:7000,totalCs:900,pathLength:30,optimalLength:45})));
const fuseLow={...snake,mode:'fuse',shape:'circle',rawMs:12000,penaltyMs:0,mistakes:3,defused:5,maxCombo:4,fuseScore:600,totalCs:1000000-600};
const fuseHigh={...fuseLow,rawMs:48000,defused:22,maxCombo:14,fuseScore:5200,totalCs:1000000-5200};
await check('valid fuse run accepted on fuse board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','fuse','records','alice'),fuseLow)));
await check('higher fuseScore overwrites lower PB',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','fuse','records','alice'),fuseHigh)));
await check('lower fuseScore cannot overwrite higher PB',()=>assertFails(setDoc(doc(alice,'fc_boards','fuse','records','alice'),fuseLow)));
await check('fuse rejects forged score above defused ceiling',()=>assertFails(setDoc(doc(alice,'fc_boards','fuse','records','alice'),{...fuseHigh,fuseScore:20000,defused:10,maxCombo:10,totalCs:1000000-20000})));
await check('fuse rejects mistakes other than 3',()=>assertFails(setDoc(doc(alice,'fc_boards','fuse','records','alice'),{...fuseHigh,mistakes:2})));
await check('non-fuse mode rejects fuseScore field',()=>assertFails(setDoc(doc(alice,'fc_boards','order','records','alice'),{...run,nickname:'專注旅人',rawMs:6500,totalCs:850,fuseScore:500,defused:5})));
const blinkFail={...snake,mode:'blink',shape:'circle',rawMs:14000,penaltyMs:1500,mistakes:3,wavesCleared:2,flashbacks:1,totalCs:(5-2)*10000000+1550};
const blinkClear={...blinkFail,rawMs:32000,penaltyMs:3000,mistakes:1,wavesCleared:5,flashbacks:2,totalCs:3500};
await check('valid blink partial run accepted',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','blink','records','alice'),blinkFail)));
await check('blink full 5/5 clear overwrites partial run',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','blink','records','alice'),blinkClear)));
await check('blink partial run cannot overwrite full 5/5 clear',()=>assertFails(setDoc(doc(alice,'fc_boards','blink','records','alice'),blinkFail)));
await check('blink rejects mismatched flashback penalty arithmetic',()=>assertFails(setDoc(doc(alice,'fc_boards','blink','records','alice'),{...blinkClear,penaltyMs:0,totalCs:3200})));
await check('blink rejects full clear with 3 mistakes',()=>assertFails(setDoc(doc(alice,'fc_boards','blink','records','alice'),{...blinkClear,mistakes:3,rawMs:28000,totalCs:3100})));
await check('non-blink mode rejects flashbacks field',()=>assertFails(setDoc(doc(alice,'fc_boards','order','records','alice'),{...run,nickname:'專注旅人',rawMs:6200,totalCs:820,flashbacks:1})));
const anomaly={...snake,mode:'anomaly',shape:'circle',rawMs:14000,penaltyMs:3000,mistakes:1,totalCs:1700};
await check('valid anomaly run accepted on anomaly board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),anomaly)));
await check('anomaly rejects wrong penalty arithmetic',()=>assertFails(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,penaltyMs:2000,totalCs:1600})));
await check('anomaly rejects impossible speed under 2000ms',()=>assertFails(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,rawMs:1500,penaltyMs:0,mistakes:0,totalCs:150})));
await check('anomaly rejects daily board writes',()=>assertFails(setDoc(doc(alice,'fc_boards','daily_2026-12-13_anomaly','records','alice'),{...anomaly,daily:'2026-12-13'})));
await check('chiikawa character silhouettes accepted by rules',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,shape:'chiikawa',rawMs:12000,totalCs:1500})));
await check('new board silhouettes accepted by rules',async()=>{
  const shapes=['hexagon','octagram','butterfly','brain'];
  for(let i=0;i<shapes.length;i++){
    const rawMs=11500-i*500;
    await assertSucceeds(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,shape:shapes[i],rawMs,totalCs:(rawMs+3000)/10}));
  }
});
await check('new chiikawa character silhouettes accepted on fc_boards',async()=>{
  const shapes=['momonga','kurimanju','shisa','furuhonya','ningyo','siren','hitoha','futaba','shimajiro','yoroisan','chimera','kabutomushi','anoko','goblin','pajama'];
  for(let i=0;i<shapes.length;i++){
    const rawMs=9900-i*50;
    await assertSucceeds(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,shape:shapes[i],rawMs,totalCs:(rawMs+3000)/10}));
  }
});
await check('sanrio, pokemon, and popular anime silhouettes accepted on fc_boards',async()=>{
  const shapes=['hellokitty','mymelody','kuromi','cinnamoroll','pompompurin','pochacco','pikachu','eevee','snorlax','jigglypuff','gengar','psyduck','totoro','calcifer','kirby','noface','snoopy','shirokuma'];
  for(let i=0;i<shapes.length;i++){
    const rawMs=9100-i*30;
    await assertSucceeds(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,shape:shapes[i],rawMs,totalCs:(rawMs+3000)/10}));
  }
});
await check('removed rectangle board shape rejected by rules',()=>assertFails(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,shape:'rectangle',rawMs:8500,totalCs:1150})));
await check('removed cat board shape rejected by rules',()=>assertFails(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,shape:'cat',rawMs:8400,totalCs:1140})));
await check('removed dog board shape rejected by rules',()=>assertFails(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,shape:'dog',rawMs:8200,totalCs:1120})));
await check('unknown board shape rejected by rules',()=>assertFails(setDoc(doc(alice,'fc_boards','anomaly','records','alice'),{...anomaly,shape:'star',rawMs:8000,totalCs:1100})));

// === fc_duels/{code} real-time 2-player duel rules ===
const charlie=db('charlie');
const duelRef=(database,code='12345')=>doc(database,'fc_duels',code);
const makeDuel=(code='12345',hostUid='alice',hostName='Alice',overrides={})=>({
  code,
  status:'waiting',
  variant:'order',
  winMode:'majority',
  shape:'circle',
  seed:'seed-round-1',
  round:1,
  hostUid,
  hostName,
  guestUid:null,
  guestName:null,
  owners:{},
  scoreA:0,
  scoreB:0,
  step:1,
  lastClaim:null,
  winner:null,
  forfeitBy:null,
  rematchA:false,
  rematchB:false,
  startedAt:null,
  createdAt:serverTimestamp(),
  updatedAt:serverTimestamp(),
  ...overrides
});
await check('duels cannot be enumerated via list query',()=>assertFails(getDocs(collection(alice,'fc_duels'))));
await check('unauthenticated guest cannot read or create duel room',async()=>{
  await assertFails(getDoc(duelRef(guest,'12345')));
  await assertFails(setDoc(duelRef(guest,'12345'),makeDuel()));
});
await check('duel rejects non-5-digit room code',()=>assertFails(setDoc(duelRef(alice,'abcde'),makeDuel('abcde'))));
await check('duel rejects forging another hostUid on create',()=>assertFails(setDoc(duelRef(alice,'12345'),makeDuel('12345','bob','Bob'))));
await check('duel rejects extraneous fields on create',()=>assertFails(setDoc(duelRef(alice,'12345'),{...makeDuel(),extra:'nope'})));
await check('host can create valid waiting duel room',()=>assertSucceeds(setDoc(duelRef(alice,'12345'),makeDuel())));
await check('authenticated user can read 5-digit duel room',()=>assertSucceeds(getDoc(duelRef(bob,'12345'))));
await check('duel room cannot be deleted',()=>assertFails(deleteDoc(duelRef(alice,'12345'))));
await check('host cannot join own waiting duel room',()=>assertFails(updateDoc(duelRef(alice,'12345'),{guestUid:'alice',guestName:'Alice',status:'countdown',startedAt:null,updatedAt:serverTimestamp()})));
await check('guest cannot tamper with settings while joining duel',()=>assertFails(updateDoc(duelRef(bob,'12345'),{guestUid:'bob',guestName:'Bob',status:'countdown',startedAt:null,winMode:'full',updatedAt:serverTimestamp()})));
await check('guest can join waiting duel room',()=>assertSucceeds(updateDoc(duelRef(bob,'12345'),{guestUid:'bob',guestName:'Bob',status:'countdown',startedAt:null,updatedAt:serverTimestamp()})));
await check('third party cannot hijack duel in countdown',async()=>{
  await assertFails(updateDoc(duelRef(charlie,'12345'),{guestUid:'charlie',guestName:'Charlie',status:'countdown',startedAt:null,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(duelRef(charlie,'12345'),{status:'playing',startedAt:Date.now(),updatedAt:serverTimestamp()}));
  await assertFails(setDoc(duelRef(charlie,'12345'),makeDuel('12345','charlie','Charlie')));
});
await check('duel start rejects non-positive startedAt',()=>assertFails(updateDoc(duelRef(alice,'12345'),{status:'playing',startedAt:0,updatedAt:serverTimestamp()})));
await check('participant can start duel countdown -> playing',()=>assertSucceeds(updateDoc(duelRef(alice,'12345'),{status:'playing',startedAt:Date.now(),updatedAt:serverTimestamp()})));
await check('host A can atomically claim an unclaimed cell',()=>assertSucceeds(updateDoc(duelRef(alice,'12345'),{
  'owners.0':'A',
  scoreA:1,
  step:2,
  lastClaim:{cell:0,by:'A',step:1},
  updatedAt:serverTimestamp()
})));
await check('guest B can atomically claim another unclaimed cell',()=>assertSucceeds(updateDoc(duelRef(bob,'12345'),{
  'owners.1':'B',
  scoreB:1,
  step:3,
  lastClaim:{cell:1,by:'B',step:2},
  updatedAt:serverTimestamp()
})));
await check('duel rejects overwriting an already-claimed cell',()=>assertFails(updateDoc(duelRef(bob,'12345'),{
  'owners.0':'B',
  scoreB:2,
  step:4,
  lastClaim:{cell:0,by:'B',step:3},
  updatedAt:serverTimestamp()
})));
await check('duel rejects forging opponent color or score',async()=>{
  await assertFails(updateDoc(duelRef(alice,'12345'),{
    'owners.2':'B',
    scoreB:2,
    step:4,
    lastClaim:{cell:2,by:'B',step:3},
    updatedAt:serverTimestamp()
  }));
  await assertFails(updateDoc(duelRef(alice,'12345'),{
    'owners.2':'A',
    scoreA:3,
    step:4,
    lastClaim:{cell:2,by:'A',step:3},
    updatedAt:serverTimestamp()
  }));
  await assertFails(updateDoc(duelRef(alice,'12345'),{
    'owners.2':'A',
    'owners.3':'A',
    scoreA:3,
    step:4,
    lastClaim:{cell:2,by:'A',step:3},
    updatedAt:serverTimestamp()
  }));
  await assertFails(updateDoc(duelRef(alice,'12345'),{
    'owners.2':'A',
    scoreA:2,
    step:4,
    lastClaim:{cell:2,by:'A',step:3},
    status:'finished',
    winner:'A',
    updatedAt:serverTimestamp()
  }));
});
await check('third party cannot claim or forfeit active duel',async()=>{
  await assertFails(updateDoc(duelRef(charlie,'12345'),{
    'owners.2':'B',
    scoreB:2,
    step:4,
    lastClaim:{cell:2,by:'B',step:3},
    updatedAt:serverTimestamp()
  }));
  await assertFails(updateDoc(duelRef(charlie,'12345'),{
    status:'finished',
    forfeitBy:'B',
    winner:'A',
    updatedAt:serverTimestamp()
  }));
});
await check('majority win triggers finished state at 31st cell and supports rematch reset',async()=>{
  const nearWinOwners={};
  for(let i=0;i<30;i++) nearWinOwners[String(i)]='A';
  for(let i=30;i<40;i++) nearWinOwners[String(i)]='B';
  await env.withSecurityRulesDisabled(async ctx=>{
    await setDoc(doc(ctx.firestore(),'fc_duels','23456'),{
      ...makeDuel('23456','alice','Alice'),
      status:'playing',
      guestUid:'bob',
      guestName:'Bob',
      owners:nearWinOwners,
      scoreA:30,
      scoreB:10,
      step:41,
      lastClaim:{cell:39,by:'B',step:40},
      startedAt:Date.now()
    });
  });
  await assertFails(updateDoc(duelRef(alice,'23456'),{
    'owners.40':'A',
    scoreA:31,
    step:42,
    lastClaim:{cell:40,by:'A',step:41},
    status:'playing',
    winner:null,
    updatedAt:serverTimestamp()
  }));
  await assertSucceeds(updateDoc(duelRef(alice,'23456'),{
    'owners.40':'A',
    scoreA:31,
    step:42,
    lastClaim:{cell:40,by:'A',step:41},
    status:'finished',
    winner:'A',
    updatedAt:serverTimestamp()
  }));
  await assertFails(updateDoc(duelRef(alice,'23456'),{rematchB:true,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(duelRef(bob,'23456'),{
    status:'countdown',round:2,seed:'seed-round-2',owners:{},scoreA:0,scoreB:0,step:1,lastClaim:null,winner:null,rematchA:false,rematchB:false,startedAt:null,updatedAt:serverTimestamp()
  }));
  await assertSucceeds(updateDoc(duelRef(alice,'23456'),{rematchA:true,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(duelRef(bob,'23456'),{
    status:'countdown',round:2,seed:'seed-round-1',owners:{},scoreA:0,scoreB:0,step:1,lastClaim:null,winner:null,rematchA:false,rematchB:false,startedAt:null,updatedAt:serverTimestamp()
  }));
  await assertSucceeds(updateDoc(duelRef(bob,'23456'),{
    status:'countdown',round:2,seed:'seed-round-2',owners:{},scoreA:0,scoreB:0,step:1,lastClaim:null,winner:null,rematchA:false,rematchB:false,startedAt:null,updatedAt:serverTimestamp()
  }));
});
await check('participant can forfeit active duel and cannot forge opponent forfeit',async()=>{
  await assertFails(updateDoc(duelRef(alice,'12345'),{status:'finished',forfeitBy:'B',winner:'A',updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(duelRef(bob,'12345'),{status:'finished',forfeitBy:'B',winner:'A',updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(duelRef(alice,'12345'),{rematchA:true,updatedAt:serverTimestamp()}));
});
await check('host can cancel waiting duel room and finished code can be reused',async()=>{
  await assertSucceeds(setDoc(duelRef(alice,'34567'),makeDuel('34567','alice','Alice')));
  await assertFails(updateDoc(duelRef(bob,'34567'),{status:'finished',forfeitBy:'A',updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(duelRef(alice,'34567'),{status:'finished',forfeitBy:'A',updatedAt:serverTimestamp()}));
  await assertSucceeds(setDoc(duelRef(charlie,'34567'),makeDuel('34567','charlie','Charlie')));
});
await check('new chiikawa character silhouettes accepted on fc_duels',async()=>{
  const shapes=['momonga','kurimanju','shisa','furuhonya','ningyo','siren','hitoha','futaba','shimajiro'];
  for(let i=0;i<shapes.length;i++){
    const code=String(45001+i);
    await assertSucceeds(setDoc(duelRef(alice,code),makeDuel(code,'alice','Alice',{shape:shapes[i]})));
  }
});
await check('removed and unknown board shapes rejected on fc_duels',async()=>{
  const badShapes=['rectangle','cat','dog','star'];
  for(let i=0;i<badShapes.length;i++){
    const code=String(45101+i);
    await assertFails(setDoc(duelRef(alice,code),makeDuel(code,'alice','Alice',{shape:badShapes[i]})));
  }
});

console.log(`${count} security checks passed.`);
} finally { await env.cleanup(); }
