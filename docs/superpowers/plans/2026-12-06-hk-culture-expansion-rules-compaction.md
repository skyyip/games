# Hong Kong Culture & Visual Puzzle Expansion + Firestore Rules Compaction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Compact `firestore.rules` below `132,000` bytes via Approach A and ship 20 new 4-image visual spot-the-difference puzzles (80 `.webp` assets), 60 new Hong Kong current-affairs/culture/reasoning text questions, 15 new street-sign packs, and 6 new bonus egg questions.

**Architecture:** Approach A keeps the pure static site + single-file `firestore.rules` deployment model by pruning obsolete historical `DAILY_FEATURE_BANKS` editions `1..18`, retiring dead v1 `legacyPool`/`roomPool` and pre-6 egg banks, and deduplicating photo question pairs between `featureRow()` and `additionalRoomPair()`. New text questions append strictly to `QUESTIONS` (preserving disjointness from `DAILY_FEATURE_QUESTIONS`), while new 4-image visual puzzles append to `DAILY_FEATURE_BANKS[20].photos` (`DAILY_FEATURE_EDITION = 20`), and new eggs bump `EGG_EDITION` from `6` to `7`.

**Tech Stack:** Vanilla ES Modules (Node 20+), `node:test`, Python 3 + Pillow (`.webp` visual puzzle asset generation), Firebase Firestore Security Rules (`scripts/generate-rules.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-06-hk-culture-expansion-rules-compaction-design.md`

## Global Constraints

- `firestore.rules` final raw byte size MUST be `<= 132,000` bytes (well below Firebase's 256 KB compiled AST limit).
- All edits to `scripts/generate-rules.mjs`, `scripts/progression-rules.mjs`, `scripts/room-topic-rules.mjs`, `scripts/reward-rules.mjs`, and `firestore.rules` MUST be delegated to the `firestore-rules-author` subagent (never edited directly in the main agent).
- `QUESTIONS` and `DAILY_FEATURE_QUESTIONS` MUST remain strictly disjoint (`tests/daily-feature-questions.test.js`).
- All 60 new text questions (`hk26_01`–`hk26_60`) MUST live only in `QUESTIONS`; all 20 new 4-image visual puzzles (`ph207`–`ph226`) MUST live only in `DAILY_FEATURE_BANKS[20].photos`.
- Every new current-affairs/culture question MUST use verifiable, stable Hong Kong facts with real official/authoritative source URLs, distinct IDs, and Traditional Chinese (HK) copy.
- All 80 new `.webp` files in `hong-kong-millionaire/assets/` MUST be non-empty, visually unambiguous at mobile 2×2 grid size, and staged in git index so `node tools/build-site.mjs` packages them.
- `npm test --prefix hong-kong-millionaire` and `npm run rules:check --prefix hong-kong-millionaire` MUST pass with 0 failures.

## Review Focus

- **Disjointness & Round-2 Deduplication:** Appending 60 text questions and 20 photo questions must never collide with existing IDs or break `secondFeatureQuestion()` / `secondOrderedQuestion()` non-repeating selection across all 365 days. (Pinned in Task 2 & Task 3 tests.)
- **Specialist Room Topic Reachability:** Every one of the 60 new text questions must match at least one `topicMatch` regex in `src/session-engine.js`, and all 7 specialist room topics (`sport`, `places`, `transport`, `food`, `cantonese`, `culture`, `nature`) must remain balanced and non-empty. (Pinned in Task 2 tests.)
- **Photo Slot Tier Alignment:** Every new photo question (`ph207`–`ph226`) must have `tier === Math.floor(index / 5) + 1` (`index: 6` -> `tier: 2`, `index: 11` -> `tier: 3`) and `rareCount` in both `src/daily-feature-questions.js` and `firestore.rules` must match the exact count of trailing rare visual items (`52` for edition 20). (Pinned in Task 3 & Task 4 tests.)
- **Edition 19 & Egg Edition 6 Rollout Compatibility:** In-flight `dailyFeatureEdition: 19` and `eggEdition: 6` sessions must still resolve identically in both client JS and `firestore.rules` after historical pruning. (Pinned in Task 1 & Task 4 tests.)
- **Git Index Packaging for Static Build:** `tools/build-site.mjs` reads `git ls-files`; unstaged `.webp` assets will be silently omitted from `dist/` or cause build errors. (Pinned in Task 5 verification.)

---

### Task 1: Expand Street-Sign Search (`cardSets`: 45 -> 60) & Bonus Eggs (`EGG_EDITION`: 6 -> 7)

**Files:**
- Modify: `hong-kong-millionaire/src/checkpoint-bonus-ui.js` (append 15 new 6-card street sets to `cardSets`)
- Modify: `hong-kong-millionaire/src/daily-extras.js:8,54-74` (export `HK_2026_EGG_QUESTIONS`, bump `EGG_EDITION = 7`, update `eggQuestion()`)
- Modify: `hong-kong-millionaire/tests/checkpoint-content.test.js:4-8` (update expected count `45` -> `60`)
- Create: `hong-kong-millionaire/tests/hk-culture-2026.test.js`

**Interfaces:**
- Consumes: `HARD_EGG_QUESTIONS` in `src/daily-extras.js`, `cardSets` in `src/checkpoint-bonus-ui.js`.
- Produces: `EGG_EDITION = 7`, `HK_2026_EGG_QUESTIONS` (51 items = `HARD_EGG_QUESTIONS` + 6 new eggs) exported from `src/daily-extras.js`; `cardSets` with `60` unique 6-card packs in `src/checkpoint-bonus-ui.js`.

- [ ] **Step 1: Write failing tests for 60 street packs & `EGG_EDITION = 7`**

Update `hong-kong-millionaire/tests/checkpoint-content.test.js` to expect `60` unique 6-card packs, and create `hong-kong-millionaire/tests/hk-culture-2026.test.js` with:
```js
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EGG_EDITION, HARD_EGG_QUESTIONS, HK_2026_EGG_QUESTIONS, eggQuestion, EGG_START_DAY} from '../src/daily-extras.js';

test('EGG_EDITION 7 adds 6 new bonus egg questions while keeping edition 6 unchanged', () => {
  assert.equal(EGG_EDITION, 7);
  assert.equal(HK_2026_EGG_QUESTIONS.length, HARD_EGG_QUESTIONS.length + 6);
  const newEggs = HK_2026_EGG_QUESTIONS.slice(HARD_EGG_QUESTIONS.length);
  for (const egg of newEggs) {
    assert.ok([2, 6, 11].includes(egg.index));
    assert.equal(egg.options.length, 4);
    assert.ok(egg.answer >= 0 && egg.answer <= 3);
    assert.ok(egg.question.length > 8 && egg.explanation.length > 10);
  }
  assert.equal(eggQuestion(EGG_START_DAY + 45, 6).question, HARD_EGG_QUESTIONS[0].question);
  assert.equal(eggQuestion(EGG_START_DAY + 45, 7).question, HK_2026_EGG_QUESTIONS[45].question);
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test hong-kong-millionaire/tests/checkpoint-content.test.js hong-kong-millionaire/tests/hk-culture-2026.test.js`
Expected: FAIL (`45 !== 60` and `HK_2026_EGG_QUESTIONS` not exported).

- [ ] **Step 3: Implement 15 new street packs in `src/checkpoint-bonus-ui.js` and 6 new eggs + `EGG_EDITION = 7` in `src/daily-extras.js`**

  - In `src/checkpoint-bonus-ui.js`: append 15 unique packs to `cardSets`, each with 4 authentic Hong Kong streets first (indices `0..3`, matching `STREET_WIN = 15`) and 2 invented realistic decoys (indices `4..5`), covering HK Island, Kowloon, New Territories, and Outlying Islands.
  - In `src/daily-extras.js`: set `export const EGG_EDITION = 7;`, export `HK_2026_EGG_QUESTIONS = [...HARD_EGG_QUESTIONS, /* 6 new HK culture/sports/cinema/Kai Tak/market/nature eggs */]`, and update `eggQuestion(day, edition=1)` so `edition >= 7` uses `HK_2026_EGG_QUESTIONS` while `edition === 5 || edition === 6` continues using `HARD_EGG_QUESTIONS`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test hong-kong-millionaire/tests/checkpoint-content.test.js hong-kong-millionaire/tests/hk-culture-2026.test.js`
Expected: PASS.

---

### Task 2: Author 60 New Hong Kong Culture, Current-Affairs, Idiom, Reverse & Paired-Clue Questions

**Files:**
- Create: `hong-kong-millionaire/src/hk-culture-2026-questions.js`
- Modify: `hong-kong-millionaire/src/questions.js:1-21,2203`
- Modify: `hong-kong-millionaire/tests/hk-culture-2026.test.js`

**Interfaces:**
- Consumes: `QUESTIONS` in `src/questions.js`, `DAILY_FEATURE_QUESTIONS` in `src/daily-feature-questions.js`, `ROOM_POOLS` & `TOPICS` in `src/session-engine.js`.
- Produces: `HK_CULTURE_2026_QUESTIONS` (60 frozen question objects with IDs `hk26_01`–`hk26_60`) exported from `src/hk-culture-2026-questions.js` and appended to `QUESTIONS` in `src/questions.js`.

- [ ] **Step 1: Add failing tests for the 60 new text questions in `tests/hk-culture-2026.test.js`**

Add test assertions verifying:
- `HK_CULTURE_2026_QUESTIONS.length === 60` with IDs `hk26_01` through `hk26_60` (all unique across `QUESTIONS` and disjoint from `DAILY_FEATURE_QUESTIONS`).
- Breakdown: 15 idioms/slang (`tier` 1–2), 15 reverse-error (`tier: 2`, `polarity: 'incorrect'`), 15 paired-clue (`tier: 3`, `clueReasoning: true`), 15 Cantonese/current-affairs (`tier` 1–3).
- Every item has 4 distinct non-empty options, integer `answer` in `0..3`, non-empty `explanation`, `hint`, `source.label`, `source.url` starting with `https://`, and `textOnly: true`.
- Every one of the 60 IDs appears in `QUESTIONS` and in at least one specialist room pool in `ROOM_POOLS` (excluding `all` and `photos`).
- No duplicate `question` text across the entire `QUESTIONS` array.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test hong-kong-millionaire/tests/hk-culture-2026.test.js`
Expected: FAIL (`Cannot find module '../src/hk-culture-2026-questions.js'`).

- [ ] **Step 3: Author `src/hk-culture-2026-questions.js` and wire into `src/questions.js`**

  - Create `hong-kong-millionaire/src/hk-culture-2026-questions.js` exporting `HK_CULTURE_2026_QUESTIONS` (60 curated Traditional Chinese HK questions: 15 idioms/slang, 15 reverse-error covering Kai Tak Sports Park / West Kowloon M+ & HKPM / East Rail cross-harbour / HK Olympic & National Games sports / HK cinema & intangible heritage / HK food & festivals, 15 paired-clue reasoning, 15 Cantonese wordplay & verifiable 2024–2026 HK current-affairs/culture topics).
  - Ensure `category` strings match `topicMatch` regexes in `src/session-engine.js` across all 7 specialist topics (`sport`, `places`, `transport`, `food`, `cantonese`, `culture`, `nature`).
  - Import `HK_CULTURE_2026_QUESTIONS` in `src/questions.js` and append `...HK_CULTURE_2026_QUESTIONS` to `QUESTIONS`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test hong-kong-millionaire/tests/hk-culture-2026.test.js hong-kong-millionaire/tests/daily-feature-questions.test.js`
Expected: PASS.

---

### Task 3: Generate 80 `.webp` Assets & Author 20 New 4-Image Visual Spot-the-Difference Puzzles (`DAILY_FEATURE_EDITION = 20`)

**Files:**
- Create: `hong-kong-millionaire/scripts/generate-hk-visual-2026.py`
- Create: `hong-kong-millionaire/assets/find-hk-2026-*.webp` (80 `.webp` files, 4 per puzzle)
- Create: `hong-kong-millionaire/src/hk-visual-expansion-2026.js`
- Modify: `hong-kong-millionaire/src/daily-feature-questions.js` (import `HK_VISUAL_EXPANSION_2026`, add `editionTwenty`, bump `DAILY_FEATURE_EDITION = 20`, update `rareCount` for `edition >= 20` to `52`)
- Modify: `hong-kong-millionaire/tests/hk-culture-2026.test.js`

**Interfaces:**
- Consumes: `editionNineteen` in `src/daily-feature-questions.js`.
- Produces: `HK_VISUAL_EXPANSION_2026` (20 visual puzzle objects `ph207`–`ph226`: 8 standard three-true-one-wrong + 6 `rareVisual: true` twin + 6 `rareVisual: true` four-image-glitch) ordered so the 8 standard items precede the 12 `rareVisual: true` items (matching `dailyFeatureQuestion()`'s trailing `rareCount` slice!); `DAILY_FEATURE_EDITION = 20` and `DAILY_FEATURE_BANKS[20]`.

- [ ] **Step 1: Add failing tests for `HK_VISUAL_EXPANSION_2026` & `DAILY_FEATURE_EDITION = 20`**

Add assertions in `tests/hk-culture-2026.test.js` verifying:
- `DAILY_FEATURE_EDITION === 20`.
- `HK_VISUAL_EXPANSION_2026.length === 20` (`ph207`–`ph226`), 8 non-rare + 12 `rareVisual: true` (6 twins + 6 glitches).
- Every item has 4 distinct `choiceImages` paths pointing to existing, non-empty `.webp` files in `hong-kong-millionaire/assets/`, `tier === Math.floor(index / 5) + 1` (`index` in `[6, 11]`), `learningTopic === '視覺觀察'`, valid `answer`, `explanation`, and `source`.
- In `DAILY_FEATURE_BANKS[20].photos`, the last `52` entries are all rare visual items (`rareVisual` or `雙胞胎`), and `dailyFeatureQuestion(day, index, 20)` + `secondFeatureQuestion(day, index, seen, 20)` work across 365 days without throwing or repeating.
- `edition 19` bank remains unchanged (`DAILY_FEATURE_BANKS[19].photos.length === 206`).

- [ ] **Step 2: Run test to verify failure**

Run: `node --test hong-kong-millionaire/tests/hk-culture-2026.test.js`
Expected: FAIL (`DAILY_FEATURE_EDITION` is `19`, module missing).

- [ ] **Step 3: Create `scripts/generate-hk-visual-2026.py` and generate all 80 `.webp` assets**

  - Write a clean Python 3 + Pillow generator script (`hong-kong-millionaire/scripts/generate-hk-visual-2026.py`) producing 80 crisp, high-contrast, Hong Kong-themed `640×480` `.webp` synthetic illustrations (`assets/find-hk-2026-<slug>-1..4.webp`) with unmistakable visual differences readable on 375px mobile 2×2 grids (matching the 20 topics in Spec Section 5.2A).
  - Run `python3 hong-kong-millionaire/scripts/generate-hk-visual-2026.py` and verify all 80 `.webp` files exist and are non-empty.

- [ ] **Step 4: Create `src/hk-visual-expansion-2026.js` and wire `editionTwenty` in `src/daily-feature-questions.js`**

  - Export `HK_VISUAL_EXPANSION_2026` (20 questions `ph207`–`ph226`).
  - In `src/daily-feature-questions.js`:
    - Build `editionTwenty` by inserting the 8 non-rare new photos *before* the trailing 40 rare photos of `editionNineteen`, and appending the 12 new `rareVisual: true` photos at the end (so the trailing `52` entries of `editionTwenty.photos` are strictly the 52 rare visual items!).
    - Set `export const DAILY_FEATURE_EDITION = 20;`, register `20: editionTwenty` in `DAILY_FEATURE_BANKS`, and update `rareCount` to `edition>=20?52:edition>=19?40:...`.

- [ ] **Step 5: Run tests to verify pass**

Run: `node --test hong-kong-millionaire/tests/hk-culture-2026.test.js hong-kong-millionaire/tests/daily-feature-questions.test.js hong-kong-millionaire/tests/daily-rounds.test.js`
Expected: PASS.

---

### Task 4: Compact `firestore.rules` (Approach A) & Sync Edition 20 / Egg Edition 7 via `firestore-rules-author`

**Files:**
- Modify (via `firestore-rules-author` subagent ONLY):
  - `hong-kong-millionaire/scripts/generate-rules.mjs`
  - `hong-kong-millionaire/scripts/room-topic-rules.mjs`
  - `hong-kong-millionaire/scripts/reward-rules.mjs`
  - `hong-kong-millionaire/firestore.rules` (generated)
- Modify: `hong-kong-millionaire/tests/hk-culture-2026.test.js` (add rules byte-size & parity assertions)

**Interfaces:**
- Consumes: `QUESTIONS` (1,261 items), `DAILY_FEATURE_BANKS[19]` & `[20]` (226 photos, `rareCount = 52`), `EGG_EDITION = 7` & `HK_2026_EGG_QUESTIONS` (51 items).
- Produces: Compacted `firestore.rules` (`<= 132,000` bytes) passing `npm run rules:check --prefix hong-kong-millionaire`.

- [ ] **Step 1: Delegate rules compaction + Edition 20 / Egg Edition 7 sync to `firestore-rules-author`**

Send exact instructions via `send_message` to existing `firestore-rules-author` (`87187ccd-5370-4247-aa8c-c76e858544de`):
  1. In `scripts/generate-rules.mjs`:
     - Prune `DAILY_FEATURE_BANKS` editions `1..18` from `firestore.rules`, compiling only `edition >= 19` (`19, 20`) and clamping `edition < 19` to index `0` (`edition 19`) in `featuredDailyQuestion(r)`.
     - Update `rareCount` for `edition >= 20` to `52` (`edition>=20?52:40`) and keep `nextFeaturePlans` for `edition >= 19`.
     - Retire dead v1 `legacyPool(tier)` and `question(day, index)`; route `regularDailyQuestion(r)` directly to `secondOrderedQuestion(r)` / `orderedQuestion(r.day, r.index, -1)`.
     - Import `HK_2026_EGG_QUESTIONS` & `EGG_EDITION` (`7`), prune pre-6 egg banks (`1..5`) in `scheduledEgg()`, and keep `eggEdition: 6` (`HARD_EGG_QUESTIONS`) and `7` (`HK_2026_EGG_QUESTIONS`).
  2. In `scripts/room-topic-rules.mjs`:
     - Deduplicate `photos` `id:answer` entries by passing `featurePairSlots` from `generate-rules.mjs` and resolving `ref >= regularIds.length` via `featureRow(ref - regularIds.length)` instead of emitting a duplicate `extra` string.
  3. In `scripts/reward-rules.mjs`:
     - Retire dead v1 `roomPool` (`refs` for `questionOrderEdition == 1`); all rooms use `questionOrderEdition >= 2`.
  4. Run `npm run rules:generate --prefix hong-kong-millionaire && npm run rules:check --prefix hong-kong-millionaire` and report final `firestore.rules` byte size (must be `<= 132,000` bytes).

- [ ] **Step 2: Add rules budget & parity assertions to `tests/hk-culture-2026.test.js`**

Assert:
- `firestore.rules` byte size `<= 132000`.
- `firestore.rules` contains `ph207` and `ph226` and `hk26_01` and `hk26_60` and `edition>=20?52`.
- `firestore.rules` does NOT contain dead `function legacyPool(`.

- [ ] **Step 3: Run `rules:check` and unit tests**

Run: `npm run rules:check --prefix hong-kong-millionaire && node --test hong-kong-millionaire/tests/hk-culture-2026.test.js`
Expected: PASS (`Rules match 1261 regular and 372 featured questions for hk-2026-11.`).

---

### Task 5: Stage Assets, Full Verification & Walkthrough Update

**Files:**
- Stage in git index: `hong-kong-millionaire/assets/find-hk-2026-*.webp`
- Modify: `walkthrough.md` (artifact)

- [ ] **Step 1: Stage new `.webp` assets in git index so `tools/build-site.mjs` includes them**

Run: `git add hong-kong-millionaire/assets/find-hk-2026-*.webp` (requires `BypassSandbox: true` if `.git/index.lock` is blocked in sandbox).

- [ ] **Step 2: Run full test suite, rules check, and static site build**

Run:
```bash
npm test --prefix hong-kong-millionaire
npm run rules:check --prefix hong-kong-millionaire
node tools/build-site.mjs
```
Expected: All `301+` unit tests PASS (`fail 0`), `rules:check` PASS, `build-site.mjs` builds all pages cleanly without `ENOENT`.

- [ ] **Step 3: Update walkthrough artifact**

Append final summary (counts, `firestore.rules` byte size before/after, verification output, and deploy reminder for `firestore.rules`) to `walkthrough.md`.
