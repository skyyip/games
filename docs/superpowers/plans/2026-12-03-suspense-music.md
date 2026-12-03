# Progressive Suspense Music Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Deliver the approved increasing quiz-show tension across all four timed challenge modes.

**Architecture:** Keep settings and feedback in showtime.js. Put the short synthesized score and voice cleanup in suspense-music.js; derive its tempo in showtime-model.js. Pass existing authoritative remaining time from the daily and arcade UI.

**Tech Stack:** JavaScript modules, Web Audio, node:test, Playwright; no dependencies or recordings.

**Spec:** ../specs/2026-12-03-suspense-music-design.md

## Global Constraints

- Normal final warning: 10,000 ms; daily Double or Nothing questions 11–15: 5,000 ms.
- Preserve sound/music/volume preferences, original deadlines and existing visual staging.
- Daily, retry, weekend and room must all use their own existing time calculation.
- Work in the existing isolated checkout; implement inline as authorized. Do not push or deploy.

## Review Focus

- Background music disabled while answer feedback remains enabled.
- Expired, revealed or finished questions cannot continue playing scheduled notes.
- Hidden-page and mute transitions cannot resume old queued notes.
- Repeated updates, delayed scheduler and mode switches cannot stack independent scores.
- Clock skew in arcade modes and bonus/double duration in daily play must affect urgency correctly.

### Task 1: Score and sound lifecycle

**Files:** Modify src/showtime-model.js and src/showtime.js; create src/suspense-music.js, tests/suspense-music.test.js and scripts/suspense-music-browser-check.mjs (all under hong-kong-millionaire).

**Interfaces:** musicProfile(run,leftMs=Infinity) returns null for inactive/expired play, otherwise {stage,bpm,urgent}. createSuspenseMusic(context,destination) returns {tick(profile,key,audioDeadline=Infinity),stop()}. installShowtime.update(run,on,leftMs) consumes the profile.

- [x] Add tests showing increasing tempo, normal 10-second and double 5-second boundaries, inactive/expired silence.
- [x] Run node --test tests/suspense-music.test.js and observe the missing feature fail.
- [x] Implement the small profile helper and scheduled original bass/motif score, with tracked-voice fade and cleanup.
- [x] Add real Web Audio browser checks for audible output, different tempos, mute/music-only toggles, hidden/paused/finished cleanup and persisted settings; observe the old implementation fail before connecting the new score.
- [x] Integrate with existing controls, then run the tests to green.

### Task 2: Mode integration and release verification

**Files:** Modify hong-kong-millionaire/src/app.js, src/arcade-ui.js and sw.js; extend the browser check with the existing room/cloud fixture.

**Interfaces:** arcade.visibleTimeLeft uses sessionRemaining(run,now()); app.tick passes it or daily remaining(run) to showtime.update.

- [x] Add browser assertions that capture actual music beat intervals across normal, double, retry, weekend and server-adjusted room countdowns; watch countdown urgency fail before wiring time.
- [x] Pass the existing clock value without introducing a second gameplay deadline and bump the source service-worker cache.
- [x] Run npm test, the focused browser suite, syntax/diff checks and production build. Expected: all pass, no page errors or audio when disabled.
- [x] Review the entire scoped diff, address significant findings with a regression test, and create a local commit. Leave publication for the user's next request.
