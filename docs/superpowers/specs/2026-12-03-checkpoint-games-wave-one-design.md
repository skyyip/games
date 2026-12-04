# Checkpoint mini-games: first wave

Status: approved by user on2026-12-03 (yes). Proceed with implementation locally.

## Intent and scope

Add four approved games: Cheung Chau bun climbing, tram switching, curry fishball picking and nostalgic weighing-machine needle timing. Extend existing daily-challenge checkpoint games; retain lemon and genuine-street games. Retry, weekend and rooms remain outside checkpoint scope. Preserve normal prize ladder, safety nets, Double or Nothing rules, attendance and existing collectibles.

## Approaches

The user selected the recommended first wave of four games from the larger proposal. Extend the existing checkpoint system with one six-game pool rather than a separate arcade or replacing the existing two games. This preserves the two brief breaks per daily round. A separate arcade would change scope and permit repeat farming; replacing existing games would remove established rewards.

## Proposed rules for approval

- After correct answers at questions5 and10, offer one random game from six. Two picks differ. Persist picks per authenticated player and day; refresh or another device cannot redraw. Opening instructions starts no timer. Skip consumes the offered checkpoint with no reward. No extra checkpoint when replaying UI.
- Existing rounds without a new checkpoint edition retain their existing fixed lemon/street behavior. New rounds use the new pool. Old rules remain valid; existing question order does not change.
- Bun climbing:10 seconds, three lanes. Tap climb; swipe left/right or use lane buttons to dodge. Space climbs and arrow keys change lanes. A hit loses4 height and1 second of input, without resetting the clock. Every10 valid climb taps reaches a tier worth1,3,9 points, repeating three tiers then ending at the tower top; max39 points. Maximum10 climb taps/second accepted. All obstacles have a visible warning and a safe lane. Each point grants$200, capped$7,800. Earn27 points in one attempt to unlock a permanent, non-tradeable “長洲平安包” avatar frame. Label points as game scoring, not official competition rules.
- Tram:10 seconds, three departures with at least2 seconds to react each. Toggle a clearly marked Y junction to match the requested terminal. Labels and arrows supplement color. All3 correct grants$8,000 and restores one randomly selected used classic lifeline.
- Fishballs:10 seconds, tap12 surfaced fishballs; peppers/star anise impose1 second of input lock. At least16 valid, non-overlapping fishball opportunities appear; controls have generous hit areas. Success grants$8,000 and automatically adds8 seconds to the immediately following question (question6 or11), not a frozen timer.
- Weighing machine:6 seconds, one press locks needle. Target and acceptable sector are visible before play. Land within a +/-12-degree sector to earn$8,000 and restore one randomly selected used classic lifeline. No second attempt after a miss.
- Every new game uses the same seed and deterministic event schedule on replay; store terminal result once. Switching tab or closing the game does not pause the clock. Reload of a started attempt cannot restart it; safely resume the elapsed attempt when possible or record no award if no replayable events exist. Synchronization failures retain a pending attempt and retry the same receipt, not a fresh game.
- Cash is separate wallet income, never added to main prize, bestPrize or ranking scores. It survives later wrong answers, timeout or walking away, including Double failure. At most two checkpoint cash receipts/day, combined cap$16,000. Failed games grant no cash, except buns pay their earned points. No reward is spendable until its transaction succeeds; local play can show pending rewards.
- At most one classic-lifeline restoration per daily round across tram/scale. Choose uniformly from used50:50, phone and audience. Mark the restoration consumed only if a lifeline was restored. If none is eligible, retain the game's$8,000 but grant no substitute. After restoration, existing same-question mutual exclusion with single-wrong-option removal still applies; do not restore a life already applied to the immediately next question.
- Fishball8-second bonus stacks with an earned lemon bonus only if the player uses it on that next question. Total new/legacy extra time capped18 seconds before the Double divisor. Double questions11–15 halve base plus bonuses, exactly as current lemon behavior. Countdown warning continues using existing5-second Double /10-second normal threshold.
- Street removal earned at question5 is held for questions11–15, as existing rules require. Lemon bonuses earned at either checkpoint retain the existing once-per-round use window from question6 onwards. A skipped/failed game does not consume another earned bonus.
- Show instructions, running progress, final score, exact reward and claim status. Keep both checkpoint action buttons, existing modal scroll behavior and focus restoration. Use bounded animation, reduced-motion support, keyboard and pointer controls. Do not rely on sound/color alone.

## Implementation constraints

Reuse daily game transitions and checkpoint modal; put four new gameplay engines in focused modules, with deterministic clocks/events separate from rendering. Add only the necessary checkpoint edition, result, restoration and time fields. Reuse existing wallet ledger and avatar-frame ownership/equip UI.

Firestore must authorize checkpoint availability, single claim, score ranges, reward arithmetic, lifeline eligibility, frame unlock and wallet receipt atomically. Validate bounded event timestamps and deterministic gameplay where practical. A client-only game cannot prove physical human interaction; do not claim bot-proof validation. No permissive fallback if Firestore rules fail to deploy. Deploy matching rules before enabling new-edition rounds in the published website.

## Acceptance and verification

All four games render and play on320px phone, desktop mouse and keyboard. Each has deterministic win/fail fixtures and boundary tests. Verify two distinct offers, skip, old rounds, duplicate claims, refresh/device continuity, interrupted synchronization, Double half-time,18-second cap, street/50:50 conflict and no-eligible-lifeline fallback. Emulator tests reject forged rewards and duplicate receipts; game tests check win/fail transitions and actual wallet/title effects. Production build and targeted browser flows pass. Keep work local until user requests push.

## Builder calls and open decision

All numeric thresholds, exact reward accounting, existing-game retention and daily-only scope above are proposed implementation calls, not prior user approvals. User must approve this design before coding; adjust any requested terms in this document first.

## Builder check

Independent read-only builder check completed: nothing important left. Numeric thresholds and accounting choices remain proposals pending user approval.

## Final implementation notes

The implementation stores canonical score-equivalent event receipts after evaluating raw input, allowing deterministic achievable-score validation inside Firestore's expression budget; these receipts do not preserve original physical inputs. The server anchors checkpoint clocks; the UI advances monotonically. Receipt keys use original attempt positions across retries. Started unresolved checkpoints block advancement; timely results may reconcile after midnight before main settlement. New games reserve their full10seconds (scale6seconds) before the Hong Kong day boundary; otherwise instructions offer skip without starting. Existing-round compatibility and once-per-round lifeline exclusions remain.
