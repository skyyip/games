# Second-Wave Checkpoint Games Implementation Plan

> **For agentic workers:** Use executing-plans for integration and independent gameplay/UI and economy/rules workers; preserve ownership below.

**Goal:** Add four second-wave games and the approved fixed chopping answer credits.
**Architecture:** New pure wave-two engine delegates through the current checkpoint interface; edition3 selects ten games while older editions retain their pools. Atomic immutable receipts separately authorize game rewards and two possible$4,000 correct-answer boosts.
**Tech Stack:** Existing JavaScript/DOM/CSS, node:test, Firestore Emulator, Playwright, original card art.
**Spec:** ../specs/2026-12-04-checkpoint-games-wave-two-design.md (approved2026-12-04).

## Global Constraints

- Daily-only, Q5/Q10, two distinct picks from ten. Edition2 keeps6 and absent/1 keeps2 fixed games.
- Dim-sum10s/6stablelayers; chop10s/7accuratecuts=8pieces; beat10s/8villainsandzero patron hits; dragon8s/12incense targets.
- Each successful game$8,000; direct cap$16,000. Chop next TWO question positions each correct+$4,000; separate cap$8,000. Combined checkpoint-related cap$24,000. No15% multiplier.
- Cash belongs to wallet, not main prize/insurance/Double/rankings. Receipts once per checkpoint and once per boosted question.
- Shared once-per-round wrong-option removal, Q11–15, excludes same-question50:50. Shared once-per-round used-classic-life restoration, independent seed entropy across90orderedpairs.
- Dragon card permanent, once-only, nontradeable; repeat victory pays cash only. No changes to attendance, eggs, paid modes or existing culture/legend completion.
- Preserve first-wave server clocks, late-start reservations, original-index idempotency, pending guards, midnight recovery, Q10 Double choice and legacy lemon versions.
- Keep local until separate publication request. Matching rules precede website activation.

## Review Focus

- Correct answer written but response lost must not credit chopping twice; two-device transaction orderings remain safe.
- Chopping perk applies to the next two positions, not the next two eventual correct answers; wrong/walk/timeout gives no substitute.
- Street/dim-sum removal and beat/tram/scale restoration share their existing capacities and exclusions.
- Edition2 games/seed selection cannot shift when edition3 expands the pool.
- New collectible cannot be bought/traded or alter existing legend thresholds; repeated unlocks cannot award duplicate compensation.

## Interfaces and ownership

Gameplay worker owns src/checkpoint-wave-two.js, delegated wrapper additions src/checkpoint-games.js, src/checkpoint-bonus-ui.js, checkpoint-games.css and tests/checkpoint-wave-two-games.test.js. Engine exports waveTwoDuration(kind), waveTwoEventsValid(kind,events), waveTwoEvaluation(kind,seed,events,elapsedMs); wrapper keeps checkpointDuration/EventsValid/Evaluation. Event schema agreed directly before core use. Core worker owns checkpoint-bonus/receipt/cloud, game.js, cloud-transition.js, cloud.js, rule generators/rules, core/emulator tests; exports checkpointRemoval(run), checkpointCard(run), chopAnswerPrize(run), CHECKPOINT_CARD metadata. Root owns app.js, collection UI/art asset, index/cache, integration/browser tests and verification.

### Task1: Deterministic games and illustrated controls

- [x] Write failing tests and run RED for each game's win/fail, input bounds, penalties, deadlines and reproducible schedules.
- [x] Implement four focused engines and wrappers; run tests GREEN.
- [x] Build illustrated responsive scenes, pointer/touch/keyboard controls, previews/results and correct start reservations; retain first-wave UI behavior.

### Task2: Economy, pool and authorization

- [x] Write/run RED rotation/old-edition tests; add shared removal/restoration, dragon ownership and chopping next-position credit tests.
- [x] Implement edition3/new scores/canonical receipts and exact wallet math, keeping direct and answer caps separate.
- [x] Implement atomic boosted-answer receipts with original-index retries and no main prize/ranking mutation; include terminal wrong/timeout/walk behavior.
- [x] Generate rules and run emulator positives/negatives for new games, card grants, answer bonuses, replay/forgery and compatibility. Budget1000expressions per operation.

### Task3: Collection and integration

- [x] Add original dragon-card art and permanent collectible tile, no purchase/equip/trade action; owned/locked state distinct.
- [x] Wire shared removal visibility, per-answer$4,000 confirmation and wallet refresh, instruction text, cache entries and production build.
- [x] Run full unit suite, old/new SDK suites and actual browser game/collection/recovery flows at320px and desktop.
- [x] Fresh independent whole-change review; one focused RED→GREEN fix pass for significant findings; record unresolved matters explicitly.
- [x] Verify, document, commit scoped changes locally, without GitHub/Firebase publication.

## Completion and verification

Completed all four illustrated games, edition3 ten-game rotation, shared removal/restoration, permanent dragon card and two fixed chopping credits. Full unit suite260/260; Firestore Emulator121wave2+100firstwave+390core+192Double=803; browser94wave2+92firstwave+52actualapp=238; rules-generation check and emulator compilation passed. Production build64e7de7b63a75337 has1979 files/31directories with644/755 modes. No Firebase deployment or GitHub push.

Fresh independent review followed by one focused fix pass: restored the single-read ordinary answer transaction; no wallet maintenance on wrong/ordinary answers; required replayable tray input for catches; gave beat paper a ready lead; limited Rules v2 functions to10let bindings; restored prior-day pending access without writing yesterday's local ledger marker; disabled invalid pending Walk and skip wording; aligned cut marks with recorded blade position; cleared old legend-animation state for the new card. Added five RED→GREEN unit regressions and actual CDP touch tray/dragon drag, touch single-cut, keyboard, delayed-clock and320x568 control tests. Drag-end commits preserve the final tray position despite input throttling. Active wave2 instructions collapse only after start so controls fit short screens. All findings addressed; none deferred.

Builder calls: beat papers run from2000ms through9800ms (first scoring target2350ms,650ms cadence), retaining the10second total; dimsum catches require a prior tray input; canonical receipts preserve achievable score rather than physical-input history; existing edition2 pools stay six and new ones ten. These preserve approved economy and recovery semantics. Logs: /workspace/work/hkm-wave2-logs. Keep local until user requests publication; matching rules must precede website activation.
