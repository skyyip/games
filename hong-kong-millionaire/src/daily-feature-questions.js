// Daily-only features use stable IDs. Each row keeps its canonical choice order for Firestore.
const source=(label,url)=>({label,url});
const words=word=>source('粵典 · '+word,'https://words.hk/zidin/'+encodeURIComponent(word));
const climate=source('香港天文台 · 香港的氣候','https://www.hko.gov.hk/tc/cis/climahk.htm');
const trails=source('漁護署 · 郊野公園遠足安全指引','https://www.afcd.gov.hk/tc_chi/country/cou_vis/cou_vis_gac/cou_wha_whe_sat.html');
const sayings=source('香港警務處 · 廣東話歇後語','https://www.police.gov.hk/offbeat/924/chi/h13.htm');

const photoImages={
 murray:['./assets/find-hk-murray-1.webp','./assets/find-hk-murray-2.webp','./assets/find-hk-murray-3.webp','./assets/find-hk-murray-4.webp'],
 pavilion:['./assets/find-hk-pavilion-1.webp','./assets/find-hk-pavilion-2.webp','./assets/find-hk-pavilion-3.webp','./assets/find-hk-pavilion-4.webp'],
 tombolo:['./assets/find-hk-tombolo-1.webp','./assets/find-hk-tombolo-2.webp','./assets/find-hk-tombolo-3.webp','./assets/find-hk-tombolo-4.webp'],
 columns:['./assets/find-hk-columns-1.webp','./assets/find-hk-columns-2.webp','./assets/find-hk-columns-3.webp','./assets/find-hk-columns-4.webp'],
 buddha:['./assets/find-hk-buddha-1.webp','./assets/find-hk-buddha-2.webp','./assets/find-hk-buddha-3.webp','./assets/find-hk-buddha-4.webp'],
 fortune:['./assets/find-hk-fortune-1.webp','./assets/find-hk-fortune-2.webp','./assets/find-hk-fortune-3.webp','./assets/find-hk-fortune-4.webp'],
 yaugok:['./assets/find-hk-yaugok-1.webp','./assets/find-hk-yaugok-2.webp','./assets/find-hk-yaugok-3.webp','./assets/find-hk-yaugok-4.webp'],
 whitecake:['./assets/find-hk-whitecake-1.webp','./assets/find-hk-whitecake-2.webp','./assets/find-hk-whitecake-3.webp','./assets/find-hk-whitecake-4.webp'],
 sugarpuff:['./assets/find-hk-sugarpuff-1.webp','./assets/find-hk-sugarpuff-2.webp','./assets/find-hk-sugarpuff-3.webp','./assets/find-hk-sugarpuff-4.webp'],
 chickenbiscuit:['./assets/find-hk-chickenbiscuit-1.webp','./assets/find-hk-chickenbiscuit-2.webp','./assets/find-hk-chickenbiscuit-3.webp','./assets/find-hk-chickenbiscuit-4.webp'],

 rwb:['./assets/find-hk-rwb-1.webp','./assets/find-hk-rwb-2.webp','./assets/find-hk-rwb-3.webp','./assets/find-hk-rwb-4.webp'],
 bamboo:['./assets/find-hk-bamboo-1.webp','./assets/find-hk-bamboo-2.webp','./assets/find-hk-bamboo-3.webp','./assets/find-hk-bamboo-4.webp'],
 bluehouse:['./assets/find-hk-bluehouse-1.webp','./assets/find-hk-bluehouse-2.webp','./assets/find-hk-bluehouse-3.webp','./assets/find-hk-bluehouse-4.webp'],
 clock:['./assets/find-hk-clock-1.webp','./assets/find-hk-clock-2.webp','./assets/find-hk-clock-3.webp','./assets/find-hk-clock-4.webp'],
 space:['./assets/find-hk-space-1.webp','./assets/find-hk-space-2.webp','./assets/find-hk-space-3.webp','./assets/find-hk-space-4.webp'],
 centre:['./assets/find-hk-centre-1.webp','./assets/find-hk-centre-2.webp','./assets/find-hk-centre-3.webp','./assets/find-hk-centre-4.webp'],
 eggroll:['./assets/find-hk-eggroll-1.webp','./assets/find-hk-eggroll-2.webp','./assets/find-hk-eggroll-3.webp','./assets/find-hk-eggroll-4.webp'],
 beard:['./assets/find-hk-beard-1.webp','./assets/find-hk-beard-2.webp','./assets/find-hk-beard-3.webp','./assets/find-hk-beard-4.webp'],
 sugar:['./assets/find-hk-sugar-1.webp','./assets/find-hk-sugar-2.webp','./assets/find-hk-sugar-3.webp','./assets/find-hk-sugar-4.webp'],
 piusik:['./assets/find-hk-piusik-1.webp','./assets/find-hk-piusik-2.webp','./assets/find-hk-piusik-3.webp','./assets/find-hk-piusik-4.webp'],

 twodollar:['./assets/find-hk-twodollar-1.webp','./assets/find-hk-twodollar-2.webp','./assets/find-hk-twodollar-3.webp','./assets/find-hk-twodollar-4.webp'],
 tendollar:['./assets/find-hk-tendollar-1.webp','./assets/find-hk-tendollar-2.webp','./assets/find-hk-tendollar-3.webp','./assets/find-hk-tendollar-4.webp'],
 nttaxi:['./assets/find-hk-nttaxi-1.webp','./assets/find-hk-nttaxi-2.webp','./assets/find-hk-nttaxi-3.webp','./assets/find-hk-nttaxi-4.webp'],
 bridge:['./assets/find-hk-bridge-1.webp','./assets/find-hk-bridge-2.webp','./assets/find-hk-bridge-3.webp','./assets/find-hk-bridge-4.webp'],
 roots:['./assets/find-hk-roots-1.webp','./assets/find-hk-roots-2.webp','./assets/find-hk-roots-3.webp','./assets/find-hk-roots-4.webp'],
 tower:['./assets/find-hk-tower-1.webp','./assets/find-hk-tower-2.webp','./assets/find-hk-tower-3.webp','./assets/find-hk-tower-4.webp'],
 wifecake:['./assets/find-hk-wifecake-1.webp','./assets/find-hk-wifecake-2.webp','./assets/find-hk-wifecake-3.webp','./assets/find-hk-wifecake-4.webp'],
 eggtwist:['./assets/find-hk-eggtwist-1.webp','./assets/find-hk-eggtwist-2.webp','./assets/find-hk-eggtwist-3.webp','./assets/find-hk-eggtwist-4.webp'],
 sesame:['./assets/find-hk-sesame-1.webp','./assets/find-hk-sesame-2.webp','./assets/find-hk-sesame-3.webp','./assets/find-hk-sesame-4.webp'],
 rooster:['./assets/find-hk-rooster-1.webp','./assets/find-hk-rooster-2.webp','./assets/find-hk-rooster-3.webp','./assets/find-hk-rooster-4.webp'],

 stilt:['./assets/find-hk-stilt-1.webp','./assets/find-hk-stilt-2.webp','./assets/find-hk-stilt-3.webp','./assets/find-hk-stilt-4.webp'],
 peak:['./assets/find-hk-peak-1.webp','./assets/find-hk-peak-2.webp','./assets/find-hk-peak-3.webp','./assets/find-hk-peak-4.webp'],
 junk:['./assets/find-hk-junk-1.webp','./assets/find-hk-junk-2.webp','./assets/find-hk-junk-3.webp','./assets/find-hk-junk-4.webp'],
 buntower:['./assets/find-hk-buntower-1.webp','./assets/find-hk-buntower-2.webp','./assets/find-hk-buntower-3.webp','./assets/find-hk-buntower-4.webp'],
 dragon:['./assets/find-hk-dragon-1.webp','./assets/find-hk-dragon-2.webp','./assets/find-hk-dragon-3.webp','./assets/find-hk-dragon-4.webp'],
 recycle:['./assets/find-hk-recycle-1.webp','./assets/find-hk-recycle-2.webp','./assets/find-hk-recycle-3.webp','./assets/find-hk-recycle-4.webp'],
 charbao:['./assets/find-hk-charbao-1.webp','./assets/find-hk-charbao-2.webp','./assets/find-hk-charbao-3.webp','./assets/find-hk-charbao-4.webp'],
 turnip:['./assets/find-hk-turnip-1.webp','./assets/find-hk-turnip-2.webp','./assets/find-hk-turnip-3.webp','./assets/find-hk-turnip-4.webp'],
 fishball:['./assets/find-hk-fishball-1.webp','./assets/find-hk-fishball-2.webp','./assets/find-hk-fishball-3.webp','./assets/find-hk-fishball-4.webp'],
 decks:['./assets/find-hk-decks-1.webp','./assets/find-hk-decks-2.webp','./assets/find-hk-decks-3.webp','./assets/find-hk-decks-4.webp'],

 leaf:['./assets/find-hk-leaf-1.webp','./assets/find-hk-leaf-2.webp','./assets/find-hk-leaf-3.webp','./assets/find-hk-leaf-4.webp'],
 incense:['./assets/find-hk-incense-1.webp','./assets/find-hk-incense-2.webp','./assets/find-hk-incense-3.webp','./assets/find-hk-incense-4.webp'],
 parking:['./assets/find-hk-parking-1.webp','./assets/find-hk-parking-2.webp','./assets/find-hk-parking-3.webp','./assets/find-hk-parking-4.webp'],
 siumai:['./assets/find-hk-siumai-1.webp','./assets/find-hk-siumai-2.webp','./assets/find-hk-siumai-3.webp','./assets/find-hk-siumai-4.webp'],
 cake:['./assets/find-hk-cake-1.webp','./assets/find-hk-cake-2.webp','./assets/find-hk-cake-3.webp','./assets/find-hk-cake-4.webp'],

 giveway:['./assets/find-hk-giveway-1.webp','./assets/find-hk-giveway-2.webp','./assets/find-hk-giveway-3.webp','./assets/find-hk-giveway-4.webp'],
 entry:['./assets/find-hk-entry-1.webp','./assets/find-hk-entry-2.webp','./assets/find-hk-entry-3.webp','./assets/find-hk-entry-4.webp'],
 signal:['./assets/find-hk-signal-1.webp','./assets/find-hk-signal-2.webp','./assets/find-hk-signal-3.webp','./assets/find-hk-signal-4.webp'],
 hargow:['./assets/find-hk-hargow-1.webp','./assets/find-hk-hargow-2.webp','./assets/find-hk-hargow-3.webp','./assets/find-hk-hargow-4.webp'],
 lotus:['./assets/find-hk-lotus-1.webp','./assets/find-hk-lotus-2.webp','./assets/find-hk-lotus-3.webp','./assets/find-hk-lotus-4.webp'],

 taxi:['./assets/find-hk-taxi-1.webp','./assets/find-hk-taxi-2.webp','./assets/find-hk-taxi-3.webp','./assets/find-hk-taxi-4.webp'],
 bun:['./assets/find-hk-bun-1.webp','./assets/find-hk-bun-2.webp','./assets/find-hk-bun-3.webp','./assets/find-hk-bun-4.webp'],
 minibus:['./assets/find-hk-minibus-1.webp','./assets/find-hk-minibus-2.webp','./assets/find-hk-minibus-3.webp','./assets/find-hk-minibus-4.webp'],
 trail:['./assets/find-hk-trail-1.webp','./assets/find-hk-trail-2.webp','./assets/find-hk-trail-3.webp','./assets/find-hk-trail-4.webp'],
 tart:['./assets/find-hk-tart-1.webp','./assets/find-hk-tart-2.webp','./assets/find-hk-tart-3.webp','./assets/find-hk-tart-4.webp'],
 crossing:['./assets/find-hk-crossing-2.webp','./assets/find-hk-crossing-1.webp','./assets/find-hk-crossing-3.webp','./assets/find-hk-crossing-4.webp'],
 tram:['./assets/find-hk-tram-1.webp','./assets/find-hk-tram-2.webp','./assets/find-hk-tram-3.webp','./assets/find-hk-tram-4.webp'],
 stop:['./assets/find-hk-stop-1.webp','./assets/find-hk-stop-2.webp','./assets/find-hk-stop-3.webp','./assets/find-hk-stop-4.webp'],
 pudding:['./assets/find-hk-pudding-1.webp','./assets/find-hk-pudding-2.webp','./assets/find-hk-pudding-3.webp','./assets/find-hk-pudding-4.webp'],
 ferry:['./assets/find-hk-ferry-1.webp','./assets/find-hk-ferry-2.webp','./assets/find-hk-ferry-3.webp','./assets/find-hk-ferry-4.webp'],
 toast:['./assets/find-hk-toast-1.webp','./assets/find-hk-toast-2.webp','./assets/find-hk-toast-3.webp','./assets/find-hk-toast-4.webp'],
 puff:['./assets/find-hk-puff-1.webp','./assets/find-hk-puff-2.webp','./assets/find-hk-puff-3.webp','./assets/find-hk-puff-4.webp'],
 rolls:['./assets/find-hk-rolls-1.webp','./assets/find-hk-rolls-2.webp','./assets/find-hk-rolls-3.webp','./assets/find-hk-rolls-4.webp'],
 filter:['./assets/find-hk-filter-1.webp','./assets/find-hk-filter-2.webp','./assets/find-hk-filter-3.webp','./assets/find-hk-filter-4.webp'],
 box:['./assets/find-hk-box-1.webp','./assets/find-hk-box-2.webp','./assets/find-hk-box-3.webp','./assets/find-hk-box-4.webp']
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
const editionFour={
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
};
const editionFive={
  ...editionFour,
  photos:[
   ...editionFour.photos,
   photo('ph10','ferry',11,'邊張先係真香港？只睇天星小輪傳統雙頭渡輪嘅上下半部，邊款配色同船隊介紹一致？',
    ['上白下綠','上綠下白','上白下藍','上白下紅'],
    '天星小輪介紹嘅傳統雙頭渡輪採用上半白色、下半綠色嘅塗裝。四張圖都係 AI 示意圖，呢題只比較船身配色。',
    source('天星小輪 · 公司及船隊介紹','https://www.starferry.com.hk/tc/theCompany')),
   photo('ph11','toast',6,'茶記水吧要出一份淋糖漿、加牛油嘅港式西多士。望吓小食嘅形狀同表面，邊份先啱單？',
    ['有牛油同糖漿嘅金黃炸方包','有焦紋同果醬嘅薄多士','有牛油嘅圓形班戟','有方格紋嘅窩夫'],
    '呢款西多士以方包蘸蛋漿煎炸至金黃，常配牛油同糖漿。圓形班戟同方格窩夫都可以加牛油，單睇牛油未夠。四張都係 AI 示意圖。',
    source('香港營養師協會 · 自製西多士較健康','https://www.hkna.org.hk/zh-hans/自製西多士較健康/')),
   photo('ph12','box',2,'邊張先係真香港？只比較香港郵政常見街頭投信郵筒嘅筒身主色，邊款先啱？',
    ['深綠色','鮮紅色','黃色','藍色'],
    '香港當代街頭郵筒常見用綠色做筒身主色，部分款式另有紫色底座。四張都係 AI 示意圖，只比較筒身主色。',
    source('當代中國 · 香港郵政冷知識','https://www.ourchinastory.com/zh/6222')),
   photo('ph13','puff',2,'小食檔出爐一底傳統雞蛋仔。只睇模具留下嘅形狀，邊張先符合經典款？',
    ['連成一片嘅蛋形鼓泡','凹入去嘅方格','連成一片嘅星形','連成一片嘅心形'],
    '傳統雞蛋仔用蛋形模具焗成，一粒粒鼓起再連成一底。呢題指定經典形狀，新口味同創意款式另有變化。四張都係 AI 示意圖。',
    source('香港旅遊發展局 · 香港街頭小食','https://www.discoverhongkong.com/eng/food-and-drink/must-try-street-food-in-hong-kong.html')),
   photo('ph14','rolls',6,'街坊買咗碟未淋醬嘅齋腸粉。只睇卷身表面同質地，邊張先符合蒸米漿腸粉？',
    ['滑身白色米皮卷','金黃色酥皮卷','有裂紋嘅麵包卷','有方格紋嘅脆卷'],
    '齋腸粉以米漿蒸成薄皮再捲起，表面滑身，通常配甜醬、芝麻醬等。酥皮層、麵包外殼同窩夫方格都唔係呢款腸粉嘅質地。四張都係 AI 示意圖。',
    source('香港旅遊發展局 · 合益泰小食','https://www.discoverhongkong.com/eng/place-to-go/travel.guide-hop-yik-tai.html')),
   photo('ph15','filter',11,'水吧師傅準備拉一壺傳統絲襪奶茶。只睇濾茶工具，邊款先符合「絲襪」呢個叫法？',
    ['長身布製濾茶袋','淺身金屬網篩','摺紋錐形濾紙','球形金屬茶隔'],
    '「絲襪」奶茶嘅叫法來自長身布製濾茶袋嘅外形，濾茶袋用嚟過濾茶渣。呢題只辨認指定嘅布袋工具。四張都係 AI 示意圖。',
    source('香港旅遊發展局 · 茶餐廳推介','https://www.discoverhongkong.com/eng/food-and-drink/must-visit-cha-chaan-tengs.html')),
   photo('ph16','giveway',2,'行經路口見到「讓路」牌。只比較牌面外形，邊張先符合香港道路標誌？',
    ['尖角向下嘅倒三角形','尖角向上嘅三角形','圓形','正方形'],
    '香港「讓路」牌採用紅邊白底嘅倒三角形，尖角朝下。呢題只比較外形，背景同字體唔計分。四張都係 AI 示意圖。',
    source('運輸署 · 命令標誌','https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_8_the_language_of_the_road/signs_giving_orders_/')),
   photo('ph17','entry',6,'望吓四個紅色圓牌，邊一個中央白色圖案先係香港「不准所有車輛駛入」標誌？',
    ['一條橫向白色長方條','一條直向白色長方條','白色加號','白色交叉'],
    '「不准所有車輛駛入」牌中央係橫向白色長方條，底色為紅色。改成直條、加號或交叉，就唔係指定標誌。四張都係 AI 示意圖。',
    source('運輸署 · 命令標誌','https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_8_the_language_of_the_road/signs_giving_orders_/')),
   photo('ph18','signal',11,'呢組示意圖將三個燈位一齊着色，方便比較。香港一般直立三色行車交通燈，由上至下排位邊張先啱？',
    ['紅、黃、綠','綠、黃、紅','黃、紅、綠','紅、綠、黃'],
    '一般直立三色行車交通燈由上至下係紅、黃、綠。呢組 AI 示意圖將三個燈位同時着色，只用嚟比較位置，唔代表路口實際亮燈狀態。',
    source('運輸署 · 駕駛人及騎單車人士適用的交通燈','https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_8_the_language_of_the_road/traffic_lights_for_drivers_and_riders/index.html')),
   photo('ph19','hargow',6,'茶樓師傅出一籠傳統水晶蝦餃。只比較餃皮表面，邊張先符合薄身半透明、帶摺紋嘅賣相？',
    ['白色半透明摺紋皮','灑芝麻嘅金黃脆皮','金黃色層層酥皮','深啡色朱古力粒皮'],
    '傳統蝦餃用薄身、略帶透明感嘅餃皮包住蝦餡，外面摺出摺紋。呢題比較餃皮質地，唔靠摺紋數量判分。四張都係 AI 示意圖。',
    source('金輝點心 · 手工蝦餃','https://kamfaidimsum.com/en')),
   photo('ph20','lotus',11,'飲茶拆開傳統荷葉糯米雞之前，先望外層包裹物料。邊張先符合呢款點心嘅做法？',
    ['有葉脈嘅荷葉','銀色鋁箔','透明保鮮膜','粉紅色紙張'],
    '傳統荷葉糯米雞用荷葉包住糯米同雞肉等餡料再蒸，荷葉亦帶來香氣。呢題指定荷葉版本，只比較外層物料。四張都係 AI 示意圖。',
    source('香港旅遊發展局 · 必點點心','https://www.discoverhongkong.com/eng/food-and-drink/a-beginner-s-guide-to-dim-sum-must-order-dishes.html')),
   photo('ph21','leaf',2,'街邊洋紫荊嘅葉成日畀人形容似羊蹄。比較四張葉片嘅輪廓，邊張最符合呢個特徵？',
    ['頂端分成兩個圓鈍裂片','頂端分成三個圓裂片','五個尖角似楓葉','狹長針狀'],
    '洋紫荊嘅葉頂端分成兩個圓鈍裂片，望落似羊蹄或蝴蝶。認葉形都可以留意身邊樹木，但準確分辨近似樹種亦要配合花等特徵。四張都係 AI 示意圖。',
    source('香港中文大學 · 胡秀英植物標本館洋紫荊資料','https://syhuherbarium.sls.cuhk.edu.hk/collections/factsheet/bauhinia-x-blakeana/')),
   photo('ph22','incense',11,'行入香港廟宇，抬頭見到一圈圈懸掛嘅塔形盤香。只比較立體外形，邊張先符合呢款盤香？',
    ['上窄下闊嘅連續螺旋香圈','垂直掛起嘅扁平螺旋圓盤','一支垂直直香','三個互不相連嘅圓環'],
    '廟宇常見嘅懸掛塔形盤香係連續螺旋香圈，展開後上窄下闊，形成圓錐形。呢題指定塔形盤香，只比較外形。四張都係 AI 示意圖。',
    source('香港旅遊發展局 · 香港廟宇','https://www.discoverhongkong.com/eng/culture/find-your-zen-at-the-best-temples-in-hong-kong.html')),
   photo('ph23','parking',6,'街角藍底紅邊圓牌表示「不准泊車」。只比較中央紅色線條，邊張先係呢個標誌？',
    ['一條由左上至右下嘅斜線','兩條交叉斜線','一條直線','一條橫線'],
    '「不准泊車」標誌係藍底紅邊加一條紅色斜線。兩條交叉紅線屬「不准停車」圖案，限制有別。四張都係 AI 示意圖。',
    source('運輸署 · 命令標誌','https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_8_the_language_of_the_road/signs_giving_orders_/')),
   photo('ph24','siumai',6,'茶樓叫咗一籠傳統豬肉蝦燒賣。比較外皮同頂部包法，邊籠先符合常見賣相？',
    ['薄黃皮圍邊、頂部露餡','黃皮完全收口包頂','酥皮圍邊、頂部露餡','生菜葉圍邊、頂部露餡'],
    '茶樓常見嘅豬肉蝦燒賣用薄黃皮圍住餡料，頂部保持開口，有時加魚子或甘筍粒點綴。呢題比較外皮同開口包法。四張都係 AI 示意圖。',
    source('金輝點心 · 手工燒賣','https://kamfaidimsum.com/en/about')),
   photo('ph25','cake',11,'飲茶叫馬拉糕，切開後邊張嘅內部質地先符合呢款蒸海綿蛋糕？',
    ['金啡色鬆軟糕體、有細氣孔','透光琥珀色啫喱、冇氣孔','層層疊起嘅薄酥皮','實心深啡色朱古力'],
    '馬拉糕係蒸海綿蛋糕，切面可以見到鬆軟糕體同細氣孔。呢題比較內部結構，唔靠深淺顏色判分。四張都係 AI 示意圖。',
    source('香港大學 · 廣式蒸海綿蛋糕文化資料','https://learning.hku.hk/ccch9051/group-8/items/show/19')),
   photo("ph26","stilt",2,"大澳棚屋沿住水道而建。只睇屋底支撐方式，邊張最符合傳統棚屋嘅結構？",
    ["固定打入水底嘅直立樁柱", "浮喺水面嘅橙色浮筒", "四個大型汽車輪胎", "屋底完全懸空冇支撐"],
    "大澳棚屋架設在樁柱上，形成水道旁獨特嘅聚落。呢題只比較屋底支撐，唔以屋頂或牆身物料判分。四張都係 AI 示意圖。",
    source("離島民政事務處 · 大澳棚屋","https://www.islands.gov.hk/en/explores-tai-o-tai-o-stilt-houses.php")),
   photo("ph27","peak",11,"山頂纜車雖然有個「纜」字，車廂平日靠邊種路面設施行上山？比較四張車底同路面。",
    ["地面兩條平行鋼軌", "柏油路上四個大輪胎", "吊喺架空纜索下面", "浮喺湖面上"],
    "山頂纜車係纜索鐵路，車廂沿地面鋼軌行駛。呢題比較行駛方式，唔以車身年代或造型判分。四張都係 AI 示意圖。",
    source("香港旅遊發展局 · 山頂纜車","https://www.discoverhongkong.com/eng/place-to-go/travel.guide-peak-tram.html")),
   photo("ph28","junk",6,"維港帆船鴨靈號嘅官網以一款標誌性帆色介紹佢。只比較帆面配色，邊張同呢個經典形象一致？",
    ["紅色帆", "藍色帆", "黃色帆", "綠色帆"],
    "鴨靈號以經典紅帆形象為人熟悉。呢題指定官網介紹嘅標誌性配色，唔比較活動廣告或特別裝飾版本。四張都係 AI 示意圖。",
    source("鴨靈號 · 官方介紹","https://www.dukling.com.hk/en/aboard/")),
   photo("ph29","buntower",11,"長洲太平清醮嘅傳統祭祀包山，竹架外面一層層排列嘅係乜？比較表面嘅物件。",
    ["有紅色印記嘅白色平安包", "有果柄嘅紅蘋果", "有摺邊嘅半月形餃子", "銀色金屬罐頭"],
    "傳統祭祀包山由竹架搭成，外面掛滿白色平安包。呢題指定祭祀包山，競賽用包山採用嘅仿製包另有安排。四張都係 AI 示意圖。",
    source("香港旅遊發展局 · 長洲島遊","https://www.discoverhongkong.com/eng/neighbourhoods/outlying-islands/cheung-chau-island-hopping.html")),
   photo("ph30","dragon",6,"香港端午龍舟活動，傳統龍舟船頭會裝上邊款動物造型？只比較船頭裝飾。",
    ["有角同鬚嘅龍頭", "馬頭", "鴨頭", "貓頭"],
    "傳統龍舟船頭有龍頭裝飾，船身狹長供槳手划行。呢題只比較頭部造型，唔以顏色或花紋判分。四張都係 AI 示意圖。",
    source("香港旅遊發展局 · 端午節活動","https://www.discoverhongkong.com/eng/culture/what-to-see-and-do-during-the-dragon-boat-festival.html")),
   photo("ph31","recycle",2,"香港傳統三色分類回收桶，收集廢紙嗰款用邊隻識別色？只比較桶頂顏色。",
    ["藍色", "啡色", "黃色", "綠色"],
    "傳統三色分類回收桶以藍色識別廢紙、啡色識別塑膠、黃色識別金屬。實際投放時亦要睇清楚現場標籤。四張都係 AI 示意圖。",
    source("民政事務總署 · 公共設施識別設計指引","https://www.had.gov.hk/rru/en/info/images/GuideVer2.pdf")),
   photo("ph32","charbao",6,"茶樓要出一籠蒸叉燒包。比較包皮質地，邊張最符合傳統鬆軟開口款？",
    ["白色鬆軟包皮、開口見叉燒餡", "金黃層層酥皮", "深啡朱古力外皮", "透明啫喱外皮"],
    "蒸叉燒包嘅白色包皮鬆軟，傳統開口款蒸熟後頂部裂開，露出叉燒餡。呢題指定蒸包，唔係焗包或叉燒酥。四張都係 AI 示意圖。",
    source("香港旅遊發展局 · 必點點心","https://www.discoverhongkong.com/eng/food-and-drink/a-beginner-s-guide-to-dim-sum-must-order-dishes.html")),
   photo("ph33","turnip",11,"早茶點咗香煎蘿蔔糕。只比較切面同煎香嘅表面，邊碟先符合常見賣相？",
    ["白色糕身、平面煎至金黃", "全件透光綠色啫喱", "切面層層薄酥皮", "有方格洞嘅窩夫"],
    "香煎蘿蔔糕常切成厚片，內部係較淺色糕身，表面煎香。呢題比較米糕切面同煎面，唔用配料粒數判分。四張都係 AI 示意圖。",
    source("香港旅遊發展局 · 點心餐廳推介","https://www.discoverhongkong.com/eng/food-and-drink/unmissable-hong-kong-dim-sum-restaurants.html")),
   photo("ph34","fishball",2,"小食檔串起一串傳統咖喱魚蛋。只睇魚蛋形狀，邊張先符合經典款？",
    ["圓球形", "正方體", "五角星形", "心形"],
    "魚蛋用魚肉打成魚漿後製成球狀，咖喱魚蛋再配咖喱汁。呢題指定傳統球形魚蛋，唔比較新式造型小食。四張都係 AI 示意圖。",
    source("香港旅遊發展局 · 香港街頭小食","https://www.discoverhongkong.com/eng/food-and-drink/must-try-street-food-in-hong-kong.html")),
   photo("ph35","decks",6,"只數車身客艙樓層，邊張符合今日香港電車車隊最具代表性嘅「叮叮」外形？",
    ["兩層客艙", "一層客艙", "三層客艙", "四層客艙"],
    "香港電車以雙層車隊聞名，車身有上下兩層客艙。早期曾有單層電車，呢題問今日車隊嘅代表外形。四張都係 AI 示意圖。",
    source("運輸署 · 運輸資料年報","https://www.td.gov.hk/mini_site/atd/2025/en/section5-12.html"))
  ],
  colloquial:[
   ...editionFour.colloquial,
   quiz('sp31',1,'街坊推理 · 歇後語','朋友去新開嘅茶記總係等熟人推介先叫嘢食，有人講「黃皮樹鷯哥」。下半句係？',
    ['未熟先摘','唔熟唔食','有聲冇氣','食飽就走'],1,'「唔熟唔食」字面講果實要熟先食，亦可以借「熟」字講對人或事要熟悉先肯試。',sayings),
   quiz('sp32',1,'街坊推理 · 歇後語','個檔口落大雨入水，街坊執返好但自己成身濕透，就話「白鱔上沙灘」。下半句係？',
    ['有路就走','游返轉頭','有驚冇險','唔死一身潺'],3,'鱔有黏液，擱到沙灘仲生存都整得一身黏潺潺。借嚟形容捱過一劫，但仍然搞到自己好狼狽。',sayings),
   quiz('sp33',1,'街坊推理 · 歇後語','市集未收檔突然落雨，人人同時伸手搶住收貨。有人話「螃蟹過河」。下半句係？',
    ['七手八腳','一腳踏空','慢慢行先','手尾冇完'],0,'螃蟹有多隻腳，歇後語借佢手腳多嘅形象，比喻幾個人同時忙住動手。',
    source('香港警務處 · 歇後語','https://www.police.gov.hk/offbeat/777/chi/f05.htm')),
   quiz('sp34',1,'街坊推理 · 行話翻譯機','麵檔阿姐撈起啱啱煮熟嘅麵，叫拍檔「過一過冷河」。拍檔下一步要做乜？',
    ['加一勺熱湯','用凍水沖麵','夾去蒸籠再蒸','放低等風吹凍'],1,'廚房講「過冷河」係用凍水沖煮熟嘅食物，例如煮麵後沖水。',words('過冷河')),
   quiz('sp35',1,'街坊推理 · 一字多義','鐘錶師傅話「我做咗呢個行頭三十年，好多師傅都識」。呢度「行頭」係指乜？',
    ['見客著嘅一套衫','舖頭門面','從事嘅行業','買工具嘅預算'],2,'「行頭」喺呢句指職業或行業。師傅講緊自己做鐘錶呢一行幾耐。',words('行頭')),
   quiz('sp36',1,'街坊推理 · 生活暗號','遊客在街市開口「借問聲，最近個巴士站喺邊？」開頭三個字有咩作用？',
    ['請人借出巴士卡','叫街坊跟住行','請對方幫手買票','禮貌咁開口問路'],3,'「借問聲」係禮貌開場，後面先講真正想問嘅事。',words('借問聲')),
   quiz('sp37',1,'街坊推理 · 行話翻譯機','劇團排練，導演話「下一句台詞你可以爆肚」。演員可以點做？',
    ['即場自己發揮台詞','暫停去食嘢','只講劇本指定台詞','立即退到幕後'],0,'表演入面「爆肚」指唔跟足原定台詞、即場發揮。喺排練語境，導演係留位畀演員即興。',words('爆肚')),
   quiz('sp38',1,'街坊推理 · 一字多義','好想買嘅戲飛突然加開一場，朋友提你「快啲買，唔好走雞」。佢提你避免乜？',
    ['趕不上散場巴士','買到其他戲院嘅飛','錯過買飛機會','誤排去退票隊'],2,'「走雞」可以形容機會喺眼前溜走。朋友想你趁仲有飛快啲買。',
    source('Jyut Dictionary · 走雞','https://jyutdictionary.com/dictionary/entry/%E8%B5%B0%E9%9B%9E')),
   quiz('sp39',1,'街坊推理 · 一字多義','朋友去錯街坊會會址，返嚟話「我擺咗個烏龍」。佢想講乜？',
    ['替球隊入咗一球','搞錯咗一件事','臨時訂咗間房','安排咗功夫茶'],1,'日常講「擺烏龍」可以指搞錯嘢。喺足球場合亦可以指擺烏龍球，要睇上下文。',
    source('香港中文大學 · 現代標準漢語與粵語對照資料庫','https://apps.itsc.cuhk.edu.hk/hanyu/Page/Search.aspx?id=17790')),
   quiz('sp40',1,'街坊推理 · 行話翻譯機','市集整理銷量時，有人話「實數冇咁多，張表有人篤數」。佢懷疑咩？',
    ['攤檔按現金額找續','新舊貨分開登記','重新核對數量後改錯字','有人虛報或捏造數字'],3,'「篤數」係在記錄上做假，例如夾硬把銷量報大。正常發現錯漏再修正，係另一回事。',
    source('香港文匯報 · 粵語講呢啲','https://www.wenweipo.com/a/202509/23/AP68d1ab64e4b04c52bce11a63.html')),
   quiz('sp41',1,'街坊推理 · 生活暗號','仲有兩個鐘先食晚飯，街坊話「買個包頂吓肚先」。佢想點？',
    ['等正餐前食少少，暫時冇咁肚餓','買個包幫人霸位','要將個包焗得特別厚','用包袋裝夜晚嘅飯盒'],0,'「頂肚」喺呢個情境指先食少少止餓，遲啲先食正餐。',
    source('Dictionary of Cantonese Slang · 頂肚','https://csclub.uwaterloo.ca/~pbarfuss/Dictionary_of_Cantonese_Slang.pdf')),
   quiz('sp42',1,'街坊推理 · 行話翻譯機','茶記客人落單話「個雪糕新地叫起」。伙記應該點安排？',
    ['即刻上甜品，正餐稍後','將甜品改做外賣','先落單，等客人通知先上甜品','請客人起身到水吧攞'],2,'「叫起」係先落單，等客人叫到先上。想食完主菜先上雪糕，就可以咁講。',
    source('晴報 · 茶餐廳術語','https://skypost.hk/column/article/3728820/'))
  ]
};
const editionSeven={
 ...editionFive,
 photos:[
  ...editionFive.photos,
  photo("ph36","twodollar",2,"攞枚香港兩蚊銀睇吓，邊張嘅外圍輪廓先符合港幣二元硬幣？只比較邊緣外形。",
   ["波浪花邊", "平滑正圓", "圓角正方形", "三角形"],
   "港幣二元硬幣有波浪花邊，二毫硬幣亦用同類邊形。呢題只比較輪廓，幣面細字同花紋唔計分。四張都係 AI 示意圖。",
   source("香港金融管理局 · 香港硬幣防偽特徵","https://www.hkma.gov.hk/media/eng/doc/key-functions/monetary-stability/notes-and-coins/Leaflet_e.pdf")),
  photo("ph37","tendollar",11,"港幣十元硬幣用兩種金屬配色。只比較外圈同中心嘅顏色，邊張先啱？",
   ["銀白色外圈、金黃色中心", "金黃色外圈、銀白色中心", "外圈中心全銀白色", "外圈中心全金黃色"],
   "港幣十元硬幣係雙金屬硬幣，外圈為銀白色鎳合金，中心為黃銅色。呢題只比較金屬配色，唔以幣面花紋判分。四張都係 AI 示意圖。",
   source("香港金融管理局 · 香港硬幣防偽特徵","https://www.hkma.gov.hk/media/eng/doc/key-functions/monetary-stability/notes-and-coins/Leaflet_e.pdf")),
  photo("ph38","bridge",11,"青馬大橋係懸索橋。比較橋塔之間嘅主纜同吊索，邊張最符合佢嘅結構？",
   ["彎曲主纜配垂直吊索", "橋塔向橋面放射直斜纜", "橋面上方一條大拱", "橋面下方連排石拱"],
   "懸索橋嘅主纜跨過橋塔，在塔之間下垂成曲線，再由吊索連接橋面。青馬大橋就採用呢種結構。四張都係 AI 示意圖。",
   source("香港旅遊發展局 · 青馬大橋","https://www.discoverhongkong.com/eng/place-to-go/travel.guide-tsing-ma-bridge.html")),
  photo("ph39","roots",6,"細葉榕枝幹下面垂住一條條「鬚」。只睇呢啲垂落物嘅質地，邊張先符合天然氣根？",
   ["啡色木質根條", "藍色膠皮電線", "金屬鏈條", "彩色布帶"],
   "細葉榕會由枝幹長出氣根，向下生長，接觸地面後可以繼續發育。呢題比較根條物料同外觀。四張都係 AI 示意圖。",
   source("香港濕地公園 · 細葉榕","https://www.wetlandpark.gov.hk/en/biodiversity/beauty-of-wetlands/wildlife/ficus-microcarpa")),
  photo("ph40","nttaxi",2,"四部都係傳統銀頂的士造型。只比較車身主色，邊款屬新界的士？",
   ["綠色車身", "紅色車身", "藍色車身", "黃色車身"],
   "傳統新界的士以綠色車身識別，市區的士用紅色，大嶼山的士用藍色。呢題指定傳統塗裝，唔比較車隊特別設計。四張都係 AI 示意圖。",
   source("運輸署 · 的士","https://www.td.gov.hk/en/transport_in_hong_kong/public_transport/taxi/")),
  photo("ph41","tower",11,"抬頭睇中銀大廈，邊張外牆線條最符合佢著名嘅幾何立面？只比較大型框線。",
   ["斜線分割出三角形", "一圈圈大型圓環", "只有平行直線", "只有平行橫線"],
   "中銀大廈以鮮明三角幾何造型為特色，立面大型斜線形成清晰嘅三角分割。呢題只比較框線，唔按背景樓宇或玻璃顏色判分。四張都係 AI 示意圖。",
   source("香港旅遊發展局 · 中銀大廈","https://www.discoverhongkong.com/eng/place-to-go/travel.guide-bank-of-china-tower.html")),
  photo("ph42","wifecake",6,"餅舖切開一個傳統冬蓉老婆餅。只睇餅皮切面，邊張最符合酥皮款嘅質地？",
   ["薄薄酥皮層、表面焗至金黃", "透明啫喱皮", "厚身麵包皮", "實心朱古力殼"],
   "傳統冬蓉老婆餅係有冬蓉餡嘅酥皮餅，切面可以睇到薄薄餅皮層次。呢題比較酥皮質地，唔以芝麻多少判分。四張都係 AI 示意圖。",
   source("香港旅遊發展局 · 鯉魚門水香園餅家","https://www.discoverhongkong.com/eng/place-to-go/travel.guide-leiyuemun-shui-heung-yuen-bakery.html")),
  photo("ph43","eggtwist",6,"師傅整傳統蝴蝶結形蛋散，麵片一端穿過中間切口。邊碟最符合炸好後嘅造型？",
   ["扭轉薄麵片、中央有結", "平滑圓球", "實心五角星", "實心方塊"],
   "蝴蝶結形蛋散會將薄麵片切口，再把一端穿過中間，形成扭轉外形後油炸。呢題指定呢款做法，唔以甜鹹或糖漿判分。四張都係 AI 示意圖。",
   source("Cook1Cook · 甜蛋散製法","https://cook1cook.com/zh-hk/recipe/20486")),
  photo("ph44","sesame",2,"賀年食煎堆，邊張表面配料最符合傳統芝麻球？只比較外層。",
   ["密密嘅米白芝麻粒", "長條白色椰絲", "深啡朱古力漿", "彩色糖針"],
   "傳統煎堆又叫芝麻球，外層沾有芝麻，炸好後外脆內帶糯性。呢題只比較外層配料。四張都係 AI 示意圖。",
   source("香港大學 · 煎堆文化資料","https://learning.hku.hk/ccch9051/group-19/items/show/37")),
  photo("ph45","rooster",11,"舊式麵檔用嘅「雞公碗」，邊張中央動物圖案最符合個名？只比較動物。",
   ["紅冠長尾公雞", "扁嘴鴨", "有魚鰭嘅金魚", "尖耳長鬚貓"],
   "雞公碗以公雞圖案聞名，常見紅色雞冠同長尾，旁邊亦可以配花草。呢題只比較中央動物，唔以陪襯花紋判分。四張都係 AI 示意圖。",
   source("東網 · 手繪雞公碗報道","https://hk.on.cc/hk/bkn/cnt/news/20170111/bkn-20170111060026052-0111_00822_001.html"))
 ]
};
const editionEight={
 ...editionSeven,
 photos:[
  ...editionSeven.photos,
  photo("ph46","rwb",2,"街坊搬屋常見嘅傳統紅白藍袋，邊張條紋配色同呢款香港日常名物一致？只睇袋身顏色。",
   ["紅、白、藍", "紅、白、綠", "黃、白、藍", "紅、黑、藍"],
   "傳統紅白藍袋以紅、白、藍三色織布製成，耐用又方便盛載物品，亦成為香港日常文化符號。呢題只比較三色組合。四張都係 AI 示意圖。",
   source("香港旅遊發展局 · 華藝帆布","https://www.discoverhongkong.com/tc/place-to-go/travel.guide-wah-ngai-canvas.html")),
  photo("ph47","bamboo",6,"近睇傳統竹棚嘅杆件，邊張最符合竹材本身嘅外觀？只比較材料。",
   ["有竹節嘅天然竹杆", "平滑銀色金屬管", "白色塑膠管", "方形截面木條"],
   "傳統竹棚使用竹杆，杆身可見天然竹節，交接處用篾紮結。呢題只比較杆件材料同天然竹節。四張都係 AI 示意圖。",
   source("勞工處 · 竹棚架工作安全守則","https://www.labour.gov.hk/eng/public/os/B/Bamboo.pdf")),
  photo("ph48","bluehouse",2,"灣仔石水渠街嘅藍屋，邊張外牆配色最符合佢修復後廣為人知嘅外觀？",
   ["藍色外牆", "紅色外牆", "綠色外牆", "紫色外牆"],
   "藍屋以鮮明藍色外牆聞名，與附近黃屋、橙屋合成藍屋建築群。呢題只比較藍屋外牆主色。四張都係 AI 示意圖。",
   source("香港旅遊發展局 · 藍屋","https://www.discoverhongkong.com/eng/place-to-go/travel.guide-the-blue-house.html")),
  photo("ph49","clock",11,"行過尖沙咀前九廣鐵路鐘樓，邊張牆身材料先符合古蹟記錄？只睇主要牆面。",
   ["紅磚配淺色花崗石", "藍色磚配淺色石邊", "銀色金屬板配淺色石邊", "綠色磚配淺色石邊"],
   "鐘樓以紅磚及花崗石建成，紅色磚牆同淺色石材形成對比。呢題只比較材料配色，唔按鐘面時間判分。四張都係 AI 示意圖。",
   source("古物古蹟辦事處 · 前九廣鐵路鐘樓","https://www.amo.gov.hk/en/historic-buildings/monuments/kowloon/monuments_43/index.html")),
  photo("ph50","space",6,"香港太空館外形成日畀人叫做「菠蘿包」。只比較主要圓頂輪廓，邊張先啱？",
   ["蛋形圓穹頂", "四邊金字塔", "正方盒形", "尖錐形"],
   "香港太空館以獨特蛋形圓頂成為尖沙咀地標。呢題只比較輪廓，唔按牆面接縫或背景判分。四張都係 AI 示意圖。",
   source("香港太空館 · 關於我們","https://hk.space.museum/en/web/spm/about-us.html")),
  photo("ph51","centre",11,"沿尖沙咀海旁望香港文化中心，邊張主要屋頂輪廓最符合佢具代表性嘅建築外形？",
   ["有弧度嘅高低斜屋頂", "半球形圓頂", "尖角金字塔屋頂", "全平水平盒形屋頂"],
   "香港文化中心以高低起伏嘅斜面造型為特色。呢題只比較主要屋頂輪廓，唔以磁磚色差或旁邊建築判分。四張都係 AI 示意圖。",
   source("香港旅遊發展局 · 香港文化中心","https://www.discoverhongkong.com/eng/place-to-go/travel.guide-hong-kong-cultural-centre.html")),
  photo("ph52","eggroll",6,"餅店打開一罐傳統原味脆蛋卷。望吓開口切面，邊款先符合未加夾心嘅薄脆蛋卷？",
   ["薄脆餅皮捲成中空筒", "薄脆筒內填滿朱古力", "筒內塞滿麵包芯", "紫菜包白飯"],
   "傳統原味脆蛋卷以薄餅皮捲成筒狀，開口可以見到薄層同空心。呢題指定冇夾心款，只比較切面結構。四張都係 AI 示意圖。",
   source("香港貿易發展局 · 零食世界產品資料","https://worldofsnacks.hktdc.com/pdf/2024/Highlighted_Products/Interesting_Products.pdf")),
  photo("ph53","beard",11,"手拉龍鬚糖包住花生餡，邊張外層質地先符合呢款傳統糖果？",
   ["白色幼細糖絲", "透明琥珀色啫喱皮", "深啡朱古力殼", "粗身金黃炸麵條"],
   "龍鬚糖把糖拉成幼細絲線，再包入花生、芝麻等餡料。呢題只比較糖絲外層，唔以餡料種類判分。四張都係 AI 示意圖。",
   source("非物質文化遺產辦事處 · 香港非遺清單","https://www.icho.hk/documents/Intangible-Cultural-Heritage-Inventory/First_hkich_inventory_E.pdf")),
  photo("ph54","sugar",11,"懷舊糖蔥薄餅入面嗰件「糖蔥」，邊張切面最符合佢嘅特色？只睇中央餡料。",
   ["白色糖柱有密密中空孔道", "綠色蔥段", "冇孔嘅琥珀色啫喱", "冇孔嘅朱古力條"],
   "糖蔥薄餅嘅糖蔥係白色中空糖柱，切面帶細孔，由薄餅皮包住。個名有「蔥」，餡料仍然係糖製小食。四張都係 AI 示意圖。",
   source("南區區議會 · 地區美食資料","https://www.districtcouncils.gov.hk/south/doc/2024_2027/en/dc_meetings_doc/24967/S_2024_6_TC_ppt_1.pdf")),
  photo("ph55","piusik",11,"長洲太平清醮巡遊嘅「飄色」，邊張最能呈現表演者宛如凌空嘅特色？只比較人物位置。",
   ["人物由巧妙支架托高喺色櫃上方", "人物企喺色櫃旁嘅地面", "人物坐喺色櫃底部籃內", "人物只喺色櫃上嘅電視畫面出現"],
   "飄色小演員站在經過巧妙設計嘅支架上，由移動色櫃承托，遠睇好似凌空飄浮。呢題只比較巡遊呈現方式。四張都係 AI 示意圖。",
   source("非物質文化遺產辦事處 · 師傅到","https://www.icho.hk/tc/web/icho/2026_meet_the_masters_season1.html"))
 ]
};
const editionTen={
 ...editionEight,
 photos:[
  ...editionEight.photos,
  photo("ph56","murray",6,"赤柱美利樓嘅長廊由一排支柱承托。只比較柱身，邊張最符合呢座古建築嘅外觀？",
   ["淺色花崗石柱", "橙色交通圓筒", "金屬彈弓", "冇柱、長廊完全懸空"],
   "美利樓有寬闊長廊同花崗石柱，係古典建築嘅顯著特徵。呢題只比較長廊支柱，唔按窗門或背景判分。四張都係 AI 示意圖。",
   source("香港電影服務統籌科 · 美利樓","https://fpf.ccidahk.gov.hk/en/location/detail.php?id=369")),
  photo("ph57","pavilion",2,"南蓮園池水中央嘅圓滿閣，邊張主色同佢著名嘅外觀一致？只比較閣樓。",
   ["金黃色", "銀白色", "藍色", "綠色"],
   "圓滿閣以金色閣樓同旁邊紅橋成為南蓮園池嘅代表景觀。呢題只比較閣樓主色，唔按樹木或水面顏色判分。四張都係 AI 示意圖。",
   source("香港旅遊發展局 · 志蓮淨苑與南蓮園池","https://www.discoverhongkong.com/eng/place-to-go/travel.guide-chi-lin-nunnery-and-nan-lian-garden.html")),
  photo("ph58","tombolo",11,"橋咀洲同橋頭之間，退潮露出嘅「連島沙洲」最似邊張？只比較連接兩邊嘅地貌。",
   ["貼近水面嘅天然沙石帶", "架高嘅木橋", "有橋墩嘅混凝土天橋", "紅色充氣浮橋"],
   "連島沙洲係連接島嶼嘅天然沉積地貌，橋咀例子喺退潮時露出沙石帶。呢種地貌會隨潮水漲退而露出或被淹蓋。四張都係 AI 示意圖。",
   source("香港旅遊發展局 · 橋咀洲","https://www.discoverhongkong.com/eng/place-to-go/travel.guide-sharp-island.html")),
  photo("ph59","columns",11,"萬宜一帶嘅火山岩柱以六角柱狀節理聞名。比較柱頂截面，邊張最符合呢個地質特色？",
   ["多個不規則六邊形", "整齊正方形", "整齊三角形", "有空隙嘅圓形柱頂"],
   "西貢火山岩冷卻時形成柱狀節理，六角形岩柱係代表特色，天然截面亦會有變化。呢題比較六邊形輪廓，唔按每條柱嘅大小判分。四張都係 AI 示意圖。",
   source("香港世界地質公園 · 萬宜岩柱","https://www.geopark.gov.hk/en/about_us/news/20231020_Top10_Natural_Wonders_of_HK")),
  photo("ph60","buddha",11,"正面望天壇大佛，邊張手勢先啱？左右以佛像自己嘅方向為準。",
   ["右手舉起、左手放膝上", "左手舉起、右手放膝上", "雙手都舉起", "雙手都放膝上"],
   "天壇大佛右手舉起、手掌向外，左手放喺膝上。正面望相片時，佛像右手會出現喺畫面左邊。呢題只比較手勢。四張都係 AI 示意圖。",
   source("EarGuide · 天壇大佛導覽","https://www.earguide.app/en/audio-guide-hong-kong/audio-guide-tian-tan-buddha-hong-kong/")),
  photo("ph61","yaugok",6,"賀年小食油角，邊碟最符合傳統角仔嘅外形？只比較輪廓同封口。",
   ["半月形、封口捏花邊", "有中空洞嘅圓環", "扁平五角星", "方格窩夫"],
   "傳統油角常見半月形，包入餡料後沿邊捏出花紋，再炸至金黃。呢題只比較外形，唔以甜鹹餡料判分。四張都係 AI 示意圖。",
   source("萬里機構 · 賀年油角仔食譜","https://www.wanlibk.com/readers/preread/9789621473530.pdf")),
  photo("ph62","whitecake",11,"切開一件懷舊白糖糕，邊張內部質地最符合發酵蒸米糕？只睇切面。",
   ["白色糕身有直立蜂巢孔", "平滑透光白色啫喱", "層層薄酥皮", "實心白朱古力"],
   "白糖糕以米漿發酵後蒸成，切面可見直立、蜂巢狀氣孔。呢題比較孔洞結構，唔以酸甜程度判分。四張都係 AI 示意圖。",
   source("Yahoo 香港 · 懷舊白糖糕食譜","https://hk.news.yahoo.com/懷舊白糖糕-180001001.html")),
  photo("ph63","sugarpuff",6,"茶樓出一碟沙翁，切開後邊張最符合炸蛋球外脆內鬆嘅質地？",
   ["薄脆外層、內部蓬鬆帶大氣孔", "內部實心朱古力", "內部平滑綠色啫喱", "內部層層薄酥皮"],
   "沙翁又叫炸蛋球，圓渾表面沾砂糖，炸好後內部鬆軟帶空氣感。呢題比較切面，唔按表面糖粒多少判分。四張都係 AI 示意圖。",
   source("香港經濟日報 TOPick · 港式沙翁製法","https://topick.hket.com/article/3079918/")),
  photo("ph64","chickenbiscuit",6,"舊餅舖嘅傳統雞仔餅，邊款最符合常見焗餅賣相？只比較餅皮同質地。",
   ["金啡色扁餅、帶細粒餡料", "有眼有嘴嘅小雞糖霜曲奇", "透明琥珀色啫喱", "白色鬆軟蒸包"],
   "雞仔餅係鹹甜唐餅，常見金啡色焗餅皮，包入冰肉、芝麻等餡料。呢題比較常見焗餅質地，唔以個名猜一定要有小雞造型。四張都係 AI 示意圖。",
   source("U Food · 深水埗冰肉雞仔餅","https://ufood.com.hk/restaurant/news/detail/2991033/深水埗老字號-冰肉雞仔餅")),
  photo("ph65","fortune",2,"黃大仙廟求籤用嘅籤筒，傳統上裝住邊款物件？只比較筒內物。",
   ["一支支扁長竹籤", "圓形木球", "有點數嘅骰仔", "撲克牌"],
   "傳統求籤會搖動裝有竹籤嘅籤筒。籤筒同竹籤係常見嘅民俗器具。四張都係 AI 示意圖。",
   source("香港旅遊發展局 · 黃大仙祠","https://www.discoverhongkong.com/eng/place-to-go/travel.guide-wong-tai-sin-temple.html"))
 ]
};
export const DAILY_FEATURE_EDITION=10;
// A round uses the same edition for all 15 questions, including after resuming.
export const DAILY_FEATURE_BANKS={
 1:{photos:PHOTO_QUESTIONS,colloquial:COLLOQUIAL_QUESTIONS,seasons:SEASON_QUESTIONS,micro:MICRO_QUESTIONS},
 2:editionTwo,
 3:editionThree,
 4:editionFour,
 5:editionFive,
 6:editionFive,
 7:editionSeven,
 8:editionEight,
 9:editionEight,
 10:editionTen
};
const current=DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION];
export const DAILY_FEATURE_QUESTIONS=[...current.photos,...current.colloquial,...current.seasons.flat(),SOLSTICE_QUESTION,...current.micro];

export function dailyFeatureQuestion(day,index,edition=1){
 const {photos,colloquial,seasons,micro}=DAILY_FEATURE_BANKS[edition];
 if(edition>=9){
  const seed=(day*48271+1013904223)%2147483647;
  const slot=seed%photos.length,photo=photos[slot];
  if(index===photo.index)return photo;
  if(seed%2===1){
   const second=photos.slice(slot+1).concat(photos.slice(0,slot)).find(q=>q.index!==photo.index);
   if(index===second.index)return second;
  }
 }
 const photoInterval=edition>=6?1:3;
 if(edition<9&&(photoInterval===1||day%3===2)){
  const photo=photos[Math.floor(day/photoInterval)%photos.length];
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
