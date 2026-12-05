import {FESTIVALS} from '../src/calendar-features.js';
// Verify every new late-stage question resolves identically in production rules and the game engine.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import {DAILY_FEATURE_BANKS,DAILY_FEATURE_EDITION,dailyFeatureQuestion} from '../src/daily-feature-questions.js';
import {newRun,hkDay} from '../src/game.js';
import {transitionPatch} from '../src/cloud-transition.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
try{
 const bank=DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION];
 let checks=0;
 for(const q of [...bank.photos.filter(q=>q.category.includes('雙胞胎')),...bank.seasons.flat().filter(q=>q.id.startsWith('cal_season')), ...FESTIVALS.map(f=>f.question)]){
  let slot;
  for(let day=hkDay()-1;day>hkDay()-1001&&!slot;day--)for(const index of [6,7,11])if(dailyFeatureQuestion(day,index,DAILY_FEATURE_EDITION)?.id===q.id){slot={day,index};break;}
  assert(slot,q.id+' must be scheduled');
  const uid='calendar-'+q.id,db=env.authenticatedContext(uid).firestore(),ref=sdk.doc(db,'hkm_players',uid,'runs',String(slot.day)),now=slot.day*86400000+4*3600000,stamp=sdk.Timestamp.fromMillis(now);
  const run={...newRun(slot.day,now,uid),dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION,index:slot.index,correct:slot.index,startedAt:stamp,questionAt:stamp,updatedAt:stamp};
  await env.withSecurityRulesDisabled(ctx=>sdk.setDoc(sdk.doc(ctx.firestore(),'hkm_players',uid,'runs',String(slot.day)),run));
  const patch=transitionPatch(run,{type:'timeout'},Date.now(),sdk.serverTimestamp);
  await assertSucceeds(sdk.updateDoc(ref,patch));
  const actual=(await sdk.getDoc(ref)).data();assert.equal(actual.answers[slot.index].qid,q.id);checks++;
 }
 console.log('Calendar and twin question bank Firestore: '+checks+' distinct questions matched production transitions.');
}finally{await env.cleanup();}
