# Checkpoint mini-games: second wave

Status: approved. User selected the four games and explicitly approved fixed chopping answer rewards and the combined$24,000 daily maximum on2026-12-04. Proceed locally without publication.

## Scope and existing behavior

Add dim-sum basket stacking, roast-meat chopping, villain-paper rhythm tapping and Tai Hang fire-dragon incense placement to the daily checkpoint pool. Preserve the completed first wave at local commitd7c91147 and existing old rounds. Retain two distinct checkpoint offers per daily round, after correct questions5/10, optional skip, shared Double-choice advancement, server-anchored monotonic clocks, original-index receipts and prior-day recovery.

New rounds will use checkpointEdition3 and ten-game rotation; absent/1 and edition2 keep their previous fixed/two-of-six offers. Independent restoration entropy must follow the new pool's90 possible ordered pairs without changing edition2's30-pair seed partition. No change to retry/weekend/rooms.

## Proposed gameplay and rewards

- Dim-sum stacking:10 seconds. Move tray left/right using touch, mouse or arrow keys to catch falling bamboo baskets. Show stack offset and balance; excessive offset collapses it. Finish with at least6 stable layers to earn$8,000 and the existing single-wrong-option benefit. The benefit remains once per round for questions11–15, shares capacity with street-game removal and cannot coexist with50:50 on the same question.
- Roast-meat chopping:10 seconds. Resolve original5-piece/8-piece inconsistency as7 accurate cuts producing8 pieces. Show next cut guide and moving blade; each tap commits one cut, preventing retry spam. All7 cuts must be within the shown tolerance. Earn the original$8,000. Subsequent-question reward is the open decision below; any extra wallet reward remains separate from ladder, insurance and ranking totals.
- Villain-paper rhythm game:10 seconds. Alternating distinct villain/benefactor papers, with wording/symbols as well as color. Tap every villain on its beat and never tap a benefactor. Success earns$8,000 and a random used classic lifeline, sharing the first-wave once-per-round restoration cap. No eligible life means cash only.
- Fire-dragon incense:8 seconds. Twelve marked positions on an illustrated dragon head; click or drag incense into each distinct position. Success earns$8,000 and a permanent non-tradeable “香港非物質文化遺產・大坑舞火龍” illustrated collectible. First successful unlock grants the card once; subsequent success retains cash and does not create duplicate cards or additional cash.

Use actual illustrated scenes and responsive state-driven animation, reduced motion, visible timing/targets and keyboard alternatives. Input windows, collision tolerances and seeded schedules are builder calls, to be tested for achievable success on320px and desktop. Do not alter neighboring styles.

## Approved economic decision

Original chopping proposal grants a15% increase on the next two correct question prizes, but does not say whether to apply this to the displayed ladder value or to the incremental gain; these differ greatly. It also conflicts with the previously approved$16,000 daily checkpoint-cash cap if both original$8,000 awards and new question bonuses are promised.

Approved replacement: on each of the next two questions, correct answer earns a separate$4,000 wallet credit, max$8,000/day from this perk. Direct checkpoint cash keeps its$16,000/day cap; combined maximum becomes$24,000/day. Wrong/timeout forfeits that question's perk, with no transfer to a later question; Double does not multiply or confiscate previously credited perk cash. User explicitly authorized this replacement and cap.

The15% multiplier is removed. Existing attendance, eggs, main prizes and other wallet income are outside this checkpoint-specific cap.

## Integration and verification targets

Extend deterministic engines, score-equivalent receipts, atomic wallet/card rewards, instruction/result UI and generated Firestore validation. Keep new collectible separate from tradable culture-card pools and existing legend-completion requirements. Verify two distinct offers from ten, edition2 continuity, shared removal/restoration limits, chopping arithmetic/once-only answer credits, duplicate reward rejection, old-day reconciliation, late-start reservation, touch gestures, clocks, body/modal scroll and reduced motion. Complete unit, emulator and browser checks with independent review. Keep changes local until a separate push request; matching rules must precede website activation.

## Builder implementation calls

Wave-two kinds: dimsum/chop/beat/dragon. Shared engine wrapper preserves the four first-wave engines unchanged. Events are bounded integer milliseconds and normalized payloads. Dim-sum has eight seeded falling opportunities, tray x0..100, six stable layers win; collapse ends eligibility. Chopping has seven committed cuts, all must match their visible guides, score7 wins and renders8 pieces. Beat has twelve timed papers, eight villains/four benefactors; all eight villains with zero patron hits wins. Dragon has twelve unique incense targets in8 seconds; score12 wins. New-game start reserves its full10seconds (dragon8seconds) before dayEnd; late reconciliation/clock behavior from first wave remains.

Card ID card-fire-dragon is a permanent wallet-owned collectible, outside purchasable gear, culture-card trade pools and legend-completion counts. Show its owned/locked state and original artwork in the collection UI. A repeated successful dragon game pays its ordinary$8,000, with no duplicate card or card-to-cash conversion.

## Final implementation notes

No-input dimsum attempts cannot receive catches, cash or removal. Beat has a preparation lead inside its10seconds; first paper starts at2000ms and the first target beat is2350ms, with650ms cadence and all12papers finishing by9800ms. Ordinary and wrong answers only read the run within their existing transaction; wallet and chopping receipts are read only when an actual positive credit is due. On short viewports, active gameplay hides the already-read introduction; instructions remain visible before starting. Old pending cloud runs bypass the current-day-only local ledger marker and retain the same server-clock recovery path. Canonical Firestore receipts remain score-equivalent evidence, not physical-input attestation.
