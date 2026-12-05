import test from 'node:test';
import assert from 'node:assert/strict';
import {createCheckpointClock} from '../src/checkpoint-clock.js';
test('checkpoint clock follows its server anchor monotonically, ignoring device wall time',()=>{
 let mono=25;const read=createCheckpointClock(123000,()=>mono);
 assert.equal(read(),123000);mono+=150;assert.equal(read(),123150);
 mono-=100;assert.equal(read(),123150);mono=1000;assert.equal(read(),123975);
});
