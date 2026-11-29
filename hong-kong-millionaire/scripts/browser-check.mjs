import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {newRun,act,hkDay,questionFor,presentation,earned} from '../src/game.js';
const module=process.env.GRID_RUSH_PLAYWRIGHT_MODULE;
if(!module)throw Error('Set GRID_RUSH_PLAYWRIGHT_MODULE to a Playwright module exposing chromium');
const {chromium}=await import(pathToFileURL(module));
const base=process.env.HKM_TEST_URL||'http://127.0.0.1:5436/games/hong-kong-millionaire/';
const NOW=Date.UTC(2026,10,14,4),KEY='sky.hk-millionaire.today.v1';
const browser=await chromium.launch({headless:true}),errors=[];let checks=0;
async function context(width=390,height=900,configured=false){const c=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});await c.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());await c.addInitScript(({now,configured})=>{if(!configured)globalThis.HK_MILLIONAIRE_FIREBASE_CONFIG=null;let saved;try{saved=localStorage.getItem('qa.hkm.clock');}catch{}globalThis.__hkmNow=Number(saved)||now;const Native=Date;globalThis.Date=class extends Native{constructor(...args){super(...(args.length?args:[globalThis.__hkmNow]));}static now(){return globalThis.__hkmNow;}};Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{globalThis.__hkmShare=text;}}});Object.defineProperty(navigator,'share',{value:async data=>{globalThis.__hkmNativeShare=data;}});},{now:NOW,configured});c.on('page',p=>p.on('pageerror',e=>errors.push(e.stack)));return c;}
async function open(c){const p=await c.newPage();await p.goto(base,{waitUntil:'networkidle'});return p;}
const state=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)).run,KEY);
async function waitRun(p,phase,index){await p.waitForFunction(({key,phase,index})=>{const r=JSON.parse(localStorage.getItem(key))?.run;return r?.phase===phase&&(index===undefined||r.index===index);},{key:KEY,phase,index});}
async function answer(p,correct=true){const r=await state(p),q=questionFor(r),choice=(q.answer+(correct?0:1))%4;await p.locator(`[data-choice="${choice}"]`).click();assert(await p.locator('#answer-dialog').evaluate(d=>d.open));await p.locator('#confirm-answer').click();await waitRun(p,correct&&r.index<14?'reveal':'finished',r.index);checks++;}
async function next(p){const r=await state(p);await p.locator('#next-question').click();await waitRun(p,'playing',r.index+1);}
async function seed(p,correct){let r=newRun(hkDay(NOW),NOW);for(let i=0;i<correct;i++){r=act(r,{type:'answer',choice:questionFor(r).answer},NOW+100);r=act(r,{type:'next'},NOW+200);}await p.evaluate(({key,run})=>localStorage.setItem(key,JSON.stringify({day:run.day,owner:'guest',token:crypto.randomUUID(),revision:0,run})),{key:KEY,run:r});await p.reload({waitUntil:'networkidle'});await p.locator('#start').click();}
try{
 for(const [width,height]of [[320,850],[390,900],[812,375],[1280,900]]){const c=await context(width,height),p=await open(c);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);for(const id of ['book-open','board-open','account-open'])assert(await p.locator('#'+id).getAttribute('aria-label'));await p.screenshot({path:`/tmp/hkm-lobby-${width}.png`,fullPage:true});await p.locator('#start').click();await waitRun(p,'playing',0);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await p.screenshot({path:`/tmp/hkm-game-${width}.png`,fullPage:true});assert.equal(await p.locator('#options button').count(),4);await c.close();checks+=4;}
 const c=await context(),p=await open(c);await p.locator('#start').click();await p.locator('#life-half').click();await p.waitForFunction(()=>document.querySelectorAll('.option.is-removed').length===2);assert.equal(await p.locator('#life-half').isDisabled(),true);const at=(await state(p)).questionAt;await p.locator('#life-phone').click();await p.locator('#phone-dialog').waitFor({state:'visible'});assert((await p.locator('#phone-hint').textContent()).length>8);assert.equal((await state(p)).questionAt,at);await p.locator('[data-close="phone-dialog"]').last().click();await p.locator('#life-audience').click();await p.locator('#audience-dialog').waitFor({state:'visible'});assert.equal((await p.locator('.audience-row>span').allTextContents()).reduce((n,s)=>n+parseInt(s),0),100);await p.locator('[data-close="audience-dialog"]').last().click();const modes=new Set();for(let i=0;i<15;i++){const r=await state(p);modes.add(presentation(r.day,r.index).mode);await answer(p);if(i<14)await next(p);}assert.equal((await state(p)).payout,1000000);assert.equal(await p.locator('#result-prize').textContent(),'$1,000,000');assert.equal(await p.locator('#result-title').textContent(),'百萬富翁');if(await p.locator('#celebration-dialog').isVisible())await p.locator('[data-close="celebration-dialog"]').last().click();await p.locator('#copy-share').click();assert((await p.evaluate(()=>__hkmShare)).includes('🟩'.repeat(15)));assert(!(await p.evaluate(()=>__hkmShare)).includes(questionFor(await state(p)).question));await p.locator('#native-share').click();assert((await p.evaluate(()=>__hkmNativeShare.text)).includes('百萬富翁'));await p.locator('#review-today').click();assert.equal(await p.locator('#review-list .book-card').count(),15);await p.locator('#review-list .book-card').first().click();assert.equal(new URL(await p.locator('#detail-source').getAttribute('href')).protocol,'https:');assert.equal(await p.locator('#favourite-question').isVisible(),false);await p.locator('[data-close="detail-dialog"]').click();await p.locator('[data-close="review-dialog"]').click();await p.screenshot({path:'/tmp/hkm-result-390.png',fullPage:true});await p.reload({waitUntil:'networkidle'});await p.locator('#start').click();assert.equal(await p.locator('#result-screen').isVisible(),true);assert.equal((await state(p)).payout,1000000);await c.close();checks+=12;
 for(const count of [5,10]){const c=await context(),p=await open(c);await seed(p,count);await answer(p,false);assert.equal((await state(p)).payout,count===5?8000:60000);await c.close();checks++;}
 {
  const c=await context(320,640),p=await open(c);
  await seed(p,4);await answer(p);
  await p.locator('#bonus-open').click();
  await p.locator('#bonus-start').click();
  const tea=p.locator('#bonus-tea');
  await tea.waitFor({state:'visible'});
  assert.equal(await tea.evaluate(e=>e===document.activeElement),true);
  for(let i=0;i<22;i++)await p.keyboard.press('Space');
  await p.locator('#bonus-result').filter({hasText:'+10 秒'}).waitFor({state:'visible'});
  await p.locator('#bonus-dialog').waitFor({state:'hidden'});
  await next(p);
  await p.locator('#bonus-time').click();
  await p.waitForFunction(()=>document.querySelector('#timer').textContent==='40');
  assert.equal(await p.locator('#timer').textContent(),'40');
  assert.equal((await state(p)).bonusTimeFor,5);
  for(let i=5;i<10;i++){await answer(p);if(i<9)await next(p);}
  await p.locator('#bonus-open').click();
  await p.locator('#bonus-start').click();
  const genuine=['彌敦道','軒尼詩道','皇后大道中','上海街','亞皆老街','砵蘭街','德輔道中','窩打老道','齋啡','鴛鴦','凍檸茶','華田'];
  const cards=p.locator('#bonus-cards button');
  await cards.first().waitFor({state:'visible'});
  assert.equal(await cards.count(),6);
  const names=await cards.allTextContents(),real=names.filter(name=>genuine.includes(name));
  assert.equal(real.length,4);
  const fake=p.getByRole('button',{name:names.find(name=>!genuine.includes(name)),exact:true});
  await fake.click();await fake.click();
  for(const name of real)await p.getByRole('button',{name,exact:true}).click();
  await p.locator('#bonus-submit').click();
  await p.locator('#bonus-dialog').waitFor({state:'hidden'});
  await next(p);
  await p.locator('#life-half').click();
  await p.waitForFunction(()=>document.querySelectorAll('.option.is-removed').length===2);
  assert.equal(await p.locator('#bonus-remove').isDisabled(),true);
  await answer(p);await next(p);
  await p.locator('#bonus-remove').click();
  await p.waitForFunction(()=>document.querySelectorAll('.option.is-removed').length===1);
  assert.equal(await p.locator('.option.is-removed').count(),1);
  assert.notEqual((await state(p)).bonusRemovedChoice,questionFor(await state(p)).answer);
  await p.reload({waitUntil:'networkidle'});
  await p.locator('#start').click();
  await p.locator('#game-screen').waitFor({state:'visible'});
  assert.equal(await p.locator('.option.is-removed').count(),1);
  await c.close();checks+=9;
 }
 {const c=await context(),p=await open(c);await seed(p,14);await p.locator('#walk').click();await p.locator('#confirm-walk').click();await waitRun(p,'finished',14);assert.equal((await state(p)).payout,500000);await c.close();checks++;}
 {const c=await context(),p=await open(c);await seed(p,10);const r=await state(p);await p.evaluate(now=>{__hkmNow=now;localStorage.setItem('qa.hkm.clock',now);},r.questionAt+29000);await p.reload({waitUntil:'networkidle'});await p.locator('#start').click();assert.equal((await state(p)).questionAt,r.questionAt);assert.equal((await state(p)).phase,'playing');await p.evaluate(()=>{__hkmNow+=1001;});await waitRun(p,'finished',10);assert.equal((await state(p)).payout,60000);assert.equal((await state(p)).reason,'timeout');await c.close();checks+=3;}
 {const c=await context(),p=await open(c);await p.locator('#start').click();await waitRun(p,'playing',0);const token=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).token,KEY),p2=await open(c);await p2.locator('#start').click();assert.equal(await p2.evaluate(key=>JSON.parse(localStorage.getItem(key)).token,KEY),token);await answer(p);await p2.waitForFunction(()=>document.querySelector('#next-question').hidden===false);await c.close();checks+=2;}
 {const c=await context(390,900,true),p=await open(c);await p.locator('#account-open').click();await p.waitForFunction(()=>!document.querySelector('#google-login').disabled,{},{timeout:15000});assert.equal(await p.locator('#email-login').isDisabled(),false);await c.close();checks++;}
 {const c=await context(1280,900),p=await c.newPage();await p.goto(new URL('../',base).href,{waitUntil:'networkidle'});const cards=await p.locator('[data-game]').evaluateAll(nodes=>nodes.map(n=>n.dataset.game));assert.equal(cards.at(-1),'hong-kong-millionaire');await c.close();checks++;}
 assert.deepEqual(errors,[]);console.log(JSON.stringify({checks,modes:[...modes],viewports:4,pageErrors:errors.length}));
}finally{await browser.close();}
