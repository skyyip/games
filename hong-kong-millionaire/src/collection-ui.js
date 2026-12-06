import {withDialogScroll,openModal} from './dialog-scroll.js';
import {installMarket} from './market-ui.js';
import {ART} from './art.js';
import {CHECKPOINT_CARDS} from './checkpoint-bonus.js';
import {CULTURE_CARDS,STANDARD_CARDS,SERIES,GEAR,DISPLAY_GEAR,cardById,gearById,unlockedPrefixes,walletBalance,DRAW_PRICE,GOLD_PRICE,legendTickets,legendComplete} from './economy.js';
import {LEGEND_COLLECTION_STEP,LEGEND_GAMES_STEP} from './legend-cards.js';
import {titleFor} from './game.js';
const money=n=>'$'+Number(n).toLocaleString('en-HK');
const el=(tag,text='',className='')=>{const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;};
export function prefixLabel(id){const prefix=SERIES.find(s=>s.id===id)?.prefix;return prefix?el('span',prefix,'prefix-label'):null;}
export function achievementLabel(title,uid,loadWins){
 const label=el('span',title,'achievement-label'+(title==='孖寶挑戰至尊'?' double-champion':''));
 if(title==='百萬富翁'&&uid&&loadWins){
  void loadWins(uid).then(wins=>{if(wins>0)label.textContent=`${title} x${wins}`;}).catch(()=>{});
 }
 return label;
}
export function renderPrefixedTitle(target,wallet,title,uid,loadWins){
 target.replaceChildren();
 const prefix=unlockedPrefixes(wallet).some(s=>s.id===wallet?.prefix)?prefixLabel(wallet.prefix):null;
 if(prefix)target.append(prefix,' ');
 target.append(achievementLabel(title,uid,loadWins));
}
export function cultureCardImage(card){if(card.hidden)return ART['legend-atlas-'+card.atlas+'.webp'];return ART['card-'+card.id+'.webp']??ART['card-'+card.id+'.svg']??ART[['streets','harbour'].includes(card.series)?'collection-streets-harbour.webp':'collection-'+card.series+'.webp'];}
export function cultureCardCrop(card){if(card.hidden)return {column:card.panel%2,row:Math.floor(card.panel/2),columns:2,rows:2};if(ART['card-'+card.id+'.webp']||ART['card-'+card.id+'.svg'])return {column:0,row:0,columns:1,rows:1};const index=CULTURE_CARDS.filter(c=>c.series===card.series).findIndex(c=>c.id===card.id);const modern=['streets','harbour'].includes(card.series),slot=index+(card.series==='harbour'?6:0),columns=modern?4:2;return {column:slot%columns,row:Math.floor(slot/columns),columns,rows:3};}
export function installCollection({cloud,getUser,getProfile,login,onChange=()=>{},onArcade=()=>{}}){
 const dialog=document.createElement('dialog');dialog.id='collection-dialog';dialog.className='wide-dialog collection-dialog';dialog.setAttribute('aria-labelledby','collection-title');
 dialog.innerHTML='<button class="close-button" type="button" aria-label="關閉情懷收藏">×</button><h2 id="collection-title">情懷收藏與商店</h2><div class="wallet-summary"><span>可用獎金</span><strong id="wallet-balance">—</strong></div><nav class="reward-tabs" aria-label="收藏商店分類"><button type="button" data-tab="draw">文化扭蛋</button><button type="button" data-tab="cards">我的卡冊</button><button type="button" data-tab="gear">個人造型</button><button type="button" data-tab="market">街坊市集</button></nav><p id="shop-status" class="status" role="status"></p><button id="shop-recover" class="outline" type="button" hidden>核對上次操作</button><div id="shop-content"></div><div class="collection-footer"><label class="checkbox-label"><input id="reward-sound" type="checkbox">播放短音效及合成語音</label><button id="shop-refresh" class="text-button" type="button">重新讀取餘額</button><button id="shop-arcade" class="outline" type="button">前往街坊遊樂場 ↗</button></div>';
 document.body.append(dialog);dialog.querySelector('.close-button').onclick=()=>dialog.close();const $=id=>dialog.querySelector('#'+id);
 const foilObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const entry of entries)entry.target.classList.toggle('foil-visible',entry.isIntersecting);},{root:dialog,rootMargin:'160px'}):null;
 dialog.addEventListener('close',()=>foilObserver?.disconnect());
 const reveal=document.createElement('dialog');reveal.id='culture-card-dialog';reveal.className='culture-card-dialog';reveal.setAttribute('aria-labelledby','culture-card-title');reveal.innerHTML='<header class="detail-toolbar"><button class="close-button" type="button" aria-label="關閉文化卡">×</button></header><div id="culture-card-face"></div><h2 id="culture-card-title"></h2><p id="culture-card-story"></p><a id="culture-card-source" class="source-link" target="_blank" rel="noopener noreferrer">延伸閱讀 ↗</a><button class="primary card-done" type="button">收到，繼續收藏</button>';document.body.append(reveal);for(const button of reveal.querySelectorAll('button'))button.onclick=()=>reveal.close();
 const confirm=document.createElement('dialog');confirm.id='shop-confirm-dialog';confirm.setAttribute('aria-labelledby','shop-confirm-title');confirm.innerHTML='<h2 id="shop-confirm-title">確認使用獎金？</h2><p id="shop-confirm-copy"></p><button id="shop-confirm-buy" class="primary" type="button">確認</button><button class="outline" type="button">先再看看</button>';document.body.append(confirm);confirm.querySelector('.outline').onclick=()=>confirm.close();
 let state=null,uid=null,loadedUid=null,loadingUid=null,busy=false,version=0,tab='draw',intent=null,cardFilter='all',gearFilter='all';
 const pendingKey=()=>uid?'sky.hkm.shop.pending.'+uid:null;
 function pending(){try{return JSON.parse(localStorage.getItem(pendingKey()));}catch{return null;}}
 function soundEnabled(){try{return localStorage.getItem('sky.hkm.sound')==='1';}catch{return false;}}
 $('reward-sound').checked=soundEnabled();$('reward-sound').onchange=()=>{try{localStorage.setItem('sky.hkm.sound',$('reward-sound').checked?'1':'0');}catch{}};
 function apply(){const w=state?.wallet;document.documentElement.dataset.hkmTheme=w?.theme??'default';document.body.dataset.hkmFrame=w?.frame??'none';onChange(state);}
 function button(label,handler,disabled=false){const b=el('button',label,'outline');b.type='button';b.disabled=disabled||busy;b.onclick=handler;return b;}
 function tile(title,copy=''){const box=el('article','','reward-tile');box.append(el('h3',title));if(copy)box.append(el('p',copy));return box;}
 function cardFace(c,owned=true,defer=false){const box=el('div','','culture-face'+(c.foil?' foil':'')+(c.hidden?' legend-face':'')+(owned?'':' is-locked'));
  if(c.hidden&&!owned){box.append(el('span','','legend-silhouette'),el('span','?','legend-seal'));box.firstChild.setAttribute('aria-hidden','true');}
  else{const img=new Image();if(defer){img.dataset.src=cultureCardImage(c);img.style.visibility='hidden';}else img.src=cultureCardImage(c);img.alt=c.name+'原創插畫';img.width=c.hidden?1122:['streets','harbour'].includes(c.series)?1448:1024;img.height=c.hidden?1402:['streets','harbour'].includes(c.series)?1086:1536;img.loading='lazy';img.decoding='async';const crop=cultureCardCrop(c);img.style.width=(crop.columns*100)+'%';img.style.height=(crop.rows*100)+'%';img.style.left=(-crop.column*100)+'%';img.style.top=(-crop.row*100)+'%';box.append(img);}
  box.append(el('span',c.hidden?'隱藏典藏':c.foil?'閃卡':'文化卡','card-rarity'));
  if(c.foil&&owned){
   const sparkles=el('span','','foil-sparkles');sparkles.setAttribute('aria-hidden','true');box.append(sparkles);
   const reset=()=>box.style.removeProperty('--holo-strength');
   const follow=event=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches){reset();return;}const r=box.getBoundingClientRect(),x=Math.max(0,Math.min(1,(event.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(event.clientY-r.top)/r.height));box.style.setProperty('--holo-x',x*100+'%');box.style.setProperty('--holo-y',y*100+'%');box.style.setProperty('--holo-strength','.55');};
   box.onpointermove=box.onpointerdown=follow;box.onpointerleave=box.onpointercancel=reset;box.onpointerup=event=>{if(event.pointerType!=='mouse')reset();};
  }return box;}
 function checkpointCardFace(c,owned){const face=el('div','','checkpoint-collectible-face'+(owned?'':' locked')),image=new Image();image.src=ART[c.art];image.alt=c.name+'原創插畫';image.width=600;image.height=600;image.decoding='async';face.append(image);return face;}
 function showCheckpointCard(c){
  reveal.classList.remove('legend-first-reveal');
  reveal.querySelector('.card-done').textContent='收到，繼續收藏';reveal.querySelector('#culture-card-face').replaceChildren(checkpointCardFace(c,true));reveal.querySelector('#culture-card-title').textContent=c.name;
  reveal.querySelector('#culture-card-story').textContent=c.story+' 呢張限定圖鑑卡由「'+c.unlockHint+'」解鎖，永久收藏，不能買賣，亦不計入扭蛋集卡進度。';
  const link=reveal.querySelector('#culture-card-source');link.href=c.source;link.hidden=false;openModal(reveal);
 }
 function showCard(c,owned=true,marketPreview=false,firstReveal=false){
  if(!c)return;reveal.classList.toggle('legend-first-reveal',!!(c.hidden&&owned&&firstReveal));reveal.querySelector('.card-done').textContent=marketPreview?'返回市集':'收到，繼續收藏';reveal.querySelector('#culture-card-face').replaceChildren(cardFace(c,owned));reveal.querySelector('#culture-card-title').textContent=c.hidden&&!owned?'未揭曉的典藏':c.name;
  reveal.querySelector('#culture-card-story').textContent=owned?c.story:c.hidden?c.clue:'仲差呢張！抽中之後，就可以睇埋背後嘅香港小故事。';
  const link=reveal.querySelector('#culture-card-source');if(owned)link.href=c.source;else link.removeAttribute('href');link.hidden=!owned;openModal(reveal);
 }
 async function refreshMarketWallet(){const actor=uid,epoch=version,next=await cloud.wallet();if(uid!==actor||version!==epoch)return;state=next;loadedUid=uid;apply();render();}
 const market=installMarket({cloud,getUid:()=>uid,getState:()=>state,getBusy:()=>busy,visible:()=>tab==='market'&&dialog.open,refreshWallet:refreshMarketWallet,cardFace:(c,owned)=>cardFace(c,owned,true),showCard:c=>showCard(c,true,true)});
 async function request(action,title,cost=0){if(busy||!state)return;const actor=uid,epoch=version;if(pending()){if(!await load(true)||uid!==actor||version!==epoch)return;if(pending()){$('shop-status').textContent='請先核對上次操作，再開始新的購買。';return;}}intent=action;confirm.querySelector('#shop-confirm-title').textContent=title;confirm.querySelector('#shop-confirm-copy').textContent=action.type==='legend'?'使用 1 張隱藏典藏券，餘下 '+(legendTickets(state.profile,state.wallet).available-1)+' 張。':(cost?'將使用 '+money(cost)+' 獎金。':'這項設定不扣除獎金。')+' 目前可用 '+money(state.balance)+'。';openModal(confirm);}
 confirm.querySelector('#shop-confirm-buy').onclick=()=>{const action=intent;confirm.close();intent=null;if(action)transact(action);};
 async function transact(action){
  if(busy||!uid)return;const actor=uid,epoch=version,requestId=action.requestId??crypto.randomUUID(),payload={...action,requestId};busy=true;
  try{localStorage.setItem(pendingKey(),JSON.stringify(payload));}catch{}$('shop-status').textContent='正在核對交易…';render();
  try{
   let next;try{next=await cloud.shop(payload);}catch(error){let checked;try{checked=await cloud.purchaseStatus(payload);}catch{}if(!checked?.confirmed){if(action.type==='legend'&&checked&&uid===actor&&version===epoch){state=checked;apply();}throw error;}next=checked;}if(uid!==actor||version!==epoch)return;state=next;loadedUid=uid;try{localStorage.removeItem(pendingKey());}catch{}
   apply();$('shop-status').textContent=['draw','gold','legend'].includes(action.type)?'':action.type==='equip'?'展示設定已保存。':'已解鎖收藏。';
   if(['draw','gold','legend'].includes(action.type)&&dialog.open)showCard(cardById(next.outcome),true,false,action.type==='legend'&&next.wallet.cards[next.outcome]===1);
  }catch(error){if(uid===actor&&version===epoch){if(['quote-expired','legend-ticket-required'].includes(error.message))try{localStorage.removeItem(pendingKey());}catch{}$('shop-status').textContent=cloud.errorText(error)+(['quote-expired','legend-ticket-required'].includes(error.message)?'':' 可按「核對上次操作」確認；同一收據不會重複扣款。');}}
  finally{if(uid===actor&&version===epoch){busy=false;render();}}
 }
 function filters(kind,items,selected){
  const nav=el('div','','collection-filters'+(kind==='cards'?' card-filters':' gear-filters'));nav.setAttribute('role','group');nav.setAttribute('aria-label',kind==='cards'?'卡冊分類':'造型分類');
  for(const item of [{id:'all',name:'全部'},...items]){const b=button(item.name,()=>{if(kind==='cards')cardFilter=item.id;else gearFilter=item.id;render();dialog.querySelector('[data-filter-kind="'+kind+'"][data-filter="'+item.id+'"]')?.focus({preventScroll:true});});b.setAttribute('data-no-icon','');b.dataset.filterKind=kind;b.dataset.filter=item.id;b.setAttribute('aria-pressed',String(selected===item.id));if(kind==='gear')b.onfocus=()=>{if(b.matches(':focus-visible'))b.scrollIntoView({block:'nearest',inline:'nearest'});};nav.append(b);}return nav;
 }
 function render(){
  return withDialogScroll(dialog,()=>{
  foilObserver?.disconnect();
  for(const b of dialog.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
  $('wallet-balance').textContent=state?money(state.balance):'—';$('shop-recover').hidden=!pending();$('shop-recover').disabled=busy;$('shop-refresh').disabled=busy;
  const list=$('shop-content'),filterScroll=list.querySelector('.card-filters')?.scrollLeft??0,gearScroll=list.querySelector('.gear-filters')?.scrollLeft??0;list.replaceChildren();if(!state){list.append(el('p','登入後讀取你的可用餘額及收藏。','empty-book'));return;}const w=state.wallet;
  if(tab==='draw'){
   const grid=el('div','','reward-grid gacha-grid');
   for(const gold of [false,true]){const cost=gold?GOLD_PRICE:DRAW_PRICE,box=el('article','','reward-tile');const machine=el('figure','','gacha-machine'+(gold?' gold-machine':'')),dome=el('div','','gacha-dome'),cover=new Image();cover.className='gacha-cover';cover.src=ART[gold?'gacha-gold.webp':'gacha-colour.webp'];cover.alt='';cover.width=512;cover.height=512;cover.decoding='async';dome.append(cover);const base=el('div','','gacha-base');base.append(el('span','','gacha-knob'),el('span','','gacha-slot'));machine.append(dome,base);machine.setAttribute('aria-hidden','true');box.prepend(machine);const label=gold?'抽一顆閃卡金蛋':'抽一顆文化扭蛋',draw=button(label,()=>request({type:gold?'gold':'draw'},gold?'抽閃卡金蛋？':'抽普通文化卡？',cost),state.balance<cost);draw.classList.add('gacha-draw');draw.setAttribute('aria-label',label);draw.replaceChildren(el('span','抽一顆'),el('span',gold?'閃卡金蛋':'文化扭蛋'));box.append(el('strong',money(cost),'reward-price'),draw);grid.append(box);}list.append(grid);
   const tickets=legendTickets(state.profile,w),secret=tile('香港傳說・隱藏典藏'),heading=el('div','','legend-ticket-heading');secret.classList.add('legend-draw-panel');heading.append(el('strong','典藏券 '+tickets.available+' 張','legend-ticket-count'),button('揭開典藏 · 1 券',()=>request({type:'legend'},'揭開隱藏典藏？'),tickets.available<1));secret.append(heading);
   const milestones=el('div','','legend-milestones');for(const [name,value,step]of [['收藏',tickets.collected,LEGEND_COLLECTION_STEP],['每日挑戰',tickets.games,LEGEND_GAMES_STEP]]){const item=el('div'),meter=el('progress'),complete=name==='收藏'&&value===STANDARD_CARDS.length;meter.max=step;meter.value=complete?step:value%step;meter.setAttribute('aria-label',complete?'文化卡及閃卡收藏里程碑已完成':name+'下一張典藏券進度');item.append(el('span',complete?'文化卡／閃卡已集齊':name+' '+(value%step)+'／'+step),meter);milestones.append(item);}secret.append(milestones,el('p','每收藏 '+LEGEND_COLLECTION_STEP+' 款文化卡／閃卡或完成 '+LEGEND_GAMES_STEP+' 次每日挑戰，得 1 券。首輪 20 款不重複。','quiet'));list.append(secret);
  }else if(tab==='cards'){
   list.append(el('p','集齊每類全部卡片，解鎖相應收集稱號','quiet'),filters('cards',[{id:'checkpoint',name:'快閃限定圖鑑'},...SERIES],cardFilter));list.querySelector('.card-filters').scrollLeft=filterScroll;
   if(cardFilter==='all'||cardFilter==='checkpoint'){
    const section=el('section','','card-series checkpoint-collectibles'),grid=el('div','','culture-grid');section.dataset.series='checkpoint';const have=CHECKPOINT_CARDS.filter(c=>w.owned.includes(c.id));section.append(el('h3','快閃限定圖鑑 · '+have.length+'／'+CHECKPOINT_CARDS.length));
    for(const c of CHECKPOINT_CARDS){const owned=w.owned.includes(c.id),card=button('',()=>showCheckpointCard(c),!owned);card.className='culture-tile checkpoint-collectible'+(owned?' owned':' locked');card.dataset.checkpointCard=c.id;card.append(checkpointCardFace(c,owned),el('b',c.name),el('small',owned?'已收藏 · 永久保留 · 不可交易':c.unlockHint+'解鎖'));grid.append(card);}
    section.append(grid);list.append(section);
   }
   for(const series of SERIES.filter(s=>cardFilter==='all'||s.id===cardFilter)){const cards=CULTURE_CARDS.filter(c=>c.series===series.id),owned=cards.filter(c=>(w.cards[c.id]??0)>0),section=el('section','','card-series');section.dataset.series=series.id;section.append(el('h3',series.name+' · '+owned.length+'／'+cards.length));
    const grid=el('div','','culture-grid');for(const c of cards){const n=w.cards[c.id]??0,b=el('button','','culture-tile'+(n?' owned':' locked'));b.type='button';b.append(cardFace(c,n>0),el('b',c.hidden&&!n?c.clue:c.name),el('small',n?'已收藏 ×'+n:c.hidden?'未揭曉':'未抽到'));b.onclick=()=>showCard(c,n>0);grid.append(b);}section.append(grid);
    const complete=unlockedPrefixes(w).some(s=>s.id===series.id);const active=w.prefix===series.id,equip=button('',()=>request({type:'equip',slot:'prefix',id:active?'':series.id},'更新稱號前綴？'),!complete&&!active);equip.setAttribute('aria-label',active?'已使用前綴，按此還原':'使用【'+series.prefix+'】前綴');equip.append(prefixLabel(series.id),document.createTextNode(active?' 使用中 · 還原':' 使用前綴'));section.append(equip);list.append(section);}
   if(foilObserver)for(const face of list.querySelectorAll('.culture-tile.owned .foil')){face.classList.add('foil-deferred');foilObserver.observe(face);}
  }else if(tab==='market'){market.render(list);
  }else if(tab==='gear'){
   const preview=el('div','','identity-preview'),avatar=el('span',(getProfile()?.displayName??'香港')[0],'profile-avatar '+w.frame);const title=el('strong');renderPrefixedTitle(title,w,titleFor(getProfile()?.bestPrize??0).name,uid,cloud.millionaireWins);avatar.setAttribute('translate','no');preview.append(avatar,title);list.append(preview,filters('gear',[{id:'frame',name:'頭像邊框'},{id:'theme',name:'香港主題'},{id:'exit',name:'離場動畫'}],gearFilter));list.querySelector('.gear-filters').scrollLeft=gearScroll;
   const grid=el('div','','reward-grid gear-grid');let previousKind='';for(const g of DISPLAY_GEAR.filter(g=>gearFilter==='all'||g.kind===gearFilter)){if(g.kind!==previousKind){if(gearFilter==='all')grid.append(el('h3',{frame:'頭像邊框',theme:'香港主題',exit:'離場動畫'}[g.kind],'gear-section-title'));previousKind=g.kind;}const owned=g.unlockOnly?legendComplete(w):w.owned.includes(g.id),active=w[g.kind]===g.id,box=tile(g.name,g.description),demo=el('div',g.kind==='frame'?'港':'',g.kind==='frame'?'profile-avatar gear-preview '+g.id:'theme-preview '+g.id);if(g.kind!=='frame'&&!g.unlockOnly){const image=new Image();const index=['theme-cafe','theme-ink','theme-harbour','theme-tram','theme-lantern','theme-porcelain'].indexOf(g.id);image.src=g.kind==='theme'?(index>=0?ART['theme-panels.webp']:ART[g.id+'.webp']):ART[g.id+'.webp'];if(g.kind==='theme'&&index<0)demo.classList.add('theme-single');if(g.kind==='theme'&&index>=0){demo.classList.add('theme-atlas');image.style.left=(-(index%2)*100)+'%';image.style.top=(-Math.floor(index/2)*100)+'%';}image.alt=g.name+'原創插畫';image.loading='lazy';image.decoding='async';demo.append(image);}box.dataset.gearId=g.id;box.dataset.gearKind=g.kind;box.dataset.gearPrice=g.price??0;box.prepend(demo);box.append(el('strong',owned?'已擁有':g.rewardOnly?g.unlockHint+'解鎖':g.unlockOnly?'集齊 20 款隱藏典藏':money(g.price),'reward-price'),button(owned?(active?'使用中，按此還原':'套用'):g.unlockOnly||g.rewardOnly?'尚未解鎖':'購買',()=>request(owned?{type:'equip',slot:g.kind,id:active?(g.kind==='frame'?'none':'default'):g.id}:{type:'buy',id:g.id},owned?'更新展示設定？':'購買'+g.name+'？',owned?0:g.price),!owned&&(g.unlockOnly||g.rewardOnly||state.balance<g.price)));grid.append(box);}list.append(grid);
  }
  });
 }
 for(const b of dialog.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;render();if(tab==='market')market.load();};
 $('shop-recover').onclick=()=>{const action=pending();if(['pass','retry-ticket'].includes(action?.type)){dialog.close();onArcade();}else if(action)transact(action);};$('shop-refresh').onclick=()=>load(true);$('shop-arcade').onclick=()=>{dialog.close();onArcade();};
 async function load(force=false){
  if(!uid||typeof cloud.wallet!=='function'||loadingUid===uid)return false;const actor=uid,epoch=version;loadingUid=uid;
  try{
   $('shop-status').textContent='正在讀取雲端收藏…';let next=await cloud.wallet();if(uid!==actor||version!==epoch)return false;
   const action=pending();let recovered=false;
   if(action){const checked=await cloud.purchaseStatus(action);if(uid!==actor||version!==epoch)return false;if(checked.confirmed){next=checked;try{if(pending()?.requestId===action.requestId)localStorage.removeItem(pendingKey());}catch{}recovered=true;}}
   state=next;loadedUid=uid;apply();$('shop-status').textContent=pending()?'有一筆未確認操作，請核對上次結果。':recovered?'上次操作已確認，餘額與收藏已同步。':'';render();
   if(recovered&&['draw','gold','legend'].includes(action.type)&&dialog.open&&!force)showCard(cardById(next.outcome),true,false,action.type==='legend'&&next.wallet.cards[next.outcome]===1);return true;
  }catch(error){if(uid===actor&&version===epoch){loadedUid=uid;$('shop-status').textContent=cloud.errorText(error);render();}return false;}finally{if(version===epoch)loadingUid=null;}
 }
 function setIdentity(next){if(uid!==next){uid=next;version++;state=null;loadedUid=null;loadingUid=null;busy=false;cardFilter=gearFilter='all';market.reset();apply();dialog.close();reveal.close();confirm.close();}}
 async function open(nextTab=tab){setIdentity(getUser()?.uid??null);if(!uid){login();return;}tab=['draw','cards','gear','market'].includes(nextTab)?nextTab:'draw';openModal(dialog);render();await load();if(tab==='market')await market.load({refresh:false});}
 return {open,setIdentity,restore:()=>{setIdentity(getUser()?.uid??null);if(uid&&loadedUid!==uid&&getProfile()?.uid===uid)load();},reload:()=>load(true),get wallet(){return state?.wallet??null;},get state(){return state;},soundEnabled};
}
