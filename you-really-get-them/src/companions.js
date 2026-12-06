import {CARDS} from './gacha.js';
export const EFFECTS=Object.freeze({
 clue:{label:'重讀線索',description:'標示題目一句線索 · 每局一次'},
 time:{label:'暫停倒數',description:'題目倒數暫停 5 秒 · 每局一次'},
 bonus:{label:'收工津貼',description:'成功存活額外 20 SC'},
 eliminate:{label:'排雷刪錯',description:'劃掉 1 個錯誤選項 · 每局一次'},
 shield:{label:'求生護盾',description:'本題答錯傷害減半且擋必殺 · 每局一次'},
 radar:{label:'地雷雷達',description:'標示最致命 1 個地雷選項 · 每局一次'},
 reroll:{label:'甩鍋換題',description:'換一題同類型普通題 · 每局一次'},
 rewind:{label:'時光倒流',description:'本題答錯免扣血重選一次 · 每局一次'}
});
// Rarity changes presentation only; every tier offers all eight fixed effects.
export const SKILLS={
 "w_1":{"kind":"clue","name":"口硬眼利","quip":"我才沒幫你，只係證據太礙眼。"},
 "w_2":{"kind":"clue","name":"重讀案情","quip":"證據一直在這裡，你個腦剛才落了樓買東西。"},
 "w_3":{"kind":"clue","name":"白月光・重點劃線","quip":"白月光天使幫你把題目重點劃出來了，答案自己對號入座。"},
 "m_1":{"kind":"time","name":"齒輪上油","quip":"等陣，個腦只得一粒齒輪，轉彎要排隊。"},
 "m_2":{"kind":"time","name":"真・最後五秒","quip":"今次真係最後一下。"},
 "m_3":{"kind":"bonus","name":"黑卡找續","quip":"二十蚊都係錢，霸總都有儲印花。"},
 "d_1":{"kind":"eliminate","name":"短腿柯・先刪一雷","quip":"短腿柯基幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "d_2":{"kind":"clue","name":"拆穿現場","quip":"梳化我拆過，呢句幫你拆解。"},
 "d_3":{"kind":"bonus","name":"散步車馬費","quip":"不走可以，生還先有車馬費。"},
 "c_1":{"kind":"bonus","name":"罐頭找續","quip":"不要全買罐罐，留返少少給自己。"},
 "c_2":{"kind":"time","name":"虛空黑・暫停喘氣","quip":"虛空黑貓幫你按住倒數五秒，深呼吸想清楚再按。"},
 "c_3":{"kind":"time","name":"御准停鐘","quip":"朕准你再諗，不准你亂摸肚。"},
 "w_4":{"kind":"bonus","name":"杯底回贈","quip":"珍珠吸晒，杯底還有二十蚊。"},
 "m_4":{"kind":"clue","name":"電車瞓・案情放大鏡","quip":"電車瞓覺王幫你把題目重點劃出來了，答案自己對號入座。"},
 "d_4":{"kind":"time","name":"空碗控・先停五秒","quip":"空碗控訴犬幫你按住倒數五秒，深呼吸想清楚再按。"},
 "c_4":{"kind":"bonus","name":"紙箱租金","quip":"租金收到，今次不收你按金。"},
 "w_5":{"kind":"eliminate","name":"餐牌選・先刪一雷","quip":"餐牌選擇困難幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "m_5":{"kind":"shield","name":"樹枝見・厚臉皮盾","quip":"樹枝見習勇者替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "d_5":{"kind":"radar","name":"散步手・雷區偵查","quip":"散步手掣犬掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "c_5":{"kind":"reroll","name":"鍵盤監・換題救急","quip":"鍵盤監工直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "w_6":{"kind":"shield","name":"雨天搬・厚臉皮盾","quip":"雨天搬運隊長替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "m_6":{"kind":"bonus","name":"開蓋服務費","quip":"今次不駛扭開銀包，錢已經出來。"},
 "d_6":{"kind":"bonus","name":"拖鞋藏金","quip":"拖鞋找返，仲跌了二十蚊出來。"},
 "c_6":{"kind":"radar","name":"水杯測・雷區偵查","quip":"水杯測試官掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "w_7":{"kind":"eliminate","name":"零食案・先刪一雷","quip":"零食案情分析師幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "m_7":{"kind":"bonus","name":"鑊底散紙","quip":"鑊氣不吃得，津貼可以袋。"},
 "d_7":{"kind":"eliminate","name":"星際柯・先刪一雷","quip":"星際柯基司令幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "c_7":{"kind":"shield","name":"沙發宇・厚臉皮盾","quip":"沙發宇宙皇帝替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "d_8":{"kind":"rewind","name":"博美保・回溯補考","quip":"博美保安隊長已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "d_9":{"kind":"clue","name":"鼻尖辦案","quip":"聞到線索，未聞到你開竅。"},
 "d_10":{"kind":"bonus","name":"迎賓利是","quip":"歡迎生還，尾巴同利是一齊到。"},
 "d_11":{"kind":"reroll","name":"臘腸梳・換題救急","quip":"臘腸梳化長租客直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "d_12":{"kind":"shield","name":"邊牧戰・厚臉皮盾","quip":"邊牧戰術教練替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "d_13":{"kind":"bonus","name":"紙巾回收金","quip":"紙巾不夠完整，二十蚊就齊整。"},
 "d_14":{"kind":"radar","name":"薩摩耶・雷區偵查","quip":"薩摩耶雲端艦長掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "d_15":{"kind":"bonus","name":"消防加餸費","quip":"火場出回來，今晚可以加餸。"},
 "c_8":{"kind":"time","name":"英短包・時間靜止","quip":"英短包裹驗收官幫你按住倒數五秒，深呼吸想清楚再按。"},
 "c_9":{"kind":"eliminate","name":"暹羅深・清障術","quip":"暹羅深夜主唱幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "c_10":{"kind":"rewind","name":"美短鍵・回溯補考","quip":"美短鍵盤總監已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "c_11":{"kind":"bonus","name":"抱枕藏私房","quip":"我坐住的不只係梳化，還有散紙。"},
 "c_12":{"kind":"bonus","name":"城堡退按金","quip":"成功出城，按金退返二十。"},
 "c_13":{"kind":"radar","name":"孟加拉・雷區偵查","quip":"孟加拉紙箱探險家掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "c_14":{"kind":"reroll","name":"挪威森・換題救急","quip":"挪威森林守護者直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "c_15":{"kind":"bonus","name":"曬太陽分紅","quip":"曬足一日，利息係二十蚊。"},
 "w_8":{"kind":"shield","name":"毛毯充・血量保險","quip":"毛毯充電員替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "w_9":{"kind":"clue","name":"夜市探燈","quip":"燈箱這麼光，不要漏了眼前呢句。"},
 "w_10":{"kind":"reroll","name":"行程控・換題救急","quip":"行程控場總監直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "w_11":{"kind":"rewind","name":"休息結・回溯補考","quip":"休息結界女王已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "m_8":{"kind":"bonus","name":"薯條守衛糧","quip":"最後一條留給你，散紙都係。"},
 "m_9":{"kind":"time","name":"傢俬組・慢半拍鐘","quip":"傢俬組裝勇者幫你按住倒數五秒，深呼吸想清楚再按。"},
 "m_10":{"kind":"rewind","name":"公園大・回溯補考","quip":"公園大導演已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "m_11":{"kind":"clue","name":"星際補・語氣拆解","quip":"星際補眠法師幫你把題目重點劃出來了，答案自己對號入座。"},
 "d_16":{"kind":"bonus","name":"試味出糧","quip":"試味不准偷食，收工可以領錢。"},
 "d_17":{"kind":"bonus","name":"沙龍貼士","quip":"個髮型先不評論，生還有貼士。"},
 "d_18":{"kind":"clue","name":"阿富汗・句意定位","quip":"阿富汗秀髮巨星幫你把題目重點劃出來了，答案自己對號入座。"},
 "d_19":{"kind":"bonus","name":"雪山救援糧","quip":"平安返到來，呢份係熱湯基金。"},
 "c_16":{"kind":"radar","name":"俄藍廚・高危探測","quip":"俄藍廚房門神掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "c_17":{"kind":"eliminate","name":"阿比書・清障術","quip":"阿比書架巡察員幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "c_18":{"kind":"time","name":"星艦延遲","quip":"通訊延遲五秒，思考照常在線。"},
 "c_19":{"kind":"bonus","name":"月宮零用","quip":"月宮不包交通，但包二十蚊。"},
 "w_12":{"kind":"reroll","name":"充電線・緊急切台","quip":"充電線拆彈員直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "w_13":{"kind":"bonus","name":"小食找贖","quip":"魚蛋未必夠買，起碼有份心意。"},
 "w_14":{"kind":"eliminate","name":"排隊路・清障術","quip":"排隊路線軍師幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "w_15":{"kind":"time","name":"拿鐵預・五秒緩沖","quip":"拿鐵預言女神幫你按住倒數五秒，深呼吸想清楚再按。"},
 "m_12":{"kind":"rewind","name":"巴士夢・記憶抹除","quip":"巴士夢醒旅人已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "m_13":{"kind":"bonus","name":"野餐補給金","quip":"餐墊抖一抖，散紙都當補給。"},
 "m_14":{"kind":"shield","name":"反骨雨・血量保險","quip":"反骨雨傘工程師替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "m_15":{"kind":"bonus","name":"宵夜津貼","quip":"生還先開餐，二十蚊幫補外賣費。"},
 "d_20":{"kind":"clue","name":"惠比特・關鍵字眼","quip":"惠比特毛毯可頌幫你把題目重點劃出來了，答案自己對號入座。"},
 "d_21":{"kind":"bonus","name":"泡泡撲滿","quip":"泡泡沒錢，泡泡下面個兜有。"},
 "d_22":{"kind":"radar","name":"伯恩山・高危探測","quip":"伯恩山列車長掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "d_23":{"kind":"eliminate","name":"秋田紅・清障術","quip":"秋田紅葉守衛幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "c_20":{"kind":"time","name":"土耳其・倒數凍結","quip":"土耳其梵水務探員幫你按住倒數五秒，深呼吸想清楚再按。"},
 "c_21":{"kind":"bonus","name":"派件找續","quip":"包裹簽收了，二十蚊都簽收埋。"},
 "c_22":{"kind":"reroll","name":"索馬利・緊急切台","quip":"索馬利解謎教授直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "c_23":{"kind":"shield","name":"西伯利・血量保險","quip":"西伯利亞星夜車長替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "w_16":{"kind":"eliminate","name":"升降機・刪錯刀","quip":"升降機耐性專員幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "w_17":{"kind":"bonus","name":"花束保全費","quip":"花沒濕，津貼都幫你袋好。"},
 "w_18":{"kind":"rewind","name":"拼圖收・記憶抹除","quip":"拼圖收尾偵探已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "w_19":{"kind":"bonus","name":"花園收成","quip":"今日收成二十蚊，不要問棵樹點種。"},
 "m_16":{"kind":"shield","name":"洗衣塔・減傷傘","quip":"洗衣塔管理員替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "m_17":{"kind":"shield","name":"牛油果・血量保險","quip":"牛油果鑑定師替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "m_18":{"kind":"clue","name":"間尺劃重點","quip":"地方細不緊要，閱讀不要縮水。"},
 "m_19":{"kind":"bonus","name":"馴龍出勤糧","quip":"龍未馴到，出勤費先袋住。"},
 "d_24":{"kind":"radar","name":"波士頓・踩雷預警","quip":"波士頓洗衣保安掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "d_25":{"kind":"radar","name":"蝴蝶犬・高危探測","quip":"蝴蝶犬迎風司儀掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "d_26":{"kind":"bonus","name":"救生上岸金","quip":"上岸先領，不准潛水套現。"},
 "d_27":{"kind":"radar","name":"靈緹銀・高危探測","quip":"靈緹銀河速遞掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "c_24":{"kind":"bonus","name":"襪子贖金","quip":"襪不還住，散紙先還二十。"},
 "c_25":{"kind":"reroll","name":"孟買燈・緊急切台","quip":"孟買燈下影帝直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "c_26":{"kind":"time","name":"埃及貓・先停五秒","quip":"埃及貓地圖探險家幫你按住倒數五秒，深呼吸想清楚再按。"},
 "c_27":{"kind":"reroll","name":"巴厘月・緊急切台","quip":"巴厘月光舞王直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "w_20":{"kind":"eliminate","name":"霓虹夜・刪錯刀","quip":"霓虹夜巷探店員幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "w_21":{"kind":"rewind","name":"早餐光・記憶抹除","quip":"早餐光速女俠已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "m_20":{"kind":"bonus","name":"洗碗散紙戰利品","quip":"碗底沒漏水，衫袋就漏了二十。"},
 "m_21":{"kind":"clue","name":"客廳露・線索標記","quip":"客廳露營宇宙王幫你把題目重點劃出來了，答案自己對號入座。"},
 "d_28":{"kind":"shield","name":"喜樂蒂・減傷傘","quip":"喜樂蒂街角導遊替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "d_29":{"kind":"bonus","name":"雪雲守門糧","quip":"守住條命，糧餉自然有你份。"},
 "c_28":{"kind":"bonus","name":"紙箱皇室預算","quip":"王子批了二十，再多要開會。"},
 "c_29":{"kind":"time","name":"新加坡・慢半拍鐘","quip":"新加坡星光導航員幫你按住倒數五秒，深呼吸想清楚再按。"},
 "w_22":{"kind":"bonus","name":"收工津貼","quip":"袋底倒出二十蚊，還有張過期優惠券。"},
 "w_23":{"kind":"bonus","name":"票尾退找","quip":"票尾可能不中獎，津貼就真係有。"},
 "w_24":{"kind":"radar","name":"轉乘路・踩雷預警","quip":"轉乘路線策劃師掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "w_25":{"kind":"eliminate","name":"星夜月・刪錯刀","quip":"星夜月台守護者幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "m_22":{"kind":"reroll","name":"衣架解・改考下題","quip":"衣架解結員直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "m_23":{"kind":"bonus","name":"栗子找續","quip":"熱辣辣的不只栗子，還有剛找到的散紙。"},
 "m_24":{"kind":"reroll","name":"相機電・改考下題","quip":"相機電池補給官直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "m_25":{"kind":"shield","name":"星圖模・減傷傘","quip":"星圖模型製造師替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "d_30":{"kind":"rewind","name":"日本尖・剛才不算","quip":"日本尖嘴拖鞋巡官已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "d_31":{"kind":"rewind","name":"葡水花・記憶抹除","quip":"葡水花園見習生已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "d_32":{"kind":"bonus","name":"洗衣列車補票","quip":"補票不收你錢，今次倒轉給你。"},
 "d_33":{"kind":"radar","name":"藏獒金・踩雷預警","quip":"藏獒金雲守門將掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "c_30":{"kind":"clue","name":"鉛筆圈案","quip":"筆不給你咬，重點已經圈了。"},
 "c_31":{"kind":"bonus","name":"茶墊收租","quip":"茶可以不飲，茶墊租金照收。"},
 "c_32":{"kind":"rewind","name":"東短音・剛才不算","quip":"東短音控總監已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "c_33":{"kind":"bonus","name":"銀河郵資退回","quip":"寄到生還地址，郵資退你二十。"},
 "w_26":{"kind":"time","name":"鬧鐘延後表決","quip":"暫停五秒，不代表批准再瞓五個鐘。"},
 "w_27":{"kind":"bonus","name":"蛋撻運費回贈","quip":"護送生還成功，退返二十蚊運費。"},
 "w_28":{"kind":"clue","name":"飯香追證","quip":"呢句仲熱，先看清楚再落判斷。"},
 "w_29":{"kind":"reroll","name":"棉被月・改考下題","quip":"棉被月宮女皇直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "m_26":{"kind":"eliminate","name":"孤襪配・排雷手","quip":"孤襪配對員幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "m_27":{"kind":"bonus","name":"街市找續","quip":"生還先找續，爛了嗰張單都照認。"},
 "m_28":{"kind":"time","name":"預告片加映","quip":"加映五秒，正片仍然要你自己看。"},
 "m_29":{"kind":"rewind","name":"遙控器・剛才不算","quip":"遙控器宇宙騎士已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "d_34":{"kind":"shield","name":"巴仙吉・防爆衣","quip":"巴仙吉門鐘旁聽員替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "d_35":{"kind":"bonus","name":"野餐餅碎津貼","quip":"餅碎我巡走，二十SC留給你。"},
 "d_36":{"kind":"eliminate","name":"牛頭㹴・排雷手","quip":"牛頭㹴洗衣督察幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "d_37":{"kind":"clue","name":"星園路牌重讀","quip":"星光不包帶路，呢句先係路牌。"},
 "c_34":{"kind":"radar","name":"科拉特・紅燈警報","quip":"科拉特紙箱審計員掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "c_35":{"kind":"bonus","name":"紙袋業權分紅","quip":"紙袋歸朕，二十SC分給租客。"},
 "c_36":{"kind":"shield","name":"塞爾凱・防爆衣","quip":"塞爾凱克暖衣總管替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "c_37":{"kind":"bonus","name":"棉被星河租金","quip":"有命收工先領租，星君不收醫藥費。"},
 "w_30":{"kind":"reroll","name":"交通卡・現場換場","quip":"交通卡餘額巡查員直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "w_31":{"kind":"clue","name":"早餐防・語氣拆解","quip":"早餐防灑員幫你把題目重點劃出來了，答案自己對號入座。"},
 "w_32":{"kind":"bonus","name":"乾爽撤退津貼","quip":"生還又沒淋濕，二十SC當搭車。"},
 "w_33":{"kind":"time","name":"截圖宇・秒針急煞","quip":"截圖宇宙存檔官幫你按住倒數五秒，深呼吸想清楚再按。"},
 "m_30":{"kind":"rewind","name":"外賣袋・重來一次","quip":"外賣袋考古員已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "m_31":{"kind":"time","name":"月台走・五秒緩沖","quip":"月台走位教練幫你按住倒數五秒，深呼吸想清楚再按。"},
 "m_32":{"kind":"bonus","name":"早餐出勤找續","quip":"煎蛋不包流心，生還津貼包二十。"},
 "m_33":{"kind":"eliminate","name":"客廳露・排雷手","quip":"客廳露營星際領隊幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "d_38":{"kind":"clue","name":"地氈足跡核對","quip":"本汪趴低都見到呢句，你再望清楚。"},
 "d_39":{"kind":"eliminate","name":"西高地・刪錯刀","quip":"西高地白㹴雨靴巡更幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "d_40":{"kind":"bonus","name":"野餐統籌餅碎費","quip":"餅碎不計，生還二十SC照給。"},
 "d_41":{"kind":"shield","name":"蘇格蘭・防爆衣","quip":"蘇格蘭獵鹿犬月台星將替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "c_38":{"kind":"time","name":"鍵盤休眠五秒","quip":"鍵盤暫停代班，給你自己諗五秒。"},
 "c_39":{"kind":"shield","name":"沙特爾・減傷傘","quip":"沙特爾藍貓木箱掌櫃替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "c_40":{"kind":"bonus","name":"洗衣籃會費回贈","quip":"生還會員退二十SC，籃位照歸朕。"},
 "c_41":{"kind":"radar","name":"拉邦捲・紅燈警報","quip":"拉邦捲毛貓彗星旅人掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "w_34":{"kind":"eliminate","name":"保鮮盒・排除雷區","quip":"保鮮盒尋蓋員幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "w_35":{"kind":"bonus","name":"手信找續基金","quip":"生還先找續，心意不用貼運費。"},
 "w_36":{"kind":"radar","name":"家務輪・紅燈警報","quip":"家務輪班策劃師掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "w_37":{"kind":"reroll","name":"週末星・現場換場","quip":"週末星圖守時官直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "m_34":{"kind":"shield","name":"電線收・求生護盾","quip":"電線收納實習生替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"},
 "m_35":{"kind":"radar","name":"公園長・踩雷預警","quip":"公園長櫈導航員掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "m_36":{"kind":"bonus","name":"打撈收工津貼","quip":"豆腐救不救到未知，生還二十SC照發。"},
 "m_37":{"kind":"rewind","name":"零件宇・重來一次","quip":"零件宇宙外交官已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "d_42":{"kind":"bonus","name":"雪路收工找續","quip":"雪路行完有命交更，二十SC給你。"},
 "d_43":{"kind":"reroll","name":"羅威納・改考下題","quip":"羅威納快遞旁聽員直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "d_44":{"kind":"reroll","name":"紅白雪・現場換場","quip":"紅白雪達野餐偵察員直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "d_45":{"kind":"bonus","name":"梳化星港停泊回贈","quip":"生還泊得穩，星港退二十SC。"},
 "c_42":{"kind":"radar","name":"美國短・危訊掃描","quip":"美國短尾貓襪子藏寶員掃完雷區了，紅標那個最危險，踩不踩你自己決定。"},
 "c_43":{"kind":"bonus","name":"窗台服務費退回","quip":"人類生還先退二十，咖啡不包朕飲。"},
 "c_44":{"kind":"rewind","name":"歐西貓・重來一次","quip":"歐西貓盆栽監察員已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "c_45":{"kind":"clue","name":"星霧觀景對焦","quip":"朕幫你對焦呢句，不是對焦答案。"},
 "w_38":{"kind":"bonus","name":"散紙找續入袋","quip":"生還先找續，二十SC今次不用翻袋底。"},
 "w_39":{"kind":"rewind","name":"衣櫃天・剛才不算","quip":"衣櫃天氣預報員已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "w_40":{"kind":"clue","name":"客廳遙・關鍵字眼","quip":"客廳遙距導演幫你把題目重點劃出來了，答案自己對號入座。"},
 "w_41":{"kind":"bonus","name":"曲奇星港找續","quip":"生還靠你自己，星港退你二十SC。"},
 "m_38":{"kind":"reroll","name":"膠袋摺・跳題跑路","quip":"膠袋摺疊學徒直接幫你把這題甩鍋換掉，新題目自己接好！"},
 "m_39":{"kind":"bonus","name":"便條出勤找續","quip":"傳令完成仲生還，二十SC不用報銷單。"},
 "m_40":{"kind":"time","name":"星期八・倒數凍結","quip":"星期八鬧鐘法官幫你按住倒數五秒，深呼吸想清楚再按。"},
 "m_41":{"kind":"time","name":"巡夜靜鐘五秒","quip":"燈照常亮，倒數先休息五秒。"},
 "d_46":{"kind":"rewind","name":"沙皮犬・倒帶救命","quip":"沙皮犬毛巾旁聽員已按住倒帶鍵，這題踩雷不扣血、准你反悔重選一次。"},
 "d_47":{"kind":"clue","name":"凱利藍・細讀證據","quip":"凱利藍㹴雨傘巡更幫你把題目重點劃出來了，答案自己對號入座。"},
 "d_48":{"kind":"bonus","name":"玩具回收津貼","quip":"玩具追回仲生還，二十SC照單退。"},
 "d_49":{"kind":"eliminate","name":"特伏丹・排除雷區","quip":"特伏丹星夜巡邏長幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "c_46":{"kind":"clue","name":"襪籃證物重讀","quip":"證物不包答案，呢句先給你覆核。"},
 "c_47":{"kind":"bonus","name":"毛毯版稅回贈","quip":"有命收工先退版稅，二十SC不扣被角。"},
 "c_48":{"kind":"eliminate","name":"托金斯・排除雷區","quip":"托金斯枕頭調解員幫你先劃掉一個錯選項，剩下三個靠你自己了。"},
 "c_49":{"kind":"shield","name":"烏拉爾・求生護盾","quip":"烏拉爾捲毛星霧法官替你先撐起護盾，這題答錯傷害減半、必殺也擋下。"}
};
export function equippedCompanion(data){
 const card=CARDS.find(card=>card.id===data.equippedCard);
 return card&&Array.isArray(data.cards)&&(data.cards.includes(card.id)||data.cards.includes(card.name))?{...card,kind:SKILLS[card.id].kind,skillName:SKILLS[card.id].name,quip:SKILLS[card.id].quip}:null;
}
export function createCompanionRun(data,{enabled=true,scope='guest'}={}){
 const card=enabled?equippedCompanion(data):null;
 return card?{card,scope,used:false,pauseUntil:0,shieldRound:-1,rewindRound:-1}:null;
}
export function canUseCompanionOnQuestion(run,q,{answersVisible=true}={}){
 if(!run||!q||run.used||run.card.kind==='bonus')return false;
 const kind=run.card.kind;
 if(kind==='clue')return Boolean(q.clue&&q.text?.includes(q.clue));
 if(kind==='eliminate'||kind==='radar')return answersVisible&&Array.isArray(q.opts)&&q.opts.length===4;
 if(kind==='reroll')return !q.picture&&!q.story&&!q.message&&!q.subtext;
 return true;
}
export function useCompanion(run,{scope='guest',answered=false,settled=false,now=0,clue='',roundIndex=0,canUse=true}={}){
 if(!run||run.scope!==scope||answered||settled||run.used||!canUse||run.card.kind==='bonus'||(run.card.kind==='clue'&&!clue))return false;
 run.used=true;
 if(run.card.kind==='time')run.pauseUntil=now+5000;
 if(run.card.kind==='shield')run.shieldRound=roundIndex;
 if(run.card.kind==='rewind')run.rewindRound=roundIndex;
 return true;
}
export function pickEliminateIndex(q,random=Math.random){
 if(!q||!Array.isArray(q.opts)||q.opts.length<2)return -1;
 let best=typeof q.correct==='number'?q.correct:-1;
 if(best<0&&Array.isArray(q.profiles)){
  const sums=q.profiles.map(p=>p.reduce((a,b)=>a+b,0));
  best=sums.indexOf(Math.max(...sums));
 }
 const wrong=q.opts.map((_,i)=>i).filter(i=>i!==best);
 return wrong.length?wrong[Math.floor(random()*wrong.length)]:-1;
}
export function pickRadarIndex(q,random=Math.random){
 if(!q||!Array.isArray(q.opts)||q.opts.length<2)return -1;
 if(Array.isArray(q.damageByOption)){
  let worst=-1,maxDmg=-1;
  q.damageByOption.forEach((d,i)=>{if(typeof d==='number'&&d>maxDmg){maxDmg=d;worst=i}});
  if(worst>=0)return worst;
 }
 if(Array.isArray(q.profiles)){
  const sums=q.profiles.map(p=>p.reduce((a,b)=>a+b,0));
  let worst=0;
  sums.forEach((s,i)=>{if(s<sums[worst])worst=i});
  return worst;
 }
 const wrong=q.opts.map((_,i)=>i).filter(i=>i!==q.correct);
 return wrong.length?wrong[Math.floor(random()*wrong.length)]:-1;
}
export function applyShieldDamage(damage,{fatal=false}={}){
 if(fatal)return 25;
 return Math.max(0,Math.ceil(damage/2));
}
export function companionBonus(run,hp,scope='guest'){
 return hp>0&&run?.scope===scope&&run.card.kind==='bonus'?20:0;
}
