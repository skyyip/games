import test from 'node:test';
import assert from 'node:assert/strict';
import {checkpointDuration, checkpointEventsValid, checkpointEvaluation as evaluate} from '../src/checkpoint-games.js';
import {waveTwoEvaluation, waveTwoSchedule, waveTwoBlade, waveTwoReceiptEvents} from '../src/checkpoint-wave-two.js';
const kinds=['dimsum','chop','beat','dragon'],seed=42;
const stackEvents=(offset=0)=>waveTwoSchedule('dimsum',seed).map(o=>({t:o.at-20,type:'tray',x:o.x+offset}));
const beatEvents=()=>waveTwoSchedule('beat',seed).filter(o=>!o.patron).map(o=>({t:o.at,type:'paper',id:o.id}));
function cuts(){let t=0;return waveTwoSchedule('chop',seed).map(guide=>{while(t<10000&&Math.abs(waveTwoBlade(t)-guide.x)>1)t++;return {t:t++,type:'cut'};});}
test('wave two schedules are reproducible, seed dependent and all games reserve full duration',()=>{
 for(const kind of kinds){assert.equal(checkpointDuration(kind),kind==='dragon'?8000:10000);assert.deepEqual(waveTwoSchedule(kind,seed),waveTwoSchedule(kind,seed));assert.deepEqual(evaluate(kind,seed,[],1234),evaluate(kind,seed,[],1234));}
 for(const kind of ['dimsum','chop','beat'])assert.notDeepEqual(waveTwoSchedule(kind,seed),waveTwoSchedule(kind,seed+1));
});
test('dim sum catches eight seeded baskets, needs six stable layers and collapses on accumulated offset',()=>{
 const opportunities=waveTwoSchedule('dimsum',seed);assert.equal(opportunities.length,8);
 assert.equal(evaluate('dimsum',seed,stackEvents(),10000).score,8);
 assert.equal(evaluate('dimsum',seed,stackEvents().slice(0,6),opportunities[5].at).score,6);
 assert.equal(evaluate('dimsum',seed,stackEvents(),opportunities[0].at-1).score,0);
 const collapse=evaluate('dimsum',seed,stackEvents(12),10000);assert.equal(collapse.collapsed,true);assert.equal(collapse.score,0);
 assert.equal(evaluate('dimsum',seed,[{t:0,type:'tray',x:0}],10000).score,0);
});
test('chopping commits exactly seven cuts into eight pieces; inaccurate cuts cannot be retried',()=>{
 const success=evaluate('chop',seed,cuts(),10000);assert.equal(success.score,7);assert.equal(success.pieces,8);assert.equal(success.cuts.length,7);
 assert.equal(evaluate('chop',seed,cuts().slice(0,6),10000).score,6);
 const spam=evaluate('chop',seed,Array.from({length:7},()=>({t:0,type:'cut'})),10000);assert.ok(spam.score<7);assert.equal(spam.pieces,8);
 assert.equal(checkpointEventsValid('chop',[...cuts(),{t:9999,type:'cut'}]),false);
});
test('beat has eight villains/four patrons; needs every villain within beat and no patron hits',()=>{
 const papers=waveTwoSchedule('beat',seed);assert.equal(papers.length,12);assert.equal(papers.filter(o=>o.patron).length,4);
 assert.equal(evaluate('beat',seed,beatEvents(),10000).score,8);
 assert.equal(evaluate('beat',seed,beatEvents().slice(0,7),10000).score,7);
 const patron=papers.find(o=>o.patron),events=[...beatEvents(),{t:patron.at,type:'paper',id:patron.id}].sort((a,b)=>a.t-b.t);
 assert.equal(evaluate('beat',seed,events,10000).score,0);
 const villain=papers.find(o=>!o.patron);assert.equal(evaluate('beat',seed,[{t:villain.start,type:'paper',id:villain.id},{t:villain.at,type:'paper',id:villain.id}],10000).score,0);
});
test('dragon requires twelve unique targets before eight seconds; duplicates add nothing',()=>{
 const events=waveTwoSchedule('dragon',seed).map(o=>({t:o.id*100,type:'incense',id:o.id}));
 assert.equal(evaluate('dragon',seed,events,8000).score,12);assert.equal(evaluate('dragon',seed,events.slice(0,11),8000).score,11);
 assert.equal(evaluate('dragon',seed,[events[0],events[0]],8000).score,1);assert.equal(evaluate('dragon',seed,events,500).score,6);
});
test('all wave two engines reject malformed evidence, ordering, extra keys, duration boundaries and excessive input',()=>{
 const good={dimsum:{t:1,type:'tray',x:50},chop:{t:1,type:'cut'},beat:{t:1,type:'paper',id:0},dragon:{t:1,type:'incense',id:0}};
 for(const kind of kinds){for(const events of [[{...good[kind],t:-1}],[{...good[kind],t:checkpointDuration(kind)}],[{...good[kind],t:1.5}],[{...good[kind],extra:true}],[{...good[kind],t:2},good[kind]],Array.from({length:257},()=>good[kind])]){assert.equal(checkpointEventsValid(kind,events),false);assert.equal(evaluate(kind,seed,events,10000).score,0);}}
 for(const x of [-1,101,1.5])assert.equal(checkpointEventsValid('dimsum',[{t:0,type:'tray',x}]),false);
 for(const kind of ['beat','dragon'])for(const id of [-1,12,1.5])assert.equal(checkpointEventsValid(kind,[{t:0,type:kind==='beat'?'paper':'incense',id}]),false);
});

test('canonical evidence preserves every reachable score across seeds',()=>{
 for(const seed of [0,1,2,42,99999])for(const [kind,max]of [['dimsum',8],['chop',7],['beat',8],['dragon',12]])for(let score=0;score<=max;score++){const events=waveTwoReceiptEvents(kind,seed,score);assert.equal(checkpointEventsValid(kind,events),true,`${kind}/${seed}/${score}`);assert.equal(evaluate(kind,seed,events,checkpointDuration(kind)).score,score,`${kind}/${seed}/${score}`);}
});


test('current tray catches the centred starter and recovers one severe tilt',()=>{
 const seed=42,ed=7;
 assert.equal(waveTwoEvaluation('dimsum',seed,[],1400,ed).score,1);
 const opportunities=waveTwoSchedule('dimsum',seed,ed);
 const events=opportunities.slice(1).map(o=>({t:o.at-50,type:'tray',x:o.x-(o.id<=2?15:0)}));
 const result=waveTwoEvaluation('dimsum',seed,events,10000,ed);
 assert.equal(result.recoveredAt,opportunities[2].at);
 assert.equal(result.score,7);
});

test('current beat penalties deduct one hit without erasing the other hits',()=>{
 const seed=42,ed=7;
 const papers=waveTwoSchedule('beat',seed,ed);
 const patron=papers.find(p=>p.patron);
 const hits=papers.filter(p=>!p.patron).concat(patron).sort((a,b)=>a.at-b.at).map(({id,at})=>({t:at,type:'paper',id}));
 assert.equal(waveTwoEvaluation('beat',seed,hits,10000,6).score,0);
 assert.equal(waveTwoEvaluation('beat',seed,hits,10000,ed).score,7);
});
