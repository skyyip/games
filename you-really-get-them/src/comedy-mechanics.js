// Pure logic & authored data for the three new comedy mechanics:
// 1. Double-check psychological trap ("你確定？")
// 2. Live atmosphere / blood-pressure HUD meter
// 3. Subtext X-ray chat scenes ("潛台詞 X 光機")

const p = (best) => [0, 1, 2, 3].map((i) => (i === best ? [4, 4, 4, 4, 4] : i === (best + 1) % 4 ? [2, 2, 2, 2, 2] : [1, 2, 1, 1, 2]));

export const SUBTEXT_SCENES = {
  women: [
    {
      id: 'subtext-women-fine',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '她隔了二十分鐘只回兩個字：「沒事。」',
      text: '剛才你漏回她一則重要訊息，她隔了二十分鐘只回兩個字：「沒事。」你要怎麼回？',
      subtext: {
        sender: '她',
        incoming: '沒事。',
        status: '已讀 · 對方正在輸入中…（又停住了）',
        reads: [
          {label: '真的完全沒事，你可以安心打開遊戲繼續打下一場排位賽了', verdict: 'X 光警報：這句「沒事」後面加了句號，絕對不是沒事！'},
          {label: '在意你剛才漏回，又不想顯得太計較', verdict: 'X 光命中！她正在等你自己發現剛才漏接了哪句。'},
          {label: '手機放口袋不小心誤觸傳出去的，純屬系統隨機意外', verdict: 'X 光掃描：人類誤觸不會精準打出句號。'}
        ],
        realIndex: 1,
        xraySummary: '掃描結果：92% 在意你剛才漏回，8% 正在觀察你的求生反應。'
      },
      opts: [
        '「那就好，剛才真的嚇死我了！等晚點忙完再好好聊喔」',
        '「對不起剛才漏看了妳上一則，現在專心聽妳說」',
        '「妳每次說沒事其實就是有事，快老實跟我交代到底怎麼了」',
        '「先傳三個可愛貼圖逗妳開心一下，別再生氣了好不好」'
      ],
      profiles: p(1),
      why: '主動認領漏看的訊息並把注意力拉回她身上，比裝沒事或逼問都高明得多。'
    },
    {
      id: 'subtext-women-whatever',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '她回了一句：「你決定就好，我都隨便。」',
      text: '週末約會討論晚餐，你問了三次想吃什麼，她回了一句：「你決定就好，我都隨便。」你回？',
      subtext: {
        sender: '她',
        incoming: '你決定就好，我都隨便。',
        status: '已讀 3 分鐘前',
        reads: [
          {label: '累到不想動腦，希望你給兩個具體選項', verdict: 'X 光命中！她不是沒有標準，只是決策電量已歸零。'},
          {label: '你隨便帶她去巷口吃滷肉飯配貢丸湯她也會超開心', verdict: 'X 光警報：嘴上說隨便，心裡還是希望有點約會感。'},
          {label: '她其實打算今晚直接跳過晚餐改喝溫開水養生', verdict: 'X 光掃描：餓到生氣的機率高達 99%。'}
        ],
        realIndex: 0,
        xraySummary: '掃描結果：決策電量 3%，需要你收窄成二選一而非把選擇題丟回去。'
      },
      opts: [
        '「那我們吃巷口乾麵最快，省得還要花時間排隊等位子」',
        '「真的隨便喔？那妳至少給我一點方向嘛，日式還是義式？」',
        '「拉麵或新開餐酒館，這兩間妳想吃哪間？」',
        '「既然都隨便，我們到了商圈再看哪家順眼就直接走進去吧」'
      ],
      profiles: p(2),
      why: '把開放題縮成兩個具體好選項，既體貼她不想動腦，又能讓她保有一點參與感。'
    },
    {
      id: 'subtext-women-busy',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '她傳來：「喔喔那你先去忙，不用管我。」',
      text: '你說今晚臨時要加班可能會晚點回，她傳來：「喔喔那你先去忙，不用管我。」你回？',
      subtext: {
        sender: '她',
        incoming: '喔喔那你先去忙，不用管我。',
        status: '已讀 · 對方剛切離線',
        reads: [
          {label: '她真的希望你從現在到明天早上都完全消失專心工作', verdict: 'X 光警報：「不用管我」通常意思是「忙完要記得管我」。'},
          {label: '她其實已經約好別的局出門吃飯所以根本不在乎', verdict: 'X 光掃描：過度腦補只會讓自己先失分。'},
          {label: '有點小失落，希望你給個大概忙完的時間', verdict: 'X 光命中！給出清楚的回訊時間就能瞬間安撫落差。'}
        ],
        realIndex: 2,
        xraySummary: '掃描結果：理智上體諒你加班，情緒上需要一個「忙完立刻找妳」的保證。'
      },
      opts: [
        '「好喔！那我先專心把今晚的簡報衝完，晚點再聊掰掰」',
        '「妳怎麼聽起來好像有點不開心？我加班也是為了工作啊」',
        '「不會太久啦，等我忙完手邊這批資料再看看幾點吧」',
        '「辛苦妳等我，九點半弄完立刻打給妳！」'
      ],
      profiles: p(3),
      why: '給出明確時間點加一點點撒嬌，讓她知道「忙的是工作，心裡還是有妳」。'
    }
  ],
  men: [
    {
      id: 'subtext-men-ok',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '他隔了十分鐘只回一個字：「好。」',
      text: '你興奮傳了一大段週末出遊細節，他隔了十分鐘只回一個字：「好。」你怎麼解讀並回覆？',
      subtext: {
        sender: '他',
        incoming: '好。',
        status: '已讀 · 正在工作會議中',
        reads: [
          {label: '他在冷暴力你，對這趟週末旅行完全沒有任何期待', verdict: 'X 光掃描：冷靜！很多直男打字就是這麼省字。'},
          {label: '正在忙但完全贊成，沒意見就是同意', verdict: 'X 光命中！他沒反對通常代表「妳排的超讚我照辦」。'},
          {label: '他其實連字都沒看清楚就閉著眼睛隨便按送出', verdict: 'X 光掃描：先別急著定罪，問一句最準。'}
        ],
        realIndex: 1,
        xraySummary: '掃描結果：90% 正在忙＋全力配合，文字精簡不代表冷淡。'
      },
      opts: [
        '「就回一個字？你是不是根本不想跟我去這趟旅行？」',
        '「收到！那我先訂餐廳，晚上有空再微調」',
        '「算了，看你態度這麼敷衍，週末我們乾脆各過各的好了」',
        '「你確定有看清楚集合時間跟地點嗎？重唸一遍給我聽」'
      ],
      profiles: p(1),
      why: '不替簡短回覆腦補敵意，先推進安排並留晚上一起微調的空間，輕鬆又舒服。'
    },
    {
      id: 'subtext-men-fine',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '傳訊關心後他回：「沒事啦，小問題我處理一下就好。」',
      text: '你知道他今天專案出大包，傳訊關心後他回：「沒事啦，小問題我處理一下就好。」你回？',
      subtext: {
        sender: '他',
        incoming: '沒事啦，小問題我處理一下就好。',
        status: '已讀 · 對方剛上線又下線',
        reads: [
          {label: '真的只是三分鐘就能修好完全不用操心的芝麻小事', verdict: 'X 光掃描：男生說「小問題」常常等於正在滅火。'},
          {label: '他刻意想把你完全隔絕在他的工作與生活圈之外', verdict: 'X 光警報：這是典型壓力待機模式，不是排擠你。'},
          {label: '不想讓你擔心，只想先專心把火滅完', verdict: 'X 光命中！這時候別急著問細節，送點實際後援最暖。'}
        ],
        realIndex: 2,
        xraySummary: '掃描結果：壓力值偏高＋逞強報喜不報憂，最需要無壓力的後盾。'
      },
      opts: [
        '「先專心忙！晚餐我準備好，弄完直接回來吃」',
        '「到底出什麼事了？快全部講出來我幫你一起分析怎麼解」',
        '「既然只是小問題，那晚上八點我們一樣照約去逛街喔」',
        '「你每次都硬撐說沒事，到最後出大事才來後悔莫及」'
      ],
      profiles: p(0),
      why: '不打擾他專心處理問題，順手把後勤晚餐顧好，這種神隊友會讓他感動到想哭。'
    },
    {
      id: 'subtext-men-game',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '他傳訊問：「今晚兄弟找我打兩場，可以嗎？」',
      text: '你們今晚沒有特別約行程，他傳訊問：「今晚兄弟找我打兩場，可以嗎？」你怎麼回最加分？',
      subtext: {
        sender: '他',
        incoming: '今晚兄弟找我打兩場，可以嗎？',
        status: '對方正在緊張盯著已讀狀態…',
        reads: [
          {label: '他其實已經開打半小時了才裝乖補傳訊息問你', verdict: 'X 光掃描：先別預設有罪，他主動報備已經先贏一半。'},
          {label: '想玩兩場放鬆，但先尊重你的時間心情', verdict: 'X 光命中！大方放行並約好晚點小聚，雙贏。'},
          {label: '他在故意暗示今晚想跟你冷戰保持安全距離', verdict: 'X 光掃描：這純粹是友情副本邀請，沒有隱藏暗號。'}
        ],
        realIndex: 1,
        xraySummary: '掃描結果：誠意報備 100%，渴望獲得「大方放行＋約好收工時間」。'
      },
      opts: [
        '「可以啊你去玩吧（微笑貼圖）反正遊戲一直都比較重要」',
        '「不行，我雖然沒事但我想你現在就坐在旁邊陪我滑手機」',
        '「隨便你啊，你什麼時候打遊戲還需要特別問過我了」',
        '「去玩吧！十一點打完再一起吃宵夜看劇？」'
      ],
      profiles: p(3),
      why: '真誠放行加上溫柔約好結束後的兩人時光，讓他玩得安心、收工也準時。'
    }
  ],
  dog: [
    {
      id: 'subtext-dog-stare',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '牠卻坐在空碗旁一動不動盯著你',
      text: '晚餐才剛吃完一小時，牠卻坐在空碗旁一動不動盯著你，偶爾還發出一聲深沉嘆氣。你會？',
      subtext: {
        sender: '本汪現場直播',
        incoming: '（盯著空碗嘆大氣）……汪。',
        status: '演技模式：影帝級演出中…',
        reads: [
          {label: '牠真的餓到快暈倒了，剛才那碗飼料份量肯定不夠吃', verdict: 'X 光警報：別被影帝騙了！多數狗狗永遠覺得自己沒吃飽。'},
          {label: '吃飽有點無聊求關注，順便碰運氣騙加菜', verdict: 'X 光命中！陪牠互動玩一下比亂加餐健康得多。'},
          {label: '牠覺得這個碗今天洗得不夠乾淨正在對你無聲抗議', verdict: 'X 光掃描：牠只在乎碗裡有沒有肉，不在乎碗的色號。'}
        ],
        realIndex: 1,
        xraySummary: '掃描結果：70% 碰運氣騙零食＋30% 無聊求陪玩，肚皮其實超飽。'
      },
      opts: [
        '確認今日份量已夠，拿玩具陪牠互動轉移注意力',
        '心軟再多倒半碗飼料給牠，免得牠整晚餓肚子睡不著覺',
        '直接無視牠走去別的房間，讓牠自己面對空碗慢慢冷靜',
        '笑著唸牠「小胖子剛剛才吃過」，結果還是塞兩塊肉乾'
      ],
      profiles: p(0),
      why: '守住健康食量並用陪伴滿足牠想互動的需求，才不會把毛孩養成圓滾滾的影帝。'
    },
    {
      id: 'subtext-dog-shoe',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '牠突然叼走你另一隻襪子躲去沙發後面偷看你',
      text: '你剛穿好鞋準備出門，牠突然叼走你另一隻襪子躲去沙發後面偷看你。你怎麼處理？',
      subtext: {
        sender: '本汪現場直播',
        incoming: '（咬著襪子露出一雙無辜大眼）',
        status: '正在等待你衝過來玩「你追我跑」…',
        reads: [
          {label: '想留住你順便把搶襪子當追逐遊戲', verdict: 'X 光命中！你越追著喊牠越嗨，冷靜用玩具交換最有效。'},
          {label: '牠徹底討厭這雙襪子的花色，正在幫你做穿搭淘汰', verdict: 'X 光掃描：牠只愛上面滿滿的你的味道。'},
          {label: '牠打算把這隻襪子藏進窩裡留著當成明天的早餐', verdict: 'X 光警報：雖然不是早餐，但誤吞風險還是要收好！'}
        ],
        realIndex: 0,
        xraySummary: '掃描結果：想玩互動＋不想看你出門，最愛看人類崩潰追逐。'
      },
      opts: [
        '大叫「快吐出來！」衝過去滿客廳追著牠搶回襪子',
        '冷靜拿玩具或小零食交換，取回襪子收好',
        '乾脆把這隻襪子送牠咬，反正你衣櫃裡還有十雙一樣的',
        '假裝生氣不理牠直接光腳出門，讓牠知道這招完全沒用'
      ],
      profiles: p(1),
      why: '追逐只會獎勵「偷襪子＝開玩」；冷靜交換既安全又不會讓牠吞下布料。'
    },
    {
      id: 'subtext-dog-belly',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '牠突然翻肚躺地，但耳朵緊貼頭頂、尾巴緊緊夾在腿間',
      text: '陌生人彎腰想摸牠時，牠突然翻肚躺地，但耳朵緊貼頭頂、尾巴緊緊夾在腿間。你應該？',
      subtext: {
        sender: '本汪現場直播',
        incoming: '（僵硬翻肚＋耳朵全貼平＋眼神飄開）',
        status: '壓力警報：不是討摸，是求饒模式！',
        reads: [
          {label: '牠超喜歡這位親切的路人，正在熱情邀請摸摸肚皮', verdict: 'X 光警報！僵硬夾尾的翻肚不是撒嬌，是緊張服從訊號！'},
          {label: '牠突然覺得背很癢，想借路邊地板好好蹭蹭抓癢', verdict: 'X 光掃描：夾尾貼耳代表此刻壓力滿點。'},
          {label: '很緊張害怕，用翻肚示弱「別再靠近」', verdict: 'X 光命中！這時候最需要你幫牠拉開距離。'}
        ],
        realIndex: 2,
        xraySummary: '掃描結果：高度緊張的安撫／服從翻肚，請立刻幫牠撤退！'
      },
      opts: [
        '「牠好喜歡你喔！快蹲下來盡情摸摸牠的肚子吧」',
        '蹲下來一起摸牠的頭，向牠證明這位路人完全沒有惡意',
        '禮貌請路人後退，溫柔帶狗狗離開減壓',
        '把牠直接抱起來遞給路人，換個高度牠就不會這麼怕了'
      ],
      profiles: p(2),
      why: '放鬆翻肚跟緊張翻肚完全不同：看到夾尾貼耳就要幫牠擋掉靠近，別硬湊互動。'
    }
  ],
  cat: [
    {
      id: 'subtext-cat-meow',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '牠卻站在客廳正中央盯著你拉長音「喵——嗚——」叫了三聲',
      text: '碗裡有糧、水也滿的，牠卻站在客廳正中央盯著你拉長音「喵——嗚——」叫了三聲。你先？',
      subtext: {
        sender: '貓主子現場直播',
        incoming: '喵——嗚——（眼神直直鎖定你）',
        status: '正在等候人類開獎…',
        reads: [
          {label: '討陪玩、提醒清貓砂，或確認你在不在', verdict: 'X 光命中！排查貓砂與陪玩需求，同時留意是否有異狀。'},
          {label: '牠正在幫你深情朗誦一首最新創作的貓界現代詩', verdict: 'X 光掃描：浪漫但沒解決主子的實際需求。'},
          {label: '牠單純嗓子有點癢正在練高音，你戴上耳機就好', verdict: 'X 光警報：忽略異常呼叫可能錯過貓砂髒或身體不適。'}
        ],
        realIndex: 0,
        xraySummary: '掃描結果：多半是「快清砂盆／快陪本喵玩」或確認飼主是否還在線。'
      },
      opts: [
        '先看砂盆與環境是否正常，再陪牠玩一輪',
        '立刻連開兩罐零食罐頭堵住牠的嘴，反正吃飽就會安靜',
        '對著牠學貓叫用力喵回去十聲，看誰的肺活量比較厲害',
        '把牠抱起來暫時鎖進房間冷靜五分鐘，教牠不要亂嚎叫'
      ],
      profiles: p(0),
      why: '先檢查基本環境（砂盆／水／門）再滿足互動需求，比用零食封口或對吼靠譜得多。'
    },
    {
      id: 'subtext-cat-door',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '牠卻站在門檻上凝視遠方一動不動',
      text: '牠在房門前狂抓要你開門，你起身開門後，牠卻站在門檻上凝視遠方一動不動。你會？',
      subtext: {
        sender: '貓主子現場直播',
        incoming: '（開門後原地石化，轉頭看你一眼）',
        status: '巡視模式：門必須開著，進不進去再說…',
        reads: [
          {label: '只想確認領地的門我有權自由進出', verdict: 'X 光命中！這就是經典貓界哲學：我不要進，但我不能被鎖在外面。'},
          {label: '牠走到門口瞬間大腦當機，完全忘記原本要幹嘛了', verdict: 'X 光掃描：雖然偶爾會當機，但更多時候是巡邏權執念。'},
          {label: '牠正在等人類把紅毯鋪好才願意優雅踏進這個房間', verdict: 'X 光掃描：差不多了，但留條縫比鋪紅毯省事。'}
        ],
        realIndex: 0,
        xraySummary: '掃描結果：100% 領地自由執念——重點是「開著」，不是「進去」。'
      },
      opts: [
        '直接把牠抱進房間裡再順手把門關死，省得牠一直猶豫',
        '氣到立刻把門用力甩上，既然要進不進那就乾脆別進了',
        '留條安全門縫配門擋，讓主子自己決定',
        '站在門口鞠躬禮貌等候三分鐘，直到牠走進來才敢關門'
      ],
      profiles: p(2),
      why: '留一條安全門縫配門擋，既滿足主子的領地巡視欲，也能讓你的腰少站起來十次。'
    },
    {
      id: 'subtext-cat-back',
      kind: 'air',
      tag: '潛台詞 X 光機',
      clue: '牠瞥了你一眼就轉身背對你坐在三步外',
      text: '你出差兩天終於回家，興沖沖喊牠名字，結果牠瞥了你一眼就轉身背對你坐在三步外。這代表？',
      subtext: {
        sender: '貓主子現場直播',
        incoming: '（回頭看你 0.5 秒 → 華麗轉身給你看後腦勺）',
        status: '高冷傲嬌值：98%…耳朵其實一直轉向你',
        reads: [
          {label: '牠徹底把你忘光光了，你現在在牠眼裡只是個陌生人', verdict: 'X 光掃描：才兩天沒這麼健忘，你看牠耳朵正偷聽你動靜！'},
          {label: '牠已經單方面宣布要跟你正式斷絕所有主僕契約關係', verdict: 'X 光掃描：晚點開飯時間一到，關係立刻復合。'},
          {label: '在適應外頭陌生氣味＋傲嬌，稍等就會靠過來', verdict: 'X 光命中！先放好行李坐下，牠很快就會自己靠過來驗貨。'}
        ],
        realIndex: 2,
        xraySummary: '掃描結果：外頭陌生氣味警戒＋傲嬌冷處理，其實耳朵全程鎖定你。'
      },
      opts: [
        '立刻衝過去把牠抱起來狂吸十秒，用熱情融化這份冷漠',
        '傷心地也背對牠坐在地板上，比比看誰比較擅長玩冷戰',
        '把行李箱直接推到牠面前打開，叫牠先檢查完紀念品再說',
        '先洗手換居家服坐下，等牠自己聞完靠近'
      ],
      profiles: p(3),
      why: '換回熟悉居家味再安靜給空間，主子通常不到五分鐘就會自己走過來蹭腳演沒事。'
    }
  ]
};

const TRAP_PROMPTS = {
  women: [
    '她默默放下手機抬頭看你：「……你確定要這樣回？」',
    '空氣突然安靜了三秒。她微微一笑：「再給你一次機會喔？」'
  ],
  men: [
    '兄弟拍了拍你肩膀：「……你確定要選這個？手別抖喔。」',
    '他挑眉看著你：「這個答案，你真的不再考慮兩秒？」'
  ],
  dog: [
    '狗狗歪頭盯著你的手，尾巴突然停在半空：「汪……？」',
    '本汪已經準備好開啟戲劇模式了，你確定要這樣選？'
  ],
  cat: [
    '主子耳朵微微往後折：「……伸手前先確認醫療險繳了沒。」',
    '貓咪冷冷盯著你的選項：「奴才，你確定要走這步？」'
  ]
};

const ATMOSPHERE_LABELS = {
  women: {calm: '歲月靜好', cool: '空氣微涼', warning: '已讀不回前夕', critical: '沙發預訂中', dead: '搶救無效'},
  men: {calm: '神隊友認證', cool: '氣氛微尷', warning: '面子拉警報', critical: '原地社死邊緣', dead: '隊友已離線'},
  dog: {calm: '尾巴狂搖中', cool: '歪頭疑惑中', warning: '耳朵貼平警報', critical: '本汪準備落跑', dead: '信任值歸零'},
  cat: {calm: '呼嚕好評中', cool: '主子微皺眉', warning: '飛機耳警報', critical: '貓掌已上膛', dead: '已封鎖奴才'}
};

const STREAK_TOASTS = [
  '🔥 讀心術開掛中！今晚不用睡沙發了',
  '🔥 求生欲滿格！字幕組直接提早下班',
  '🔥 這波操作太絲滑，建議直接出書教學'
];

const MISS_TOASTS = {
  women: ['🌡️ 氣氛瞬間降溫五度，建議立刻找台階下。', '🚨 警報！這句講出口現場需要氣氛消防員。'],
  men: ['🌡️ 對方禮貌點頭，但內心已經切到靜音模式。', '🚨 兄弟的血壓正在穩定攀升中。'],
  dog: ['🌡️ 狗狗一臉困惑：人類剛剛是在說外星語嗎？', '🚨 本汪決定先退後兩步重新評估這位飼主。'],
  cat: ['🌡️ 主子賞了你一個標準的鄙視白眼。', '🚨 貓咪把這筆帳默默記在凌晨三點的行程裡。']
};

export function addComedyEvents(questions, faction, {enabled = true, random = Math.random} = {}) {
  const scenes = SUBTEXT_SCENES[faction];
  if (!enabled || !scenes || !scenes.length) return [...questions];
  const out = [...questions];
  const candidates = out
    .map((q, idx) => ({q, idx}))
    .filter(({q}) => q.kind === 'air' && !q.message && !q.story && !q.subtext);
  if (!candidates.length) return out;
  const target = candidates[Math.floor(random() * candidates.length)].idx;
  const scene = scenes[Math.floor(random() * scenes.length)];
  out[target] = {...scene};
  return out;
}

export function planTraps(questions, {enabled = true, random = Math.random} = {}) {
  if (!enabled) return new Set();
  const eligible = [];
  for (let i = 1; i < Math.min(questions.length - 1, 11); i++) {
    const q = questions[i];
    if (q && !q.message && !q.subtext && q.legacyIndex !== 6) eligible.push(i);
  }
  if (!eligible.length) return new Set();
  const count = eligible.length >= 2 && random() >= 0.4 ? 2 : 1;
  const picked = new Set();
  while (picked.size < count && eligible.length) {
    const pickIdx = Math.floor(random() * eligible.length);
    picked.add(eligible.splice(pickIdx, 1)[0]);
  }
  return picked;
}

export function getTrapPrompt(faction, roundIndex = 0) {
  const lines = TRAP_PROMPTS[faction] || TRAP_PROMPTS.women;
  return {
    line: lines[Math.abs(roundIndex) % lines.length],
    confirmLabel: '頭鐵，就選這個',
    rethinkLabel: '等等！我改答案'
  };
}

export function getTrapOutcomeNote({changed, wasRight, isRight}) {
  if (!changed && isRight) return '心臟超大顆！心理戰完全沒動搖你。';
  if (!changed && !isRight) return '都暗示你了還頭鐵衝進去，佩服你的勇氣。';
  if (changed && !wasRight && isRight) return '好險聽勸！剛才差點原地社會性死亡。';
  if (changed && wasRight && isRight) return '兩個都是高情商神操作，改哪個都過關！';
  if (changed && wasRight && !isRight) return '……其實剛才只是嚇嚇你，你竟然真的把對的改掉了。';
  return '換了一個答案結果還是踩雷，這題陷阱太深了。';
}

export function getAtmosphereState(hp, faction = 'women') {
  const labels = ATMOSPHERE_LABELS[faction] || ATMOSPHERE_LABELS.women;
  if (hp <= 0) return {tier: 'dead', label: labels.dead, color: '#9f1d28'};
  if (hp < 20) return {tier: 'critical', label: labels.critical, color: '#ef5350'};
  if (hp < 50) return {tier: 'warning', label: labels.warning, color: '#ff9f43'};
  if (hp < 80) return {tier: 'cool', label: labels.cool, color: '#ffe853'};
  return {tier: 'calm', label: labels.calm, color: '#80d77c'};
}

export function getVibeToast({success, streak = 0, fatal = false, faction = 'women', round = 0} = {}) {
  if (fatal) return '💥 社會性死亡警報！這句直接把氣氛歸零。';
  if (success) {
    if (streak >= 2) return STREAK_TOASTS[(streak + round) % STREAK_TOASTS.length];
    return '✨ 氣氛穩住！這題安全過關。';
  }
  const pool = MISS_TOASTS[faction] || MISS_TOASTS.women;
  return pool[Math.abs(round) % pool.length];
}
