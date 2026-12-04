# Game Controls and Live Prize Refresh

**Goal:** Apply requested typography, Double entrance motion, daily/retry control parity, live paid-mode prize displays and refresh labels.
**Architecture:** Keep existing authoritative answer/exit/recovery flows. Share action layout classes with retry controls and compute displayed session prizes locally from existing economic helpers.
**Scope:** Frontend only, isolated worktree based on1a0d67df. Keep local; no push/deployment.

## Requirements and implementation calls

- Attendance extra message font +20%; Double title -15%, body +10%, both decision buttons +15% relative to current computed sizes at each breakpoint.
- Double modal plays one surprise entrance per opening; respect reduced-motion and existing gentle setting.
- Daily no-selection/selected labels become 選一個答案/確定答案; no extra answer confirmation. Share retry action styles/layout; walk opens a confirmation, then settles daily money through existing logic. Hide both daily answer actions outside playing, like retry. Preserve busy/pending/started-checkpoint guards.
- Retry displays accumulated ladder money; wrong reveal displays its insurance payout. Weekend uses existing practiceReward(correct,alreadyEarnedForRunDay), respecting50000/round and200000/day. Label pending settlement clearly. Room games keep their score/pool UI.
- Rename reconnect controls to 重新整理; increase their previous computed fonts15%. Refresh continues authoritative recovery (and preserves progress), not a fresh game or indiscriminate browser reload.

## Tasks

- [x] Record responsive font/action baselines and write failing live-prize unit tests.
- [x] Implement pure liveSessionPrize(run,wallet), plus retry/weekend live display; test0/correct/insurance/caps/finished/room cases.
- [x] Update daily labels/controls and refresh messages; keep existing transactions and confirmation guards.
- [x] Apply scoped typography, shared control CSS and Double motion with opt-outs; cache new module/version.
- [x] Verify font ratios, daily/retry visual parity and actions, live prizes and refresh through browser fixtures at320/390/812landscape/1280. Full unit suite/build.
- [x] Independent review, focused fixes if needed; local commit and report.

## Verification

- Baseline: 260 unit tests passed. New live-prize tests failed before the module was added; all 263 unit tests now pass.
- Production build: 29 pages, release `8826488a7c16c2c0`.
- Browser fixture: 124 checks passed at 320/390/812 landscape/1280 widths. Compared computed daily/retry styles, button rows, exact font ratios, normal/reduced/gentle modal animation, live ladder/capped weekend prizes, refresh after wallet changes, walk settlement and recovery of an answer whose response was lost.
- Inspected mobile daily/retry, mobile Double modal and desktop retry screenshots.
- Independent review found the mobile minimum-width specificity mismatch; shared mobile controls now use zero minimum width, verified in computed styles and same-row bounds. No other blocking findings.
- Room answer actions retain their previous layout; Firestore rules and authoritative payout logic are unchanged.
- `git diff --check` passes. Local commit only; no push or deployment.
