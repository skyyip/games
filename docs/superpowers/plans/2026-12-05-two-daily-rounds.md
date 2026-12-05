# Two official daily rounds

**Goal:** Ship the approved two-round daily challenge, reset at Hong Kong midnight.
**Architecture:** Preserve the first run's calendar-day ID; use `<day>_2` for the second. The finished first run is the authoritative daily quota/reward source. Keep both immutable result records and select each player's best result for the daily board. No separate counter collection.
**Tech:** Existing JavaScript modules, Firebase transactions and generated Firestore rules.
**Spec:** Two 15-question rounds, two visual questions each, no repeated questions between rounds. Both main payouts count toward wallet/history/season. Daily check-in and egg share daily quotas. Per the user's subsequent correction, Double eligibility and $24,000 flash cash are independent per round ($48,000 combined maximum). Existing paid extra modes remain unchanged. Refresh and concurrent devices resume the reserved run.
**Global constraints:** Preserve old active runs and IDs; keep compact rule generation; do not push or deploy during this implementation.
**Review focus:** Atomic reservation/settlement, immutable second-round eligibility, replay protection, reward caps, old profiles without new fields, leaderboard pagination and day rollover.

- [x] Add failing behavior tests for question uniqueness, quotas and leaderboard selection.
- [x] Add round IDs, second-round question selection and shared reward eligibility.
- [x] Update cloud reservation/settlement, checkpoint receipt IDs and attendance source IDs.
- [x] Enforce two-round creation and shared rewards in generated rules.
- [x] Update lobby, settlement and rules copy.
- [ ] Exercise real Firestore SDK flows, concurrent devices, replay/forgery and legacy runs.
- [ ] Run unit, rules-generation and browser verification; record limitations.
