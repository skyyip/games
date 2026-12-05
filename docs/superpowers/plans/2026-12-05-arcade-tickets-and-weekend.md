# Arcade purchases, weekend earnings and room setup

**Goal:** Record successful ticket purchases, apply the confirmed weekend reward schedule, and update the requested controls and room form.
**Architecture:** Keep counters in each private wallet, incremented with the existing immutable purchase receipt transaction. Keep the five-use weekend pass; remove monetary round/day caps. Preserve existing room topic orderings while adding topics from the existing question/image bank.
**Confirmed scoring:** Questions 1–10 award $5,000 each; 11–15 award $10,000 each. A perfect weekend round credits $100,000, regardless of earlier earnings that day. Retry/daily/room payouts keep their existing rules.
**Constraints:** New counters start with this version; historical receipts remain intact. No production deployment or GitHub push requested. Retain compact Firestore rules and legacy wallet/session compatibility.

- [x] Test and implement purchase counters, replay protection and weekend earnings.
- [x] Add existing-bank room topics, blank required integer entry fee and matching rules.
- [x] Apply the specified spacing, type sizes, lifeline emphasis and wording.
- [x] Verify unit, real Firestore SDK, browser layouts and production build; review the final diff.

## Verification and delivery

- 272 unit checks passed. New tests cover purchase counters, legacy wallets, rejected purchases, weekend rate boundaries, all six new topic pools and required integer fees.
- 68 real Firestore SDK checks passed: replay/concurrent purchases and forged counters, all nine current room topics, original-order all/sport/places, rejected old-order photo rooms, independent $50,000/$100,000 weekend credits above the old daily cap, and settlement replay.
- 366 existing daily Firestore checks and 12 existing ticket discount checks passed.
- 162 browser checks passed at 320×568, 390×844, 812×390 and 1280×900. Computed fonts were compared to the pre-change release for the exact requested multipliers and 5px action spacing. Blank/fractional room fees are rejected, all dropdown topics appear, and four real photos load before the room timer starts and on advancement.
- 87 real Auth/Firestore application checks, including the hashed production entry, passed against the new build.
- Independent read-only review found no remaining issues; 542 reference/resolver cases were also checked independently.
- Generated rules are 159,542 bytes after reusing packed regular-pool references for current and legacy room topics. The emulator compiles and executes them. Google's compiled-executable limit still requires authenticated production validation.

No GitHub push or Firebase production deployment performed. Deploy the new Firestore rules with the website update. Existing indexes are unchanged.
