import {before, after, test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {dailySettings, MODES} from '../../src/game.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const port=process.env.FOCUSCELLS_TEST_PORT || '4301';
let server,browser;
const cloud=`export const firebaseReady=false;export let user=null,profile=null;
export async function initCloud(){}
export async function leaderboard(mode,day){(window.queries||=[]).push({mode,day});return window.boardRows||[]}
export function cloudError(e){return e?.message||'error'}`;
const duelCloud=`import { materializeDuelRoom, makeDuelSeed, normalizeDuelLobbyList } from './duel.js';
export const firebaseReady=true;export let user=null,profile=null;
export async function initCloud(){}
export async function leaderboard(mode,day){(window.queries||=[]).push({mode,day});return window.boardRows||[]}
export function cloudError(e){return e?.message||'error'}
const rooms=new Map(), subs=new Map(), lobby=new Map(), lobbySubs=new Set();
function nextTs(r){ const now=Date.now(); r._lastTs=Math.max(now,(r._lastTs||0)+1); return r._lastTs; }
function emit(code){
  const raw=rooms.get(code);
  const snap=raw?materializeDuelRoom(structuredClone(raw)):null;
  (subs.get(code)||[]).forEach(fn=>fn(snap));
}
function emitLobby(){
  const raw=Object.fromEntries([...lobby.entries()].map(([k,v])=>[k,structuredClone(v)]));
  const list=normalizeDuelLobbyList(raw);
  lobbySubs.forEach(fn=>fn(list,'local-uid'));
}
window.__duelSim={
  rooms,
  lobby,
  lobbySubCount(){ return lobbySubs.size; },
  publishLobbyRoom({code='55123',hostUid='remote-host',hostName='線上高手',shape='heart',variant='blitz',winMode='majority',tacticsEnabled=true,seed='duel-55123-r1-live'}={}){
    const createdAt=Date.now();
    rooms.set(code,{code,status:'waiting',variant,winMode,shape,seed,round:1,hostUid,hostName,guestUid:null,guestName:null,rematchA:false,rematchB:false,tacticsEnabled,isPublic:true,startedAt:null,forfeitBy:null,claims:{},tactics:{}});
    lobby.set(code,{code,hostUid,hostName,shape,variant,winMode,tacticsEnabled,createdAt});
    emitLobby();
  },
  removeLobbyRoom(code){
    lobby.delete(code);
    emitLobby();
  },
  guestJoin(code,guestName='粉方挑戰者'){
    const r=rooms.get(code);if(!r)return;
    r.guestUid='guest-uid';r.guestName=guestName;r.status='countdown';lobby.delete(code);emit(code);emitLobby();
  },
  opponentClaim(code,cellIndex){
    const r=rooms.get(code);if(!r)return null;
    const mat=materializeDuelRoom(r);
    const rk='r'+r.round;
    r.claims||={};r.claims[rk]||={};
    if(r.claims[rk][String(mat.step)])return {ok:false,reason:'stale'};
    r.claims[rk][String(mat.step)]={cell:cellIndex,by:'B',at:nextTs(r)};
    emit(code);
    return {ok:true};
  },
  opponentRematch(code){
    const r=rooms.get(code);if(!r)return;
    if(r.rematchA){
      r.status='countdown';r.round+=1;r.seed=makeDuelSeed(code,r.round);r.rematchA=false;r.rematchB=false;r.startedAt=null;r.forfeitBy=null;
    } else { r.rematchB=true; }
    emit(code);
  },
  opponentCastTactic(code,tacticId,extra={}){
    const r=rooms.get(code);if(!r||r.status!=='playing')return {ok:false};
    const mat=materializeDuelRoom(r);
    const rk='r'+r.round;
    r.tactics||={};r.tactics[rk]||={};
    const key='B_'+tacticId;
    if(r.tactics[rk][key])return {ok:false,reason:'used'};
    r.tactics[rk][key]={id:tacticId,by:'B',step:mat.authoritativeStep,at:nextTs(r),salt:extra.salt||'oppsalt',...(Number.isInteger(extra.targetCell)?{targetCell:extra.targetCell}:{})};
    emit(code);
    return {ok:true};
  },
  hostCastTactic(code,tacticId,extra={}){
    const r=rooms.get(code);if(!r||r.status!=='playing')return {ok:false};
    const mat=materializeDuelRoom(r);
    const rk='r'+r.round;
    r.tactics||={};r.tactics[rk]||={};
    const key='A_'+tacticId;
    if(r.tactics[rk][key])return {ok:false,reason:'used'};
    r.tactics[rk][key]={id:tacticId,by:'A',step:mat.authoritativeStep,at:nextTs(r),salt:extra.salt||'hostsalt',...(Number.isInteger(extra.targetCell)?{targetCell:extra.targetCell}:{})};
    emit(code);
    return {ok:true};
  },
  setNextSeed(seed){ window.__duelNextSeed=seed; },
  seedWaitingRoom(code='48291',seed='duel-48291-r1-fixed'){
    rooms.set(code,{code,status:'waiting',variant:'order',winMode:'majority',shape:'circle',seed,round:1,hostUid:'host-uid',hostName:'藍方房主',guestUid:null,guestName:null,rematchA:false,rematchB:false,tacticsEnabled:true,startedAt:null,forfeitBy:null,claims:{},tactics:{}});
  }
};
export async function createDuelRoom({variant='order',winMode='majority',shape='circle',hostName='',tacticsEnabled=true,isPublic=true}={}){
  const code='48291';
  const seed=window.__duelNextSeed||'duel-48291-r1-fixed';
  const publicRoom=Boolean(isPublic);
  const name=hostName||'藍方玩家';
  rooms.set(code,{code,status:'waiting',variant,winMode,shape,seed,round:1,hostUid:'host-uid',hostName:name,guestUid:null,guestName:null,rematchA:false,rematchB:false,tacticsEnabled:Boolean(tacticsEnabled),isPublic:publicRoom,startedAt:null,forfeitBy:null,claims:{},tactics:{}});
  if(publicRoom){
    lobby.set(code,{code,hostUid:'host-uid',hostName:name,shape,variant,winMode,tacticsEnabled:Boolean(tacticsEnabled),createdAt:Date.now()});
  } else {
    lobby.delete(code);
  }
  emitLobby();
  return {code,role:'A',uid:'host-uid'};
}
export async function castDuelTactic({code,round,role,tacticId,step,salt='',targetCell=null}){
  const r=rooms.get(code);if(!r||r.round!==round||r.status!=='playing'||!r.tacticsEnabled)return {ok:false,reason:'disabled'};
  const rk='r'+round;
  r.tactics||={};r.tactics[rk]||={};
  const key=role+'_'+tacticId;
  if(r.tactics[rk][key])return {ok:false,reason:'used'};
  r.tactics[rk][key]={id:tacticId,by:role,step,at:nextTs(r),...(salt?{salt}:{}),...(Number.isInteger(targetCell)?{targetCell}:{})};
  emit(code);
  return {ok:true};
}
export async function joinDuelRoom({code,guestName=''}){
  const r=rooms.get(code);if(!r)throw new Error('找不到此 5 位數房間碼');
  if(r.status!=='waiting'||r.guestUid||r.forfeitBy)throw new Error('這個房間已經滿員或對戰已結束。');
  r.guestUid='guest-uid';r.guestName=guestName||'粉方玩家';r.status='countdown';lobby.delete(code);emit(code);emitLobby();
  return {code,role:'B',uid:'guest-uid'};
}
export function subscribeDuelLobby(onUpdate){
  lobbySubs.add(onUpdate);
  emitLobby();
  return ()=>lobbySubs.delete(onUpdate);
}
export function subscribeDuelRoom(code,role,onUpdate){
  if(!subs.has(code))subs.set(code,new Set());
  subs.get(code).add(onUpdate);
  emit(code);
  return ()=>subs.get(code)?.delete(onUpdate);
}
export async function beginDuelPlay(code,round){
  const r=rooms.get(code);if(!r||r.round!==round||r.status!=='countdown')return;
  r.status='playing';r.startedAt=Date.now();emit(code);
}
export async function claimDuelCell({code,round,step,cellIndex,role}){
  const r=rooms.get(code);if(!r||r.round!==round||r.status!=='playing')return {ok:false,reason:'not_playing'};
  const rk='r'+round;
  r.claims||={};r.claims[rk]||={};
  if(r.claims[rk][String(step)])return {ok:false,reason:'stale'};
  r.claims[rk][String(step)]={cell:cellIndex,by:role,at:nextTs(r)};
  emit(code);
  return {ok:true};
}
export async function markDuelFinished(code){
  const r=rooms.get(code);if(r)r.status='finished';
}
export async function requestDuelRematch(code,role){
  const r=rooms.get(code);if(!r||!r.guestUid||r.forfeitBy)return {reset:false};
  const opp=role==='A'?r.rematchB:r.rematchA;
  if(opp){
    r.status='countdown';r.round+=1;r.seed=makeDuelSeed(code,r.round);r.rematchA=false;r.rematchB=false;r.startedAt=null;r.forfeitBy=null;
    emit(code);return {reset:true,round:r.round};
  }
  if(role==='A')r.rematchA=true;else r.rematchB=true;
  emit(code);return {reset:false};
}
export async function leaveDuelRoom(code,role){
  const r=rooms.get(code);if(!r||r.status==='finished')return;
  r.status='finished';r.forfeitBy=role;emit(code);
}`;
before(async()=>{
  server=spawn(process.execPath,['scripts/serve.js'],{cwd:root,env:{...process.env,PORT:port},stdio:['ignore','pipe','inherit']});
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(([code])=>{throw new Error('Test server exited: '+code)})]);
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{}),args:['--no-sandbox']});
});
after(async()=>{await browser?.close();server?.kill();});
async function pageFor(t,time='2026-12-12T12:00:00Z',cloudBody=cloud){
  const page=await browser.newPage({viewport:{width:375,height:667}});
  t.after(()=>page.close());
  const errors=[];page.on('pageerror',error=>errors.push(error.message));t.after(()=>assert.deepEqual(errors,[]));
  const date=new Date(time);await page.clock.install({time:date});await page.clock.pauseAt(new Date(+date+1000));
  await page.route('https://www.googletagmanager.com/**',route=>route.fulfill({contentType:'text/javascript',body:''}));
  await page.route('**/src/cloud.js',route=>route.fulfill({body:cloudBody,contentType:'text/javascript'}));
  await page.goto(`http://127.0.0.1:${port}/`);
  return page;
}
async function start(page,mode){
  if(mode==='snake'||mode==='snake_hard'){
    await page.locator('[data-lobby-tab=lab]').click();
    await page.locator(`[data-snake-difficulty=${mode}]`).click();
  } else if(mode==='chroma_single'||mode==='chroma_cycle'){
    await page.locator('[data-lobby-tab=lab]').click();
    await page.locator(`[data-chroma-difficulty=${mode}]`).click();
  } else if(mode==='memory_fog'||mode==='blink'||mode==='anomaly'||mode==='blitz'||mode==='fuse'||mode==='sonar'||mode==='cluster'||mode==='sumlink'||mode==='contagion'){
    await page.locator('[data-lobby-tab=lab]').click();
  } else if(mode==='peak'){
    await page.locator('[data-lobby-tab=arcade]').click();
    assert.equal(await page.locator('#preview').isVisible(),true);
  }
  await page.locator(`[data-mode=${mode}]`).click();await page.clock.runFor(3100);
}
async function matchPair(page){
  const values=await page.locator('#board text').allTextContents();
  const second=values.findIndex((value,index)=>values.indexOf(value)!==index);
  await page.locator('.cell').nth(values.indexOf(values[second])).dispatchEvent('click');
  await page.locator('.cell').nth(second).dispatchEvent('click');
}
async function finish(page,mode){
  if(mode==='pair')await matchPair(page);
  else if(mode==='order')for(let number=1;number<=60;number++)await page.locator(`.cell[aria-label="${number}"]`).dispatchEvent('click');
  else for(let round=1;round<=3;round++){
    const values=(await page.locator('#board text').allTextContents()).map(value=>Number(value.replace('−','-')));
    const maximum=(await page.locator('#task').getAttribute('class')).includes('max');
    await page.locator('.cell').nth(values.indexOf(maximum?Math.max(...values):Math.min(...values))).dispatchEvent('click');
    if(round<3)await page.clock.runFor(500);
  }
  await page.clock.runFor(500);
}
async function mutations(page){
  await page.evaluate(()=>{
    window.changeCount=0;
    window.observer=new MutationObserver(list=>window.changeCount+=list.length);
    window.observer.observe(document.querySelector('#app'),{attributes:true,childList:true,characterData:true,subtree:true});
  });
  await page.clock.runFor(1000);
  return page.evaluate(()=>{window.observer.disconnect();return window.changeCount});
}
test('daily peak challenge refreshes at UTC midnight and restricts daily boards to Peak Climber only',async t=>{
  const page=await pageFor(t,'2026-12-12T23:59:50Z');
  await page.locator('[data-lobby-tab=arcade]').click();
  assert.equal(await page.locator('#preview').isVisible(),true);
  assert.equal(await page.locator('#daily-button').count(),0);
  assert.match(await page.locator('[data-peak-scope=daily]').textContent(),/12\/12/);
  await page.clock.runFor(20000);
  assert.match(await page.locator('[data-peak-scope=daily]').textContent(),/12\/13/);
  const today=dailySettings(new Date('2026-12-13T00:00:10Z'));
  await page.locator('[data-mode=peak]').click();
  assert.match(await page.locator('#cover-label').textContent(),/2026-12-13/);
  assert.equal(await page.locator(`[data-shape=${today.peakShape}]`).first().getAttribute('aria-pressed'),'true');
});
test('leaderboard daily scope applies only to Peak Climber and refreshes after a clock change',async t=>{
  const page=await pageFor(t,'2026-12-12T23:59:50Z');
  await page.locator('#leader-button').click();
  assert.equal(await page.getByRole('button',{name:'查看今日攀峰同盤榜 ↗',exact:true}).count(),0);
  await page.getByRole('tab',{name:'攀峰路徑'}).click();
  await page.clock.setFixedTime(new Date('2026-12-14T00:00:10Z'));
  await page.getByRole('button',{name:'查看今日攀峰同盤榜 ↗',exact:true}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'peak',day:'2026-12-14'});
  await page.getByRole('tab',{name:'順序尋數'}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'order',day:null});
});
test('opening a tool after finish preserves navigation and returns to the saved result when closed',async t=>{
  const page=await pageFor(t);await start(page,'pair');await matchPair(page);
  await page.locator('#account-button').click();
  await page.locator('#stats-button').click();
  await page.clock.runFor(1000);assert.equal(await page.locator('#dialog-title').textContent(),'看見自己的進步');
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  await page.getByRole('heading',{name:'專注，留下了顏色。',exact:true}).waitFor();
  assert.equal(await page.locator('#dialog-title').textContent(),'專注，留下了顏色。');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('focuscells-v1')).history.length),1);
  await page.getByRole('button',{name:'關閉',exact:true}).click();await page.clock.runFor(500);
  assert.equal(await page.locator('#modal').evaluate(dialog=>dialog.open),false);
});
test('returning home before the result delay cancels the pending result',async t=>{
  const page=await pageFor(t);await start(page,'pair');await matchPair(page);
  await page.locator('#home-button').click();await page.clock.runFor(1000);
  assert.equal(await page.locator('#lobby').isVisible(),true);
  assert.equal(await page.locator('#modal').evaluate(dialog=>dialog.open),false);
});
test('HUD updates the active timer without repeatedly rewriting discrete state, and stops while idle',async t=>{
  const page=await pageFor(t);await start(page,'order');
  const before=await page.locator('#timer').textContent();const playing=await mutations(page);
  assert.notEqual(await page.locator('#timer').textContent(),before);
  assert.ok(playing>0 && playing<=100,`Expected timer-only updates, got ${playing}`);
  await page.locator('.cell[aria-label="1"]').dispatchEvent('click');
  assert.equal(await page.locator('#progress-label').textContent(),'1 / 60');
  assert.equal(await page.locator('#task strong').textContent(),'2');
  await page.locator('#pause-button').click();await page.clock.runFor(1500);
  const frozen=await page.locator('#timer').textContent();assert.equal(await mutations(page),0);
  assert.equal(await page.locator('#timer').textContent(),frozen);
  await page.getByRole('button',{name:'繼續遊戲',exact:true}).click();await page.clock.runFor(1000);
  assert.notEqual(await page.locator('#timer').textContent(),frozen);
  for(let number=2;number<=60;number++)await page.locator(`.cell[aria-label="${number}"]`).dispatchEvent('click');
  await page.clock.runFor(1500);assert.equal(await mutations(page),0);
});
test('pair search stays neutral after two minutes and shows completion only for a match',async t=>{
  const page=await pageFor(t);await start(page,'pair');await page.clock.fastForward(120000);await page.clock.runFor(40);
  assert.equal(await page.locator('#progress-fill').evaluate(element=>element.style.width),'0%');
  assert.equal(await page.locator('#progress-label').textContent(),'配對搜尋中');
  assert.equal(await page.locator('.cell.done').count(),0);
  await page.locator('.cell').first().dispatchEvent('click');
  assert.equal(await page.locator('#progress-fill').evaluate(element=>element.style.width),'0%');
  await page.locator('.cell').first().dispatchEvent('click');
  await matchPair(page);
  assert.equal(await page.locator('#progress-fill').evaluate(element=>element.style.width),'100%');
  assert.equal(await page.locator('#progress-label').textContent(),'配對完成');
});
test('all nine modes fit the landscape viewport, including their full footer copy',async t=>{
  const page=await pageFor(t);await page.setViewportSize({width:667,height:375});
  for(const mode of ['order','extreme','pair','snake','snake_hard','chroma_single','chroma_cycle','memory_fog','blitz']){
    await start(page,mode);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight),375,`${mode} footer overflows landscape viewport`);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),667);
    assert.equal(await page.locator('.kraft .playground-home').isVisible(),false);
    await page.locator('#pause-button').click();await page.getByRole('button',{name:'返回大廳',exact:true}).click();
    await page.locator('[data-lobby-tab=classic]').click();
  }
});
test('lobby categories separate playable classics, Brain Lab games, and arcade modes',async t=>{
  const page=await pageFor(t);
  assert.equal(await page.locator('[data-lobby-tab]').count(),3);
  assert.equal(await page.locator('[data-mode]:visible').count(),3);
  assert.equal(await page.locator('#lobby .intro p').count(),0);
  await page.locator('[data-lobby-tab=lab]').click();
  assert.equal(await page.locator('.panel-description').count(),0);
  assert.equal(await page.locator('#preview').isVisible(),true);
  assert.equal(await page.locator('#panel-lab .upcoming-list li').count(),0);
  assert.equal(await page.locator('#panel-lab [data-mode=snake]:visible').count(),1);
  assert.equal(await page.locator('#panel-lab [data-mode=chroma_single]:visible').count(),1);
  assert.equal(await page.locator('#panel-lab [data-mode=memory_fog]:visible').count(),1);
  assert.equal(await page.locator('#panel-lab [data-mode=blink]:visible').count(),1);
  assert.equal(await page.locator('#panel-lab [data-mode=anomaly]:visible').count(),1);
  assert.equal(await page.locator('#panel-lab [data-mode=blitz]:visible').count(),1);
  assert.equal(await page.locator('#panel-lab [data-mode=fuse]:visible').count(),1);
  await page.locator('[data-snake-difficulty=snake_hard]').click();
  assert.equal(await page.locator('#panel-lab [data-mode=snake_hard]:visible').count(),1);
  await page.locator('[data-chroma-difficulty=chroma_cycle]').click();
  assert.equal(await page.locator('#panel-lab [data-mode=chroma_cycle]:visible').count(),1);
  await page.locator('[data-snake-difficulty=snake]').click();
  await page.locator('[data-chroma-difficulty=chroma_single]').click();
  assert.equal(await page.locator('#lobby-shapes [data-shape]').count(),43);
  await page.locator('#lobby-shapes .shape-trigger').click();
  await page.locator('#lobby-shapes [data-shape=hexagon]').click();
  assert.equal(await page.locator('#lobby-shapes [data-shape=hexagon]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-label').textContent(),'六角蜂巢');
  await page.locator('#lobby-shapes .shape-trigger').click();
  await page.locator('#lobby-shapes [data-shape=heart]').click();
  assert.equal(await page.locator('#lobby-shapes [data-shape=heart]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-label').textContent(),'愛心');
  await page.locator('[data-lobby-tab=arcade]').click();
  assert.equal(await page.locator('#preview').isVisible(),true);
  assert.equal(await page.locator('#panel-arcade .upcoming-list li').count(),0);
  assert.equal(await page.locator('#panel-arcade [data-mode=peak]:visible').count(),1);
  assert.equal(await page.locator('#panel-arcade [data-mode=blitz]').count(),0);
  assert.equal(await page.locator('#panel-arcade [data-mode=fuse]').count(),0);
  assert.equal(await page.locator('#panel-arcade .duel-paper-card[data-mode=duel]:visible').count(),1);
  assert.equal(await page.locator('#panel-arcade .duel-paper-card[data-mode=duel]').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('#panel-arcade [data-mode=peak]').getBoundingClientRect().top),true);
  assert.equal(await page.locator('#daily-button').count(),0);
});
test('lobby enlarged font sizes (+5%) and landing footer all-games link behave cleanly',async t=>{
  const page=await pageFor(t);
  await page.setViewportSize({width:420,height:860});
  const sizes=await page.evaluate(()=>({
    tab:parseFloat(getComputedStyle(document.querySelector('.lobby-tabs button')).fontSize),
    modeStrong:parseFloat(getComputedStyle(document.querySelector('#lobby .mode-copy strong')).fontSize),
    playLabel:parseFloat(getComputedStyle(document.querySelector('#lobby .play-label')).fontSize),
    shapeSpan:parseFloat(getComputedStyle(document.querySelector('#lobby .shapes .shape-option span')).fontSize),
    backHref:document.querySelector('.kraft .playground-home')?.getAttribute('href'),
    backText:document.querySelector('.kraft .playground-home')?.textContent.trim()
  }));
  assert.ok(sizes.tab>=14,`Expected readable tab font >= 14px, got ${sizes.tab}`);
  assert.ok(sizes.modeStrong>=16,`Expected mode card title >= 16px, got ${sizes.modeStrong}`);
  assert.ok(sizes.playLabel>=12,`Expected play label >= 12px, got ${sizes.playLabel}`);
  assert.ok(sizes.shapeSpan>=12,`Expected shape option label >= 12px, got ${sizes.shapeSpan}`);
  assert.equal(sizes.backHref,'../');
  assert.equal(sizes.backText,'返回全部遊戲');
  assert.equal(await page.locator('.kraft .playground-home').isVisible(),true);
  await start(page,'order');
  assert.equal(await page.locator('.kraft .playground-home').isVisible(),false);
});
test('voronoi snake standard supports multi-start rewind, ribbon, and 5-tab split leaderboards',async t=>{
  const page=await pageFor(t);
  await page.locator('[data-lobby-tab=lab]').click();
  await page.locator('#lobby-shapes .shape-trigger').click();
  await page.locator('#lobby-shapes [data-shape=heart]').click();
  await page.locator('[data-mode=snake]').click();
  await page.clock.runFor(3100);
  assert.equal(await page.locator('#progress-label').textContent(),'0 / 30');
  assert.equal(await page.locator('.cell.snake-start').count(),3);
  assert.equal(await page.locator('#undo-button').isVisible(),true);
  assert.equal(await page.locator('#undo-button').isDisabled(),true);
  // Solve the board directly from rendered SVG polygons and values via adjacency.
  const solved=await page.evaluate(()=>{
    const cells=[...document.querySelectorAll('#board-cells .cell')].map((el,i)=>({
      i,
      val:Number(document.querySelectorAll('#board-labels text')[i].textContent),
      poly:el.querySelector('polygon').getAttribute('points').split(' ').map(p=>p.split(',').map(Number))
    }));
    const adj=Array.from({length:60},()=>[]);
    for(let i=0;i<60;i++)for(let j=i+1;j<60;j++){
      let shared=false;
      for(let a=0;a<cells[i].poly.length&&!shared;a++){
        const a1=cells[i].poly[a],a2=cells[i].poly[(a+1)%cells[i].poly.length];
        if(Math.hypot(a2[0]-a1[0],a2[1]-a1[1])<6)continue;
        for(let b=0;b<cells[j].poly.length;b++){
          const b1=cells[j].poly[b],b2=cells[j].poly[(b+1)%cells[j].poly.length];
          if((Math.hypot(a1[0]-b2[0],a1[1]-b2[1])<0.5&&Math.hypot(a2[0]-b1[0],a2[1]-b1[1])<0.5)||
             (Math.hypot(a1[0]-b1[0],a1[1]-b1[1])<0.5&&Math.hypot(a2[0]-b2[0],a2[1]-b2[1])<0.5)){shared=true;break;}
        }
      }
      if(shared){adj[i].push(j);adj[j].push(i);}
    }
    const starts=cells.filter(c=>c.val===1).map(c=>c.i);
    let solution=[];
    for(const start of starts){
      const path=[start],used=new Set([start]);
      const dfs=(u,next)=>{
        if(next>30)return true;
        for(const v of adj[u])if(!used.has(v)&&cells[v].val===next){
          used.add(v);path.push(v);
          if(dfs(v,next+1))return true;
          path.pop();used.delete(v);
        }
        return false;
      };
      if(dfs(start,2)){solution=path;break;}
    }
    const fakeStart=starts.find(id=>id!==solution[0]);
    return {solution,fakeStart};
  });
  assert.equal(solved.solution.length,30);
  // Pick a fake start 1, then undo all the way back to 0 / 30.
  await page.locator('.cell').nth(solved.fakeStart).dispatchEvent('click');
  assert.equal(await page.locator('#progress-label').textContent(),'1 / 30');
  assert.equal(await page.locator('#undo-button').isDisabled(),false);
  await page.locator('#undo-button').click();
  assert.equal(await page.locator('#progress-label').textContent(),'0 / 30');
  assert.equal(await page.locator('.cell.snake-start').count(),3);
  assert.equal(await page.locator('#mistakes').textContent(),'1 次失誤');
  // Complete true 1..30.
  for(let k=0;k<30;k++)await page.locator('.cell').nth(solved.solution[k]).dispatchEvent('click');
  await page.clock.runFor(500);
  await page.getByRole('heading',{name:'專注，留下了顏色。',exact:true}).waitFor();
  assert.equal(await page.locator('.result-preview .snake-ribbon-aura').count(),1);
  await page.getByRole('button',{name:'查看世界排行榜',exact:true}).click();
  assert.equal(await page.locator('.tabs button').count(),17);
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'snake',day:null});
  await page.getByRole('tab',{name:'細胞蛇行(苦難)'}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'snake_hard',day:null});
  await page.getByRole('tab',{name:'濾色專注(輪轉)'}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'chroma_cycle',day:null});
  await page.getByRole('tab',{name:'黑猩猩迷霧'}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'memory_fog',day:null});
  await page.getByRole('tab',{name:'瞬息變臉'}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'blink',day:null});
  await page.getByRole('tab',{name:'異類獵手'}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'anomaly',day:null});
  await page.getByRole('tab',{name:'60秒腦力狂潮'}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'blitz',day:null});
  await page.getByRole('tab',{name:'攀峰路徑'}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'peak',day:null});
  await page.getByRole('tab',{name:'引信排爆'}).click();
  assert.deepEqual(await page.evaluate(()=>window.queries.at(-1)),{mode:'fuse',day:null});
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  await page.locator('#account-button').click();
  await page.locator('#stats-button').click();
  assert.equal(await page.locator('.radar text').count(),10);
});
test('chroma filter cycle pre-stains 60 cells, clears with gold stars, and completes 20 steps',async t=>{
  const page=await pageFor(t);
  await start(page,'chroma_cycle');
  assert.equal(await page.locator('#progress-label').textContent(),'0 / 20');
  assert.equal(await page.locator('.cell.chroma-active').count(),60);
  // Tapping pink 1 when expecting blue 1 is a Stroop wrong-color error (+2s).
  await page.locator('.cell[aria-label="粉色 1"]').dispatchEvent('click');
  assert.equal(await page.locator('#mistakes').textContent(),'1 次失誤');
  const order=['藍色','粉色','黃色'];
  for(let n=1;n<=20;n++){
    await page.locator(`.cell[aria-label="${order[(n-1)%3]} ${n}"]`).dispatchEvent('click');
  }
  assert.equal(await page.locator('.cell.chroma-cleared').count(),20);
  assert.equal(await page.locator('.chroma-star').count(),20);
  await page.clock.runFor(500);
  await page.getByRole('heading',{name:'專注，留下了顏色。',exact:true}).waitFor();
});
test('categorized shape dropdown groups geometry and cartoon shapes with icons, defaults to butterfly, and syncs across tabs',async t=>{
  const page=await pageFor(t);
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-label').textContent(),'蝴蝶');
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-group').textContent(),'幾何圖形');
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-current svg').count(),1);
  assert.equal(await page.locator('#lobby-shapes .shape-menu').isVisible(),false);
  assert.equal(await page.locator('[data-shape=rectangle]').count(),0);
  assert.equal(await page.locator('[data-shape=cat]').count(),0);
  assert.equal(await page.locator('[data-shape=dog]').count(),0);
  await page.locator('#lobby-shapes .shape-trigger').click();
  assert.equal(await page.locator('#lobby-shapes .shape-menu').isVisible(),true);
  const groups=await page.locator('#lobby-shapes .shape-group').evaluateAll(els=>els.map(el=>({
    id:el.dataset.shapeGroup,
    title:el.querySelector('.shape-group-title').firstChild.textContent,
    shapes:[...el.querySelectorAll('[data-shape]')].map(btn=>({id:btn.dataset.shape,hasIcon:btn.querySelectorAll('svg').length===1,label:btn.querySelector('span').textContent}))
  })));
  assert.deepEqual(groups,[
    {
      id:'geometry',
      title:'幾何圖形',
      shapes:[
        {id:'circle',hasIcon:true,label:'圓形'},
        {id:'heart',hasIcon:true,label:'愛心'},
        {id:'hexagon',hasIcon:true,label:'六角蜂巢'},
        {id:'octagram',hasIcon:true,label:'八芒星'},
        {id:'brain',hasIcon:true,label:'大腦'},
        {id:'butterfly',hasIcon:true,label:'蝴蝶'}
      ]
    },
    {
      id:'chiikawa',
      title:'Chiikawa 系列',
      shapes:[
        {id:'chiikawa',hasIcon:true,label:'Chiikawa'},
        {id:'hachiware',hasIcon:true,label:'Hachiware'},
        {id:'usagi',hasIcon:true,label:'Usagi'},
        {id:'rakko',hasIcon:true,label:'海獺師傅'},
        {id:'momonga',hasIcon:true,label:'飛鼠'},
        {id:'kurimanju',hasIcon:true,label:'栗子饅頭'},
        {id:'shisa',hasIcon:true,label:'獅薩'},
        {id:'furuhonya',hasIcon:true,label:'古本屋'},
        {id:'ningyo',hasIcon:true,label:'人魚'},
        {id:'siren',hasIcon:true,label:'賽蓮'},
        {id:'hitoha',hasIcon:true,label:'一葉'},
        {id:'futaba',hasIcon:true,label:'二葉'},
        {id:'shimajiro',hasIcon:true,label:'島二郎'},
        {id:'yoroisan',hasIcon:true,label:'盔甲先生'},
        {id:'chimera',hasIcon:true,label:'奇美拉'},
        {id:'kabutomushi',hasIcon:true,label:'獨角仙'},
        {id:'anoko',hasIcon:true,label:'那孩子'},
        {id:'goblin',hasIcon:true,label:'哥布林'},
        {id:'pajama',hasIcon:true,label:'睡衣派對'}
      ]
    },
    {
      id:'sanrio',
      title:'三麗鷗系列',
      shapes:[
        {id:'hellokitty',hasIcon:true,label:'Hello Kitty'},
        {id:'mymelody',hasIcon:true,label:'美樂蒂'},
        {id:'kuromi',hasIcon:true,label:'庫洛米'},
        {id:'cinnamoroll',hasIcon:true,label:'大耳狗'},
        {id:'pompompurin',hasIcon:true,label:'布丁狗'},
        {id:'pochacco',hasIcon:true,label:'帕恰狗'}
      ]
    },
    {
      id:'pokemon',
      title:'寶可夢系列',
      shapes:[
        {id:'pikachu',hasIcon:true,label:'皮卡丘'},
        {id:'eevee',hasIcon:true,label:'伊布'},
        {id:'snorlax',hasIcon:true,label:'卡比獸'},
        {id:'jigglypuff',hasIcon:true,label:'胖丁'},
        {id:'gengar',hasIcon:true,label:'耿鬼'},
        {id:'psyduck',hasIcon:true,label:'可達鴨'}
      ]
    },
    {
      id:'anime',
      title:'人氣療癒系列',
      shapes:[
        {id:'totoro',hasIcon:true,label:'龍貓'},
        {id:'calcifer',hasIcon:true,label:'卡西法'},
        {id:'kirby',hasIcon:true,label:'星之卡比'},
        {id:'noface',hasIcon:true,label:'無臉男'},
        {id:'snoopy',hasIcon:true,label:'史努比'},
        {id:'shirokuma',hasIcon:true,label:'角落白熊'}
      ]
    }
  ]);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#lobby-shapes .shape-menu').isVisible(),false);
  await page.locator('#account-button').click();
  assert.equal(await page.locator('#modal #coins-count').textContent(),'0');
  assert.equal(await page.locator('#modal #collection-progress').textContent(),'圖鑑 6/43');
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  assert.equal(await page.locator('#lobby-shapes [data-shape-group=geometry] [data-locked=false]').count(),6);
  assert.equal(await page.locator('#lobby-shapes [data-shape-group=chiikawa] [data-locked=true]').count(),19);
  assert.equal(await page.locator('#lobby-shapes [data-shape-group=sanrio] [data-locked=true]').count(),6);
  assert.equal(await page.locator('#lobby-shapes [data-shape-group=pokemon] [data-locked=true]').count(),6);
  assert.equal(await page.locator('#lobby-shapes [data-shape-group=anime] [data-locked=true]').count(),6);
  for(const id of ['circle','heart','hexagon','octagram','brain','butterfly']){
    await page.locator('#lobby-shapes .shape-trigger').click();
    await page.locator(`#lobby-shapes [data-shape=${id}]`).click();
    assert.equal(await page.locator('#lobby-shapes .shape-menu').isVisible(),false);
    assert.equal(await page.locator(`#lobby-shapes [data-shape=${id}]`).getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#preview polygon').count(),60);
  }
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-label').textContent(),'蝴蝶');
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-group').textContent(),'幾何圖形');
  // Clicking a locked cartoon shape opens the preview-before-unlock modal instead of selecting it.
  await page.locator('#lobby-shapes .shape-trigger').click();
  await page.locator('#lobby-shapes [data-shape=chiikawa]').click();
  assert.equal(await page.locator('#dialog-title').textContent(),'解鎖「Chiikawa」盤面');
  assert.equal(await page.locator('.unlock-preview-svg polygon').count(),60);
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  await start(page,'order');
  assert.equal(await page.locator('#board-cells .cell').count(),60);
});
test('shape collection binds cartoon unlocks to signed-in player account (not localStorage) and resets on logout',async t=>{
  // 1. Guest cannot unlock locally; modal directs guest to sign in.
  const guest=await pageFor(t,'2026-12-12T12:00:00Z',`export const firebaseReady=true;export let user=null,profile=null;
export async function initCloud(onChange){await onChange(null,null);}
export async function rankFor(){return {rank:1,percentile:99,population:10};}
export async function leaderboard(){return [];}
export function cloudError(e){return e?.message||'error';}`);
  assert.equal(await guest.locator('#lobby #collection-bar').count(),0);
  await start(guest,'pair');
  await matchPair(guest);
  await guest.clock.runFor(600);
  await guest.getByRole('heading',{name:'專注，留下了顏色。',exact:true}).waitFor();
  assert.match(await guest.locator('.reward-head').textContent(),/\+50 專注幣/);
  await guest.getByRole('button',{name:'關閉',exact:true}).click();
  await guest.locator('#account-button').click();
  await guest.locator('#coins-button').click();
  await guest.locator('[data-collection-shape=chiikawa]').click();
  assert.equal(await guest.locator('#confirm-unlock-shape').count(),0);
  assert.equal(await guest.locator('#login-to-unlock-shape').isVisible(),true);

  // 2. Signed-in account unlocks chiikawa (100 coins) into account profile (never into localStorage) and logout clears it.
  const authCloud=`import { unlockShapeInState } from './collection.js';
export const firebaseReady=true;
export let user={uid:'u-col',email:'col@example.com',isAnonymous:false};
export let profile={nickname:'收藏玩家',nicknameKey:'收藏玩家',coins:50,unlockedShapes:[]};
let listener=null;
export async function initCloud(onChange){listener=onChange;await onChange(user,profile);}
export async function submitRun(){}
export async function syncCollection({coins=0,clearedModes=[],streak=null}={}){profile={...profile,coins,clearedModes,streak};}
export async function unlockShape(shapeId,{coins=0,clearedModes=[],streak=null}={}){
  const working={coins:Math.max(profile.coins||0,coins),unlockedShapes:[...(profile.unlockedShapes||[])]};
  const res=unlockShapeInState(working,shapeId);
  if(!res.ok)throw new Error('unlock failed');
  profile={...profile,coins:working.coins,unlockedShapes:working.unlockedShapes,clearedModes,streak};
  return {ok:true,coins:working.coins,unlockedShapes:working.unlockedShapes,clearedModes,streak};
}
export async function logout(){user=null;profile=null;if(listener)await listener(null,null);}
export async function rankFor(){return {rank:1,percentile:99,population:10};}
export async function leaderboard(){return [];}
export function cloudError(e){return e?.message||'error';}`;
  const page=await pageFor(t,'2026-12-12T12:00:00Z',authCloud);
  await start(page,'pair');
  await matchPair(page);
  await page.clock.runFor(600);
  await page.getByRole('heading',{name:'專注，留下了顏色。',exact:true}).waitFor();
  assert.match(await page.locator('.reward-head').textContent(),/\+50 專注幣/);
  assert.equal(await page.locator('#account-button.has-unlock').count(),1);
  await page.locator('.reward-unlock-cta').click();
  assert.equal(await page.locator('#dialog-title').textContent(),'盤面圖鑑與專注幣');
  await page.locator('[data-collection-shape=chiikawa]').click();
  assert.equal(await page.locator('#dialog-title').textContent(),'解鎖「Chiikawa」盤面');
  await page.locator('#confirm-unlock-shape').click();
  assert.equal(await page.locator('#account-button.has-unlock').count(),0);
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-label').textContent(),'Chiikawa');
  assert.equal(await page.locator('#lobby-shapes [data-shape=chiikawa]').getAttribute('data-locked'),'false');
  // Verify unlockedShapes is NOT stored in localStorage.
  const rawLocal=await page.evaluate(()=>JSON.parse(localStorage.getItem('focuscells-v1')||'{}'));
  assert.equal('unlockedShapes' in rawLocal,false);
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  await page.locator('#home-button').click();
  await page.locator('#account-button').click();
  assert.equal(await page.locator('#dialog-title').textContent(),'你的專注足跡');
  assert.equal(await page.locator('#modal #coins-count').textContent(),'0');
  assert.equal(await page.locator('#modal #collection-progress').textContent(),'圖鑑 7/43');
  assert.equal(await page.locator('#modal #collection-bar').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('#modal #stats-button').getBoundingClientRect().top),true);
  // Logout clears account-bound cartoon unlocks and resets shape to butterfly.
  await page.getByRole('button',{name:'登出',exact:true}).click();
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-label').textContent(),'蝴蝶');
  assert.equal(await page.locator('#lobby-shapes [data-shape=chiikawa]').getAttribute('data-locked'),'true');
  await start(page,'order');
  assert.equal(await page.locator('#board-cells .cell').count(),60);
});
test('memory fog flashes wave 1 for 2.2s, hides into mist, paints permanently, and advances to wave 2',async t=>{
  const page=await pageFor(t);
  await start(page,'memory_fog');
  assert.equal(await page.locator('.cell.fog-memorize').count(),4);
  assert.equal(await page.locator('.fog-heart.filled').count(),3);
  const wave1=await page.evaluate(()=>[1,2,3,4].map(n=>Number(document.querySelector(`.cell[aria-label="記憶位置 ${n}"]`).dataset.index)));
  await page.clock.runFor(2300);
  assert.equal(await page.locator('.cell.fog-memorize').count(),0);
  for(const idx of wave1)await page.locator('.cell').nth(idx).dispatchEvent('click');
  assert.equal(await page.locator('#progress-label').textContent(),'4 / 60');
  await page.clock.runFor(700);
  assert.equal(await page.locator('.cell.fog-painted').count(),4);
  assert.equal(await page.locator('.cell.fog-memorize').count(),5);
});
test('focus blitz counts down from 60s and finishes cleanly on timeout',async t=>{
  const page=await pageFor(t);
  await start(page,'blitz');
  assert.match(await page.locator('#timer').textContent(),/^00:59\./);
  assert.match(await page.locator('#progress-label').textContent(),/0 分 · x1/);
  await page.clock.runFor(61000);
  await page.getByRole('heading',{name:'60 秒狂潮結算！',exact:true}).waitFor();
});
test('peak climber daily challenge highlights lowest start, climbs uphill, ends on dead-end, and replays exact same daily board',async t=>{
  const page=await pageFor(t);
  await start(page,'peak');
  assert.equal(await page.locator('#progress-label').textContent(),'已攀登 1 格');
  assert.equal(await page.locator('.cell.peak-head').count(),1);
  assert.ok(await page.locator('.cell.peak-cand').count()>=2);
  const firstBoard=await page.locator('#board-labels text').allTextContents();
  // Climb greedily toward highest uphill neighbor until dead-end triggers result modal.
  for(let step=0;step<60;step++){
    const cands=await page.evaluate(()=>[...document.querySelectorAll('.cell.peak-cand')].map(el=>({
      i:Number(el.dataset.index),
      v:Number(document.querySelectorAll('#board-labels text')[Number(el.dataset.index)].textContent.replace('−','-'))
    })).sort((a,b)=>b.v-a.v));
    if(!cands.length)break;
    await page.locator('.cell').nth(cands[0].i).dispatchEvent('click');
  }
  await page.clock.runFor(500);
  await page.getByRole('button',{name:'再推演今日同盤',exact:true}).waitFor();
  assert.equal(await page.locator('.result-preview .snake-ribbon-aura').count(),1);
  await page.getByRole('button',{name:'再推演今日同盤',exact:true}).click();
  await page.clock.runFor(3100);
  const replayBoard=await page.locator('#board-labels text').allTextContents();
  assert.deepEqual(replayBoard,firstBoard);
});
test('fuse triage ignites 3 burning fuses, defuses minimum into cooldown, and finishes when hearts run out',async t=>{
  const page=await pageFor(t);
  await start(page,'fuse');
  assert.equal(await page.locator('.fuse-ring').count(),3);
  assert.equal(await page.locator('.fog-heart.filled').count(),3);
  const minLit=await page.evaluate(()=>{
    const lit=[...document.querySelectorAll('.cell.fuse-lit, .cell.fuse-urgent')].map(el=>({
      i:Number(el.dataset.index),
      v:Number(document.querySelectorAll('#board-labels text')[Number(el.dataset.index)].textContent.replace('−','-'))
    })).sort((a,b)=>a.v-b.v);
    return lit[0].i;
  });
  await page.locator('.cell').nth(minLit).dispatchEvent('click');
  assert.equal(await page.locator('.cell.fuse-cooling').count(),1);
  assert.match(await page.locator('#progress-label').textContent(),/已拆 1 彈/);
  await page.clock.runFor(25000);
  await page.getByRole('heading',{name:'引信排爆結算！',exact:true}).waitFor();
});
test('blink morph studies 8 cells for 3.5s, blinks 0.3s, morphs 1 cell, supports 2s flashback (+1.5s), and expands to 12 cells',async t=>{
  const page=await pageFor(t);
  await start(page,'blink');
  assert.equal(await page.locator('.cell:not(.blink-inactive)').count(),8);
  assert.equal(await page.locator('#flashback-button').isDisabled(),true);
  const before=await page.locator('#board-labels text').allTextContents();
  await page.clock.runFor(3600);
  assert.equal(await page.locator('#blink-veil').isVisible(),true);
  await page.clock.runFor(350);
  assert.equal(await page.locator('#blink-veil').isVisible(),false);
  assert.equal(await page.locator('#flashback-button').isDisabled(),false);
  const after=await page.locator('#board-labels text').allTextContents();
  const changed=before.map((v,i)=>v!==after[i]?i:-1).filter(i=>i>=0);
  assert.equal(changed.length,1);
  // Hold flashback -> restores original board for up to 2s and adds +1.5s penalty.
  await page.locator('#flashback-button').dispatchEvent('pointerdown');
  await page.clock.runFor(1500);
  assert.deepEqual(await page.locator('#board-labels text').allTextContents(),before);
  await page.locator('#flashback-button').dispatchEvent('pointerup');
  assert.deepEqual(await page.locator('#board-labels text').allTextContents(),after);
  assert.match(await page.locator('#mistakes').textContent(),/閃回 1 次/);
  // Click the single morphed cell -> advances to Wave 2 with 12 active cells.
  await page.locator('.cell').nth(changed[0]).dispatchEvent('click');
  await page.clock.runFor(900);
  assert.equal(await page.locator('.cell:not(.blink-inactive)').count(),12);
});
test('anomaly hunt runs 3 unique random 59:1 rounds and finishes cleanly',async t=>{
  const page=await pageFor(t);
  await start(page,'anomaly');
  const seen=new Set();
  for(let r=1;r<=3;r++){
    assert.equal(await page.locator('#progress-label').textContent(),`第 ${r} / 3 題`);
    const prompt=await page.locator('#task strong').textContent();
    seen.add(prompt);
    const targetIdx=await page.evaluate(rule=>{
      const vals=[...document.querySelectorAll('#board-labels text')].map(el=>Number(el.textContent.replace('−','-')));
      const isPal=v=>{const s=String(v);return s.length===3&&s[0]===s[2];};
      const fn={
        '唯一正數':v=>v>0,'唯一負數':v=>v<0,'唯一奇數':v=>Math.abs(v)%2===1,'唯一偶數':v=>v%2===0,
        '唯一非迴文數':v=>!isPal(v),'唯一迴文數':v=>isPal(v),'唯一兩位數':v=>Math.abs(v)>=10&&Math.abs(v)<=99,'唯一非 5 倍數':v=>v%5!==0
      }[rule];
      return vals.findIndex(fn);
    },prompt);
    assert.ok(targetIdx>=0,`Could not locate anomaly for ${prompt}`);
    await page.locator('.cell').nth(targetIdx).dispatchEvent('click');
    await page.clock.runFor(500);
  }
  assert.equal(seen.size,3);
  await page.getByRole('heading',{name:'專注，留下了顏色。',exact:true}).waitFor();
});
test('voronoi snake torment obscures cells outside the 2-ring lantern and ignores fog clicks',async t=>{
  const page=await pageFor(t);
  await start(page,'snake_hard');
  assert.equal(await page.locator('#progress-label').textContent(),'0 / 30');
  assert.equal(await page.locator('.cell.snake-start').count(),3);
  assert.ok(await page.locator('.cell.snake-fog').count()>10);
  await page.locator('.cell.snake-fog').first().dispatchEvent('click');
  assert.equal(await page.locator('#mistakes').textContent(),'0 次失誤');
  await page.locator('.cell.snake-start').first().dispatchEvent('click');
  assert.equal(await page.locator('#progress-label').textContent(),'1 / 30');
  assert.ok(await page.locator('.cell.snake-ring-2').count()>0);
});
test('leaderboards show each recorded shape above its mistake count and follow Classic -> Brain Lab -> Arcade tab order',async t=>{
  const page=await pageFor(t);
  await page.evaluate(()=>{window.boardRows=['circle','heart','hexagon'].map((shape,index)=>({uid:'player'+index,nickname:'Player_'+index,shape,mistakes:index,totalCs:1234+index,achievedAt:Date.now()}))});
  await page.locator('#leader-button').click();await page.locator('.ranking li').last().waitFor();
  assert.deepEqual(await page.locator('#modal .tabs [role=tab]').allTextContents(),[
    '順序尋數','極值獵手','唯一雙生',
    '60秒腦力狂潮','引信排爆','細胞蛇行(標準)','細胞蛇行(苦難)','濾色專注(單色)','濾色專注(輪轉)','黑猩猩迷霧','瞬息變臉','異類獵手','聲納尋寶','最大色塊','鄰格湊數','晶格防線',
    '攀峰路徑'
  ]);
  assert.deepEqual(await page.locator('.record-shape').allTextContents(),['圓形','愛心','六角蜂巢']);
  assert.deepEqual(await page.locator('.record-details small').allTextContents(),['零失誤','1 失誤','2 失誤']);
  assert.equal(await page.locator('.record-details').first().evaluate(e=>e.querySelector('span').getBoundingClientRect().bottom<=e.querySelector('small').getBoundingClientRect().top),true);
});

test('header coffee link opens Stripe support modal and profile modal houses sound toggle + merged progress button',async t=>{
  const page=await pageFor(t);
  assert.equal(await page.locator('.topbar #sound-button').count(),0);
  assert.equal(await page.locator('.topbar #stats-button').count(),0);
  const coffee=page.locator('.topbar #support-button');
  assert.equal(await coffee.getAttribute('href'),'https://buy.stripe.com/dRmcN6aIs79MbYW8Nqasg03');
  await coffee.click();
  assert.equal(await page.locator('#dialog-title').textContent(),'請我喝杯咖啡 ☕');
  assert.equal(await page.locator('.support-cta-btn').getAttribute('href'),'https://buy.stripe.com/dRmcN6aIs79MbYW8Nqasg03');
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  await page.locator('#account-button').click();
  assert.equal(await page.locator('#dialog-title').textContent(),'你的專注足跡');
  assert.equal(await page.locator('#modal #collection-bar').count(),1);
  await page.locator('#modal #coins-button').click();
  assert.equal(await page.locator('#dialog-title').textContent(),'盤面圖鑑與專注幣');
  await page.getByRole('button',{name:'← 返回你的專注足跡',exact:true}).click();
  assert.equal(await page.locator('#dialog-title').textContent(),'你的專注足跡');
  const soundBtn=page.locator('#modal #sound-button');
  assert.equal(await soundBtn.getAttribute('aria-pressed'),'true');
  await soundBtn.click();
  assert.equal(await soundBtn.getAttribute('aria-pressed'),'false');
  await page.locator('#modal #stats-button').click();
  assert.equal(await page.locator('#dialog-title').textContent(),'看見自己的進步');
});

test('1v1 turf duel creates 5-digit room, syncs 3s start, paints blue/pink territory, auto-skips stolen target, wins at 31, and supports rematch',async t=>{
  const page=await pageFor(t,'2026-12-13T12:00:00Z',duelCloud);
  await page.locator('[data-lobby-tab=arcade]').click();
  assert.equal(await page.locator('#preview').isVisible(),true);
  await page.locator('#panel-arcade [data-mode=duel]').click();
  assert.equal(await page.locator('#dialog-title').textContent(),'好友 1v1 搶地');
  await page.locator('[data-duel-tab="create"]').click();
  const duelFonts=await page.evaluate(()=>({
    hasClass:document.querySelector('#modal').classList.contains('duel-modal'),
    title:parseFloat(getComputedStyle(document.querySelector('#modal .modal-head h2')).fontSize),
    tab:parseFloat(getComputedStyle(document.querySelector('#modal .duel-hub-tabs button')).fontSize),
    choice:parseFloat(getComputedStyle(document.querySelector('#modal .duel-choice')).fontSize),
    label:parseFloat(getComputedStyle(document.querySelector('#modal .form-field')).fontSize),
    createBtn:parseFloat(getComputedStyle(document.querySelector('#duel-create-btn')).fontSize)
  }));
  assert.equal(duelFonts.hasClass,true);
  assert.ok(duelFonts.title>=22);
  assert.ok(duelFonts.tab>=13);
  assert.ok(duelFonts.choice>=13);
  assert.ok(duelFonts.label>=13);
  assert.ok(duelFonts.createBtn>=14);
  await page.locator('#duel-create-btn').click();
  await page.locator('.duel-code-box strong').waitFor();
  assert.equal(await page.locator('.duel-code-box strong').textContent(),'48291');
  // Simulate friend entering the 5-digit room code -> 3s countdown -> playing.
  await page.evaluate(()=>window.__duelSim.guestJoin('48291','粉方好友'));
  await page.clock.runFor(3200);
  assert.equal(await page.locator('#duel-tug').isVisible(),true);
  assert.equal(await page.locator('#task strong').textContent(),'1');
  // Player A claims cell 1 -> turns Sky Blue (.duel-a), next target jumps to 2.
  await page.locator('.cell[aria-label="1"]').dispatchEvent('click');
  assert.equal(await page.locator('.cell.duel-a').count(),1);
  assert.equal(await page.locator('#task strong').textContent(),'2');
  // Opponent steals target 2 -> turns Coral Pink (.duel-b), Player A auto-jumps to 3.
  const vals=await page.locator('#board-labels text').allTextContents();
  const nums=vals.map(v=>Number(v.replace('−','-')));
  await page.evaluate(({idx,arr})=>window.__duelSim.opponentClaim('48291',idx,arr),{idx:nums.indexOf(2),arr:nums});
  assert.equal(await page.locator('.cell.duel-b').count(),1);
  assert.equal(await page.locator('#task strong').textContent(),'3');
  // Player A grabs 30 more targets (3..32) to reach 31 majority win!
  for(let n=3;n<=32;n++){
    await page.locator(`.cell[aria-label="${n}"]`).dispatchEvent('click');
  }
  assert.equal(await page.locator('#dialog-title').textContent(),'勝利！晴空藍稱霸盤面');
  assert.equal(await page.locator('#board .cell.duel-a').count(),31);
  assert.equal(await page.locator('#board .cell.duel-b').count(),1);
  assert.equal(await page.locator('#modal .result-preview .cell.duel-a').count(),31);
  // Rematch CTA sits above reward card so players never miss it on mobile screens.
  assert.equal(await page.locator('#duel-rematch-btn').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('#modal .reward-card').getBoundingClientRect().top),true);
  // Opponent clicks rematch first -> banner & pulsing highlight alert Player A immediately.
  await page.evaluate(()=>window.__duelSim.opponentRematch('48291'));
  assert.equal(await page.locator('#duel-rematch-banner').isVisible(),true);
  assert.equal(await page.locator('#duel-rematch-btn.is-opp-ready').count(),1);
  assert.match(await page.locator('#duel-rematch-btn').textContent(),/對手已就緒/);
  // Player A clicks rematch -> round 2 countdown begins in same room.
  await page.locator('#duel-rematch-btn').click();
  await page.clock.runFor(3200);
  assert.equal(await page.locator('#board .cell.duel-a').count(),0);
  assert.equal(await page.locator('#task strong').textContent(),'1');
});

test('compact game controls preserve 10px board insets on a phone',async t=>{
  const page=await pageFor(t);await start(page,'order');
  const metrics=await page.evaluate(()=>{
    const board=document.querySelector('#board'),box=board.getBBox(),matrix=board.getScreenCTM(),rect=board.getBoundingClientRect(),play=document.querySelector('#play').getBoundingClientRect();
    return {left:rect.left-play.left,right:play.right-rect.right,diameter:box.width*matrix.a,timer:parseFloat(getComputedStyle(document.querySelector('#timer')).fontSize),track:document.querySelector('.progress-track').getBoundingClientRect().height,top:getComputedStyle(document.querySelector('.progress-track')).marginTop,task:document.querySelector('#task').getBoundingClientRect().height,scroll:document.documentElement.scrollWidth};
  });
  assert.equal(metrics.left,10);assert.equal(metrics.right,10);
  assert.ok(metrics.diameter>=350);
  assert.equal(metrics.timer,23.465);assert.equal(metrics.track,19);assert.equal(metrics.top,'0px');assert.equal(metrics.task,35);assert.equal(metrics.scroll,375);
});

test('profile modal enforces 3-month (90-day) nickname change cooldown and unlocks after 90 days',async t=>{
  const makeAuthCloud=(changedOffsetDays)=>`export const firebaseReady=true;
export let user={uid:'u1',email:'u1@example.com',isAnonymous:false};
export let profile={nickname:'專注玩家',nicknameKey:'專注玩家',nicknameChangedAt:{toMillis:()=>Date.now()-(${changedOffsetDays})*86400000}};
export async function initCloud(onChange){await onChange(user,profile);}
export async function checkNickname(){return true;}
export async function setNickname(v){profile={...profile,nickname:v,nicknameKey:v.toLowerCase(),nicknameChangedAt:{toMillis:()=>Date.now()}};}
export async function submitRun(){}
export async function syncCollection(){}
export async function logout(){user=null;profile=null;}
export async function leaderboard(){return [];}
export function cloudError(e){return e?.message||'error';}`;

  // 10 days after last change -> locked for 80 more days.
  const locked=await pageFor(t,'2026-12-13T00:00:00Z',makeAuthCloud(10));
  assert.equal(await locked.locator('#account-button').textContent(),'專注玩家');
  await locked.locator('#account-button').click();
  assert.equal(await locked.locator('#nickname').isDisabled(),true);
  assert.equal(await locked.locator('#nickname').inputValue(),'專注玩家');
  assert.match(await locked.locator('.nickname-cooldown-note').textContent(),/尚餘 80 天/);
  assert.equal(await locked.getByRole('button',{name:'隨機產生暱稱'}).count(),0);
  assert.equal(await locked.getByRole('button',{name:'同步本機紀錄'}).isVisible(),true);

  // 91 days after last change -> editable and updates nickname cleanly.
  const unlocked=await pageFor(t,'2026-12-13T00:00:00Z',makeAuthCloud(91));
  await unlocked.locator('#account-button').click();
  assert.equal(await unlocked.locator('#nickname').isDisabled(),false);
  assert.equal(await unlocked.locator('.nickname-cooldown-note').count(),0);
  await unlocked.locator('#nickname').fill('新專注旅人');
  await unlocked.getByRole('button',{name:'儲存暱稱並同步紀錄'}).click();
  assert.equal(await unlocked.locator('#account-button').textContent(),'新專注旅人');
  // Reopening profile immediately reflects the fresh 90-day cooldown.
  await unlocked.locator('#account-button').click();
  assert.equal(await unlocked.locator('#nickname').isDisabled(),true);
  assert.equal(await unlocked.getByRole('button',{name:'隨機產生暱稱'}).count(),0);
  assert.match(await unlocked.locator('.nickname-cooldown-note').textContent(),/尚餘 90 天/);

  // Stale in-memory profile refreshes from server on modal open -> locks input and hides random button.
  const staleCloud=`export const firebaseReady=true;
export let user={uid:'u2',email:'u2@example.com',isAnonymous:false};
export let profile={nickname:'舊快取',nicknameKey:'舊快取'};
export async function initCloud(onChange){await onChange(user,profile);}
export async function refreshProfile(){profile={nickname:'舊快取',nicknameKey:'舊快取',nicknameChangedAt:{toMillis:()=>Date.now()-5*86400000}};return profile;}
export async function checkNickname(){return true;}
export async function setNickname(){}
export async function submitRun(){}
export async function syncCollection(){}
export async function logout(){user=null;profile=null;}
export async function leaderboard(){return [];}
export function cloudError(e){return e?.message||'error';}`;
  const stale=await pageFor(t,'2026-12-13T00:00:00Z',staleCloud);
  await stale.locator('#account-button').click();
  await stale.locator('.nickname-cooldown-note').waitFor();
  assert.equal(await stale.locator('#nickname').isDisabled(),true);
  assert.equal(await stale.getByRole('button',{name:'隨機產生暱稱'}).count(),0);
  assert.match(await stale.locator('.nickname-cooldown-note').textContent(),/尚餘 85 天/);
});

test('page includes GTM-K72CNJRN loader/noscript fallback and Traditional Chinese OG tags',async t=>{
  const page=await pageFor(t);
  const meta=await page.evaluate(()=>({
    gtmEvents:(window.dataLayer||[]).filter(e=>e.event==='gtm.js').length,
    gtmSrc:document.querySelector('script[src*="googletagmanager.com/gtm.js"]')?.src||'',
    noscriptFirst:document.body.firstElementChild?.tagName==='NOSCRIPT' && (document.body.firstElementChild?.innerHTML||'').includes('ns.html?id=GTM-K72CNJRN'),
    ogLocale:document.querySelector('meta[property="og:locale"]')?.content,
    ogTitle:document.querySelector('meta[property="og:title"]')?.content,
    ogDesc:document.querySelector('meta[property="og:description"]')?.content,
    ogAlt:document.querySelector('meta[property="og:image:alt"]')?.content,
    twTitle:document.querySelector('meta[name="twitter:title"]')?.content,
    twDesc:document.querySelector('meta[name="twitter:description"]')?.content
  }));
  assert.equal(meta.gtmEvents,1);
  assert.equal(meta.gtmSrc,'https://www.googletagmanager.com/gtm.js?id=GTM-K72CNJRN');
  assert.equal(meta.noscriptFirst,true);
  assert.equal(meta.ogLocale,'zh_TW');
  assert.match(meta.ogTitle,/腦力晶格/);
  assert.match(meta.ogDesc,/不規則晶格專注力遊戲/);
  assert.match(meta.ogAlt,/腦力晶格/);
  assert.equal(meta.twTitle,meta.ogTitle);
  assert.equal(meta.twDesc,meta.ogDesc);
});

test('UI/UX polish: CVD markers, Brain Lab sections, paper 1v1 card & inline picker, live alert, pause rule card, auth tabs, desktop preview & Hachiware fit',async t=>{
  const page=await pageFor(t,'2026-12-13T12:00:00Z',duelCloud);
  // Desktop 1280x800: preview never collapses & Hachiware fits without truncation.
  await page.setViewportSize({width:1280,height:800});
  const previewH=await page.locator('#preview').evaluate(el=>el.getBoundingClientRect().height);
  assert.ok(previewH>=110,`Expected desktop #preview height >= 110, got ${previewH}`);
  await page.locator('#lobby-shapes .shape-trigger').click();
  const hachiFit=await page.locator('#lobby-shapes .shape-option[data-shape="hachiware"] span').evaluate(el=>el.scrollWidth<=el.clientWidth+1);
  assert.equal(hachiFit,true,'Expected Hachiware label not to truncate');
  const kittyFit=await page.locator('#lobby-shapes .shape-option[data-shape="hellokitty"] span').evaluate(el=>el.scrollWidth<=el.clientWidth+1);
  assert.equal(kittyFit,true,'Expected Hello Kitty label not to truncate');
  await page.keyboard.press('Escape');
  // Header uses crisp SVG icons for support & leaderboard.
  assert.equal(await page.locator('.topbar #support-button svg.nav-svg').count(),1);
  assert.equal(await page.locator('.topbar #leader-button svg.nav-svg').count(),1);
  // Brain Lab groups modes into 3 categories.
  await page.locator('[data-lobby-tab=lab]').click();
  assert.deepEqual(await page.locator('#lab-mode-list .lab-section-heading').allTextContents(),['極速高壓','路徑與濾色','記憶與洞察','空間推理與策略']);
  // Arcade tab uses paper-native 1v1 card (no flame wrapper) + daily Peak shape note + inline shape picker inside 1v1 modal.
  await page.locator('[data-lobby-tab=arcade]').click();
  assert.equal(await page.locator('.duel-flame-frame').count(),0);
  assert.equal(await page.locator('#arcade-mode-list .duel-paper-card').count(),1);
  assert.equal(await page.locator('#arcade-mode-list .lab-game-group > .daily-shape-note:first-child').count(),1);
  await page.locator('#panel-arcade [data-mode=duel]').click();
  await page.locator('[data-duel-tab="create"]').click();
  assert.equal(await page.locator('#modal .duel-shape-select .shape-trigger-label').textContent(),'蝴蝶');
  await page.locator('#modal .duel-shape-select .shape-trigger').click();
  assert.equal(await page.locator('#modal .duel-shape-select .shape-menu').isVisible(),true);
  await page.locator('#modal .duel-shape-select .shape-option[data-duel-shape="heart"]').click();
  assert.equal(await page.locator('#modal .duel-shape-select .shape-trigger-label').textContent(),'愛心');
  assert.equal(await page.locator('#modal .duel-shape-select .shape-menu').isVisible(),false);
  await page.locator('#duel-create-btn').click();
  await page.locator('.duel-code-box strong').waitFor();
  await page.evaluate(()=>window.__duelSim.guestJoin('48291','粉方好友'));
  await page.clock.runFor(3200);
  assert.equal(await page.locator('#pause-button.duel-leave-btn').textContent(),'離開');
  assert.equal(await page.locator('#board pattern#duel-b-hatch').count(),1);
  await page.locator('#pause-button').click();
  await page.getByRole('button',{name:'確認離開（棄權）'}).click();
  // Chroma Filter renders 60 CVD markers + swatch symbol, live alert on error, and pause rule card.
  await start(page,'chroma_single');
  assert.equal(await page.locator('#snake-ribbon .chroma-cvd-mark').count(),60);
  assert.ok(['●','▲','◆'].includes((await page.locator('#task .chroma-swatch').textContent()).trim()));
  const wrongIdx=await page.evaluate(()=>[...document.querySelectorAll('#board-labels text')].findIndex(el=>el.textContent==='2'));
  await page.locator('.cell').nth(wrongIdx).dispatchEvent('click');
  assert.equal(await page.locator('#live-alert').isVisible(),true);
  assert.equal(await page.locator('#live-alert.is-error').count(),1);
  await page.locator('#pause-button').click();
  assert.equal(await page.locator('#modal .pause-rule-card strong').textContent(),'濾色專注(單色)');
  await page.getByRole('button',{name:'返回大廳'}).click();
  // Auth modal separates Login/Signup tabs and toggles password visibility.
  await page.locator('#account-button').click();
  assert.equal(await page.locator('#modal .auth-mode-tabs [role=tab]').count(),2);
  assert.equal(await page.locator('#password').getAttribute('type'),'password');
  await page.locator('#modal .password-toggle').click();
  assert.equal(await page.locator('#password').getAttribute('type'),'text');
  await page.locator('#modal .auth-mode-tabs [role=tab]').nth(1).click();
  assert.equal(await page.locator('#password').getAttribute('autocomplete'),'new-password');
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  // Leaderboard exposes horizontal scroll edge cues and enlarged tab (+10%) & ranking (+5%) typography.
  await page.evaluate(()=>{window.boardRows=[{uid:'p1',nickname:'TopPlayer',shape:'circle',mistakes:0,totalCs:1234,achievedAt:Date.now()}];});
  await page.setViewportSize({width:800,height:844});
  await page.locator('#leader-button').click();
  await page.locator('#modal .ranking li').first().waitFor();
  const lbSizes=await page.evaluate(()=>({
    tab:parseFloat(getComputedStyle(document.querySelector('#modal.leaderboard-modal .tabs button')).fontSize),
    row:parseFloat(getComputedStyle(document.querySelector('#modal.leaderboard-modal .ranking li')).fontSize),
    small:parseFloat(getComputedStyle(document.querySelector('#modal.leaderboard-modal .ranking small')).fontSize),
    shape:parseFloat(getComputedStyle(document.querySelector('#modal.leaderboard-modal .record-shape')).fontSize)
  }));
  assert.ok(lbSizes.tab>=13.5,`Expected tab font >= 13.5, got ${lbSizes.tab}`);
  assert.ok(lbSizes.row>=14,`Expected row font >= 14, got ${lbSizes.row}`);
  assert.ok(lbSizes.small>=12,`Expected small font >= 12, got ${lbSizes.small}`);
  assert.ok(lbSizes.shape>=12,`Expected shape font >= 12, got ${lbSizes.shape}`);
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  await page.setViewportSize({width:390,height:844});
  await page.locator('#leader-button').click();
  await page.locator('#modal .tabs-scroll-wrap').waitFor();
  assert.equal(await page.locator('#modal .tabs-scroll-wrap.can-scroll-right').count(),1);
});

test('1v1 duel tactics: 12-tactic pool deals 3 per player (overlap allowed) and runs shuffle, freeze, invert, fog, steal, radar, reflect, double, ghost, mirror, amnesia & seal',async t=>{
  // 1. Toggle OFF ('純粹無道具') hides tactics dock completely.
  const pageOff=await pageFor(t,'2026-12-14T12:00:00Z',duelCloud);
  assert.equal(await pageOff.locator('#duel-ink').count(),0);
  await pageOff.locator('[data-lobby-tab=arcade]').click();
  await pageOff.locator('#panel-arcade [data-mode=duel]').click();
  await pageOff.locator('[data-duel-tab="create"]').click();
  assert.equal(await pageOff.locator('[data-duel-tactics="true"]').getAttribute('aria-pressed'),'true');
  await pageOff.locator('[data-duel-tactics="false"]').click();
  await pageOff.locator('#duel-create-btn').click();
  await pageOff.locator('.duel-code-box strong').waitFor();
  assert.equal(await pageOff.locator('.duel-tactic-preview-pill').count(),0);
  await pageOff.evaluate(()=>window.__duelSim.guestJoin('48291','粉方好友'));
  await pageOff.clock.runFor(3200);
  assert.equal(await pageOff.locator('#duel-tactics').isVisible(),false);

  // Helper to run a duel room as host (A) with a seed guaranteed to deal specific tactics to A and B.
  const runSeededDuel=async (seed)=>{
    const page=await pageFor(t,'2026-12-14T12:00:00Z',duelCloud);
    await page.evaluate(s=>window.__duelSim.setNextSeed(s),seed);
    await page.locator('[data-lobby-tab=arcade]').click();
    await page.locator('#panel-arcade [data-mode=duel]').click();
    await page.locator('[data-duel-tab="create"]').click();
    await page.locator('#duel-create-btn').click();
    await page.locator('.duel-code-box strong').waitFor();
    assert.equal(await page.locator('.duel-tactic-preview-pill').count(),3);
    // Clicking a dealt tactic preview pill reveals its effect description.
    const firstPill=page.locator('.duel-tactic-preview-pill').first();
    const firstId=await firstPill.getAttribute('data-tactic');
    await firstPill.click();
    assert.equal(await firstPill.getAttribute('aria-pressed'),'true');
    const descText=await page.locator('.duel-tactic-preview-desc').textContent();
    assert.equal(descText.includes('點選上方錦囊'),false);
    assert.ok(descText.length>8,`Expected tactic effect description for ${firstId}, got: ${descText}`);
    await page.evaluate(()=>window.__duelSim.guestJoin('48291','粉方好友'));
    await page.clock.runFor(3200);
    assert.equal(await page.locator('#duel-tactics .duel-tactic-btn').count(),3);
    return page;
  };

  const {pickDuelTactics}=await import('../../src/duel.js');
  const findSeed=({A=[],B=[]})=>{
    for(let i=0;i<15000;i++){
      const s='test-tactic-seed-'+i;
      const drawn=pickDuelTactics(s);
      if(A.every(id=>drawn.A.includes(id)) && B.every(id=>drawn.B.includes(id)))return {seed:s,drawn};
    }
    throw new Error(`Seed not found for A=[${A}] B=[${B}]`);
  };

  // 2. Classic 6 tactics: shuffle + radar + steal on A vs freeze on B (with 30-tap unlock & 3s cooldown).
  const s1=findSeed({A:['shuffle','radar','steal'],B:['freeze']});
  const p1=await runSeededDuel(s1.seed);
  const hostTactics=await p1.locator('#duel-tactics .duel-tactic-btn').evaluateAll(els=>els.map(el=>el.dataset.tactic));
  assert.deepEqual(hostTactics,s1.drawn.A);

  const idx1=await p1.evaluate(()=>[...document.querySelectorAll('#board-labels text')].findIndex(el=>el.textContent==='1'));
  await p1.locator('.cell[aria-label="1"]').dispatchEvent('click');
  const beforeShuffle=await p1.locator('#board-labels text').allTextContents();
  await p1.evaluate(()=>window.__duelSim.opponentCastTactic('48291','freeze'));
  assert.equal(await p1.locator('#duel-ice').isVisible(),true);
  assert.equal(await p1.locator('#duel-ice .duel-ice-count').textContent(),'剩餘 30 下');
  await p1.locator('.cell[aria-label="2"]').dispatchEvent('click');
  assert.equal(await p1.locator('#task strong').textContent(),'2');
  // Cast shuffle while frozen.
  await p1.locator('#duel-tactics [data-tactic="shuffle"]').click();
  assert.equal(await p1.locator('#duel-tactics [data-tactic="shuffle"]').isDisabled(),true);
  assert.equal(await p1.locator('#duel-tactics [data-tactic="shuffle"] .tactic-status').textContent(),'已用');
  assert.equal(await p1.locator('#duel-tactics [data-tactic="radar"]').isDisabled(),true);
  assert.match(await p1.locator('#duel-tactics [data-tactic="radar"] .tactic-status').textContent(),/冷卻/);
  const afterShuffle=await p1.locator('#board-labels text').allTextContents();
  assert.equal(afterShuffle[idx1],'1');
  assert.ok(beforeShuffle.filter((v,i)=>v!==afterShuffle[i]).length>20);
  for(let tap=0;tap<30;tap++) await p1.locator('#duel-ice').dispatchEvent('pointerdown');
  assert.equal(await p1.locator('#duel-ice').isVisible(),false);
  await p1.clock.runFor(3100);
  assert.equal(await p1.locator('#duel-tactics [data-tactic="radar"]').isDisabled(),false);
  assert.equal(await p1.locator('#duel-tactics [data-tactic="steal"]').isDisabled(),true);
  await p1.locator('#duel-tactics [data-tactic="radar"]').click();
  assert.ok(await p1.locator('#board .cell.duel-radar-zone').count()>=4);
  const idxTwo=await p1.evaluate(()=>[...document.querySelectorAll('#board-labels text')].findIndex(el=>el.textContent==='2'));
  await p1.clock.runFor(1600);
  assert.equal(await p1.locator('#live-alert').isVisible(),false);
  await p1.evaluate(i=>window.__duelSim.opponentClaim('48291',i),idxTwo);
  assert.equal(await p1.locator('#board .cell.duel-b').count(),1);
  // Opponent claiming a cell must NOT pop up #live-alert.
  assert.equal(await p1.locator('#live-alert').isVisible(),false);
  await p1.clock.runFor(1600);
  await p1.locator('#duel-tactics [data-tactic="steal"]').click();
  assert.equal(await p1.locator('#board .cell.duel-b').count(),0);
  assert.equal(await p1.locator('#board .cell.duel-a').count(),2);

  // 3. New tactics: reflect (12s shield bounces freeze) + invert + fog + double (+2 territory on 1 click).
  const s2=findSeed({A:['reflect','double'],B:['freeze','invert','fog']});
  const p2=await runSeededDuel(s2.seed);
  await p2.locator('#duel-tactics [data-tactic="reflect"]').click();
  assert.equal(await p2.locator('.board-wrap.duel-has-reflect').count(),1);
  // Opponent casts freeze -> reflected! Host does NOT freeze and shield is consumed.
  await p2.evaluate(()=>window.__duelSim.opponentCastTactic('48291','freeze'));
  assert.equal(await p2.locator('#duel-ice').isVisible(),false);
  assert.equal(await p2.locator('.board-wrap.duel-has-reflect').count(),0);
  assert.match(await p2.locator('#live-alert').textContent(),/以彼之道/);
  // Next opponent attack (invert) hits normally and shows single-line alert without score.
  await p2.evaluate(()=>window.__duelSim.opponentCastTactic('48291','invert'));
  assert.equal(await p2.locator('#board.duel-inverted').count(),1);
  const alertText=await p2.locator('#live-alert').textContent();
  assert.equal(alertText,'🔄 對手施放「乾坤倒轉」！');
  assert.equal(alertText.includes(':'),false);
  assert.equal(await p2.locator('#live-alert').evaluate(el=>getComputedStyle(el).whiteSpace),'nowrap');
  assert.ok(await p2.locator('#live-alert').evaluate(el=>{const s=parseFloat(getComputedStyle(el).fontSize);return s>=11.4&&s<=12.5;}));
  await p2.clock.runFor(1550);
  assert.equal(await p2.locator('#live-alert').isVisible(),false);
  await p2.evaluate(()=>window.__duelSim.opponentCastTactic('48291','fog'));
  assert.equal(await p2.locator('#duel-fog').isVisible(),true);
  await p2.clock.runFor(1600);
  // Cast double -> clicking 1 immediately claims BOTH 1 and 2 (+2 territory, next target jumps to 3)!
  await p2.locator('#duel-tactics [data-tactic="double"]').click();
  assert.equal(await p2.locator('.board-wrap.duel-has-double').count(),1);
  await p2.locator('.cell[aria-label="1"]').dispatchEvent('click');
  assert.equal(await p2.locator('#board .cell.duel-a').count(),2);
  assert.equal(await p2.locator('#task strong').textContent(),'3');
  assert.equal(await p2.locator('.board-wrap.duel-has-double').count(),0);
  await p2.clock.runFor(6200);
  assert.equal(await p2.locator('#duel-fog').isVisible(),false);
  assert.equal(await p2.locator('#board.duel-inverted').count(),0);

  // 4. New tactics: ghost (0.7s visible / 0.9s hidden), mirror, amnesia (hides #task), and seal (locks opponent tactic & shows .is-sealed on guest).
  const s3=findSeed({A:['seal'],B:['ghost','mirror','amnesia']});
  const p3=await runSeededDuel(s3.seed);
  await p3.evaluate(()=>window.__duelSim.opponentCastTactic('48291','ghost'));
  assert.equal(await p3.locator('#board.duel-ghost-hidden').count(),0);
  await p3.clock.runFor(800);
  assert.equal(await p3.locator('#board.duel-ghost-hidden').count(),1);
  await p3.evaluate(()=>window.__duelSim.opponentCastTactic('48291','mirror'));
  assert.equal(await p3.locator('#board.duel-mirrored').count(),1);
  await p3.evaluate(()=>window.__duelSim.opponentCastTactic('48291','amnesia'));
  assert.equal(await p3.locator('#task.is-amnesia strong').textContent(),'？');
  // Now B has used all 3 tactics -> A's 'seal' button automatically disables with '對手無招'!
  assert.equal(await p3.locator('#duel-tactics [data-tactic="seal"]').isDisabled(),true);
  assert.equal(await p3.locator('#duel-tactics [data-tactic="seal"] .tactic-status').textContent(),'對手無招');
  await p3.clock.runFor(8200);
  assert.equal(await p3.locator('#board.duel-ghost-hidden').count(),0);
  assert.equal(await p3.locator('#board.duel-mirrored').count(),0);
  assert.equal(await p3.locator('#task.is-amnesia').count(),0);
  assert.equal(await p3.locator('#task strong').textContent(),'1');

  // Guest joining an overlapping seeded room sees B's 3 tactics and gets .is-sealed when host casts 'seal'.
  const sOverlap=findSeed({A:['seal','freeze'],B:['freeze','mirror']});
  const pGuest=await pageFor(t,'2026-12-14T12:00:00Z',duelCloud);
  await pGuest.evaluate(s=>window.__duelSim.seedWaitingRoom('48291',s),sOverlap.seed);
  await pGuest.locator('[data-lobby-tab=arcade]').click();
  await pGuest.locator('#panel-arcade [data-mode=duel]').click();
  await pGuest.locator('#duel-code-input').fill('48291');
  await pGuest.locator('#duel-join-btn').click();
  await pGuest.clock.runFor(3200);
  const guestTactics=await pGuest.locator('#duel-tactics .duel-tactic-btn').evaluateAll(els=>els.map(el=>el.dataset.tactic));
  assert.deepEqual(guestTactics,sOverlap.drawn.B);
  assert.equal(guestTactics.every(id=>sOverlap.drawn.A.includes(id)),false);
  await pGuest.evaluate(()=>window.__duelSim.hostCastTactic('48291','seal'));
  assert.equal(await pGuest.locator('#duel-tactics .duel-tactic-btn.is-sealed').count(),1);
  assert.equal(await pGuest.locator('#duel-tactics .duel-tactic-btn.is-sealed .tactic-status').textContent(),'已封印');
});

test('1v1 live lobby opens by default, streams public rooms in real time, joins with 1 click, hides private rooms, and cleans up listener on close',async t=>{
  const page=await pageFor(t,'2026-12-15T12:00:00Z',duelCloud);
  await page.locator('[data-lobby-tab=arcade]').click();
  await page.locator('#panel-arcade [data-mode=duel]').click();
  // Default tab is live lobby with empty state and active subscription.
  assert.equal(await page.locator('[data-duel-tab="lobby"]').getAttribute('aria-selected'),'true');
  assert.equal(await page.locator('.duel-lobby-empty').isVisible(),true);
  assert.equal(await page.evaluate(()=>window.__duelSim.lobbySubCount()),1);

  // Another player creates a public room -> appears live without refresh + badge updates.
  await page.evaluate(()=>window.__duelSim.publishLobbyRoom({code:'55123',hostName:'線上高手',shape:'heart',variant:'blitz',tacticsEnabled:true}));
  assert.equal(await page.locator('.duel-lobby-card[data-room-code="55123"]').isVisible(),true);
  assert.equal(await page.locator('.duel-live-count').textContent(),'1');
  assert.match(await page.locator('.duel-lobby-card[data-room-code="55123"]').textContent(),/線上高手/);
  assert.match(await page.locator('.duel-lobby-card[data-room-code="55123"]').textContent(),/愛心/);

  // Closing modal unsubscribes live lobby listener cleanly.
  await page.locator('#modal .modal-head button[aria-label="關閉"]').click();
  await page.locator('#modal').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>window.__duelSim.lobbySubCount()),0);

  // Reopen, create a private room -> does NOT appear in live lobby.
  await page.locator('#panel-arcade [data-mode=duel]').click();
  await page.locator('[data-duel-tab="create"]').click();
  assert.equal(await page.locator('[data-duel-public="true"]').getAttribute('aria-pressed'),'true');
  await page.locator('[data-duel-public="false"]').click();
  await page.locator('#duel-create-btn').click();
  await page.locator('.duel-code-box strong').waitFor();
  assert.match(await page.locator('.duel-code-box small').textContent(),/私密房/);
  assert.equal(await page.evaluate(()=>window.__duelSim.lobby.has('48291')),false);
  await page.getByRole('button',{name:'取消房間'}).click();

  // Reopen lobby -> click 1-click join on live room 55123 -> enters 3s countdown and removes from lobby!
  await page.locator('#panel-arcade [data-mode=duel]').click();
  await page.locator('#duel-join-name').fill('閃電挑戰者');
  await page.locator('.duel-lobby-card[data-room-code="55123"] .duel-lobby-join-btn').click();
  assert.equal(await page.evaluate(()=>window.__duelSim.lobby.has('55123')),false);
  assert.equal(await page.evaluate(()=>window.__duelSim.lobbySubCount()),0);
  await page.clock.runFor(3200);
  assert.equal(await page.locator('#duel-tug').isVisible(),true);
  assert.match(await page.locator('#duel-score-b').textContent(),/閃電挑戰者/);
});

test('arcade UI/UX overhaul: interactive preview, showcase strip, lobby coins bar, 2-tap restart guard, Esc pause, leaderboard category filters, and >=44px modal targets',async t=>{
  const page=await pageFor(t,'2026-12-15T12:00:00Z',duelCloud);
  // Desktop two-column stage expands container beyond 540px and renders showcase + coin progress bar.
  await page.setViewportSize({width:1280,height:800});
  const paperW=await page.locator('#app').evaluate(el=>el.getBoundingClientRect().width);
  assert.ok(paperW>=900,`Expected desktop two-column #app width >= 900, got ${paperW}`);
  assert.equal(await page.locator('#topbar-sound-button').isVisible(),true);
  assert.equal(await page.locator('#lobby-coins-pill').isVisible(),true);
  assert.equal(await page.locator('#lobby-quests-pill').isVisible(),true);
  assert.equal(await page.locator('#shape-showcase .showcase-chip').count(),6);
  // Clicking a preview Voronoi cell paints it interactively.
  const firstPreviewPoly=page.locator('#preview .preview-cell polygon').first();
  await firstPreviewPoly.click();
  // Showcase quick-switch changes shape to heart immediately.
  await page.locator('#shape-showcase [data-showcase-shape="heart"]').click();
  assert.equal(await page.locator('#lobby-shapes .shape-trigger-label').textContent(),'愛心');
  // Shape dropdown series filter narrows visible groups, stays above right-column cards, and keeps high contrast.
  await page.locator('#lobby-shapes .shape-trigger').click();
  const menuCheck=await page.evaluate(()=>{
    const menu=document.querySelector('#lobby-shapes .shape-menu');
    const r=menu.getBoundingClientRect();
    const rightHit=document.elementFromPoint(r.right-12,r.top+80);
    const activePill=document.querySelector('#lobby-shapes .shape-filter-pill[aria-pressed="true"]');
    const pillStyle=getComputedStyle(activePill);
    return {
      menuTopmost: Boolean(rightHit && menu.contains(rightHit)),
      pillBg: pillStyle.backgroundColor,
      pillColor: pillStyle.color
    };
  });
  assert.equal(menuCheck.menuTopmost,true,'Expected opened shape menu to sit above right-column catalog cards');
  assert.equal(menuCheck.pillBg,'rgb(18, 72, 158)');
  assert.equal(menuCheck.pillColor,'rgb(255, 255, 255)');
  await page.locator('#lobby-shapes .shape-filter-pill[data-filter-group="pokemon"]').click();
  assert.equal(await page.locator('#lobby-shapes .shape-group:not([hidden])').count(),1);
  await page.keyboard.press('Escape');
  // Leaderboard category filter narrows tabs cleanly.
  await page.locator('#leader-button').click();
  await page.locator('.lb-cat-pill[data-cat="classic"]').click();
  assert.equal(await page.locator('#modal .tabs button:not([hidden])').count(),3);
  await page.locator('.lb-cat-pill[data-cat="all"]').click();
  assert.equal(await page.locator('#modal .tabs button:not([hidden])').count(),17);
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  // 1v1 Create Room CTA fits completely inside 800px desktop viewport & mobile buttons >= 44px.
  await page.locator('[data-lobby-tab=arcade]').click();
  await page.locator('#panel-arcade [data-mode=duel]').click();
  await page.locator('[data-duel-tab="create"]').click();
  const ctaRect=await page.locator('#duel-create-btn').evaluate(el=>el.getBoundingClientRect());
  assert.ok(ctaRect.bottom<=800,`Expected #duel-create-btn unclipped inside 800px viewport, got bottom=${ctaRect.bottom}`);
  await page.setViewportSize({width:390,height:844});
  const smallBtns=await page.locator('#modal button:visible').evaluateAll(els=>els.filter(el=>el.getBoundingClientRect().height<43.5).map(el=>({text:el.textContent.trim(),h:el.getBoundingClientRect().height})));
  assert.deepEqual(smallBtns,[],`Expected all visible 1v1 Create Room buttons >= 44px on mobile, found: ${JSON.stringify(smallBtns)}`);
  await page.getByRole('button',{name:'關閉',exact:true}).click();
  // Solo gameplay: 2-tap restart guard & P/Esc pause/resume.
  await page.locator('[data-lobby-tab=classic]').click();
  await start(page,'order');
  await page.locator('.cell[aria-label="1"]').dispatchEvent('click');
  assert.equal(await page.locator('#progress-label').textContent(),'1 / 60');
  // First click on restart arms the button without wiping progress.
  await page.locator('#restart-button').click();
  assert.equal(await page.locator('#restart-button').evaluate(el=>el.classList.contains('is-armed')),true);
  assert.equal(await page.locator('#progress-label').textContent(),'1 / 60');
  // Press P to pause, Esc to resume cleanly.
  await page.keyboard.press('p');
  assert.equal(await page.locator('#dialog-title').textContent(),'遊戲已暫停');
  await page.keyboard.press('Escape');
  await page.locator('#modal').waitFor({state:'hidden'});
  assert.equal(await page.locator('#board-cover').isVisible(),false);
});

test('four innovative Brain Lab modes (sonar, cluster, sumlink, contagion) appear in lobby and play interactively', async t => {
  const page = await pageFor(t);
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.locator('[data-lobby-tab=lab]').click();
  for (const mode of ['sonar', 'cluster', 'sumlink', 'contagion']) {
    assert.equal(await page.locator(`#panel-lab [data-mode=${mode}]`).isVisible(), true, `Expected ${mode} card visible in Brain Lab`);
  }
  const backHome = async () => {
    await page.locator('#pause-button').click();
    await page.getByRole('button', { name: '返回大廳', exact: true }).click();
  };
  // 1. Sonar Hunt: tapping a cell reveals BFS distance heat-map class
  await start(page, 'sonar');
  assert.equal(await page.locator('.cell.sonar-hidden').count(), 60);
  await page.locator('.cell[data-index="0"]').dispatchEvent('click');
  assert.ok(await page.locator('.cell.sonar-hidden').count() < 60, 'Expected tapped sonar cell to reveal distance or treasure');
  await backHome();
  // 2. Chroma Cluster: renders 60 colored island cells with CVD markers
  await start(page, 'cluster');
  assert.equal(await page.locator('.cell.cluster-cell').count(), 60);
  assert.equal(await page.locator('.chroma-cvd-mark').count(), 60);
  await backHome();
  // 3. Sum Link: tapping first cell highlights selection & neighbor hints
  await start(page, 'sumlink');
  await page.locator('.cell[data-index="0"]').dispatchEvent('click');
  assert.equal(await page.locator('.cell.sum-selected').count(), 1);
  assert.ok(await page.locator('.cell.sum-neighbor-hint').count() >= 2);
  await backHome();
  // 4. Contagion: renders infected seed + amber frontier + builds blue wall on max frontier cell
  await start(page, 'contagion');
  assert.equal(await page.locator('.cell.contagion-infected').count(), 1);
  const maxFrontierIdx = await page.evaluate(() => {
    let bestIdx = -1, bestVal = -Infinity;
    for (const g of document.querySelectorAll('.cell.contagion-frontier')) {
      const idx = Number(g.dataset.index);
      const val = Number(document.querySelector(`.cell-label[data-index="${idx}"]`)?.textContent);
      if (val > bestVal) { bestVal = val; bestIdx = idx; }
    }
    return bestIdx;
  });
  assert.ok(maxFrontierIdx >= 0);
  await page.locator(`.cell[data-index="${maxFrontierIdx}"]`).dispatchEvent('click');
  assert.equal(await page.locator('.cell.contagion-wall').count(), 1);
});
