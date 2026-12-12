# 3 關制與唯一暱稱上線

Firebase 專案 ID 是 **foucs-cells**。GitHub 分支：`focus-cells-adapt`。

新介面須配合本版 Firestore 規則，請完成以下順序才發布 GitHub Pages。規則部署至完成遷移期間，舊版暱稱／成績寫入會暫停；訪客遊戲仍可使用。

1. 先取得 `focus-cells-adapt` 分支的程式碼，進入 `focus-cells` 資料夾執行 `npm ci`。使用具有該專案 Firestore 管理權限的 Application Default Credentials（例如 `gcloud auth application-default login`）。Firebase CLI 登入與這項憑證不同；不要將憑證提交到 Git。
2. 執行 `npm run migrate:nicknames`，只檢查現有暱稱，不寫入資料。如有重複或無效暱稱，先在 Firebase Console 協調並修正，然後重跑。程式不會自動改名或刪除成績。
3. 登入 Firebase CLI 並部署規則與索引：

   ```sh
   npx -y firebase-tools@15.39.0 login
   npx -y firebase-tools@15.39.0 deploy --only firestore:rules,firestore:indexes --project foucs-cells
   ```

4. 執行 `npm run migrate:nicknames -- --apply`。程式再次檢查暱稱，為每位現有玩家建立 `fc_names/{小寫暱稱}`，更新其 `nicknameKey`，最後將 `fc_settings/nicknames.ready` 設為 `true`，開放新暱稱申請。可安全重跑。遷移前規則會阻擋所有新申請，防止舊暱稱被搶註。
5. 確認完成後，將 `focus-cells-adapt` 合併至 `main`，等待 Pages 部署成功。

**如果 `fc_profiles` 完全沒有資料**：可省略 ADC 與遷移程式，部署規則後直接在 Firestore Console 新增文件 `fc_settings/nicknames`，欄位 `ready`（boolean）設為 `true`，再發布介面。

暱稱不區分英文大小寫。修改暱稱會在同一筆交易中保留新名、更新公開紀錄並釋放舊名。公開訪客不能列舉暱稱資料；登入玩家只能逐一查詢是否已被使用。

極值獵手新榜單為 `extreme3`，每日榜為 `daily_YYYY-MM-DD_extreme3`，每筆新成績有 `rounds: 3`。舊 5 關資料不刪除，但不再計入新版 PB、歷史統計或榜單。其他模式的成績保留。

驗證：`npm test`、`npm run check`；`.github/workflows/focus-cells-rules.yml` 在獨立的 `demo-focus-cells` 模擬器專案執行權限、同名競爭、改名與新賽制測試，不存取正式 Firebase 資料。
