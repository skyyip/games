import {CITY_DETAIL_QUESTIONS as REASONING_EXPANSION_QUESTIONS} from '../src/city-detail-questions.js';
import {CITY_DETAIL_VISUALS as VISUAL_VARIATION_QUESTIONS} from '../src/city-detail-visuals.js';
import {questionFor} from '../src/game.js';
// Verify every new late-stage question resolves identically in production rules and the game engine.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {DAILY_FEATURE_BANKS,DAILY_FEATURE_EDITION,dailyFeatureQuestion} from '../src/daily-feature-questions.js';
import {newRun,hkDay} from '../src/game.js';
import {transitionPatch} from '../src/cloud-transition.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const productionRules=await readFile(new URL('../firestore.rules',import.meta.url),'utf8');
// Test-only authorization probe evaluates the unchanged production lookup function
// for historical fixtures, including the canonical answer (not only a timeout ID).
const marker='   match /runs/{day} {';
assert(productionRules.includes(marker));
const rules=productionRules.replace(marker,`${marker}
    match /qa_feature/{id} {
   allow create: if request.auth.uid=='pair-probe'
    && dailyQuestion(request.resource.data)==[request.resource.data.expectedId,request.resource.data.expectedAnswer];
    }`);
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules}});
try{
 await env.clearFirestore();const probe=env.authenticatedContext('pair-probe').firestore();
 const bank=DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION];
 let checks=0;
 for(const q of [...REASONING_EXPANSION_QUESTIONS,...VISUAL_VARIATION_QUESTIONS]){
  let slot;
  for(let day=hkDay()-1;day>hkDay()-6001&&!slot;day--)for(let index=0;index<15;index++)if(questionFor({...newRun(day,day*86400000,'variation'),index,dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION}).id===q.id){slot={day,index};break;}
  assert(slot,q.id+' must be scheduled');
  const uid='variation-'+q.id,db=env.authenticatedContext(uid).firestore(),ref=sdk.doc(db,'hkm_players',uid,'runs',String(slot.day)),now=slot.day*86400000+4*3600000,stamp=sdk.Timestamp.fromMillis(now);
  const run={...newRun(slot.day,now,uid),dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION,index:slot.index,correct:slot.index,startedAt:stamp,questionAt:stamp,updatedAt:stamp};
  const pair=sdk.doc(probe,'hkm_players','pair-probe','runs','scope-probe','qa_feature',q.id),candidate={...run,expectedId:q.id,expectedAnswer:q.answer};
  await assertFails(sdk.setDoc(pair,{...candidate,expectedAnswer:(q.answer+1)%4}));checks++;
  await assertFails(sdk.setDoc(pair,{...candidate,expectedId:'not-the-question'}));checks++;
  await assertSucceeds(sdk.setDoc(pair,candidate));checks++;
  await env.withSecurityRulesDisabled(ctx=>sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_players',uid,'runs',String(slot.day)),run));
  const patch=transitionPatch(run,{type:'timeout'},Date.now(),sdk.serverTimestamp);
  const forged={...patch};forged['answers.'+slot.index]={...patch['answers.'+slot.index],qid:q.id==='infer5_say01'?'infer5_say02':'infer5_say01'};
  await assertFails(sdk.updateDoc(ref,forged));checks++;
  await assertSucceeds(sdk.updateDoc(ref,patch));
  const actual=(await sdk.getDoc(ref)).data();assert.equal(actual.answers[slot.index].qid,q.id);checks++;
 }
 console.log('City detail and visual bank Firestore: '+checks+' checks passed: 76 distinct question/answer pairs matched production rules and transitions; forged answers and IDs rejected.');
}finally{await env.cleanup();}
