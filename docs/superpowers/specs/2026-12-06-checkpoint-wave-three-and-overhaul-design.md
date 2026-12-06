# Checkpoint Mini-Games Wave 3, 15-Game Collectibles & Fun Overhaul Design

Date: 2026-12-06
Status: draft (pending user approval)

## 1. Intent & Why

Expand Hong Kong Millionaire's daily checkpoint mini-game pool (offered after correct answers on Q5 and Q10) with five iconic Hong Kong cultural mini-games, ensure **every one of the 15 mini-games** awards a permanent thematic collectible (avatar frame or illustrated card) when a strong score is achieved, and rebalance **all 15 mini-games** so controls feel forgiving, responsive, and entertaining rather than punishing or exhausting.

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Add 5 new deterministic, full-screen mini-games (`lion`, `rainbow`, `ferry`, `wok`, `fencing`), bringing the rotation pool to 15 games under `checkpointEdition: 4` (2 distinct offers per daily round at Q5 / `index === 4` and Q10 / `index === 9`).
- Implement **Plan A** quiz/wallet rewards for the 5 new games without distorting leaderboard ladder scores or breaking Double or Nothing (`孖寶`) zero-out rules.
- Provide 15 reward-only collectibles across all 15 games (7 avatar frames + 8 checkpoint illustrated cards, reusing existing `frame-bun` and `card-fire-dragon` and adding 13 new items).
- Rebalance all 10 existing mini-games under `checkpointEdition: 4` for lower execution barrier, clearer visual telegraphing, partial/forgiving win thresholds, and snappier feedback while keeping `checkpointEdition` 1–3 behavior unchanged for historical runs and existing tests.
- Keep compiled `firestore.rules` executable size safely below Firebase's 256,000-byte ceiling (baseline AST ~247.5 KB).

### Non-Goals
- Changing extra arcade modes (`retry`, `weekend`, `room`), tradable culture-card pools, gacha odds, marketplace listings, or legend-ticket milestone denominators.
- Modifying leaderboard ranking formulas or allowing checkpoint cash/bonuses to inflate ranked `payout` / `total` / `bestPrize`.

### Anti-Goals
- Hair-trigger, single-mistake-instant-zero gameplay where one slip wastes the entire checkpoint.
- Bloating `firestore.rules` with per-game nested `.concat()` event-replay arrays that push the compiled ruleset past 256 KB.

## 3. Constraints

1. **Firestore 256 KB Compiled Executable Ceiling:** `firestore.rules` AST is already ~247,480 bytes. Wave 3 validation must share compact helper functions rather than expanding per-event AST trees.
2. **Backward Compatibility (`checkpointEdition` 1–3):** Runs started under editions 1, 2, or 3 must keep their exact pool sizes (2, 6, 10), thresholds, and rules so in-flight runs and all existing unit/emulator tests continue passing. New daily rounds start with `checkpointEdition: 4`.
3. **Full-Screen Non-Modal Stage:** All mini-games run inside the locked full-screen `#bonus-dialog.bonus-screen` (`position: fixed; inset: 0; height: 100dvh; overflow: hidden; overscroll-behavior: none`) with touch, mouse, and keyboard controls, `prefers-reduced-motion` support, and zero viewport bounce on 320px phones and desktop.
4. **Atomic Idempotent Rewards:** Wallet cash and `wallet.owned` collectible unlocks must remain atomic and idempotent via `hkm_wallets/{uid}/checkpointReceipts/{runId}_{index}`, surviving network retries, clock skew, and midnight rollover reconciliation.

## 4. Approaches Considered

### Approach 1 (Selected): `checkpointEdition: 4` Unified Compact Receipt Validation + 7-Frame / 8-Card Table
- **How it works:** Preserve `checkpointEdition` 1–3 rules untouched for legacy runs, and route all `checkpointEdition: 4` checkpoint completions (all 15 kinds, including `lemon` and `street`) through the atomic `finishCheckpoint` + `checkpointReceipts` transaction. For `checkpointEdition == 4`, Firestore Rules validate server-anchored `StartedAt`, bounded `cpDuration(kind)` / minimum elapsed time, bounded integer `Score` (`0..cpMaxScore(kind)`), one-time receipt creation, exact `cpCash` delta, and deterministic `cpOwnedUnlock(kind, score)` membership—omitting bulky client event-array AST trees on the run document for edition 4.
- **Pros:** Keeps Firestore compiled size tiny (adds <3 KB source, minimal AST growth), unifies `lemon` and `street` into the wallet collectible pipeline so they can unlock `frame-lemon` and `card-street-sign`, and isolates edition 4 difficulty tuning cleanly from editions 1–3.
- **Cons:** Edition 4 branches cleanly on `checkpointEdition >= 4` in `checkpoint-bonus.js`, `game.js`, and `checkpoint-rules.mjs`.

### Approach 2 (Rejected): Extend Wave 1/2 Per-Event `.concat()` Replay Trees in Firestore Rules
- **Why rejected:** Adding 5 more event-array generators plus second-set thresholds for rebalanced games would push compiled Firestore rules past the 256 KB limit and tightly couple UI tuning to rule AST generation.

## 5. Detailed Design (User-Confirmed Decisions + Builder Specifications)

### 5.1 Pool Rotation (`checkpointEdition: 4`)
- `CHECKPOINT_KINDS` (15 items, indices `0..14`):
  `['lemon','street','bun','tram','fish','scale','dimsum','chop','beat','dragon','lion','rainbow','ferry','wok','fencing']`
- New daily runs set `checkpointEdition: 4` (both Round 1 and Round 2).
- `checkpointPick(run, index)`: for `checkpointEdition >= 4`, `size = 15`, `first = seed % 15`, `second = (first + 1 + Math.floor(seed / 15) % 14) % 15` (210 ordered distinct pairs).
- Random lifeline restoration (`restoredLife`) divisor uses `210` when `checkpointEdition >= 4`, supporting `tram`, `scale`, `beat`, `rainbow`, and `wok` (still capped at **once per run** via `checkpointRestoredLife`).

### 5.2 Five New Mini-Games & Plan A Rewards

1. **`lion` — 舞獅「梅花樁採青」（蓄力跳躍，10s）**
   - **Gameplay:** Illustrated lion dancer hops across 4 plum-blossom poles of varying heights/gaps toward hanging lettuce (`青`). Hold pointer/Space/Enter to charge jump power (live power bar + landing preview indicator on the next pole), release to leap. Over/under-charging drops the lion briefly (`450ms` recovery) back onto the current pole rather than ending the attempt, keeping it playful.
   - **Scoring (`0..4` poles cleared):**
     - Win threshold: **`score >= 3`** clears (reaches the lettuce zone) -> triggers **「好意頭加碼」**.
     - Collectible threshold: **`score === 4`** (perfect 4-pole採青) -> unlocks card `card-lion-dance`（「醒獅梅花樁採青」）.
   - **Plan A Reward:** Sets `lionBonusFrom = o.index + 1`. On the next 2 questions (`index` in `[lionBonusFrom, lionBonusFrom + 1]`), each **correct** answer credits **+$6,000** directly to `wallet.bonus` (`lionCash` on run, max `$12,000` per run) via the existing `chopAnswerReceipts` atomic answer-credit pipeline (generalized to support `chop` `$4,000` and `lion` `$6,000`, or both if earned at Q5 and Q10 since Q5 covers `index 5..6` and Q10 covers `index 10..11`—zero overlap!). Wrong/timeout forfeits that question's perk; Double mode does not multiply or confiscate already-credited wallet bonus.

2. **`rainbow` — 懷舊「掟彩虹／掟階磚」（力道滑動，10s）**
   - **Gameplay:** Overhead illustrated classic amusement-park tile board with Green (outer), Blue (mid), Yellow (inner), and Red (center star) zones separated by dark boundary lines. Player gets **3 tokens**. Drag upward / flick pointer (or hold-and-release Space/Enter with oscillating aim/power bar) to toss each token. Live aim guide shows trajectory preview. Forgiving token radius checks whether the resting disc stays clear of grid lines.
   - **Scoring (`0..3`, best tier hit across 3 tokens: `0` = miss/on-line, `1` = green/blue clean, `2` = yellow clean, `3` = red bullseye clean):**
     - Win threshold: **`score >= 1`** (at least 1 clean tile landing) -> **$8,000** checkpoint cash + **restore 1 random used classic lifeline** (if any used and `checkpointRestoredLife` unused).
     - Collectible threshold: **`score >= 2`** (clean Yellow or Red landing) -> unlocks avatar frame `frame-rainbow`（「荔園彩虹代幣」）.

3. **`ferry` — 天星小輪「維港拋纜泊岸」（物理瞄準，10s）**
   - **Gameplay:** Illustrated Star Ferry gently sways left-right at Central/TST pier while a clear wind-vane badge (`微風偏左 / 無風 / 微風偏右`) and aim-assist arc show wind drift. Player has **3 rope throws** (upward swipe or button/Space/Enter when aligned) to loop the mooring bollard on the pier.
   - **Scoring (`0..2`: `0` = miss, `1` = moored within 2–3 throws, `2` = first-throw bullseye mooring):**
     - Win threshold: **`score >= 1`** -> grants **「維穩免死金牌」** (`ferryShieldFor = o.index + 1`).
     - Collectible threshold: **`score === 2`** -> unlocks card `card-star-ferry`（「天星維港泊岸」）.
   - **Plan A Reward (`ferryShieldFrom`):** Sets `ferryShieldFrom = o.index + 1`. Active in **normal mode only** (`run.doubleMode !== true`) for the remainder of the round (`run.index >= run.ferryShieldFrom`). Because checkpoints happen at Q5 (`$8,000` = insurance floor) and Q10 (`$60,000` = insurance floor), applying a 50% shield only on Q6 or Q11 would never exceed the existing insurance floor; keeping the shield armed until the player's next wrong answer in normal mode makes it genuinely protective on Q8–Q10 and Q13–Q15. To preserve **Plan A leaderboard purity**, ranked `run.payout` on a wrong answer stays `floorPrize(run.correct)`, while the shield's saved difference `Math.max(0, Math.floor(earned(run.correct) / 2) - floorPrize(run.correct))` is credited atomically into unranked spendable `profile.dailyRewardTotal` during `settleDailyRound` (`extraRewards` in `firestore.rules`), so the player's total take-home equals `Math.max(floorPrize, Math.floor(earned / 2))` without distorting leaderboard rankings or `bestPrize` titles. In Double mode (`doubleMode === true`), the shield is inactive (`$0` saved, noted in UI).

4. **`wok` — 大牌檔「猛火拋鑊氣」（滑動控溫，10s）**
   - **Gameplay:** Illustrated dai pai dong chef tossing beef ho fun (`乾炒牛河`). Heat naturally cools at a steady rate; vertical swipes or tapping the「拋鑊」button / Space / Up-Down arrows adds controlled heat bursts (tapping too furiously above 88% spills noodles briefly and vents heat back to 75% instead of instant game-over). Keep the thermometer inside the wide golden **「鑊氣十足」zone (`35..82`)**.
   - **Scoring (`0..10`, integer seconds accumulated inside golden zone, `Math.floor(goldenMs / 1000)`):**
     - Win threshold: **`score >= 5`** (5.0s+ in golden zone out of 10s) -> **`wokTimeFor = o.index + 1`** (**+8s** automatically added to the immediately next question, halved in Double mode, sharing the automatic next-question `+8s` slot with `fishTimeFor` so max automatic next-question boost remains `+8s`) + **restore 1 random used classic lifeline** (shared once-per-run cap).
     - Collectible threshold: **`score >= 7`** (7.0s+ golden wok-hei) -> unlocks avatar frame `frame-wok`（「大牌檔金鑊氣」）.

5. **`fencing` — 劍擊場「黃金一劍反擊」（極限反應，max 8s）**
   - **Gameplay:** Two foil fencers en garde. After a seeded `1.8s–4.2s` tension wait, a bright gold flash +「對手露空檔！刺！」cue triggers. Player taps screen/button/Space/Enter to lunge. Up to **2 bouts** within `8s`: an early false-start (`偷步`) or slow lunge (`> 450ms`) on Bout 1 calls「重新交鋒！」and resets once for Bout 2 so a single slip doesn't ruin the fun.
   - **Scoring (`0..2`: `0` = no valid hit, `1` = hit within `351..450ms`, `2` = golden counter-lunge within `<= 350ms`):**
     - Win threshold: **`score >= 1`** -> **$8,000** checkpoint cash + unlocks the **「黃金一劍 +15 秒」reserve button** (`fencingTimeFor`, usable once on **Q13–Q15**, `index` in `12..14`, via `#bonus-fencing-time` / `bonus-use` kind `'fencing-time'`, adding `+15,000ms` before Double mode's `/2` divisor = `+7.5s` in Double mode). **Builder Call:** Manual time boosts (`lemon` `bonus-time` and `fencing` `fencing-time`) are mutually exclusive on the same question (max 1 manual time boost per question, matching `remove` vs `50:50`), and `questionLimit(run)` in `src/game.js` removes the old `18000ms` clamp so client and `dailyCap(r)` in `firestore.rules` match identically.
     - Collectible threshold: **`score === 2`** (`<= 350ms` golden strike) -> unlocks avatar frame `frame-fencing`（「維港金劍榮耀」）.

### 5.3 All 15 Mini-Game Collectibles (7 Frames + 8 Cards)

All 15 items are `rewardOnly: true`, stored in `hkm_wallets/{uid}.owned`, excluded from paid shop purchase, gacha decks, marketplace trading, and legend-ticket card counts.

#### Avatar Frames (7 total, rendered in `個人造型` -> `頭像框` & `publicStyles`)
1. `bun`: `frame-bun` — **長洲平安包**（既有；edition 4 門檻：`bunScore >= 26`；edition 2–3 維持 `>= 27`）
2. `lemon`: `frame-lemon` — **冰室凍檸片**（edition 4 `lemonScore >= 36` 下解鎖）
3. `scale`: `frame-scale` — **懷舊磅重盤**（edition 4 指針誤差 `<= 8°` 即 `scaleScore === 2` 解鎖）
4. `beat`: `frame-beat` — **鵝頸橋吉慶鑼**（edition 4 `beatScore >= 7` 且零誤打貴人解鎖）
5. `rainbow`: `frame-rainbow` — **荔園彩虹代幣**（`rainbowScore >= 2` 命中黃／紅區解鎖）
6. `wok`: `frame-wok` — **大牌檔金鑊氣**（`wokScore >= 7` 累積 7 秒鑊氣解鎖）
7. `fencing`: `frame-fencing` — **香江金劍榮耀**（`fencingScore === 2` 即 0.35 秒內一劍封喉解鎖）

#### Checkpoint Illustrated Cards (8 total, rendered in `我的卡冊` -> `快閃限定圖鑑` with original SVG/WebP Hong Kong comic illustrations)
1. `dragon`: `card-fire-dragon` — **香港非物質文化遺產・大坑舞火龍**（既有；edition 4 `dragonScore >= 11` 解鎖；edition 3 維持 `=== 12`）
2. `street`: `card-street-sign` — **街角藍白路牌**（edition 4 揀齊 4 張真貨且於 8 秒內交卷 `streetScore === 2` 解鎖）
3. `tram`: `card-tram-switch` — **叮叮雙軌轉轍**（`tramScore === 3` 三班全中解鎖）
4. `fish`: `card-curry-fishball` — **街頭咖喱魚蛋檔**（edition 4 `fishScore >= 10` 解鎖）
5. `dimsum`: `card-dimsum-cage` — **茶樓竹籠點心山**（edition 4 `dimsumScore >= 6` 解鎖）
6. `chop`: `card-siu-mei` — **燒味明檔斬料**（edition 4 `chopScore >= 6` 解鎖）
7. `lion`: `card-lion-dance` — **醒獅梅花樁採青**（`lionScore === 4` 四樁完美採青解鎖）
8. `ferry`: `card-star-ferry` — **天星維港泊岸**（`ferryScore === 2` 首拋套中繫船柱解鎖）

### 5.4 Fun & Difficulty Overhaul Across Existing 10 Games (`checkpointEdition: 4`)

Applied when `run.checkpointEdition >= 4` (editions 1–3 keep legacy rules/constants for test & replay fidelity):

| Game | Pain Point Today | Edition 4 Fun & Accessibility Improvement |
|---|---|---|
| `lemon` (篤檸檬) | 40 / 60 taps in 10s (6 taps/s) is tiring | Lower to **22 taps** (+5s) / **36 taps** (+10s & `frame-lemon`); add juicy splash combo text (`爽！` / `爆汁！`) |
| `street` (街牌搜查) | 10s to read prompt + 6 names + click submit feels rushed | Extend to **12s**; clearer selected checkmarks; `streetScore`: `0` fail, `1` all 4 right (`刪錯項`), `2` all 4 right within 8s (`+ card-street-sign`) |
| `bun` (搶包山) | +1 height/tap needs 90 taps; 750ms obstacle warning + 1s stun | **+2 height per climb** (45 taps reaches top!), 1200ms obstacle warning, 550ms stun; tiers `1/3/9` cap 39 pts (`$200`/pt), `>= 26` pts unlocks `frame-bun` |
| `tram` (撥道岔) | Must get 3/3 or win $0 | **2/3** correct departures wins `$8,000` + lifeline restore; **3/3** also unlocks `card-tram-switch` |
| `fish` (篤魚蛋) | Needs 12/16 fish, 1s spice stun | **8 fish** wins `$8,000` + next-Q `+8s`; **10+ fish** unlocks `card-curry-fishball`; spice stun halved to `500ms`; fish stay surfaced `1500ms` |
| `scale` (磅重機) | Fast 3s sweep, narrow `±12°` | Slower `4.5s` sweep, wider **`±18°`** win zone (`scaleScore >= 1` -> `$8,000` + lifeline restore), **`±8°`** bullseye (`scaleScore === 2` -> `frame-scale`) |
| `dimsum` (疊籠仔) | Balance `> 22` collapses to 0; needs 6/8 | Catch width `±30`, balance limit `±38`; tipping stops catching instead of wiping already-stacked layers; **5 layers** wins `$8,000` + remove-wrong, **6+ layers** unlocks `card-dimsum-cage` |
| `chop` (斬料) | Fast `1s` blade cycle, narrow `±9`, must hit 7/7 | Slower `1.6s` blade cycle, wider **`±15`** guide zone; **5/7** accurate cuts wins `$8,000` + next-2-Q `+$4,000`, **6+/7** unlocks `card-siu-mei` |
| `beat` (打小人) | Tight `±180ms` beat window, must hit 8/8 | Wider **`±320ms`** rhythm window + clearer beat pulse; **6/8** villains (0 patron hits) wins `$8,000` + lifeline restore, **7+/8** unlocks `frame-beat` |
| `dragon` (舞火龍) | 12 small targets in 8s | Extend to **10s**, larger tap hitboxes + Spacebar quick-place; **9/12** wins `$8,000`, **11+/12** unlocks `card-fire-dragon` |

### 5.5 Daily Checkpoint Cash Cap & Firestore Rules Budget
- Direct checkpoint mini-game cash (`cpV4Cash`): `$8,000` on win for `tram`, `fish`, `scale`, `dimsum`, `chop`, `beat`, `dragon`, `rainbow`, and `fencing`; `score * $200` (up to `$7,800`) for `bun`; and `$0` direct cash for perk-only games (`lemon`, `street`, `lion`, `ferry`, `wok`, matching their specified perk rewards). Round cap remains **$16,000** across the two checkpoints (`checkpointCash`).
- Subsequent-question answer bonuses (`chop` `$4,000` x 2 = `$8,000`; `lion` `$6,000` x 2 = `$12,000`) use `chopAnswerReceipts` (extending allowed receipt amount to `4000` when `chop` is active on `o.index` and `6000` when `lion` is active on `o.index`; their 2-question windows `[5,6]` and `[10,11]` never overlap).
- In `checkpoint-rules.mjs` & `generate-rules.mjs`:
  - Editions 2–3 keep existing `cpNew` / `cpEvidence` unchanged.
  - Edition 4 (`o.get('checkpointEdition', 1) == 4`) uses a single compact `cpV4(r, o, kind)` + `cpV4Wallet` / `cpV4Receipt` branch that checks `kind` in the 15-kind CSV list, `StartedAt` timestamp & duration bounds, integer `Score` bounds, perk markers (`fishTimeFor`, `wokTimeFor`, `ferryShieldFrom`, `chopBonusFrom`, `lionBonusFrom`, `checkpointRestoredLife`), `cpV4Cash(kind, score)`, and `cpV4Unlock(kind, score)` without embedding any `.concat()` event-replay arrays in Firestore Rules.

## 6. What Is Left to the Builder
- Exact SVG artwork paths/markup for the 6 new avatar frames (`frame-lemon`, `frame-scale`, `frame-beat`, `frame-rainbow`, `frame-wok`, `frame-fencing`) and 7 new checkpoint cards (`card-street-sign`, `card-tram-switch`, `card-curry-fishball`, `card-dimsum-cage`, `card-siu-mei`, `card-lion-dance`, `card-star-ferry`), matching the comic aesthetic and file-size efficiency of existing SVGs.
- Exact physics curves, animation keyframes, sound/aria announcements, and responsive layout polish inside `.bonus-screen-inner` for 320px–1280px viewports.
- Test coverage across unit tests (`node --test`), Firestore rules compilation/size & emulator checks, and site build/SEO checks.
