import {HK_CULTURE_2026_QUESTIONS} from './hk-culture-2026-questions.js';
import {CITY_DETAIL_QUESTIONS} from './city-detail-questions.js';
import {DAILY_LOGIC_QUESTIONS} from './daily-logic-questions.js';
import {STREET_REASONING_QUESTIONS} from './street-reasoning-questions.js';
import {REASONING_EXPANSION_QUESTIONS} from './reasoning-expansion-questions.js';
import {VARIATION_QUESTIONS} from './variation-questions.js';
import {WINTER_NEIGHBOURHOOD_QUESTIONS} from './winter-neighbourhood-questions.js';
import {NEIGHBOURHOOD_CHAPTER_QUESTIONS} from './neighbourhood-chapter-questions.js';
import {CITY_LIFE_EXTRA_QUESTIONS} from './city-life-extra-questions.js';
import {CULTURE_LIFE_EXTRA_QUESTIONS} from './culture-life-extra-questions.js';
import {DISTRICT_NATURE_EXTRA_QUESTIONS} from './district-nature-extra-questions.js';
import {CITY_CULTURE_QUESTIONS} from './city-culture-questions.js';
import {LOCAL_DISCOVERY_QUESTIONS} from './local-discovery-questions.js';
import {FAMILIAR_QUESTIONS} from './familiar-questions.js';
import {DISTRICT_QUESTIONS} from './district-questions.js';
import {NEIGHBOURHOOD_QUESTIONS} from './neighbourhood-questions.js';
import {LOCAL_QUESTIONS} from './local-questions.js';
import {STREET_OBSERVATION_QUESTIONS} from './street-observation-questions.js';
import {URBAN_QUESTIONS} from './urban-questions.js';
import {COMIC_QUESTIONS} from './comic-questions.js';
import {DAILY_DESIGN_QUESTIONS} from './daily-design-questions.js';
// Curated Traditional Chinese Hong Kong culture questions.
// Artwork is original illustration / pictograph demonstration, never a claimed historic facsimile.
export const CORE_QUESTIONS=Object.freeze([
  {
    "id": "e01",
    "tier": 1,
    "category": "景點",
    "question": "圖中的海港景觀，最接近香港哪一個著名海港？",
    "explanation": "維多利亞港把香港島與九龍半島分隔，也是香港最具代表性的海港景觀。",
    "hint": "我記得搭船過海，一邊係中環，另一邊可以去尖沙咀。",
    "art": "harbour",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "吐露港",
      "后海灣",
      "維多利亞港",
      "赤門海峽"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 58
    },
    "textQuestion": "香港島與九龍半島之間的海港，名稱是甚麼？"
  },
  {
    "id": "e02",
    "tier": 1,
    "category": "交通",
    "question": "圖中這種在街道上行走的雙層有軌交通工具，香港人常叫它甚麼？",
    "explanation": "香港電車的日常路線位於香港島，車鈴聲令它有「叮叮」的親切稱呼。",
    "hint": "唔係港鐵，係沿住馬路行、上落要行樓梯嗰種。",
    "art": "tram",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "山頂纜車",
      "輕鐵",
      "小巴（司機：有落呀！）",
      "叮叮"
    ],
    "answer": 3,
    "focus": {
      "x": 55,
      "y": 60
    },
    "textQuestion": "香港有軌雙層電車的常見別稱是甚麼？"
  },
  {
    "id": "e03",
    "tier": 1,
    "category": "交通",
    "question": "圖中綠白色、往返維港兩岸的船，最接近哪種香港交通服務？",
    "explanation": "天星小輪是往來維港兩岸的渡輪，亦是深受遊客歡迎的香港交通體驗。",
    "hint": "我上次坐佢過海，係有海風、冇路軌嘅。",
    "art": "ferry",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "天星小輪",
      "昂坪纜車",
      "山頂纜車",
      "香港電車"
    ],
    "answer": 0,
    "focus": {
      "x": 53,
      "y": 65
    },
    "textQuestion": "往返中環與尖沙咀、以綠白色渡輪為人熟悉的交通服務是甚麼？"
  },
  {
    "id": "e04",
    "tier": 1,
    "category": "景點",
    "question": "圖中山脊的伏臥輪廓，最令人聯想到哪座香港山峰？",
    "explanation": "獅子山的岩石外形令人聯想到伏臥的獅子，山峰亦成為香港的文化象徵。",
    "hint": "試吓望吓山脊嘅輪廓，似隻伏喺度嘅大型貓科動物。",
    "art": "lion",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "大帽山",
      "獅子山",
      "大東山",
      "太平山（搭纜車都算行山？）"
    ],
    "answer": 1,
    "focus": {
      "x": 55,
      "y": 38
    },
    "textQuestion": "象徵香港精神、外形似伏臥大型貓科動物的山峰是哪一座？"
  },
  {
    "id": "e05",
    "tier": 1,
    "category": "傳統節日",
    "question": "香港的龍舟競渡，最常與哪個傳統節日連在一起？",
    "explanation": "端午節的重要民俗包括龍舟競渡及吃粽子，香港多處水域都會舉行龍舟活動。",
    "hint": "呢個節日嘅應節食物通常用葉包住，入面有糯米。",
    "art": "dragon",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "重陽節",
      "清明節",
      "端午節",
      "冬至"
    ],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 55
    }
  },
  {
    "id": "e06",
    "tier": 1,
    "category": "傳統節日",
    "question": "傳統的中秋節是農曆哪一天？",
    "explanation": "中秋節在農曆八月十五，賞月、吃月餅及玩燈籠都是常見節慶活動。",
    "hint": "個名有個「秋」字，而賞月通常揀月圓嗰一晚。",
    "art": "lantern",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "五月初五",
      "七月初七",
      "九月初九（月餅遲到咗？）",
      "八月十五"
    ],
    "answer": 3,
    "focus": {
      "x": 55,
      "y": 45
    }
  },
  {
    "id": "e07",
    "tier": 1,
    "category": "傳統節日",
    "question": "長洲太平清醮最廣為人知的競賽活動是哪一項？",
    "explanation": "搶包山是長洲太平清醮的著名活動，選手攀上包山架搶取代表祝福的包。",
    "hint": "我記得選手要向上爬，而且成座架都係圓圓嘅包。",
    "art": "buns",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "搶包山",
      "搶花炮",
      "拋橄欖球",
      "競步過火"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 40
    }
  },
  {
    "id": "e08",
    "tier": 1,
    "category": "傳統節日",
    "question": "大坑舞火龍通常在哪個節日期間舉行？",
    "explanation": "大坑舞火龍是香港著名的中秋民俗活動，火龍身上插滿燃着的線香。",
    "hint": "唔係端午嗰種落水龍舟；呢條龍喺秋天嘅街上行。",
    "art": "dragon",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "聖誕節（聖誕老人接棒？）",
      "中秋節",
      "復活節",
      "元旦"
    ],
    "answer": 1,
    "focus": {
      "x": 55,
      "y": 55
    }
  },
  {
    "id": "e09",
    "tier": 1,
    "category": "飲食",
    "question": "圖中表面有裂紋酥皮的麵包，最常見的港式名稱是甚麼？",
    "explanation": "傳統菠蘿包的名稱來自表面酥皮的裂紋，並不代表麵包必須含有菠蘿果肉。",
    "hint": "留意係頂部嘅外觀，唔一定係入面嘅餡。",
    "art": "bun",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "雞尾包",
      "腸仔包",
      "菠蘿包",
      "豬仔包"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 58
    },
    "textQuestion": "港式麵包中，表面有裂紋酥皮、名字帶水果但通常不以該水果作餡的是甚麼？"
  },
  {
    "id": "e10",
    "tier": 1,
    "category": "飲食",
    "question": "圖中的茶色飲品，若以布袋反覆濾茶，最常被稱為甚麼？",
    "explanation": "港式奶茶用布袋反覆濾茶，布袋形態及染上的茶色令人聯想到絲襪。",
    "hint": "沖茶師傅會用佢隔走茶葉，唔係叫你將衣物放落杯茶。",
    "art": "milk",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "龍井茶",
      "檸檬可樂",
      "凍朱古力（朱古力放假中）",
      "絲襪奶茶"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 58
    },
    "textQuestion": "茶餐廳中，以布袋反覆濾茶再加奶的飲品，通常稱為甚麼？"
  },
  {
    "id": "e11",
    "tier": 1,
    "category": "飲食",
    "question": "茶餐廳餐牌上的「西多士」，通常是指哪類食物？",
    "explanation": "港式西多士以蘸蛋液的麵包煎或炸製，常配牛油、糖漿，也有花生醬等夾餡版本。",
    "hint": "個名最後兩個字同英文 toast 有關。",
    "art": "milk",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "蘸蛋液後煎或炸的多士",
      "一碗西式麵條",
      "冷凍水果沙律",
      "焗芝士通心粉"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 58
    }
  },
  {
    "id": "e12",
    "tier": 1,
    "category": "飲食",
    "question": "粵式點心「蝦餃」最具代表性的主要餡料是甚麼？",
    "explanation": "蝦餃以蝦為主要餡料，薄而略帶透明的餃皮也是它的特色。",
    "hint": "呢款點心個名已經俾咗一個好直接嘅海鮮線索。",
    "art": "bun",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "牛肉",
      "蝦",
      "栗子（蝦先生請咗假？）",
      "紅豆"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 58
    }
  },
  {
    "id": "e13",
    "tier": 1,
    "category": "景點",
    "question": "昂坪的天壇大佛位於香港哪一個島嶼？",
    "explanation": "天壇大佛位於大嶼山昂坪，與寶蓮禪寺相鄰。",
    "hint": "去嗰邊仲可以諗起昂坪纜車，同一個大島上亦有機場。",
    "art": "temple",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "長洲",
      "坪洲",
      "大嶼山",
      "蒲台島"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "e14",
    "tier": 1,
    "category": "景點",
    "question": "香港人常說的「山頂」旅遊區，主要位於哪個地區？",
    "explanation": "太平山頂位於香港島，遊客可從高處欣賞維多利亞港與城市景色。",
    "hint": "搭山頂纜車之前，出發點喺港島嘅中環一帶。",
    "art": "peak",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "九龍城",
      "元朗平原",
      "長洲",
      "香港島"
    ],
    "answer": 3,
    "focus": {
      "x": 55,
      "y": 40
    }
  },
  {
    "id": "e15",
    "tier": 1,
    "category": "景點",
    "question": "這座著名的舊九廣鐵路鐘樓，位於哪個旅遊區？",
    "explanation": "前九廣鐵路鐘樓位於尖沙咀海旁，鄰近香港文化中心及天星碼頭。",
    "hint": "附近有文化中心，又可以行去搭船過海。",
    "art": "clock",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "尖沙咀",
      "天水圍",
      "將軍澳",
      "赤柱"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 35
    },
    "textQuestion": "香港著名的舊九廣鐵路鐘樓，位於哪個旅遊區？"
  },
  {
    "id": "e16",
    "tier": 1,
    "category": "交通",
    "question": "香港「港鐵」最主要提供哪一類服務？",
    "explanation": "港鐵是香港主要的鐵路客運系統，服務市區及多個新市鎮。",
    "hint": "佢嘅英文簡稱有個 R，月台通常有路線圖。",
    "art": "tram",
    "source": {
      "label": "港鐵公司",
      "url": "https://www.mtr.com.hk/ch/customer/main/index.html"
    },
    "options": [
      "遠洋郵輪",
      "鐵路客運",
      "觀光直升機",
      "跨海貨船"
    ],
    "answer": 1,
    "focus": {
      "x": 55,
      "y": 60
    }
  },
  {
    "id": "e17",
    "tier": 1,
    "category": "社會",
    "question": "「八達通」最廣為人知的用途是哪一項？",
    "explanation": "八達通是香港常用的儲值支付工具，廣泛用於交通及零售付款。",
    "hint": "我搭車同買嘢都試過「嘟」一下。",
    "art": "star",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "測量風向",
      "收看免費電視",
      "交通及零售電子付款",
      "登記樹木品種"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "e18",
    "tier": 1,
    "category": "常識",
    "question": "香港的法定貨幣通常以哪個縮寫表示？",
    "explanation": "港元的國際貨幣代碼是 HKD，遊戲中的金額則只是虛擬獎金。",
    "hint": "三個英文字母，前兩個來自 Hong Kong。",
    "art": "star",
    "source": {
      "label": "香港金融管理局",
      "url": "https://www.hkma.gov.hk/chi/"
    },
    "options": [
      "JPY",
      "EUR",
      "KRW",
      "HKD"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "e19",
    "tier": 1,
    "category": "常識",
    "question": "香港天文台主要向公眾提供哪類資訊？",
    "explanation": "香港天文台負責天氣預報、警告及其他氣象服務。",
    "hint": "帶唔帶遮、颱風消息，我通常都會睇佢。",
    "art": "harbour",
    "source": {
      "label": "香港天文台",
      "url": "https://www.hko.gov.hk/tc/index.html"
    },
    "options": [
      "天氣及氣象資訊",
      "電影場次",
      "巴士失物清單",
      "商場折扣"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 58
    }
  },
  {
    "id": "e20",
    "tier": 1,
    "category": "體育",
    "question": "李麗珊為香港奪得奧運金牌的項目是甚麼？",
    "explanation": "李麗珊在1996年亞特蘭大奧運的女子滑浪風帆項目奪金。",
    "hint": "有海、有風，運動員企喺板上控制帆。",
    "art": "sport",
    "source": {
      "label": "中國香港體育協會暨奧林匹克委員會",
      "url": "https://www.hkolympic.org/"
    },
    "options": [
      "跳水",
      "滑浪風帆",
      "羽毛球",
      "射箭"
    ],
    "answer": 1,
    "focus": {
      "x": 53,
      "y": 52
    }
  },
  {
    "id": "e21",
    "tier": 1,
    "category": "體育",
    "question": "張家朗在2024年巴黎奧運奪金的劍擊項目是哪一種？",
    "explanation": "張家朗在2024年巴黎奧運成功衛冕男子個人花劍金牌。",
    "hint": "劍擊有三種劍，佢嗰種同江旻憓嗰種並唔一樣。",
    "art": "sport",
    "source": {
      "label": "中國香港體育協會暨奧林匹克委員會",
      "url": "https://www.hkolympic.org/"
    },
    "options": [
      "重劍",
      "佩劍",
      "花劍",
      "雙劍"
    ],
    "answer": 2,
    "focus": {
      "x": 53,
      "y": 52
    }
  },
  {
    "id": "e22",
    "tier": 1,
    "category": "體育",
    "question": "江旻憓在2024年巴黎奧運奪金的項目是甚麼？",
    "explanation": "江旻憓在2024年巴黎奧運贏得女子個人重劍金牌。",
    "hint": "佢用嘅劍種，名字有個形容重量嘅字。",
    "art": "sport",
    "source": {
      "label": "中國香港體育協會暨奧林匹克委員會",
      "url": "https://www.hkolympic.org/"
    },
    "options": [
      "女子個人花劍",
      "女子個人佩劍",
      "女子跳高",
      "女子個人重劍"
    ],
    "answer": 3,
    "focus": {
      "x": 53,
      "y": 52
    }
  },
  {
    "id": "e23",
    "tier": 1,
    "category": "體育",
    "question": "何詩蓓主要參與哪一類競技運動？",
    "explanation": "何詩蓓是香港游泳代表，曾在奧運自由泳項目獲得獎牌。",
    "hint": "佢比賽時要戴泳帽同泳鏡。",
    "art": "sport",
    "source": {
      "label": "中國香港體育協會暨奧林匹克委員會",
      "url": "https://www.hkolympic.org/"
    },
    "options": [
      "游泳",
      "場地單車",
      "帆船",
      "乒乓球"
    ],
    "answer": 0,
    "focus": {
      "x": 53,
      "y": 52
    }
  },
  {
    "id": "e24",
    "tier": 1,
    "category": "自然",
    "question": "米埔最著名的自然保育特色是哪一項？",
    "explanation": "米埔及內后海灣是重要濕地，為多種水鳥和候鳥提供棲息環境。",
    "hint": "我記得去嗰度通常帶望遠鏡，觀察喺水邊活動嘅動物。",
    "art": "river",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "高山冰川",
      "濕地及候鳥",
      "沙漠駱駝",
      "活火山"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "e25",
    "tier": 1,
    "category": "旅遊",
    "question": "香港哪一個地區常以海岸風景、離島及郊遊活動聞名？",
    "explanation": "西貢擁有豐富海岸及郊野資源，是香港常見的郊遊目的地。",
    "hint": "佢有「香港後花園」嘅常見稱呼，唔係購物街區。",
    "art": "geopark",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "旺角",
      "深水埗",
      "西貢",
      "銅鑼灣"
    ],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 60
    }
  },
  {
    "id": "e26",
    "tier": 1,
    "category": "象形文字",
    "question": "看這張圓形中間加一點的象形示意，它最接近哪個漢字的早期意象？",
    "explanation": "「日」的早期字形常用太陽的輪廓及內部記號表示太陽；這裡採用教學示意圖。",
    "hint": "諗吓白天提供光同熱嘅天體。",
    "art": "sun",
    "source": {
      "label": "香港教育局・中國語文教育",
      "url": "https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/"
    },
    "options": [
      "月",
      "山",
      "木",
      "日"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    },
    "textQuestion": "早期漢字以圓形中間加一點描繪天體，最接近哪個字？"
  },
  {
    "id": "e27",
    "tier": 1,
    "category": "象形文字",
    "question": "這張彎曲天體的象形示意，最接近哪個漢字？",
    "explanation": "「月」的早期意象與月亮外形有關；圖像只用來說明象形構字概念。",
    "hint": "佢嘅形狀會隨日子改變，有時圓，有時彎。",
    "art": "moon",
    "source": {
      "label": "香港教育局・中國語文教育",
      "url": "https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/"
    },
    "options": [
      "月",
      "日",
      "川",
      "木"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    },
    "textQuestion": "早期漢字以彎曲的天體形狀描繪天空景物，最接近哪個字？"
  },
  {
    "id": "e28",
    "tier": 1,
    "category": "象形文字",
    "question": "三個高低不同的山峰示意，最接近哪個漢字？",
    "explanation": "「山」以山峰輪廓表達山岳的概念，是常見的象形字例子。",
    "hint": "香港好多郊遊路線都會經過呢類地形。",
    "art": "mountain",
    "source": {
      "label": "香港教育局・中國語文教育",
      "url": "https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/"
    },
    "options": [
      "水",
      "山",
      "人",
      "口"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "e29",
    "tier": 1,
    "category": "象形文字",
    "question": "圖中的樹幹、樹枝與根部示意，最接近哪個漢字？",
    "explanation": "「木」的字形取意於樹木，樹幹、枝條及根部構成基本意象。",
    "hint": "佢可以長出枝葉，唔係天上嘅景物。",
    "art": "tree",
    "source": {
      "label": "香港教育局・中國語文教育",
      "url": "https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/"
    },
    "options": [
      "火",
      "月",
      "木",
      "日"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 50
    },
    "textQuestion": "在早期漢字的構形中，樹幹、樹枝與根部的意象，最接近哪個字？"
  },
  {
    "id": "e30",
    "tier": 1,
    "category": "象形文字",
    "question": "三道並列流動線條的河流示意，最接近哪個漢字？",
    "explanation": "「川」與河流的象形意象有關，並列線條可用來表達水流；這是教學示意。",
    "hint": "呢個字亦可以喺形容河流嘅詞語入面見到。",
    "art": "river",
    "source": {
      "label": "香港教育局・中國語文教育",
      "url": "https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/"
    },
    "options": [
      "山",
      "日",
      "門",
      "川"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m01",
    "tier": 2,
    "category": "地理",
    "question": "香港面積最大的天然島嶼是哪一個？",
    "explanation": "大嶼山是香港最大的天然島嶼，擁有山地、郊野及大型基建。",
    "hint": "昂坪、東涌同大澳都喺同一個大島。",
    "art": "mountain",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "香港島",
      "南丫島",
      "長洲",
      "大嶼山"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m02",
    "tier": 2,
    "category": "郊遊",
    "question": "香港最高的山峰是哪一座？",
    "explanation": "大帽山海拔957米，是香港最高的山峰。",
    "hint": "佢位於新界，名字唔係因為山頂有隻獅子。",
    "art": "mountain",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "大帽山",
      "獅子山",
      "太平山",
      "飛鵝山"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m03",
    "tier": 2,
    "category": "郊遊",
    "question": "麥理浩徑全長約多少公里？",
    "explanation": "麥理浩徑全長約100公里，是香港著名長途遠足徑，分為10段。",
    "hint": "佢嘅全長係一個整百數。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "25公里",
      "100公里",
      "50公里",
      "160公里"
    ],
    "answer": 1,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "m04",
    "tier": 2,
    "category": "郊遊",
    "question": "港島徑全長約多少公里？",
    "explanation": "港島徑全長約50公里，橫跨香港島多個郊野區域，分為8段。",
    "hint": "呢條路線比麥理浩徑短，大約係後者嘅一半。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "10公里",
      "100公里",
      "50公里",
      "200公里"
    ],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "m05",
    "tier": 2,
    "category": "郊遊",
    "question": "鳳凰徑全長約多少公里？",
    "explanation": "鳳凰徑是大嶼山的長途遠足徑，全長約70公里，分為12段。",
    "hint": "佢圍繞大嶼山多種山海景觀，長度介乎港島徑同麥理浩徑之間。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "15公里",
      "120公里",
      "250公里",
      "70公里"
    ],
    "answer": 3,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "m06",
    "tier": 2,
    "category": "郊遊",
    "question": "衛奕信徑全長約多少公里？",
    "explanation": "衛奕信徑全長約78公里，路線跨越香港島及新界，分為10段。",
    "hint": "佢唔係整數百公里，亦唔係只喺港島行一小圈。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "78公里",
      "18公里",
      "40公里",
      "150公里"
    ],
    "answer": 0,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "m07",
    "tier": 2,
    "category": "自然",
    "question": "東平洲最著名的層狀岩石，主要屬於哪一大類岩石？",
    "explanation": "東平洲以層理分明的沉積岩著名，與西貢火山岩區的地貌不同。",
    "hint": "一層一層累積，再經漫長歲月形成，係個關鍵。",
    "art": "geopark",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "花崗岩",
      "沉積岩",
      "大理岩",
      "人工混凝土"
    ],
    "answer": 1,
    "focus": {
      "x": 55,
      "y": 60
    }
  },
  {
    "id": "m08",
    "tier": 2,
    "category": "自然",
    "question": "萬宜水庫東壩附近著名的六角岩柱，主要與哪類地質作用有關？",
    "explanation": "西貢的六角形岩柱與古代火山活動及岩石冷卻收縮有關，並非人工切割出來。",
    "hint": "要諗地質形成過程，唔好當佢係工程砌出嚟。",
    "art": "geopark",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "現代人工切割",
      "海鹽直接結晶",
      "火山活動後的冷卻收縮",
      "珊瑚堆積"
    ],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 60
    }
  },
  {
    "id": "m09",
    "tier": 2,
    "category": "自然",
    "question": "橋咀洲與橋頭之間的連島沙洲，通常在甚麼潮汐情況較易露出？",
    "explanation": "連島沙洲在較低潮位時會露出；實際潮汐及天氣可查閱官方資料。",
    "hint": "水位低咗，原本被海水蓋住嘅地形先較容易見到。",
    "art": "geopark",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "高潮",
      "颱風最強時",
      "完全沒有潮汐時",
      "低潮"
    ],
    "answer": 3,
    "focus": {
      "x": 55,
      "y": 60
    }
  },
  {
    "id": "m10",
    "tier": 2,
    "category": "歷史",
    "question": "「PMQ元創方」的建築前身是哪一種設施？",
    "explanation": "PMQ元創方的前身是荷李活道已婚警察宿舍，現發展為創意及設計空間。",
    "hint": "佢個英文名字保留咗原本用途嘅縮寫。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "已婚警察宿舍",
      "製糖工廠",
      "渡輪船塢",
      "電影攝影棚"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m11",
    "tier": 2,
    "category": "歷史",
    "question": "大館所在的歷史建築群，原本包括警署、裁判司署和甚麼設施？",
    "explanation": "大館由中區警署、中央裁判司署及域多利監獄等建築活化而成。",
    "hint": "以前係一組同執法及司法有關嘅設施。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "機場",
      "監獄",
      "船廠",
      "天文台"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m12",
    "tier": 2,
    "category": "歷史",
    "question": "三棟屋博物館主要展示哪一種傳統村落文化？",
    "explanation": "荃灣三棟屋博物館以原有客家圍村建築及生活文化為重要內容。",
    "hint": "佢嘅前身唔係皇宮，而係香港本地一條傳統村落。",
    "art": "temple",
    "source": {
      "label": "康樂及文化事務署",
      "url": "https://www.lcsd.gov.hk/tc/"
    },
    "options": [
      "愛斯基摩冰屋文化",
      "草原蒙古包文化",
      "客家圍村文化",
      "地中海漁港文化"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m13",
    "tier": 2,
    "category": "景點",
    "question": "錦田吉慶圍位於香港哪一區？",
    "explanation": "吉慶圍位於新界元朗錦田，是香港著名圍村之一。",
    "hint": "留意「錦田」呢個地名，佢唔喺港島或者九龍市區。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "南區",
      "觀塘",
      "離島區",
      "元朗"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m14",
    "tier": 2,
    "category": "建築",
    "question": "志蓮淨苑的主要建築形式，常以哪個朝代的木構風格作為參考？",
    "explanation": "鑽石山志蓮淨苑以唐代風格木構建築著名，毗鄰南蓮園池。",
    "hint": "諗吓佛教建築同中國古代木構，唔係近代洋樓。",
    "art": "temple",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "唐代",
      "清代西式洋樓",
      "古羅馬帝國",
      "維多利亞時代"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m15",
    "tier": 2,
    "category": "文化",
    "question": "上環文武廟中的「文」與「武」，主要分別對應哪兩位神祇？",
    "explanation": "文武廟主要供奉文昌帝君及關聖帝君，分別代表文、武。",
    "hint": "其中一位同讀書功名有關，另一位係廣為人知嘅關帝。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "玉皇大帝與媽祖",
      "文昌帝君與關聖帝君",
      "天后與北帝",
      "土地公與財神"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m16",
    "tier": 2,
    "category": "傳統節日",
    "question": "香港的盂蘭勝會，一般多在農曆哪個月份舉行？",
    "explanation": "香港多個社區會在農曆七月舉行盂蘭相關民俗活動，形式與日期因社區而異。",
    "hint": "呢個月份喺民間習俗中，特別重視祭祀及普度。",
    "art": "lantern",
    "source": {
      "label": "康樂及文化事務署",
      "url": "https://www.lcsd.gov.hk/tc/"
    },
    "options": [
      "正月",
      "四月",
      "七月",
      "十二月"
    ],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 45
    }
  },
  {
    "id": "m17",
    "tier": 2,
    "category": "傳統節日",
    "question": "重陽節是農曆哪一天？",
    "explanation": "重陽節在農曆九月初九，香港常見習俗包括登高及祭祖。",
    "hint": "個節名講到兩個相同嘅陽數。",
    "art": "mountain",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "八月十五",
      "五月初五",
      "正月十五",
      "九月初九"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m18",
    "tier": 2,
    "category": "傳統節日",
    "question": "以下哪一個節日本身也是二十四節氣之一？",
    "explanation": "清明既是節氣名稱，也形成祭祖掃墓的重要節日，並非以固定農曆日期界定。",
    "hint": "唔好只睇農曆月份，要諗春季嘅節氣。",
    "art": "tree",
    "source": {
      "label": "香港天文台",
      "url": "https://www.hko.gov.hk/tc/index.html"
    },
    "options": [
      "清明",
      "端午",
      "中秋",
      "重陽"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m19",
    "tier": 2,
    "category": "飲食",
    "question": "傳統圍村「盆菜」最具代表性的進食方式是哪一項？",
    "explanation": "盆菜把多種食材分層盛在大盆，與新界圍村的宴聚文化關係密切。",
    "hint": "佢個名已經提示咗盛載器皿，而且通常係大家一齊食。",
    "art": "bun",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "每人一小杯冷飲",
      "多種食材分層放入大盆共同享用",
      "只吃生果不用熱食",
      "把所有食材磨成粉"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 58
    }
  },
  {
    "id": "m20",
    "tier": 2,
    "category": "傳統節日",
    "question": "長洲「包山節」所屬的傳統宗教民俗活動，正式常稱為甚麼？",
    "explanation": "長洲太平清醮包含多種儀式和社區活動，搶包山只是其中最為人熟悉的部分。",
    "hint": "個名稱有祈求平安、清醮嘅意思。",
    "art": "buns",
    "source": {
      "label": "康樂及文化事務署",
      "url": "https://www.lcsd.gov.hk/tc/"
    },
    "options": [
      "打小人",
      "七姐誕",
      "太平清醮",
      "冬至祭海"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 40
    }
  },
  {
    "id": "m21",
    "tier": 2,
    "category": "體育",
    "question": "李麗珊在1996年哪一個城市舉行的奧運奪金？",
    "explanation": "李麗珊在1996年亞特蘭大奧運贏得女子滑浪風帆金牌。",
    "hint": "呢屆奧運喺美國舉行，唔係澳洲嗰屆。",
    "art": "sport",
    "source": {
      "label": "中國香港體育協會暨奧林匹克委員會",
      "url": "https://www.hkolympic.org/"
    },
    "options": [
      "悉尼",
      "雅典",
      "北京",
      "亞特蘭大"
    ],
    "answer": 3,
    "focus": {
      "x": 53,
      "y": 52
    }
  },
  {
    "id": "m22",
    "tier": 2,
    "category": "體育",
    "question": "香港主辦東亞運動會是哪一年？",
    "explanation": "香港在2009年主辦第五屆東亞運動會，是本地大型體育盛事之一。",
    "hint": "喺2008北京奧運之後一年。",
    "art": "sport",
    "source": {
      "label": "中國香港體育協會暨奧林匹克委員會",
      "url": "https://www.hkolympic.org/"
    },
    "options": [
      "2009年",
      "1997年",
      "2016年",
      "2024年"
    ],
    "answer": 0,
    "focus": {
      "x": 53,
      "y": 52
    }
  },
  {
    "id": "m23",
    "tier": 2,
    "category": "體育",
    "question": "香港國際七人欖球賽的「七人」，指每隊在場上通常有多少名球員？",
    "explanation": "七人欖球與十五人欖球同屬欖球運動，但每隊場上人數及比賽節奏不同。",
    "hint": "題目問嘅唔係後備名額，係場上人數。",
    "art": "sport",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "5名",
      "7名",
      "11名",
      "15名"
    ],
    "answer": 1,
    "focus": {
      "x": 53,
      "y": 52
    }
  },
  {
    "id": "m24",
    "tier": 2,
    "category": "地理",
    "question": "獅子山一帶的山脊，常被視為九龍與哪個地區之間的地理分隔？",
    "explanation": "獅子山及九龍群山位於九龍與新界之間，從兩側眺望都有不同城市景觀。",
    "hint": "山北面可以諗起沙田等新市鎮。",
    "art": "lion",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "澳門",
      "海南島",
      "新界",
      "台灣"
    ],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 38
    }
  },
  {
    "id": "m25",
    "tier": 2,
    "category": "景點",
    "question": "重慶大廈位於香港哪一個地區？",
    "explanation": "重慶大廈位於尖沙咀彌敦道，以多元文化、旅館及不同地區餐飲聞名。",
    "hint": "佢喺一條好出名嘅九龍大街，唔係郊外村落。",
    "art": "harbour",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "大澳",
      "上水",
      "赤柱",
      "尖沙咀"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 58
    }
  },
  {
    "id": "m26",
    "tier": 2,
    "category": "旅遊",
    "question": "鯉魚門最廣為遊客熟悉的飲食體驗是哪一項？",
    "explanation": "鯉魚門以海港村落風貌及海鮮餐飲體驗聞名。",
    "hint": "從地名同海邊環境去諗，答案同漁港飲食有關。",
    "art": "ferry",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "海鮮餐飲",
      "雪山火鍋",
      "咖啡種植園",
      "葡萄酒莊"
    ],
    "answer": 0,
    "focus": {
      "x": 53,
      "y": 65
    }
  },
  {
    "id": "m27",
    "tier": 2,
    "category": "旅遊",
    "question": "香港著名的玉器市場主要位於哪個傳統市區一帶？",
    "explanation": "油麻地一帶的玉器市場及相關街道，是香港傳統旅遊及市集文化的一部分。",
    "hint": "諗吓九龍舊區，附近仲有廟街。",
    "art": "temple",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "東涌",
      "油麻地",
      "將軍澳",
      "粉嶺"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m28",
    "tier": 2,
    "category": "文化",
    "question": "粵劇常說的「唱、唸、做、打」中，「唸」主要指甚麼？",
    "explanation": "唱、唸、做、打是戲曲表演的基本功分類；「唸」涉及唸白與語言表達。",
    "hint": "唔一定係唱旋律，但觀眾仍然會聽到角色用聲音講故事。",
    "art": "calligraphy",
    "source": {
      "label": "康樂及文化事務署",
      "url": "https://www.lcsd.gov.hk/tc/"
    },
    "textOnly": true,
    "options": [
      "畫舞台背景",
      "出售戲票",
      "唸白及說話表達",
      "調校燈光"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m29",
    "tier": 2,
    "category": "書法",
    "question": "草書相對楷書，常見哪一種書寫特徵？",
    "explanation": "草書常以省筆、連筆及流暢筆勢形成風格，辨識時要留意字形的變化。",
    "hint": "留意「草」唔係顏色，而係書寫形態同筆勢。",
    "art": "calligraphy",
    "source": {
      "label": "香港教育局・中國語文教育",
      "url": "https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/"
    },
    "textOnly": true,
    "options": [
      "每字必須四四方方且禁止連筆",
      "只能以白色顏料書寫",
      "完全不用毛筆",
      "筆畫連綿、省簡而富流動感"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "m30",
    "tier": 2,
    "category": "景點",
    "question": "南蓮園池與志蓮淨苑相鄰，位於哪個九龍地區？",
    "explanation": "南蓮園池及志蓮淨苑位於鑽石山，是市區中可欣賞園林及木構建築的景點。",
    "hint": "附近港鐵站嘅名字同一種珍貴石頭有關。",
    "art": "temple",
    "source": {
      "label": "香港旅遊發展局",
      "url": "https://www.discoverhongkong.com/tc/"
    },
    "options": [
      "鑽石山",
      "土瓜灣",
      "尖沙咀",
      "荔枝角"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h01",
    "tier": 2,
    "category": "郊遊",
    "question": "麥理浩徑官方分為多少段？",
    "explanation": "麥理浩徑全長約100公里，官方分為10段；每段長度及難度並不相同。",
    "hint": "總長約一百公里，分段數係個整十數。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "10段",
      "8段",
      "12段",
      "16段"
    ],
    "answer": 0,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "h02",
    "tier": 2,
    "category": "郊遊",
    "question": "港島徑官方分為多少段？",
    "explanation": "港島徑全長約50公里，官方分為8段，其中第8段包含龍脊一帶。",
    "hint": "呢條只喺香港島嘅長途徑，分段比麥理浩徑少。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "6段",
      "8段",
      "10段",
      "12段"
    ],
    "answer": 1,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "h03",
    "tier": 2,
    "category": "郊遊",
    "question": "鳳凰徑官方分為多少段？",
    "explanation": "鳳凰徑全長約70公里，官方分為12段，路線主要在大嶼山。",
    "hint": "比麥理浩徑嘅分段數多兩段。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "8段",
      "10段",
      "12段",
      "20段"
    ],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "h04",
    "tier": 2,
    "category": "郊遊",
    "question": "衛奕信徑官方分為多少段？",
    "explanation": "衛奕信徑全長約78公里，官方分為10段，橫跨香港島與新界。",
    "hint": "佢同麥理浩徑嘅分段數目相同，但全長唔相同。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "5段",
      "8段",
      "14段",
      "10段"
    ],
    "answer": 3,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "h05",
    "tier": 3,
    "category": "郊遊",
    "question": "港島徑第8段的官方起訖點是哪一組？",
    "explanation": "港島徑第8段由土地灣至大浪灣，途經著名的龍脊山脊。",
    "hint": "龍脊屬於港島東南部路段，終點喺一個海灣。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "土地灣至大浪灣",
      "大潭道至土地灣",
      "柏架山道至大潭道",
      "黃泥涌峽至柏架山道"
],
    "answer": 0,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "h06",
    "tier": 3,
    "category": "郊遊",
    "question": "麥理浩徑第1段的官方起訖點是哪一組？",
    "explanation": "麥理浩徑第1段由北潭涌至浪茄，路線經萬宜水庫一帶。",
    "hint": "呢段係成條路線嘅開端，會經過水庫景色。",
    "art": "geopark",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "浪茄至北潭凹",
      "北潭涌至浪茄",
      "北潭凹至企嶺下",
      "企嶺下至大老山"
],
    "answer": 1,
    "focus": {
      "x": 55,
      "y": 60
    }
  },
  {
    "id": "h07",
    "tier": 3,
    "category": "郊遊",
    "question": "麥理浩徑第2段的官方起訖點是哪一組？",
    "explanation": "麥理浩徑第2段由浪茄至北潭凹，途經西貢東多處山海景觀。",
    "hint": "接住第1段嘅終點出發，仍然喺西貢區域。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "北潭涌至浪茄",
      "北潭凹至企嶺下",
      "浪茄至北潭凹",
      "企嶺下至大老山"
],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "h08",
    "tier": 3,
    "category": "郊遊",
    "question": "衛奕信徑第1段的官方起訖點是哪一組？",
    "explanation": "衛奕信徑第1段由赤柱峽道至黃泥涌水塘，位於香港島南部。",
    "hint": "呢條路線由港島南面開始，唔係由新界山區開始。",
    "art": "trail",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "陽明山莊至鰂魚涌",
      "藍田至井欄樹",
      "井欄樹至沙田坳",
      "赤柱峽道至黃泥涌水塘"
],
    "answer": 3,
    "focus": {
      "x": 55,
      "y": 62
    }
  },
  {
    "id": "h09",
    "tier": 3,
    "category": "郊遊",
    "question": "鳳凰徑第3段的官方起訖點是哪一組？",
    "explanation": "鳳凰徑第3段由伯公坳至昂坪，途經鳳凰山，是大嶼山的山區路段。",
    "hint": "終點可以聯想到大佛一帶，而起點係一個山坳。",
    "art": "mountain",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "伯公坳至昂坪",
      "南山至伯公坳",
      "昂坪至深屈道",
      "梅窩至南山"
],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h10",
    "tier": 2,
    "category": "郊遊",
    "question": "伯公坳主要位於哪兩座大嶼山山峰之間？",
    "explanation": "伯公坳是大嶼山鳳凰山與大東山之間的重要山坳。",
    "hint": "兩座都係大嶼山著名高峰，唔好揀新界山峰。",
    "art": "mountain",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "大帽山與獅子山",
      "鳳凰山與大東山",
      "太平山與歌賦山",
      "飛鵝山與馬鞍山"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h11",
    "tier": 3,
    "category": "自然",
    "question": "香港聯合國教科文組織世界地質公園的兩大地質區域，通常概括為哪一組？",
    "explanation": "香港地質公園主要展示西貢火山岩地貌及新界東北沉積岩地貌。",
    "hint": "一邊有六角岩柱，另一邊可以諗起東平洲嘅層狀岩石。",
    "art": "geopark",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "西貢沉積岩與新界東北火山岩",
      "西貢花崗岩與新界東北石灰岩",
      "西貢火山岩與新界東北沉積岩",
      "西貢火山岩與新界西北沉積岩"
],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 60
    }
  },
  {
    "id": "h12",
    "tier": 2,
    "category": "歷史",
    "question": "尖沙咀鐘樓原本屬於哪一個鐵路設施？",
    "explanation": "鐘樓是前九廣鐵路尖沙咀總站的遺存，見證九龍鐵路及海旁的變遷。",
    "hint": "佢嘅歷史比今日港鐵部分路線早好多，而且同往廣州嘅鐵路有關。",
    "art": "clock",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "港鐵黃埔站",
      "機場快綫香港站",
      "山頂纜車山頂站",
      "九廣鐵路尖沙咀總站"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 35
    }
  },
  {
    "id": "h13",
    "tier": 2,
    "category": "文化",
    "question": "香港茶具文物館設於哪一個公園內？",
    "explanation": "茶具文物館設於香港公園內的旗桿屋，展示茶具及中國飲茶文化。",
    "hint": "位置喺港島金鐘一帶，唔係尖沙咀嘅公園。",
    "art": "milk",
    "source": {
      "label": "康樂及文化事務署",
      "url": "https://www.lcsd.gov.hk/tc/"
    },
    "options": [
      "香港公園",
      "九龍公園",
      "維多利亞公園",
      "沙田公園"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 58
    }
  },
  {
    "id": "h14",
    "tier": 3,
    "category": "歷史",
    "question": "香港醫學博物館所在的歷史建築，前身主要是哪一種設施？",
    "explanation": "香港醫學博物館設於上環舊病理學院，建築及展覽均與香港醫學發展有關。",
    "hint": "建築原本就同醫學研究有關，唔係近年先轉成醫療主題。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "舊細菌學研究所附屬宿舍",
      "舊病理學院",
      "舊精神病院",
      "舊維多利亞醫院產科大樓"
],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h15",
    "tier": 2,
    "category": "歷史",
    "question": "聚星樓位於香港哪一條著名文物徑沿線？",
    "explanation": "聚星樓位於元朗屏山，是屏山文物徑沿線的重要古蹟。",
    "hint": "佢喺新界西面、同鄧氏聚居歷史有關嘅地區。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "龍躍頭文物徑",
      "中西區文物徑",
      "屏山文物徑",
      "大潭水務文物徑"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h16",
    "tier": 3,
    "category": "歷史",
    "question": "著名古蹟「大夫第」位於元朗哪個地方？",
    "explanation": "大夫第位於元朗新田，是一座具有華南傳統建築特色的歷史宅第。",
    "hint": "個地名有「田」字，但唔係錦田嗰個圍村。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "錦田",
      "八鄉",
      "屏山",
      "新田"
],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h17",
    "tier": 2,
    "category": "歷史",
    "question": "「曾大屋」位於香港哪一區？",
    "explanation": "曾大屋位於沙田，是香港具代表性的客家圍村建築之一。",
    "hint": "呢條傳統村落喺城門河流域一帶。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "沙田",
      "西貢",
      "深水埗",
      "離島區"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h18",
    "tier": 2,
    "category": "歷史",
    "question": "「龍躍頭文物徑」主要位於哪個新界地區？",
    "explanation": "龍躍頭文物徑位於粉嶺一帶，串連鄧氏聚居地區的多處歷史建築。",
    "hint": "佢喺新界北部，唔係元朗屏山嗰條。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "屯門",
      "粉嶺",
      "荃灣",
      "西貢"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h19",
    "tier": 3,
    "category": "歷史",
    "question": "李鄭屋古墓被認為主要屬於哪個歷史時期？",
    "explanation": "李鄭屋古墓一般被認為屬於東漢時期，是香港重要的考古遺址。",
    "hint": "年代遠早於宋朝，唔係近代圍村墓葬。",
    "art": "temple",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "options": [
      "唐代",
      "南宋",
      "東漢",
      "清代"
    ],
    "answer": 2,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h20",
    "tier": 3,
    "category": "歷史",
    "question": "佛堂門石刻記載的紀年，屬於哪個朝代？",
    "explanation": "佛堂門石刻位於大廟灣一帶，石刻紀年為南宋咸淳十年，是研究香港歷史的重要資料。",
    "hint": "要諗宋朝，而且係宋室南遷之後嘅時期。",
    "art": "calligraphy",
    "source": {
      "label": "古物古蹟辦事處",
      "url": "https://www.amo.gov.hk/tc/home/"
    },
    "textOnly": true,
    "options": [
      "西漢",
      "明代",
      "清代",
      "南宋"
    ],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h21",
    "tier": 3,
    "category": "文化",
    "question": "香港民間書寫者「九龍皇帝」的本名是甚麼？",
    "explanation": "曾灶財以在香港街頭書寫獨特文字聞名，被俗稱為「九龍皇帝」。本題以文字回顧香港街頭書寫文化。",
    "hint": "佢唔係小說家，亦唔係填詞人，係一位長年在街頭書寫嘅人物。",
    "art": "calligraphy",
    "source": {
      "label": "康樂及文化事務署",
      "url": "https://www.lcsd.gov.hk/tc/"
    },
    "textOnly": true,
    "options": [
      "曾灶財",
      "曾國藩",
      "曾灶榮",
      "曾財灶"
],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h22",
    "tier": 3,
    "category": "自然",
    "question": "米埔及內后海灣濕地在1995年獲列入哪一項國際濕地名錄？",
    "explanation": "米埔及內后海灣於1995年獲指定為拉姆薩爾濕地，反映其國際濕地保育價值。",
    "hint": "呢個公約專門同濕地保育有關。",
    "art": "river",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "《世界遺產公約》世界遺產名錄",
      "拉姆薩爾公約國際重要濕地名錄",
      "聯合國教科文組織世界地質公園網絡",
      "聯合國教科文組織生物圈保護區網絡"
],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h23",
    "tier": 2,
    "category": "自然",
    "question": "海下灣海岸公園最著名的海洋生態特色之一是甚麼？",
    "explanation": "西貢海下灣海岸公園具有豐富海洋生態，珊瑚群落是其中的重要特色。",
    "hint": "唔使潛到幾千米深，呢種生物會形成海底群落。",
    "art": "geopark",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "永久海冰",
      "深海熱泉",
      "珊瑚群落",
      "大型海帶森林"
    ],
    "answer": 2,
    "focus": {
      "x": 55,
      "y": 60
    }
  },
  {
    "id": "h24",
    "tier": 2,
    "category": "自然",
    "question": "鶴咀海岸保護區位於香港哪個大區域？",
    "explanation": "鶴咀海岸保護區位於香港島東南部，是本地重要海岸及海洋保育地點。",
    "hint": "位置近石澳一帶，唔係新界北面嘅島嶼。",
    "art": "geopark",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "大嶼山西北部",
      "新界西北平原",
      "東平洲北岸",
      "香港島東南部"
    ],
    "answer": 3,
    "focus": {
      "x": 55,
      "y": 60
    }
  },
  {
    "id": "h25",
    "tier": 2,
    "category": "郊遊",
    "question": "香港的「大東山」常見英文名稱是甚麼？",
    "explanation": "大東山的英文名稱是 Sunset Peak，位於大嶼山。",
    "hint": "個英文名字同太陽落山嘅時刻有關。",
    "art": "mountain",
    "source": {
      "label": "漁農自然護理署",
      "url": "https://www.afcd.gov.hk/tc_chi/"
    },
    "options": [
      "Sunset Peak",
      "Victoria Peak",
      "Lion Rock",
      "Tai Mo Shan"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h26",
    "tier": 3,
    "category": "體育",
    "question": "在2024年巴黎奧運，何詩蓓取得銅牌的兩項個人賽事是哪一組？",
    "explanation": "何詩蓓在2024年巴黎奧運取得女子100米及200米自由泳銅牌；不要與東京奧運的銀牌混淆。",
    "hint": "兩項距離相差一倍，泳式係佢最擅長嗰一種。",
    "art": "sport",
    "source": {
      "label": "中國香港體育協會暨奧林匹克委員會",
      "url": "https://www.hkolympic.org/"
    },
    "options": [
      "女子100米及200米背泳",
      "女子100米及200米自由泳",
      "女子50米及100米自由泳",
      "女子200米及400米自由泳"
],
    "answer": 1,
    "focus": {
      "x": 53,
      "y": 52
    }
  },
  {
    "id": "h27",
    "tier": 3,
    "category": "體育",
    "question": "張家朗首次取得奧運金牌，來自哪一屆奧運？",
    "explanation": "張家朗在2020東京奧運男子個人花劍奪金；該屆因疫情延至2021年舉行。",
    "hint": "要分清楚賽會正式名稱嘅年份，同實際舉行年份。",
    "art": "sport",
    "source": {
      "label": "中國香港體育協會暨奧林匹克委員會",
      "url": "https://www.hkolympic.org/"
    },
    "options": [
      "2012倫敦奧運",
      "2016里約熱內盧奧運",
      "2020東京奧運（2021年舉行）",
      "2008北京奧運"
    ],
    "answer": 2,
    "focus": {
      "x": 53,
      "y": 52
    }
  },
  {
    "id": "h28",
    "tier": 3,
    "category": "書法",
    "question": "在傳統「六書」構字分類中，「江」通常被視為哪一類？",
    "explanation": "「江」一般以「水」作形旁、「工」作聲旁，是常見的形聲字例子。",
    "hint": "一部分提示意義，另一部分同讀音有關。",
    "art": "calligraphy",
    "source": {
      "label": "香港教育局・中國語文教育",
      "url": "https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/"
    },
    "textOnly": true,
    "options": [
      "象形",
      "指事",
      "會意",
      "形聲"
],
    "answer": 3,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h29",
    "tier": 2,
    "category": "書法",
    "question": "「休」由人與木組合，用來表示人在樹旁休息的意象，通常屬於哪類構字？",
    "explanation": "「休」通常被用作會意字例子，由兩個構件組合表達新的意思。",
    "hint": "呢題重點係兩個構件一齊表意，唔係一邊只負責讀音。",
    "art": "tree",
    "source": {
      "label": "香港教育局・中國語文教育",
      "url": "https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/"
    },
    "textOnly": true,
    "options": [
      "會意",
      "純粹象形",
      "假借",
      "轉注"
    ],
    "answer": 0,
    "focus": {
      "x": 50,
      "y": 50
    }
  },
  {
    "id": "h30",
    "tier": 2,
    "category": "書法",
    "question": "傳統書法中，「篆、隸、楷、行、草」主要是在分類甚麼？",
    "explanation": "篆書、隸書、楷書、行書及草書是常見的漢字書體分類，不同書體有各自的筆畫及結構特徵。",
    "hint": "佢哋可以用同一種紙墨書寫，差別唔在工具材料。",
    "art": "calligraphy",
    "source": {
      "label": "香港教育局・中國語文教育",
      "url": "https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/"
    },
    "textOnly": true,
    "options": [
      "紙張尺寸",
      "書體",
      "墨色濃度",
      "裝裱方向"
    ],
    "answer": 1,
    "focus": {
      "x": 50,
      "y": 50
    }
  }
].map(q=>Object.freeze({...q,options:Object.freeze(q.options),source:Object.freeze(q.source),focus:Object.freeze(q.focus)})));

export const QUESTIONS=Object.freeze([...CORE_QUESTIONS,...URBAN_QUESTIONS,...COMIC_QUESTIONS,...DAILY_DESIGN_QUESTIONS,...STREET_OBSERVATION_QUESTIONS,...LOCAL_QUESTIONS,...NEIGHBOURHOOD_QUESTIONS,...DISTRICT_QUESTIONS,...FAMILIAR_QUESTIONS,...CITY_CULTURE_QUESTIONS,...LOCAL_DISCOVERY_QUESTIONS,...CITY_LIFE_EXTRA_QUESTIONS,...CULTURE_LIFE_EXTRA_QUESTIONS,...DISTRICT_NATURE_EXTRA_QUESTIONS,...NEIGHBOURHOOD_CHAPTER_QUESTIONS,...WINTER_NEIGHBOURHOOD_QUESTIONS,...VARIATION_QUESTIONS,...REASONING_EXPANSION_QUESTIONS,...STREET_REASONING_QUESTIONS,...DAILY_LOGIC_QUESTIONS,...CITY_DETAIL_QUESTIONS,...HK_CULTURE_2026_QUESTIONS]);
