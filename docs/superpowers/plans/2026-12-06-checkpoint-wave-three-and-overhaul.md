# Checkpoint Wave 3, 15-Game Collectibles & Fun Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 5 new Hong Kong cultural checkpoint mini-games (`lion`, `rainbow`, `ferry`, `wok`, `fencing`) with Plan A rewards, add permanent reward-only collectibles across all 15 mini-games (7 frames + 8 cards), and rebalance all 15 mini-games under `checkpointEdition: 4` while keeping `firestore.rules` safely under the 256 KB compiled limit.

**Architecture:** New daily runs start at `checkpointEdition: 4` (15-game rotation, 210 ordered pairs) while preserving `checkpointEdition` 1–3 logic and rules verbatim for historical runs and tests. Edition 4 routes all 15 mini-games (including `lemon` and `street`) through the atomic `finishCheckpoint` + `checkpointReceipts` wallet transaction, using compact score/time/receipt validation in Firestore Rules instead of per-event `.concat()` replay trees.

**Tech Stack:** Vanilla ES Modules (`node >= 20`), HTML5/CSS3/SVG, `node:test`, esbuild (`tools/build-site.mjs`), Cloud Firestore Security Rules (`firestore-rules-author` subagent).

**Spec:** `docs/superpowers/specs/2026-12-06-checkpoint-wave-three-and-overhaul-design.md`

## Global Constraints

- Backward compatibility: `checkpointEdition` 1 (2 games), 2 (6 games), and 3 (10 games) must preserve their exact offers, thresholds, restoration divisors (`30`, `90`), and rule validations so all 267 existing unit tests continue passing.
- Firestore 256 KB ceiling: Compiled `firestore.rules` diagnostic AST must remain safely below `256,000` bytes (current baseline ~247,480 bytes); whenever authoring or modifying `firestore.rules` (and its generator inputs), delegate to the mandatory `firestore-rules-author` subagent.
- Plan A leaderboard purity: Ranked `run.payout`, `profile.total`, `profile.bestPrize`, `hkm_results`, `hkm_rankings`, and `hkm_seasons` must never be inflated by checkpoint cash, `lion` answer bonuses, or `ferry` shield savings.
- Double or Nothing (`孖寶`): `walk` remains disabled; `ferry` shield is inactive when `run.doubleMode === true`; time boosts (`lemon`, `fish`, `wok`, `fencing`) apply before Double mode's `/ 2` divisor.
- Collectibles isolation: All 15 checkpoint collectibles (7 frames + 8 cards) have `rewardOnly: true`, live in `hkm_wallets/{uid}.owned`, and are excluded from `STANDARD_CARDS`, `FOIL_CARDS`, paid `buy`, gacha draws, marketplace listings, and legend-ticket milestone counts.
- Full-screen stage: All 15 mini-games render inside `.bonus-screen` (`position: fixed; inset: 0; height: 100dvh; overflow: hidden; overscroll-behavior: none`) with touch, mouse, and keyboard controls and zero viewport jitter on `320px`–`1280px`.

## Review Focus

1. **Both manual time boosts held on Q13–Q15 (`lemon` won at Q5 + `fencing` won at Q10):** Using one on Q13 must disable the other on Q13 (`bonusTimeFor !== index && fencingTimeFor !== index`), leaving the unused boost available for Q14/Q15, and `questionLimit(run)` must match `dailyCap(r)` without hitting the legacy `18000ms` clamp.
2. **Ferry shield on early wrong answers vs Double mode:** Answering wrong on Q6/Q7 (`earned = $8k/$12k`, `floor = $8k`) or Q11/Q12 (`earned = $60k/$80k`, `floor = $60k`) or in Double mode must yield `ferryShieldPrize(run) === 0` (never negative), whereas answering wrong on Q9 (`earned = $32k`, `floor = $8k`) in normal mode credits `$8,000` (`$16k - $8k`) to `dailyRewardTotal` while `run.payout` stays `$8,000`.
3. **Combined Q5 `chop` + Q10 `lion` (or vice versa) answer-bonus windows:** Q5 covers `index` `5..6` (`+$4,000` each) and Q10 covers `index` `10..11` (`+$6,000` each); each question's immutable `chopAnswerReceipts/{runId}_{index}` must record and validate the exact active perk amount (`4000` vs `6000`) without cross-contaminating `chopCash` and `lionCash`.
4. **Repeat collectible wins & Round 2 continuity:** Winning a collectible threshold a second time (e.g. `dragonScore >= 11` or `rainbowScore >= 2` when already in `wallet.owned`) must still pay normal checkpoint cash (`$8,000`) without duplicating the ID in `wallet.owned` or failing receipt validation.
5. **Zero-input & spam-input resilience in Wave 3 engines:** Passing `[]` events must never accidentally win (`wok`, `ferry`, `rainbow`, `lion`, `fencing` all score `0` on `[]`), while rapid inputs (e.g. over-heating `wok` or false-starting Bout 1 in `fencing`) recover gracefully without throwing or locking out Bout 2.

---

### Task 1: Wave 3 Deterministic Engines & Edition 4 Rebalance

**Files:**
- Create: `hong-kong-millionaire/src/checkpoint-wave-three.js`
- Modify: `hong-kong-millionaire/src/checkpoint-games.js:1-72`
- Modify: `hong-kong-millionaire/src/checkpoint-wave-two.js:1-63`
- Test: `hong-kong-millionaire/tests/checkpoint-wave-three.test.js`

**Interfaces:**
- Produces in `src/checkpoint-wave-three.js`:
  - `WAVE_THREE_KINDS = Object.freeze(['lion','rainbow','ferry','wok','fencing'])`
  - `waveThreeDuration(kind) -> number` (`8000` for `'fencing'`, `10000` for `'lion'|'rainbow'|'ferry'|'wok'`, `0` otherwise)
  - `waveThreeEventsValid(kind, events) -> boolean`
  - `waveThreeSchedule(kind, seed) -> object`
  - `waveThreeEvaluation(kind, seed, events = [], elapsedMs = 0) -> { score: number, valid: boolean, elapsed: number, done: boolean, ...state }`
    - `lion`: events `{t, type:'jump', power: 0..100}` (max 24); 4 poles with seeded target power `32..78`, tolerance `±16`; miss recovers after `450ms` on same pole; `score` `0..4`.
    - `rainbow`: events `{t, type:'toss', x: 0..100, power: 0..100}` (max 3); seeded board offset; clean zone hit tiers `0` (line/miss), `1` (green/blue), `2` (yellow), `3` (red bullseye); `score` = max tier across up to 3 tosses (`0..3`).
    - `ferry`: events `{t, type:'throw', angle: -45..45}` (max 3); seeded wind `-18..18` + gentle sway; hit within `±14` of wind-compensated bollard angle; `score` = `2` on first-throw hit, `1` on 2nd/3rd-throw hit, `0` otherwise.
    - `wok`: events `{t, type:'toss'}` (max 160); simulation steps every `100ms` (`100` ticks over `10000ms`): baseline heat starts at `45`, cools `-2.2` per `100ms`, each `'toss'` adds `+9` (if heat `> 88`, brief spill vents heat to `72` for `300ms`); golden zone is `35..82` inclusive, requiring at least 1 `'toss'` overall so `[]` scores `0`; `score = Math.min(10, Math.floor(goldenMs / 1000))` (`0..10`).
    - `fencing`: events `{t, type:'lunge'}` (max 2); 2 bouts with seeded cue times (`bout1` in `1800..3200ms`, `bout2` in `4800..6400ms`); lunge before cue is a false start consuming that bout; lunge in `[cue, cue + 350]` scores `2` (done immediately); lunge in `[cue + 351, cue + 450]` scores `1` (done immediately); missed Bout 1 advances to Bout 2.
- Produces in `src/checkpoint-games.js` & `src/checkpoint-wave-two.js`:
  - `checkpointDuration(kind, edition = 3) -> number` (`dragon` is `10000` when `edition >= 4` else `8000`; `street` is `12000` when `edition >= 4` else `0` in engine; delegates Wave 2 & Wave 3)
  - `checkpointEventsValid(kind, events, edition = 3) -> boolean`
  - `checkpointEvaluation(kind, seed, events = [], elapsedMs = 0, edition = 3) -> object` (preserves `edition <= 3` identically; for `edition >= 4`: `bun` `+2` height/climb, `1200ms` warning, `550ms` lock; `fish` `500ms` lock, `1500ms` window; `scale` `4500ms` half-cycle, `score = 2` within `±8°`, `1` within `±18°`, `0` otherwise; `dimsum` `±30` catch, `±38` balance, tipping stops further catches without zeroing `layers`; `chop` `1600ms` blade cycle, `±15` tolerance; `beat` `±320ms` hit window; `dragon` `10000ms` duration).

- [ ] **Step 1: Write failing tests in `hong-kong-millionaire/tests/checkpoint-wave-three.test.js`**
  Cover: (a) deterministic schedules & `[]` zero-score invariant for all 5 Wave 3 kinds (`Review Focus #5`); (b) `lion` 3-pole win, 4-pole max, and `450ms` miss recovery; (c) `rainbow` 3-token max tier `0..3`; (d) `ferry` first-throw `2` vs second-throw `1` with wind compensation; (e) `wok` golden-zone accumulation (`>=5` win, `>=7` gold) & overheat vent recovery; (f) `fencing` Bout 1 false-start recovering on Bout 2 `<=350ms` (`score: 2`) and `351..450ms` (`score: 1`); (g) Edition 4 rebalance deltas vs Edition 3 unchanged parity (`bun`, `fish`, `scale`, `dimsum`, `chop`, `beat`, `dragon`).

- [ ] **Step 2: Run test to verify it fails**
  Run: `node --test hong-kong-millionaire/tests/checkpoint-wave-three.test.js`
  Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `checkpoint-wave-three.js`).

- [ ] **Step 3: Implement `src/checkpoint-wave-three.js` and Edition 4 support in `src/checkpoint-wave-two.js` & `src/checkpoint-games.js`**

- [ ] **Step 4: Run tests to verify Wave 3 and existing Wave 1/2 tests pass**
  Run: `node --test hong-kong-millionaire/tests/checkpoint-wave-three.test.js hong-kong-millionaire/tests/checkpoint-games.test.js hong-kong-millionaire/tests/checkpoint-wave-two.test.js`
  Expected: PASS (0 failures).

---

### Task 2: 15-Game Collectibles, Edition 4 Rotation & Plan A Quiz Perks

**Files:**
- Modify: `hong-kong-millionaire/src/checkpoint-bonus.js:1-59`
- Modify: `hong-kong-millionaire/src/game.js:36-104`
- Modify: `hong-kong-millionaire/src/cloud-transition.js:1-13`
- Modify: `hong-kong-millionaire/src/checkpoint-cloud.js:1-66`
- Modify: `hong-kong-millionaire/src/daily-extras.js`
- Modify: `hong-kong-millionaire/src/daily-cloud.js:38-61`
- Modify: `hong-kong-millionaire/src/economy.js:1-5,237-243`
- Test: `hong-kong-millionaire/tests/checkpoint-edition-four.test.js`

**Interfaces:**
- Consumes: `checkpointDuration`, `checkpointEventsValid`, `checkpointEvaluation`, `WAVE_THREE_KINDS` from Task 1.
- Produces in `src/checkpoint-bonus.js`:
  - `CHECKPOINT_EDITION = 4`, `LEMON_TARGET_VERSION = 4` (`LEMON_RULES[4] = {duration:10000, target:22, top:36}`), `STREET_V4_MS = 12000`
  - `CHECKPOINT_KINDS` (15 kinds), `V4_CHECKPOINT_KINDS` (all 15 kinds when `edition >= 4`)
  - `CHECKPOINT_FRAMES` (7 frame objects with `{id, kind:'frame', game, name, rewardOnly:true, description}`)
  - `CHECKPOINT_CARDS` (8 card objects with `{id, kind:'card', game, name, rewardOnly:true, art, story, source}`)
  - `checkpointCashFor(kind, score, edition = 4) -> number`
  - `checkpointUnlockedItem(kind, score, edition = 4) -> string | null` (exact ID from spec §5.3)
  - `answerBonusPrize(run) -> { kind: 'chop'|'lion', amount: 4000|6000 } | null`
  - `canUseBonus(run, kind)` supporting `'time'`, `'fencing-time'`, and `'remove'` (enforcing mutual exclusion between `'time'` and `'fencing-time'` on the same `run.index`, `fencing-time` only on `index >= 12 && (run.fencingScore ?? 0) >= 1 && run.fencingTimeFor == null`).
- Produces in `src/daily-extras.js`:
  - `ferryShieldPrize(run) -> number` (`Math.max(0, Math.floor(earned(run.correct) / 2) - insurance(run.correct))` when `run?.phase === 'finished' && run.reason === 'wrong' && run.doubleMode !== true && Number.isInteger(run.ferryShieldFrom) && (Object.keys(run.answers ?? {}).length - 1) >= run.ferryShieldFrom`, else `0`).

- [ ] **Step 1: Write failing tests in `hong-kong-millionaire/tests/checkpoint-edition-four.test.js`**
  Cover:
  - 210 distinct ordered pairs in `checkpointEdition: 4` while editions 1/2/3 return unchanged picks.
  - All 15 `checkpointUnlockedItem(kind, score, 4)` and `checkpointCashFor(kind, score, 4)` values (`$8,000` for `rainbow`/`fencing`/Wave 1–2 cash games, `$0` for `lemon`/`street`/`lion`/`ferry`/`wok`, `$200 * score` for `bun`), plus repeat-win idempotency in `checkpointReward` (`Review Focus #4`).
  - `lion` (`+$6,000` x 2) and `chop` (`+$4,000` x 2) non-overlapping answer credits in `answered()` and `transitionPatch()` (`Review Focus #3`).
  - `ferryShieldPrize(run)` on Q6 (`$0`), Q9 (`$8,000` extra on `$32k` earned), Q14 (`$190,000` extra on `$500k` earned), and Double mode (`$0`), keeping `run.payout === insurance(run.correct)` (`Review Focus #2`).
  - `wokTimeFor` (`+8s` next question, non-stacking with `fishTimeFor`) and `fencing-time` (`+15s` on Q13–Q15, `+7.5s` in Double mode, mutually exclusive per question with `lemon` `bonus-time`, no `18000ms` clamp truncation) (`Review Focus #1`).
  - All 7 `CHECKPOINT_FRAMES` equippable via `walletAction(..., {type:'equip', slot:'frame', id})` when owned, rejected when unowned or via `buy`.

- [ ] **Step 2: Run test to verify it fails**
  Run: `node --test hong-kong-millionaire/tests/checkpoint-edition-four.test.js`
  Expected: FAIL.

- [ ] **Step 3: Implement Edition 4 rotation, collectibles table, wallet/receipt reward plumbing, and Plan A perks across `checkpoint-bonus.js`, `game.js`, `cloud-transition.js`, `checkpoint-cloud.js`, `daily-extras.js`, `daily-cloud.js`, and `economy.js`**
  Note: Keep `newRun` defaulting to `checkpointEdition: 4`, and check if any legacy unit tests assume `newRun().checkpointEdition === 3` — inspect failures if any and pass explicit `checkpointEdition: 3` only in legacy edition-specific fixtures if needed, without weakening assertions.

- [ ] **Step 4: Run full unit test suite to verify new and existing tests pass**
  Run: `npm test --prefix hong-kong-millionaire`
  Expected: PASS (0 failures).

---

### Task 3: Original SVG Artwork & Collection UI for All 15 Collectibles

**Files:**
- Create: `hong-kong-millionaire/assets/frame-lemon.svg`, `frame-scale.svg`, `frame-beat.svg`, `frame-rainbow.svg`, `frame-wok.svg`, `frame-fencing.svg`
- Create: `hong-kong-millionaire/assets/checkpoint-street-sign.svg`, `checkpoint-tram-switch.svg`, `checkpoint-curry-fishball.svg`, `checkpoint-dimsum-cage.svg`, `checkpoint-siu-mei.svg`, `checkpoint-lion-dance.svg`, `checkpoint-star-ferry.svg`
- Modify: `hong-kong-millionaire/src/art.js`
- Modify: `hong-kong-millionaire/cosmetics.css`
- Modify: `hong-kong-millionaire/src/collection-ui.js:45-105`
- Test: `hong-kong-millionaire/tests/checkpoint-collectibles.test.js`

**Interfaces:**
- Consumes: `CHECKPOINT_FRAMES`, `CHECKPOINT_CARDS` from `src/checkpoint-bonus.js`.
- Produces:
  - 6 avatar frame SVG assets (`viewBox="0 0 120 120"` with central circular aperture matching `frame-bauhinia.svg`) + `.profile-avatar.frame-<name>::after` rules in `cosmetics.css`.
  - 7 Hong Kong comic card SVG assets (`viewBox="0 0 800 600"`) exported in `src/art.js` and rendered in `collection-ui.js` under `.checkpoint-collectibles` (`快閃限定圖鑑` grid, preserving `[data-checkpoint-card="<id>"]` attributes and card detail modal).

- [ ] **Step 1: Write failing tests in `hong-kong-millionaire/tests/checkpoint-collectibles.test.js`**
  Assert: all 7 `CHECKPOINT_FRAMES` have CSS rules in `cosmetics.css` and existing asset files on disk; all 8 `CHECKPOINT_CARDS` map to valid existing assets in `ART`, have non-empty `name`/`story`/`unlockHint`, and do not change `STANDARD_CARDS.length`, `FOIL_CARDS.length`, or `legendTickets` math.

- [ ] **Step 2: Run test to verify it fails**
  Run: `node --test hong-kong-millionaire/tests/checkpoint-collectibles.test.js`
  Expected: FAIL (missing SVG assets / `ART` entries / CSS rules).

- [ ] **Step 3: Create the 6 frame SVGs & 7 card SVGs, register in `src/art.js` & `cosmetics.css`, and render all 8 `CHECKPOINT_CARDS` + unlock hints for all 7 `CHECKPOINT_FRAMES` in `src/collection-ui.js`**

- [ ] **Step 4: Run tests to verify collectibles pass**
  Run: `node --test hong-kong-millionaire/tests/checkpoint-collectibles.test.js && npm test --prefix hong-kong-millionaire`
  Expected: PASS.

---

### Task 4: Full-Screen UI, Controls & Polish for All 15 Mini-Games + Quiz Perk Controls

**Files:**
- Create: `hong-kong-millionaire/src/checkpoint-wave-three-ui.js`
- Modify: `hong-kong-millionaire/index.html:109-147`
- Modify: `hong-kong-millionaire/src/app.js:120-200,425-440`
- Modify: `hong-kong-millionaire/src/checkpoint-bonus-ui.js:58-304`
- Modify: `hong-kong-millionaire/checkpoint-games.css`
- Test: `hong-kong-millionaire/tests/checkpoint-ui-model.test.js`

**Interfaces:**
- Consumes: Task 1–3 engines, collectibles, and `canUseBonus` / `ferryShieldPrize` / `answerBonusPrize`.
- Produces:
  - `CHECKPOINT_LABELS` covering all 15 kinds in `src/checkpoint-bonus-ui.js`.
  - `src/checkpoint-wave-three-ui.js` exporting `WAVE_THREE_INTROS`, `buildWaveThreeStage(stage, attempt, record)`, `drawWaveThree(stage, progress, attempt, state)`, and `waveThreeSummary(attempt, score)`.
  - Edition 4 unified completion in `checkpoint-bonus-ui.js`: when `run.checkpointEdition >= 4`, `lemon` (`score = taps`) and `street` (`score = selected4 ? (elapsed <= 8000 ? 2 : 1) : 0`) also submit `{type:'bonus-finish', kind, score}` via `finishCheckpoint` and display unlocked collectible messages.
  - `#bonus-fencing-time` button in `index.html` (`#bonus-rewards`), wired in `src/app.js` (`perform({type:'bonus-use', kind:'fencing-time'})`), plus active shield/lion/chop notices and result-screen `ferryShieldPrize` reward line.

- [ ] **Step 1: Write failing tests in `hong-kong-millionaire/tests/checkpoint-ui-model.test.js`**
  Assert: all 15 `CHECKPOINT_LABELS` and intros exist; `waveThreeSummary` and `summary` report accurate scores, cash, perks, and collectible unlocks across all 15 games; `#bonus-fencing-time` exists in `index.html`.

- [ ] **Step 2: Run test to verify it fails**
  Run: `node --test hong-kong-millionaire/tests/checkpoint-ui-model.test.js`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/checkpoint-wave-three-ui.js`, update `checkpoint-bonus-ui.js`, `index.html`, `src/app.js`, and `checkpoint-games.css`**
  Include Edition 4 polish for existing games: juicy splash combo text on `lemon`, `12s` timer + checkmarks on `street`, wider visual guide zone on `chop` & `scale`, and clear beat ring on `beat`. Update `#rules-dialog` item 2 copy from `十款輪換` to `十五款輪換` concisely.

- [ ] **Step 4: Run syntax checks and unit tests**
  Run: `node --check hong-kong-millionaire/src/app.js && node --check hong-kong-millionaire/src/checkpoint-bonus-ui.js && node --check hong-kong-millionaire/src/checkpoint-wave-three-ui.js && npm test --prefix hong-kong-millionaire`
  Expected: PASS.

---

### Task 5: Compact Firestore Rules (`checkpointEdition: 4`) via `firestore-rules-author`

**Files:**
- Modify: `hong-kong-millionaire/scripts/checkpoint-rules.mjs`
- Modify: `hong-kong-millionaire/scripts/generate-rules.mjs`
- Modify: `hong-kong-millionaire/scripts/reward-rules.mjs`
- Modify: `hong-kong-millionaire/firestore.rules`
- Test: `hong-kong-millionaire/tests/checkpoint-rules-v4.test.js`

**Interfaces:**
- Consumes: `CHECKPOINT_KINDS`, `CHECKPOINT_FRAMES`, `CHECKPOINT_CARDS`, `LEMON_RULES`, `checkpointCashFor`, `checkpointUnlockedItem` from `src/checkpoint-bonus.js`.
- Produces: Updated `firestore.rules` (authored/generated by delegating to the mandatory `firestore-rules-author` subagent) supporting `checkpointEdition == 4` across run creation, `lifeline` (`fencingTimeFor`, `bonusRemoveFor` with `streetScore >= 1 || dimsumScore >= 5`), `dailyCap` (`wokTimeFor`, `fencingTimeFor`, `lemonBonus` version 4), `cpV4` start/finish, `cpWallet` / `cpReceiptCreate` (all 15 kinds + 15 collectibles), `cpAnswerCash` / `cpAnswerWallet` / `cpAnswerReceiptCreate` (`chop` `4000` and `lion` `6000`), `extraRewards` (`ferryShieldFrom` saved prize delta), and `__FRAMES__` (all 7 checkpoint frames).

- [ ] **Step 1: Write failing rule-structure & size-budget tests in `hong-kong-millionaire/tests/checkpoint-rules-v4.test.js`**
  Assert: generated `firestore.rules` includes all 15 checkpoint kinds, all 7 checkpoint frames in `__FRAMES__`, all 8 checkpoint cards in unlock mapping, `fencingTimeFor`, `wokTimeFor`, `lionBonusFrom`, and `ferryShieldFrom`, and source size stays `< 155000` bytes.

- [ ] **Step 2: Run test to verify it fails**
  Run: `node --test hong-kong-millionaire/tests/checkpoint-rules-v4.test.js`
  Expected: FAIL.

- [ ] **Step 3: Delegate `scripts/checkpoint-rules.mjs`, `scripts/generate-rules.mjs`, `scripts/reward-rules.mjs`, and `firestore.rules` updates to `firestore-rules-author` subagent**
  Ensure Editions 1–3 branches remain intact and Edition 4 uses compact helper expressions without `.concat()` event-replay arrays.

- [ ] **Step 4: Verify `rules:check` and unit tests pass**
  Run: `npm run rules:check --prefix hong-kong-millionaire && npm test --prefix hong-kong-millionaire`
  Expected: PASS.

---

### Task 6: End-to-End Site Build, SEO, Permissions & Final Verification

**Files:**
- Modify (only if needed by checks): `hong-kong-millionaire/scripts/checkpoint-wave-browser-check.mjs`, `hong-kong-millionaire/scripts/checkpoint-wave-two-browser-check.mjs`

**Interfaces:**
- Consumes: All deliverables from Tasks 1–5.
- Produces: Cleanly built 29-page production bundle verified by `check-seo.mjs` and `check-release-permissions.mjs`.

- [ ] **Step 1: Check browser-check scripts for any hardcoded `checkpointEdition: 3` assumptions and syntax-check all scripts**
  Run: `for f in hong-kong-millionaire/scripts/*.mjs; do node --check "$f"; done`
  Expected: Exit code 0 across all `.mjs` scripts.

- [ ] **Step 2: Run full unit test suite & rules check**
  Run: `npm test --prefix hong-kong-millionaire && npm run rules:check --prefix hong-kong-millionaire`
  Expected: All tests PASS, `rules:check` PASS.

- [ ] **Step 3: Build production site and run SEO + release-permissions checks**
  Run: `PLAYGROUND_BASE_PATH=/games/ node tools/build-site.mjs /tmp/games-site-v4 && node tools/check-seo.mjs /tmp/games-site-v4 /games/ && node tools/check-release-permissions.mjs /tmp/games-site-v4 && rm -rf /tmp/games-site-v4`
  Expected: `Built 29 pages`, `SEO checks passed`, `Release permissions passed`.
