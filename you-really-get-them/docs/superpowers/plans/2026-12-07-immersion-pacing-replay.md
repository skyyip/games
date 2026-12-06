# Immersion, Pacing & Replayability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Three-Act Shuraba pacing (with 25s Q12 Boss round), 2 Act-transition 5-second Reflex Ambushes, live faction-specific countdown nag bubbles, optional pre-run Challenge Modifiers, a 15-badge Survival Badge Wall, and a 16-ending Relationship Ending Gallery to `you-really-get-them`.

**Architecture:** Place all pure pacing rules, nag copy tables, 24 reflex ambush prompts, 3 modifiers, 15 badge evaluators, and 16 ending resolvers in a new standalone ES module `src/pacing-badges.js` (zero DOM access, fully unit-tested). Wire persistent `badges`, `endings`, and `clearedFactions` into `src/storage.js`, render UI containers in `index.html` / `styles.css` / `src/poster/poster.js`, and integrate the runtime loop cleanly in `src/app.js` without changing the 12-question `5+4+3` mix, SC wallet formula, or Firestore rules.

**Tech Stack:** Vanilla ES Modules, HTML5, CSS3, Node built-in test runner (`node --test`).

**Spec:** `/Users/skyyip/Desktop/Sky/games/you-really-get-them/docs/superpowers/specs/2026-12-07-immersion-pacing-replay-design.md`

## Global Constraints

- Zero changes to `firestore.rules`, `firestore.indexes.json`, `src/firebase/`, or `settleRun()` SC formulas.
- Preserve exact 12-question `5+4+3` composition and all 118 existing unit tests.
- Zero heavy Cantonese tokens or clinical phrasing in any new Traditional Chinese copy (`node scripts/audit-questions.mjs --strict` must exit 0 with 0 hits).
- All floating/overlay alerts (`#actBanner`, `#nagBubble`, `#timerAlert`) must use `pointer-events: none` and cause zero layout shift on `390px` mobile.
- Service Worker cache bumps from `you-really-get-them-v84` to `you-really-get-them-v85`, precaching `./src/pacing-badges.js` and updating `tests/game.test.js` and `scripts/picture-browser-check.mjs`.

## Review Focus

- **Timer & Nag overlap at 10s:** On 35s questions, `tense` nag fires at `<= 13.05s` (auto-hides in `2.4s`, before `#timerAlert` fires at `10.05s`) and `panic` fires at `<= 5.05s`; on 25s/22s questions, `mild` is skipped so players are never nagged 2 seconds into a question.
- **Fragile modifier (`60 HP`) + Reflex `+5 HP` heal cap:** Answering a 5s reflex ambush correctly heals `+5 HP`, capped strictly at the run's starting max HP (`60` for `fragile`, `100` otherwise) so `fragile` runs can never exceed 60 HP.
- **Speed Demon timeout honesty:** Timed-out questions push full `questionTimeLimit` into `runAnswerTimes` so timing out can never artificially lower average answer time below `6s`.
- **Quit / Account switch during Reflex Ambush:** Quitting or switching accounts mid-ambush clears the reflex interval/timeout, hides `#reflexPanel`, restores `.question-card`, and never fires stale callbacks.
- **Friend Challenge & Duo isolation:** Duo mode disables modifiers, acts, nags, reflex ambushes, badges, and endings; Friend Challenge forces modifier to `'none'` and skips reflex ambushes so both friends play the exact same seeded 12-question run.

---

### Task 1: Pure Pacing, Reflex, Modifiers, Badges & Endings Module

**Files:**
- Create: `you-really-get-them/src/pacing-badges.js`
- Test: `you-really-get-them/tests/pacing-badges.test.js`

**Interfaces:**
- Produces:
  - `MODIFIERS`: frozen map (`none`, `speed`, `no-hint`, `fragile`) with `{ id, icon, label, shortLabel, desc, timeLimit, maxHp, disableHints }`
  - `getModifier(id) -> Modifier`
  - `getActInfo(index, questionCount, modifierId) -> { id, number, label, shortLabel, isBoss, timeLimit, transitionTitle, transitionSub }`
  - `getNagThresholds(timeLimit) -> Array<{ tier: 'mild'|'tense'|'panic', at: number, durationMs: number }>`
  - `getNagLine(faction, tier, questionIndex) -> string`
  - `REFLEX_AMBUSHES`: frozen map by faction (`women`, `men`, `dog`, `cat`), 6 items each (`{ id, prompt, opts: [string, string], correct: 0|1, goodLine, badLine }`)
  - `pickReflexAmbush(faction, usedIds, rng) -> ReflexItem`
  - `BADGES`: frozen array of 15 badge defs (`{ id, icon, name, desc }`)
  - `evaluateBadges(metrics, existingBadges, clearedFactions) -> { badges, clearedFactions, newlyUnlocked }`
  - `ENDINGS`: frozen array of 16 ending defs (`{ id, faction, tier, icon, title, epilogue, hint }`)
  - `resolveEnding(faction, metrics) -> EndingDef`
  - `recordEnding(ending, existingEndings) -> { endings, isNew }`

- [ ] **Step 1: Write failing unit tests in `you-really-get-them/tests/pacing-badges.test.js`**
  - Verify `getActInfo` boundaries (Q1–Q4 `act-1`, Q5–Q8 `act-2`, Q9–Q12 `act-3`, Q12 `isBoss: true` with `25s` timer; `speed` modifier overrides all to `22s`; transition titles on Q5, Q9, Q12 only).
  - Verify `getNagThresholds(35)` returns `22.05 / 13.05 / 5.05`, and `getNagThresholds(25)` / `getNagThresholds(22)` skip `mild` and return `14.05 / 5.05`.
  - Verify `getNagLine` covers all 4 factions × 3 tiers × 4 distinct lines without consecutive repeats.
  - Verify `REFLEX_AMBUSHES` has 6 items per faction (24 total), valid `correct` (`0|1`), and `pickReflexAmbush` avoids `usedIds`.
  - Verify `evaluateBadges` for all 15 badges including: `speed-demon` failing when timeouts push full `questionTimeLimit`, event badges unlocking on `!survived`, `epic-fail` requiring `zeroHpRound <= 6`, `all-factions` tracking across runs, and `reflex-master` requiring `reflexHits >= 2`.
  - Verify `resolveEnding` partitions all 4 tiers (`S`, `A`, `B`, `C`) per faction across all 16 endings and `recordEnding` detects `isNew` accurately.
  - Verify zero Cantonese/clinical hits across all authored strings using `auditText` from `scripts/audit-questions.mjs`.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `node --test /Users/skyyip/Desktop/Sky/games/you-really-get-them/tests/pacing-badges.test.js`
  - Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `src/pacing-badges.js`).

- [ ] **Step 3: Implement `you-really-get-them/src/pacing-badges.js`**
  - Implement all exported data tables and pure functions matching the Interfaces block and spec.

- [ ] **Step 4: Run test to verify it passes**
  - Run: `node --test /Users/skyyip/Desktop/Sky/games/you-really-get-them/tests/pacing-badges.test.js`
  - Expected: PASS (all tests green).

---

### Task 2: Storage Schema, HTML Markup, CSS Styling & Poster Stamp

**Files:**
- Modify: `you-really-get-them/src/storage.js:1-16`
- Modify: `you-really-get-them/index.html:105-135`
- Modify: `you-really-get-them/styles.css` (append new styles)
- Modify: `you-really-get-them/src/poster/poster.js:23-31`

**Interfaces:**
- Consumes: `MODIFIERS`, `BADGES`, `ENDINGS` from `src/pacing-badges.js`
- Produces:
  - `storage.js` `fresh()` includes `badges: {}`, `endings: {}`, `clearedFactions: []`.
  - DOM hooks in `index.html`: `#modifierBar`, `#actChip`, `#streakBadge`, `#actBanner`, `#nagBubble`, `#reflexPanel`, `#endingCard`, `#badgeUnlockPanel`, `#endingWallDetails`, `#endingGrid`, `#endingCount`, `#badgeWallDetails`, `#badgeGrid`, `#badgeCount`.
  - `drawPoster(data, canvas)` renders optional `data.ending?.title` / `data.modifierLabel` stamp cleanly above the incident panel without shifting existing layout.

- [ ] **Step 1: Extend `src/storage.js` `fresh()` with `badges: {}`, `endings: {}`, `clearedFactions: []`**
- [ ] **Step 2: Add semantic markup to `index.html`**
  - `#modifierBar` below `#factionGrid` on `#home`.
  - `#actBanner` inside `#game`, `#actChip` & `#streakBadge` in `.question-meta`, `#reflexPanel` inside `#game` (sibling of `.question-card`).
  - `#endingCard` and `#badgeUnlockPanel` inside `#result` (above `#incidentReport`).
  - `#endingWallDetails` (`16` endings) and `#badgeWallDetails` (`15` badges) inside `#collection` below `#gachaShopDetails`.
- [ ] **Step 3: Add comic-styled CSS in `styles.css`**
  - Styles for `.modifier-bar` / `.modifier-pill`, `.act-banner` (`position: fixed`, `pointer-events: none`, below `#timerAlert`), `.nag-bubble` (`position: absolute` inside `.question-visual`, `pointer-events: none`), `#game[data-act="act-3"]` & `#game[data-boss="true"]` subtle atmosphere accents, `.streak-badge`, `.reflex-panel` / `.reflex-bar` / `.reflex-choices`, `.ending-card`, `.badge-unlock-panel`, `.badge-drawer` / `.badge-grid` / `.ending-grid` with mobile `390px` responsiveness and `prefers-reduced-motion` support.
- [ ] **Step 4: Update `src/poster/poster.js`**
  - If `data.ending?.title` or `data.modifierLabel` is present, render a crisp single-line metadata stamp in the white report card without overlapping `data.settlement` or `drawIncidentPanel`.

---

### Task 3: Integrate Runtime Loop, Reflex Ambushes, Nag Bubbles & Galleries in `src/app.js`

**Files:**
- Modify: `you-really-get-them/src/app.js`

**Interfaces:**
- Consumes: All exports from `src/pacing-badges.js` and new DOM IDs from Task 2.

- [ ] **Step 1: Import `src/pacing-badges.js` and add run telemetry state**
  - State: `selectedModifier='none'`, `activeModifier='none'`, `runMaxHp=100`, `questionTimeLimit=35`, `maxStreak=0`, `runAnswerTimes=[]`, `clutchCorrectCount=0`, `bossClutch=false`, `act3CorrectCount=0`, `panicNagCount=0`, `reflexHits=0`, `reflexTotal=0`, `reflexUsedIds=[]`, `reflexPendingSlot=null`, `reflexTimer=null`, `reflexAdvanceTimer=null`, `zeroHpRound=null`, `nagFiredTiers=new Set()`, `nagTimeout=null`, `actBannerTimeout=null`.
- [ ] **Step 2: Wire `#modifierBar` on `#home` & `selectFaction()`**
  - Hide `#modifierBar` when `faction === 'duo'`; toggle `aria-pressed` / `.is-active` on modifier pills.
  - In `start()`: set `activeModifier = challengeId ? 'none' : selectedModifier`; apply `runMaxHp = mod.maxHp`, `hp = runMaxHp`, `hints = mod.disableHints ? 0 : 2`; reset all telemetry counters.
- [ ] **Step 3: Wire Three-Act pacing, `#actBanner`, `#streakBadge`, and `#nagBubble` in `renderQuestion()`**
  - Compute `act = getActInfo(index, questionCount, activeModifier)` and set `questionTimeLimit = act.timeLimit`, `timer = questionTimeLimit`.
  - Set `#game.dataset.act = act.id`, `#game.dataset.boss = act.isBoss ? 'true' : ''`, update `#actChip` and `#streakBadge`.
  - Show `#actBanner` on Q5 / Q9 / Q12 transitions.
  - Inject `<div id="nagBubble" class="nag-bubble" role="status" aria-live="polite" hidden></div>` inside `#questionVisual` and fire thresholds from `getNagThresholds(questionTimeLimit)` inside `tick`.
  - Record answer time in `commitAnswer()` (and full `questionTimeLimit` in `feedback()` on timeout), track `maxStreak`, `clutchCorrectCount`, `bossClutch`, `act3CorrectCount`, `panicNagCount`, and `zeroHpRound`.
- [ ] **Step 4: Wire 5-Second Reflex Ambushes in `nextQuestion()`**
  - When `index` advances to `4` (after Q4) or `8` (after Q8) in a non-duo, non-challenge run, launch `startReflexAmbush(slot)` before calling `renderQuestion()`.
  - Hide `.question-card` & `#companionBar`, show `#reflexPanel` with 5.0s countdown (`100ms` interval, pauses if `#modal.open`).
  - Handle choice or timeout: `+5 HP` capped at `runMaxHp` on right (`reflexHits++`), `-10 HP` floored at `0` on wrong/timeout (recording `zeroHpRound` if `hp === 0`), show brief verdict (`1.4s` or click "繼續 →"), then restore `.question-card` and call `renderQuestion()`.
  - Clear all reflex/nag/banner timers in `clearRunOverlays()` called from `feedback()`, `commitAnswer()`, `finish()`, `#confirmQuit`, and account-scope reset.
- [ ] **Step 5: Wire Result Ending Card, Badge Unlocks & Collection Galleries**
  - In `finish()`: evaluate `evaluateBadges(...)` and `resolveEnding(...)` + `recordEnding(...)`, persist to `saveData`, render `#endingCard` and `#badgeUnlockPanel`, pass `ending` and `modifierLabel` to `drawPoster()`.
  - In `renderCollection()`: render `#endingGrid` (`X / 16`) and `#badgeGrid` (`X / 15`).

---

### Task 4: Offline Cache Bump, Regression Tests & Full Verification

**Files:**
- Modify: `you-really-get-them/sw.js:1-4`
- Modify: `you-really-get-them/tests/game.test.js`
- Modify: `you-really-get-them/scripts/picture-browser-check.mjs:86`

- [ ] **Step 1: Bump `sw.js` cache to `you-really-get-them-v85` and add `'./src/pacing-badges.js'` to `FILES`**
- [ ] **Step 2: Update `tests/game.test.js` and `scripts/picture-browser-check.mjs`**
  - Update `you-really-get-them-v84` → `you-really-get-them-v85`.
  - Add contract assertions in `tests/game.test.js` for `./src/pacing-badges.js`, `#modifierBar`, `#actBanner`, `#reflexPanel`, `#endingCard`, `#badgeUnlockPanel`, `#endingWallDetails`, `#badgeWallDetails`.
- [ ] **Step 3: Run full verification**
  - `node --check /Users/skyyip/Desktop/Sky/games/you-really-get-them/src/app.js`
  - `node --check /Users/skyyip/Desktop/Sky/games/you-really-get-them/src/pacing-badges.js`
  - `node /Users/skyyip/Desktop/Sky/games/you-really-get-them/scripts/audit-questions.mjs --strict`
  - `npm --prefix /Users/skyyip/Desktop/Sky/games/you-really-get-them test`
  - Expected: 0 syntax errors, 0 audit hits, all tests PASS.
