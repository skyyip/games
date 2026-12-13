import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
const require = createRequire(new URL('../package.json', import.meta.url));
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, getDocs, collection, query, limit, orderBy, serverTimestamp, writeBatch, runTransaction, deleteDoc } = require('firebase/firestore');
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
    transaction.set(profile,{nickname:name,nicknameKey:key},{merge:true});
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
await check('atomic rename preserves PB and updates public nickname',async()=>{const batch=writeBatch(alice);batch.set(doc(alice,'fc_names','專注旅人'),{uid:'alice',nickname:'專注旅人'});batch.delete(doc(alice,'fc_names','專注玩家'));batch.update(doc(alice,'fc_profiles','alice'),{nickname:'專注旅人',nicknameKey:'專注旅人'});batch.update(recordRef(alice),{nickname:'專注旅人',updatedAt:serverTimestamp()});await assertSucceeds(batch.commit());});
await check('private history capped at 30',()=>assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{history:Array(31).fill({})})));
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
  await assertSucceeds(claim(bob,'bob','Focus_123'));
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
await check('daily extreme scores use new board',()=>assertSucceeds(setDoc(doc(alice,'fc_boards','daily_2026-12-12_extreme3','records','alice'),{...extreme,daily:'2026-12-12'})));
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
console.log(`${count} security checks passed.`);
} finally { await env.cleanup(); }
