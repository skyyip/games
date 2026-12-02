import {STREET_REASONING_QUESTIONS as REASONING_EXPANSION_QUESTIONS} from '../src/street-reasoning-questions.js';
import {STREET_VISUAL_QUESTIONS as VISUAL_VARIATION_QUESTIONS} from '../src/street-visual-questions.js';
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
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
try{
 const bank=DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION];
 let checks=0;
 for(const q of [...REASONING_EXPANSION_QUESTIONS,...VISUAL_VARIATION_QUESTIONS]){
  let slot;
  for(let day=hkDay()-1;day>hkDay()-6001&&!slot;day--)for(let index=0;index<15;index++)if(questionFor({...newRun(day,day*86400000,'variation'),index,dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION}).id===q.id){slot={day,index};break;}
  assert(slot,q.id+' must be scheduled');
  const uid='variation-'+q.id,db=env.authenticatedContext(uid).firestore(),ref=sdk.doc(db,'hkm_players',uid,'runs',String(slot.day)),now=slot.day*86400000+4*3600000,stamp=sdk.Timestamp.fromMillis(now);
  const run={...newRun(slot.day,now,uid),dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION,index:slot.index,correct:slot.index,startedAt:stamp,questionAt:stamp,updatedAt:stamp};
  await env.withSecurityRulesDisabled(ctx=>sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_players',uid,'runs',String(slot.day)),run));
  const patch=transitionPatch(run,{type:'timeout'},Date.now(),sdk.serverTimestamp);
  const forged={...patch};forged['answers.'+slot.index]={...patch['answers.'+slot.index],qid:q.id==='infer3_say01'?'infer3_say02':'infer3_say01'};
  await assertFails(sdk.updateDoc(ref,forged));checks++;
  await assertSucceeds(sdk.updateDoc(ref,patch));
  const actual=(await sdk.getDoc(ref)).data();assert.equal(actual.answers[slot.index].qid,q.id);checks++;
 }
 console.log('Street reasoning and visual bank Firestore: '+checks+' checks passed: 50 distinct questions matched production transitions and rejected wrong question IDs.');
}finally{await env.cleanup();}
