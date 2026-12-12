import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {STREET_REASONING_QUESTIONS as REASONING_EXPANSION_QUESTIONS} from '../src/street-reasoning-questions.js';
import {STREET_VISUAL_QUESTIONS as VISUAL_VARIATION_QUESTIONS} from '../src/street-visual-questions.js';
import {QUESTIONS} from '../src/questions.js';
import {newRun,act,questionFor,QUESTION_PLANS,BANK_VERSION} from '../src/game.js';
import {newSession,sessionQid} from '../src/session-engine.js';
import {DAILY_FEATURE_BANKS,dailyFeatureQuestion} from '../src/daily-feature-questions.js';
const DAILY_FEATURE_EDITION=20;
const firstDay=20786,uid='street-reasoning',text=REASONING_EXPANSION_QUESTIONS,photos=VISUAL_VARIATION_QUESTIONS;
test('36 new text records supply twelve sayings, twelve reverse questions and twelve paired-clue puzzles',()=>{
 assert.equal(text.length,36);assert.deepEqual([1,2,3].map(t=>text.filter(q=>q.tier===t).length),[12,12,12]);
 assert.equal(new Set(text.map(q=>q.id)).size,36);assert(text.every(q=>QUESTIONS.includes(q)));
 for(const q of [...text,...photos]){assert.equal(new Set(q.options).size,4,q.id);assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);assert(q.hint&&q.explanation&&q.source.label);assert.equal(new URL(q.source.url).protocol,'https:');}
 for(const q of text){assert(existsSync(new URL('../assets/'+q.art+'.svg',import.meta.url)));if(q.tier===2){assert.equal(q.polarity,'incorrect');assert(q.question.includes('【唔啱】'));}if(q.tier===3){assert(q.clueReasoning);assert(q.question.includes('線索①')&&q.question.includes('線索②'));}}
});
test('all additions reach actual daily feature plans, retain canonical grading, and paired clues stay above $60000',()=>{
 const wanted=new Set([...text,...photos].map(q=>q.id)),found=new Map();
 for(let day=firstDay;day<firstDay+6000&&found.size<wanted.size;day++)for(let index=0;index<15;index++){
  const now=day*86400000+14400000,run={...newRun(day,now,uid),index,correct:index,dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION},q=questionFor(run);
  if(wanted.has(q.id)&&!found.has(q.id)){found.set(q.id,{day,index});assert.equal(act(run,{type:'answer',choice:q.answer},now).outcome,'correct');assert.equal(act(run,{type:'answer',choice:(q.answer+1)%4},now).outcome,'wrong');if(q.clueReasoning)assert(index>=10);}
 }
 assert.equal(found.size,50,[...wanted].filter(id=>!found.has(id)).join(','));
});
test('new text content reaches retry, weekend and comprehensive rooms without duplicates',()=>{
 const horizon=Math.max(...QUESTION_PLANS[BANK_VERSION].map(p=>p.ids.length))*4;
 for(const kind of ['retry','weekend','room']){const seen=new Set();for(const day of kind==='retry'?[firstDay,firstDay+1,firstDay+2]:[firstDay])for(let seed=0;seed<horizon;seed++){const r=newSession({id:'reach',uid,kind,seed},day*86400000),ids=Array.from({length:r.count},(_,i)=>sessionQid(r,i));assert.equal(new Set(ids).size,r.count);for(const id of ids)seen.add(id);}assert(text.every(q=>seen.has(q.id)),kind);}
});
test('14 visual packs contain 8 three-true sets, 3 twins and 3 glitches, using 56 separate readable image assets',()=>{
 assert.equal(photos.length,14);assert.equal(photos.filter(q=>q.category.startsWith('三真一錯')).length,8);assert.equal(photos.filter(q=>q.category.startsWith('真假雙胞胎')).length,3);assert.equal(photos.filter(q=>q.category.startsWith('四圖找破綻')).length,3);
 const hashes=new Set(),paths=new Set();for(const q of photos){assert(DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].photos.includes(q));assert.equal(q.choiceImages.length,4);for(const path of q.choiceImages){paths.add(path);const bytes=readFileSync(new URL('../'+path,import.meta.url));assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length>3000);hashes.add(createHash('sha256').update(bytes).digest('hex'));}if(!q.category.includes('雙胞胎'))assert.equal(q.polarity,'incorrect');}
 assert.equal(paths.size,56);assert.equal(hashes.size,56);
});
test('new rotation retains exactly two daily photos and keeps the two rare visual formats occasional',()=>{
 let twins=0,glitches=0;for(let day=firstDay;day<firstDay+366;day++){const qs=Array.from({length:15},(_,i)=>dailyFeatureQuestion(day,i,DAILY_FEATURE_EDITION)).filter(q=>q?.choiceImages);assert.equal(qs.length,2);assert.equal(new Set(qs.map(q=>q.id)).size,2);twins+=qs.some(q=>q.category.includes('雙胞胎'));glitches+=qs.some(q=>q.category.startsWith('四圖找破綻'));}assert(twins>30&&twins<45);assert(glitches>30&&glitches<45);
});

test('this batch adds independent IDs, question wording and image files beyond the previous batch',async()=>{const {REASONING_EXPANSION_QUESTIONS:previous}=await import('../src/reasoning-expansion-questions.js');const {VISUAL_VARIATION_QUESTIONS:previousPhotos}=await import('../src/visual-variation-questions.js');const prior=[...previous,...previousPhotos],ids=new Set(prior.map(q=>q.id)),prompts=new Set(prior.map(q=>q.question)),images=new Set(previousPhotos.flatMap(q=>q.choiceImages));for(const q of [...text,...photos]){assert(!ids.has(q.id));assert(!prompts.has(q.question));}assert(photos.flatMap(q=>q.choiceImages).every(path=>!images.has(path)));});
