# City Detail Question Expansion Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans for integration, with independent content-drafting agents. Preserve ownership boundaries.

**Goal:** Add45 text questions and31 four-option picture packs matching the seven requested counts.

**Architecture:** New data-only src/city-detail-questions.js and src/city-detail-visuals.js export CITY_DETAIL_QUESTIONS and CITY_DETAIL_VISUALS. Register through existing regular/featured banks, increment feature edition19, keep rare formats at the end of the photo pool, and regenerate Firestore maps.

**Tech Stack:** Existing JavaScript modules/node:test, image_gen, WebP asset preparation, Firebase emulator and Playwright.

**Spec:** ../specs/2026-12-03-city-detail-expansion-design.md

## Global Constraints

- Exactly15 sayings,15 reverse,15 paired clues;10 three-true-one-false,6 twins,5 glitches,10 Hong Kong photo-detail packs.
-124 complete-frame WebP choices; unique stable IDs; precise prompts and sources; one answer per question.
- Daily exactly two photo questions; rare photo formats remain occasional; paired clues in high-prize questions.
- Preserve previous content and the local progressive-music commit. No publishing or unrelated UI/economy changes.

## Review Focus

- A plausible alternative interpretation must not make a distractor correct.
- The generated feature must match the canonical answer and remain visible on mobile.
- Daily/game/Firestore answer maps must resolve the same new ID at every tested position.
- Repeated concepts and overwritten image paths must be rejected.
- The enlarged rare-photo pool must retain occasional appearances without starving new content.

### Task1: Content and image assets

Files: src/city-detail-{questions,visuals}.js; assets/find-hk-city-*.webp; tests/city-detail-expansion.test.js.

- [x] Add failing tests against current registered banks for45 new text records and31 image packs.
- [x] Draft and verify the text and visual concepts independently, then check duplicates and facts.
- [x] Generate matched four-option scenes through image_gen; inspect every feature, correct generation mismatches, and prepare complete-frame600×400 WebP assets.
- [x] Write the two data modules with descriptions and canonical answer order.

### Task2: Registration and rule parity

Files: src/{questions,daily-feature-questions}.js, scripts/generate-rules.mjs, firestore.rules, sw.js and affected count tests; new scripts/city-detail-firestore-check.mjs.

- [x] Register regular data and edition19 photos; rareCount40; increment source cache.
- [x] Update only affected inventory expectations, then run the new tests and full unit suite to green.
- [x] Regenerate Firestore rules and verify every new question using production transitions in the demo emulator; reject forged question IDs.

### Task3: Full rendering and review

Files: validation scripts/documentation as needed.

- [x] Verify all45 text questions and124 choice images through real daily rounds; inspect mobile and desktop frames, polarity, answer shuffle and explanations.
- [x] Run production build, permissions/SEO and rules generation checks.
- [x] Perform independent content/code review; address significant findings with focused checks.
- [x] Record counts and verification. Keep work local until the user requests publication.

### User steering: typography and board status

Files: mobile.css, src/app.js, src/arcade-ui.js.

- [x] Measure existing computed fonts on320/390/812landscape/1280viewports; apply exact10%/15%/5% increases, including next-question bonus state.
- [x] Preserve the established equal daily answer/walk font rule; apply confirm sizing to arcade answer controls through one dedicated class.
- [x] Remove only the populated-board success sentence, preserving loading/empty/error messages.
- [x] Verify all28 before/after font ratios; include actual attendance/board flows in final browser checks.

## Verification result

Completed45 text questions and31 four-choice photo packs (124 WebPs). Unit suite:218 passed. Firestore Emulator:380 new-bank checks +376 core checks +192 Double checks =948. Production-browser checks:531 passed, including all new questions at mobile/desktop sizes and actual attendance/leaderboard flows. All28 requested font ratios passed;320px daily confirmation label remains on one line. Production build2420e7d0d5bcd952, permissions, SEO and generated-rules consistency checks passed. Independent review findings corrected in one focused pass; no deferred findings. Kept local; no push or Firebase deployment.
