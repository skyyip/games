import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {learningHistory} from '../src/learning-cloud.js';
import {QUESTIONS} from '../src/questions.js';
import {weaknessSummary,learningTopic} from '../src/learning-model.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}}),uid='learning-private';
const sample=QUESTIONS.filter(q=>learningTopic(q)==='書法與象形文字').slice(0,3);
const stamp=sdk.Timestamp.fromMillis(Date.now()),answers=Object.fromEntries(sample.map((q,i)=>[i,{qid:q.id,choice:i===0?q.answer:(q.answer+1)%4,outcome:i===0?'correct':'wrong',startedAt:stamp,answeredAt:stamp}]));
const record=(id,kind,phase='finished')=>({uid,id,kind,day:20786,phase,answers,endedAt:stamp});
try{
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore();await sdk.setDoc(sdk.doc(db,'hkm_players',uid,'runs','20786'),record('daily','daily'));
  for(const kind of ['retry','weekend'])await sdk.setDoc(sdk.doc(db,'hkm_players',uid,'sessions',kind),record(kind,kind));
  await sdk.setDoc(sdk.doc(db,'hkm_players',uid,'sessions','unfinished'),record('unfinished','retry','playing'));
  await sdk.setDoc(sdk.doc(db,'hkm_players',uid,'sessions','bad-owner'),{...record('bad-owner','retry'),uid:'somebody-else'});
  for(const [id,ready]of [['ABCDEFGH',true],['BCDEFGHJ',false]]){
   await sdk.setDoc(sdk.doc(db,'hkm_rooms',id),{id,players:[uid,'peer'],scores:{[uid]:{finished:true},peer:{finished:ready}},status:'playing',createdAt:stamp});
   await sdk.setDoc(sdk.doc(db,'hkm_rooms',id,'sessions',uid),{...record(id,'room'),room:id});
  }
 });
 const read=[],client={...sdk,db:env.authenticatedContext(uid).firestore(),getDocFromServer:ref=>{read.push(ref.path);return sdk.getDocFromServer(ref);}};
 const result=await learningHistory(client,uid);assert.equal(result.partial,false);assert.deepEqual(new Set(result.runs.map(r=>r.id)),new Set(['daily','retry','weekend','ABCDEFGH']));
 assert(!read.some(path=>path.includes('BCDEFGHJ')),'pending room answers must not be read');
 const summary=weaknessSummary(result.runs,uid);assert.equal(summary.attempts,12);assert.equal(summary.weakest.topic,'書法與象形文字');assert.equal(summary.weakest.correct,4);
 const stranger={...sdk,db:env.authenticatedContext('stranger').firestore()};await assert.rejects(learningHistory(stranger,uid),/permission-denied|PERMISSION_DENIED|Missing or insufficient permissions/i);
 await assertFails(sdk.getDoc(sdk.doc(stranger.db,'hkm_players',uid,'sessions','retry')));
 console.log('Learning history Firestore passed: private daily/retry/weekend/ready-room records, real answer statistics, pending-room exclusion and cross-account denial.');
}finally{await env.cleanup();}
