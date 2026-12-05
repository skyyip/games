# Firestore shared dictionary compression

Goal: reduce compiled expansion while preserving all questions, historical orderings and authorization conditions. The production compiled-executable ceiling is 256,000 bytes; source size is a different measurement.

Changes:
- Keep all 1,201 regular question/answer pairs in the existing shared progression dictionary.
- Encode historical tier pools as numeric references. Daily legacy questions and legacy retries use the same pool and decoder instead of duplicating both IDs and answers.
- Pack eligible flat ASCII string lists of two or more items into equivalent CSV splits. Protected strings/comments, mixed-type lists and values with commas or escapes remain untouched.
- Replace obsolete raw-format assertions with decoded dictionary integrity checks. Exclude unsupported legacy editions of new room topics from the probe, consistent with their creation rules.

Verification:
- Source: 159,542 -> 145,994 bytes (13,548 bytes removed).
- 272 unit checks; 68 arcade SDK checks; 366 daily permission checks; 3,367 two-round checks; 1,060 session question/forgery checks; 121 checkpoint checks passed. Market summary/privacy/pagination rules checks passed.
- Independent review verified all dictionary entries and legacy pool mappings and confirmed equivalent remaining rule conditions after normalizing list representations.
- Local emulator compiler: no compilation issues. Diagnostic AST without source positions is 247,480 bytes, versus 248,337 for the previously deployed compact baseline. This AST is NOT Google's deployed executable and is not proof of the production size limit.

Delivery: committed locally. No production login is available, so the exact Google executable size and deployment acceptance require authenticated Firebase saving/deployment. No GitHub push or production deployment performed in this task. Game code, question bank and indexes are unchanged.
