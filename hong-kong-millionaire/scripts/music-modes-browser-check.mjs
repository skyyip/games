import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {adapter,RoomFixture} from './room-browser-fixture.mjs';
import {hkDay,newRun} from '../src/game.js';
import {newSession} from '../src/session-engine.js';
import {LEMON_TARGET_VERSION} from '../src/checkpoint-bonus.js';
const {build}=await import(process.env.BBL_ESBUILD_MODULE||'esbuild');
const {chromium}=await import(pathToFileURL(process.env.GRID_RUSH_PLAYWRIGHT_MODULE));
const base=process.env.HKM_TEST_URL,manifest=JSON.parse(await readFile(process.env.HKM_BUILD_DIR+'/build-manifest.json','utf8'));
const art=Object.fromEntries(Object.entries(manifest.assets).filter(([n])=>n.startsWith('hong-kong-millionaire/assets/')).flatMap(([n,url])=>[[n.split('/').at(-1).replace(/\.(svg|webp)$/,''),new URL('../'+url,base).href],[n.split('/').at(-1),new URL('../'+url,base).href]]));
const bundle=await build({entryPoints:[fileURLToPath(new URL('../src/app.js',import.meta.url))],bundle:true,write:false,format:'esm',logLevel:'silent',plugins:[{name:'music-modes-fixture',setup(b){
 b.onResolve({filter:/^\.\/cloud\.js$/},args=>args.importer.endsWith('/src/app.js')?{path:'fixture',namespace:'room'}:undefined);
 b.onLoad({filter:/.*/,namespace:'room'},()=>({contents:adapter+"\nexport const learningHistory=()=>Promise.resolve({runs:[],partial:false});",loader:'js'}));
 b.onLoad({filter:/\/src\/art\.js$/},()=>({contents:'export const ART='+JSON.stringify(art),loader:'js'}));
 b.onLoad({filter:/\/src\/(?:daily-feature-questions|visual-variation-questions|street-visual-questions|daily-visual-expansion|city-detail-visuals|hk-visual-expansion-2026)\.js$/},async args=>({contents:(await readFile(args.path,'utf8')).replace(/\.\/assets\/([^'\"]+)/g,(_,name)=>art[name]??('./assets/'+name)),loader:'js'}));
}}]});
const qa=new RoomFixture(),browser=await chromium.launch({headless:true}),errors=[];let checks=0;
async function open(uid,skew=0){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await context.addInitScript(({uid,now,skew})=>{
  globalThis.QA_UID=uid;globalThis.qaServerNow=now;globalThis.testNow=now+skew;globalThis.notes=[];
  const NativeDate=Date;globalThis.Date=class extends NativeDate{constructor(...a){super(...(a.length?a:[testNow]));}static now(){return testNow;}};
  const NativeAudio=AudioContext;globalThis.AudioContext=class extends NativeAudio{createOscillator(){const n=super.createOscillator(),start=n.start.bind(n);n.start=t=>{notes.push({time:t,type:n.type});return start(t);};return n;}};
 },{uid,now:qa.now,skew});
 await context.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 await context.route(base,async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace(/<script\b[^>]*type=["']module["'][^>]*>[\s\S]*?<\/script>/gi,'')});});
 const harness=new URL('music-qa.js',base).href;await context.route(harness,r=>r.fulfill({contentType:'text/javascript',body:bundle.outputFiles[0].text}));
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.exposeBinding('qaRPC',(_,name,args)=>qa.rpc(uid,name,args));
 await page.exposeBinding('qaWatch',({page},type,key,d)=>{qa.subscriptions.push({page,type,key,d,uid});setTimeout(()=>qa.broadcast(),0);});
 await page.goto(base,{waitUntil:'networkidle'});await page.addScriptTag({type:'module',url:harness});await page.waitForFunction(()=>!document.querySelector('#google-login').disabled);
 await page.locator('[data-close=support-gift-dialog]').click();await page.locator('#show-settings summary').click();await page.locator('#show-sound').check();return {context,page};
}
async function beatSpacing(page){await page.waitForTimeout(300);await page.evaluate(()=>{notes.length=0;});await page.waitForTimeout(1500);const times=await page.evaluate(()=>notes.filter(n=>n.type==='triangle').map(n=>n.time));assert(times.length>=3);const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);return gaps[Math.floor(gaps.length/2)];}
async function advance(page,ms,skew=0){qa.now+=ms;await page.evaluate(({now,skew})=>{qaServerNow=now;testNow=now+skew;},{now:qa.now,skew});}
try{
 for(const mode of ['daily','double','bonus','retry','weekend','room']){
  console.log('Music countdown',mode);qa.now=Date.UTC(2026,10,14,4);const start=qa.now,uid='music-'+mode,skew=mode==='room'?3600000:0;let r;
  if(['daily','double','bonus'].includes(mode)){
   r={...newRun(hkDay(start),start,uid),...(mode==='double'?{index:10,correct:10,doubleMode:true}:mode==='bonus'?{index:5,correct:5,bonusTimeFor:5,lemonTaps:60,lemonTargetVersion:LEMON_TARGET_VERSION}:{})};qa.dailyRuns.set(uid,r);
  }else{
   const id=mode==='room'?'ABCD2345':mode+'_music';
   if(mode==='room'){await qa.rpc(uid,'createRoom',[{code:id,topic:'all',entryFee:1000}]);await qa.rpc('music-peer','joinRoom',[id]);await qa.rpc(uid,'startRoom',[id]);}
   r=newSession({id,uid,kind:mode,seed:43210,topic:'all',...(mode==='room'?{room:id,roomMode:'async',deadlineAt:start+86400000}:{})},start);
   qa.sessions.set(qa.key(uid,id),r);Object.assign(qa.person(uid).w,{activeSession:id,activeKind:mode,activeRoom:mode==='room'?id:''});
  }
  const {page,context}=await open(uid,skew),balance=structuredClone(qa.person(uid)),questionAt=r.questionAt;
  if(['daily','double','bonus'].includes(mode)){await page.locator('#start').click();await page.locator('#game-screen').waitFor({state:'visible'});}else{await page.locator('#lobby-arcade').click();await page.locator('#arcade-clock').waitFor({state:'visible'});}
  if(mode==='bonus'){
   await advance(page,21000);await page.waitForFunction(()=>document.querySelector('#timer').textContent==='19');
   assert((await beatSpacing(page))>.25,'earned time must postpone urgent music');checks++;
   await advance(page,10000);
  }else if(mode==='double'){
   await advance(page,9000);await page.waitForFunction(()=>document.querySelector('#timer').textContent==='6');assert((await beatSpacing(page))>.22,'double must stay below its strongest passage at six seconds');checks++;
   await advance(page,1000);
  }else await advance(page,21000,skew);
  const gap=await beatSpacing(page);assert(gap<.215&&gap>.18,mode+' urgent rhythm must follow the visible countdown; got '+gap);checks++;
  assert.equal(r.questionAt,questionAt);assert.deepEqual(qa.person(uid),balance);checks+=2;
  if(mode==='room')assert((await page.locator('#arcade-clock').innerText()).includes('9 秒'),'room must follow server-adjusted time despite local clock skew');
  await context.close();
 }
 assert.deepEqual(errors,[]);console.log('Music modes browser: '+checks+' checks passed; daily, double, bonus, retry, weekend and room keep their existing deadlines.');
}finally{await browser.close();}
