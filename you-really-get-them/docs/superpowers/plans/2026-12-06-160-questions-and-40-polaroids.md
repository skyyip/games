# 160-Question Expansion & 40 Hand-Drawn Polaroid Illustrations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native mode selected by user) to implement this plan task-by-task.

**Goal:** Add 160 new high-deception HK/TW Traditional Chinese comedy questions (40 per bank: `BANK`, `AIR_BANK`, `MIXED_BANK`, `PICTURE_BANK`), 40 hand-drawn polaroid comic illustrations (10 × 2×2 sprite atlases), and 40 matching `COMIC_SCENES`.

**Architecture:** Isolate the 120 text questions in `src/questions-expansion-160.js` (merged in `src/questions.js`) and the 40 picture questions + 40 `COMIC_SCENES` in `src/picture-questions-pack.js` (merged in `src/picture-questions.js` and `src/comedy.js`). Store 10 optimized 2×2 sprite atlases at `assets/illustrations/picture-stories-pack-0..9.jpg`, map them explicitly in `src/app.js` (`illustration()`), and precache everything in `sw.js` (`v68`).

**Spec:** `docs/superpowers/specs/2026-12-06-160-questions-and-40-polaroids-design.md`

## Global Constraints
- Total questions: `927 + 160 = 1,087` unique `text` values.
- Non-duo answer balance: `[221, 221, 221, 221]` (144 new non-duo = `[36, 36, 36, 36]`); strictly-longest correct ratio `< 35%` both overall and within new packs.
- Every non-duo question (`884` total) has verbatim `clue` substring in `text`.
- Zero heavy Cantonese tokens (`node scripts/audit-questions.mjs --strict` exits 0).
- Every `PICTURE_BANK` `art` (`0..58`) has a valid `COMIC_SCENES[art]` entry.

---

### Task 1: Author 120 Text Questions (`src/questions-expansion-160.js`)
- Create `src/questions-expansion-160.js` exporting `EXPANSION_BANK` (5×8=40), `EXPANSION_AIR_BANK` (4×10=40), `EXPANSION_MIXED_BANK` (4×10=40), tag `'高血壓擴充彈'`.
- Merge into `BANK`, `AIR_BANK`, `MIXED_BANK` in `src/questions.js`.

### Task 2: Author 40 Picture Questions & 40 `COMIC_SCENES` (`src/picture-questions-pack.js`)
- Create `src/picture-questions-pack.js` exporting `EXTRA_PICTURE_BANK` (5×8=40, `art: 19..58`, `atlas: 'pack-0'..'pack-9'`, `slot: 0..3`) and `EXTRA_COMIC_SCENES` (`19..58`).
- Merge into `src/picture-questions.js` and `src/comedy.js`.

### Task 3: Generate 10 Hand-Drawn 2×2 Polaroid Comic Atlases
- Generate 10 hand-drawn 2×2 no-text comic grids via `image-generator` matching all 40 scenes (`pack-0..9`).
- Convert & compress via `sips -Z 1200 -s format jpeg -s formatOptions 82` to `assets/illustrations/picture-stories-pack-0..9.jpg`.

### Task 4: Wire `pack-0..9` in `src/app.js` & Precache in `sw.js`
- Add `picturePackSources` and 2×2 `columns`/`rows`/`slot` handling in `illustration()` (`src/app.js`).
- Bump `sw.js` to `you-really-get-them-v68` and add the 2 new JS files + 10 `.jpg` atlases.

### Task 5: Update Tests, Audit & Full Verification
- Update `tests/question-review.test.js`, `tests/companions.test.js`, `tests/game.test.js`, `tests/picture-questions.test.js`.
- Run `npm test`, `node scripts/audit-questions.mjs --strict`, and `node --check src/app.js`.
