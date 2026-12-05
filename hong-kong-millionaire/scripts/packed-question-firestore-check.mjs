// Exercise canonical session answers after compacting the generated question banks.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc} from 'firebase/firestore';
import {newSession,sessionQuestion,ROOM_POOLS} from '../src/session-engine.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const production=await readFile(new URL('../firestore.rules',import.meta.url),'utf8'),marker='  match /hkm_players/{uid}';assert(production.includes(marker));
const rules=production.replace(marker,`  match /qa_session/{id} {
   allow create: if request.auth.uid=='session-probe'
    && rsQuestion(request.resource.data)==[request.resource.data.expectedId,request.resource.data.expectedAnswer];
  }
${marker}`);
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules}});
try{
 await env.clearFirestore();const db=env.authenticatedContext('session-probe').firestore();let checks=0;
 for(const kind of ['retry','weekend','room'])for(const topic of kind==='room'?Object.keys(ROOM_POOLS):['all'])for(const order of [1,2])for(const seed of [0,1,17,43210,1000000000]){
  if(kind==='room'&&order===1&&!['all','sport','places'].includes(topic))continue;
  const run=newSession({id:'probe',uid:'session-probe',kind,topic,room:kind==='room'?'ABCD2345':'',seed,questionOrderEdition:order},Date.UTC(2026,11,5,4),Date.UTC(2026,11,5,4));
  for(let index=0;index<run.count;index++){
   const candidate={...run,index},q=sessionQuestion(candidate),ref=doc(db,'qa_session',[kind,topic,order,seed,index].join('-')),data={...candidate,expectedId:q.id,expectedAnswer:q.answer};
   if(index===0){await assertFails(setDoc(ref,{...data,expectedId:'forged-question'}));await assertFails(setDoc(ref,{...data,expectedAnswer:(q.answer+1)%4}));checks+=2;}
   await assertSucceeds(setDoc(ref,data));checks++;
  }
 }
 console.log('Packed session questions: '+checks+' checks passed for legacy/current retry, weekend and every room topic; forged IDs and answers rejected.');
}finally{await env.cleanup();}
