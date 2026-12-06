# Design: Hong Kong Culture & Visual Puzzle Expansion + Firestore Rules Compaction

**Date:** 2026-12-06
**Status:** Draft (pending builder check and user approval)
**Scope:** `hong-kong-millionaire/`

---

## 1. Intent & Why

Players who play *Hong Kong Millionaire* regularly want fresher, more distinctly Hong Kong content — especially **visual spot-the-difference / photo puzzles** and **questions grounded in authentic Hong Kong culture, Cantonese idioms/reasoning, and recent local current-affairs milestones** (infrastructure, sports, museums, everyday civic life).

At the same time, `firestore.rules` is currently **`143,112` bytes (~230 KB compiled AST)**, dangerously close to Firebase's hard **256 KB compiled AST deployment limit**. Adding a meaningful wave of new regular and featured questions without restructuring the rules generator would break deployment.

This project solves both together:
1. Compact `firestore.rules` via **Approach A (single-file rules compaction)** to reclaim ~20+ KB raw (~32–36 KB AST) with zero backend/ops changes.
2. Ship a curated, high-craft Hong Kong expansion wave across visual puzzles, current-affairs & culture text questions, street-sign packs, and bonus eggs.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Reclaim at least **18–22 KB** in `firestore.rules` before adding new questions so final deployed `firestore.rules` stays **below `130 KB` raw** (comfortably below Firebase's 256 KB compiled AST cap, with headroom for future waves).
- Add **20 new 4-image visual spot-the-difference puzzles** (80 bespoke image assets) integrated into `DAILY_FEATURE_EDITION = 20` (automatically surfacing in daily hot seat, all 8 regular neighbourhood room topics at Q4/Q8, and the pure photo room topic).
- Add **60 new Hong Kong text questions** covering Cantonese idioms/slang, reverse-error ("三真一錯"), paired-clue reasoning, Cantonese wordplay/inference, and verifiable 2024–2026 Hong Kong current-affairs & cultural milestones.
- Add **15 new「真假街牌大搜查」packs** (expanding from 45 to 60 packs; zero Firestore Rules byte cost).
- Add **6 new bonus egg questions** (`daily-extras.js`).
- Maintain full parity between client grading/progression (`src/`) and `firestore.rules` (`npm run rules:check` + `npm test`).

### Non-Goals
- No Cloud Functions, external backend, or Firestore `hkm_bank` seeding pipeline.
- No changes to game rules, payout ladders, room fees, or checkpoint mini-game mechanics.
- No speculative or unverified news rumors — every current-affairs question must cite a stable, verifiable Hong Kong public/official fact that remains accurate over time.

### Anti-Goals (What Would Make This a Failure)
- Deploying a `firestore.rules` file that fails Firebase's 256 KB compiled AST check or breaks `edition 19` feature-bank / `questionOrderEdition: 2` & `3` code paths (note: as with all prior content waves in this repo, appending to `QUESTIONS` / `photos` shifts unversioned progression modulo, so rules + site should be deployed together during off-peak / near HK midnight).
- Low-effort or ambiguous visual puzzles where the intended difference is unclear on a 375px mobile screen, or where more than one image could plausibly be right/wrong.
- Breaking existing unit tests (currently `301/301` passing) or existing `review:check` / `rules:check` scripts.

---

## 3. Constraints

- **Firebase Rules AST Limit:** Hard 256 KB compiled AST ceiling. Empirical baseline: `143,112` bytes raw ≈ ~230 KB AST; `150,341` bytes raw exceeded 256 KB. Safe target ceiling: **`<= 132,000` bytes raw**.
- **Static Deployment Only:** Pure static web app + `firestore.rules` + `firestore.indexes.json`. No server runtime.
- **Active Session Compatibility:**
  - Daily runs expire at Hong Kong midnight (`today()`), so only `DAILY_FEATURE_EDITION = 19` (rollout window) and `20` (new) can be active in production.
  - Active rooms & retry sessions use `questionOrderEdition: 2` or `3`; `questionOrderEdition: 1` (`legacyPool` and legacy v1 `roomPool`) is retired and no new sessions can be created on edition 1.
- **Image Asset Quality & Budget:** Every 4-image visual question requires 4 distinct `.webp` files in `hong-kong-millionaire/assets/`, readable at mobile 2×2 grid size, with clear `choiceImages`, `imageAlt`, `hint`, `explanation`, and `source`.
- **Mandatory Rules Subagent:** All edits to `scripts/generate-rules.mjs`, `scripts/progression-rules.mjs`, `scripts/room-topic-rules.mjs`, `scripts/reward-rules.mjs`, and `firestore.rules` MUST be delegated to `firestore-rules-author`.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **Approach A: Single-File Rules Compaction** | Prune obsolete historical `DAILY_FEATURE_BANKS` editions `1..18` from `firestore.rules` (keep rollout window `19` + `20`), retire dead v1 `legacyPool` & v1 `roomPool`, and deduplicate photo question pairs between `featureRow` and `additionalRoomPair`. | Reclaims ~20 KB raw (~32–36 KB AST) with **zero** deployment/ops changes and **zero** extra Firestore read cost. Not infinite (3,000+ questions would eventually need Approach B), but comfortably holds this wave plus future waves. | **Picked (User Approved)** |
| **Approach B: Firestore `hkm_bank` Lookup Table** | Move all question IDs, answers, and pools into a server-only Firestore collection (`allow read, write: if false`) queried via `get()` inside `firestore.rules`. | Unlimited future scaling (~90 KB rules). Requires an admin seed script on every content deploy and consumes +1 Firestore rule `get()` read per answer/settlement. | Rejected — unnecessary operational overhead for current scale |

---

## 5. Detailed Design

### 5.1 Firestore Rules Compaction (`Approach A`)

Target changes in `hong-kong-millionaire/scripts/`:

1. **Prune Historical `DAILY_FEATURE_BANKS` in `scripts/generate-rules.mjs` (~12.3 KB saved):**
   - Keep `DAILY_FEATURE_BANKS` in client JS (`src/daily-feature-questions.js`) intact if needed by historical unit tests, OR keep editions `19` and `20` in `firestore.rules` (`const MIN_RULES_FEATURE_EDITION = 19`).
   - In `featuredDailyQuestion(r)`: clamp `edition < 19` to `19` (or reject creation of `dailyFeatureEdition < 20` on new runs while allowing `19` and `20` to finish cleanly).
   - `featureEditions` compiled into `featurePlans` / `featureBankRows` drops from 19 editions (`1..19`, `13,840` bytes) to **2 editions (`19, 20`, ~1,600–2,000 bytes)**.
   - Update `feature-editions-firestore-check.mjs` (if it tests pre-19 rules) to match the new supported rules edition floor (`>= 19`).
2. **Retire Obsolete v1 `legacyPool` & v1 `roomPool` (~6.3 KB saved):**
   - Remove `legacyPool(tier)` (`4,978` bytes) and `question(day, index)` from `scripts/generate-rules.mjs`; `regularDailyQuestion(r)` uses `secondOrderedQuestion(r)` for `dailyRound == 2` and `orderedQuestion(r.day, r.index, -1)` otherwise.
   - Remove v1 `roomPool` (`refs`, `1,146` bytes) in `scripts/reward-rules.mjs` for `questionOrderEdition == 1`; all rooms use `questionOrderEdition >= 2`.
3. **Deduplicate Photo Pairs in `scripts/room-topic-rules.mjs` (~1.7 KB saved):**
   - Currently `additionalRoomPair(ref)` embeds its own `extra` list of all `photos` `id:answer` strings even though `featureRow(row)` already stores every featured question `id:answer`.
   - Reuse `featureRow(ref - regularIds.length)` (mapping photo `ref` directly to `featurePairSlots` index) so photo questions are stored **once** in `firestore.rules`, not twice.
4. **Update `scripts/generate-rules.mjs` `rareCount` & `nextFeaturePlans` for Edition `20`:**
   - Bump `DAILY_FEATURE_EDITION` from `19` to `20`.
   - Update `rareCount` in `featuredQuestion` for `edition >= 20` to include the 12 new rare visual puzzles (`40 + 12 = 52`).
   - Include `edition >= 20` in `nextFeaturePlans` (round-two non-repeating advance map).

**Projected Size Budget:**
- Baseline: `143,112` bytes
- After compaction: `~122,800` bytes (`-20.3 KB`)
- After adding 60 regular + 20 photo + 6 egg questions: `~125,000–128,000` bytes (**~15 KB smaller than baseline**, ~40+ KB AST headroom).

---

### 5.2 Content Expansion Batch (Recommended Scope)

#### A. 20 New 4-Image Visual Spot-the-Difference Puzzles (`80` `.webp` assets)
New module: `hong-kong-millionaire/src/hk-visual-expansion-2026.js`, wired into `DAILY_FEATURE_BANKS[20].photos` (IDs `ph207`–`ph226`).
Each question has 4 synthetic `.webp` illustrations (`assets/find-hk-2026-<slug>-1..4.webp`), `learningTopic: '視覺觀察'`, explicit single-detail grading, and official HK source attribution:

- **「三真一錯 · 香港日常與新地標細節」（8 題，`ph207`–`ph214`，常規 `index: 6` / `11`）：**
  1. 啟德體育園／大型場館入口方向牌細節
  2. 「綠在區區」／環保回收箱配對細節
  3. 港式茶餐廳點單實物（如凍檸茶／西多士／菠蘿油）指定無誤細節
  4. 港鐵月台幕門／排隊箭咀標示細節
  5. 機場快綫／巴士電子報站牌方向細節
  6. 叮叮電車／天星小輪上落客標示細節
  7. 傳統街市／海味街秤重或乾貨辨識細節
  8. 香港街頭路牌／過路處黃格與斑馬線細節
- **「真假雙胞胎 · 微細節對照」（6 題，`ph215`–`ph220`，`rareVisual: true`）：**
  1. 香港現行硬幣／紙幣特徵輪廓微調（合成示意）
  2. 港鐵轉乘綫顏色／標誌符號微調
  3. 郊野公園標距柱／遠足徑編碼微調
  4. 香港郵筒／消防栓／街頭設施標誌微調
  5. 傳統唐樓／鐵閘／花碼數字微調
  6. 香港天文台熱帶氣旋／暴雨警告信號符號微調
- **「四圖找破綻 · 物件結構與邏輯」（6 題，`ph221`–`ph226`，`polarity: 'incorrect'`, `rareVisual: true`）：**
  1. 維港渡輪／碼頭跳板結構破綻
  2. 雙層巴士／電車車廂扶手或樓梯結構破綻
  3. 茶樓點心籠／茶壺倒影或物理承托破綻
  4. 霓虹招牌／舊式街牌文字方向與支架破綻
  5. 太平山纜車／斜坡路軌承托破綻
  6. 屋邨公園／街頭欄杆連續性破綻

#### B. 60 New Hong Kong Current-Affairs, Culture & Reasoning Text Questions
New module: `hong-kong-millionaire/src/hk-culture-2026-questions.js`, appended to `QUESTIONS` **only** (IDs `hk26_01`–`hk26_60`), keeping `QUESTIONS` and `DAILY_FEATURE_QUESTIONS` strictly disjoint (matching `tests/daily-feature-questions.test.js` and `street-reasoning-questions.js`). All 60 questions automatically enter daily hot seat, retry, weekend, and all matching neighbourhood room topics (including `cantonese`) with zero `firestore.rules` duplication:

- **俗語／行話與現代港式用語（15 題，`tier: 1–2`）：**
  - 老派俗語、茶記／裝修／影視／職場行話與近年香港日常用語語境辨析（category 含 `粵語`／`俗語`／`行話`，自動進入 `cantonese` 街坊專場及日常題庫）。
- **逆向找錯題（15 題，`tier: 2`，`polarity: 'incorrect'`）：**
  - 三真一錯，覆蓋香港近年已落實嘅時事與城市里程碑：啟德體育園、西九文化區（M+／香港故宮文化博物館）、港鐵過海段與新交通安排、香港體壇（奧運劍擊／游泳／全運會承辦）、香港電影金像獎與非遺文化、香港飲食與節慶。
- **雙線索推理題（15 題，`tier: 3`，`clueReasoning: true`）：**
  - 兩條獨立線索交叉鎖定唯一香港地標、文化保育項目、自然生態或城市熱話（category 匹配相應專場並保留 `clueReasoning: true` 標記）。
- **粵語推理與時事熱話綜合題（15 題，`tier: 1–3`）：**
  - 廣東話一字多義／雙關語境推理 + 香港 2024–2026 文化、基建、體壇、社區生活熱話（只採用已落實、有權威來源嘅長期事實）。

#### C. 15 New「真假街牌大搜查」Packs (`45` -> `60` packs)
- Added directly in `hong-kong-millionaire/src/checkpoint-bonus.js` (`STREET_PACKS`).
- Each pack has 4 genuine HK street names + 2 realistic-sounding invented street names across HK Island, Kowloon, New Territories, and Outlying Islands (e.g., quirky authentic names like 詩歌舞街、必列者士街、卑利街、馬頭圍道 vs plausible decoys).
- **0 bytes** impact on `firestore.rules`.

#### D. 6 New Bonus Egg Questions (`EGG_EDITION: 6 -> 7`)
- Added to `hong-kong-millionaire/src/daily-extras.js` as a new edition-7 bank (`EGG_EDITION = 7`, preserving `eggEdition: 6` for in-progress runs during rollout).
- In `scripts/generate-rules.mjs`: prune obsolete pre-6 egg banks (`1..5`) while keeping `6` and `7` (net byte-neutral / slight savings in `firestore.rules`).
- Themes: Hong Kong sports pride, Hong Kong cinema & Cantopop heritage, Kai Tak & Harbourfront culture, wet market & tea-house trivia, seasonal HK nature.

---

## 6. Builder Responsibilities (Left to Implementation Plan)

The builder will decide and execute:
- Exact visual generation pipeline for the 80 `.webp` assets (using `image-generator` / programmatic SVG-to-WebP / Python PIL pipeline matching existing `find-hk-*.webp` dimensions and crispness, ensuring every single puzzle's difference is unmistakable at mobile scale).
- Exact `category` strings so every one of the 60 text questions matches at least one `topicMatch` regex in `src/session-engine.js` (and balances all 7 specialist room topics).
- Exact `BANK_VERSION` / `DAILY_FEATURE_EDITION = 20` wiring, `review` generator updates (if needed), and comprehensive unit tests verifying:
  - No duplicate question IDs or duplicate wording across the entire bank.
  - All 80 `.webp` files exist, are non-empty, and are referenced by `ph207`–`ph226`.
  - All 60 new text questions + 20 new photo questions are reachable in daily, retry, weekend, and room modes.
  - `firestore.rules` compiles cleanly via `rules:check` and stays `<= 132,000` bytes.
  - All `301+` unit tests pass.

---

## 7. Verification Criteria

- `npm run rules:generate --prefix hong-kong-millionaire && npm run rules:check --prefix hong-kong-millionaire`: PASS, `firestore.rules` `<= 132,000` bytes.
- `npm test --prefix hong-kong-millionaire`: 100% PASS (`fail 0`).
- `npm run review:check --prefix hong-kong-millionaire` (if applicable) and `node tools/build-site.mjs`: PASS with all 80 new `.webp` files staged in git index.
