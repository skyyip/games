import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {QUESTIONS} from '../src/questions.js';
import {newRun,act,questionFor,QUESTION_PLANS,BANK_VERSION} from '../src/game.js';
import {newSession,sessionQid} from '../src/session-engine.js';
import {DAILY_FEATURE_BANKS,dailyFeatureQuestion} from '../src/daily-feature-questions.js';
const DAILY_FEATURE_EDITION=20;
const text=QUESTIONS.filter(q=>q.id.startsWith('infer5_'));
const photos=DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].photos.filter(q=>/^ph(?:17[6-9]|18[0-9]|19[0-9]|20[0-6])$/.test(q.id));
const day=20786,uid='city-detail-learner';
test('new batch contains 15 sayings, 15 reverse questions and 15 paired-clue puzzles with unique answers and sources',()=>{
 assert.equal(text.length,45);assert.deepEqual([1,2,3].map(t=>text.filter(q=>q.tier===t).length),[15,15,15]);assert(text.every(q=>QUESTIONS.includes(q)));
 for(const q of [...text,...photos]){assert.equal(new Set(q.options).size,4,q.id);assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);assert(q.hint&&q.explanation&&q.source.label);assert.equal(new URL(q.source.url).protocol,'https:');}
 for(const q of text){assert(existsSync(new URL('../assets/'+q.art+'.svg',import.meta.url)));if(q.tier===2){assert.equal(q.polarity,'incorrect');assert(q.question.includes('【唔啱】'));}if(q.tier===3){assert(q.clueReasoning);assert(q.question.includes('線索①')&&q.question.includes('線索②'));}}
});
test('all 76 additions reach actual daily rounds, grade both correct and wrong choices, and paired clues remain above $60000',()=>{
 const wanted=new Set([...text,...photos].map(q=>q.id)),found=new Set();
 for(let d=day;d<day+6000&&found.size<wanted.size;d++)for(let index=0;index<15;index++){const now=d*86400000+14400000,r={...newRun(d,now,uid),index,correct:index,dailyFeatures:true,dailyFeatureEdition:DAILY_FEATURE_EDITION},q=questionFor(r);if(wanted.has(q.id)&&!found.has(q.id)){found.add(q.id);assert.equal(act(r,{type:'answer',choice:q.answer},now).outcome,'correct');assert.equal(act(r,{type:'answer',choice:(q.answer+1)%4},now).outcome,'wrong');if(q.clueReasoning)assert(index>=10);}}
 assert.equal(found.size,76,[...wanted].filter(id=>!found.has(id)).join(','));
});
test('all new text questions reach retry, weekend and comprehensive rooms without within-round repeats',()=>{
 const horizon=Math.max(...QUESTION_PLANS[BANK_VERSION].map(p=>p.ids.length))*4;
 for(const kind of ['retry','weekend','room']){const seen=new Set();for(const d of kind==='retry'?[day,day+1,day+2]:[day])for(let seed=0;seed<horizon;seed++){const r=newSession({id:'coverage',uid,kind,seed},d*86400000),ids=Array.from({length:r.count},(_,i)=>sessionQid(r,i));assert.equal(new Set(ids).size,r.count);ids.forEach(id=>seen.add(id));}assert(text.every(q=>seen.has(q.id)),kind);}
});
test('31 new image packs have the requested 10/6/5/10 split and explicit answer direction',()=>{
 assert.equal(photos.length,31);for(const [prefix,count]of [['三真一錯',10],['真假雙胞胎',6],['四圖找破綻',5],['香港執相找碴',10]])assert.equal(photos.filter(q=>q.category.startsWith(prefix)).length,count);
 for(const q of photos){assert(DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].photos.includes(q));assert.equal(q.choiceImages.length,4);assert.equal(q.polarity,q.category.startsWith('三真一錯')||q.category.startsWith('四圖找破綻')?'incorrect':'correct');}
});
test('all 124 choices are actual WebP files with separate paths and useful image data',()=>{
 const paths=new Set(),hashes=new Set();for(const q of photos)for(const p of q.choiceImages){paths.add(p);const bytes=readFileSync(new URL('../'+p,import.meta.url));assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length>3000,p);hashes.add(createHash('sha256').update(bytes).digest('hex'));}assert.equal(paths.size,124);assert(hashes.size>=100);
});
test('daily photos remain exactly two and both rare visual formats remain occasional',()=>{
 let twins=0,glitches=0;for(let d=day;d<day+366;d++){const qs=Array.from({length:15},(_,i)=>dailyFeatureQuestion(d,i,DAILY_FEATURE_EDITION)).filter(q=>q?.choiceImages);assert.equal(qs.length,2);assert.equal(new Set(qs.map(q=>q.id)).size,2);twins+=qs.some(q=>q.category.startsWith('真假雙胞胎'));glitches+=qs.some(q=>q.category.startsWith('四圖找破綻'));}assert(twins>=30&&twins<=45);assert(glitches>=30&&glitches<=45);
});
test('new records and image paths do not replace any existing question or photo pack',()=>{
 const oldIds=new Set([...QUESTIONS.filter(q=>!text.includes(q)),...DAILY_FEATURE_BANKS[18].photos].map(q=>q.id)),oldPrompts=new Set([...QUESTIONS.filter(q=>!text.includes(q)),...DAILY_FEATURE_BANKS[18].photos].map(q=>q.question)),oldImages=new Set(DAILY_FEATURE_BANKS[18].photos.flatMap(q=>q.choiceImages));for(const q of [...text,...photos]){assert(!oldIds.has(q.id));assert(!oldPrompts.has(q.question));}assert(photos.flatMap(q=>q.choiceImages).every(p=>!oldImages.has(p)));
});
