# You Really Get Them: 題庫換血、百題擴充與搞笑玩法升級 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Audit and refresh existing questions and in-game copy into witty HK/TW-friendly Traditional Chinese, add 100 new high-deception comedy questions (20 per faction), and integrate three new solo-mode comedy mechanics (double-check trap, live atmosphere meter, and subtext X-ray chat scenes).

**Architecture:** Keep the existing 12-question round (5 classic/picture + 7 air/hybrid) and settlement/leaderboard/wallet invariants untouched. Isolate the 100 new questions in `src/questions-comedy-pack.js` (merged in `src/questions.js`) and all three new gameplay mechanics plus 12 authored subtext scenes in a pure module `src/comedy-mechanics.js`, wired into `src/app.js`, `index.html`, and `styles.css`.

**Tech Stack:** Vanilla JavaScript (ES Modules), HTML5, CSS3, Node.js built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-06-comedy-overhaul-design.md`

## Global Constraints

- Tone across all touched questions and copy: witty, conversational Traditional Chinese readable in both HK and TW; zero heavy Cantonese-only tokens (`唔|喺|佢|嘅|咁|點算|點解|邊句|邊個|點問|點做|咗|嚟|嘢|睇|搵|慳|揀|啱|偈|俾|畀`, plus phrases `返工|返屋企|返嚟|返去|返低|傾偈`).
- Question length bounds: `text` 9–80 chars (story/subtext ≤ 85 chars), 4 unique `opts` each 4–55 chars, `why` 16–100 chars (not starting with `正解解析：`), no duplicate `text` across all banks.
- Every non-duo question (classic, air, mixed, picture, story, message, subtext) must have `clue` as a verbatim substring of `text`.
- Non-duo answer index distribution across all banks must be strictly equal (`[185, 185, 185, 185]` after adding 80 non-duo questions), and strictly longest option as best answer must stay `< 35%`.
- Solo round remains 12 questions (5 classic/picture + 7 profile-scored air/hybrid). Duo mode (`duoTestPhase`) and friend challenges (`challengeId || challengeRunPending`) disable traps and subtext scenes.
- Zero new external dependencies; respect `@media (prefers-reduced-motion: reduce)`; no horizontal overflow at 320px/390px/1280px (`scrollWidth <= innerWidth + 1`).

## Review Focus

- **Trap timer leak on quit / timeout / account switch**: If a player clicks Quit (`confirmQuit`), switches accounts mid-trap, or the 5s trap timer fires after `answered` is already true, a stale interval could double-commit `answer()` or mutate the next run. Covered in Task 5 & Task 6 (`clearTrap()` on quit, nextQuestion, finish, and account-change reset).
- **Companion pause + trap pause interaction**: If the player activates a 5-second companion timer pause and then triggers the double-check trap, pausing/resuming the main timer must not prematurely cancel or corrupt `companionRun.pauseUntil`. Covered in Task 6.
- **Subtext X-ray timeout during Step 1**: If the 35s timer expires while the player is still on Step 1 (interpreting subtext, before Step 2 replies appear), `feedback()` must hide `#subtextPanel`'s Step 1 buttons, record a standard timeout (`choice: null`, −40 HP), and show `comicReveal` without crashing. Covered in Task 5 & Task 6.
- **Clue substring breakage after Cantonese normalization**: Replacing a Cantonese character inside `text` without updating `clue` breaks companion clue highlighting (`q.text.indexOf(q.clue) === -1`) and fails `tests/companions.test.js`. Covered in Task 1, Task 2, and Task 3.
- **Option length & position skew after rewriting weak options**: Rewriting dry options into conversational sentences can accidentally make the correct answer the longest option (`>= 35%`) or shift answer indices. Covered in Task 1, Task 2, and Task 4.

---

### Task 1: Question & Copy Audit Tool

**Files:**
- Create: `scripts/audit-questions.mjs`
- Create: `tests/audit-questions.test.js`

**Interfaces:**
- Consumes: `BANK`, `AIR_BANK`, `MIXED_BANK` from `src/questions.js`; `PICTURE_BANK` from `src/picture-questions.js`; `STORY_ARCS`, `MESSAGE_SCENES` from `src/story-events.js`; `COMIC_SCENES` from `src/comedy.js`; `SKILLS` from `src/companions.js`; `PRIVATE_LINES` from `src/banter.js`; `CARDS` from `src/gacha.js`.
- Produces:
  - `HEAVY_CANTO_RE: RegExp`
  - `CLINICAL_OPTION_RE: RegExp`
  - `auditText(text: string) -> { cantoHits: string[], clinicalHits: string[] }`
  - `auditBanks() -> { totalQuestions: number, cantoQuestionCount: number, clinicalQuestionCount: number, clueBrokenCount: number, copyCantoCount: number, longestCorrectRatio: number, positionCounts: [number, number, number, number], flaggedQuestions: Array<{ bank: string, faction: string, index: number, reasons: string[], text: string }> }`
  - CLI runner `node scripts/audit-questions.mjs [--json] [--strict]` (exits non-zero under `--strict` if `cantoQuestionCount > 0 || copyCantoCount > 0 || clueBrokenCount > 0`).

- [ ] **Step 1: Write the failing test in `tests/audit-questions.test.js`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {auditText, auditBanks} from '../scripts/audit-questions.mjs';

test('auditText flags heavy Cantonese tokens and clinical textbook phrasing without false-positiving clean copy', () => {
  const canto = auditText('你點算？唔係咁樣嘅。');
  assert(canto.cantoHits.length > 0);
  const clinical = auditText('在安全位置確認接手穩妥，先做好緩衝與固定');
  assert(clinical.clinicalHits.length > 0);
  const clean = auditText('先傳一句「忙的話晚點回就好」，順便買杯飲料過去。');
  assert.equal(clean.cantoHits.length, 0);
  assert.equal(clean.clinicalHits.length, 0);
});

test('auditBanks scans all question banks and copy modules and reports exact structure', () => {
  const report = auditBanks();
  assert(report.totalQuestions >= 827);
  assert.equal(report.clueBrokenCount, 0);
  assert.equal(report.positionCounts.length, 4);
  assert(Array.isArray(report.flaggedQuestions));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/audit-questions.test.js`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `scripts/audit-questions.mjs`.

- [ ] **Step 3: Implement `scripts/audit-questions.mjs`**

Implement `HEAVY_CANTO_RE`, `CLINICAL_OPTION_RE`, `auditText(text)`, and `auditBanks()`. When executed directly (`import.meta.url === pathToFileURL(process.argv[1]).href`), print a human-readable summary (or JSON with `--json`) and exit with code 1 when `--strict` finds any `cantoQuestionCount > 0`, `copyCantoCount > 0`, or `clueBrokenCount > 0`.

- [ ] **Step 4: Run test and baseline audit**

Run: `node --test tests/audit-questions.test.js && node scripts/audit-questions.mjs`
Expected: PASS on unit tests; audit script prints baseline counts of Cantonese hits and clinical/weak questions.

- [ ] **Step 5: Commit**

```bash
git add scripts/audit-questions.mjs tests/audit-questions.test.js
git commit -m "chore: add question and copy audit script"
```

---

### Task 2: Normalize Cantonese & Deep-Rewrite Weak Questions in Existing Banks

**Files:**
- Modify: `src/questions.js`
- Modify: `src/picture-questions.js`
- Modify: `tests/fixtures/question-mechanics.json` (only if any mechanics metadata changes; prefer preserving exact `correct`/`profiles`/`damageByOption` so hash stays unchanged)

**Interfaces:**
- Consumes: `auditBanks()` from `scripts/audit-questions.mjs`.
- Produces: Clean `BANK`, `AIR_BANK`, `MIXED_BANK`, `PICTURE_BANK` with `cantoQuestionCount === 0`, `clinicalQuestionCount === 0`, `clueBrokenCount === 0`, preserved `[165, 165, 165, 165]` answer distribution, and `< 35%` strictly longest correct ratio.

- [ ] **Step 1: Export the full flagged-question list from the audit script**

Run: `node scripts/audit-questions.mjs --json > /tmp/yrgt-audit-baseline.json`
Expected: JSON report listing every Cantonese-flagged question (~556) and every clinical/common-sense weak question.

- [ ] **Step 2: Run Tier 1 (lightweight HK/TW Traditional Chinese normalization) on `src/questions.js` and `src/picture-questions.js`**

Normalize all heavy Cantonese tokens in `text`, `clue`, `opts`, and `why` to natural HK/TW Traditional Chinese (e.g., `唔係` → `不是`, `唔使` → `不用`, `喺度` → `在這裡`, `佢` → `他／她／牠`, `嘅` → `的`, `點算` → `怎麼辦`, `點問` → `怎麼問`, `邊句` → `哪句`, `咗` → `了`, `嚟` → `來`, `嘢` → `東西`, `睇` → `看`, `搵` → `找`, `揀` → `選`, `啱` → `對／剛好`, `畀／俾` → `給`, `返工` → `上班`, `返屋企` → `回家`, `傾偈` → `聊天`). Keep `clue` as a verbatim substring of `text` and preserve existing `correct`/`profiles`/`damageByOption`.

- [ ] **Step 3: Run Tier 2 (deep rewrite of clinical, common-sense, and obvious-answer weak questions)**

Rewrite all questions flagged as clinical/textbook options or dry common-sense scenarios (e.g. takeout queue status, fragile gift packaging, leash handoff manual, robotic third-person options) into vivid, humorous relationship/pet scenarios with 4 genuinely tempting, conversational options of comparable length and plausibility. Keep `correct` index and `profiles` rank identical (or update `question-mechanics.json` if a question is replaced).

- [ ] **Step 4: Run tests and audit verification**

Run: `npm test && node scripts/audit-questions.mjs`
Expected: All 96+ tests pass; `cantoQuestionCount: 0`, `clinicalQuestionCount: 0`, `clueBrokenCount: 0`, `longestCorrectRatio < 0.35`.

- [ ] **Step 5: Commit**

```bash
git add src/questions.js src/picture-questions.js tests/fixtures/question-mechanics.json
git commit -m "content: normalize Cantonese and rewrite weak questions in existing banks"
```

---

### Task 3: Unify Tone Across Story, Comedy, Companion, Banter & Gacha Copy

**Files:**
- Modify: `src/story-events.js`
- Modify: `src/comedy.js`
- Modify: `src/companions.js`
- Modify: `src/banter.js`
- Modify: `src/gacha.js`
- Modify: `tests/story-events.test.js:63` (update Cantonese banter regex assertion to match normalized Traditional Chinese line)
- Modify: `tests/audit-questions.test.js` (add strict zero-Cantonese assertion across all banks and copy modules)

**Interfaces:**
- Consumes: `auditBanks()` from `scripts/audit-questions.mjs`.
- Produces: Zero heavy Cantonese tokens across `story-events.js`, `comedy.js`, `companions.js`, `banter.js`, `gacha.js`, while preserving all 180 unique `PRIVATE_LINES`, 28 story/message scenes (with verbatim `clue`), and 19 `COMIC_SCENES`.

- [ ] **Step 1: Add the failing strict zero-Cantonese test in `tests/audit-questions.test.js`**

```js
test('all question banks and in-game copy modules contain zero heavy Cantonese tokens', () => {
  const report = auditBanks();
  assert.equal(report.cantoQuestionCount, 0);
  assert.equal(report.copyCantoCount, 0);
  assert.equal(report.clueBrokenCount, 0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/audit-questions.test.js`
Expected: FAIL because `copyCantoCount > 0`.

- [ ] **Step 3: Normalize heavy Cantonese across the 5 copy modules**

Update `src/story-events.js`, `src/comedy.js`, `src/companions.js`, `src/banter.js`, and `src/gacha.js` to witty HK/TW-friendly Traditional Chinese. Preserve every `clue` verbatim inside `text` in `story-events.js`, keep all 180 `PRIVATE_LINES` unique in `banter.js`, and update `tests/story-events.test.js:63` to match the normalized `d_2` banter line.

- [ ] **Step 4: Run full test suite and strict audit**

Run: `npm test && node scripts/audit-questions.mjs --strict`
Expected: All unit tests PASS and `--strict` exits 0.

- [ ] **Step 5: Commit**

```bash
git add src/story-events.js src/comedy.js src/companions.js src/banter.js src/gacha.js tests/story-events.test.js tests/audit-questions.test.js
git commit -m "content: unify HK/TW Traditional Chinese tone across story, comedy, and companion copy"
```

---

### Task 4: Add 100 Brand-New High-Quality Comedy Questions

**Files:**
- Create: `src/questions-comedy-pack.js`
- Modify: `src/questions.js` (import and merge `COMEDY_BANK`, `COMEDY_AIR_BANK`, `COMEDY_MIXED_BANK`)
- Modify: `tests/question-review.test.js` (update total count `827 -> 927`, `BANK` lengths `114 -> 126` / `155 -> 175`, answer balance `[165,165,165,165] -> [185,185,185,185]`, add test asserting 100 `'高血壓新番'` questions with 20 per faction)

**Interfaces:**
- Consumes: Question object shapes (`classic`, `air`, `mixed`, `duo`) from `src/questions.js`.
- Produces:
  - `COMEDY_BANK: { women: Question[12], men: Question[12], dog: Question[12], cat: Question[12], duo: Question[20] }`
  - `COMEDY_AIR_BANK: { women: Question[4], men: Question[4], dog: Question[4], cat: Question[4] }`
  - `COMEDY_MIXED_BANK: { women: Question[4], men: Question[4], dog: Question[4], cat: Question[4] }`

- [ ] **Step 1: Add failing test for the 100-question comedy pack in `tests/question-review.test.js`**

Update existing total/count assertions to `927`, `BANK[faction].length` to `faction === 'duo' ? 175 : 126`, `counts` to `[185, 185, 185, 185]`, and add:

```js
test('high-blood-pressure comedy pack adds twenty deceptive questions per faction', () => {
  for (const faction of ['women', 'men', 'dog', 'cat', 'duo']) {
    const rows = Object.values(banks).flatMap(bank => bank[faction]).filter(q => q.tag === '高血壓新番');
    assert.equal(rows.length, 20, faction);
    if (faction !== 'duo') {
      assert.equal(rows.filter(q => !q.profiles).length, 12, faction);
      assert.equal(rows.filter(q => q.profiles).length, 8, faction);
    }
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/question-review.test.js`
Expected: FAIL with count mismatch (`827 !== 927`, `0 !== 20`).

- [ ] **Step 3: Author `src/questions-comedy-pack.js` and merge into `src/questions.js`**

Write 100 fresh, relatable, funny questions (tag `'高血壓新番'`) in witty HK/TW Traditional Chinese:
- `women` (12 classic + 4 air + 4 mixed): everyday dating, messaging, photo-taking, dinner, gifts, friends, jealousy traps; correct/best indices strictly `[5, 5, 5, 5]`.
- `men` (12 classic + 4 air + 4 mixed): gaming, gadgets, silent decompression, ego/praise, bro hangouts, DIY pride; correct/best indices strictly `[5, 5, 5, 5]`.
- `dog` (12 classic + 4 air + 4 mixed): walks, snacks, zoomies, vet/bath, guest greetings, separation cues; correct/best indices strictly `[5, 5, 5, 5]`.
- `cat` (12 classic + 4 air + 4 mixed): boxes, 3 AM sprints, belly traps, closed doors, laptop sitting, slow blinks; correct/best indices strictly `[5, 5, 5, 5]`.
- `duo` (20 classic): hilarious couple/friend preference questions with `我`/`我們` and no single official right answer.
- Every non-duo question includes a verbatim `clue` substring of `text`, and 4 tempting, similar-length options where wrong choices sound genuinely plausible.
- Merge `COMEDY_BANK`, `COMEDY_AIR_BANK`, `COMEDY_MIXED_BANK` into `BANK`, `AIR_BANK`, `MIXED_BANK` in `src/questions.js`.

- [ ] **Step 4: Run full test suite and strict audit**

Run: `npm test && node scripts/audit-questions.mjs --strict`
Expected: All tests PASS (including 927 unique questions, `[185, 185, 185, 185]` balance, `< 35%` longest-answer ratio, 0 Cantonese hits, 100% valid `clue`).

- [ ] **Step 5: Commit**

```bash
git add src/questions-comedy-pack.js src/questions.js tests/question-review.test.js
git commit -m "content: add 100 high-deception comedy questions across all five factions"
```

---

### Task 5: Core Comedy Mechanics Pure Module (`src/comedy-mechanics.js`)

**Files:**
- Create: `src/comedy-mechanics.js`
- Create: `tests/comedy-mechanics.test.js`

**Interfaces:**
- Consumes: Standard question objects `{ kind, text, clue, opts, profiles, why, message, story }`.
- Produces (exported from `src/comedy-mechanics.js`):
  - `SUBTEXT_SCENES: Record<'women'|'men'|'dog'|'cat', SubtextScene[3]>`
    Each `SubtextScene` has `{ id, kind: 'air', subtext: { sender, incoming, status, reads: Array<{ label, verdict }>, realIndex, xraySummary }, text, clue, opts: string[4], profiles: number[4][5], why, tag: '潛台詞 X 光機' }`.
  - `addComedyEvents(questions: Question[], faction: string, { enabled?: boolean, random?: () => number } = {}) -> Question[]`
    Replaces 1 plain `air` question (not `message`, not `story`) with 1 `SUBTEXT_SCENES[faction]` scene when `enabled && SUBTEXT_SCENES[faction]`. Returns a shallow copy; never mutates input.
  - `planTraps(questions: Question[], { enabled?: boolean, random?: () => number } = {}) -> Set<number>`
    Picks 1–2 indices from `1..10` where `!q.message && !q.subtext`. Returns empty `Set` when `!enabled`.
  - `getTrapPrompt(faction: string, roundIndex?: number) -> { line: string, confirmLabel: string, rethinkLabel: string }`
  - `getTrapOutcomeNote({ changed: boolean, wasRight: boolean, isRight: boolean }) -> string`
  - `getAtmosphereState(hp: number, faction?: string) -> { tier: 'calm'|'cool'|'warning'|'critical'|'dead', label: string, color: string }`
  - `getVibeToast({ success: boolean, streak?: number, fatal?: boolean, faction?: string, round?: number }) -> string`

- [ ] **Step 1: Write failing unit tests in `tests/comedy-mechanics.test.js`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUBTEXT_SCENES,
  addComedyEvents,
  planTraps,
  getTrapPrompt,
  getTrapOutcomeNote,
  getAtmosphereState,
  getVibeToast
} from '../src/comedy-mechanics.js';
import {BANK, AIR_BANK, MIXED_BANK} from '../src/questions.js';
import {PICTURE_BANK} from '../src/picture-questions.js';
import {addStoryEvents} from '../src/story-events.js';

const factions = ['women', 'men', 'dog', 'cat'];
const makeRound = f => addStoryEvents([
  ...BANK[f].slice(0, 3).map((q, i) => ({...q, kind: 'classic', legacyIndex: i})),
  ...PICTURE_BANK[f].slice(0, 2).map(q => ({...q, kind: 'classic'})),
  ...AIR_BANK[f].slice(0, 4).map(q => ({...q, kind: 'air'})),
  ...MIXED_BANK[f].slice(0, 3).map(q => ({...q, kind: 'hybrid'}))
], f);

test('SUBTEXT_SCENES provides 3 valid scenes per solo faction with verbatim clues and 3 readings', () => {
  for (const f of factions) {
    assert.equal(SUBTEXT_SCENES[f].length, 3, f);
    for (const scene of SUBTEXT_SCENES[f]) {
      assert.equal(scene.kind, 'air');
      assert(scene.text.includes(scene.clue), scene.id);
      assert.equal(scene.opts.length, 4);
      assert.equal(scene.profiles.length, 4);
      assert.equal(scene.subtext.reads.length, 3);
      assert(scene.subtext.realIndex >= 0 && scene.subtext.realIndex < 3);
    }
  }
});

test('addComedyEvents preserves 12 questions (5 classic + 7 profile) and disables for duo/challenges', () => {
  for (const f of factions) {
    const base = makeRound(f);
    const next = addComedyEvents(base, f, {enabled: true, random: () => 0.2});
    assert.equal(next.length, 12);
    assert.equal(next.filter(q => q.kind === 'classic').length, 5);
    assert.equal(next.filter(q => q.profiles).length, 7);
    assert.equal(next.filter(q => q.subtext).length, 1);
    assert.deepEqual(addComedyEvents(base, f, {enabled: false}), base);
  }
  const duoBase = makeRound('women');
  assert.deepEqual(addComedyEvents(duoBase, 'duo', {enabled: true}), duoBase);
});

test('planTraps selects 1-2 eligible non-special slots in solo runs and 0 when disabled', () => {
  const round = addComedyEvents(makeRound('women'), 'women', {enabled: true, random: () => 0.1});
  const traps = planTraps(round, {enabled: true, random: () => 0.4});
  assert(traps.size >= 1 && traps.size <= 2);
  for (const idx of traps) {
    assert(idx >= 1 && idx <= 10);
    assert(!round[idx].message && !round[idx].subtext);
  }
  assert.equal(planTraps(round, {enabled: false}).size, 0);
});

test('trap prompts, outcome notes, atmosphere tiers, and vibe toasts cover all states', () => {
  for (const f of factions) {
    const p = getTrapPrompt(f, 2);
    assert(p.line && p.confirmLabel && p.rethinkLabel);
    assert.equal(getAtmosphereState(100, f).tier, 'calm');
    assert.equal(getAtmosphereState(65, f).tier, 'cool');
    assert.equal(getAtmosphereState(35, f).tier, 'warning');
    assert.equal(getAtmosphereState(10, f).tier, 'critical');
    assert.equal(getAtmosphereState(0, f).tier, 'dead');
  }
  const notes = [
    getTrapOutcomeNote({changed: false, wasRight: true, isRight: true}),
    getTrapOutcomeNote({changed: true, wasRight: false, isRight: true}),
    getTrapOutcomeNote({changed: true, wasRight: true, isRight: false}),
    getTrapOutcomeNote({changed: true, wasRight: false, isRight: false})
  ];
  assert.equal(new Set(notes).size, 4);
  assert(getVibeToast({success: true, streak: 3, faction: 'women', round: 4}).length > 4);
  assert(getVibeToast({success: false, fatal: true, faction: 'cat', round: 5}).length > 4);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/comedy-mechanics.test.js`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/comedy-mechanics.js`.

- [ ] **Step 3: Implement `src/comedy-mechanics.js`**

Implement all exported data and pure functions matching the signatures above, using witty HK/TW-friendly Traditional Chinese (zero heavy Cantonese tokens). Also add `SUBTEXT_SCENES` to `scripts/audit-questions.mjs` so the strict audit covers them too.

- [ ] **Step 4: Run tests and strict audit**

Run: `node --test tests/comedy-mechanics.test.js && node scripts/audit-questions.mjs --strict`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/comedy-mechanics.js tests/comedy-mechanics.test.js scripts/audit-questions.mjs
git commit -m "feat: add pure comedy mechanics module for traps, atmosphere, and subtext scenes"
```

---

### Task 6: Integrate the Three New Mechanics into Game UI & Flow

**Files:**
- Modify: `index.html:114-120` (add `#vibeBadge`, `#vibeToast`, `#subtextPanel`, `#trapPanel` containers inside `#game`)
- Modify: `src/app.js` (wire `addComedyEvents`, `planTraps`, trap 5s countdown & timer pause/resume, subtext 2-step flow, atmosphere badge & toast updates, full cleanup on quit/timeout/account-switch)
- Modify: `styles.css` (add comic-style layout & animations for `#vibeBadge`, `#vibeToast`, `#subtextPanel`, `#trapPanel` with `@media (prefers-reduced-motion: reduce)` and 320px/390px mobile fit)

**Interfaces:**
- Consumes: `addComedyEvents`, `planTraps`, `getTrapPrompt`, `getTrapOutcomeNote`, `getAtmosphereState`, `getVibeToast` from `src/comedy-mechanics.js`.
- Produces: Complete interactive UI for all three new mechanics inside `#game`, disabled in `duo-mode` and friend challenges.

- [ ] **Step 1: Add semantic HTML containers in `index.html`**

Inside `#game`:
- In `.hp-wrap` / `.hp-label`: add `<span id="vibeBadge" class="vibe-badge" aria-live="polite">歲月靜好</span>`.
- Below `.status-row`: add `<p id="vibeToast" class="vibe-toast" role="status" aria-live="polite" hidden></p>`.
- Inside `.question-card` (before `#answers`):
  - `<section id="subtextPanel" class="subtext-panel" aria-label="潛台詞 X 光機" hidden></section>`
  - `<section id="trapPanel" class="trap-panel" role="alertdialog" aria-label="你確定？反殺陷阱" hidden></section>`

- [ ] **Step 2: Wire mechanics cleanly in `src/app.js`**

- In `start()`: call `questions = addComedyEvents(questions, faction, { enabled: !challengeId && !challengeRunPending })` right after `addStoryEvents(...)`, and initialize `trapSlots = planTraps(questions, { enabled: !challengeId && !challengeRunPending })`, `trapUsedForQuestion = false`, `trapState = null`, `trapTimer = null`.
- Add `clearTrap()` helper that clears `trapTimer`, resets `trapState`, hides `#trapPanel`, and restores button states; call `clearTrap()` in `renderQuestion()`, `feedback()`, `finish()`, `confirmQuit`, and account-switch abort.
- In `tick`: pause main countdown while `trapState` is active (independently of `companionRun?.pauseUntil`, so activating companion pause before a trap never breaks either timer).
- In `renderQuestion()`:
  - Update `#questionTag` to show `'潛台詞 X 光機'` when `q.subtext`.
  - Render `#subtextPanel` when `q.subtext`: show chat header + incoming bubble + `已讀 · 對方正在輸入中…` + 3 Step 1 interpretation buttons; keep `#answers` hidden until Step 1 is clicked, then show X-ray scan verdict and reveal `#answers` for Step 2.
  - Hide `#vibeBadge` / `#vibeToast` in `renderDuoTestQuestion()`; update `#vibeBadge` in `updateHP()`.
- In `answer(choice)`:
  - Before locking in, if `trapSlots.has(index) && !trapUsedForQuestion && !duoTestPhase && !q.message && !q.subtext`: set `trapUsedForQuestion = true`, open `#trapPanel` with 5.0s countdown, lock answer buttons while trap is open, and resolve via confirm (`commitAnswer(choice, { changed: false, originalChoice: choice })`), rethink (close trap, re-enable answers, remember `originalChoice` so next `answer(newChoice)` appends `getTrapOutcomeNote`), or 5s expiry (auto-confirm).
  - After scoring in `answer()` and `answerAir()`, update `#vibeToast` with `getVibeToast(...)` and trigger subtle shake on wrong answers.
- In `feedback()` (timeout): call `clearTrap()`, hide `#subtextPanel` interactive Step 1 buttons if still pending, and show timeout toast in `#vibeToast`.

- [ ] **Step 3: Style the new UI components in `styles.css`**

Match existing bold-ink comic aesthetic (`3px solid var(--ink)`, hard drop shadows, high contrast):
- `.vibe-badge` pill with 5 tier colors (`data-tier="calm|cool|warning|critical|dead"`), `.duo-mode .vibe-badge, .duo-mode .vibe-toast { display: none }`.
- `.vibe-toast` compact banner with subtle pop animation.
- `.subtext-panel` chat bubble card with typing dots animation and `.xray-result` highlight box.
- `.trap-panel` dramatic warning card with 5s shrinking countdown bar and two 44px+ touch-friendly action buttons.
- Disable all new animations under `@media (prefers-reduced-motion: reduce)` and ensure zero overflow at 320px/390px.

- [ ] **Step 4: Run full unit test suite**

Run: `npm test`
Expected: All unit tests PASS.

- [ ] **Step 5: Commit**

```bash
git add index.html src/app.js styles.css
git commit -m "feat: integrate double-check trap, atmosphere meter, and subtext X-ray UI"
```

---

### Task 7: End-to-End Verification & Regression Suite

**Files:**
- Modify: `tests/game.test.js` (if needed, add assertions verifying `#vibeBadge`, `#trapPanel`, `#subtextPanel` exist in `index.html` and `src/comedy-mechanics.js` is imported cleanly)

**Interfaces:**
- Consumes: All modules and scripts from Tasks 1–6.
- Produces: Verified passing test suite, zero audit violations, and verified mobile/desktop UI rendering.

- [ ] **Step 1: Add HTML/integration smoke assertions to `tests/game.test.js`**

Assert `index.html` includes `#vibeBadge`, `#vibeToast`, `#subtextPanel`, `#trapPanel`, and `sw.js` (if caching JS files explicitly) includes `src/questions-comedy-pack.js` and `src/comedy-mechanics.js`.

- [ ] **Step 2: Check `sw.js` offline cache list**

Inspect `sw.js` and add `./src/questions-comedy-pack.js` and `./src/comedy-mechanics.js` to its precache array if `sw.js` lists `src/*.js` files.

- [ ] **Step 3: Run full verification commands**

Run:
1. `npm test`
2. `node scripts/audit-questions.mjs --strict`
Expected: 100% unit tests PASS, strict audit exits 0 (`totalQuestions: 927`, `cantoQuestionCount: 0`, `copyCantoCount: 0`, `clueBrokenCount: 0`, `longestCorrectRatio < 0.35`, `positionCounts: [185, 185, 185, 185]`).

- [ ] **Step 4: Commit**

```bash
git add sw.js tests/game.test.js
git commit -m "chore: precache new comedy modules and verify integration"
```
