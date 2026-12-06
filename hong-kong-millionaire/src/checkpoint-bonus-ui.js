import {dailyRunId} from './daily-rounds.js';
import {checkpointBonus, checkpointSeed, offerBonus, lemonExtraMs, LEMON_MS, LEMON_TARGET, LEMON_TOP_TARGET, LEMON_TARGET_VERSION, LEMON_V4_VERSION, LEMON_RULES, STREET_MS, STREET_V4_MS, STREET_WIN} from './checkpoint-bonus.js';
import {EDITION_FOUR_INTROS, WAVE_THREE_PREVIEW, buildWaveThreeStage, drawWaveThree, editionFourSummary} from './checkpoint-wave-three-ui.js';
import {createCheckpointClock} from './checkpoint-clock.js';
import {installLemonAnimation} from './lemon-animation.js';
import {checkpointEvaluation, checkpointDuration} from './checkpoint-games.js';
import {waveTwoDuration} from './checkpoint-wave-two.js';

export const cardSets = [
  {"prompt": "揀出 4 個屬中西區嘅街道；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["皇后大道中", "德輔道中", "干諾道中", "些利街", "軒尼詩道", "彌敦道"]},
  {"prompt": "揀出 4 個屬灣仔區嘅街道；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["春園街", "灣仔道", "石水渠街", "太原街", "上海街", "花園道"]},
  {"prompt": "揀出 4 個屬油尖旺區嘅街道；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["砵蘭街", "西洋菜南街", "通菜街", "花園街", "九龍城道", "青山道"]},
  {"prompt": "揀出 4 個屬深水埗區嘅街道；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["北河街", "基隆街", "桂林街", "汝州街", "太原街", "花園街"]},
  {"prompt": "揀出 4 個屬九龍城區嘅街道；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["木廠街", "北帝街", "馬頭角道", "獅子石道", "通菜街", "鴨寮街"]},
  {"prompt": "揀出 4 個屬東區嘅街道；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["筲箕灣道", "愛秩序街", "南康街", "柴灣道", "渣甸街", "石水渠街"]},
  {"prompt": "揀出 4 個屬南區嘅街道；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["香港仔大道", "鴨脷洲大街", "利東邨道", "田灣街", "英皇道", "渣華道"]},
  {"prompt": "揀出 4 個屬港島綫嘅港鐵站；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["堅尼地城", "香港大學", "西營盤", "上環", "黃竹坑", "會展"]},
  {"prompt": "揀出 4 個屬東鐵綫嘅港鐵站；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["大學", "火炭", "馬場", "太和", "車公廟", "石門"]},
  {"prompt": "揀出 4 個屬屯馬綫嘅港鐵站；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["石門", "宋皇臺", "柯士甸", "荃灣西", "荃灣", "九龍灣"]},
  {"prompt": "揀出 4 個屬觀塘綫嘅港鐵站；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["油塘", "藍田", "牛頭角", "石硤尾", "寶琳", "康城"]},
  {"prompt": "揀出 4 個屬將軍澳綫嘅港鐵站；另外兩個名稱雖然存在，但唔屬於指定分類。", "cards": ["將軍澳", "康城", "寶琳", "坑口", "牛頭角", "彩虹"]},

  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["銅鑼灣道", "禮頓道", "加路連山道", "摩理臣山道", "禮頓大道", "加路連山大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["馬頭圍道", "土瓜灣道", "木廠街", "北帝街", "木廠大道", "北帝大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["界限街", "太子道西", "洗衣街", "弼街", "洗衣大道", "弼大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["永樂街", "文咸東街", "蘇杭街", "禧利街", "蘇杭大道", "禧利大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["新填地街", "甘肅街", "廟街", "寶靈街", "廟大道", "寶靈大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["高陞街", "水坑口街", "西消防街", "東邊街", "高陞大道", "水坑口大道"]},
  {"prompt": "揀出 4 個香港現有的港鐵站名。", "cards": ["土瓜灣", "何文田", "黃埔", "紅磡", "黃埔南", "土瓜灣北"]},
  {"prompt": "揀出 4 個香港現有的港鐵站名。", "cards": ["烏溪沙", "馬鞍山", "恆安", "大圍", "馬鞍嶺", "烏溪灣"]},
  {"prompt": "揀出 4 個香港現有的港鐵站名。", "cards": ["東涌", "欣澳", "青衣", "九龍", "青衣南", "欣澳北"]},
  {"prompt": "揀出 4 個香港現有的港鐵站名。", "cards": ["上水", "粉嶺", "太和", "大埔墟", "太和北", "大埔海"]},
  {"prompt": "揀出 4 個香港現有的港鐵站名。", "cards": ["屯門", "兆康", "天后", "炮台山", "炮台角", "兆康山"]},
  {"prompt": "揀出 4 個茶餐廳常見的落單用語。", "cards": ["雙蛋", "加餸", "少汁", "走葱", "走碟雲", "反匙風"]},

  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["電氣道", "英皇道", "渣華道", "七姊妹道", "電氣大道", "七姊妹大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["花園道", "紅棉路", "麥當勞道", "堅尼地道", "花園大道", "紅棉大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["青山道", "元州街", "福華街", "福榮街", "元州大道", "福榮大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["廣東道", "北京道", "海防道", "漢口道", "北京大道", "漢口大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["大南街", "基隆街", "欽州街", "醫局街", "基隆大道", "醫局大道"]},
  {"prompt": "揀出 4 個香港正式街道名。", "cards": ["些利街", "卑利街", "伊利近街", "歌賦街", "些利大道", "歌賦大道"]},
  {"prompt": "揀出 4 個香港現有的港鐵站名。", "cards": ["顯徑", "鑽石山", "啟德", "宋皇臺", "顯徑北", "宋皇臺東"]},
  {"prompt": "揀出 4 個香港現有的港鐵站名。", "cards": ["利東", "海怡半島", "黃竹坑", "海洋公園", "利東北", "海怡公園"]},
  {"prompt": "揀出 4 個香港現有的港鐵站名。", "cards": ["錦上路", "元朗", "朗屏", "天水圍", "錦上圍", "天水路"]},
  {"prompt": "揀出 4 個香港現有的港鐵站名。", "cards": ["沙田圍", "第一城", "石門", "大水坑", "第一圍", "石門西"]},
  {"prompt": "揀出 4 個茶餐廳常見的飲品叫法。", "cards": ["好立克", "阿華田", "熱奶茶", "凍檸水", "凍檸石", "阿華雲"]},
  {"prompt": "揀出 4 個茶餐廳常見的落單用語。", "cards": ["少冰", "走甜", "多奶", "加底", "走碟風", "反底雲"]},

  {prompt:'揀出 4 個香港正式街道名。', cards:['彌敦道','軒尼詩道','皇后大道中','上海街','軒尼詩街','皇后大道北']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['亞皆老街','砵蘭街','德輔道中','窩打老道','亞皆老道','德輔道北']},
  {prompt:'揀出 4 個港式茶餐廳常見的飲品叫法。', cards:['齋啡','鴛鴦','凍檸茶','華田','鳳凰','凍檸雲']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['荷李活道','砵典乍街','結志街','鴨巴甸街','結志道','鴨巴甸里']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['北河街','桂林街','汝州街','鴨寮街','北河大道','鴨寮大道']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['石水渠街','太原街','莊士敦道','柯布連道','石水渠大道','柯布連大道']},
  {prompt:'揀出 4 個茶餐廳常見的落單用語。', cards:['走冰','少甜','烘底','走青','雪青','反冰']},
  {prompt:'揀出 4 個香港現有的港鐵站名。', cards:['南昌','美孚','荔枝角','長沙灣','南昌北','長沙角']},
  {prompt:'揀出 4 個香港現有的港鐵站名。', cards:['坑口','寶琳','康城','調景嶺','康城北','寶景嶺']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['詩歌舞街','必列者士街','卑利街','士丹頓街','詩歌舞道','必列者士道']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['馬頭圍道','漆咸道南','加連威老道','金巴利道','馬頭圍大道','金巴利廣場街']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['春秧街','糖水道','渣華道','英皇道','春秧大道','渣華里']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['利東街','船街','廈門街','交加街','利東大道','船政里']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['西洋菜南街','通菜街','花園街','奶路臣街','西洋菜西街','通菜大道']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['文咸東街','永樂街','蘇杭街','急庇利街','文咸中街','蘇杭大道']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['廣華街','登打士街','山東街','豉油街','豉油大道','登打士里']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['九龍城道','衙前圍道','福佬村道','侯王道','福佬村大道','侯王南里']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['又新街','教育路','大棠路','合益路','大棠大道','教育南街']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['懷仁街','寶鄉街','廣福道','汀角路','寶鄉大道','廣福北里']},
  {prompt:'揀出 4 個香港現有的港鐵站名。', cards:['啟德','宋皇臺','土瓜灣','何文田','宋皇北','啟德西']},
  {prompt:'揀出 4 個香港現有的港鐵站名。', cards:['會展','金鐘','海洋公園','利東','會展東','利東北']},
  {prompt:'揀出 4 個香港離島或郊野地名。', cards:['長洲','南丫島','坪洲','蒲台島','長洲北灣島','坪台洲']},
  {prompt:'揀出 4 個香港文化藝術地標。', cards:['大館','戲曲中心','香港故宮文化博物館','饒宗頤文化館','大館北苑','戲曲石門館']},
  {prompt:'揀出 4 個港式酒樓或點心常見名稱。', cards:['蝦餃','燒賣','馬拉糕','鳳爪','雲石餃','鳳尾糕']}
];

export const CHECKPOINT_LABELS = {lemon:'極速篤檸檬',street:'真假街牌大搜查',bun:'長洲「極速搶包山」',tram:'電車「極速撥道岔」',fish:'街頭「極速篤魚蛋」',scale:'懷舊「磅重機停針」',dimsum:'酒樓「點心疊籠仔」',chop:'燒味舖「神級斬料刀法」',beat:'鵝頸橋「打小人」',dragon:'大坑「舞火龍插香」',lion:'舞獅「梅花樁採青」',rainbow:'懷舊「掟彩虹」',ferry:'天星小輪「維港拋纜泊岸」',wok:'大牌檔「猛火拋鑊氣」',fencing:'劍擊場「黃金一劍反擊」'};
const games = {
  lemon:{duration:LEMON_MS,intro:`${LEMON_MS/1000} 秒內篤 ${LEMON_TARGET} 下贏 +5 秒，篤 ${LEMON_TOP_TARGET} 下贏 +10 秒。第 6 至 15 題可用一次。`},
  street:{duration:STREET_MS,intro:'10 秒內揀齊 4 張真貨，贏一次「刪一個錯項」。第 11 至 15 題可用，與 50:50 每題二揀一。'},
  bun:{duration:10000,intro:'10 秒內按「爬高」或空白鍵；左右方向鍵、滑動或跑道掣閃避。每秒最多 10 步。障礙會預警，撞中跌 4 格及停 1 秒。每 10 格得 1／3／9 分，重複三組，最多 39 分。每分 $200；27 分解鎖「長洲平安包」頭像框。此為遊戲計分。'},
  tram:{duration:10000,intro:'10 秒內轉轍三次，按終點掣或左右方向鍵選路。每班車出發前有 3 秒看清楚目的地。全中贏 $8,000，並補回一個已用經典錦囊（每局最多一次；沒有可補錦囊則只獲現金）。'},
  fish:{duration:10000,intro:'10 秒內夾中 12 粒浮起魚蛋。按魚蛋，或用數字鍵 1 至 6 選格；辣椒和八角會停手 1 秒。成功贏 $8,000，並自動為緊接下一題加 8 秒。'},
  dimsum:{duration:10000,intro:'10 秒內移動托盤接住 8 個蒸籠，疊穩至少 6 層贏 $8,000 及一次「刪一個錯項」。滑動托盤、拖動滑桿或用左右方向鍵；對準中線，偏移累積會倒塌。錯項獎勵每局一次，只限第 11 至 15 題，與 50:50 每題二揀一。'},
  chop:{duration:10000,intro:'10 秒內跟準切線落 7 刀，切成 8 件。刀鋒會左右移動，每次按掣、空白鍵或 Enter 都會用掉一刀；要 7 刀全部準確，不能重試。成功贏 $8,000；緊接兩題每題答對另得 $4,000，答錯或逾時不補發，額外獎勵最多 $8,000。'},
  beat:{duration:10000,intro:'10 秒內打中 8 張「小人」紙：對準亮起拍點才按紙、空白鍵或 Enter。4 張「貴人」紙必須避開，誤打一次便失敗。成功贏 $8,000，並補回一個已用經典錦囊（每局共最多一次；沒有可補錦囊則只獲現金）。'},
  dragon:{duration:8000,intro:'8 秒內為龍頭 12 個不同標記插香。按標記，或由香束拖到標記；鍵盤可用 Tab 揀位再按 Enter，空白鍵可依次插香。成功贏 $8,000 及永久「香港非物質文化遺產・大坑舞火龍」收藏卡；重複成功保留現金，不重複發卡。'},
  scale:{duration:6000,intro:'6 秒內按「停針」、空白鍵或 Enter 一次。指針落在目標 ±12° 範圍便贏 $8,000，並補回一個已用經典錦囊（每局最多一次；沒有可補錦囊則只獲現金）。只有一次停針機會。'}
};
const newGame = kind => checkpointDuration(kind)>0;
const scoreKey = (kind, edition = 1) => edition >= 4 ? `${kind}Score` : kind === 'lemon' ? 'lemonTaps' : kind === 'street' ? 'streetSelection' : `${kind}Score`;
const RESTORE_AT = {tram:2, scale:1, beat:6, rainbow:1, wok:5};
const LIFE_NAMES = {halfFor:'50:50', phoneFor:'打畀地膽', audienceFor:'問下觀眾'};
export function installCheckpointBonus({getRun, perform, announce, advance = () => perform({type:'next'}), syncClock = async () => Date.now()}) {
  const $ = id => document.getElementById(id);
  const dialog=$('bonus-dialog'),start=$('bonus-start'),skip=$('bonus-skip'),play=$('bonus-play'),cards=$('bonus-cards'),tea=$('bonus-tea'),submit=$('bonus-submit'),progress=$('bonus-progress'),meter=$('bonus-meter'),result=$('bonus-result');
  const lemonAnimation=installLemonAnimation(tea);
  const stage=document.createElement('div');stage.id='checkpoint-game';stage.hidden=true;stage.tabIndex=0;play.insertBefore(stage,progress);
  meter.max=LEMON_TOP_TARGET;
  let attempt=null,frame=0,lastDraw=0,suppressSwipeClick=null,stageAbort=null;
  const sameQuestion=(a,run)=>run?.phase==='reveal'&&dailyRunId(run)===a.runId&&run.uid===a.uid&&run.index===a.index;
  const elapsed=()=>Math.max(0,(attempt.now?.()??attempt.startedAt)-attempt.startedAt);
  const duration=()=>attempt.kind==='lemon'?attempt.lemonRules.duration:attempt.kind==='street'?(attempt.edition>=4?STREET_V4_MS:STREET_MS):checkpointDuration(attempt.kind,attempt.edition);
  const ctx={elapsed:()=>elapsed(),inTime:()=>inTime(),bindActivation:(n,f)=>bindActivation(n,f),record:(t,p)=>record(t,p),redraw:()=>draw(),current:()=>attempt,get signal(){return stageAbort?.signal;}};
  const inTime=()=>attempt?.phase==='playing'&&elapsed()<duration();
  const receiptKey=a=>`hkm-checkpoint:${a.uid}:${a.runId??a.day}:${a.index}:${a.kind}:${a.startedAt}`;
  function save(){try{localStorage.setItem(receiptKey(attempt),JSON.stringify({events:attempt.events,taps:attempt.taps,selected:[...attempt.selected]}));}catch{}}
  function load(){try{const saved=JSON.parse(localStorage.getItem(receiptKey(attempt)));if(saved){attempt.events=Array.isArray(saved.events)?saved.events:[];attempt.taps=Number.isInteger(saved.taps)?Math.max(0,Math.min(attempt.lemonRules.top,saved.taps)):0;attempt.selected=new Set(Array.isArray(saved.selected)?saved.selected.filter(i=>Number.isInteger(i)&&i>=0&&i<6).slice(0,4):[]);}}catch{}}
  const isOpen=()=>!dialog.hidden;
  function openScreen(){dialog.hidden=false;document.body.classList.add('is-bonus-open');}
  function closeScreen(){if(dialog.hidden)return;dialog.hidden=true;document.body.classList.remove('is-bonus-open');stageAbort?.abort();stageAbort=null;cancelAnimationFrame(frame);lemonAnimation.stop();attempt=null;if(!$('bonus-open').hidden)$('bonus-open').focus();else if(!$('next-question').hidden&&!$('next-question').disabled)$('next-question').focus();}
  dialog.close=closeScreen;
  function showIntro(){
    const run=getRun(),kind=offerBonus(run)??checkpointBonus(run);
    if(!kind||run[scoreKey(kind,run.checkpointEdition)]!=null)return;
    const edition=run.checkpointEdition??1,lemonVersion=run.lemonTargetVersion??(run.lemonStartedAt!=null?1:edition>=4?LEMON_V4_VERSION:LEMON_TARGET_VERSION);
    attempt={kind,edition,day:run.day,runId:dailyRunId(run),uid:run.uid,index:run.index,seed:checkpointSeed(run),phase:'intro',events:[],taps:0,selected:new Set(),lemonVersion,lemonRules:LEMON_RULES[lemonVersion]};
    $('bonus-title').textContent=CHECKPOINT_LABELS[kind];
    const target=kind==='scale'?` 目標：${checkpointEvaluation(kind,attempt.seed,[],0,edition).targetAngle}°（容許 ±${edition>=4?18:12}°${edition>=4?'，金心 ±8°':''}）。`:'';
    $('bonus-intro').textContent=(edition>=4?EDITION_FOUR_INTROS[kind]:kind==='lemon'?`${attempt.lemonRules.duration/1000} 秒內篤 ${attempt.lemonRules.target} 下贏 +5 秒，篤 ${attempt.lemonRules.top} 下贏 +10 秒。第 6 至 15 題可用一次。`:games[kind].intro)+target;
    play.hidden=result.hidden=true;start.hidden=skip.hidden=false;start.disabled=skip.disabled=false;start.textContent='開始';skip.textContent='跳過，繼續答題';skip.classList.remove('is-done');
    openScreen();
    if(kind==='scale'||waveTwoDuration(kind)||WAVE_THREE_PREVIEW.has(kind)){
      play.hidden=false;tea.hidden=meter.hidden=$('bonus-street').hidden=true;stage.hidden=false;buildStage();
      for(const control of stage.querySelectorAll('button,input'))control.disabled=true;draw();$('bonus-clock').textContent='—';progress.textContent=kind==='scale'?'綠色扇形為可接受範圍；按開始後才計時。':'按開始後才計時；先看清楚場景及操作。';
    }
    if(run[`${kind}StartedAt`]!=null)void beginTimed(attempt,run);
    else start.focus();
  }
  function updateLemon(){meter.max=attempt.lemonRules.top;progress.textContent=`${attempt.taps} 下 · 目標 ${attempt.lemonRules.target} ／ ${attempt.lemonRules.top}`;meter.value=attempt.taps;tea.dataset.reward=String(lemonExtraMs(attempt.taps,attempt.lemonVersion));}
  function renderCards(){
    const set=cardSets[attempt.day%cardSets.length];$('bonus-card-prompt').textContent=set.prompt;
    // Stable order on a resumed attempt, independent of the browser's RNG.
    const order=set.cards.map((_,i)=>i).sort((a,b)=>((a*17+attempt.seed)%31)-((b*17+attempt.seed)%31));
    cards.replaceChildren(...order.map(i=>{const button=document.createElement('button');button.type='button';button.textContent=set.cards[i];button.setAttribute('aria-pressed',String(attempt.selected.has(i)));button.onclick=()=>{if(!inTime())return;const selected=attempt.selected;if(selected.has(i))selected.delete(i);else if(selected.size<4)selected.add(i);button.setAttribute('aria-pressed',String(selected.has(i)));progress.textContent=`已揀 ${selected.size} ／ 4`;submit.disabled=selected.size!==4;save();};return button;}));
    progress.textContent=`已揀 ${attempt.selected.size} ／ 4`;submit.disabled=attempt.selected.size!==4;
  }
  function record(type,payload={},commit=false){
    const a=attempt;if(a?.phase!=='playing')return;const t=Math.floor(elapsed());if(t>=duration())return;const previous=a.events.at(-1);
    if(type==='climb'&&a.events.filter(e=>e.type==='climb').at(-1)?.t>t-100)return;
    if((type==='lane'||type==='switch')&&previous?.type===type&&previous.lane===payload.lane)return;
    if(type==='tray'&&previous?.type==='tray'&&(previous.x===payload.x||!commit&&t-previous.t<35))return;
    const limit={bun:256,tram:32,fish:32,scale:1,dimsum:256,chop:7,beat:32,dragon:48,lion:24,rainbow:3,ferry:3,wok:160,fencing:2}[a.kind];if(a.events.length>=limit)return;
    a.events.push({t,type,...payload});save();draw();
    if(a.kind==='scale')void finish();
  }
  function bindActivation(node,activate){
    let down=null;
    node.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')down={id:e.pointerId,x:e.clientX,y:e.clientY};});
    node.addEventListener('pointercancel',()=>{down=null;});
    node.addEventListener('pointerup',e=>{if(down?.id!==e.pointerId)return;const tap=Math.hypot(e.clientX-down.x,e.clientY-down.y)<12;down=null;if(tap){activate();suppressSwipeClick=e.pointerId;}});
    node.onclick=activate;
  }
  const button=(label,action,payload={})=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.checkpointAction=action;for(const[k,v]of Object.entries(payload))b.dataset[k]=v;bindActivation(b,()=>record(action,payload));return b;};
  const basketArt='<ellipse cx="0" cy="0" rx="29" ry="9" fill="#f7d493" stroke="#76532c" stroke-width="2"/><path d="M-29 0V15Q0 28 29 15V0" fill="#c99551" stroke="#76532c" stroke-width="2"/><path d="M-28 7Q0 20 28 7M-18 5V20M-7 9V24M7 9V24M18 5V20" fill="none" stroke="#f0c078" stroke-width="2"/><ellipse cx="0" cy="-1" rx="21" ry="5" fill="#e5b46b"/><path d="M-14-2L14 2M-9 3L7-5M3 4L14-2" stroke="#99703c"/>';
  function buildWaveTwoStage(kind){
    if(kind==='dimsum'){
      stage.innerHTML=`<div class="checkpoint-dimsum-scene"><svg viewBox="0 0 320 220" aria-label="茶樓蒸籠與移動托盤" role="img"><rect width="320" height="220" rx="10" fill="#f1e1b9"/><path d="M0 30H320M30 0V150M290 0V150" stroke="#84704d" stroke-width="5"/><path d="M43 0V44M277 0V44" stroke="#695a3e"/><g fill="#a6402c" stroke="#703c2c"><ellipse cx="43" cy="51" rx="19" ry="24"/><ellipse cx="277" cy="51" rx="19" ry="24"/></g><text x="160" y="30" text-anchor="middle" fill="#6b4f2f" font-size="18" font-family="serif">一盅兩件 · 層層疊</text><path d="M0 205H320" stroke="#796343" stroke-width="18"/><path class="checkpoint-catch-guide" d="M160 45V200" stroke="#7c6d43" stroke-dasharray="5 5"/><g class="checkpoint-basket-falling">${basketArt}</g><g class="checkpoint-basket-stack"></g><g class="checkpoint-tray"><path d="M-42 0Q0 16 42 0L36 12H-36Z" fill="#a54b32" stroke="#693e2c" stroke-width="2"/><path d="M-27 16L-21 26M27 16L21 26" stroke="#6e5137" stroke-width="5"/></g></svg></div><label class="checkpoint-tray-label">托盤位置 <input data-checkpoint-action="tray" type="range" min="0" max="100" step="1" value="50" aria-label="托盤左右位置"></label>`;
      stage.querySelector('input').oninput=e=>record('tray',{x:Number(e.target.value)});
      const scene=stage.querySelector('.checkpoint-dimsum-scene');let dragging=false;
      const move=(e,commit=false)=>{if(!inTime())return;const box=scene.getBoundingClientRect();record('tray',{x:Math.round(Math.max(0,Math.min(100,((e.clientX-box.left)/box.width*320-20)/2.8)))},commit);};
      scene.addEventListener('pointerdown',e=>{dragging=true;scene.setPointerCapture(e.pointerId);move(e);});scene.addEventListener('pointermove',e=>{if(dragging)move(e);});scene.addEventListener('pointerup',e=>{if(dragging)move(e,true);dragging=false;});scene.addEventListener('pointercancel',()=>{dragging=false;});
      const controls=document.createElement('div');controls.className='checkpoint-controls';
      for(const [label,action,delta]of [['← 左移','tray-left',-5],['右移 →','tray-right',5]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.checkpointAction=action;bindActivation(b,()=>record('tray',{x:Math.max(0,Math.min(100,attempt.state.tray+delta))}));controls.append(b);}stage.append(controls);
    }else if(kind==='chop'){
      stage.innerHTML=`<div class="checkpoint-chop-scene"><svg viewBox="0 0 320 195" role="img" aria-label="燒味砧板、切線與移動刀鋒"><rect width="320" height="195" rx="12" fill="#e6d6ac"/><path d="M0 28H320" stroke="#b8a17c" stroke-width="2"/><text x="160" y="22" text-anchor="middle" fill="#7f3824" font-size="16" font-family="serif">明火燒味 · 七刀八件</text><rect x="9" y="73" width="302" height="111" rx="24" fill="#aa7641" stroke="#77532f" stroke-width="3"/><path d="M21 165Q120 150 295 173M25 83Q160 103 290 85" fill="none" stroke="#c6955b" stroke-width="3"/><rect x="23" y="104" width="274" height="44" rx="15" fill="#ab4024" stroke="#783b23" stroke-width="3"/><path d="M32 110Q120 95 284 111M35 119Q150 110 283 121" fill="none" stroke="#f0a25d" stroke-width="6"/><g class="checkpoint-cut-marks"></g><rect class="checkpoint-chop-tolerance" x="0" y="95" width="${attempt.edition>=4?82:49}" height="65" fill="#ecdd8b" fill-opacity=".48" stroke="#42653a" stroke-dasharray="4 3"/><path class="checkpoint-cut-guide" d="M160 88V163" stroke="#2c573b" stroke-width="3"/><g class="checkpoint-cleaver"><path d="M-3-63H8V-31H-3Z" fill="#683f28" stroke="#392d26" stroke-width="2"/><path d="M-28-32H10V0Q-13 7-28-3Z" fill="#e3e8dc" stroke="#4b5750" stroke-width="2"/><path d="M-27-3Q-12 5 10-1" stroke="#87938a" fill="none"/><circle cx="-18" cy="-23" r="3" fill="#aab3a5"/></g></svg></div>`;
      const cut=button('落刀（空白鍵／Enter）','cut');cut.dataset.checkpointAction='chop-cut';stage.append(cut);
    }else if(kind==='beat'){
      stage.innerHTML='<div class="checkpoint-beat-scene"><div class="checkpoint-beat-counts" aria-hidden="true"></div><button type="button" data-checkpoint-action="beat-paper" class="checkpoint-paper"><svg viewBox="0 0 170 145" aria-hidden="true"><path d="M25 6H148L143 137L84 130L24 138Z" fill="#f9e4a9" stroke="#795537" stroke-width="3"/><path class="checkpoint-paper-robe" d="M47 121Q41 85 66 78H105Q133 85 123 121Z" fill="#94503a"/><circle cx="85" cy="54" r="29" fill="#dfb780" stroke="#755437" stroke-width="2"/><path d="M56 50Q52 16 86 20Q120 16 115 51L99 35L82 39L69 34Z" fill="#3f3e34"/><path class="checkpoint-paper-eyes" d="M67 49L78 53M93 53L104 49" stroke="#4b382b" stroke-width="4" stroke-linecap="round"/><path class="checkpoint-paper-mouth" d="M73 73Q85 61 99 73" fill="none" stroke="#6c3e2e" stroke-width="3"/><path d="M83 57L80 66H88" fill="none" stroke="#a5754b" stroke-width="2"/><path d="M75 92L85 111L96 92" fill="#f4da89"/></svg><strong class="checkpoint-paper-name"></strong><span class="checkpoint-paper-cue"></span></button><div class="checkpoint-beat-track"><i></i><b>拍點</b></div></div>';
      const paper=stage.querySelector('.checkpoint-paper');bindActivation(paper,()=>{if(!paper.disabled&&paper.dataset.targetId!=='')record('paper',{id:Number(paper.dataset.targetId)});});
    }else{
      stage.innerHTML='<div class="checkpoint-dragon-scene"><svg viewBox="0 0 320 260" role="img" aria-label="大坑火龍龍頭"><rect width="320" height="260" rx="12" fill="#223e3b"/><g fill="#d9ad61" opacity=".6"><circle cx="19" cy="20" r="2"/><circle cx="301" cy="65" r="2"/><circle cx="40" cy="235" r="2"/><circle cx="280" cy="222" r="2"/></g><path d="M72 79L34 24L83 48L112 23L124 69M248 79L286 24L237 48L208 23L196 69" fill="#b99753" stroke="#e2c67e" stroke-width="5"/><path d="M46 112Q55 50 160 58Q265 50 274 112L264 195Q225 238 160 241Q95 238 56 195Z" fill="#a5783d" stroke="#e6bc67" stroke-width="5"/><path d="M54 112Q160 77 266 112M52 136Q160 103 268 136M54 160Q160 125 266 160M63 185Q160 155 257 185M84 211Q160 184 236 211" fill="none" stroke="#d2a257" stroke-width="7"/><path d="M59 122L27 145L54 156M261 122L293 145L266 156" fill="#b04e36" stroke="#db9e51" stroke-width="4"/><ellipse cx="110" cy="122" rx="29" ry="25" fill="#fff3bc" stroke="#a34229" stroke-width="7"/><ellipse cx="210" cy="122" rx="29" ry="25" fill="#fff3bc" stroke="#a34229" stroke-width="7"/><circle cx="116" cy="124" r="12" fill="#293c34"/><circle cx="204" cy="124" r="12" fill="#293c34"/><path d="M136 158Q160 142 184 158L190 181Q160 198 130 181Z" fill="#a64b32" stroke="#e2b25d" stroke-width="4"/><path d="M81 204Q160 252 239 204M112 224L105 253M136 231L133 259M184 231L187 259M208 224L215 253" fill="none" stroke="#e0c18a" stroke-width="4"/><text x="160" y="19" text-anchor="middle" fill="#f3d99a" font-size="14" font-family="serif">大坑舞火龍 · 薪火相傳</text></svg><div class="checkpoint-incense-targets"></div></div><div class="checkpoint-incense-holder" tabindex="0" role="img" aria-label="香束：可拖到龍頭標記"><svg viewBox="0 0 80 40" aria-hidden="true"><path d="M28 38L20 7M40 38V4M52 38L60 7" stroke="#d9a85e" stroke-width="4"/><path d="M20 7L18 1M40 5V0M60 7L62 1" stroke="#ee9a5f" stroke-width="4"/><path d="M28 29H52" stroke="#a94f36" stroke-width="6"/></svg><span>拖香到標記 · 或逐個按下</span></div>';
      const targets=stage.querySelector('.checkpoint-incense-targets');for(const target of checkpointEvaluation(kind,attempt.seed,[],0).targets){const b=button(String(target.id+1),'incense',{id:target.id});b.dataset.checkpointAction='dragon-incense';b.dataset.targetId=target.id;b.style.left=`${target.x}%`;b.style.top=`${target.y}%`;b.setAttribute('aria-label',`第 ${target.id+1} 個插香位置`);targets.append(b);}
      const holder=stage.querySelector('.checkpoint-incense-holder');holder.addEventListener('pointerdown',e=>{if(!inTime())return;holder.setPointerCapture(e.pointerId);holder.classList.add('is-dragging');});holder.addEventListener('pointerup',e=>{if(!holder.classList.contains('is-dragging'))return;holder.classList.remove('is-dragging');const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target-id]');if(target&&stage.contains(target))record('incense',{id:Number(target.dataset.targetId)});});holder.addEventListener('pointercancel',()=>holder.classList.remove('is-dragging'));
    }
  }
  function drawWaveTwo(s){
    const kind=attempt.kind;
    if(kind==='dimsum'){
      const trayX=20+s.tray*2.8,stack=stage.querySelector('.checkpoint-basket-stack');
      stage.querySelector('.checkpoint-tray').setAttribute('transform',`translate(${trayX} 190)`);
      stack.innerHTML=s.caught.map((o,i)=>`<g transform="translate(${trayX+o.balance*2} ${170-i*16})">${basketArt}</g>`).join('');
      stack.classList.toggle('is-collapsed',s.collapsed);stage.querySelector('input').value=String(s.tray);
      const falling=stage.querySelector('.checkpoint-basket-falling'),next=s.next;falling.style.visibility=next&&!s.collapsed?'visible':'hidden';
      if(next){const fraction=Math.max(0,1-(next.at-s.elapsed)/1100);falling.setAttribute('transform',`translate(${20+next.x*2.8} ${45+fraction*Math.max(15,125-s.layers*16)})`);stage.querySelector('.checkpoint-catch-guide').setAttribute('d',`M${20+next.x*2.8} 45V190`);}
      progress.textContent=attempt.edition>=4?`穩定 ${s.score} 層（5 層過關，6 層解鎖卡） · 平衡偏移 ${Math.abs(s.balance)}／38${s.collapsed?' · 托盤傾側，唔再接蒸籠':''}`:`穩定 ${s.score}／6 層 · 平衡偏移 ${Math.abs(s.balance)}／22${s.collapsed?' · 蒸籠倒塌，今關失敗':''}`;
    }else if(kind==='chop'){
      stage.querySelector('.checkpoint-cleaver').setAttribute('transform',`translate(${23+s.blade*2.74} 106)`);
      const target=s.next?.x??50,x=23+target*2.74;stage.querySelector('.checkpoint-cut-guide').setAttribute('d',`M${x} 88V163`);stage.querySelector('.checkpoint-cut-guide').style.visibility=s.next?'visible':'hidden';
      const tolerance=stage.querySelector('.checkpoint-chop-tolerance');tolerance.setAttribute('x',x-(attempt.edition>=4?41:24.66));tolerance.style.visibility=s.next?'visible':'hidden';
      stage.querySelector('.checkpoint-cut-marks').innerHTML=s.cuts.map(cut=>`<path d="M${23+cut.x*2.74} 103V150" stroke="${cut.accurate?'#fff0b8':'#603927'}" stroke-width="4"/>`).join('');
      stage.querySelector('button').disabled=!s.next||attempt.phase!=='playing';progress.textContent=`已落 ${s.cuts.length}／7 刀 · ${s.pieces} 件 · 準確 ${s.score}／7${s.cuts.some(c=>!c.accurate)?' · 有刀未對準':''}`;
    }else if(kind==='beat'){
      const paper=s.visible[0],b=stage.querySelector('.checkpoint-paper');b.disabled=!paper||attempt.phase!=='playing';b.dataset.targetId=paper?String(paper.id):'';b.dataset.id=b.dataset.targetId;b.dataset.patron=String(!!paper?.patron);
      b.querySelector('.checkpoint-paper-name').textContent=paper?(paper.patron?'貴人 · 請留手':'小人 · 對拍打'):'等下一張紙';
      b.querySelector('.checkpoint-paper-cue').textContent=paper?(paper.patron?'吉：不可打':Math.abs(s.elapsed-paper.at)<=(attempt.edition>=4?320:180)?'現在打！':'等拍點亮起'):'留意拍點';
      b.classList.toggle('is-on-beat',!!paper&&Math.abs(s.elapsed-paper.at)<=(attempt.edition>=4?320:180));b.querySelector('.checkpoint-paper-eyes').setAttribute('d',paper?.patron?'M67 52Q73 45 79 52M92 52Q99 45 105 52':'M67 49L78 53M93 53L104 49');b.querySelector('.checkpoint-paper-mouth').setAttribute('d',paper?.patron?'M73 67Q85 80 99 67':'M73 73Q85 61 99 73');
      stage.querySelector('.checkpoint-beat-track i').style.left=`${paper?Math.min(100,Math.max(0,(s.elapsed-paper.start)/(paper.end-paper.start)*100)):0}%`;
      stage.querySelector('.checkpoint-beat-counts').innerHTML=s.papers.map(o=>`<i class="${s.hits.includes(o.id)?'is-hit':o.end<=s.elapsed?'is-past':''}">${o.patron?'貴':'小'}</i>`).join('');progress.textContent=`小人 ${s.hits.length}／8 · 誤打貴人 ${s.patronHits}${s.patronHits?' · 今關失敗':''}`;
    }else{
      for(const b of stage.querySelectorAll('[data-target-id]')){const placed=s.placed.includes(Number(b.dataset.targetId));b.disabled=placed||attempt.phase!=='playing';b.classList.toggle('is-placed',placed);if(placed&&!b.querySelector('svg'))b.innerHTML='<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M12 43L8 12M20 43V8M28 43L32 12" stroke="#e5bd76" stroke-width="3"/><path d="M8 12L7 6M20 8V2M32 12L33 6" stroke="#ff9a58" stroke-width="4"/><circle cx="20" cy="3" r="2" fill="#fff2b1"/></svg>';}
      progress.textContent=`已插香 ${s.score}／12 · 每個標記只計一次`;
    }
  }
  function buildStage(){
    const kind=attempt.kind;stageAbort?.abort();stageAbort=new AbortController();stage.replaceChildren();stage.dataset.checkpointKind=kind;stage.setAttribute('aria-label',CHECKPOINT_LABELS[kind]);
    if(kind==='bun'){
      const tower=document.createElement('div');tower.className='checkpoint-tower';tower.setAttribute('aria-hidden','true');
      tower.innerHTML=`<div class="checkpoint-bun-wall">${Array.from({length:54},()=>'<i>平安</i>').join('')}</div><div class="checkpoint-lane-labels"><span>左道</span><span>中道</span><span>右道</span></div><b class="checkpoint-climber"><svg viewBox="0 0 40 56"><path d="M11 26L2 15M29 26L38 15M16 40L10 54M24 40L30 54" fill="none" stroke="#343b36" stroke-width="6" stroke-linecap="round"/><path d="M12 22Q20 17 28 22L29 40H11Z" fill="#bb392b" stroke="#512d26" stroke-width="2"/><circle cx="20" cy="11" r="9" fill="#efbd80" stroke="#512d26" stroke-width="2"/><path d="M11 10Q15-3 28 6" fill="#273d34"/><path d="M16 13H18M23 13H25" stroke="#512d26" stroke-width="2"/></svg></b><i class="checkpoint-obstacle"><svg viewBox="0 0 70 30"><path d="M5 8L64 22M7 22L61 7" stroke="#375b32" stroke-width="8" stroke-linecap="round"/><path d="M20 10L17 20M46 9L49 22" stroke="#b8cb7a" stroke-width="3"/></svg><small>竹枝 ↓</small></i>`;stage.append(tower);
      bindActivation(tower,()=>record('climb'));
      const lanes=document.createElement('div');lanes.className='checkpoint-controls';for(let lane=0;lane<3;lane++)lanes.append(button(['← 左道','中道','右道 →'][lane],'lane',{lane}));stage.append(lanes,button('爬高 ↑（空白鍵）','climb'));
    }else if(kind==='tram'){
      const route=document.createElement('p');route.className='checkpoint-route';route.setAttribute('aria-live','polite');stage.append(route);
      const tracks=document.createElement('div');tracks.className='checkpoint-tracks';tracks.setAttribute('aria-hidden','true');
      tracks.innerHTML='<svg viewBox="0 0 320 150"><rect width="320" height="150" rx="12" fill="#dfd8bd"/><path d="M144 150V88L37 8M176 150V88L283 8M151 150V84L42 2M169 150V84L278 2" fill="none" stroke="#43534c" stroke-width="3"/><path d="M160 84L119 51M160 84L201 51" class="checkpoint-switch-rail" fill="none" stroke="#b73c2c" stroke-width="5"/><g class="checkpoint-tram-car"><path d="M-19-27H19L22 24H-22Z" fill="#397951" stroke="#273c31" stroke-width="2"/><path d="M-18-27H18V-35H-18Z" fill="#e8d9aa" stroke="#273c31" stroke-width="2"/><path d="M-13-20H-3V-6H-13ZM3-20H13V-6H3ZM-13 2H-3V15H-13ZM3 2H13V15H3Z" fill="#e9f0de" stroke="#273c31"/><path d="M-23-1H23" stroke="#eacb78" stroke-width="4"/><circle cx="-13" cy="25" r="4" fill="#24372c"/><circle cx="13" cy="25" r="4" fill="#24372c"/><text x="0" y="-27" text-anchor="middle" font-size="7" fill="#2b3f32">叮叮</text></g><text x="8" y="18" font-size="12" fill="#263e33">西環 ↖</text><text x="248" y="18" font-size="12" fill="#263e33">↗ 筲箕灣</text></svg>';stage.append(tracks);
      const controls=document.createElement('div');controls.className='checkpoint-controls';controls.append(button('← 西環','switch',{lane:0}),button('筲箕灣 →','switch',{lane:1}));stage.append(controls);
    }else if(kind==='fish'){
      const rack=document.createElement('div');rack.className='checkpoint-skewer';rack.setAttribute('aria-hidden','true');stage.append(rack);
      const grid=document.createElement('div');grid.className='checkpoint-fish-grid';for(let slot=0;slot<6;slot++){const b=document.createElement('button');b.type='button';b.dataset.checkpointAction='pick';b.dataset.slot=slot;b.innerHTML=`<kbd>${slot+1}</kbd><span class="checkpoint-ingredient" aria-hidden="true"></span><small></small>`;bindActivation(b,()=>{if(!b.disabled&&b.dataset.id!=='')record('pick',{id:Number(b.dataset.id)});});grid.append(b);}stage.append(grid);
    }else if(WAVE_THREE_PREVIEW.has(kind)){buildWaveThreeStage(stage,attempt,ctx);
    }else if(waveTwoDuration(kind)){buildWaveTwoStage(kind);
    }else{
      const target=checkpointEvaluation(kind,attempt.seed,[],0).targetAngle;
      const point=angle=>[100+76*Math.sin(angle*Math.PI/180),110-76*Math.cos(angle*Math.PI/180)];
      const ed4=attempt.edition>=4,tol=ed4?18:12,a=point(target-tol),b=point(target+tol),ga=point(target-8),gb=point(target+8);
      const ticks=Array.from({length:19},(_,i)=>{const angle=(i*10-90)*Math.PI/180;return `<path d="M${100+69*Math.sin(angle)} ${110-69*Math.cos(angle)}L${100+76*Math.sin(angle)} ${110-76*Math.cos(angle)}" stroke="currentColor" stroke-width="${i%3===0?2:1}"/>`;}).join('');
      stage.innerHTML=`<div class="checkpoint-scale-case"><strong>健康磅重 · 香港製造</strong><svg class="checkpoint-scale" viewBox="0 0 200 130" role="img" aria-label="目標 ${target} 度，容許正負 ${tol} 度"><path d="M24 110 A76 76 0 0 1 176 110" fill="none" stroke="currentColor" stroke-width="3"/><path class="checkpoint-sector" d="M100 110 L${a.join(' ')} A76 76 0 0 1 ${b.join(' ')} Z"/>${ed4?`<path class="checkpoint-sector-gold" d="M100 110 L${ga.join(' ')} A76 76 0 0 1 ${gb.join(' ')} Z"/>`:''}${ticks}<text x="12" y="125">−90°</text><text x="85" y="25">0°</text><text x="157" y="125">90°</text><text x="83" y="91">公斤</text><path class="checkpoint-needle" d="M100 110 V34" transform="rotate(-90 100 110)"/><circle cx="100" cy="110" r="5"/></svg><span class="checkpoint-scale-slot">▰　 投幣後送好運卡　 ▰</span></div>`;
      stage.append(button('停針（空白鍵／Enter）','stop'));
    }
  }
  function draw(){
    if(!attempt||!newGame(attempt.kind))return;
    const s=checkpointEvaluation(attempt.kind,attempt.seed,attempt.events,elapsed(),attempt.edition);attempt.state=s;const ed4=attempt.edition>=4;
    if(attempt.kind==='bun'){
      progress.textContent=`${s.score}／39 分 · 高度 ${s.height}／90${s.locked?(ed4?' · 撞中！停一停':' · 撞中！停手 1 秒'):s.warning?' · 障礙將至，請轉跑道！':''}`;
      stage.querySelector('.checkpoint-climber').style.setProperty('--lane',s.lane);stage.querySelector('.checkpoint-climber').style.setProperty('--height',s.height);
      stage.querySelector('.checkpoint-tower').classList.toggle('is-hit',s.locked);
      stage.querySelector('.checkpoint-bun-wall').style.transform=`translateY(${s.height*.45}px)`;
      const warning=stage.querySelector('.checkpoint-obstacle');warning.hidden=!s.warning;if(s.warning){warning.style.setProperty('--lane',s.warning.lane);warning.style.top=`${18+(1-(s.warning.at-s.elapsed)/(ed4?1200:750))*85}px`;}
      for(const b of stage.querySelectorAll('[data-lane]'))b.setAttribute('aria-pressed',String(Number(b.dataset.lane)===s.lane));
    }else if(attempt.kind==='tram'){
      const text=s.next?`第 ${s.departed+1} 班：${s.next.lane===0?'← 西環':'筲箕灣 →'} · ${Math.ceil((s.next.at-s.elapsed)/1000)} 秒後出發`:'三班車已出發';
      const route=stage.querySelector('.checkpoint-route');if(route.textContent!==text)route.textContent=text;
      const last=s.departures.filter(d=>d.at<=s.elapsed).at(-1),departing=last&&s.elapsed-last.at<550;
      const fraction=departing?(s.elapsed-last.at)/550:Math.min(1,(s.elapsed-(last?.at??0))/2450);
      const departedLane=last?attempt.events.filter(e=>e.t<last.at).at(-1)?.lane??0:s.lane;
      const x=departing?160+(departedLane===0?-105:105)*fraction:160,y=departing?84-60*fraction:142-58*fraction;
      stage.querySelector('.checkpoint-tram-car').setAttribute('transform',`translate(${x} ${y}) scale(.7)`);
      stage.querySelector('.checkpoint-switch-rail').setAttribute('d',s.lane===0?'M160 84L119 51':'M160 84L201 51');
      for(const b of stage.querySelectorAll('[data-lane]'))b.setAttribute('aria-pressed',String(Number(b.dataset.lane)===s.lane));progress.textContent=`已出發 ${s.departed}／3 · 正確 ${s.score}／3`;
    }else if(attempt.kind==='fish'){
      const rack=stage.querySelector('.checkpoint-skewer');if(rack.dataset.score!==String(s.score)){rack.dataset.score=s.score;rack.innerHTML=Array.from({length:Math.min(6,s.score)},()=>'<i></i>').join('');}
      for(const b of stage.querySelectorAll('[data-slot]')){
        const item=s.visible.find(f=>f.slot===Number(b.dataset.slot)),id=item?String(item.id):'';
        b.disabled=!item||s.locked;b.setAttribute('aria-label',`${Number(b.dataset.slot)+1} 號格：${item?(item.hazard?(item.id%2?'八角，避開':'辣椒，避開'):'魚蛋，按此夾起'):'等魚蛋浮起'}`);
        if(b.dataset.id!==id){
          b.dataset.id=id;b.querySelector('small').textContent=item?(item.hazard?(item.id%2?'八角 ✕':'辣椒 ✕'):'魚蛋'):'等浮起';
          b.querySelector('.checkpoint-ingredient').innerHTML=!item?'':item.hazard?(item.id%2?'<svg viewBox="0 0 60 60"><path d="M30 5L35 21L49 11L42 27L58 31L42 36L48 52L33 42L27 58L23 41L7 49L17 34L2 28L20 24L13 8L27 19Z" fill="#70402a" stroke="#472c21" stroke-width="2"/><circle cx="30" cy="30" r="7" fill="#b78b55"/></svg>':'<svg viewBox="0 0 60 60"><path d="M39 16Q55 40 10 52Q30 34 27 18Z" fill="#b73b27" stroke="#713321" stroke-width="2"/><path d="M28 19Q37 7 46 8L40 21" fill="#4c7736"/><path d="M35 24Q38 32 25 42" fill="none" stroke="#ed8a50" stroke-width="3"/></svg>'):'<svg viewBox="0 0 60 60"><circle cx="30" cy="32" r="23" fill="#f7d17e" stroke="#ad6f25" stroke-width="2"/><ellipse cx="23" cy="23" rx="9" ry="6" fill="#fff0b4"/><path d="M16 42Q30 51 45 37" fill="none" stroke="#d29740" stroke-width="3"/></svg>';
        }
        b.dataset.hazard=String(!!item?.hazard);
      }
      progress.textContent=`魚蛋 ${s.score}${ed4?' 粒（8 粒過關，10 粒解鎖卡）':'／12'}${s.locked?(ed4?' · 夾中香料，停一停':' · 夾中香料，停手 1 秒'):''}`;
    }else if(WAVE_THREE_PREVIEW.has(attempt.kind)){progress.textContent=drawWaveThree(stage,s,attempt,ctx);if(attempt.phase==='playing'&&s.done)void finish();
    }else if(waveTwoDuration(attempt.kind)){drawWaveTwo(s);
    }else{stage.querySelector('.checkpoint-needle').setAttribute('transform',`rotate(${s.angle} 100 110)`);progress.textContent=`目標 ${s.targetAngle}° ±${ed4?'18°（金心 ±8°）':'12°'} · 指針 ${Math.round(s.angle)}°`;}
  }
  function animate(now){frame=0;if(attempt?.phase!=='playing'||!newGame(attempt.kind))return;if(now-lastDraw>=50){lastDraw=now;tick();}if(attempt?.phase==='playing')frame=requestAnimationFrame(animate);}
  function begin(){
    const a=attempt;a.phase='playing';start.hidden=skip.hidden=true;play.hidden=false;result.hidden=true;
    const lemon=a.kind==='lemon';tea.hidden=meter.hidden=!lemon;$('bonus-street').hidden=a.kind!=='street';stage.hidden=!newGame(a.kind);
    if(lemon){lemonAnimation.reset();updateLemon();}else if(a.kind==='street')renderCards();else{buildStage();draw();frame=requestAnimationFrame(animate);}
    tick();if(a.phase==='playing')(newGame(a.kind)?stage:lemon?tea:cards.firstElementChild).focus();
    setTimeout(()=>{if(attempt===a)tick();},Math.max(0,duration()-elapsed())+1);
  }
  function summary(a,score){
    if(a.edition>=4)return editionFourSummary(a.kind,score);
    if(a.kind==='lemon'){const seconds=lemonExtraMs(score,a.lemonVersion)/1000;return `篤咗 ${score} 下。${seconds?`獎勵 +${seconds} 秒。`:'今關未達標。'}`;}
    if(a.kind==='street')return score===STREET_WIN?'4 張真貨全部揀啱。獎勵一次「刪一個錯項」。':'今關未揀齊 4 張真貨。';
    const target={tram:3,fish:12,scale:1,dimsum:6,chop:7,beat:8,dragon:12}[a.kind],cash=a.kind==='bun'?score*200:(a.kind==='dimsum'?score>=target:score===target)?8000:0;
    if(waveTwoDuration(a.kind))return ({dimsum:`疊穩 ${score} 層（目標 6 層）。`,chop:`準確 ${score}／7 刀。`,beat:`拍點命中 ${score}／8 張小人紙。`,dragon:`完成 ${score}／12 個插香位置。`}[a.kind])+` 本關現金 $${cash.toLocaleString('en-US')}。`;
    return (a.kind==='bun'?`得 ${score}／39 分。`:a.kind==='tram'?`正確 ${score}／3 班。`:a.kind==='fish'?`夾中 ${score}／12 粒。`:score?'停針命中目標。':'停針未命中目標。')+` 本關現金 $${cash.toLocaleString('en-US')}。`;
  }
  async function finish(){
    const a=attempt;if(a?.phase!=='playing')return;a.phase='result';a.restoredBefore=getRun()?.checkpointRestoredLife;cancelAnimationFrame(frame);lemonAnimation.stop();
    const v4=a.edition>=4,mask=a.kind==='street'?[...a.selected].reduce((m,i)=>m|(1<<i),0):0;
    const score=newGame(a.kind)?checkpointEvaluation(a.kind,a.seed,a.events,elapsed(),a.edition).score:a.kind==='lemon'?a.taps:v4?(mask===STREET_WIN?(elapsed()<=6500?2:1):0):mask;
    const message=summary(a,score);play.hidden=true;result.textContent=message+' 正在同步獎勵，尚未入賬。';result.hidden=false;result.focus();announce(result.textContent);save();
    const next=await perform({type:'bonus-finish',kind:a.kind,score,...(v4?{edition:a.edition}:{}),...(newGame(a.kind)?{events:a.events.map(e=>({...e}))}:{})});
    if(attempt!==a)return;
    const confirmed=sameQuestion(a,next)&&next[scoreKey(a.kind,a.edition)]===score;
    a.confirmed=confirmed;result.textContent=message+(confirmed?' 已核對及記錄。':' 等待同步；獎勵尚未確認，請使用主畫面的重新連接核對。');
    if(confirmed&&!v4&&a.kind==='bun'&&score>=27)result.textContent+=' 已解鎖「長洲平安包」頭像框。';
    if(confirmed&&!v4&&a.kind==='fish'&&score===12)result.textContent+=' 緊接下一題自動加 8 秒。';
    if(confirmed&&!v4&&['tram','scale','beat'].includes(a.kind)&&score==={tram:3,scale:1,beat:8}[a.kind])result.textContent+=next.checkpointRestoredLife&&!a.restoredBefore?` 已補回「${{halfFor:'50:50',phoneFor:'打畀地膽',audienceFor:'問下觀眾'}[next.checkpointRestoredLife]}」。`:' 沒有可補回的錦囊；本局最多補回一次。';
    if(confirmed&&!v4&&a.kind==='dimsum'&&score>=6)result.textContent+=next.bonusRemoveFor!=null?' 本局共用的「刪一個錯項」已使用，不另增次數。':' 已獲「刪一個錯項」資格，與本局其他錯項獎勵共用一次。';
    if(confirmed&&!v4&&a.kind==='chop'&&score===7)result.textContent+=' 緊接兩題每題答對另得 $4,000；每題獎勵待答案核對後入賬。';
    if(confirmed&&!v4&&a.kind==='dragon'&&score===12)result.textContent+=' 已記錄永久「香港非物質文化遺產・大坑舞火龍」收藏卡；重複成功不重複發卡。';
    if(confirmed&&v4&&score>=(RESTORE_AT[a.kind]??Infinity))result.textContent+=next.checkpointRestoredLife&&!a.restoredBefore?` 已補回「${LIFE_NAMES[next.checkpointRestoredLife]}」。`:' 沒有可補回的錦囊；本局最多補回一次。';
    if(confirmed&&(v4?a.kind==='scale'&&score>=1:a.kind==='scale'&&score===1)){const card=document.createElement('span');card.className='checkpoint-luck-card';card.textContent='港式好運卡 · 今日順風順水';result.append(card);}
    announce(result.textContent);skip.hidden=false;skip.disabled=false;skip.textContent=confirmed?'完成，返回答題':'關閉，稍後核對';skip.classList.toggle('is-done',!!confirmed);
    if(confirmed)try{localStorage.removeItem(receiptKey(a));}catch{}
  }
  function tick(){
    if(!attempt||!isOpen())return;
    if(!sameQuestion(attempt,getRun())){closeScreen();return;}
    if(attempt.phase==='result'&&!attempt.confirmed&&getRun()?.[scoreKey(attempt.kind,attempt.edition)]!=null){result.textContent=summary(attempt,getRun()[scoreKey(attempt.kind,attempt.edition)])+' 已核對及記錄。';attempt.confirmed=true;skip.hidden=false;skip.disabled=false;skip.textContent='完成，返回答題';skip.classList.add('is-done');}
    if(attempt.phase==='playing'){$('bonus-clock').textContent=String(Math.max(0,Math.ceil((duration()-elapsed())/1000)));draw();if(elapsed()>=duration())void finish();}
  }
  $('bonus-open').onclick=showIntro;
  skip.onclick=()=>{const intro=attempt?.phase==='intro';closeScreen();if(intro)void advance();};
  async function beginTimed(a,next){
    a.phase='calibrating';start.disabled=skip.disabled=true;
    try{const serverAt=await syncClock(next.day);if(attempt!==a||!isOpen())return;a.now=createCheckpointClock(serverAt);a.startedAt=next[`${a.kind}StartedAt`];if(a.kind==='lemon'){a.lemonVersion=next.lemonTargetVersion??1;a.lemonRules=LEMON_RULES[a.lemonVersion];}load();save();begin();}
    catch{if(attempt!==a)return;a.phase='clock-error';play.hidden=true;result.hidden=false;result.textContent='暫時未能核對計時，請重新連接後再試。';start.hidden=false;start.disabled=false;start.textContent='重新核對時間';skip.hidden=false;skip.disabled=false;skip.textContent='關閉，稍後再試';}
  }
  start.onclick=async()=>{const a=attempt;if(a?.phase==='clock-error'){void beginTimed(a,getRun());return;}if(a?.phase!=='intro')return;start.disabled=skip.disabled=true;a.phase='starting';try{const serverAt=await syncClock(a.day);if(attempt!==a||!isOpen())return;if((newGame(a.kind)||a.edition>=4)&&serverAt+duration()>(a.day+1)*86400000-28800000){a.phase='intro';start.hidden=true;skip.disabled=false;result.hidden=false;result.textContent='今日剩餘時間不足以完成此關，請跳過並繼續結算。';return;}}catch{if(attempt!==a)return;a.phase='intro';start.disabled=skip.disabled=false;result.hidden=false;result.textContent='暫時未能核對計時，請連線後再試。';return;}const next=await perform({type:'bonus-start',kind:a.kind});if(attempt!==a||!isOpen())return;if(!sameQuestion(a,next)||next[`${a.kind}StartedAt`]==null){closeScreen();return;}void beginTimed(a,next);};
  tea.onclick=()=>{if(!inTime())return;const t=elapsed();if(attempt.edition>=4&&attempt.lastTapAt!=null&&t-attempt.lastTapAt<110)return;attempt.lastTapAt=t;if(attempt.taps<attempt.lemonRules.top){attempt.taps++;updateLemon();save();if(attempt.edition>=4)splash(attempt.taps);}lemonAnimation.tap(attempt.taps);};
  function splash(taps){const r=attempt.lemonRules,text=taps===r.top?'爆汁！':taps===r.target?'爽！':taps%6===0?'+'+taps:'';if(!text)return;const n=document.createElement('span');n.className='lemon-splash';n.textContent=text;n.setAttribute('aria-hidden','true');play.append(n);setTimeout(()=>n.remove(),700);}
  tea.onkeydown=e=>{if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();};
  submit.onclick=()=>{if(inTime()&&attempt.selected.size===4)void finish();};
  stage.addEventListener('keydown',event=>{
    if(!inTime())return;const kind=attempt.kind,key=event.key;if(event.target.matches('input'))return;if(event.repeat){if([' ','Enter','ArrowLeft','ArrowRight'].includes(key))event.preventDefault();return;}
    if(kind==='bun'&&[' ','ArrowLeft','ArrowRight'].includes(key)){event.preventDefault();if(key===' ')record('climb');else record('lane',{lane:Math.max(0,Math.min(2,attempt.state.lane+(key==='ArrowLeft'?-1:1)))});}
    else if(kind==='tram'&&[' ','ArrowLeft','ArrowRight'].includes(key)){event.preventDefault();record('switch',{lane:key===' '?1-attempt.state.lane:key==='ArrowLeft'?0:1});}
    else if(kind==='fish'&&/^[1-6]$/.test(key)){event.preventDefault();stage.querySelector(`[data-slot="${Number(key)-1}"]`).click();}
    else if(kind==='dimsum'&&['ArrowLeft','ArrowRight'].includes(key)){event.preventDefault();record('tray',{x:Math.max(0,Math.min(100,attempt.state.tray+(key==='ArrowLeft'?-5:5)))});}
    else if(kind==='chop'&&[' ','Enter'].includes(key)){event.preventDefault();record('cut');}
    else if(kind==='beat'&&[' ','Enter'].includes(key)){event.preventDefault();const paper=attempt.state.visible[0];if(paper)record('paper',{id:paper.id});}
    else if(kind==='dragon'&&key===' '){event.preventDefault();const target=attempt.state.targets.find(o=>!attempt.state.placed.includes(o.id));if(target)record('incense',{id:target.id});}
    else if(kind==='scale'&&[' ','Enter'].includes(key)){event.preventDefault();record('stop');}
  });
  let swipe=null;stage.addEventListener('pointerdown',e=>{suppressSwipeClick=null;if(attempt?.kind==='bun'){swipe={x:e.clientX,y:e.clientY,pointerId:e.pointerId};}});stage.addEventListener('pointerup',e=>{if(!swipe||attempt?.kind!=='bun')return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){record('lane',{lane:Math.max(0,Math.min(2,attempt.state.lane+(dx<0?-1:1)))});suppressSwipeClick=e.pointerId;e.preventDefault();}});stage.addEventListener('pointercancel',()=>{swipe=null;suppressSwipeClick=null;});stage.addEventListener('click',e=>{if(suppressSwipeClick!==null&&e.detail>0&&(e.pointerId===undefined||e.pointerId===suppressSwipeClick)){suppressSwipeClick=null;e.preventDefault();e.stopImmediatePropagation();}},true);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&isOpen()){if(attempt?.phase==='intro'||attempt?.phase==='result')closeScreen();else event.preventDefault();}});
  return {tick,close:closeScreen};
}
