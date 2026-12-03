import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
const {build}=await import(process.env.BBL_ESBUILD_MODULE||'esbuild');
const {chromium}=await import(pathToFileURL(process.env.GRID_RUSH_PLAYWRIGHT_MODULE));
const src=fileURLToPath(new URL('../src/',import.meta.url));
const bundle=await build({stdin:{contents:"import {installShowtime} from './showtime.js';globalThis.soundUI=installShowtime();",resolveDir:src,loader:'js'},bundle:true,format:'esm',write:false,logLevel:'silent'});
const browser=await chromium.launch({headless:true});let checks=0;const errors=[];
const root='http://127.0.0.1:5496/';
async function open(saved){
 const context=await browser.newContext({serviceWorkers:'block'});
 await context.addInitScript(saved=>{
  if(saved)localStorage.setItem('sky.hkm.show.settings.v1',JSON.stringify(saved));
  globalThis.notes=[];globalThis.ended=0;
  const Native=window.AudioContext;
  window.AudioContext=class extends Native{
   constructor(){super();globalThis.audioContext=this;globalThis.analyser=this.createAnalyser();analyser.fftSize=2048;}
   createGain(){const n=super.createGain(),connect=n.connect.bind(n);n.connect=(...args)=>{if(args[0]===this.destination)connect(analyser);return connect(...args);};return n;}
   createOscillator(){const n=super.createOscillator(),start=n.start.bind(n),set=n.frequency.setValueAtTime.bind(n.frequency);let frequency;
    n.frequency.setValueAtTime=(v,t)=>{frequency=v;return set(v,t);};
    n.start=t=>{notes.push({time:t,frequency,type:n.type});n.addEventListener('ended',()=>ended++);return start(t);};return n;}
  };
 },saved);
 await context.route('**/*',r=>r.fulfill({contentType:r.request().url().endsWith('qa.js')?'text/javascript':'text/html',body:r.request().url().endsWith('qa.js')?bundle.outputFiles[0].text:'<!doctype html><html><body><main id="main"><div class="round-heading"></div><p id="title-note"></p><section id="result-screen"><div class="result-actions"></div></section></main><script type="module" src="/qa.js"></script></body></html>'}));
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(root);await page.waitForFunction(()=>globalThis.soundUI);await page.locator('#show-settings summary').click();return {context,page};
}
const run=(index=0,extra={})=>({uid:'audio-player',day:20790,phase:'playing',index,count:15,questionAt:1000,...extra});
async function play(page,r,left){await page.evaluate(({r,left})=>soundUI.update(r,true,left),{r,left});}
async function sample(page,ms=1300){
 await page.evaluate(()=>{notes.length=0;});await page.waitForTimeout(ms);
 return page.evaluate(()=>({notes:[...notes],rms:(()=>{const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);return Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length);})()}));
}
function spacing(sample){const times=sample.notes.filter(n=>n.type==='triangle').map(n=>n.time);assert(times.length>=3,'sample needs three motif notes');const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);return gaps[Math.floor(gaps.length/2)];}
async function quiet(page){await page.waitForTimeout(160);const count=await page.evaluate(()=>notes.length);await page.waitForTimeout(650);assert.equal(await page.evaluate(()=>notes.length),count,'silence must not schedule more notes');assert(await page.evaluate(()=>{if(audioContext.state!=='running')return true;const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs))<.001;}),'scheduled voices must stop or fade away');checks+=2;}
try{
 const {page,context}=await open();assert.equal(await page.evaluate(()=>globalThis.audioContext),undefined);checks++;
 await play(page,run(),30000);await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>notes.length),0);checks++;
 await page.locator('#show-sound').check();await page.waitForFunction(()=>audioContext.state==='running');
 const warm=await sample(page,1600);assert(warm.notes.filter(n=>n.type==='triangle').length>=3,'background needs a repeating suspense motif, beyond a single heartbeat');assert(warm.rms>.0002);checks+=2;
 await play(page,run(10),30000);const final=await sample(page,1600);assert(spacing(final)<spacing(warm),'later questions must play faster');checks++;
 await play(page,run(0,{questionAt:2000}),10000);const urgent=await sample(page,1600);assert(spacing(urgent)<spacing(final),'the final ten seconds must exceed the normal final-stage tempo');checks++;
 await play(page,run(10,{doubleMode:true,questionAt:3000}),6000);const doubleBefore=await sample(page,1600);
 await play(page,run(10,{doubleMode:true,questionAt:3000}),5000);const doubleLast=await sample(page,1600);assert(spacing(doubleLast)<spacing(doubleBefore),'double warning begins at five seconds');checks++;
 await page.locator('#show-music').uncheck();await quiet(page);
 const n=await page.evaluate(()=>notes.length);await page.evaluate(()=>soundUI.feedback({outcome:'correct'}));await page.waitForTimeout(100);assert((await page.evaluate(()=>notes.length))>n,'answer feedback works with music disabled');checks++;
 await page.locator('#show-music').check();await page.waitForTimeout(150);await play(page,run(10,{phase:'reveal'}),0);await quiet(page);
 await play(page,run(10),0);await quiet(page);
 await play(page,run(10),5000);await page.waitForTimeout(150);await page.evaluate(()=>soundUI.pause(true));await quiet(page);
 await page.evaluate(()=>soundUI.pause(false));await play(page,run(10),5000);await page.waitForTimeout(150);await page.locator('#show-sound').uncheck();await quiet(page);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('sky.hkm.show.settings.v1')).sound),false);checks++;
 await page.locator('#show-sound').check();await play(page,run(10),5000);await page.waitForTimeout(150);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await quiet(page);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});await play(page,run(10),5000);assert((await sample(page,800)).rms>.0002);checks++;
 await page.evaluate(()=>soundUI.update(null,false,0));await quiet(page);
 const regressions=[];
 await page.evaluate(r=>{notes.length=0;soundUI.update(r,true,5);},run(0,{questionAt:4000}));await page.waitForTimeout(320);
 if(await page.evaluate(()=>notes.length>0))regressions.push('expired question scheduled fresh notes between UI updates');
 await play(page,run(0,{questionAt:5000}),200);await page.waitForTimeout(40);
 const stalled=await page.evaluate(()=>{const end=performance.now()+350;while(performance.now()<end){}const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs));});
 if(stalled>.001)regressions.push('sustained notes crossed the deadline during a main-thread stall');
 await play(page,run(0,{phase:'reveal'}),0);await page.evaluate(()=>soundUI.feedback({outcome:'correct'}));await page.waitForTimeout(35);
 await page.evaluate(()=>soundUI.pause(true));await page.waitForTimeout(650);await page.evaluate(async()=>{soundUI.pause(false);await soundUI.unlock();});await page.waitForTimeout(160);
 const stale=await page.evaluate(()=>{const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs));});
 if(stale>.001)regressions.push('answer feedback from before the pause replayed on resume');
 assert.deepEqual(regressions,[]);checks+=3;
 await play(page,run(10),5000);await page.waitForTimeout(150);await page.evaluate(()=>soundUI.destroy());await quiet(page);
 await context.close();
 const disabled=await open({sound:false,music:true,volume:.2,gentle:false});await play(disabled.page,run(10),5000);await disabled.page.waitForTimeout(300);assert.equal(await disabled.page.evaluate(()=>globalThis.audioContext),undefined);checks++;await disabled.context.close();
 const unavailable=await open();await unavailable.page.evaluate(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined;});await unavailable.page.locator('#show-sound').check();assert((await unavailable.page.locator('#show-sound-status').textContent()).includes('仍可正常答題'));checks++;await unavailable.context.close();
 assert.deepEqual(errors,[]);console.log('Suspense music browser: '+checks+' checks passed with real Web Audio.');
}finally{await browser.close();}
