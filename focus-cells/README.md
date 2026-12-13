# 腦力晶格 FocusCells

原生 HTML、CSS、JavaScript ES modules，沿用現有 games 專案的靜態網站與 Node 測試方式。

## 本機啟動

```sh
npm start
```

開啟 http://localhost:3000 。可透過 `PORT=3001 npm start` 指定其他連接埠。遊戲本身沒有建置步驟。英文數字使用本機 Nunito 字型，授權位於 assets/fonts。

## 遊戲內容

大廳分為「經典核心」、「腦力實驗室」、「每日街機」。經典核心提供三款常駐遊戲；每日全球同題位於每日街機。其餘進階、生存與好友玩法目前標示為規劃中。

- 順序尋數，依序點完 60 格，失誤加 2 秒。
- 極值獵手，連闖 3 關，含近似值及正負號干擾，失誤加 3 秒，換題過場排除計時。
- 唯一雙生，59 個不同數字加一個重複數，包含視覺干擾，相同一對保持距離，配錯加 3 秒。
- 圓形、愛心、矩形 Voronoi 盤面，水平數字、自適應字級及糖果填色。
- 3 秒倒數、暫停遮蔽、切換分頁自動暫停、音效／震動設定。
- UTC 每日固定模式、形狀及數字題目。每日榜與一般榜分開。
- 裝置最佳紀錄、最近 30 局曲線及能力雷達、PNG 戰績分享。
- Google／電郵密碼登入、暱稱修改、當局認領、跨裝置同步及三模式 Top 50。

## Firebase Spark 設定與部署

本次唯一暱稱更新必須先完成 [上線步驟](DEPLOYMENT.md)，再發布新版介面。

已接入提供的專案 `foucs-cells`。公開 Web App 設定在 `src/config.js`。專案 ID 依原始設定保留。

1. 在 Firebase Console 確認計費方案為 Spark。
2. 在 Authentication 啟用 Google 與電子郵件／密碼，填寫 Google 支援電郵。在 Authorized domains 加入實際 Hosting 網域與測試用網域。
3. 建立 Cloud Firestore 預設資料庫，選擇正式模式與所需地區。
4. 在可存取 Firebase 的終端登入並部署。

```sh
npx firebase-tools login
npx firebase-tools deploy --project foucs-cells --only hosting,firestore
```

Firebase Hosting 提供靜態網頁，Auth 提供帳號，Firestore 保存資料。此實作使用 Spark 支援的服務。實際方案、啟用狀態與配額請於 Console 確認。榜單只按需讀取前 50 筆，快取 60 秒。結算排名使用 count aggregation，依序比對百分之一秒、失誤、達成時間。未連線會顯示錯誤並保留本機紀錄。

私人資料位於 `fc_profiles/{uid}`，僅本人可存取。公開最佳成績位於 `fc_boards/{mode}/records/{uid}`，每日榜使用 `daily_YYYY-MM-DD_mode`。公開欄位包含暱稱、UID、成績、日期與失誤，沒有電郵。每位玩家每榜一筆，Firestore transaction 防止較慢成績覆寫較快紀錄。私人資料保留三模式 PB、最近 197 個每日 PB 與最近 30 局。暱稱不區分英文大小寫且不可重複，以 Firestore 交易與安全規則保證。新極值榜單使用 `extreme3`，舊 5 關成績不納入新版統計。

目前環境尚無 Firebase CLI 登入授權，且網路封鎖 Google Firebase SDK／模擬器下載，因此尚未部署，也尚未驗證真實 Google／電郵登入與雲端讀寫。提供的 Web App 設定不包含部署授權。

## 驗證

```sh
npm ci
npm test
npm run check
npx playwright install chromium
npm run test:browser
npx firebase-tools emulators:exec --project demo-focus-cells --only firestore "npm run test:rules"
```

瀏覽器回歸測試會啟動本機測試伺服器，驗證 UTC 跨日、新舊挑戰日期、結算與工具視窗切換、閒置 HUD 更新及配對搜尋狀態，不連接正式 Firebase。可透過 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` 指定已安裝的 Chromium。

規則測試限定 demo 專案與模擬器，涵蓋私人資料隔離、公開讀榜、禁止他人寫入、PB 更新、罰時驗算、原子改名、同名競爭與 3 關制。已通過 13 項遊戲／儲存測試、10 項瀏覽器回歸測試、42 項 GitHub Actions Firestore 模擬器安全檢查，以及 Chromium 瀏覽器回歸檢查。瀏覽器檢查包含 12 種視窗尺寸、觸控模擬、200% 放大與減少動態效果；雲端介面錯誤以測試替身驗證，未使用實體手機或正式 Firebase 帳號。

## 已知限制

Firestore Rules 驗證登入 UID、成績結構、計算、最低耗時及 PB 更新。前端計時使用 performance.now()，暫停即移除數字及可及性標籤。純前端與 Spark Rules 仍無法驗證真人點擊，熟悉瀏覽器的玩家可偽造合理格式的成績。具權威性的競技驗證需要受信任後端。

一般榜包含所有形狀。每日題目可重試，兩種榜單由前端標記區分，Rules 無法驗證玩家看到的每日題目。Focus Score 和能力雷達屬遊戲趣味指標。分享圖由本機產生，世界排名依連線資料另行顯示於結算。
