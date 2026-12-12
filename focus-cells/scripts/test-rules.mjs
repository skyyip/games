import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
const require = createRequire(new URL('../package.json', import.meta.url));
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, getDocs, collection, query, limit, orderBy, serverTimestamp, writeBatch } = require('firebase/firestore');
if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Run through firebase emulators:exec --project demo-focus-cells --only firestore.');
const env = await initializeTestEnvironment({projectId:'demo-focus-cells',firestore:{host:'127.0.0.1',port:8090,rules:await readFile('firestore.rules','utf8')}});
const db=uid=>uid?env.authenticatedContext(uid).firestore():env.unauthenticatedContext().firestore();
const alice=db('alice'), bob=db('bob'), guest=db();
const recordRef=(database,uid='alice')=>doc(database,'fc_boards','order','records',uid);
const run={id:'12345678-1234-1234-1234-123456789abc',uid:'alice',nickname:'專注玩家',mode:'order',shape:'circle',daily:null,rawMs:10000,penaltyMs:2000,totalCs:1200,mistakes:1,score:180,achievedAt:Date.now(),updatedAt:serverTimestamp()};
let count=0;
async function check(name,fn){await fn();count++;console.log('PASS '+name);}
try {
await env.clearFirestore();
await check('owner can create a profile',()=>assertSucceeds(setDoc(doc(alice,'fc_profiles','alice'),{nickname:'專注玩家'})));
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
await check('atomic rename preserves PB and updates public nickname',async()=>{const batch=writeBatch(alice);batch.update(doc(alice,'fc_profiles','alice'),{nickname:'專注旅人'});batch.update(recordRef(alice),{nickname:'專注旅人',updatedAt:serverTimestamp()});await assertSucceeds(batch.commit());});
await check('private history capped at 30',()=>assertFails(updateDoc(doc(alice,'fc_profiles','alice'),{history:Array(31).fill({})})));
await check('unknown collections are denied',()=>assertFails(setDoc(doc(alice,'other','alice'),{value:1})));
console.log(`${count} security checks passed.`);
} finally { await env.cleanup(); }
