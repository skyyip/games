# You Really Get Them: 四大題庫 160 題大擴充與 40 張手繪拍立得漫畫插畫設計

## 1. 意圖與目標（Intent & Why）

大幅擴充《你真的懂他／她／牠嗎？》的題庫深度與圖文趣味性，特別是讓目前每個陣營只有 3–4 題的「圖片情境題」瞬間擴展至 11–12 題，降低重複抽題機率，同時全部延續港台順眼輕鬆繁體搞笑、高迷惑性選項與公平平衡標準。

## 2. 目標、非目標與反目標（Goals, Non-Goals, Anti-Goals）

### Goals
1. **四大題庫各新增 40 題（共 160 題，全題庫 `927 → 1,087` 題）**：
   - `BANK`（經典求生）+40：5 陣營各 +8 題（`women`/`men`/`dog`/`cat`/`duo`）。
   - `AIR_BANK`（閱讀空氣）+40：4 單人陣營各 +10 題（`women`/`men`/`dog`/`cat`）。
   - `MIXED_BANK`（混合情境）+40：4 單人陣營各 +10 題（`women`/`men`/`dog`/`cat`）。
   - `PICTURE_BANK`（圖片情境題）+40：5 陣營各 +8 題（`women`/`men`/`dog`/`cat`/`duo`）。
2. **40 張專屬手繪拍立得漫畫插畫**：繪製 10 張 2×2 四格手繪漫畫精靈圖集（每陣營 2 張共 8 格），對齊現有粗墨線暖紙底漫畫風格，與題幹、選項、`alt` 無障礙文字描述、`COMIC_SCENES` 翻背心聲及事故報告完全對應。
3. **全面符合既有品質與平衡標準**：
   - 港台順眼輕鬆繁體書面語，通過 `scripts/audit-questions.mjs --strict`（零重度粵語、零教科書弱題）。
   - 144 題新增非雙人題的正解／最佳索引嚴格 `[36, 36, 36, 36]`（合併後全題庫 `[221, 221, 221, 221]`）；新題包與全題庫的嚴格最長正解率皆 `< 35%`。
   - 所有 144 題非雙人新題皆具備逐字出現於 `text` 中的 `clue`。
   - 全題庫 1,087 題 `text` 零重複，符合行動版字數上限（`text` 9–80 字、`opts` 4–55 字、`why` 16–100 字）。

### Non-Goals
- 不改動單局 12 題結構（3 classic + 2 picture + 4 air + 3 mixed）、SC 結算公式、Firestore 安全規則或閃卡技能邏輯。
- 不修改現有 927 題或現有 19 張舊圖片題（`art` 0–18）。

### Anti-Goals
- **圖文不符**：插畫內容與題幹、`alt` 描述或 `COMIC_SCENES` 吐槽脫節。
- **切格跑位**：2×2 精靈圖集在拍立得框內裁切偏移或出現相鄰格殘影。
- **正解過長或一眼穿**：新題選項變成第三人稱安全守則，或正解明顯比錯項長。

## 3. 既有約束（Constraints）

- `tests/question-review.test.js`：全題庫不重複、字數上下限、四個正解索引完全平均、嚴格最長正解 `< 35%`、雙人題含 `我`/`我們` 且 `why` 不含「正解」。
- `tests/companions.test.js`：所有非雙人題（更新後為 `740 + 144 = 884` 題）具備逐字 `clue`。
- `tests/comedy.test.js`：每一張 `PICTURE_BANK` 圖片題的 `picture.art` 都必須在 `COMIC_SCENES` 有對應條目（含 `said`、2 句以上不重複 `good`、3 句非正解 `miss`、非雙人 3 句 `accidents` 與 1 個 `null` 正解位、`best`）。
- `tests/game.test.js`：`BANK`、`AIR_BANK`、`MIXED_BANK`、`PICTURE_BANK` 數量與 `sw.js` 離線快取清單一致。
- `sw.js`：新增的 JS 模組與 10 張圖集檔須全數加入 `FILES` 並升版快取名稱。

## 4. 方案比較（Approaches）

| 方案 | 做法 | 優點 | 取捨 |
|------|------|------|------|
| **方案 1：獨立新題模組 + 10 張 2×2 手繪漫畫圖集（已選）** | 120 題文字放 `src/questions-expansion-160.js`；40 題圖片＋40 筆 `COMIC_SCENES` 放 `src/picture-questions-pack.js`；10 張 2×2 圖集存於 `assets/illustrations/picture-stories-pack-0..9.jpg`。 | 2×2 細節清晰、50%×50% 裁切不跑位、只增加 10 個圖片檔、模組易維護。 | 需生成 10 張手繪四格圖集並於 `illustration()` 擴充 `pack-N` 映射。 |
| 方案 2：40 張獨立單圖 | 每題圖片題生成 1 張獨立圖檔（40 張）。 | 免算圖集裁切偏移。 | 圖片生成時間 4 倍、離線快取多 40 個檔案請求。 |

## 5. 詳細設計

### 5.1 120 題文字新題模組（`src/questions-expansion-160.js`）

- 匯出 `EXPANSION_BANK`、`EXPANSION_AIR_BANK`、`EXPANSION_MIXED_BANK`，於 `src/questions.js` 末尾合併進 `BANK`、`AIR_BANK`、`MIXED_BANK`。
- 統一標籤 `tag: '高血壓擴充彈'`（利於自動化測試驗證數量與長度平衡）。
- 數量與正解索引分配：
  - `EXPANSION_BANK`（+40）：`women`/`men`/`dog`/`cat` 各 8 題（每陣營 `[2, 2, 2, 2]`），`duo` 8 題（`correct: 0`）。
  - `EXPANSION_AIR_BANK`（+40）：`women`/`men`/`dog`/`cat` 各 10 題（四陣營合計 `[10, 10, 10, 10]`：women `[3,3,2,2]`、men `[2,2,3,3]`、dog `[3,2,3,2]`、cat `[2,3,2,3]`）。
  - `EXPANSION_MIXED_BANK`（+40）：`women`/`men`/`dog`/`cat` 各 10 題（四陣營合計 `[10, 10, 10, 10]`：同上分佈）。

### 5.2 40 題手繪圖片情境題與 `COMIC_SCENES`（`src/picture-questions-pack.js`）

- 匯出 `EXTRA_PICTURE_BANK`（5 陣營各 8 題，art ID `19–58`）與 `EXTRA_COMIC_SCENES`（鍵 `19–58`，共 40 筆），分別於 `src/picture-questions.js` 與 `src/comedy.js` 合併匯出。
- 每個陣營 8 題對應 2 張 2×2 圖集（每張 4 格，無文字漫畫風格，避免中文字在生圖時亂碼）：
  - `women`: `pack-0` (`art: 19–22`)、`pack-1` (`art: 23–26`)，正解索引 `[2, 2, 2, 2]`
  - `men`: `pack-2` (`art: 27–30`)、`pack-3` (`art: 31–34`)，正解索引 `[2, 2, 2, 2]`
  - `dog`: `pack-4` (`art: 35–38`)、`pack-5` (`art: 39–42`)，正解索引 `[2, 2, 2, 2]`
  - `cat`: `pack-6` (`art: 43–46`)、`pack-7` (`art: 47–50`)，正解索引 `[2, 2, 2, 2]`
  - `duo`: `pack-8` (`art: 51–54`)、`pack-9` (`art: 55–58`)，`correct: 0`
- 每題 `picture` 物件格式：`{ atlas: 'pack-0', slot: 0..3, art: 19..58, title: '...', alt: '...' }`。
- 每筆 `EXTRA_COMIC_SCENES[art]` 含：`said`、`good`（2 句不同吐槽）、`miss`（4 格陣列，正解位 `null`，其餘 3 格各 1 句；`duo` 4 格皆有句）、`accidents`（4 格陣列，正解位 `null`，其餘 3 格具體描述該錯誤選擇）、`best`。

### 5.3 圖片資產與渲染整合（`assets/illustrations/`, `src/app.js`, `sw.js`）

- 使用 `image-generator` 生成 10 張手繪漫畫 2×2 四格圖（無文字、厚黑墨線、暖米色紙質手繪質感、四格等分滿版無外框），以 `sips -Z 1200 -s format jpeg -s formatOptions 82` 轉存至 `assets/illustrations/picture-stories-pack-0.jpg` … `picture-stories-pack-9.jpg`。
- 在 `src/app.js` 的 `illustration(name, picture)` 中新增 `picturePackSources` 明確 `new URL('../assets/illustrations/picture-stories-pack-N.jpg', import.meta.url).href` 映射（確保打包器與靜態部署皆能解析），當 `picture?.atlas?.startsWith('pack-')` 時設 `columns = 2, rows = 2, slot = picture.slot`。
- 在 `sw.js` 升版快取為 `you-really-get-them-v68`，並加入 `./src/questions-expansion-160.js`、`./src/picture-questions-pack.js` 與 10 張 `./assets/illustrations/picture-stories-pack-0..9.jpg`。

## 6. 留給實作者決定的細節（Left to the Builder）

- 160 題與 40 格手繪插畫的具體生活喜劇場景發想（需確保題幹與畫面精準對齊、選項具高迷惑性且通過所有自動化測試）。
- 對應更新 `tests/question-review.test.js`、`tests/companions.test.js`、`tests/game.test.js`、`tests/picture-questions.test.js` 的題數與資源斷言。
