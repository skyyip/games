# You Really Get Them: 閃卡八大技能擴充與局內／結束頁減字瘦身設計

## 1. 意圖與目標（Intent & Why）

一次解決兩個影響留存與手感的體驗痛點：
1. **閃卡玩法單一**：目前 180 張閃卡只有 3 種固定效果（重讀線索、暫停 5 秒、收工津貼），玩家換不同隊友幾乎感受不到策略變化；擴充為 **8 種差異化技能**，同時嚴格維持全稀有度公平性與排行榜公正性。
2. **局內與結束頁閱讀疲勞**：答完一題同時彈出 5–6 塊重疊評語，結束頁則堆疊 7 個區塊並重複陳述分數與說明文字；大幅刪減冗餘文案、收折次要明細，讓每一眼看到的都是核心笑點與重點資訊。

## 2. 目標、非目標與反目標（Goals, Non-Goals, Anti-Goals）

### Goals
1. **擴充閃卡為 8 種技能**（既有 3 種＋新增 5 種）：`clue`、`time`、`bonus`、`eliminate`、`shield`、`radar`、`reroll`、`rewind`，180 張卡每張保有獨立技能名與吐槽台詞。
2. **嚴守遊戲公平性**：
   - **全稀有度平等**：N（44 張）、R（44 張）、SR（46 張）、SSR（46 張）四個稀有度每一階皆包含全部 8 種技能，絕無「SSR 專屬強技能」。
   - **零 Firebase 規則改動相容**：保留既有的 57 張 `bonus`（收工津貼）卡片不變（與 `firestore.rules` 內寫死的 `bonusCardIds()` 100% 一致，免改動也免重部署 Firestore Rules）；將其餘 **123 張主動技卡片**（N 36 / R 22 / SR 33 / SSR 32）在每個稀有度內平均分配到 7 種主動技（每階每技 3–5 張）。
   - **排行榜隔離**：7 種主動輔助技均為每局限用 1 次，一旦在該局實際啟用，該局保留個人戰績、SC 與羈絆，但**不計入公開排行榜**（只有被動 `bonus` 仍可上公開榜）；雙人互測與好友挑戰照舊停用隊友。
   - **保留錨點卡**：`w_2`（`clue`）、`m_2`（`time`）、`w_22`（`bonus`）維持原有技能與名稱，確保既有測試與瀏覽器腳本相容。
3. **局內答題後減字瘦身**：移除 `#reviewStatus`、移除答錯固定尾句「豬隊友：我剛剛也是這樣選。」、移除重複的 `#vibeToast` 彈幕條（保留 `#vibeBadge` 氣氛狀態徽章），讓答後焦點集中在「拍立得心聲＋精簡解析」。
4. **結束頁減字瘦身**：移除 `#resultQuote`、移除 `#airReport` 底部玩法說明段、移除 `#incidentReport` 英文副標與底部三段免責小字；將 `#airReport` 的 5 條細項進度條收進預設折疊的 `<details>`（預設僅顯示總分＋了解對方＋讀懂氣氛）；`#rewardBreakdown` 改精簡摘要。

### Non-Goals
- 不新增扭蛋卡片數量（維持 180 張）或更改抽卡機率（N 57% / R 30% / SR 10% / SSR 3%）。
- 不更改 SC 結算公式、Firestore 安全規則或雲端錢包架構。
- 不刪除海報預覽（`#posterPreview`）、事故報告口供（`<details>`）或隊友羈絆進度卡（`#progressResult`）。

### Anti-Goals
- **Pay-to-Win／稀有度數值膨脹**：任何新技能都不得隨稀有度增強數值或次數。
- **破壞 12 題計分結構**：`reroll`（換題）或 `rewind`（重選）絕不能導致本局題數不是 12 題、重複計算 `airScores`、或把 `classic`/`air`/`hybrid` 比例打亂。
- **技能卡死特殊流程**：在「你確定？」反殺陷阱開啟時、潛台詞 Step 1 未展開選項前、或訊息搶救室預覽中，不合適的技能必須正確停用或安全運作，不可讓畫面鎖死。

## 3. 既有約束（Constraints）

- `tests/companions.test.js`：180 張卡皆有不重複 `name` 與 `quip`；每個稀有度皆包含所有技能種類；主動技每局最多一次，答完／結算／切換帳戶後不可使用。
- 港台順眼輕鬆繁體書面語（需通過 `scripts/audit-questions.mjs --strict`，零重度粵語字眼）。
- 零新外部依賴；行動裝置 320px/390px 無橫向溢位。
- 既有單局 12 題（5 classic/picture + 7 air/hybrid）與 `understandingScore`（分母 5）／`airAverage`（分母 7×4）公式不變。

## 4. 方案比較（Approaches）

| 方案 | 做法 | 優點 | 取捨 |
|------|------|------|------|
| **方案 1：擴充 `src/companions.js` 為 8 技能、180 卡全稀有度均分（已選）** | 直接把 180 張閃卡平均分配到 8 種技能，確保 N/R/SR/SSR 皆涵蓋全部 8 技，同步就地精簡局內與結束頁文案。 | 收藏冊與選隊友真正具備策略多樣性，且全稀有度公平、無額外道具 UI 負擔。 | 部分既有閃卡會由舊 3 技改配成新 5 技（保留卡圖、名稱、收藏與羈絆）。 |
| 方案 2：舊 180 卡不動，新 5 技另做局內隨機道具 | 不動現有閃卡，開局隨機發 1 個新功能道具。 | 舊卡技能零變動。 | 180 張閃卡依然只有 3 種功能，收藏多樣性無提升。 |

## 5. 詳細設計

### 5.1 八大閃卡技能規格（`src/companions.js`）

| `kind` | 標籤 | 說明 | 觸發時機與規則 |
|--------|------|------|----------------|
| `clue` | 重讀線索 | 標示題目一句線索 · 每局一次 | 既有：高亮 `q.clue`。需 `q.clue` 存在。 |
| `time` | 暫停倒數 | 題目倒數暫停 5 秒 · 每局一次 | 既有：暫停主 35 秒倒數 5 秒（不影響 3 秒寵物救援）。 |
| `bonus` | 收工津貼 | 成功存活額外 20 SC | 既有：被動，不顯示主動按鈕，不影響排行榜資格。 |
| `eliminate` | 排雷刪錯 | 劃掉 1 個錯誤選項 · 每局一次 | 僅在答案區可見且未作答時可用（潛台詞需進入 Step 2）。從非正確／非最佳的可用選項中選出 1 個標記 `.is-eliminated` 並 `disabled = true`。 |
| `shield` | 求生護盾 | 本題答錯傷害減半且擋必殺 · 每局一次 | 啟用後設 `run.shieldRound = index`。本題若答錯（含一擊必殺），將原本 `damage` 改為 `Math.ceil(damage / 2)`（一擊必殺改以 50 計算減半為 25），並顯示護盾擋傷提示；若本題答對仍消耗該次技能。超時亦可受護盾減半（−20 HP）。 |
| `radar` | 地雷雷達 | 標示本題最致命 1 個地雷項 · 每局一次 | 僅在答案區可見且未作答時可用。找出 `classic` 中 `damageByOption` 最高（若無則任一錯項）或 `air`/`hybrid` 中五維總分最低的 1 個選項，加上 `.is-radar-danger` 紅色地雷徽章 `💣 高危`，不鎖定點擊（保留玩家自己決定權）。 |
| `reroll` | 甩鍋換題 | 換一題同類型普通題 · 每局一次 | 僅在普通題可用（`!q.picture && !q.story && !q.message && !q.subtext`）。從該陣營同 `kind` 題庫中排除本局已出現題目，抽 1 題替換 `questions[index]` 並重繪本題（重設 35 秒倒數，不重設已耗盡的 `run.used`）。若本題原本排入 `trapSlots`，換題後移除該槽位陷阱避免連環干擾。 |
| `rewind` | 時光倒流 | 本題答錯可反悔重選一次 · 每局一次 | 主動啟用後設 `run.rewindRound = index`。當玩家本題作答且判定為錯誤（`classic` 選錯、`air`/`hybrid` `quality < 12`）時：**不扣血、不計入 `airScores`、不進 `comicReveal`**，直接鎖住剛點錯的選項（標記 `.is-rewound` 並 `disabled`），提示「⏪ 時光倒流發動！剛剛不算，再選一次」，恢復剩餘倒數讓玩家重選（本題不再觸發反殺陷阱）。若第一次就答對則正常結算並消耗技能。 |

**180 張卡分配原則**：
- **保留全部 57 張既有 `bonus` 卡不動**（確保與 `firestore.rules` 的 `bonusCardIds()` 完全一致，零雲端規則改動），並鎖定 `w_2` (`clue`)、`m_2` (`time`)、`w_22` (`bonus`) 維持原技能與名稱。
- 依各稀有度分組（主動卡數：N 36、R 22、SR 33、SSR 32），將剩餘非錨點的主動卡輪流平均分配到 7 種主動技能（`clue`、`time`、`eliminate`、`shield`、`radar`、`reroll`、`rewind`），確保每個稀有度裡每種技能皆有 3–5 張卡（加上既有 `bonus` 卡即涵蓋全部 8 種技能）。
- 同步確認 `src/wallet-model.js` 的 `ranked` 判斷對所有 7 種主動技（`skillUsed === true`）一致回傳不入公開榜，與 `firestore.rules` 保持對齊。
- 更新每張改配卡片的 `name` 與 `quip`，確保 180 張卡技能名與台詞全部唯一、貼合該技能效果且通過 `--strict` 零重度粵語檢查。

**公平性與安全護欄**：
- `companionRun.used` 只要為 `true`（7 種主動技任一啟用），結算時 `assisted = true`，照既有邏輯 `leaderboard: !assisted` 不上公開排行榜。
- 陷阱彈窗開啟時（`Boolean(trapState)`）、潛台詞 Step 1 尚未展開選項時（對 `eliminate`/`radar`）、或特殊題不支援 `reroll` 時，`#companionUse` 自動 `disabled` 並顯示清楚按鈕文字（如「本題無法換題」）。

### 5.2 遊戲中減字瘦身（`index.html`, `src/app.js`, `styles.css`）

1. **刪除 `#reviewStatus`**（原：「心聲已揭曉；可翻回照片，再按下一步繼續。」）——翻轉按鈕與「下一題 →」本身已足夠清楚。
2. **刪除 `#vibeToast` 彈幕條**（從 `index.html`、`src/app.js` 呼叫與 `styles.css` 移除），只保留血量旁精簡的 `#vibeBadge` 氣氛標籤（如「歲月靜好」「空氣微涼」「已讀不回前夕」），避免答題後上方、中間、下方三處同時跳吐槽。
3. **精簡 `#questionHint`**：
   - 移除答錯固定尾句「 豬隊友：我剛剛也是這樣選。」。
   - 保留簡潔結果前綴（`答對！` / `答錯 −25 HP` / `判斷不錯！` / `−16 HP`）＋連擊徽章＋`q.why`（若該題有觸發陷阱或護盾，附上精簡 1 句）。
4. **拍立得背面（`.polaroid-back`）與隊友插嘴（`#companionBanter`）**：保留（這兩處是核心笑點來源），不額外加長。

### 5.3 結束頁減字瘦身（`index.html`, `src/app.js`, `styles.css`）

1. **刪除 `#resultQuote`**（底部多餘結尾語，與 `#resultSubtitle` 及事故報告重複）。
2. **精簡 `#airReport`**：
   - 刪除底部玩法說明段（`<p>3 題經典與 2 題圖片情境考驗你對對方的日常理解…</p>`）。
   - 預設僅顯示標題總分＋**了解對方**＋**讀懂氣氛** 2 條主進度條。
   - 將 5 條細項（觀察力、同理心、角色理解、洞察力、時機感）收進 `<details class="air-details"><summary>查看五維細項</summary>…</details>`（預設收合）。
3. **精簡 `#incidentReport`**：
   - 刪除頂部英文副標 `RELATIONSHIP SURVIVAL LAB` 與底部免責小字 `口供來自本局實際選擇 · 稱號純屬娛樂 · 已收錄於分享海報`。
   - 保留稱號徽章、摘要、主要事故與最佳操作（口供 `<details>` 維持預設收合）。
4. **精簡 `#rewardBreakdown`**：
   - 生還時縮減為一行公式摘要（`通關 100 + 血量 ${hpBonus}${companionReward ? ' + 津貼 20' : ''} = ${total} SC`），保留隊友收工津貼視覺彩蛋（若有）與「本局不計入公開排行榜」精簡提示（若有使用主動技）。
   - 陣亡時簡化為 `陣亡醫藥費 10 SC`。
5. **精簡 `#progressResult`**：
   - 移除冗長規則小字（`完成12題才累積羈絆，離場或提早出局不加次數。`），僅在未滿 12 題或待同步時顯示一句極短狀態。

## 6. 留給實作者決定的細節（Left to the Builder）

- `.is-eliminated`（刪除線＋半透明）、`.is-radar-danger`（紅框＋`💣 高危` 標籤）、`.is-rewound`、`.air-details` 的具體 CSS 樣式微調（需延續漫畫粗黑框風格並符合 320px/390px 無溢位）。
- 177 張非錨點卡重新分配 8 技能時的具體技能名稱與吐槽文案（須 180 張全唯一且零重度粵語）。
- 對應更新 `tests/companions.test.js`、`tests/comedy-mechanics.test.js`、`tests/game.test.js` 與瀏覽器檢查腳本（如 `scripts/companion-browser-check.mjs`、`scripts/economy-browser-check.mjs` 中對舊 DOM 文案的斷言）。
