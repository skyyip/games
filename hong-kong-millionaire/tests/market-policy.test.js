import test from 'node:test';import assert from 'node:assert/strict';
import {marketResult,parseMarketAction,sameMarketAction} from '../src/market-policy.js';
const id='12345678-1234-1234-1234-123456789abc';
test('a completed sale credits the entire asking price, even for a one-dollar card',()=>{
 for(const price of [1,101,1000000000])assert.equal(marketResult({type:'buy',listingId:id},{cardId:'hotdog',price}).proceeds,price);
});
test('market requests reject injected fields, invalid document IDs and prices',()=>{const a={type:'list',requestId:id,cardId:'hotdog',price:101};assert.deepEqual(parseMarketAction(a),a);for(const bad of [{...a,sellerUid:'victim'},{...a,fee:0},{...a,price:0},{...a,requestId:'../victim'},{...a,type:'sale'},null,[],{type:'cancel',requestId:id,listingId:'../../wallet'}])assert.throws(()=>parseMarketAction(bad));});
test('one receipt cannot be reused for another card, price or operation',()=>{const a={type:'list',requestId:id,cardId:'hotdog',price:101};assert(sameMarketAction(a,{price:101,cardId:'hotdog',requestId:id,type:'list'}));assert(!sameMarketAction(a,{...a,price:102}));assert(!sameMarketAction(a,{...a,cardId:'tram-foil'}));assert(!sameMarketAction(a,{type:'cancel',requestId:id,listingId:id}));});
