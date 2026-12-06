# Companion 8-Skill Expansion & In-Game/Result Declutter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the 180 companion cards from 3 to 8 distinct skills (preserving all 57 existing `bonus` cards so `firestore.rules` needs zero changes) and declutter redundant text from the in-game answer review and result screens.

**Architecture:** Extend `src/companions.js` with 5 new active skill definitions (`eliminate`, `shield`, `radar`, `reroll`, `rewind`) and pure helper functions, redistribute only the 123 non-bonus cards evenly across the 7 active skills within each rarity tier, align `src/wallet-model.js` ranking exclusion with all 7 active skills, wire the skills into `src/app.js` + `styles.css`, and trim redundant UI copy from `index.html`, `src/app.js`, and `styles.css`.

**Tech Stack:** Vanilla JavaScript (ES Modules), HTML5, CSS3, Node.js built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-06-companion-skills-and-declutter-design.md`

## Global Constraints

- **Zero Firestore rules changes**: All 57 existing `bonus` cards must keep `kind: 'bonus'` verbatim so `firestore.rules:96` (`bonusCardIds()`) stays 100% compatible without redeploying Firebase rules.
- **Anchor cards preserved**: `w_2` (`clue`, `重讀案情`), `m_2` (`time`, `真・最後五秒`), `w_22` (`bonus`, `收工津貼`) keep exact `kind` and `name`.
- **Rarity fairness**: All 4 rarities (N 44, R 44, SR 46, SSR 46) must contain all 8 skill kinds (`bonus`, `clue`, `eliminate`, `radar`, `reroll`, `rewind`, `shield`, `time`); 180 unique `name`s and 180 unique `quip`s.
- **Tone**: HK/TW-friendly Traditional Chinese; `node scripts/audit-questions.mjs --strict` must exit 0.
- **Leaderboard fairness**: Using any of the 7 active skills sets `skillUsed: true` and `ranked: false`; `bonus` stays leaderboard-eligible. Duo and friend challenges keep companions disabled.
- **Round invariant**: 12 questions (5 classic/picture + 7 air/hybrid) preserved even after `reroll` or `rewind`; mobile 320px/390px zero horizontal overflow.

## Review Focus

- **Rewind double-scoring or airScores pollution**: When `rewind` intercepts a wrong `air`/`hybrid` answer, `airScores`, `runAnswers`, `hp`, `streak`, and `answered` must NOT be mutated before the player's second pick. Covered in Task 1 & Task 2.
- **Reroll preserving question kind and not repeating questions**: `reroll` must only swap plain questions (`!picture && !story && !message && !subtext`), must pull from the matching bank (`BANK`, `AIR_BANK`, `MIXED_BANK`) with the same `kind` (and `correct` computed for `hybrid`), and must remove any `trapSlots` entry for `index`. Covered in Task 1 & Task 2.
- **Shield + Fatal (100 damage) & Timeout (−40 HP)**: `applyShieldDamage(100, { fatal: true })` must deal 25 HP instead of instant death; timeout under shield must deal 20 HP instead of 40 HP. Covered in Task 1 & Task 2.
- **Eliminate/Radar on Subtext Step 1 or Trap open**: `#companionUse` must be disabled while `trapState` is open, while `#answers.hidden` is true (Subtext Step 1), or when `reroll` is on a special question (`picture`/`story`/`message`/`subtext`). Covered in Task 1 & Task 2.
- **Removed DOM IDs (`#reviewStatus`, `#vibeToast`, `#resultQuote`)**: No lingering `$('reviewStatus')`, `$('vibeToast')`, or `$('resultQuote')` dereferences in `src/app.js` or failing assertions in `tests/game.test.js`. Covered in Task 3, Task 4, and Task 5.

---

### Task 1: Expand Companion Skills Engine & Redistribute 123 Active Cards

**Files:**
- Modify: `src/companions.js`
- Modify: `src/wallet-model.js:22`
- Modify: `tests/companions.test.js`
- Modify: `tests/economy.test.js` (if needed, add assertion that new active skills exclude public leaderboard)

**Interfaces:**
- Consumes: `CARDS`, `RARITIES` from `src/gacha.js`.
- Produces (exported from `src/companions.js`):
  - `EFFECTS`: 8 entries (`clue`, `time`, `bonus`, `eliminate`, `shield`, `radar`, `reroll`, `rewind`)
  - `SKILLS`: 180 entries (exact same 57 `bonus` card IDs preserved; 123 active cards evenly distributed across 7 active skills per rarity; unique `name` & `quip`; 0 heavy Cantonese)
  - `createCompanionRun(data, opts)` -> `{ card, scope, used: false, pauseUntil: 0, shieldRound: -1, rewindRound: -1 } | null`
  - `canUseCompanionOnQuestion(run, q, { answersVisible?: boolean } = {}) -> boolean`
  - `useCompanion(run, { scope, answered, settled, now, clue, roundIndex, canUse }) -> boolean`
  - `pickEliminateIndex(q, random?: () => number) -> number`
  - `pickRadarIndex(q) -> number`
  - `applyShieldDamage(damage: number, { fatal?: boolean } = {}) -> number`

- [ ] **Step 1: Write failing tests in `tests/companions.test.js`**

Update rarity assertion to expect all 8 sorted kinds `['bonus','clue','eliminate','radar','reroll','rewind','shield','time']`, assert all 57 existing `bonus` IDs are preserved verbatim, and add unit tests for `pickEliminateIndex`, `pickRadarIndex`, `applyShieldDamage`, `canUseCompanionOnQuestion`, `shield`/`rewind` round tracking in `useCompanion`, and `rewardWallet` setting `ranked: false` for a new active skill (`eliminate`).

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/companions.test.js`
Expected: FAIL (new exports missing, rarity kinds only 3).

- [ ] **Step 3: Implement 8 skills & helpers in `src/companions.js` and align `src/wallet-model.js:22`**

1. Add the 5 new `EFFECTS` entries in `src/companions.js`.
2. Keep all 57 `bonus` cards and anchor cards (`w_2`, `m_2`, `w_22`) fixed; redistribute the remaining active cards evenly across the 7 active skills per rarity with unique, witty HK/TW Traditional Chinese `name` and `quip`.
3. Implement `canUseCompanionOnQuestion`, `pickEliminateIndex`, `pickRadarIndex`, `applyShieldDamage`, and extend `createCompanionRun` + `useCompanion`.
4. Update `src/wallet-model.js:22` to `const ranked=!(skillUsed&&companion&&companion.kind!=='bonus');`.

- [ ] **Step 4: Run tests and strict audit**

Run: `node --test tests/companions.test.js tests/economy.test.js && node scripts/audit-questions.mjs --strict`
Expected: PASS and exit 0.

---

### Task 2: Integrate All 5 New Companion Skills into Gameplay UI & Flow

**Files:**
- Modify: `src/app.js`
- Modify: `styles.css`

**Interfaces:**
- Consumes: `canUseCompanionOnQuestion`, `pickEliminateIndex`, `pickRadarIndex`, `applyShieldDamage` from `src/companions.js`.
- Produces: Working in-game activation & UI feedback for all 7 active skills inside `#game`.

- [ ] **Step 1: Update `renderCompanion()` and `activateCompanion()` in `src/app.js`**

- In `renderCompanion()`: check `canUseCompanionOnQuestion(run, questions[index], { answersVisible: !$('answers').hidden })`; disable `#companionUse` when `!usable || answered || runSettled || run.used || !valid || Boolean(trapState)`; show clear label (`已出手` / `本題不適用` / `${card.skillName} · 使用`).
- In `renderSubtextScene()`: call `renderCompanion()` after Step 1 reveals `#answers` so `eliminate`/`radar` unlock right away.
- In `activateCompanion()`:
  - `eliminate`: pick wrong option via `pickEliminateIndex(q)`, add `.is-eliminated` and set `disabled = true`.
  - `radar`: pick worst option via `pickRadarIndex(q)`, add `.is-radar-danger` and append `<span class="radar-tag">💣 高危</span>` inside that button.
  - `shield`: sets `companionRun.shieldRound = index`; show shield status in `#companionLine`.
  - `reroll`: pick unseen same-`kind` question from `BANK[faction]` / `AIR_BANK[faction]` / `MIXED_BANK[faction]`, replace `questions[index]` (keeping `kind` and computing `correct` for `hybrid`), delete `index` from `trapSlots`, call `renderQuestion()`, and show quip in `#companionLine`.
  - `rewind`: sets `companionRun.rewindRound = index`; show rewind-armed status in `#companionLine`.
- In `commitAnswer()` & `answerAir()` & `feedback()`:
  - **Rewind check** (before mutating `hp`, `streak`, `airScores`, `answered`): if `companionRun?.rewindRound === index` and the chosen answer is wrong (`classic`: `choice !== q.correct`; `air`/`hybrid`: `quality < 12`), set `companionRun.rewindRound = -1`, mark `buttons[choice]` with `.is-rewound` and `disabled = true`, remove `index` from `trapSlots`, show `'⏪ 時光倒流發動！剛才不算，再選一次！'` in `#questionHint`, and return without ending the question.
  - **Shield check**: if `companionRun?.shieldRound === index`, reduce wrong damage via `applyShieldDamage(damage, { fatal })` (and timeout 40 → 20), clear `companionRun.shieldRound = -1`, and note `🛡️ 護盾減傷！`.

- [ ] **Step 2: Add CSS styles in `styles.css`**

Add `.answer-btn.is-eliminated`, `.answer-btn.is-rewound`, `.answer-btn.is-radar-danger`, and `.radar-tag` matching the bold comic aesthetic and mobile readability.

- [ ] **Step 3: Syntax check and run full test suite**

Run: `node --check src/app.js && npm test`
Expected: PASS.

---

### Task 3: In-Game Answer Review Declutter

**Files:**
- Modify: `index.html:116-119` (remove `#vibeToast` and `#reviewStatus`)
- Modify: `src/app.js` (remove `showVibeToast` and all `#vibeToast` / `#reviewStatus` references; remove trailing ` 豬隊友：我剛剛也是這樣選。` from wrong classic hint)
- Modify: `styles.css` (remove unused `.vibe-toast` rules)

**Interfaces:**
- Consumes: `getAtmosphereState` from `src/comedy-mechanics.js` (for `#vibeBadge`).
- Produces: Cleaner post-answer layout with `#vibeBadge` + polaroid back + concise `#questionHint` + `#companionBanter`.

- [ ] **Step 1: Remove `#vibeToast` and `#reviewStatus` from `index.html`, `src/app.js`, and `styles.css`**

Keep `#vibeBadge` updating in `updateAtmosphere()`. Remove `豬隊友：我剛剛也是這樣選。` suffix from `commitAnswer()`.

- [ ] **Step 2: Verify no dead references and run syntax check**

Run: `grep -n -E "reviewStatus|vibeToast" index.html src/app.js styles.css || true` and `node --check src/app.js`
Expected: Zero matches, syntax OK.

---

### Task 4: Result Screen Declutter

**Files:**
- Modify: `index.html:120` (remove `#resultQuote`)
- Modify: `src/app.js` (`finish()`, `incidentMarkup()`, `renderProgressResult()`)
- Modify: `styles.css` (add `.air-details` styling)

**Interfaces:**
- Produces: Compact result screen with collapsible 5-dimension breakdown, concise reward formula, and trimmed incident report.

- [ ] **Step 1: Remove `#resultQuote` from `index.html` and `src/app.js`**

- [ ] **Step 2: Declutter `#airReport`, `#incidentReport`, `#rewardBreakdown`, and `#progressResult` in `src/app.js`**

- `#airReport`: remove bottom explanatory `<p>`, keep total + `了解對方` + `讀懂氣氛`, wrap the 5 sub-dimensions inside `<details class="air-details"><summary>查看五維細項</summary>…</details>`.
- `#incidentReport`: remove `<span>RELATIONSHIP SURVIVAL LAB</span>` and `<p class="incident-footnote">…</p>`.
- `#rewardBreakdown`: concise single-row breakdown (`通關 100 + 血量 ${hpBonus}${companionReward ? ' + 收工津貼 20' : ''} = ${total} SC`, or `陣亡醫藥費 10 SC`), preserving `.companion-payday` visual and `隊友助陣 · 本局不計入公開排行榜` note.
- `#progressResult`: omit `<small>` on normal completed guest/synced runs; show short status only when `result.rewardPending` or `result.completed < 12`.

- [ ] **Step 3: Add `.air-details` CSS in `styles.css`**

- [ ] **Step 4: Syntax check and grep check**

Run: `grep -n "resultQuote" index.html src/app.js || true` and `node --check src/app.js`
Expected: Zero matches, syntax OK.

---

### Task 5: Update Tests, Offline Cache & Full Verification

**Files:**
- Modify: `tests/game.test.js` (update decluttered DOM assertions & `v67` cache check; add assertions for 8 skills & `.air-details`)
- Modify: `sw.js` (bump cache `v66` -> `v67`)

- [ ] **Step 1: Update `sw.js` and `tests/game.test.js`**

- [ ] **Step 2: Run full test suite and strict audit**

Run: `npm test && node scripts/audit-questions.mjs --strict`
Expected: All tests PASS and strict audit exits 0.

- [ ] **Step 3: Dispatch final fresh code reviewer on `pro` model**

Verify Review Focus items (rewind non-mutation, reroll invariants, shield math, UI declutter clean refs, zero Firestore rules drift).
