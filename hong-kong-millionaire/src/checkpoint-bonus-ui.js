import {offerBonus, lemonExtraMs, LEMON_MS, LEMON_TARGET, LEMON_TOP_TARGET, LEMON_TARGET_VERSION, STREET_MS, STREET_WIN} from './checkpoint-bonus.js';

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
  {prompt:'揀出 4 個香港現有的港鐵站名。', cards:['坑口','寶琳','康城','調景嶺','康城北','寶景嶺']}
];

const games = {
  lemon: {
    title:'極速篤檸檬', duration:LEMON_MS,
    intro:`${LEMON_MS / 1000} 秒內篤 ${LEMON_TARGET} 下贏 +5 秒，篤 ${LEMON_TOP_TARGET} 下贏 +10 秒。可在第 6 至 15 題選一題使用。`
  },
  street: {
    title:'真假街牌大搜查', duration:STREET_MS,
    intro:`${STREET_MS / 1000} 秒內揀齊 4 張真貨，贏取一次「刪一個錯項」。第 11 至 15 題可用，與 50:50 每題只可二揀一。`
  }
};

export function installCheckpointBonus({getRun, perform, announce}) {
  const $ = id => document.getElementById(id);
  const dialog = $('bonus-dialog');
  const start = $('bonus-start');
  const skip = $('bonus-skip');
  const play = $('bonus-play');
  const cards = $('bonus-cards');
  const tea = $('bonus-tea');
  const glass = tea.querySelector('.bonus-glass');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const submit = $('bonus-submit');
  const progress = $('bonus-progress');
  const meter = $('bonus-meter');
  const result = $('bonus-result');
  meter.max = LEMON_TOP_TARGET;
  let attempt = null;
  let tapAnimation;

  const sameQuestion = (a, run) => run?.phase === 'reveal' && run.day === a.day && run.uid === a.uid && run.index === a.index;
  const inTime = () => attempt?.phase === 'playing' && performance.now() < attempt.deadline;

  function showIntro() {
    const run = getRun();
    const kind = offerBonus(run);
    if (!kind) return;
    attempt = {kind, day:run.day, uid:run.uid, index:run.index, phase:'intro', taps:0, selected:new Set()};
    $('bonus-title').textContent = games[kind].title;
    $('bonus-intro').textContent = games[kind].intro;
    play.hidden = result.hidden = true;
    start.hidden = skip.hidden = false;
    start.disabled = skip.disabled = false;
    dialog.showModal();
  }

  function updateLemon() {
    const {taps} = attempt;
    progress.textContent = `${taps} 下 · 目標 ${LEMON_TARGET} ／ ${LEMON_TOP_TARGET}`;
    meter.value = taps;
    tea.dataset.reward = String(lemonExtraMs(taps, LEMON_TARGET_VERSION));
  }

  function renderCards() {
    const set = cardSets[attempt.day % cardSets.length];
    $('bonus-card-prompt').textContent = set.prompt;
    const order = set.cards.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i],order[j]] = [order[j],order[i]];
    }
    cards.replaceChildren(...order.map(i => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = set.cards[i];
      button.setAttribute('aria-pressed','false');
      button.onclick = () => {
        if (!inTime()) return;
        const {selected} = attempt;
        if (selected.has(i)) selected.delete(i);
        else if (selected.size < 4) selected.add(i);
        button.setAttribute('aria-pressed',String(selected.has(i)));
        progress.textContent = `已揀 ${selected.size} ／ 4`;
        submit.disabled = selected.size !== 4;
      };
      return button;
    }));
    progress.textContent = '已揀 0 ／ 4';
    submit.disabled = true;
  }

  function finish() {
    const a = attempt;
    if (a?.phase !== 'playing') return;
    a.phase = 'result';
    const lemon = a.kind === 'lemon';
    const score = lemon ? a.taps : [...a.selected].reduce((mask, i) => mask | (1 << i), 0);
    const seconds = lemonExtraMs(a.taps, LEMON_TARGET_VERSION) / 1000;
    const message = lemon
      ? `篤咗 ${score} 下。${seconds ? `贏到 +${seconds} 秒！` : '今關未達標。'}`
      : score === STREET_WIN ? '4 張真貨全部揀啱！贏到一次「刪一個錯項」。' : '今關未揀齊 4 張真貨。';
    play.hidden = true;
    result.textContent = message;
    result.hidden = false;
    result.focus();
    announce(message);
    void perform({type:'bonus-finish',kind:a.kind,score});
    setTimeout(() => { if (attempt === a) dialog.close(); },2000);
  }

  function tick() {
    if (!attempt || !dialog.open) return;
    if (!sameQuestion(attempt,getRun())) { dialog.close(); return; }
    const now = performance.now();
    if (attempt.phase === 'playing') {
      const seconds = Math.max(0,Math.ceil((attempt.deadline - now) / 1000));
      if ($('bonus-clock').textContent !== String(seconds)) $('bonus-clock').textContent = seconds;
      if (!seconds) finish();
    }
  }

  $('bonus-open').onclick = showIntro;
  skip.onclick = () => { dialog.close(); void perform({type:'next'}); };
  start.onclick = async () => {
    const a = attempt;
    start.disabled = skip.disabled = true;
    a.phase = 'starting';
    const next = await perform({type:'bonus-start',kind:a.kind});
    if (attempt !== a || !dialog.open) return;
    if (!sameQuestion(a,next) || next[`${a.kind}StartedAt`] == null) { dialog.close(); return; }
    const lemon = a.kind === 'lemon';
    start.hidden = skip.hidden = true;
    play.hidden = false;
    tea.hidden = meter.hidden = !lemon;
    $('bonus-street').hidden = lemon;
    if (lemon) updateLemon();
    else renderCards();
    a.phase = 'playing';
    a.deadline = performance.now() + games[a.kind].duration;
    setTimeout(() => { if (attempt === a) tick(); },games[a.kind].duration);
    tick();
    (lemon ? tea : cards.firstElementChild).focus();
  };
  tea.onclick = () => {
    if (!inTime() || attempt.taps >= LEMON_TOP_TARGET) return;
    attempt.taps++;
    updateLemon();
    if (!reducedMotion.matches) {
      tapAnimation?.cancel();
      const tilt = attempt.taps % 2 ? -14 : 14;
      tapAnimation = glass.animate([
        {transform:`translateY(12px) rotate(${tilt}deg) scale(.86)`},
        {transform:`translateY(-10px) rotate(${-tilt / 2}deg) scale(1.08)`},
        {transform:'none'}
      ],{duration:240,easing:'cubic-bezier(.18,.8,.25,1)'});
    }
  };
  tea.onkeydown = event => { if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault(); };
  submit.onclick = () => { if (inTime() && attempt.selected.size === 4) finish(); };
  dialog.oncancel = event => { if (attempt?.phase !== 'intro') event.preventDefault(); };
  dialog.onclose = () => {
    attempt = null;
    if ($('bonus-open').hidden && !$('next-question').hidden && !$('next-question').disabled) $('next-question').focus();
  };
  return {tick, close:() => { if (dialog.open) dialog.close(); }};
}
