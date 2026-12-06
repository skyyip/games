import {festivalForDay} from './calendar-features.js';
import {earned,insurance} from './game.js';
export const ATTENDANCE_TARGET = 5;
export const ATTENDANCE_PRIZE = 50000;
export const EGG_PRIZE = 5000;
export const EGG_INTERVAL = 1;
export const EGG_START_DAY = Date.UTC(2026,10,29) / 86400000;
export const EGG_EDITION = 7;

export const EGG_QUESTIONS = [
  {index:2, question:'茶餐廳水吧叫「飛砂走奶」，杯咖啡要點沖？', options:['多糖多奶','走糖走奶','走冰走奶','走糖加奶'], answer:1, explanation:'「砂」指砂糖，「奶」就係奶。飛砂走奶即係咖啡唔加糖、唔加奶。'},
  {index:6, question:'喺香港搭電車，通常由邊度上車？', options:['車頭','車身中門','車尾','兩邊都可以'], answer:2, explanation:'電車一般由車尾上車，落車先行到車頭付款。'},
  {index:11, question:'香港地名「上環」嘅英文係邊一個？', options:['Sheung Wan','Sai Wan','Shau Kei Wan','Tsuen Wan'], answer:0, explanation:'上環係 Sheung Wan。Sai Wan 係西環，Shau Kei Wan 係筲箕灣，Tsuen Wan 係荃灣。'}
];

export const EXPANDED_EGG_QUESTIONS = [
  ...EGG_QUESTIONS,
  {index:3, question:'茶餐廳嗌「熱檸茶少甜」，伙記收到咩要求？', options:['改用凍水','減少糖量','加多片檸檬','完全唔落茶'], answer:1, explanation:'「少甜」係減少甜度；「熱」同「檸茶」照原單。'},
  {index:7, question:'港鐵站名「柯士甸」嘅英文係邊個？', options:['Olympic','Jordan','Austin','East Tsim Sha Tsui'], answer:2, explanation:'柯士甸站英文是 Austin，站名取自附近的柯士甸道。'},
  {index:12, question:'街坊買菜嗰陣話「唔該搭棵蔥」，想檔主點做？', options:['順便加一棵蔥','將蔥切成粒','用蔥換走原本嘅菜','另買一扎蔥帶走'], answer:0, explanation:'喺街市「搭棵蔥」係請檔主順手附上一棵蔥，各檔做法可以唔同。'},
  {index:2, question:'上環嘅「文咸東街」指邊個英文街名？', options:['Bonham Road','Bonham Strand West','Des Voeux Road Central','Bonham Strand'], answer:3, explanation:'文咸東街叫 Bonham Strand；Bonham Strand West 係文咸西街，Bonham Road 係般咸道。'},
  {index:6, question:'在茶餐廳嗌「外賣自取」，餐點準備好後由邊個攞？', options:['由客人到店攞','由送餐員送到門口','由伙記送到下一間分店','留畀客人喺店內食'], answer:0, explanation:'「自取」即係由客人自行到店取餐。'},
  {index:11, question:'喺香港見到渡輪寫「中環 ⇄ 梅窩」，目的地梅窩喺邊個島？', options:['長洲','坪洲','大嶼山','南丫島'], answer:2, explanation:'梅窩位於大嶼山東南，與中環有渡輪來往。'}
];

export const DAILY_EGG_QUESTIONS = [...EXPANDED_EGG_QUESTIONS,
{"index": 2, "question": "街市買魚叫「起肉」，一般想魚販點處理？", "options": ["將魚肉從魚骨分出", "加厚條魚鱗", "只稱魚頭", "將魚冰封"], "answer": 0, "explanation": "「起肉」係將魚肉從骨架分離，實際切法要向魚販講清楚。"},
{"index": 6, "question": "朋友話「聽日一齊飲早茶」，通常去邊類地方？", "options": ["汽車維修站", "中式茶樓", "戲院售票處", "洗衣店"], "answer": 1, "explanation": "香港「飲早茶」通常指早上到茶樓飲茶食點心。"},
{"index": 11, "question": "買麵包叫「切邊」，一般切走邊部分？", "options": ["麵包中心", "夾餡", "外圍麵包皮", "包裝袋"], "answer": 2, "explanation": "「切邊」通常指切走方包外圍嘅麵包皮。"},
{"index": 2, "question": "街坊叫你「搭𨋢上去」，即係搭乜？", "options": ["電車", "渡輪", "小巴", "升降機"], "answer": 3, "explanation": "「𨋢」係香港常用嘅升降機叫法。"},
{"index": 6, "question": "茶餐廳點「餐蛋麵」，「餐」通常指乜？", "options": ["午餐肉", "早餐", "餐紙", "餐刀"], "answer": 0, "explanation": "「餐蛋麵」常指午餐肉加蛋嘅麵食。"},
{"index": 11, "question": "搭車話「拍卡」，通常做邊個動作？", "options": ["拍照留念", "將付款卡靠近讀卡器", "剪開車票", "拍手示意"], "answer": 1, "explanation": "「拍卡」指以感應卡接近讀卡器完成付款或驗證。"},
{"index": 2, "question": "香港天氣報告提「回南天」，家居常見咩情況？", "options": ["窗邊積雪", "室內結冰", "牆壁地面返潮", "日照永不落"], "answer": 2, "explanation": "暖濕空氣遇上較冷表面會凝結水珠，俗稱返潮。"},
{"index": 6, "question": "朋友問「幾點收工」，想知乜？", "options": ["工資幾多", "公司幾層", "返工路線", "工作幾時結束"], "answer": 3, "explanation": "「收工」即結束當日工作。"},
{"index": 11, "question": "街市叫「一斤菜」，香港傳統一斤有幾多両？", "options": ["十六両", "十両", "十二両", "二十両"], "answer": 0, "explanation": "香港傳統斤両制一斤為十六両，購買時亦應看清標示單位。"},
{"index": 2, "question": "茶樓叫「普洱」，一般係要乜？", "options": ["一碟炒麵", "一款茶", "一籠燒賣", "一份糖水"], "answer": 1, "explanation": "普洱係茶葉類別，茶樓常見茶款之一。"},
{"index": 6, "question": "「冬至做節」喺香港家庭常指乜？", "options": ["慶祝新學年", "開始暑假", "一家團聚食飯", "提早過端午"], "answer": 2, "explanation": "冬至係傳統團聚節日，香港家庭常相約食做節飯。"},
{"index": 11, "question": "巴士站牌寫「往中環」，指邊個資訊？", "options": ["票價", "車齡", "班次編號", "行車方向或目的地"], "answer": 3, "explanation": "「往」表示前往某地，實際停站要再看路線資料。"}];

export const EXPANDED_DAILY_EGG_QUESTIONS=[...DAILY_EGG_QUESTIONS,
{"index": 2, "question": "「乾濕貨分開擺」嘅街市攤位中，邊種通常屬乾貨？", "options": ["乾冬菇", "活魚", "鮮豬肉", "生蝦"], "answer": 0, "explanation": "乾冬菇係乾製食品；活魚、生蝦與鮮肉需要相應鮮貨保存安排。"},
{"index": 6, "question": "香港地址寫「地下」，通常指邊一層？", "options": ["地庫", "地面入口嗰層", "天台", "第一層地庫"], "answer": 1, "explanation": "香港地址嘅「地下」通常即地面樓層，地庫會另寫「地庫」或 B 樓層。"},
{"index": 11, "question": "香港餐牌「時價」通常表示乜？", "options": ["任何時間免費", "全日固定一蚊", "價錢隨供應等情況，落單前問清楚", "只准深夜點"], "answer": 2, "explanation": "「時價」表示並非印定固定價，落單前應先確認價格。"},
{"index": 2, "question": "搭渡輪見「離島航線」，「離島」一般指乜？", "options": ["海外所有國家", "只係港島", "只係九龍半島", "香港近海各島嶼"], "answer": 3, "explanation": "離島航線連接香港不同島嶼，唔係泛指所有出境船程。"},
{"index": 6, "question": "落單叫「白飯另上」，通常想點出餐？", "options": ["白飯分開碟或碗上", "唔要白飯", "改做炒飯", "白飯只畀隔籬枱"], "answer": 0, "explanation": "「另上」指分開供應，方便自行配搭。"},
{"index": 11, "question": "屋邨告示寫「勿阻塞走火通道」，主要目的係乜？", "options": ["保留種花空間", "保持逃生路徑暢通", "方便放鞋架", "增加店舖面積"], "answer": 1, "explanation": "走火通道必須暢通，讓緊急時能逃生及救援。"},
{"index": 2, "question": "天文台提「強烈季候風信號」，坊間常叫乜？", "options": ["黃色暴雨", "十號風球", "黑球", "紅色暴雨"], "answer": 2, "explanation": "強烈季候風信號的俗稱是「黑球」，與熱帶氣旋警告及暴雨警告不同。"},
{"index": 6, "question": "港式飲品「鹹檸七」嘅「七」一般指乜？", "options": ["七片檸檬", "七匙鹽", "七杯水", "七喜一類汽水"], "answer": 3, "explanation": "「鹹檸七」係鹹檸檬配七喜一類檸檬青檸味汽水。"},
{"index": 11, "question": "「行人隧道」嘅主要用途係乜？", "options": ["讓行人在地面以下通過障礙或道路", "停泊所有車輛", "存放商店貨物", "供高速行車"], "answer": 0, "explanation": "行人隧道供行人通行，仍應按現場設施及標誌使用。"},
{"index": 2, "question": "茶樓點心紙寫「蒸」同「煎」，係分辨乜？", "options": ["店舖所在樓層", "烹調方法", "食物售出日期", "客人數目"], "answer": 1, "explanation": "蒸靠蒸氣加熱，煎用鍋面加熱，係不同烹調方法。"},
{"index": 6, "question": "街坊話「去涼茶舖飲廿四味」，通常要買乜？", "options": ["二十四碗白飯", "二十四杯汽水", "一款傳統涼茶", "廿四塊糖"], "answer": 2, "explanation": "廿四味係傳統涼茶名稱，唔係要求買二十四份。此題唔涉及療效。"},
{"index": 11, "question": "招牌寫「修鞋配匙」，「配匙」主要提供咩服務？", "options": ["製作湯匙", "包裝茶匙", "售賣雪糕匙", "複製鎖匙"], "answer": 3, "explanation": "香港店舖所講嘅「配匙」一般係按樣複製鎖匙。"}];

export const HARD_EGG_QUESTIONS=[...EXPANDED_DAILY_EGG_QUESTIONS,
{"index": 11, "question": "香港「般咸道」係邊個英文街名？", "options": ["Bonham Road", "Bonham Strand", "Bonham Strand West", "Bowen Road"], "answer": 0, "explanation": "般咸道係 Bonham Road；文咸東街、西街分別係 Bonham Strand 及 Bonham Strand West。"},
{"index": 11, "question": "街牌「白加士街」英文係？", "options": ["Barker Road", "Parkes Street", "Baker Street", "Perkins Road"], "answer": 1, "explanation": "白加士街係佐敦一帶嘅 Parkes Street；白加道則係 Barker Road。"},
{"index": 11, "question": "「筲箕灣」正確英文地名係？", "options": ["Shek Kip Mei", "Sha Tau Kok", "Shau Kei Wan", "Sha Tin"], "answer": 2, "explanation": "筲箕灣係 Shau Kei Wan；其餘係石硤尾、沙頭角及沙田。"},
{"index": 11, "question": "香港仔嘅英文地名係？", "options": ["Stanley", "Repulse Bay", "Ap Lei Chau", "Aberdeen"], "answer": 3, "explanation": "Aberdeen 係香港仔；Stanley 係赤柱，Repulse Bay 係淺水灣，Ap Lei Chau 係鴨脷洲。"},
{"index": 11, "question": "港鐵「柯士甸」與「佐敦」嘅英文配對，邊組先啱？", "options": ["Austin／Jordan", "Jordan／Austin", "Admiralty／Jordan", "Austin／Olympic"], "answer": 0, "explanation": "柯士甸係 Austin，佐敦係 Jordan；金鐘係 Admiralty，奧運係 Olympic。"},
{"index": 11, "question": "按香港傳統斤両制，十二両相當於幾多斤？", "options": ["半斤", "四分三斤", "一斤", "一斤半"], "answer": 1, "explanation": "一斤十六両，所以十二両即十二除十六，等於四分三斤。"},
{"index": 11, "question": "香港時間比 UTC 快八小時。UTC 星期一 18:30，香港係幾時？", "options": ["星期一 10:30", "星期一 22:30", "星期二 02:30", "星期二 06:30"], "answer": 2, "explanation": "18:30 加八小時跨過午夜，成為星期二 02:30。香港現行時間不另加夏令時間。"},
{"index": 11, "question": "以下邊組站名同屬現時港鐵荃灣綫兩端終點？", "options": ["堅尼地城、柴灣", "屯門、烏溪沙", "黃埔、調景嶺", "荃灣、中環"], "answer": 3, "explanation": "荃灣綫兩端係荃灣同中環；其他配對分別屬港島綫、屯馬綫及觀塘綫。"},
{"index": 11, "question": "「花園街」同「花園道」分別主要位於邊兩個地方？", "options": ["旺角／中環一帶", "中環／旺角", "北角／屯門", "沙田／觀塘"], "answer": 0, "explanation": "花園街喺旺角一帶，花園道喺港島中環一帶，唔好只按兩個字相同就當同一條街。"},
{"index": 11, "question": "「九龍灣」同「九龍塘」站名嘅英文尾字分別係？", "options": ["Tong／Bay", "Bay／Tong", "Wan／Tau", "Kok／Bay"], "answer": 1, "explanation": "九龍灣係 Kowloon Bay，九龍塘係 Kowloon Tong。"},
{"index": 11, "question": "一張菜單寫「每位茶芥 $12，另加一服務費」。四人茶芥連一成服務費共幾多？", "options": ["$48", "$49.20", "$52.80", "$60"], "answer": 2, "explanation": "四人茶芥為 12×4=$48；一成服務費 $4.80，所以合共 $52.80。此題假設只計茶芥並按菜單加一。"},
{"index": 11, "question": "廣告寫「低至五折」，邊項可以單憑字面肯定？", "options": ["所有貨品都係五折", "所有貨品都平五成以上", "最貴貨品一定五折", "部分指定貨品最低可售原價五成"], "answer": 3, "explanation": "「低至」描述最低可達水平，唔等於所有貨品都適用。實際仍要看指定貨品及條款。"}];

export const HK_2026_EGG_QUESTIONS=[...HARD_EGG_QUESTIONS,
{"index": 2, "question": "啟德體育園主場館外牆嘅標誌性設計，採用邊款色彩效果？", "options": ["隨光線角度變化嘅幻彩紫藍色", "全紅磚仿唐樓牆面", "全透明純玻璃無遮蓋頂", "純黑白斑馬直間"], "answer": 0, "explanation": "啟德體育園主場館以「東方之珠」為靈感，外牆鋁板在不同日照角度下會呈現紫藍漸變色澤。"},
{"index": 6, "question": "西九文化區內專門展示當代視覺文化嘅大型博物館叫咩名？", "options": ["香港歷史博物館", "M+", "香港科學館", "茶具文物館"], "answer": 1, "explanation": "M+ 位於西九文化區海旁，是亞洲首間全球性當代視覺文化博物館。"},
{"index": 11, "question": "香港劍擊代表隊喺奧運個人花劍同重劍奪金，其中「劍神」張家朗出戰邊個劍種？", "options": ["佩劍", "重劍", "花劍", "雙手劍"], "answer": 2, "explanation": "張家朗在東京奧運及巴黎奧運男子個人花劍項目連續奪金。"},
{"index": 2, "question": "香港大牌檔常見「鑊氣」兩個字，通常係形容小炒邊種特色？", "options": ["炒菜完全唔開火", "用冰塊鎮住碟菜", "碟菜必須放涼先食", "猛火快炒帶出焦香熱辣口感"], "answer": 3, "explanation": "「鑊氣」形容猛火快炒出爐時帶住熱氣與微焦香氣，係港式小炒常見追求。"},
{"index": 6, "question": "去香港傳統街市買海鮮，檔主話「包蒸」定「清蒸」通常要問清楚；如果叫魚販「打鱗」，佢會幫你做乜？", "options": ["刮走魚身魚鱗", "將條魚切塊油炸", "幫條魚加冰塊", "量度條魚長度"], "answer": 0, "explanation": "「打鱗」係刮去魚身鱗片，方便返屋企直接清洗烹煮。"},
{"index": 11, "question": "港鐵東鐵綫延伸過海後，喺港島區增設嘅全新車站叫咩名？", "options": ["堅尼地城站", "會展站", "黃竹坑站", "香港大學站"], "answer": 1, "explanation": "東鐵綫過海段於 2022 年通車，於灣仔北新增會展站並以金鐘站為終點。"}];

export function eggQuestion(day, edition=1) {
  const days = day - EGG_START_DAY;
  if(edition>=6&&days>=0&&festivalForDay(day))return festivalForDay(day).egg;
  const questions=edition>=7?HK_2026_EGG_QUESTIONS:edition>=5?HARD_EGG_QUESTIONS:edition===4?EXPANDED_DAILY_EGG_QUESTIONS:edition===3?DAILY_EGG_QUESTIONS:edition===2?EXPANDED_EGG_QUESTIONS:EGG_QUESTIONS;
  const interval=edition>=3?EGG_INTERVAL:2;
  return days >= 0 && days % interval === 0 ? questions[days / interval % questions.length] : null;
}

export function offeredEgg(run) {
  if (run?.phase !== 'reveal' || run.outcome !== 'correct' || !run.dailyRewardsEnabled || run.eggAllowed === false || run.eggChoice != null) return null;
  const egg = eggQuestion(run.day,run.eggEdition);
  return egg?.index === run.index ? egg : null;
}

export function eggPrize(run) {
  const egg = eggQuestion(run.day,run.eggEdition);
  return run.dailyRewardsEnabled && run.eggAllowed !== false && egg && run.eggChoice === egg.answer ? EGG_PRIZE : 0;
}

// 維穩免死金牌: ranked payout stays at the insurance floor; the saved half-prize
// above that floor is credited to unranked dailyRewardTotal (normal mode only).
export function ferryShieldPrize(run) {
  if (run?.phase !== 'finished' || run.reason !== 'wrong' || run.doubleMode === true || !Number.isInteger(run.ferryShieldFrom)) return 0;
  const wrongAt = Math.max(-1, ...Object.keys(run.answers ?? {}).map(Number));
  return wrongAt >= run.ferryShieldFrom ? Math.max(0, Math.floor(earned(run.correct) / 2) - insurance(run.correct)) : 0;
}

export function dailyRewards(profile, run) {
  const attendanceStreak = profile.attendanceDay>=run.day?profile.attendanceStreak:Number.isInteger(profile.attendanceDay) && profile.attendanceDay === run.day - 1
    ? ((profile.attendanceStreak ?? 0) % ATTENDANCE_TARGET) + 1 : 1;
  const attendanceReward = profile.attendanceDay!==run.day && (profile.attendanceDay??-1)<run.day && attendanceStreak === ATTENDANCE_TARGET ? ATTENDANCE_PRIZE : 0;
  return {
    attendanceStreak,
    attendanceDay: Math.max(profile.attendanceDay??-1,run.day),
    attendanceReward,
    dailyRewardTotal: (profile.dailyRewardTotal ?? 0) + attendanceReward + eggPrize(run) + ferryShieldPrize(run)
  };
}

function baseExitQuote(run) {
  if (run.doubleMode === true && ['wrong','timeout'].includes(run.reason)) return '「孖寶（Double or Nothing）」挑戰今次清袋，學到嘅香港故事唔會歸零，下次再戰！';
  if (run.reason === 'wrong') {
    if (run.correct < 5) return '熱身題先跌一跌，當行快咗撞到閘機，下一轉再拍卡。';
    if (run.correct < 10) return '好彩有保險線兜住，杯凍檸茶仲叫得起。';
    return '上到咁高先跣一跣，起碼落返地仲有六萬蚊。';
  }
  if (run.reason === 'walk') {
    return run.payout >= 60000 ? '識時務者為俊傑，袋袋平安先至係大智慧。'
      : '識收手都係本事，茶餐廳叫嘢食都要睇荷包啦。';
  }
  return run.reason === 'timeout' ? '個鐘跑得快過尾班車，睇埋解析，下次早一站落車。' : '';
}

export function exitQuote(run){return [baseExitQuote(run),festivalForDay(run.day)?.quote].filter(Boolean).join(" ");}
