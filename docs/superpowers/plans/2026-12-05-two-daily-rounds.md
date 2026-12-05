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
- [x] Exercise real Firestore SDK flows, concurrent devices, replay/forgery and legacy runs.
- [x] Run unit, rules-generation and browser verification; record limitations.

## Verification

- Unit suite: 268 passed, including 366-day question uniqueness, legacy editions, independent rewards, best-result ordering and learning-history deduplication.
- Real Firestore SDK/emulator: 3,367 new checks passed, including concurrent reservations and settlements, quota forgery, old profiles, overdue second rounds, independent $24,000 cash per round, immutable receipts and historical question resolution.
- Existing Firestore regression suites: 366 main checks and 121 checkpoint wave-two checks passed.
- Actual Auth/Firestore browser flows: 87 checks passed at 390px and 1280px, including reload, both Double offers, one daily check-in/egg, midnight result-offer updates, 50-player board pagination with duplicate results, and the production hashed entry.
- SDK adapter recovery suite: 20 checks / 92 transactions passed with the updated two-round history expectation.
- Generated rules match source. Production build: 29 pages, release `1283e59ab126dce6`.
- Independent read-only review found no remaining issues after fixing second-round Q1 preload and the midnight result offer.

## Delivery state

Changes committed locally. No GitHub push or production Firebase deployment performed. `firestore.indexes.json` is unchanged; deploy the updated generated `firestore.rules` with this version. Google's production compiled-size check still requires authenticated deployment; the local emulator compiles and executes the rules successfully (154,911 source bytes).
