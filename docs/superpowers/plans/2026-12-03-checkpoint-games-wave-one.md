# First-Wave Checkpoint Games Implementation Plan

> **For agentic workers:** Use executing-plans for integration, with independent gameplay/UI and daily-rewards/rules workers. Preserve file ownership and shared interfaces below.

**Goal:** Ship four approved checkpoint games with persistent rotation, rewards, an unlockable bun frame and matching Firestore authorization.
**Architecture:** Extend existing daily checkpoint transitions, retain legacy fixed games for existing rounds, and isolate deterministic gameplay from modal rendering. Wallet receipts make reward claims idempotent and separate from rankings.
**Tech Stack:** JavaScript, node:test, existing DOM/CSS, Firebase transactions, Firestore Emulator, Playwright.
**Spec:** ../specs/2026-12-03-checkpoint-games-wave-one-design.md (approved by user: yes,2026-12-03).

## Global Constraints

- Daily-only, two distinct picks from lemon/street/bun/tram/fish/scale after questions5/10; old rounds retain fixed picks.
- Bun10s,1/3/9 tiers repeated three times,200 per point,max7800,frame at27. Tram10s,3 correct,8000+life. Fish10s,12 catches,8000+next8s. Scale6s,one +/-12-degree lock,8000+life.
- Cash survives later failure; no leaderboard effect.16000/day cap; once/day/checkpoint receipts. One restored used classic lifeline/round. No eligible life means cash only.
- Total extra time18s before Double halving. Existing 50:50/removal exclusion remains.
- Keyboard/mouse/touch and320px support. No redraw, replay rewards or clock pausing on tab changes.
- No Firebase cloud deployment or GitHub push in this task. Matching rules must precede website activation when publishing.

## Review Focus

- Two devices or a timed-out transaction retry the same receipt without double credit.
- Closing/reloading a started game cannot restart a timer or claim an unplayed score.
- Lifeline restoration does not rewrite an answer already recorded or bypass same-question exclusions.
- Bonus cash stays separate from main prize and lifetime ranking totals, including Double failure.
- Mobile pointer gestures do not scroll the modal or duplicate synthetic clicks; reduced motion remains playable.

## Interfaces and ownership

Gameplay/UI worker owns src/checkpoint-games.js (pure simulation), src/checkpoint-bonus-ui.js, new gameplay CSS, src/app.js checkpoint labels/rendering, and gameplay tests. Rewards worker owns checkpoint-bonus.js, game.js, cloud-transition.js, cloud.js, reward/gear/cloud modules, rules generator and regenerated rules, and core/emulator tests. Root integrates HTML/CSS imports/cache/build/browser tests and reviews boundaries. Workers must not edit each other's files.

Existing action interface remains bonus-start(kind), bonus-finish(kind,score,events), bonus-use(kind); skipping advances via next and consumes the checkpoint. New kinds bun/tram/fish/scale. Persist per-kind StartedAt/Score/Events fields; use normalized millisecond timestamps in client run. checkpoint-bonus.js exports checkpointSeed(run), checkpointBonus(run), offerBonus(run), checkpointCash(run), checkpointFrame(run). New round marker checkpointEdition:2; legacy absent/1 keeps fixed picks. Pure engine exports checkpointEvaluation(kind,seed,events,elapsedMs) returning score and render state, checkpointDuration(kind). Events use {t,type,...payload}, with t milliseconds since attempt start. Workers agree payloads directly before implementing dependent checks; record any interface adjustment here.

### Task1: Gameplay and modal

- [x] Write pure-engine tests for win/fail boundaries, clocks, penalties, input spam, deterministic events and scale tolerance; run to RED.
- [x] Implement four pure simulations and interactive modal views, retaining existing lemon/street behavior; run gameplay tests GREEN.
- [x] Implement keyboard/pointer controls, instructions/results and persistent-start expiry behavior. Integrate dynamic button labels and no-scroll behavior.

### Task2: Daily transitions, reward receipts and rules

- [x] Write tests for rotation, old rounds, finish/skip/replay, cash sums, frame threshold, restored life, time cap and Double; run to RED.
- [x] Implement transitions, per-kind patches, atomic cash/frame receipts and existing gear equip support; run core tests GREEN.
- [x] Generate matching rules and emulator checks for new transitions/receipts and negative forged/duplicate/replay requests. Verify old checkpoint/core/Double transitions still work.

### Task3: Integration and verification

- [x] Integrate modal markup/styles/service-worker caching, inspect worker ownership and API consistency; record conflicts/resolution in progress ledger.
- [x] Run full unit suite, generated-rules check and production build. Exercise four actual games, cash/frame/life rewards, skip/resume, old games,320px/desktop and Double in browser fixtures.
- [x] Fresh whole-change review; address significant findings with RED→GREEN tests and one focused fix pass.
- [x] Record validation, commit scoped files, retain locally. Report any deferred issues and deployment ordering requirement.

## Completed verification and review

User approved execution on2026-12-03; integration completed2026-12-04.241 unit tests;100 checkpoint +390 core +192 Double Firestore checks;92 modal/gesture/clock/legacy/frame browser checks +26 main-app checkpoint/Double-choice checks;20 cloud adapter checks. Build7ffc763d007c5fbb,1978 files/31directories with644/755 permissions. Generated rules match the current banks; emulator compiler responds success. No Firebase deployment or GitHub push.

Independent review found six significant edge cases. One focused fix pass addressed: Q10 modal skip routes through advanceDaily; original-index receipts and pending advancement guard; timely prior-day replay before expiry with no premature settlement; independent restoration entropy; authoritative server clock with monotonic UI advancement and one timestamp per input; scoped compatibility-click suppression plus responsive touch activation. Regression tests cover each case. Also corrected legacy lemon version clocks/caps and the rules dialog as user-facing compatibility/instruction issues. Removed the now-unused checkpointResult index parameter from generated rules. No deferred findings.

Implementation calls: canonical score-equivalent receipts keep Firestore within its expression budget and do not retain the original physical event sequence or attest human input. A new10-second game (scale6seconds) cannot start without that much time remaining before the Hong Kong day boundary; skip remains available. Existing-game emulator fixtures explicitly choose edition1 for old fixed rewards; new creation uses edition2.
