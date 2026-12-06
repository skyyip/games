// Pure logic & authored data for:
// 1. Three-Act Shuraba pacing + Q12 Boss round
// 2. Live faction countdown nag bubbles
// 3. Optional pre-run challenge modifiers
// 4. 5-second Reflex Ambushes (Act 1->2 & Act 2->3 intermissions)
// 5. 15 collectible Survival Badges & 16 Relationship Endings

export const MODIFIERS = Object.freeze({
  none: Object.freeze({
    id: 'none',
    icon: '🎯',
    label: '標準求生',
    shortLabel: '標準',
    desc: '每題 35 秒 · 100 HP · 2 次提示',
    timeLimit: null,
    maxHp: 100,
    disableHints: false
  }),
  speed: Object.freeze({
    id: 'speed',
    icon: '⚡',
    label: '手速求生',
    shortLabel: '手速 22s',
    desc: '每題限時縮短為 22 秒',
    timeLimit: 22,
    maxHp: 100,
    disableHints: false
  }),
  'no-hint': Object.freeze({
    id: 'no-hint',
    icon: '🚫',
    label: '孤立無援',
    shortLabel: '無提示',
    desc: '本局禁用豬隊友提示',
    timeLimit: null,
    maxHp: 100,
    disableHints: true
  }),
  fragile: Object.freeze({
    id: 'fragile',
    icon: '💔',
    label: '玻璃心模式',
    shortLabel: '開局 60 HP',
    desc: '開局血量上限只有 60 HP',
    timeLimit: null,
    maxHp: 60,
    disableHints: false
  })
});

export function getModifier(id) {
  return MODIFIERS[id] || MODIFIERS.none;
}

export function getActInfo(index, questionCount = 12, modifierId = 'none') {
  const mod = getModifier(modifierId);
  const isBoss = index === questionCount - 1;
  const baseLimit = isBoss ? 25 : 35;
  const timeLimit = mod.timeLimit ?? baseLimit;

  if (index < 4) {
    return {
      id: 'act-1',
      number: 1,
      label: '第一幕 · 日常試探',
      shortLabel: '日常試探',
      isBoss: false,
      timeLimit,
      transitionTitle: '',
      transitionSub: ''
    };
  }
  if (index < 8) {
    return {
      id: 'act-2',
      number: 2,
      label: '第二幕 · 氣壓升溫',
      shortLabel: '氣壓升溫',
      isBoss: false,
      timeLimit,
      transitionTitle: index === 4 ? '第二幕 · 氣壓升溫' : '',
      transitionSub: index === 4 ? '氣氛開始不對勁，連擊 3 題可觸發手感發燙！' : ''
    };
  }
  return {
    id: 'act-3',
    number: 3,
    label: isBoss ? '終局 BOSS 題' : '第三幕 · 終局修羅場',
    shortLabel: isBoss ? '終局 BOSS' : '終局修羅場',
    isBoss,
    timeLimit,
    transitionTitle: isBoss
      ? `🔥 終局 BOSS 題 · 限時 ${timeLimit} 秒`
      : index === 8
        ? '第三幕 · 終局修羅場'
        : '',
    transitionSub: isBoss
      ? '最後一題，撐過去就能活著走出修羅場！'
      : index === 8
        ? '進入高壓後半場，答錯會加重扣血！'
        : ''
  };
}

export function getNagThresholds(timeLimit = 35) {
  if (timeLimit <= 25) {
    return [
      { tier: 'tense', at: 14.05, durationMs: 2400 },
      { tier: 'panic', at: 5.05, durationMs: 0 }
    ];
  }
  return [
    { tier: 'mild', at: 22.05, durationMs: 2600 },
    { tier: 'tense', at: 13.05, durationMs: 2400 },
    { tier: 'panic', at: 5.05, durationMs: 0 }
  ];
}

const NAG_LINES = Object.freeze({
  women: Object.freeze({
    mild: [
      '你該不會還在想怎麼敷衍我吧？',
      '已讀不回是打算裝忙嗎？',
      '想這麼久，是不是心虛了？',
      '我都在等你的答案喔。'
    ],
    tense: [
      '表情越來越不對勁囉……',
      '你再不回，我就要自己腦補了。',
      '空氣正在急速降溫。',
      '這個沉默已經很危險了。'
    ],
    panic: [
      '五秒內給我想好！',
      '再不按我就要直接生氣了！',
      '倒數最後幾秒，求生欲呢？',
      '你的沉默已經被截圖存證！'
    ]
  }),
  men: Object.freeze({
    mild: [
      '這題有這麼難選嗎？',
      '你思考的樣子讓我有點緊張。',
      '嗯……你慢慢想，我先滑個手機。',
      '直覺選就好了吧？'
    ],
    tense: [
      '再猶豫下去氣氛就要冷掉了。',
      '你越想越複雜了吧？',
      '別想太多，再不按要超時了。',
      '冷汗已經流下來了喔。'
    ],
    panic: [
      '快按啊！時間快歸零了！',
      '再不選就等著扣 40 HP！',
      '最後五秒，相信直覺！',
      '要超時了兄弟，快出手！'
    ]
  }),
  dog: Object.freeze({
    mild: [
      '（歪頭盯著你，尾巴慢了半拍）',
      '（耳朵豎起來等你反應）',
      '（輕輕嗚了一聲提醒你）',
      '（眼神鎖定你的手，等待下一步）'
    ],
    tense: [
      '（尾巴完全停住，緊盯著你）',
      '（往後退了半步，氣氛變僵）',
      '（發出低沉的一聲提醒）',
      '（已經開始懷疑你懂不懂牠）'
    ],
    panic: [
      '（再不決定牠就要跑走了！）',
      '（倒數最後幾秒，本汪沒耐心了！）',
      '（快出手！牠快失去信任了！）',
      '（尾巴垂下警告，快作答！）'
    ]
  }),
  cat: Object.freeze({
    mild: [
      '（瞇起眼睛，尾巴尖輕輕一甩）',
      '（把頭轉開，假裝不在意你）',
      '（盯著你看了三秒，面無表情）',
      '（耳朵微微往後折了一下）'
    ],
    tense: [
      '（爪子已經慢慢伸向桌上的杯子）',
      '（尾巴拍打地板的節奏加快了）',
      '（主子正在評估要不要賞你一掌）',
      '（空氣中瀰漫著貓主子的不耐煩）'
    ],
    panic: [
      '（杯子已經被推到桌緣了！快按！）',
      '（最後五秒，主子準備原地翻臉！）',
      '（再猶豫牠就要跳走不理你了！）',
      '（瞳孔放大警告！立刻作答！）'
    ]
  })
});

export function getNagLine(faction, tier, questionIndex = 0) {
  const bank = NAG_LINES[faction] || NAG_LINES.women;
  const pool = bank[tier] || bank.mild;
  const offset = tier === 'mild' ? 0 : tier === 'tense' ? 1 : 2;
  return pool[(Math.abs(questionIndex) + offset) % pool.length];
}

export const REFLEX_AMBUSHES = Object.freeze({
  women: Object.freeze([
    {
      id: 'rfx-w-1',
      prompt: '她突然回頭問：「我剛剪的瀏海有差嗎？」',
      opts: ['立刻誇：「超顯臉小，很好看！」', '盯三秒問：「咦，妳剛剛有剪嗎？」'],
      correct: 0,
      goodLine: '反射神經滿分！嘴甜就是最強防彈衣。',
      badLine: '空氣瞬間結冰，你剛剛親手點燃了導火線。'
    },
    {
      id: 'rfx-w-2',
      prompt: '她拿兩件幾乎一樣的衣服問：「哪件比較顯瘦？」',
      opts: ['立刻指一件誇版型超適合她', '誠實說：「兩件看起來一模一樣啊」'],
      correct: 0,
      goodLine: '乾脆給答案還附理由，求生本能點滿！',
      badLine: '「一模一樣」四個字直接讓血壓飆破屋頂。'
    },
    {
      id: 'rfx-w-3',
      prompt: '拍照剛按完快門，她伸手說：「給我看看！」',
      opts: ['馬上說：「這張角度超美，但我們再多拍兩張！」', '回：「隨便啦反正長得都差不多」'],
      correct: 0,
      goodLine: '先誇再主動補拍，攝影師執照保住了！',
      badLine: '你的手機差點當場被沒收。'
    },
    {
      id: 'rfx-w-4',
      prompt: '她突然小聲說：「我覺得我最近好像變胖了……」',
      opts: ['立刻反駁：「哪有！妳現在剛剛好超好看」', '點頭回：「好像有一點，一起減肥吧」'],
      correct: 0,
      goodLine: '0.5 秒無條件站隊，完美閃過地雷！',
      badLine: '你點頭的那一瞬間，沙發已經替你鋪好棉被。'
    },
    {
      id: 'rfx-w-5',
      prompt: '她滑手機突然笑著問：「你覺得這個女明星漂亮嗎？」',
      opts: ['秒回：「不錯啦，但還是妳比較耐看」', '認真分析：「超正，根本我的理想型」'],
      correct: 0,
      goodLine: '這記順水推舟漂亮得分，安全過關！',
      badLine: '恭喜獲得今晚免費獨享冷空氣大餐。'
    },
    {
      id: 'rfx-w-6',
      prompt: '她把冷冰冰的手突然塞進你的外套口袋！',
      opts: ['立刻握緊說：「怎麼這麼冰，幫妳暖一下」', '嚇到抽開喊：「好冰！不要碰我！」'],
      correct: 0,
      goodLine: '暖男反射成功發動，氣氛瞬間回溫！',
      badLine: '你抽手的速度比她翻臉的速度慢了半秒。'
    }
  ]),
  men: Object.freeze([
    {
      id: 'rfx-m-1',
      prompt: '他打排位剩最後一滴血，突然喊：「別動！」',
      opts: ['瞬間定格當雕像，等這波打完', '湊過去問：「欸我們明天晚餐吃什麼？」'],
      correct: 0,
      goodLine: '戰場默契滿分！等他收頭你就是頭號功臣。',
      badLine: '他畫面變灰的那一刻，整個客廳都安靜了。'
    },
    {
      id: 'rfx-m-2',
      prompt: '他剛組完三小時的模型，一臉期待舉起來給你看！',
      opts: ['立刻驚呼：「細節超帥！你手也太巧了吧！」', '隨口回：「喔，看起來跟昨天那個差不多」'],
      correct: 0,
      goodLine: '他嘴角直接壓不住，情緒價值拉滿！',
      badLine: '三小時的熱情在三秒內直接蒸發。'
    },
    {
      id: 'rfx-m-3',
      prompt: '他開車剛完美倒車入庫，轉頭偷瞄你一眼！',
      opts: ['順手誇一句：「這把停超準，一次到位！」', '補刀說：「右邊好像歪了一點點喔」'],
      correct: 0,
      goodLine: '精準接住他的隱藏成就，心情瞬間飛上天！',
      badLine: '方向盤差點被他握出掌印。'
    },
    {
      id: 'rfx-m-4',
      prompt: '他突然一臉嚴肅問：「這件新買的外套會不會太浮誇？」',
      opts: ['肯定回：「不會！你穿這件超有精神」', '笑著回：「有一點像路邊推銷員哈哈」'],
      correct: 0,
      goodLine: '瞬間給足自信，他明天立刻穿出門！',
      badLine: '這件外套大概會被永久封印在衣櫃最深處。'
    },
    {
      id: 'rfx-m-5',
      prompt: '他下廚端出賣相普通但很用心的一盤炒飯！',
      opts: ['馬上扒一大口誇：「香氣很夠，超下飯！」', '先拍照問：「這確定有熟嗎？」'],
      correct: 0,
      goodLine: '廚師之魂被點燃，下次還會主動幫你煮！',
      badLine: '他默默脫下圍裙，決定明天改叫外送。'
    },
    {
      id: 'rfx-m-6',
      prompt: '他剛下班癱在沙發上放空，眼神完全沒對焦！',
      opts: ['遞杯水讓他安靜放空十分鐘', '立刻連環追問今天所有行程細節'],
      correct: 0,
      goodLine: '懂他的充電節奏，滿血復活指日可待！',
      badLine: '大腦當機警報響起，系統拒絕回應。'
    }
  ]),
  dog: Object.freeze([
    {
      id: 'rfx-d-1',
      prompt: '你剛撕開零食袋，牠 0.5 秒衝到腳邊坐超直！',
      opts: ['先誇牠乖，再給一顆狗狗專屬小零食', '說「這是我的」轉身直接吃掉'],
      correct: 0,
      goodLine: '牠尾巴搖成電風扇，對你的信任度直線上升！',
      badLine: '牠用最委屈的眼神盯了你整整十分鐘。'
    },
    {
      id: 'rfx-d-2',
      prompt: '散步時牠突然停住、耳朵往後貼、盯著前方大狗！',
      opts: ['立刻輕拉牽繩繞開，拉出安全距離', '硬把牠往前推說：「去交個朋友嘛」'],
      correct: 0,
      goodLine: '秒懂警戒訊號，你是最靠得住的領航員！',
      badLine: '差點爆發街頭汪汪大戰，本汪嚇出一身毛。'
    },
    {
      id: 'rfx-d-3',
      prompt: '你剛回到家開門，牠叼著最愛的破娃娃衝來迎接！',
      opts: ['蹲下來開心打招呼並誇牠的寶貝娃娃', '直接無視牠先去滑手機'],
      correct: 0,
      goodLine: '這才是回家該有的儀式感，尾巴快起飛了！',
      badLine: '牠默默把娃娃放回地板，氣氛瞬間變冷。'
    },
    {
      id: 'rfx-d-4',
      prompt: '下雨天剛散步回來，牠在客廳地毯前開始瘋狂甩頭！',
      opts: ['瞬間拿大毛巾先幫牠擦乾身體', '站著愣住看牠原地變身灑水機'],
      correct: 0,
      goodLine: '神速攔截成功！客廳與毛孩雙雙獲救。',
      badLine: '恭喜獲得室內免費人工降雨體驗。'
    },
    {
      id: 'rfx-d-5',
      prompt: '牠在草地聞味道正專心，突然有一塊不明骨頭出現在前方！',
      opts: ['立刻喊「交換」用零食把牠注意力拉走', '伸手直接硬掰牠的嘴巴'],
      correct: 0,
      goodLine: '優雅化解護食與誤食風險，滿分飼主！',
      badLine: '硬搶只會讓牠吞更快或更緊張喔。'
    },
    {
      id: 'rfx-d-6',
      prompt: '你拿起牽繩不小心發出清脆的金屬扣環聲！',
      opts: ['既然響了就真的帶牠下樓走一圈', '假裝沒事把牽繩默默塞回抽屜'],
      correct: 0,
      goodLine: '說到做到！牠覺得你是全世界最守信的人類。',
      badLine: '你剛剛對一顆純真的心開了最大張的空頭支票。'
    }
  ]),
  cat: Object.freeze([
    {
      id: 'rfx-c-1',
      prompt: '主子突然在你面前翻肚，尾巴卻快速左右拍打！',
      opts: ['忍住不摸，口頭誇牠今天毛超順', '雙手直接埋進去狂吸肚子'],
      correct: 0,
      goodLine: '識破了經典「捕獸夾陷阱」，十根手指平安存活！',
      badLine: '恭喜觸發貓拳連擊與後腳兔子踢套餐。'
    },
    {
      id: 'rfx-c-2',
      prompt: '主子把爪子搭在桌邊的水杯上，死死盯著你的眼睛！',
      opts: ['冷靜移開水杯並順手丟出逗貓棒轉移注意', '大喊：「你敢推試試看！」'],
      correct: 0,
      goodLine: '成功保住杯子又不傷和氣，太懂貓了！',
      badLine: '你話還沒說完，水杯已經完成了自由落體實驗。'
    },
    {
      id: 'rfx-c-3',
      prompt: '你在趕報告，主子大步走來直接一屁股坐上鍵盤！',
      opts: ['先摸兩下下巴，再把牠請到旁邊專屬紙箱', '直接大聲揮手把牠趕下去'],
      correct: 0,
      goodLine: '紙箱誘敵奏效，報告與聖眷雙雙保住！',
      badLine: '主子臨走前精準踩到了刪除鍵與關機鍵。'
    },
    {
      id: 'rfx-c-4',
      prompt: '主子對著你緩慢地眨了一下雙眼！',
      opts: ['也放慢速度對牠輕輕眨眼回應', '瞪大眼睛湊超近盯回去'],
      correct: 0,
      goodLine: '你回傳了貓界「我也愛你」，聖心大悅！',
      badLine: '在貓的世界裡，直勾勾瞪眼等於下戰帖。'
    },
    {
      id: 'rfx-c-5',
      prompt: '主子吃飯吃一半，突然把碗邊空氣撥了兩下就走！',
      opts: ['不強迫餵食，先收好碗維持環境安靜', '把牠抱回碗前按著頭叫牠吃完'],
      correct: 0,
      goodLine: '尊重主子的用餐節奏，牠等下自己會回來吃！',
      badLine: '強迫營業換來一記高冷背影與徹底拒吃。'
    },
    {
      id: 'rfx-c-6',
      prompt: '主子正縮在陽光底下熟睡成一顆完美貓球！',
      opts: ['躡手躡腳靜音拍張照就好，不吵牠', '忍不住手癢去捏牠的粉紅肉球'],
      correct: 0,
      goodLine: '獲得絕美睡顏照一張，且沒有打擾御休！',
      badLine: '你成功喚醒了一頭起床氣滿格的小老虎。'
    }
  ])
});

export function pickReflexAmbush(faction, usedIds = [], rng = Math.random) {
  const pool = REFLEX_AMBUSHES[faction] || REFLEX_AMBUSHES.women;
  const fresh = pool.filter(item => !usedIds.includes(item.id));
  const candidates = fresh.length ? fresh : pool;
  const idx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * candidates.length);
  return candidates[idx];
}

export const BADGES = Object.freeze([
  { id: 'first-blood', icon: '🏅', name: '首次生還', desc: '任意陣營成功通關 1 局' },
  { id: 'perfect-run', icon: '💎', name: '滿血求生神', desc: '以 100 HP 滿血狀態通關' },
  { id: 'miracle-hp', icon: '🩹', name: '一滴血奇蹟', desc: '剩餘 1–15 HP 驚險生還' },
  { id: 'boss-clutch', icon: '⚡', name: '修羅場絕殺', desc: '第 12 題 Boss 題剩餘 ≤ 5 秒答對' },
  { id: 'act3-sweep', icon: '🔥', name: '修羅場零失誤', desc: '第 9–12 題終局修羅場全數答對' },
  { id: 'hot-streak', icon: '🎯', name: '手感發燙王', desc: '單局達成 6 連擊以上' },
  { id: 'last-second', icon: '⏱️', name: '壓線心跳王', desc: '單局至少 2 題在剩餘 ≤ 5 秒內答對' },
  { id: 'speed-demon', icon: '🚀', name: '閃電求生手', desc: '單局平均作答 ≤ 6 秒且成功生還' },
  { id: 'nag-survivor', icon: '😎', name: '耳邊風大師', desc: '單局被催促至最後 5 秒達 3 次以上仍生還' },
  { id: 'reflex-master', icon: '⚡', name: '反射神經王', desc: '單局兩場 5 秒靈魂拷問全數答對' },
  { id: 'mod-speed', icon: '🏃', name: '手速作死王', desc: '開啟「手速求生（22s）」並成功生還' },
  { id: 'mod-no-hint', icon: '🐺', name: '真・孤狼求生', desc: '開啟「孤立無援」並成功生還' },
  { id: 'mod-fragile', icon: '💔', name: '玻璃心不碎', desc: '開啟「玻璃心模式（60 HP）」並成功生還' },
  { id: 'all-factions', icon: '👑', name: '全棲求生大師', desc: '她／他／狗／貓四陣營皆至少生還 1 次' },
  { id: 'epic-fail', icon: '💀', name: '原地升天紀念', desc: '第 6 題結束前就歸零陣亡（搞笑紀念）' }
]);

const SOLO_FACTIONS = ['women', 'men', 'dog', 'cat'];

export function evaluateBadges(metrics, existingBadges = {}, clearedFactions = []) {
  const nextBadges = { ...(existingBadges || {}) };
  const nextCleared = Array.isArray(clearedFactions) ? [...clearedFactions] : [];
  if (metrics.survived && SOLO_FACTIONS.includes(metrics.faction) && !nextCleared.includes(metrics.faction)) {
    nextCleared.push(metrics.faction);
  }

  const times = Array.isArray(metrics.runAnswerTimes) ? metrics.runAnswerTimes : [];
  const avgTime = times.length ? times.reduce((sum, v) => sum + v, 0) / times.length : Infinity;
  const questionCount = metrics.questionCount || 12;

  const checks = {
    'first-blood': Boolean(metrics.survived),
    'perfect-run': Boolean(metrics.survived && metrics.hp >= 100),
    'miracle-hp': Boolean(metrics.survived && metrics.hp >= 1 && metrics.hp <= 15),
    'boss-clutch': Boolean(metrics.bossClutch),
    'act3-sweep': (metrics.act3CorrectCount || 0) >= 4,
    'hot-streak': (metrics.maxStreak || 0) >= 6,
    'last-second': (metrics.clutchCorrectCount || 0) >= 2,
    'speed-demon': Boolean(metrics.survived && times.length >= questionCount && avgTime <= 6),
    'nag-survivor': Boolean(metrics.survived && (metrics.panicNagCount || 0) >= 3),
    'reflex-master': (metrics.reflexHits || 0) >= 2,
    'mod-speed': Boolean(metrics.survived && metrics.modifier === 'speed'),
    'mod-no-hint': Boolean(metrics.survived && metrics.modifier === 'no-hint'),
    'mod-fragile': Boolean(metrics.survived && metrics.modifier === 'fragile'),
    'all-factions': SOLO_FACTIONS.every(f => nextCleared.includes(f)),
    'epic-fail': Boolean(!metrics.survived && metrics.zeroHpRound !== null && metrics.zeroHpRound <= 6)
  };

  const newlyUnlocked = [];
  const now = Date.now();
  for (const badge of BADGES) {
    if (!checks[badge.id]) continue;
    const prev = nextBadges[badge.id];
    if (!prev) {
      nextBadges[badge.id] = { unlockedAt: now, count: 1 };
      newlyUnlocked.push(badge);
    } else {
      nextBadges[badge.id] = { unlockedAt: prev.unlockedAt || now, count: (prev.count || 1) + 1 };
    }
  }

  return { badges: nextBadges, clearedFactions: nextCleared, newlyUnlocked };
}

export const ENDINGS = Object.freeze([
  // women
  { id: 'end-women-s', faction: 'women', tier: 'S', icon: '👑', title: '讀心術滿級・求生王者結局', epilogue: '她嘴上說你剛好猜對，轉頭卻偷偷把今天的對話截圖收藏起來。', hint: '「她的心思」以 80 HP 以上生還' },
  { id: 'end-women-a', faction: 'women', tier: 'A', icon: '😅', title: '跪完鍵盤勉強哄好結局', epilogue: '過程驚險萬分，但你靠最後幾句真心話加上一杯手搖飲成功化險為夷。', hint: '「她的心思」以 1–79 HP 生還' },
  { id: 'end-women-b', faction: 'women', tier: 'B', icon: '🧊', title: '差點生還・還是踩雷結局', epilogue: '前面明明撐得很辛苦，卻在最後幾步把空氣聊成零下十度。', hint: '「她的心思」撐過第 6 題但最終陣亡' },
  { id: 'end-women-c', faction: 'women', tier: 'C', icon: '🛋️', title: '沙發過夜・已讀不回結局', epilogue: '開場沒多久就連環踩雷，今夜客廳沙發正式為你保留尊榮席位。', hint: '「她的心思」於第 6 題前歸零陣亡' },
  // men
  { id: 'end-men-s', faction: 'men', tier: 'S', icon: '🤝', title: '頻道完全同步・零誤會結局', epilogue: '他真心覺得你簡直是肚子裡的蛔蟲，主動承包了接下來一週的宵夜。', hint: '「他的心思」以 80 HP 以上生還' },
  { id: 'end-men-a', faction: 'men', tier: 'A', icon: '😮‍💨', title: '各自冷靜十分鐘結局', epilogue: '中間雖然有點雞同鴨講，但彼此冷靜喝口水後還是笑著和好了。', hint: '「他的心思」以 1–79 HP 生還' },
  { id: 'end-men-b', faction: 'men', tier: 'B', icon: '📡', title: '就差一步讀懂直男結局', epilogue: '頻道明明快對上了，最後關頭訊號突然斷線，兩人面面相覷。', hint: '「他的心思」撐過第 6 題但最終陣亡' },
  { id: 'end-men-c', faction: 'men', tier: 'C', icon: '❄️', title: '話題終結・直接冷場結局', epilogue: '短短幾回合就把氣氛聊到徹底靜音，連背景音樂都不好意思繼續播。', hint: '「他的心思」於第 6 題前歸零陣亡' },
  // dog
  { id: 'end-dog-s', faction: 'dog', tier: 'S', icon: '🐾', title: '本汪欽點・終身散步合夥人', epilogue: '牠把最寶貝的破娃娃叼到你腳邊，正式冊封你為全世界最懂牠的人類。', hint: '「狗狗心思」以 80 HP 以上生還' },
  { id: 'end-dog-a', faction: 'dog', tier: 'A', icon: '🦴', title: '靠肉泥挽回信任結局', epilogue: '雖然中途誤會了幾次牠的肢體語言，但一條肉泥加上真誠道歉就搞定了。', hint: '「狗狗心思」以 1–79 HP 生還' },
  { id: 'end-dog-b', faction: 'dog', tier: 'B', icon: '🐕', title: '尾巴停在最後一刻結局', epilogue: '本來已經快贏得牠的信任，卻在後半場讓牠默默退回安全距離。', hint: '「狗狗心思」撐過第 6 題但最終陣亡' },
  { id: 'end-dog-c', faction: 'dog', tier: 'C', icon: '😤', title: '零食沒收・背對拒絕散步結局', epilogue: '本汪決定今晚只留給你一個毛茸茸的背影，明天請帶更多誠意再來。', hint: '「狗狗心思」於第 6 題前歸零陣亡' },
  // cat
  { id: 'end-cat-s', faction: 'cat', tier: 'S', icon: '🐱', title: '御前帶刀侍衛・准許摸肚三秒', epilogue: '主子發出了極罕見的呼嚕聲，破例賞賜你三秒安全摸肚權限。', hint: '「貓主子心思」以 80 HP 以上生還' },
  { id: 'end-cat-a', faction: 'cat', tier: 'A', icon: '🥫', title: '主子勉為其難放過你結局', epilogue: '看在罐頭準時開張的份上，主子決定把今天的扣分先記在帳上。', hint: '「貓主子心思」以 1–79 HP 生還' },
  { id: 'end-cat-b', faction: 'cat', tier: 'B', icon: '🚪', title: '主子高冷轉身離場結局', epilogue: '你差一點就能獲得免死金牌，主子卻甩了甩尾巴跳上高櫃不理你。', hint: '「貓主子心思」撐過第 6 題但最終陣亡' },
  { id: 'end-cat-c', faction: 'cat', tier: 'C', icon: '🥛', title: '水杯落地・當場開除鏟屎官', epilogue: '還沒到中場水杯就已經犧牲，主子已將你的鏟屎官合約標記為待續約。', hint: '「貓主子心思」於第 6 題前歸零陣亡' }
]);

export function resolveEnding(faction, metrics) {
  const safeFaction = SOLO_FACTIONS.includes(faction) ? faction : 'women';
  const tier = metrics.survived
    ? (metrics.hp >= 80 ? 'S' : 'A')
    : (metrics.zeroHpRound !== null && metrics.zeroHpRound <= 6 ? 'C' : 'B');
  return ENDINGS.find(e => e.faction === safeFaction && e.tier === tier) || ENDINGS[0];
}

export function recordEnding(ending, existingEndings = {}) {
  const next = { ...(existingEndings || {}) };
  const prev = next[ending.id];
  const isNew = !prev;
  next[ending.id] = {
    unlockedAt: prev?.unlockedAt || Date.now(),
    count: (prev?.count || 0) + 1
  };
  return { endings: next, isNew };
}
