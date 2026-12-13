import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game,seededRandom} from '../src/game.js';
import {makeCells,buildAdjacency} from '../src/geometry.js';
let content;
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>content,setItem:(key,value)=>{content=value;}}});
const storage=await import('../src/storage.js');
const extreme=new Game('extreme',seededRandom(1),()=>0).result('circle');
const order=new Game('order',seededRandom(1),()=>0).result('circle');
const adj=buildAdjacency(makeCells('circle',seededRandom('focuscells-v1-circle')));
const snake=new Game('snake',seededRandom(1),()=>0,{adjacency:adj}).result('circle');
const snakeHard=new Game('snake_hard',seededRandom(2),()=>0,{adjacency:adj}).result('circle');
const chromaSingle=new Game('chroma_single',seededRandom(3),()=>0).result('circle');
const chromaCycle=new Game('chroma_cycle',seededRandom(4),()=>0).result('heart');
const fogGame=new Game('memory_fog',seededRandom(5),()=>2500);
fogGame.start();fogGame.beginRecall();
for(let a=0;a<3;a++){const o=fogGame.click(fogGame.waveCells[1]);if(o.type==='wave-fail'){fogGame.nextWave();fogGame.beginRecall();}}
const memoryFog=fogGame.result('circle');
let blinkClock=0;
const blinkGame=new Game('blink',seededRandom(9),()=>blinkClock);
blinkGame.start();blinkClock=3000;blinkGame.beginBlinkMask();blinkGame.beginBlinkHunt();
for(const idx of [...blinkGame.activeCells].filter(i=>i!==blinkGame.morphIndex).slice(0,3))blinkGame.click(idx);
const blink=blinkGame.result('circle');
const anomaly=new Game('anomaly',seededRandom(10),()=>5000).result('heart');
const blitzGame=new Game('blitz',seededRandom(6),()=>5000);
blitzGame.start();blitzGame.freeze('finished');
const blitz=blitzGame.result('heart');
const peakGame=new Game('peak',seededRandom(7),()=>6000,{adjacency:adj});
peakGame.start();peakGame.click(peakGame.peakNextMoves()[0]);peakGame.freeze('finished');
const peak=peakGame.result('circle');
const peakDaily=peakGame.result('circle','2026-12-13');
let fuseClock=0;
const fuseGame=new Game('fuse',seededRandom(8),()=>fuseClock,{adjacency:adj});
fuseGame.start();
while(fuseGame.status==='playing'){fuseClock+=1000;fuseGame.stepFuse();}
const fuse=fuseGame.result('circle');
const legacy={...extreme,id:'legacy',rounds:5};
test('local load discards old five-round scores and keeps other modes',()=>{
 content=JSON.stringify({best:{extreme:legacy,extreme3:extreme,order,snake,snake_hard:snakeHard,chroma_single:chromaSingle,chroma_cycle:chromaCycle,memory_fog:memoryFog,blink,anomaly,blitz,peak,'daily_2026-12-13_peak':peakDaily,fuse},history:[legacy,extreme,order,snake,snakeHard,chromaSingle,chromaCycle,memoryFog,blink,anomaly,blitz,peak,peakDaily,fuse],sound:false,vibration:true});
 const loaded=storage.load();
 assert.deepEqual(Object.keys(loaded.best),['extreme3','order','snake','snake_hard','chroma_single','chroma_cycle','memory_fog','blink','anomaly','blitz','peak','daily_2026-12-13_peak','fuse']);
 assert.deepEqual(loaded.history.map(run=>run.id),[extreme.id,order.id,snake.id,snakeHard.id,chromaSingle.id,chromaCycle.id,memoryFog.id,blink.id,anomaly.id,blitz.id,peak.id,peakDaily.id,fuse.id]);
 assert.equal(loaded.sound,false);
});
test('cloud merge cannot restore legacy five-round bests or history',()=>{
 storage.saved.best={};storage.saved.history=[];
 storage.mergeCloud({best:{extreme:legacy,extreme3:extreme,order},history:[legacy,extreme,order]});
 assert.deepEqual(Object.keys(storage.saved.best),['extreme3','order']);
 assert.ok(storage.saved.history.every(run=>run.id!=='legacy'));
});
test('invalid or blocked storage leaves a playable empty session',()=>{
 for(const value of ['{',JSON.stringify({best:{order:{mode:'order'}},history:[null,{}]})]){
  content=value;assert.deepEqual(storage.load().history,[]);assert.deepEqual(storage.load().best,{});
 }
 const previous=globalThis.localStorage;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('blocked')}});
 assert.deepEqual(storage.load().best,{});assert.equal(storage.persist(),false);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:previous});
});
test('cartoon shape unlocks follow player account and are never stored in localStorage',()=>{
 content=JSON.stringify({best:{},history:[],unlockedShapes:['chiikawa','usagi']});
 assert.deepEqual(storage.load().unlockedShapes,[]);
 storage.mergeCloud({unlockedShapes:['chiikawa']});
 assert.deepEqual(storage.saved.unlockedShapes,['chiikawa']);
 storage.persist();
 assert.equal('unlockedShapes' in JSON.parse(content),false);
 // Switching to another account replaces unlocks strictly with that account's records.
 storage.mergeCloud({unlockedShapes:['usagi']});
 assert.deepEqual(storage.saved.unlockedShapes,['usagi']);
 // Logging out clears account unlocks cleanly.
 storage.clearAccountUnlocks();
 assert.deepEqual(storage.saved.unlockedShapes,[]);
});
