# Immersion, Pacing & Replayability Design — Three-Act Shuraba, Live Faction Nags & Survival Badge Wall

**Date:** 2026-12-07
**Project:** `you-really-get-them` (`你真的懂他／她／牠嗎？`)
**Selected Approach:** Approach 1 — Three-Act Shuraba + Live Faction Nags + Optional Challenge Modifiers & Survival Badge Wall

---

## 1. Intent & Why

Players already enjoy the game's core humor (Subtext X-Ray, Message Rescue, Boomerang Story Arcs, "You Sure?" Trap, Polaroid Inner Thoughts, Incident Report). However, three experiential gaps currently flatten repeated play:

1. **Flat 12-question pacing:** Every question from Q1 to Q12 starts with the same 35-second rhythm. Although Q8+ adds +10 mistake damage internally, the UI never dramatizes the escalation, so a run lacks a clear beginning, rising tension, and climactic finale.
2. **Timer pressure feels mechanical rather than social:** The countdown ticks numerically, missing the comedic dread of *the partner or pet staring at you while you hesitate*.
3. **Limited replay goals beyond SC grinding:** Once a player finishes a run, the main loop is earning SC to pull gacha cards. Players lack short-term self-imposed challenges and funny, shareable milestone goals that reward trying different factions, risky playstyles, or even hilarious wipeouts.

The user wants **situational-comedy tension first, with a light dash of real challenge** — keeping the core experience approachable and funny while giving runs an unmistakable dramatic arc and strong "one more round" motivation.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Give every 12-question solo run a clear **Three-Act dramatic arc** (Warm-up → Rising Pressure → Final Shuraba + 25s Boss Question on Q12).
- Turn countdown pressure into **faction-specific comedy** via live, non-blocking nag speech bubbles from the partner/pet as time runs down.
- Provide **optional pre-run Challenge Modifiers** ("作死詞條") that add genuine stakes without penalizing casual players.
- Introduce a **14-badge Survival Badge Wall** ("求生勳章圖鑑") covering skillful clears, clutch plays, modifier clears, multi-faction mastery, and comedic failures — surfaced on the Result screen, Shareable Poster, and Collection screen.

### Non-Goals
- No changes to Firebase / Firestore security rules, cloud wallet SC formulas, or leaderboard schema.
- No changes to the 12-question composition (`5 classic + 4 air + 3 hybrid` with story/message/subtext/picture events).
- No new audio asset files (reuse existing Web Audio `beep()` synthesis).
- No Duo pass-the-phone mode timer additions (Duo remains untimed).

### Anti-Goals (Failure Modes to Avoid)
- **Zero layout shift / zero tap blocking:** Nag bubbles and Act banners must never push answer buttons down or intercept pointer/touch events on mobile (`390px`).
- **Zero visual collision with `#timerAlert`:** The existing 10-second floating `#timerAlert` sits at the top of the viewport (`position: fixed; top: 14px`); nag bubbles and act banners must not overlap it or fire at the exact same second.
- **Zero heavy Cantonese tokens or clinical phrasing:** All new Traditional Chinese copy (act labels, nag lines, modifier labels, badge names/descriptions) must pass `tests/audit.test.js` (`audit-questions.mjs --strict`) with 0 hits.
- **No SC inflation or leaderboard exploits:** Modifiers only make runs *harder* and never alter `settleRun()` SC payouts, preserving cloud wallet verification and leaderboard fairness.

---

## 3. Constraints

- Pure client-side ES modules (`src/`), vanilla HTML/CSS, zero build step.
- Offline Service Worker (`sw.js`) must precache any new JS module and bump `CACHE` (`you-really-get-them-v84` → `v85`), with `tests/game.test.js` and `scripts/picture-browser-check.mjs` kept in sync.
- All new per-account persistent state (`badges`, `clearedFactions`) lives inside existing scoped `localStorage` via `src/storage.js` (`fresh()` defaults), ensuring backward compatibility with existing guest and signed-in saves.
- Must keep all existing 118+ unit tests passing (including `picture-browser-check.mjs` clock tests where Q1 starts at `35.0s` under default `none` modifier).

---

## 4. Approaches Considered

### Approach 1: Three-Act Shuraba + Live Faction Nags + Optional Modifiers & Badge Wall *(Selected)*
- **What it does:** Structures the 12 questions into 3 acts with a 25s Q12 Boss climax, adds live faction-themed nag bubbles during countdown, adds 3 optional pre-run challenge modifiers, and tracks 14 collectible comic survival badges.
- **Trade-offs:** Hits all three user goals (pressure, pacing, replayability) with zero Firestore changes, zero changes to the 5+4+3 question mix, and high comedy payoff. Moderate scope (1–2 new pure modules + UI wiring).

### Approach 2: Streak-Accelerated Timer + Daily Seeded "Today's Shuraba"
- **What it does:** Shortens the next question's timer on consecutive correct answers (35s → 30s → 25s) and adds a daily date-seeded 12-question challenge.
- **Trade-offs:** Strong daily-return hook, but overlaps with the existing seeded Friend Challenge feature and offers much less character-driven humor and immersion during questions.

### Approach 3: Dual HP/Patience Bars + Surprise 5-Second Reflex Questions + Ending Gallery
- **What it does:** Adds a second "partner patience" meter that drains with answer time, injects 2 rapid-fire 5s reflex questions per run, and unlocks narrative endings.
- **Trade-offs:** Highest dramatic contrast, but requires authoring a separate reflex question bank, altering the 12-question scoring/mix contract, and adding HUD clutter on 390px mobile screens.

**Why Approach 1 was chosen:** The user selected Approach 1 because it delivers maximum situational-comedy immersion and a crisp dramatic curve while keeping the challenge opt-in and preserving existing game balance and tests.

---

## 5. Detailed Design

### 5.1 New Pure Logic Module: `src/pacing-badges.js`

All rules, copy tables, and pure evaluators live in a standalone, easily unit-tested module `src/pacing-badges.js` (no DOM access):

#### A. Three-Act Pacing (`getActInfo(index, questionCount, modifier)`)
- **Act 1 (`index` 0–3, Q1–Q4):** `id: 'act-1'`, `label: '第一幕 · 日常試探'`, `shortLabel: '日常試探'`, `baseTimer: 35`, `isBoss: false`.
- **Act 2 (`index` 4–7, Q5–Q8):** `id: 'act-2'`, `label: '第二幕 · 氣壓升溫'`, `shortLabel: '氣壓升溫'`, `baseTimer: 35`, `isBoss: false`.
- **Act 3 (`index` 8–11, Q9–Q12):** `id: 'act-3'`, `label: '第三幕 · 終局修羅場'`, `shortLabel: '終局修羅場'`, `baseTimer: 35` for Q9–Q11, and **`25` for Q12 (`isBoss: true`, `bossLabel: '終局 BOSS 題 · 限時 25 秒'`)**.
- **Timer resolution with Modifier:**
  - If `modifier === 'speed'`, `timeLimit = 22` for every question (including Q12).
  - Otherwise `timeLimit = act.isBoss ? 25 : 35`.
- **Act transition banner trigger:**
  - Trigger on Q5 (`index === 4`, `"第二幕 · 氣壓升溫 — 氣氛開始不對勁"`), Q9 (`index === 8`, `"第三幕 · 終局修羅場 — 答錯加重扣血！"`), and Q12 (`index === 11`, `"🔥 終局 BOSS 題 — 限時 25 秒，撐過就生還！"` — or `"22 秒"` when `speed` modifier is active).
  - Do **not** show a transition banner on Q1 so Q1 starts cleanly without obscuring the first question.
- **Streak Fever (`streak >= 3`):**
  - When `streak >= 3`, show a compact comic pill `#streakBadge` inside `.question-meta` (right side, opposite `#questionTag`), e.g. `🔥 3 連擊・手感發燙`. Cleared immediately when `streak < 3` or on new run.

#### B. Live Faction Nag Bubbles (`getNagThresholds(timeLimit)` & `getNagLine(faction, tier, questionIndex)`)
- **Non-colliding trigger schedule:**
  - When `timeLimit > 25` (standard 35s):
    - `mild`: `<= 22.05s` (auto-hides after `2.6s`)
    - `tense`: `<= 13.05s` (auto-hides after `2.4s`, cleanly finishing before `#timerAlert` pops at `10.0s`)
    - `panic`: `<= 5.05s` (stays visible until answered/timeout)
  - When `timeLimit <= 25` (Boss 25s or Speed 22s):
    - `tense`: `<= 14.05s` (auto-hides after `2.4s`)
    - `panic`: `<= 5.05s` (stays visible until answered/timeout)
- **Faction Copy Pools** (each of `women`, `men`, `dog`, `cat` has 4 distinct lines per tier, selected via `pool[(questionIndex + tierOffset) % pool.length]` so lines never repeat on adjacent questions):
  - **`women` examples:**
    - `mild`: 「你該不會還在想怎麼敷衍我吧？」「已讀不回是打算裝忙嗎？」「想這麼久，是不是心虛了？」「我都在等你的答案喔。」
    - `tense`: 「表情越來越不對勁囉……」「你再不回，我就要自己腦補了。」「空氣正在急速降溫。」「這個沉默已經很危險了。」
    - `panic`: 「五秒內給我想好！」「再不按我就要直接生氣了！」「倒數最後幾秒，求生欲呢？」「你的沉默已經被截圖存證！」
  - **`men` examples:**
    - `mild`: 「這題有這麼難選嗎？」「你思考的樣子讓我有點緊張。」「嗯……你慢慢想，我先滑個手機。」「直覺選就好了吧？」
    - `tense`: 「再猶豫下去氣氛就要冷掉了。」「你越想越複雜了吧？」「別想太多，再不按要超時了。」「冷汗已經流下來了喔。」
    - `panic`: 「快按啊！時間快歸零了！」「再不選就等著扣 40 HP！」「最後五秒，相信直覺！」「要超時了兄弟，快出手！」
  - **`dog` examples:**
    - `mild`: 「（歪頭盯著你，尾巴慢了半拍）」「（耳朵豎起來等你反應）」「（輕輕嗚了一聲提醒你）」「（眼神鎖定你的手，等待下一步）」
    - `tense`: 「（尾巴完全停住，緊盯著你）」「（往後退了半步，氣氛變僵）」「（發出低沉的一聲提醒）」「（已經開始懷疑你懂不懂牠）」
    - `panic`: 「（再不決定牠就要跑走了！）」「（倒數最後幾秒，本汪沒耐心了！）」「（快出手！牠快失去信任了！）」「（尾巴垂下警告，快作答！）」
  - **`cat` examples:**
    - `mild`: 「（瞇起眼睛，尾巴尖輕輕一甩）」「（把頭轉開，假裝不在意你）」「（盯著你看了三秒，面無表情）」「（耳朵微微往後折了一下）」
    - `tense`: 「（爪子已經慢慢伸向桌上的杯子）」「（尾巴拍打地板的節奏加快了）」「（主子正在評估要不要賞你一掌）」「（空氣中瀰漫著貓主子的不耐煩）」
    - `panic`: 「（杯子已經被推到桌緣了！快按！）」「（最後五秒，主子準備原地翻臉！）」「（再猶豫牠就要跳走不理你了！）」「（瞳孔放大警告！立刻作答！）」
- **Pause & Cleanup Rules:**
  - While `trapState` or `companionRun?.pauseUntil` is active, countdown is paused so nags do not fire.
  - Opening the "You Sure?" trap (`openDoubleCheckTrap`), answering (`commitAnswer`), timing out (`feedback`), finishing (`finish`), quitting (`#confirmQuit`), or switching accounts immediately hides `#nagBubble` and clears its timeout.
  - Only runs in solo mode (disabled in Duo mode).

#### C. Optional Challenge Modifiers (`MODIFIERS`)
- `none`: 標準求生（預設，35s / 100 HP / 2 提示）
- `speed`: ⚡ 手速求生（每題 22 秒）
- `no-hint`: 🚫 孤立無援（禁用豬隊友提示，`hints = 0`）
- `fragile`: 💔 玻璃心模式（開局 HP 60）
- **UI Placement:** Compact single-row pill selector `#modifierBar` inside `.faction-section` on `#home`, right below `#factionGrid` and above `.hero-actions`. Hidden automatically when `faction === 'duo'`.
- **Interaction with Friend Challenge:** When accepting a Friend Challenge (`challengeId`), modifier resets to `none` so both friends play under identical rules.
- **Interaction with `fragile` HP:** `hp` starts at `60`, `#hpValue` shows `60`, `#hpBar` shows `60%` (yellow tier). `settleRun` still uses remaining `hp` directly (never exceeds normal max, completely valid for cloud wallet & leaderboard).

#### D. Survival Badge Wall (`BADGES` & `evaluateBadges(runMetrics, existingBadges, clearedFactions)`)
14 badges with `{ id, icon, name, desc, category }`:
1. `first-blood` (🏅 首次生還): 任意陣營通關 1 局
2. `perfect-run` (💎 滿血求生神): 100 HP 滿血通關
3. `miracle-hp` (🩹 一滴血奇蹟): 剩餘 1–15 HP 驚險生還
4. `boss-clutch` (⚡ 修羅場絕殺): 第 12 題 Boss 題剩餘 ≤ 5 秒答對
5. `act3-sweep` (🔥 修羅場零失誤): 第 9–12 題全數答對
6. `hot-streak` (🎯 手感發燙王): 單局達成 6 連擊以上
7. `last-second` (⏱️ 壓線心跳王): 單局至少 2 題在剩餘 ≤ 5 秒內答對
8. `speed-demon` (🚀 閃電求生手): 單局平均作答 ≤ 6 秒且成功生還
9. `nag-survivor` (😎 耳邊風大師): 單局被催促至最後 5 秒達 3 次以上仍生還
10. `mod-speed` (⚡ 手速作死王): 開啟「手速求生」並成功生還
11. `mod-no-hint` (🐺 真・孤狼求生): 開啟「孤立無援」並成功生還
12. `mod-fragile` (💔 玻璃心不碎): 開啟「玻璃心模式」並成功生還
13. `all-factions` (👑 全棲求生大師): 她／他／狗／貓四陣營皆至少生還 1 次
14. `epic-fail` (💀 原地升天紀念): 第 6 題結束前就歸零陣亡（搞笑翻車紀念）

**Per-run telemetry tracked in `src/app.js` (in-memory only during run):**
- `activeModifier`: `'none' | 'speed' | 'no-hint' | 'fragile'`
- `maxStreak`: highest `streak` achieved in the run
- `questionTimeLimit`: time limit for the current question (`35`, `25`, or `22`)
- `runAnswerTimes`: array of seconds spent per answered question (`Math.max(0, questionTimeLimit - timer)`)
- `clutchCorrectCount`: count of questions answered correctly with `timer <= 5.05`
- `bossClutch`: boolean (`index === 11 && isRight && timer <= 5.05`)
- `act3CorrectCount`: count of correct answers in `index` 8..11
- `panicNagCount`: count of questions where the `panic` (`<= 5.05s`) nag fired
- `zeroHpRound`: 1-based round number when `hp` first hits `0` (or `null`)

**Persistence (`src/storage.js`):**
- Add `badges: {}` and `clearedFactions: []` to `fresh()`.
- At `finish()`, evaluate badges, merge into `saveData.badges` (`{ [id]: { unlockedAt, count } }`) and `saveData.clearedFactions` (if `survived`), and save via `save(data, owner)`.

### 5.2 UI & Visual Integration

1. **Home Screen (`index.html`, `styles.css`):**
   - Add `#modifierBar` (label `"作死詞條（選填）"` + 4 compact comic toggle pills: 標準 / ⚡ 手速 22s / 🚫 無提示 / 💔 60 HP). Wraps cleanly on 390px mobile.
2. **Game Screen (`index.html`, `styles.css`):**
   - `#game` receives `data-act="act-1" | "act-2" | "act-3"` and optional `data-boss="true"` on Q12 for subtle CSS atmosphere escalation (border accent / warm tint on Act 3, bold red/gold accent on Boss Q12).
   - `#actChip` inside `.game-title` (or `.question-meta`) shows the current Act name (e.g. `第一幕 · 日常試探`, `終局 BOSS 題`) and active modifier tag if any.
   - `#streakBadge` inside `.question-meta` (hidden unless `streak >= 3`).
   - `#actBanner`: floating non-blocking comic ribbon (`pointer-events: none`) shown briefly (`2.2s`) at Act 2, Act 3, and Q12 Boss transitions. Positioned safely below `#timerAlert` or centered vertically over the card header with zero layout shift.
   - `#nagBubble`: comic speech bubble anchored inside `.question-visual` (bottom-right or top-left overlay, `position: absolute; pointer-events: none; z-index: 6`) so it literally looks like the character in the polaroid is talking to you, with zero layout shift and zero overlap with `#timerAlert` or `#answers`.
3. **Result Screen & Shareable Poster (`index.html`, `src/app.js`, `src/poster/poster.js`):**
   - Add `#badgeUnlockPanel` inside `#result` (hidden if no badges unlocked and modifier is `none`, or shows newly unlocked badges + current `X / 14` badge counter + active modifier tag).
   - In `drawPoster()`: if `data.modifier && data.modifier !== 'none'` or `data.newBadges?.length`, render a compact single-line stamp inside the poster summary area without shifting the incident panel.
4. **Collection Screen (`index.html`, `src/app.js`, `styles.css`):**
   - Add `<details id="badgeWallDetails" class="badge-drawer">` showing `求生勳章圖鑑` + `X / 14` progress pill, expanding into a responsive 2-column (mobile) / 3-column (desktop) comic badge grid (`#badgeGrid`).

---

## 6. What's Left to the Builder

- Exact CSS color shades, comic border shadows, and keyframe easing curves within the existing `--ink` / `--yellow` / `#fffdf8` design system.
- Exact micro-copy polish for the 48 nag lines (4 factions × 3 tiers × 4 lines) and 14 badge descriptions, subject to passing `audit-questions.mjs --strict` with 0 hits.
- Unit test file structure (`tests/pacing-badges.test.js` + assertions in `tests/game.test.js`).
