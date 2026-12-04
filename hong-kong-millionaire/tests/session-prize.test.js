import test from 'node:test';
import assert from 'node:assert/strict';
import {liveSessionPrize} from '../src/session-prize.js';

test('retry shows ladder earnings, then the insurance amount after a wrong answer',()=>{
 const run={kind:'retry',phase:'playing',correct:0};
 assert.equal(liveSessionPrize(run),0);
 assert.equal(liveSessionPrize({...run,correct:7}),20000);
 assert.equal(liveSessionPrize({...run,phase:'reveal',outcome:'correct',correct:10}),60000);
 for(const [correct,payout] of [[3,0],[7,8000],[12,60000]])
  assert.equal(liveSessionPrize({...run,phase:'reveal',outcome:'wrong',correct}),payout);
 assert.equal(liveSessionPrize({...run,phase:'reveal',outcome:'timeout',correct:7}),20000);
});

test('weekend live earnings respect the round cap and earnings for the run day',()=>{
 const run={kind:'weekend',phase:'playing',day:'2026-12-05',correct:4};
 assert.equal(liveSessionPrize({...run,correct:0}),0);
 assert.equal(liveSessionPrize(run),20000);
 assert.equal(liveSessionPrize({...run,correct:15}),50000);
 assert.equal(liveSessionPrize(run,{practiceDay:run.day,practiceEarned:190000}),10000);
 assert.equal(liveSessionPrize(run,{practiceDay:run.day,practiceEarned:200000}),0);
 assert.equal(liveSessionPrize(run,{practiceDay:'2026-12-04',practiceEarned:200000}),20000);
});

test('finished sessions show actual credit without subtracting it again; rooms have no live cash prize',()=>{
 const run={kind:'weekend',phase:'finished',day:'2026-12-05',correct:15,credit:10000};
 assert.equal(liveSessionPrize(run,{practiceDay:run.day,practiceEarned:200000}),10000);
 assert.equal(liveSessionPrize({...run,credit:0}),0);
 assert.equal(liveSessionPrize({...run,kind:'retry',payout:60000,credit:60000}),60000);
 assert.equal(liveSessionPrize({...run,kind:'retry',credit:undefined,payout:60000}),60000);
 assert.equal(liveSessionPrize({...run,kind:'room'}),null);
});
