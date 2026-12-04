// Verify that selecting bank data before resolving a question preserves all historical editions.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,Timestamp} from 'firebase/firestore';
import {newRun,questionFor,hkDay} from '../src/game.js';
import {DAILY_FEATURE_BANKS} from '../src/daily-feature-questions.js';
import {FESTIVAL_WINDOWS} from '../src/calendar-features.js';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8097')throw Error('Local demo emulator required');
const production=await readFile(new URL('../firestore.rules',import.meta.url),'utf8'),marker='   match /runs/{day} {';
assert(production.includes(marker));
const rules=production.replace(marker,`${marker}
    match /qa_feature/{id} {
   allow create: if request.auth.uid=='edition-probe'
    && dailyQuestion(request.resource.data)==[request.resource.data.expectedId,request.resource.data.expectedAnswer];
    }`);
const env=await initializeTestEnvironment({projectId:'demo-hk-millionaire',firestore:{rules}});
try{
 await env.clearFirestore();const db=env.authenticatedContext('edition-probe').firestore();
 const days=[...new Set([0,3,6,9].map(month=>hkDay(Date.UTC(2026,month,14,4))).concat([17,20,21,23,24].map(day=>hkDay(Date.UTC(2026,11,day,4)))).concat(Object.keys(FESTIVAL_WINDOWS).map(Number).filter(day=>day>=hkDay(Date.UTC(2026,0,1))&&day<hkDay(Date.UTC(2027,0,1)))))];
 let checks=0;
 for(const edition of Object.keys(DAILY_FEATURE_BANKS).map(Number))for(const day of days)for(let index=0;index<15;index++){
  const now=day*86400000+14400000,base={...newRun(day,now,'edition-probe'),dailyFeatures:true,dailyFeatureEdition:edition,index},q=questionFor(base),stamp=Timestamp.fromMillis(now);
  const candidate={...base,startedAt:stamp,expectedId:q.id,expectedAnswer:q.answer},ref=doc(db,'hkm_players','edition-probe','runs','scope-probe','qa_feature',edition+'-'+day+'-'+index);
  if(index===7){await assertFails(setDoc(ref,{...candidate,expectedId:'forged-question'}));await assertFails(setDoc(ref,{...candidate,expectedAnswer:(q.answer+1)%4}));checks+=2;}
  await assertSucceeds(setDoc(ref,candidate));checks++;
 }
 // Feature-disabled and pre-ordering runs still resolve through their original regular banks.
 for(const ordered of [false,true])for(let index=0;index<15;index++){
  const now=Date.UTC(2026,11,4,4),base={...newRun(hkDay(now),now,'edition-probe'),index,dailyFeatures:false};if(!ordered)delete base.questionOrderEdition;
  const q=questionFor(base);await assertSucceeds(setDoc(doc(db,'hkm_players','edition-probe','runs','scope-probe','qa_feature','regular-'+ordered+'-'+index),{...base,startedAt:Timestamp.fromMillis(now),expectedId:q.id,expectedAnswer:q.answer}));checks++;
 }
 console.log('Feature edition Firestore: '+checks+' checks passed across '+Object.keys(DAILY_FEATURE_BANKS).length+' editions and '+days.length+' seasonal/festival days; forged IDs/answers rejected.');
}finally{await env.cleanup();}
