// Daily-only features use stable IDs. Each row keeps its canonical choice order for Firestore.
const source=(label,url)=>({label,url});
const words=word=>source('粵典 · '+word,'https://words.hk/zidin/'+encodeURIComponent(word));
const climate=source('香港天文台 · 香港的氣候','https://www.hko.gov.hk/tc/cis/climahk.htm');
const trails=source('漁護署 · 郊野公園遠足安全指引','https://www.afcd.gov.hk/tc_chi/country/cou_vis/cou_vis_gac/cou_wha_whe_sat.html');
const sayings=source('香港警務處 · 廣東話歇後語','https://www.police.gov.hk/offbeat/924/chi/h13.htm');

const photoImages={
 taxi:['./assets/find-hk-taxi-1.webp','./assets/find-hk-taxi-2.webp','./assets/find-hk-taxi-3.webp','./assets/find-hk-taxi-4.webp'],
 bun:['./assets/find-hk-bun-1.webp','./assets/find-hk-bun-2.webp','./assets/find-hk-bun-3.webp','./assets/find-hk-bun-4.webp'],
 minibus:['./assets/find-hk-minibus-1.webp','./assets/find-hk-minibus-2.webp','./assets/find-hk-minibus-3.webp','./assets/find-hk-minibus-4.webp']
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
export const DAILY_FEATURE_QUESTIONS=[...PHOTO_QUESTIONS,...COLLOQUIAL_QUESTIONS,...SEASON_QUESTIONS.flat(),SOLSTICE_QUESTION,...MICRO_QUESTIONS];

export function dailyFeatureQuestion(day,index){
 if(day%3===2){
  const photo=PHOTO_QUESTIONS[Math.floor(day/3)%PHOTO_QUESTIONS.length];
  if(index===photo.index)return photo;
 }
 if(index===3&&day%2===0)return COLLOQUIAL_QUESTIONS[Math.floor(day/2)%COLLOQUIAL_QUESTIONS.length];
 if(index===7&&day%4===0){
  const date=new Date(day*86400000),month=date.getUTCMonth()+1;
  if(month===12&&date.getUTCDate()>=20&&date.getUTCDate()<=23)return SOLSTICE_QUESTION;
  const season=SEASON_QUESTIONS[Math.floor(month%12/3)];
  return season[Math.floor(day/4)%season.length];
 }
 if(index===12&&day%3===1)return MICRO_QUESTIONS[Math.floor(day/3)%MICRO_QUESTIONS.length];
 return null;
}
