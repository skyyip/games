// Daily-only features use stable IDs. Each row keeps its canonical choice order for Firestore.
const source=(label,url)=>({label,url});
const words=word=>source('粵典 · '+word,'https://words.hk/zidin/'+encodeURIComponent(word));
const climate=source('香港天文台 · 香港的氣候','https://www.hko.gov.hk/tc/cis/climahk.htm');
const trails=source('漁護署 · 郊野公園遠足安全指引','https://www.afcd.gov.hk/tc_chi/country/cou_vis/cou_vis_gac/cou_wha_whe_sat.html');
const sayings=source('香港警務處 · 廣東話歇後語','https://www.police.gov.hk/offbeat/924/chi/h13.htm');

const photoImages={
 taxi:['./assets/find-hk-taxi-1.webp','./assets/find-hk-taxi-2.webp','./assets/find-hk-taxi-3.webp','./assets/find-hk-taxi-4.webp'],
 bun:['./assets/find-hk-bun-1.webp','./assets/find-hk-bun-2.webp','./assets/find-hk-bun-3.webp','./assets/find-hk-bun-4.webp'],
 minibus:['./assets/find-hk-minibus-1.webp','./assets/find-hk-minibus-2.webp','./assets/find-hk-minibus-3.webp','./assets/find-hk-minibus-4.webp'],
 trail:['./assets/find-hk-trail-1.webp','./assets/find-hk-trail-2.webp','./assets/find-hk-trail-3.webp','./assets/find-hk-trail-4.webp'],
 tart:['./assets/find-hk-tart-1.webp','./assets/find-hk-tart-2.webp','./assets/find-hk-tart-3.webp','./assets/find-hk-tart-4.webp'],
 crossing:['./assets/find-hk-crossing-2.webp','./assets/find-hk-crossing-1.webp','./assets/find-hk-crossing-3.webp','./assets/find-hk-crossing-4.webp'],
 tram:['./assets/find-hk-tram-1.webp','./assets/find-hk-tram-2.webp','./assets/find-hk-tram-3.webp','./assets/find-hk-tram-4.webp'],
 stop:['./assets/find-hk-stop-1.webp','./assets/find-hk-stop-2.webp','./assets/find-hk-stop-3.webp','./assets/find-hk-stop-4.webp'],
 pudding:['./assets/find-hk-pudding-1.webp','./assets/find-hk-pudding-2.webp','./assets/find-hk-pudding-3.webp','./assets/find-hk-pudding-4.webp']
};
function photo(id,pack,index,question,options,explanation,reference){
 return {id,index,tier:Math.floor(index/5)+1,category:'香港執相找碴',question,options,answer:0,explanation,source:reference,
  hint:'集中比較題目指定嘅位置。相片背景同其他細節唔計分。',choiceImages:photoImages[pack]};
}
function quiz(id,tier,category,question,options,answer,explanation,reference){
 const hints=['諗吓字面嘅畫面點樣用嚟形容情境。','留意對話前後，試吓用一句普普通通嘅說話重講。','從當季香港嘅天氣或節日習俗入手。','諗吓日常遇到呢個細節時，實際可以點用。'];
 const hint=hints[tier===3?3:tier===2?2:category.endsWith('歇後語')?0:1];
 return {id,tier,category,question,options,answer,explanation,source:reference,hint,textOnly:true,art:'lantern'};
}
export const PHOTO_QUESTIONS=[
 photo('ph01','taxi',2,'邊張先係真香港？留意市區的士車頭，邊款車牌底色先符合規定？',
  ['白底黑字','黃底黑字','淺藍底黑字','淺粉紅底黑字'],
  '香港汽車的前車牌是白底黑字，後車牌才是黃底黑字。四張合成相展示同一部的士的車頭。',
  source('運輸署 · 登記號碼展示規定（附表四）','https://www.td.gov.hk/filemanager/common/cap%20374e%20schedule%204%20eng.pdf')),
 photo('ph02','bun',6,'邊張先係真香港？水吧嗌「一個傳統菠蘿油」，邊碟先啱單？',
  ['夾一片厚牛油','夾一片菠蘿','夾橙色芝士','夾一片青瓜'],
  '菠蘿包得名自外層的裂紋。傳統菠蘿油是在菠蘿包夾一片厚牛油，咬落有冷熱對比。',
  source('香港旅遊發展局 · 金華冰廳','https://www.discoverhongkong.com/tc/place-to-go/travel.guide-kam-wah-cafe.html')),
 photo('ph03','minibus',11,'邊張先係真香港？街坊指住一部「專線小巴」，邊張的車頂顏色符合俗稱？',
  ['綠色車頂','紅色車頂','藍色車頂','黃色車頂'],
  '香港專線小巴一般叫綠色小巴或綠頂小巴，按指定路線營運。紅頂小巴屬另一類公共小巴。',
  source('運輸署 · 公共交通工具','https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_3_for_passengers/public_transport/index.html'))
];
export const COLLOQUIAL_QUESTIONS=[
 quiz('sp01',1,'街坊推理 · 歇後語','街坊望住枱上堆散晒嘅零件，話「老鼠拉龜」。「龜」後面接乜？',
  ['各有各路','冇掟埋手','走得摩打快','有尾冇頭'],1,'龜縮入殼，老鼠想拉都搵唔到位落手。街坊用來形容一件事唔知由邊度開始。',sayings),
 quiz('sp02',1,'街坊推理 · 歇後語','有人一再甩底，你話佢「生蟲拐杖」。下半句係？',
  ['行得正','企得硬','靠唔住','執得正'],2,'蛀壞嘅拐杖承受唔到重量，引申到一個人或一個承諾唔可靠。',sayings),
 quiz('sp03',1,'街坊推理 · 行話翻譯機','茶餐廳落單「凍檸水，走冰」。水吧應該點出？',
  ['一杯加檸檬嘅凍水，唔加冰','一杯熱檸水','加多一杯冰','走檸檬，照加冰'],0,'落單時「走」表示除去指定配料。「凍」仍然係飲品要求，走冰就係唔落冰。',words('走冰')),
 quiz('sp04',1,'街坊推理 · 行話翻譯機','紅頂小巴就快到街尾，乘客叫「前面有落，唔該」。司機聽到乜嘢要求？',
  ['有客準備上車','要開冷氣','請喺前面合適位置停車落客','要去總站先找錢'],2,'「有落」係提醒司機有乘客要落車。小巴仍要在容許地點安全停車。',
  source('運輸署 · 公共交通工具','https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_3_for_passengers/public_transport/index.html')),
 quiz('sp05',1,'街坊推理 · 一字多義','屋苑擺街坊市集，原定張枱到唔切，檔主話「大家執生啦」。呢度係叫大家點做？',
  ['執好所有攤位垃圾','取消活動','重新數袋錢','睇情況自己變通'],3,'「執生」可指遇到變化時自己諗辦法，亦可解照顧自己。同「執枱」嗰個「執」用法唔同。',words('執生')),
 quiz('sp06',1,'街坊推理 · 一字多義','阿姐話今晚唔出街，要留喺屋企「煲劇」。佢會做乜？',
  ['連續睇幾集劇集','開火煲湯','排練話劇','打電話逐個問劇情'],0,'「煲劇」指長時間一路睇劇集。「煲」喺生活口語入面可以用來形容持續做一件事。',words('煲劇')),
 quiz('sp07',1,'街坊推理 · 一字多義','搭巴士行錯線，朋友話「呢班車飛站，唔停我哋嗰個站」。呢度「飛」係咩意思？',
  ['站牌被風吹跌','更換車牌','略過該站','轉車去機場'],2,'「飛站」係略過車站。比起字面上飛起來，句入面「唔停」先係線索。',words('飛站')),
 quiz('sp08',1,'街坊推理 · 生活暗號','茶記午市爆滿，店員問「介唔介意搭枱？」佢問緊乜？',
  ['可唔可以幫手搬張枱','可唔可以同其他客人坐同一張枱','要唔要改做外賣','要唔要加一個餸'],1,'「搭枱」係同唔同一行嘅客人共用餐枱，唔等於一齊落單或埋單。',words('搭枱'))
];
const seasonQuestion=(id,label,question,options,answer,explanation,reference=climate)=>quiz(id,2,'香港四季 · '+label,question,options,answer,explanation,reference);
export const SOLSTICE_QUESTION=seasonQuestion('ss01','冬至','冬至返屋企做節，尾聲上咩甜品最貼近「團團圓圓」呢個意頭？',
   ['馬拉糕','紅豆冰','湯圓','菠蘿冰'],2,'冬至做節常見一家團聚開飯。圓形湯圓取團圓之意，各家菜式可以唔同。',
   source('米芝蓮指南 · 香港冬至餐桌','https://guide.michelin.com/mo/zh_HK/article/features/winter-solstice-in-hong-kong'));
// Meteorological seasons in order of the December-based quarter.
export const SEASON_QUESTIONS=[
 [
  seasonQuestion('ss02','冬','香港一輪強烈冬季季候風南下，街坊出門最應該留意咩變化？',
   ['氣溫下降，添件外套','突然進入雨季','日落變到深夜','全港濕度固定升到100%'],0,'香港冬季受偏北季候風影響，冷空氣南下時氣溫可以下降。實際風勢和氣溫要睇當日預報。'),
  seasonQuestion('ss09','冬','冬天吹乾燥嘅偏北風，衫晾咗半日已經乾，街坊搽多咗潤膚膏。邊個情況最合理？',
   ['冬季有時較乾燥，水分蒸發快','每逢冬季香港都非常潮濕','風一吹，相對濕度必定升到100%','洗衣水只會夏天蒸發'],0,'香港冬季經常較乾，尤其在乾冷氣流影響下。人體皮膚和晾起的衣物都會較容易失水。')
 ],
 [
  seasonQuestion('ss03','春','春日街坊話「回南天嚟喇」，朝早見到地磚出水。最合理嘅解釋係？',
   ['地磚遇暖自然造水','樓下開冷氣就一定漏水','牆入面嘅水管一定爆咗','暖濕空氣撞到較凍嘅地磚，水氣凝結'],3,'香港三、四月間中非常潮濕。當暖濕空氣接觸較冷表面，水汽可能凝結成水珠。'),
  seasonQuestion('ss04','春','春天維港吹來暖濕的海風，但海面仍較凍。等船時有機會遇到邊種現象？',
   ['海霧，能見度下降','海面結冰','維港變成乾河床','潮汐完全停止'],0,'暖濕空氣移到較冷海面上，有機會冷卻至形成海霧。春天海霧有時影響港內能見度。')
 ],
 [
  seasonQuestion('ss05','夏','打風嗰日，群組話「落波喇，八號改掛三號」。天文台嘅消息係邊樣？',
   ['全部天氣警告都取消','改發三號強風信號','改發三號暴雨警告','颱風一定已經消散'],1,'八號改為三號係降低熱帶氣旋警告級別，仍然有三號信號。是否適合外出要留意最新資訊。',
   source('香港天文台 · 各種風球信號','https://www.hko.gov.hk/tc/wservice/tsheet/pms/tc_signal.htm')),
  seasonQuestion('ss06','夏','夏天午後出門口，街坊話「又焗又似就嚟落雨」。呢句最貼近香港夏季邊個特徵？',
   ['常見乾燥清涼天氣','日間長期有霜','炎熱潮濕，陣雨雷暴較常見','幾乎無雨'],2,'香港夏季通常炎熱潮濕，多雨，亦較常遇上驟雨或雷暴。短程出門都可以先睇天氣預報。')
 ],
 [
  seasonQuestion('ss07','秋','街坊話「秋風起，食臘味」，想買返二兩煲飯。傳統上秋冬邊樣天氣對製作臘味最有利？',
   ['長期落大雨','朝朝起濃霧','炎熱又潮濕','較涼爽乾燥'],3,'秋冬偏乾的天氣有利傳統風乾臘味，所以街坊會將秋風同臘味聯想埋一齊。',
   source('非遺辦 · 發現非遺「秋風起，食臘味」','https://www.icho.hk/tc/web/icho/2026_fun_in_ich.html')),
  seasonQuestion('ss08','秋','秋涼行山，臨出門見到天清。邊項準備仍然有用？',
   ['帶飲用水，先查路線和回程時間','見晴天就跳過路線計劃','只帶一個空水樽','沿無標記山徑抄捷徑'],0,'秋天較清爽，但日照仍會變，行山仍要帶足水、選正式山徑，預留回程時間。',trails)
 ]
];
export const MICRO_QUESTIONS=[
 quiz('mc01',3,'冷門角落 · 山徑標距柱','麥理浩徑路邊有支寫住號碼的矮柱。有隊友扭親腳，柱上號碼最有咩用？',
  ['搵最近的小巴班次','辨認該處的植物品種','向救援人員報告所在位置','知道即時氣溫'],2,'漁護署在主要遠足徑設標距柱。遇到緊急情況，可以報出最近標距柱號碼，方便救援定位。',trails),
 quiz('mc02',3,'冷門角落 · 廟宇花窗','大坑蓮花宮牆上有帶透孔的「漏窗」。除咗裝飾，佢仲有邊個用途？',
  ['擋住所有日光','通風同採光','存放祭祀用品','量度室外風速'],1,'漏窗留有空隙，空氣和光線可以透入。從街上望過去，就會發現窗花同通風設計融為一體。',
  source('古物古蹟辦事處 · 歷史建築的窗戶','https://www.amo.gov.hk/tc/about-us/online-articles/20230202/index.html')),
 quiz('mc03',3,'冷門角落 · 老鋪鐵閘','古蹟辦記錄一間九龍城舊藥鋪改成咖啡店，門口仍有舊鐵閘。呢個細節最能讀到乜？',
  ['前身必定係警署','咖啡店醒目新裝的打卡招牌','窗外方向必定朝西','原有店面裝修的痕跡'],3,'店鋪改用途之後仍可保留鐵閘、百子櫃和招牌。望多眼門口，有時比只睇新餐牌更容易認出前身。',
  source('古物古蹟辦事處 · 九龍城戰前唐樓的故事','https://www.amo.gov.hk/tc/about-us/online-articles/20230504/index.html'))
];
const solarTerms=source('香港天文台 · 二十四節氣','https://www.hko.gov.hk/tc/gts/time/24solarterms.htm');
const wetland=source('漁護署 · 米埔內后海灣國際重要濕地','https://www.afcd.gov.hk/tc_chi/conservation/con_wet/con_wet_look/con_wet_look_gen/con_wet_look_gen.html');

const editionTwo={
  photos:[
   ...PHOTO_QUESTIONS,
   photo('ph04','trail',11,'邊張先係真香港？朋友話佢喺麥理浩徑第 015 號標距柱，邊張相的編號先對得上？',
    ['M015','W015','H015','L015'],
    '漁護署將呢支標距柱編為 M015。通報位置時要講埋前面嘅字母。四張圖都係 AI 生成嘅示意圖。',
    source('漁護署 · 麥理浩徑標距柱地圖座標','https://www.afcd.gov.hk/tc_chi/country/cou_wha/files/distance_posts_MacLehose.pdf')),
   photo('ph05','tart',6,'餅店師傅要拎傳統港式酥皮蛋撻出爐。比較四張嘅餡面，邊一款最符合呢款蛋撻？',
    ['平滑金黃色蛋餡','帶深色焦斑的蛋餡','帶一絲絲椰蓉的白餡','帶菠蘿粒的果醬餡'],
    '呢款港式蛋撻用酥皮盛蛋水烘熟，經典外觀係平滑金黃蛋餡。四張圖都係 AI 生成嘅示意圖。',
    source('非遺辦 · 解碼非遺美食','https://www.icho.hk/tc/web/icho/ICHxScience_Decoding_ICHFood.html'))
  ],
  colloquial:[
   ...COLLOQUIAL_QUESTIONS,
   quiz('sp09',1,'街坊推理 · 歇後語','教極朋友都明唔到新玩法，有人笑佢「牛皮燈籠」。下半句係？',
    ['照到好遠','點極唔明','一開就散','夠晒火喉'],1,'牛皮燈籠點極都照唔透，借「明」同時指光亮同明白。',sayings),
   quiz('sp10',1,'街坊推理 · 歇後語','打波同伴少少事就扯火，朋友話佢「炮仗頸」。下半句係？',
    ['冇聲冇氣','有風先郁','一點就著','一按即停'],2,'炮仗一點引線就著，借來形容一受刺激就發脾氣。',sayings),
   quiz('sp11',1,'街坊推理 · 行話翻譯機','街市乾貨檔教你用乾雪耳「先發水，後煲湯」。第一步要做乜？',
    ['浸水畀乾雪耳吸水變軟','用風筒吹乾','加糖煎成脆片','放入雪櫃急凍'],0,'乾貨「發水」係先浸水回軟、膨脹，之後再按食譜處理。',words('發水')),
   quiz('sp12',1,'街坊推理 · 行話翻譯機','茶餐廳客人食完叫「唔該埋單」，伙記接住應該做咩？',
    ['再加熱杯奶茶','攞張新餐牌','搬開隔籬張枱','核對賬單同收款'],3,'飲食場合講「埋單」就係結賬。留意前文係食完飯，同呢個詞喺其他場合嘅用法有別。',words('埋單')),
   quiz('sp13',1,'街坊推理 · 一字多義','入咗商場升降機，阿姨講「你篤地下嗰粒掣」。呢度「篤」係要點做？',
    ['叫管理處換掣','用手指按掣','用膠紙封住個掣','拎起地面塊板'],1,'用手指「篤」一下，就係朝指定位置按一下。句入面「粒掣」講清楚要按乜。',
    source('香港文匯報 · 粵語講呢啲','https://www.wenweipo.com/a/202509/09/AP68bf36c2e4b0370e50f7d9e3.html')),
   quiz('sp14',1,'街坊推理 · 生活暗號','同事最後一日返工，茶水間有盒寫住「散水餅」。通常係咩意思？',
    ['大掃除之後剩低嘅零食','慶祝自己第一日返工','離職同事請大家食嘅餅','提醒部門去買飲用水'],2,'「散水餅」係離職前最後返工日送畀同事食嘅餅，帶有道別意味。',words('散水餅'))
  ],
  seasons:[
   [
    ...SEASON_QUESTIONS[0],
    seasonQuestion('ss10','冬','冬朝去大帽山，草尖有薄薄白色冰晶，附近又冇落雪。最符合邊個現象？',
     ['結霜','下冰雹','乾雷暴','落雨後的泥漿'],0,'氣溫夠低時，空氣中的水汽可在冰冷物件表面形成冰晶。香港高地及新界北部冬季有時會結霜。',
     source('香港天文台 · 香港的結霜天氣','https://www.hko.gov.hk/tc/education/weather/meteorology-basics/00037-frost-in-hong-kong.html')),
    seasonQuestion('ss11','冬','冬日去米埔一帶睇雀，一位街坊話見到「黑臉琵鷺嚟過冬」。點解濕地對呢類候鳥咁重要？',
     ['人多方便佢哋搵零食','有高樓畀佢哋築巢','有泥灘水域等地方覓食同歇腳','濕地全年無水，容易行路'],2,'米埔及內后海灣的泥灘和淺水為候鳥提供食物，亦有休息地方。黑臉琵鷺會在這一帶度冬。',wetland)
   ],
   [
    ...SEASON_QUESTIONS[1],
    seasonQuestion('ss12','春','街坊計劃清明去拜山，翻開天文台年曆。清明係跟邊種規律排出來？',
     ['每年第一個星期日','太陽位置劃分出來的節氣','香港每日雨量平均數','農曆每月十四日'],1,'清明屬二十四節氣，按太陽在黃道上的位置計算，所以公曆日期每年相近。',solarTerms),
    seasonQuestion('ss13','春','四月想喺海旁坐一陣，出門前睇到附近有雷暴警告。邊種做法較穩陣？',
     ['喺海旁空曠位照等','匿入單棵高樹下面','改去有遮蔽嘅室內地方，留意警告','走到欄杆外面睇閃電'],2,'香港四月已可遇到雷暴。雷暴時應遠離空曠地方和水面，留意天文台警告。',
     source('香港天文台 · 雷暴警告','https://www.hko.gov.hk/tc/wservice/warning/thunder.htm'))
   ],
   [
    ...SEASON_QUESTIONS[2],
    seasonQuestion('ss14','夏','端午前後近住海旁，街坊問「會唔會撞正龍舟水？」呢個叫法通常指咩？',
     ['端午前後可出現的較多降雨','龍舟賽指定使用蒸餾水','冬季的海霧','每晚同一時間的漲潮'],0,'龍舟水是端午前後一帶雨水較多的俗稱。當日是否有雨、雨量多少，要睇天氣形勢。',
     source('香港天文台 · 端午節前的「龍舟水」','https://www.hko.gov.hk/tc/天氣隨筆/109535/端午節前的「龍舟水」')),
    seasonQuestion('ss15','夏','漁護署收錄嘅本地農場調查在六月錄到一種夏季果實，個殼紅紅、肉白白。係邊樣？',
     ['楊桃','柚子','柿','荔枝'],3,'荔枝有紅色果殼同白色果肉。本地植物調查在六月錄到荔枝，實際收成會受品種和天氣影響。',
     source('漁護署 · 本地農場植物調查','https://www.afcd.gov.hk/tc_chi/agriculture/sadf/files/SADF0024FR.pdf'))
   ],
   [
    ...SEASON_QUESTIONS[3],
    seasonQuestion('ss16','秋','年曆標住「霜降」，街坊話香港市區翌日一定有霜。邊個理解較準確？',
     ['霜降由新聞台按預報定日期','霜降係節氣，實際結霜要睇當地天氣','霜降代表香港已經發出霜凍警告','霜降只按農曆八月十五計'],1,'節氣反映季節推移。香港會否結霜仍取決於實際天氣，不能從節氣名稱判定。',
     source('香港天文台 · 節氣歌訣','https://www.hko.gov.hk/tc/天氣隨筆/101847/節氣歌訣')),
    seasonQuestion('ss17','秋','九月開學，有人話「已經入秋，香港唔使再留意熱帶氣旋」。呢句有咩問題？',
     ['入秋後香港只會有暴雪','全港氣溫必定跌到十度以下','熱帶氣旋影響香港的時段可延續至秋季','開學日之後天文台停止發警告'],2,'香港受熱帶氣旋影響較集中的時段包含九月，秋季仍可能有熱帶氣旋接近或影響香港。')
   ]
  ],
  micro:[
   ...MICRO_QUESTIONS,
   quiz('mc04',3,'冷門角落 · 階旁古燈','中環行過都爹利街石階，欄杆旁邊有四盞舊路燈。原本以咩作燃料？',
    ['煤氣','石油氣罐','蜂蠟燭','松木炭'],0,'都爹利街石階兩旁四盞是煤氣路燈，連同石階一併列為法定古蹟。',
    source('古物古蹟辦事處 · 都爹利街石階與煤氣路燈','https://www.amo.gov.hk/tc/heritage-trails/cw-trails/central/section-c/c34/index.html')),
   quiz('mc05',3,'冷門角落 · 老街地面','行中環砵典乍街，有人叫佢「石板街」。個花名係睇到邊樣街道細節得來？',
    ['樓頂有四塊石匾','路邊賣石磨豆腐','成條街由石塊鋪砌','商戶約定只用石招牌'],2,'街道原有的鋪路石塊正是「石板街」俗稱的由來。正式街名是砵典乍街。',
    source('古物古蹟辦事處 · 砵典乍街','https://www.amo.gov.hk/tc/heritage-trails/cw-trails/sheungwan/section-a/a3/index.html')),
   quiz('mc06',3,'冷門角落 · 騎上屋脊的故事','行過灣仔玉虛宮，抬頭望前殿屋脊，上面有精緻人物造型。古蹟辦記錄係咩裝飾？',
    ['木製路牌','現代 LED 立體字','玻璃霓虹燈管','石灣陶塑'],3,'玉虛宮又名北帝廟，前進正脊及墀頭飾有石灣陶塑，不少以中國民間故事為題材。',
    source('古物古蹟辦事處 · 灣仔玉虛宮','https://www.amo.gov.hk/tc/historic-buildings/monuments/hong-kong-island/monuments_122/index.html')),
   quiz('mc07',3,'冷門角落 · 濕地基圍','米埔泥灘旁見到有堤圍住嘅塘，資料寫住「基圍」。傳統上係咩用途？',
    ['接駁污水的城市渠道','借潮汐運作的蝦塘','鹹水泳池','存放遠洋貨櫃的船塢'],1,'傳統基圍是潮間帶蝦塘，靠塘基和閘門配合潮水運作。米埔內后海灣仍保留這類生產地景。',wetland)
  ]
};

const editionThree={
  photos:[
   ...editionTwo.photos,
   photo('ph06','crossing',2,'邊張先係真香港？只睇冇交通燈嗰種「斑馬線」嘅路面，邊張嘅油漆橫紋顏色啱？',
    ['白色橫紋','黃色橫紋','藍色橫紋','粉紅色橫紋'],
    '運輸署指斑馬線以黑白相間的條紋標示，黑色可由路面底色形成。旁邊嘅黃色閃燈同路面橫紋係兩樣設施。四張圖都係 AI 示意圖。',
    source('運輸署 · 斑馬線','https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_2_for_pedestrians/using_zebra_crossings/')),
   photo('ph07','tram',11,'邊張先係真香港？望吓傳統港島雙層電車嘅車頂，邊張見到平日用嚟接駁架空電線嗰種裝置？',
    ['一支斜伸的集電桿','菱形集電弓','平貼車頂的太陽能板','兩支電視接收天線'],
    '港島傳統電車靠車頂嘅集電桿接觸架空電線攞電。四張圖都係 AI 示意圖，留意嘅係車頂接電裝置。',
    source('運輸署 · 香港電車供電資料','https://www.td.gov.hk/mini_site/atd/2025/en/section5-12.html'))
  ],
  colloquial:[
   ...editionTwo.colloquial,
   quiz('sp15',1,'街坊推理 · 歇後語','街坊叫人唔好阻住條通道，自己又擺滿紙箱。有人話佢係「盲公竹」。下半句係？',
    ['督人唔督己','一敲就散','行先有着數','越磨越直'],0,'「盲公竹」即手杖，「督人唔督己」借督促來取笑只要求別人、自己又做唔到嘅人。',sayings),
   quiz('sp16',1,'街坊推理 · 歇後語','交貨時間逼到埋身，有人仲話「慢慢嚟」。朋友一句「水浸眼眉」，下一句係？',
    ['見好就收','唔知死','等水退先','各有各路'],1,'水都浸到眼眉，件事已經好緊急。「唔知死」話當事人仲未察覺事情有幾嚴重。',sayings),
   quiz('sp17',1,'街坊推理 · 歇後語','街坊核對互助會嘅出入數，話盤數好齊全，似個「密底算盤」。下半句係？',
    ['多一粒珠','撳住先算','有去冇回','無罅漏'],3,'密底就冇窿罅，借來形容做得周密，冇疏漏。',sayings),
   quiz('sp18',1,'街坊推理 · 行話翻譯機','老餅家貼出「年廿九收爐，初四啟市」。年廿九之後會點？',
    ['只暫停賣熱食','把焗爐交畀另一間鋪','休農曆新年假，初四再開','照常開鋪但改用電爐'],2,'鋪頭講「收爐」，在這個農曆年情境係指收工放新年假，「啟市」就係恢復營業。',words('收爐')),
   quiz('sp19',1,'街坊推理 · 行話翻譯機','乘客去列車站詢問處話「我買錯張飛，想補飛」。佢需要辦理咩事？',
    ['補買車票或補回票價差額','寄存張車票','將車票換成登機證','預訂下個星期嘅班次'],0,'車務語境入面「飛」即係票。「補飛」可指上車後補買票，亦可指補回未付足嘅車費。',words('補飛')),
   quiz('sp20',1,'街坊推理 · 生活暗號','街市出面有條人龍兜咗兩個彎。阿媽話「打晒蛇餅喇」。佢見到乜？',
    ['檔主開枱搓餅','攤檔開始賣蛇羹','人群排成彎彎曲曲嘅長龍','路口有人表演舞蛇'],2,'隊伍太長要兜彎，好似條蛇盤起身，所以叫「打蛇餅」。',words('打蛇餅')),
   quiz('sp21',1,'街坊推理 · 一字多義','朋友準備交設計圖，話「今晚又要開夜車」。佢講緊乜？',
    ['搭尾班車去見客','安排夜更司機','去車房通宵整車','捱夜趕工'],3,'「開夜車」可以指夜晚繼續做嘢或者溫書。在交圖呢個語境，意思係捱夜趕工。',words('開夜車')),
   quiz('sp22',1,'街坊推理 · 一字多義','茶餐廳新伙記問「今個月幾時出糧？」佢最想知道乜？',
    ['廚房幾時送員工餐','幾時收到人工','幾時有新米送到','幾時推出新午餐'],1,'香港口語講「出糧」，可以指僱主發工資，亦可以從員工角度講幾時收到人工。',words('出糧'))
  ],
  seasons:[
   [
    ...editionTwo.seasons[0],
    seasonQuestion('ss18','冬','一月買餸，街市日曆寫「小寒」。按節氣次序，下一個係邊個？',
     ['小雪','冬至','大寒','立春'],2,'冬至之後到小寒，再到大寒。立春排喺大寒後面。呢個次序由節氣本身決定。',solarTerms),
    seasonQuestion('ss19','冬','寒潮到港，天文台提到「東北季候風」。「東北」通常指風吹向邊度，定由邊度吹來？',
     ['由偏東至偏北方向吹來','一定吹向正東北方','只喺香港東北區出現','由海底向上吹'],0,'風向用風吹來的方向命名。冬季季候風通常由東至北的方向抵達華南，所以又稱東北季候風。',
     source('香港天文台 · 為甚麼冬季季候風又稱東北季候風','https://www.hko.gov.hk/tc/education/weather/monsoons/00068-why-the-winter-monsoon-in-hong-kong-is-generally-called-the-northeast-monsoon.html'))
   ],
   [
    ...editionTwo.seasons[1],
    seasonQuestion('ss20','春','四月尾打開日曆，想搵春季最後一個節氣，亦即立夏之前嗰個。邊格先啱？',
     ['雨水','春分','清明','穀雨'],3,'春分過後依次係清明、穀雨、立夏。按節氣劃分，穀雨是春季最後一個節氣。',solarTerms),
    seasonQuestion('ss21','春','春天行紅花嶺，見到山邊開滿紅花。漁護署話邊種花也畫在郊野公園標誌上？',
     ['木棉','紅杜鵑','紫荊','朱槿'],1,'紅杜鵑春天喺紅花嶺盛開，亦和大草鶯一起出現在郊野公園標誌上。',
     source('漁護署 · 紅花嶺郊野公園','https://www.afcd.gov.hk/tc_chi/country/cou_vis/cou_vis_cou/cou_vis_cou_rn/cou_vis_cou_rn.html'))
   ],
   [
    ...editionTwo.seasons[2],
    seasonQuestion('ss22','夏','夏至收工行到海旁，仲有光影相。香港夏至前後，日出至日落嘅時間通常點樣？',
     ['接近全年最短','同全年平均一樣','接近全年最長','一定剛好十二小時'],2,'北半球夏至的白晝是一年中最長。呢度計由日出到日落，唔係睇邊日最熱。',solarTerms),
    seasonQuestion('ss23','夏','盛夏海旁有風，吹到唔覺熱。邊項資料可以直接比較陽光紫外線嘅強度？',
     ['紫外線指數','體感溫度','平均風速','相對濕度'],0,'紫外線指數用來表示日光中的紫外線強度。即使有風吹到涼爽，紫外線仍然可以好強。',
     source('香港天文台 · 紫外線資訊','https://www.hko.gov.hk/tc/wxinfo/uvinfo/uvinfo.html'))
   ],
   [
    ...editionTwo.seasons[3],
    seasonQuestion('ss24','秋','深秋去大帽山，見到山坡一片金黃，細長花穗跟風搖。漁護署的季節推介講緊邊種植物？',
     ['茶樹','禾雀花','狗牙花','芒草'],3,'大帽山十月至十二月有大片芒草，秋冬可以見到金黃花穗。沿正式山徑都可以望到，留喺徑上便可。',
     source('漁護署 · 郊野公園及遠足山徑','https://enjoyleisure.afcd.gov.hk/zh-HK/thematic-experiences/country-parks-and-hiking-trails')),
    seasonQuestion('ss25','秋','街坊約中秋賞月，有人話「農曆八月十五一定係月亮最圓嗰一刻」。邊個講法最準確？',
     ['滿月一定在八月十四','滿月可以在中秋翌日或其他相近時間','清晨永遠冇滿月','中秋一定見唔到滿月'],1,'中秋節按農曆日期過，滿月就有實際天文時刻。天文台的 2026 年賞月資料便列出滿月在中秋翌日凌晨。',
     source('香港天文台 · 2026 年中秋節賞月錦囊','https://www.hko.gov.hk/en/Press-Releases/110730/Moon-watching-tips-for-Mid-Autumn-Festival-2026'))
   ]
  ],
  micro:[
   ...editionTwo.micro,
   quiz('mc08',3,'冷門角落 · 南門石額','喺九龍寨城南門遺址望住兩塊出土石額，除咗「南門」，另一塊刻住乜？',
    ['九龍寨城','龍津石橋','衙門公所','啟德水道'],0,'考古在南門原址發現刻有「南門」及「九龍寨城」的兩塊石額，與城門地基一同留下城寨早期的線索。',
    source('古物古蹟辦事處 · 九龍寨城南門遺蹟','https://www.amo.gov.hk/tc/historic-buildings/monuments/kowloon/monuments_62/index.html')),
   quiz('mc09',3,'冷門角落 · 廟內鐵鐘','大澳楊侯古廟有口刻住康熙三十八年嘅鐵鐘。呢行年份主要幫古蹟研究做咩？',
    ['推算每天潮水時間','認出工匠當時住邊條村','確認古廟每一部分都同年建成','推斷古廟可能喺嗰年或更早已經存在'],3,'鐘上的鑄造年份係 1699 年。古蹟辦以此推斷廟宇可能在 1699 年或更早已存在。',
    source('古物古蹟辦事處 · 大澳楊侯古廟','https://www.amo.gov.hk/tc/historic-buildings/monuments/outlying-islands/monuments_117/index.html')),
   quiz('mc10',3,'冷門角落 · 戲院正門','經過油麻地戲院，抬頭望正立面同山牆。古蹟辦用邊種建築風格形容呢兩個部分？',
    ['羅曼式','裝飾藝術主義','後現代高科技風格','巴洛克式'],1,'油麻地戲院的正立面和山牆帶有裝飾藝術主義風格，而中式屋頂則是另一個值得留意的構件。',
    source('古物古蹟辦事處 · 油麻地戲院保育紀錄','https://www.amo.gov.hk/filemanager/amo/common/form/newsletter_201304.pdf')),
   quiz('mc11',3,'冷門角落 · 廟群走廊','油麻地天后古廟旁邊仲有幾座舊建築。古蹟辦話五座建築原本靠咩相連？',
    ['地下隧道','屋頂天橋','互通嘅走廊','臨街石級平台'],2,'廟宇建築群有五座傳統中式建築，以互通走廊連接。走廊是辨認整組佈局的一個線索。',
    source('古物古蹟辦事處 · 油麻地天后古廟及其鄰接建築物','https://www.amo.gov.hk/tc/heritage-trails/greater-bay-area-education-trail/theme-b/tin-hau-temple-and-adjoining-buildings/index.html')),
   quiz('mc12',3,'冷門角落 · 港大紅磚平房','喺港大百周年校園搵舊西區抽水站宿舍，邊個外觀認得出原有嘅工人宿舍？',
    ['單層紅磚建築','兩層花崗石西式平房','四層玻璃幕牆建築','灰色外牆配圓形塔頂'],0,'原工人宿舍是單層紅磚建築。附近的兩層花崗石平房則是原來的高級職員宿舍。',
    source('古物古蹟辦事處 · 西區抽水站、濾水廠及職員宿舍','https://www.amo.gov.hk/tc/heritage-trails/cw-trails/western/section-b/b11/index.html')),
   quiz('mc13',3,'冷門角落 · 街市石拱','上環西港城外牆係紅磚砌嘅。行近正門，頭頂個大拱用咩材料砌成？',
    ['紅磚','鑄鐵','青磚','花崗石'],3,'舊上環街市北座用紅磚砌外牆，但拱頂正門以花崗石砌成。行近少少，兩種材料好易分辨。',
    source('民政事務總署 · 西港城','https://www.gohk.gov.hk/tc/spots/spot_detail.php?spot=Western+Market'))
  ]
};
const birds=source('漁護署 · 香港的鳥類','https://www.afcd.gov.hk/tc_chi/conservation/hkbiodiversity/speciesgroup/speciesgroup_birds.html');
export const DAILY_FEATURE_EDITION=4;
// A round uses the same edition for all 15 questions, including after resuming.
export const DAILY_FEATURE_BANKS={
 1:{photos:PHOTO_QUESTIONS,colloquial:COLLOQUIAL_QUESTIONS,seasons:SEASON_QUESTIONS,micro:MICRO_QUESTIONS},
 2:editionTwo,
 3:editionThree,
 4:{
  photos:[
   ...editionThree.photos,
   photo('ph08','stop',2,'邊張先係真香港？只比較紅色「停止」牌嘅外形，邊一款符合香港道路嘅固定標誌？',
    ['八角形','圓形','三角形','正方形'],
    '香港固定「停止」標誌係紅色八角形，牌面有「STOP 停」字樣。四張都係 AI 示意圖，呢題只比較輪廓。',
    source('運輸署 · 標誌系統','https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_8_the_language_of_the_road/the_signing_system_/')),
   photo('ph09','pudding',6,'邊張先係真香港？街坊要一件用小砵蒸熟、倒扣出嚟嘅傳統黃糖砵仔糕。比較四件小食嘅外形同質地，邊件先啱？',
    ['有紅豆、邊沿微斜嘅蒸糕','表面有焦糖汁嘅蛋布甸','切面有氣孔嘅海綿蛋糕','夾有菠蘿粒嘅透明啫喱'],
    '砵仔糕用小砵盛米漿蒸熟，倒扣後保留砵嘅弧形。黃糖版本常配紅豆。四張都係 AI 示意圖。',
    source('香港大學學生文化項目 · 懷舊紅豆砵仔糕','https://learning.hku.hk/ccch9051/group-21/items/show/21'))
  ],
  colloquial:[
   ...editionThree.colloquial,
   quiz('sp23',1,'街坊推理 · 歇後語','幾個人排足半日，輪到先知飛賣晒。有人話「竹籃打水」。下半句係？',
    ['一路順風','有入冇出','一場空','半桶水'],2,'竹籃有空隙，舀到嘅水會漏走。「一場空」形容花咗工夫，最後乜都攞唔到。',
    source('香港警務處 · 歇後語','https://www.police.gov.hk/offbeat/777/chi/f05.htm')),
   quiz('sp24',1,'街坊推理 · 歇後語','街坊喺群組越催人交相，越少人覆。有人笑話「亞崩叫狗」。下半句係？',
    ['越叫越走','一叫即到','隔籬有人','守到天光'],0,'「亞崩叫狗，越叫越走」借召喚嘅反效果，形容愈催愈唔成事。',sayings),
   quiz('sp25',1,'街坊推理 · 歇後語','朋友形容一件嘢好似「濕水欖核」，一揸就滑向兩端。下半句係？',
    ['一面倒','兩頭揈','咬唔入','兩頭標'],3,'濕咗嘅欖核好滑，按住中間容易向兩頭彈出。「標」喺句入面有突然衝出去嘅意思。',sayings),
   quiz('sp26',1,'街坊推理 · 行話翻譯機','檔主想為聽朝開檔預備多啲細面額現金，叫伙記「攞張大紙去唱錢」。伙記要做乜？',
    ['記低紙幣編號','換成較細面額嘅紙幣或硬幣','存入戶口做定期','去另一檔買貨'],1,'「唱錢」可指兌換現金面額。呢個情境係想換多啲細銀，方便開檔找錢。',words('唱錢')),
   quiz('sp27',1,'街坊推理 · 一字多義','兩邊傾緊街坊活動點安排，其中一方突然「落閘」。呢度指乜？',
    ['拒絕繼續商議','將會議推遲一個鐘','關掉會議室嘅燈','請大家出去拉鐵閘'],0,'「落閘」可以真係拉低鐵閘，亦可以比喻拒絕再傾。對話提到安排同雙方，線索在談判語境。',words('落閘')),
   quiz('sp28',1,'街坊推理 · 生活暗號','街坊話佢逢星期日下午都喺公園棋檔「打躉」。估吓佢平時做乜？',
    ['到場即刻走','開工打樁','長時間留喺嗰度','替人搬石凳'],2,'「打躉」喺口語可以指長時間留喺一個地方。呢度形容佢慣常在棋檔逗留。',words('打躉')),
   quiz('sp29',1,'街坊推理 · 行話翻譯機','街市檔主問「張單係 35 蚊，收咗 50 蚊，你找咗畀佢未？」伙記仲要做乜？',
    ['問客人姓乜','去庫房搵貨','叫客人再畀 15 蚊','把多收的 15 蚊畀返客人'],3,'廣東話「找」喺收銀語境係畀返差額。收 50 蚊、應收 35 蚊，就要找 15 蚊。',words('找')),
   quiz('sp30',1,'街坊推理 · 一字多義','放學鐘未響，有同學問「幾時先落堂？」佢問緊乜？',
    ['幾時下樓去禮堂','呢一節課幾時完','幾時開始下一節課','幾時要交功課'],1,'「落堂」係一節課堂結束。「落」喺呢個搭配入面，唔一定涉及行落樓。',words('落堂'))
  ],
  seasons:[
   [
    ...editionThree.seasons[0],
    seasonQuestion('ss26','冬','冬天去山邊散步，見到一種白花中央有成團黃色花蕊。邊種本地山茶科樹木有呢個特徵？',
     ['紫荊','大頭茶','木棉','紅杜鵑'],1,'大頭茶冬天開花時，白色花瓣包住金黃色花蕊。遠睇似隻太陽蛋，係郊野認樹嘅一個線索。',
     source('發展局 · 樹木標籤：大頭茶','https://www.greening.gov.hk/tc/community-outreach/qrcode-tree-labels/index_id_164.html')),
    seasonQuestion('ss27','冬','天文台發出寒冷天氣警告，街坊群組有人以為係講「會落霜」。警告主要提醒咩？',
     ['山上一定落雪','新界所有路面都會結冰','全港要停課','普遍寒冷，市民要留意保暖'],3,'寒冷天氣警告針對普遍寒冷對健康的影響。霜凍另有警告，兩者預報的現象不同。',
     source('香港天文台 · 寒冷及酷熱天氣警告','https://www.hko.gov.hk/tc/wservice/warning/coldhot.htm'))
   ],
   [
    ...editionThree.seasons[1],
    seasonQuestion('ss28','春','街坊話「驚蟄一定會打今年第一聲雷」。香港天文台翻查歷年記錄，有咩發現？',
     ['春雷會隨天氣變化，未必喺驚蟄嗰日出現','每年都準時喺驚蟄午夜打雷','香港所有區同時響第一聲雷','驚蟄當日過後就唔會再有雷暴'],0,
     '驚蟄和春雷有傳統聯繫，但天文台翻查 1971 至 2020 年，發現驚蟄當日只有三次曾發雷暴警告。實際有冇雷暴，要睇當日天氣。',
     source('香港天文台 · 初雷與驚蟄','https://www.hko.gov.hk/tc/天氣隨筆/105928/初雷與驚蟄')),
    seasonQuestion('ss29','春','春日暖和，想跟漁護署建議去鳳園一帶睇蝴蝶。邊個時段較適合？',
     ['午夜前後','凌晨四至六點','朝早九至十一點','日落之後'],2,'漁護署指春夏暖日，早上九至十一點和下午二至四點較適合觀蝶。遇到大雨，蝴蝶通常會躲避。',
     source('漁護署 · 香港的蝴蝶','https://www.afcd.gov.hk/tc_chi/conservation/hkbiodiversity/speciesgroup/speciesgroup_butterflies.html'))
   ],
   [
    ...editionThree.seasons[2],
    seasonQuestion('ss30','夏','夏天望向香港東面水域，漁護署記錄咗褐翅燕鷗等鳥類在邊種地方繁殖？',
     ['鬧市行人天橋底','少人到訪嘅小島','山頂公園草坪','維港渡輪船艙'],1,'漁護署記錄褐翅燕鷗、粉紅燕鷗和黑枕燕鷗會喺香港東面少人到訪嘅小島繁殖。',birds),
    seasonQuestion('ss31','夏','入夏之後，街坊話返工袋定把遮，成日都用得着。按天文台氣候資料，五月至九月約佔香港全年雨量幾多？',
     ['兩成','四成','六成','八成'],3,'天文台指香港約八成雨量集中在五月至九月。係長期氣候平均，實際每年雨量有變化。'),
   ],
   [
    ...editionThree.seasons[3],
    seasonQuestion('ss32','秋','秋天喺米埔見到一批只停留一陣、之後再向南飛嘅雀鳥。按在香港逗留的方式，通常叫咩？',
     ['過境遷徙鳥（旅鳥）','全年留鳥','夏候鳥','剛離巢的幼鳥'],0,'有啲雀鳥路經香港時會短暫停留覓食和歇腳，再飛往另一地。秋季南飛途中見到的這類鳥，屬於過境遷徙鳥。',birds),
    seasonQuestion('ss33','秋','重陽節街坊話「今日去登高」，呢個傳統習俗實際係做咩？',
     ['去海旁睇龍舟','到花市買年花','上山或到高處','半夜掛天燈'],2,'重陽有登高風俗，香港亦有掃墓祭祖嘅習慣。「登高」本身指到高處。',
     source('香港年報 · 宗教和風俗','https://www.yearbook.gov.hk/2019/tc/pdf/C21.pdf'))
   ]
  ],
  micro:[
   ...editionThree.micro,
   quiz('mc14',3,'冷門角落 · 古塔窗口','喺屏山聚星樓抬頭望，由中層拱形開口再望上一層。最上層嘅開口係咩形狀？',
    ['方形','半月形','長三角形','圓形'],3,'古蹟辦記錄聚星樓中層設拱形口、最上層設圓形口。由下往上比較，每層有唔同嘅細節。',
    source('古物古蹟辦事處 · 聚星樓','https://www.amo.gov.hk/tc/heritage-trails/greater-bay-area-education-trail/theme-a/tsui-sing-lau-pagoda/index.html')),
   quiz('mc15',3,'冷門角落 · 府第兩翼','新田大夫第嘅東翼同西翼用途唔同。按古蹟辦記錄，花廳同內院喺邊一側？',
    ['東翼','西翼','只有正門前地','兩翼都係廚房'],0,'大夫第東翼設花廳和內院。西翼以長廊相隔，設有廚房、偏廳和廁所。',
    source('古物古蹟辦事處 · 大夫第','https://www.amo.gov.hk/tc/historic-buildings/monuments/new-territories/monuments_32/index.html')),
   quiz('mc16',3,'冷門角落 · 廟旁山牆','去堅尼地城魯班先師廟，視線移去屋頂兩側嘅山牆。古蹟辦用咩名形容呢款少見造型？',
    ['羅馬拱券','一字排樓','五岳朝天','魚鱗疊頂'],2,'古蹟辦指廟嘅兩側有罕見的「五岳朝天」式山牆。由側面望，再同正面嘅屋脊裝飾比較會更易辨認。',
    source('古物古蹟辦事處 · 魯班先師廟','https://www.amo.gov.hk/tc/heritage-trails/cw-trails/western/section-b/b25/index.html')),
   quiz('mc17',3,'冷門角落 · 舊牛棚紅磚','行入馬頭角牛棚藝術村，見到保留下來嘅舊平房。呢組建築最明顯用咩物料砌外牆？',
    ['玻璃磚','紅磚','灰色石板','不鏽鋼板'],1,'牛棚藝術村保留前馬頭角牲畜檢疫站的紅磚建築群。舊外牆同新用途，可以在同一條路上見到。',
    source('古物古蹟辦事處 · 牛棚藝術村與牛棚藝術公園','https://www.amo.gov.hk/tc/about-us/online-articles/20231026/index.html')),
   quiz('mc18',3,'冷門角落 · 牌樓題字','沿路行去屯門青山禪院，抬頭望入口一座牌樓。「香海」後面係邊兩個字？',
    ['雲門','勝境','東來','名山'],3,'入口牌樓上題有「香海名山」四字。認住題字，可以分辨沿途唔同牌坊。',
    source('古物諮詢委員會 · 青山禪院牌樓','https://www.aab.gov.hk/filemanager/aab/common/historicbuilding/cn/10_Appraisal_Chin.pdf')),
   quiz('mc19',3,'冷門角落 · 書室通道','行屏山文物徑，望到清暑軒二樓有通道接駁隔籬。相連嗰座係邊度？',
    ['覲廷書室','屏山鄧氏宗祠','聚星樓','舊屏山警署'],0,'清暑軒係一座獨立的兩層曲尺形建築。古蹟辦記錄，二樓設有通道接通覲廷書室。',
    source('古物古蹟辦事處 · 清暑軒','https://www.amo.gov.hk/tc/heritage-trails/ping-shan-heritage-trail/ching-shu-hin/index.html'))
  ]
 }
};
const current=DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION];
export const DAILY_FEATURE_QUESTIONS=[...current.photos,...current.colloquial,...current.seasons.flat(),SOLSTICE_QUESTION,...current.micro];

export function dailyFeatureQuestion(day,index,edition=1){
 const {photos,colloquial,seasons,micro}=DAILY_FEATURE_BANKS[edition];
 if(day%3===2){
  const photo=photos[Math.floor(day/3)%photos.length];
  if(index===photo.index)return photo;
 }
 if(index===3&&day%2===0)return colloquial[Math.floor(day/2)%colloquial.length];
 if(index===7&&day%4===0){
  const date=new Date(day*86400000),month=date.getUTCMonth()+1;
  if(month===12&&date.getUTCDate()>=20&&date.getUTCDate()<=23)return SOLSTICE_QUESTION;
  const season=seasons[Math.floor(month%12/3)];
  return season[Math.floor(day/4)%season.length];
 }
 if(index===12&&day%3===1)return micro[Math.floor(day/3)%micro.length];
 return null;
}
