import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {waveTwoEvaluation,waveTwoSchedule} from '../src/checkpoint-wave-two.js';
import {answerWithCheckpoint} from '../src/checkpoint-cloud.js';
import {newRun,hkDay,questionFor} from '../src/game.js';
import {emptyWallet} from '../src/economy.js';
test('generated Rules v2 functions stay within ten local let bindings',()=>{
 const source=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8');
 const clean=source.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\/\/[^\n]*/g,'');
 for(const m of clean.matchAll(/function\s+(\w+)\s*\([^)]*\)\s*\{/g)){
  let depth=1,end=m.index+m[0].length;for(;end<clean.length&&depth;end++)depth+=(clean[end]==='{')-(clean[end]==='}');
  const n=(clean.slice(m.index+m[0].length,end-1).match(/\blet\s+\w+\s*=/g)??[]).length;assert(n<=10,m[1]+' has '+n+' local bindings');
 }
});
test('no replayable tray input never earns dimsum cash eligibility, including seed76',()=>{
 for(let seed=0;seed<300;seed++)assert.equal(waveTwoEvaluation('dimsum',seed,[],10000).score,0,'seed'+seed);
 const events=waveTwoSchedule('dimsum',76).map(o=>({t:o.at-20,type:'tray',x:o.x}));assert.equal(waveTwoEvaluation('dimsum',76,events,10000).score,8);
});
test('all beat schedules retain a two second ready lead and fit ten seconds',()=>{
 for(let seed=0;seed<12;seed++){const papers=waveTwoSchedule('beat',seed);assert.equal(papers.filter(p=>!p.patron).length,8);assert(papers[0].at-180>=2000);assert(papers.at(-1).end<=10000);}
});
for(const eligible of [false,true])test((eligible?'wrong eligible':'ordinary correct')+' answers use only the transaction run read',async()=>{
 const now=Date.now(),uid='read-budget',run={...newRun(hkDay(now),now,uid),...(eligible?{index:5,correct:5,chopScore:7,chopBonusFrom:5,chopCash:0}:{})};
 const rRef=`hkm_players/${uid}/runs/${run.day}`,data=new Map([[rRef,run],[`hkm_players/${uid}`,{uid,total:0}],[`hkm_wallets/${uid}`,{...emptyWallet(uid,now),supportGift:50000}]]),reads=[],direct=[];
 const snap=ref=>({exists:()=>data.has(ref),data:()=>data.get(ref)});
 const c={db:{},doc:(_, ...parts)=>parts.join('/'),serverTimestamp:()=>now,getDocFromServer:async ref=>{direct.push(ref);return snap(ref);},runTransaction:async(_,fn)=>fn({get:async ref=>{reads.push(ref);return snap(ref);},update:(ref,patch)=>data.set(ref,{...data.get(ref),...patch}),set:(ref,value)=>data.set(ref,value)})};
 const q=questionFor(run),choice=eligible?(q.answer+1)%4:q.answer;
 await answerWithCheckpoint(c,uid,run.day,{type:'answer',choice},now,{phase:run.phase,index:run.index,questionAt:run.questionAt});
 assert.equal(data.get(rRef).outcome,eligible?'wrong':'correct');assert.deepEqual(direct,[]);assert.deepEqual(reads,[rRef]);assert.equal(data.get(rRef).chopCash,eligible?0:undefined);
});
