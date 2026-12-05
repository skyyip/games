import test from 'node:test';
import assert from 'node:assert/strict';
import * as show from '../src/showtime-model.js';
const run=(index=0,extra={})=>({phase:'playing',index,count:15,...extra});
const profile=(r,left)=>{assert.equal(typeof show.musicProfile,'function','music must respond to question stage and remaining time');return show.musicProfile(r,left);};
test('the quiz score gets faster through the prize stages',()=>{
 const stages=[0,5,10].map(index=>profile(run(index),30000));
 assert.deepEqual(stages.map(s=>s.stage),['warm','tense','final']);
 assert(stages[0].bpm<stages[1].bpm&&stages[1].bpm<stages[2].bpm);
});
test('normal play enters its strongest passage at exactly ten seconds',()=>{
 for(const kind of [undefined,'retry','weekend','room']){
  const r=run(0,{kind});assert.equal(profile(r,10001).urgent,false);assert.equal(profile(r,10000).urgent,true);
  assert(profile(r,10000).bpm>profile(run(14,{kind}),30000).bpm);
  assert(profile(r,1000).bpm>profile(r,10000).bpm);
 }
});
test('Double or Nothing reserves its urgent passage for the last five seconds',()=>{
 const r=run(10,{doubleMode:true});assert.equal(profile(r,10000).urgent,false);assert.equal(profile(r,5001).urgent,false);assert.equal(profile(r,5000).urgent,true);
 assert.equal(profile(run(9,{doubleMode:true}),10000).urgent,true);
 assert(profile(r,1000).bpm>profile(r,5000).bpm);
});
test('revealed, expired and finished questions produce no background score',()=>{
 for(const r of [null,run(0,{phase:'reveal'}),run(0,{phase:'finished'})])assert.equal(profile(r,10000),null);
 assert.equal(profile(run(),0),null);assert.equal(profile(run(),-1),null);
 assert.equal(profile(run(),undefined).urgent,false);
});
