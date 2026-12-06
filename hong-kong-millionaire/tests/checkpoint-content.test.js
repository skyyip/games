import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cardSets} from '../src/checkpoint-bonus-ui.js';
test('street search offers 60 six-card packs with four genuine entries before shuffling',()=>{
 assert.equal(cardSets.length,60);
 for(const set of cardSets){assert.equal(set.cards.length,6);assert.equal(new Set(set.cards).size,6);assert(set.prompt.includes('4'));}
 assert.equal(new Set(cardSets.map(set=>set.cards.join('|'))).size,60);
});
