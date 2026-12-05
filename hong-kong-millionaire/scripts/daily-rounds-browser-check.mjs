// Full application and real Auth/Firestore SDK. Run against local demo emulators.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {questionFor,hkDay} from '../src/game.js';
import {eggQuestion} from '../src/daily-extras.js';
const {build}=await import(process.env.BBL_ESBUILD_MODULE||'esbuild');
const {chromium}=await import(pathToFileURL(process.env.GRID_RUSH_PLAYWRIGHT_MODULE));
const base=process.env.HKM_TEST_URL,built=process.env.HKM_BUILD_DIR;
assert(base&&built&&process.env.GCLOUD_PROJECT==='demo-hk-millionaire');
const manifest=JSON.parse(await readFile(built+'/build-manifest.json','utf8'));
const art=Object.fromEntries(Object.entries(manifest.assets).filter(([name])=>name.startsWith('hong-kong-millionaire/assets/')).flatMap(([name,url])=>[[name.split('/').at(-1).replace(/\.(svg|webp)$/,''),new URL('../'+url,base).href],[name.split('/').at(-1),new URL('../'+url,base).href]]));
const entry=fileURLToPath(new URL('../src/app.js',import.meta.url));
const bundle=await build({entryPoints:[entry],bundle:true,write:false,format:'esm',logLevel:'silent',plugins:[{name:'daily-observation',setup(b){
 b.onLoad({filter:/\/src\/app\.js$/},async args=>args.path===entry?{contents:(await readFile(args.path,'utf8'))+'\nglobalThis.__qaCloud=cloud;',loader:'js'}:undefined);
 b.onLoad({filter:/\/src\/(?:daily-feature-questions|visual-variation-questions|street-visual-questions|daily-visual-expansion|city-detail-visuals)\.js$/},async args=>({contents:(await readFile(args.path,'utf8')).replace(/\.\/assets\/([^'"]+)/g,(_,name)=>art[name]??('./assets/'+name)),loader:'js'}));
 b.onLoad({filter:/\/src\/art\.js$/},()=>({contents:'export const ART='+JSON.stringify(art),loader:'js'}));
}}]});
const browser=await chromium.launch({headless:true}),errors=[];let checks=0;
const check=(value,want)=>{assert.deepEqual(value,want);checks++;};
async function call(page,method,...args){return page.evaluate(async({method,args})=>globalThis.__qaCloud[method](...args),{method,args});}
async function open(width){
 const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
 await context.addInitScript(()=>{globalThis.HK_MILLIONAIRE_FIREBASE_CONFIG={apiKey:'demo-key',authDomain:'demo-hk-millionaire.firebaseapp.com',projectId:'demo-hk-millionaire',appId:'demo-hk-millionaire'};globalThis.HK_MILLIONAIRE_EMULATORS=true;});
 await context.grantPermissions(['local-network-access'],{origin:new URL(base).origin});
 await context.route(base,async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace(/<script\b[^>]*type=["']module["'][^>]*>[\s\S]*?<\/script>/gi,'')});});
 const harness=new URL('daily-qa.js',base).href;await context.route(harness,route=>route.fulfill({contentType:'text/javascript',body:bundle.outputFiles[0].text}));
 const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
 async function load(){await page.goto(base,{waitUntil:'domcontentloaded'});await page.addScriptTag({type:'module',url:harness});await page.waitForFunction(()=>globalThis.__qaCloud&&!document.querySelector('#google-login').disabled);}
 await load();return {context,page,load};
}
async function dismiss(page){await page.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));}
async function settled(page,attendance=false){await page.locator('#result-screen').waitFor({state:'visible'});await page.waitForFunction(()=>!document.querySelector('#start').disabled);if(attendance){await page.locator('#attendance-dialog').waitFor({state:'visible'});await page.locator('#attendance-dialog button').click();}await dismiss(page);}
async function seedDailyBoard(day){
 const writes=[];
 for(let player=0;player<60;player++)for(const round of [1,2]){
  const uid='board-player-'+player,id=uid+'_'+day+(round===2?'_2':'');
  writes.push({update:{name:'projects/demo-hk-millionaire/databases/(default)/documents/hkm_results/'+id,fields:{uid:{stringValue:uid},displayName:{stringValue:uid},day:{integerValue:String(day)},prize:{integerValue:'8000'},timeMs:{integerValue:String(player*2+round)},lifelinesLeft:{integerValue:'3'},correct:{integerValue:'5'},reason:{stringValue:'walk'},completedAt:{timestampValue:new Date().toISOString()}}}});
 }
 const response=await fetch('http://127.0.0.1:8097/v1/projects/demo-hk-millionaire/databases/(default)/documents:commit',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({writes})});assert(response.ok,await response.text());
}
async function answer(page,id){
 const run=await call(page,'currentRun',id),q=questionFor(run);
 await page.locator('#options [data-choice="'+q.answer+'"]').click();await page.locator('#confirm-answer').click();
 await page.waitForFunction(()=>!document.querySelector('#next-question').hidden&&!document.querySelector('#next-question').disabled||!document.querySelector('#result-screen').hidden);
 check((await page.locator('#game-status').textContent()).includes('permission-denied'),false);
 if(run.index===eggQuestion(run.day,6)?.index&&run.eggAllowed!==false){
  await page.locator('#egg-options button').nth(eggQuestion(run.day,6).answer).click();
  await page.waitForFunction(()=>!document.querySelector('#next-question').disabled);
 }
}
async function next(page,index){
 await page.locator('#next-question').click();
 if(index===9){await page.locator('#double-dialog').waitFor({state:'visible'});await page.locator('#double-accept').click();}
 await page.waitForFunction(()=>!document.querySelector('#confirm-answer').hidden&&!document.querySelector('#options button').disabled);
}
try{
 for(const width of [390,1280]){
  const {context,page,load}=await open(width),email='daily-'+width+'-'+Date.now()+'@example.test';
  await call(page,'emailLogin',email,'Test-only-365!',true);
  await page.waitForFunction(()=>!document.querySelector('#signed-in').hidden&&!document.querySelector('#start').disabled);
  await dismiss(page);check(await page.locator('#daily-quota').textContent(),'今日剩餘 2／2 局');
  await page.locator('#start').click();await page.locator('#game-screen').waitFor({state:'visible'});
  const day=hkDay(),first=await call(page,'currentRun',day);check(first.index,0);
  for(let index=0;index<10;index++){await answer(page,String(day));await next(page,index);}
  check((await call(page,'currentRun',day)).doubleMode,true);
  await page.locator('#walk').click();await page.locator('#confirm-walk').click();await settled(page,true);
  check(await page.locator('#next-daily-round').isVisible(),true);check(await page.locator('#result-prize').textContent(),'$60,000');
  await page.evaluate(()=>{globalThis.qaRealNow=Date.now;Date.now=()=>globalThis.qaRealNow()+86400000;});
  await page.waitForFunction(()=>document.querySelector('#next-daily-round').hidden);
  check(await page.locator('#tomorrow-title').textContent(),'今日新挑戰已開放。');
  await page.evaluate(()=>{Date.now=globalThis.qaRealNow;});await page.locator('#next-daily-round').waitFor({state:'visible'});
  await page.locator('#next-daily-round').click();await page.locator('#game-screen').waitFor({state:'visible'});
  const second=await call(page,'currentRun',day+'_2');check([second.dailyRound,second.index,second.eggAllowed],[2,0,false]);
  await load();await dismiss(page);await page.waitForFunction(()=>!document.querySelector('#start').disabled);
  check(await page.locator('#daily-quota').textContent(),'今日剩餘 0／2 局 · 第2局進行中');
  await page.locator('#start').click();await page.locator('#game-screen').waitFor({state:'visible'});
  check((await call(page,'currentRun',day+'_2')).questionAt,second.questionAt);
  for(let index=0;index<15;index++){
   await answer(page,day+'_2');
   if(index<14)await next(page,index);
  }
  await settled(page);check(await page.locator('#next-daily-round').isVisible(),false);
  const profile=await call(page,'account');check([profile.total,profile.games,profile.dailyRewardTotal],[2060000,2,10000]);
  const rows=await call(page,'leaderboard','daily');check(rows.filter(row=>row.uid===profile.uid).map(row=>row.prize),[2000000]);
  await page.locator('#result-home').click();check(await page.locator('#daily-quota').textContent(),'今日剩餘 0／2 局');
  await page.locator('#start').click();await settled(page);check((await call(page,'account')).games,2);
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  if(width===1280){await seedDailyBoard(day);const crowded=await call(page,'leaderboard','daily');check(crowded.length,50);check(new Set(crowded.map(row=>row.uid)).size,50);check(crowded.some(row=>row.uid===profile.uid),true);}
  await context.close();
 }
 // Smoke the actual hashed production entry, including all module resolution.
 const rawContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await rawContext.grantPermissions(['local-network-access'],{origin:new URL(base).origin});
 await rawContext.addInitScript(()=>{globalThis.HK_MILLIONAIRE_FIREBASE_CONFIG={apiKey:'demo-key',authDomain:'demo-hk-millionaire.firebaseapp.com',projectId:'demo-hk-millionaire',appId:'demo-hk-millionaire'};globalThis.HK_MILLIONAIRE_EMULATORS=true;});
 const rawPage=await rawContext.newPage();rawPage.on('pageerror',error=>errors.push(error.message));
 await rawPage.goto(base,{waitUntil:'domcontentloaded'});await rawPage.waitForFunction(()=>!document.querySelector('#google-login').disabled);await dismiss(rawPage);
 await rawPage.locator('#account-open').click();await rawPage.locator('#email').fill('daily-built-'+Date.now()+'@example.test');await rawPage.locator('#password').fill('Test-only-365!');await rawPage.locator('#register-account').check();await rawPage.locator('#email-login').click();
 await rawPage.waitForFunction(()=>!document.querySelector('#signed-in').hidden&&!document.querySelector('#start').disabled);await dismiss(rawPage);
 await rawPage.locator('#start').click();await rawPage.locator('#game-screen').waitFor({state:'visible'});
 for(let round=1;round<=2;round++){
  await rawPage.locator('#walk').click();await rawPage.locator('#confirm-walk').click();await settled(rawPage,round===1);
  check(await rawPage.locator('#next-daily-round').isVisible(),round===1);
  if(round===1){await rawPage.locator('#next-daily-round').click();await rawPage.locator('#game-screen').waitFor({state:'visible'});}
 }
 await rawPage.locator('#result-home').click();check(await rawPage.locator('#daily-quota').textContent(),'今日剩餘 0／2 局');
 await rawContext.close();
 check(errors,[]);console.log(`Daily two-round browser checks passed: ${checks}`);
}finally{await browser.close();}
