import test from 'node:test';
import assert from 'node:assert/strict';
import {WAVE_THREE_KINDS, waveThreeDuration, waveThreeEventsValid, waveThreeSchedule, waveThreeEvaluation} from '../src/checkpoint-wave-three.js';
import {checkpointDuration, checkpointEventsValid, checkpointEvaluation} from '../src/checkpoint-games.js';
import {waveTwoBlade} from '../src/checkpoint-wave-two.js';

test('all five Wave 3 games have bounded durations, deterministic schedules and score zero on empty input', () => {
  assert.deepEqual(WAVE_THREE_KINDS, ['lion', 'rainbow', 'ferry', 'wok', 'fencing']);
  for (const kind of WAVE_THREE_KINDS) {
    const dur = waveThreeDuration(kind);
    assert.equal(dur, kind === 'fencing' ? 8000 : 10000);
    assert.equal(checkpointDuration(kind, 4), dur);
    assert.deepEqual(waveThreeSchedule(kind, 42), waveThreeSchedule(kind, 42));
    const empty = checkpointEvaluation(kind, 42, [], dur, 4);
    assert.equal(empty.valid, true);
    assert.equal(empty.score, 0, `${kind} must score 0 with no player input`);
    assert.equal(checkpointEventsValid(kind, [{t: -1, type: 'x'}], 4), false);
  }
});

test('lion clears up to four poles with +-16 power tolerance and recovers on the same pole after 450ms miss', () => {
  const poles = waveThreeSchedule('lion', 7).poles;
  assert.equal(poles.length, 4);
  const missAndWin = [
    {t: 400, type: 'jump', power: 0}, // Miss pole 0 -> locked until 850ms
    {t: 600, type: 'jump', power: poles[0].power}, // Ignored during recovery
    {t: 900, type: 'jump', power: poles[0].power},
    {t: 1800, type: 'jump', power: poles[1].power + 14},
    {t: 2700, type: 'jump', power: poles[2].power - 15},
    {t: 3600, type: 'jump', power: poles[3].power}
  ];
  const mid = checkpointEvaluation('lion', 7, missAndWin.slice(0, 4), 10000, 4);
  assert.equal(mid.score, 2);
  const three = checkpointEvaluation('lion', 7, missAndWin.slice(0, 5), 10000, 4);
  assert.equal(three.score, 3);
  const full = checkpointEvaluation('lion', 7, missAndWin, 10000, 4);
  assert.equal(full.score, 4);
});

test('rainbow evaluates three token tosses across red/yellow/outer clean zones and boundary lines', () => {
  const board = waveThreeSchedule('rainbow', 19);
  const bullseye = {t: 4200, type: 'toss', x: board.cx, power: board.cy};
  const yellow = {t: 2400, type: 'toss', x: board.cx, power: Math.min(100, board.cy + 20)};
  const outer = {t: 3600, type: 'toss', x: board.cx, power: Math.min(100, board.cy + 36)};
  const onLine = {t: 1000, type: 'toss', x: board.cx, power: Math.min(100, board.cy + 13)};
  assert.equal(checkpointEvaluation('rainbow', 19, [onLine], 10000, 4).score, 0);
  assert.equal(checkpointEvaluation('rainbow', 19, [outer], 10000, 4).score, 1);
  assert.equal(checkpointEvaluation('rainbow', 19, [onLine, yellow], 10000, 4).score, 2);
  assert.equal(checkpointEvaluation('rainbow', 19, [outer, bullseye], 10000, 4).score, 3);
  assert.equal(checkpointEventsValid('rainbow', [outer, yellow, bullseye, outer], 4), false);
});

test('ferry awards score 2 on first-throw mooring and score 1 on second/third throw after wind and sway', () => {
  const s = waveThreeSchedule('ferry', 11);
  const aimAt = t => Math.max(-45, Math.min(45, s.bollard - s.wind - Math.round(Math.sin(t / 650) * 10)));
  const firstHit = checkpointEvaluation('ferry', 11, [{t: 1300, type: 'throw', angle: aimAt(1300)}], 10000, 4);
  assert.equal(firstHit.score, 2);
  assert.equal(firstHit.done, true);
  const missAngle = aimAt(1000) > 0 ? -45 : 45;
  const secondHit = checkpointEvaluation('ferry', 11, [
    {t: 1000, type: 'throw', angle: missAngle},
    {t: 2600, type: 'throw', angle: aimAt(2600)}
  ], 10000, 4);
  assert.equal(secondHit.score, 1);
});

test('wok accumulates golden-zone seconds with steady tossing and vents safely on overheat spam', () => {
  // Steady toss every 400ms keeps heat around ~60 (inside 35..82) across the full 10s
  const steady = Array.from({length: 24}, (_, i) => ({t: 200 + i * 400, type: 'toss'}));
  const great = checkpointEvaluation('wok', 5, steady, 10000, 4);
  assert(great.score >= 7, `expected >=7s golden wok-hei, got ${great.score}`);
  // Rapid overheat spam vents back to 72 without throwing or crashing
  const spam = Array.from({length: 40}, (_, i) => ({t: i * 50, type: 'toss'}));
  const vented = checkpointEvaluation('wok', 5, spam, 10000, 4);
  assert.equal(vented.valid, true);
  assert(vented.spills >= 1);
});

test('fencing allows a second bout after a false start and distinguishes <=350ms golden strike from <=450ms hit', () => {
  const {cues} = waveThreeSchedule('fencing', 23);
  const golden = checkpointEvaluation('fencing', 23, [{t: cues[0] + 280, type: 'lunge'}], 8000, 4);
  assert.equal(golden.score, 2);
  assert.equal(golden.done, true);
  const standard = checkpointEvaluation('fencing', 23, [{t: cues[0] + 410, type: 'lunge'}], 8000, 4);
  assert.equal(standard.score, 1);
  const recovered = checkpointEvaluation('fencing', 23, [
    {t: cues[0] - 300, type: 'lunge'}, // False start on Bout 1
    {t: cues[1] + 310, type: 'lunge'}  // Golden strike on Bout 2
  ], 8000, 4);
  assert.equal(recovered.score, 2);
});

test('Edition 4 rebalances existing games for fun while keeping Edition 3 behavior untouched', () => {
  // Bun: 15 climbs -> height 15 (1pt) in ed 3, height 30 (1+3+9 = 13pt) in ed 4
  const climbs = Array.from({length: 15}, (_, i) => ({t: i * 110, type: 'climb'}));
  assert.equal(checkpointEvaluation('bun', 3, climbs, 2000, 3).score, 1);
  assert.equal(checkpointEvaluation('bun', 3, climbs, 2000, 4).score, 13);

  // Scale: ed 4 widens win to +-18 deg and adds score 2 within +-8 deg; ed 3 stays 0/1 within +-12 deg
  const target3 = checkpointEvaluation('scale', 9, [], 0, 3).targetAngle;
  // In ed 4: needle(t, 4) = -90 + t * 0.04 for t <= 4500 => exact target at t = Math.round((target3 + 90) / 0.04)
  const exactT4 = Math.round((target3 + 90) / 0.04);
  const offset15T4 = Math.min(4499, Math.max(0, Math.round((target3 + 15 + 90) / 0.04)));
  assert.equal(checkpointEvaluation('scale', 9, [{t: exactT4, type: 'stop'}], 6000, 4).score, 2);
  assert.equal(checkpointEvaluation('scale', 9, [{t: offset15T4, type: 'stop'}], 6000, 4).score, 1);

  // Dimsum: tipping in ed 3 zeroes score; in ed 4 preserves already-caught layers
  const baskets = checkpointEvaluation('dimsum', 4, [], 0, 4).opportunities;
  const dimEvents = [
    {t: baskets[0].at - 20, type: 'tray', x: baskets[0].x},
    {t: baskets[1].at - 20, type: 'tray', x: Math.max(0, Math.min(100, baskets[1].x - 20))},
    {t: baskets[2].at - 20, type: 'tray', x: Math.max(0, Math.min(100, baskets[2].x - 20))}
  ];
  assert.equal(checkpointEvaluation('dimsum', 4, dimEvents, 10000, 3).score, 0);
  assert(checkpointEvaluation('dimsum', 4, dimEvents, 10000, 4).score >= 1);

  // Chop & Dragon: slower blade + wider tolerance in ed 4; 10s dragon duration in ed 4
  assert.notEqual(waveTwoBlade(400, 3), waveTwoBlade(400, 4));
  assert.equal(checkpointDuration('dragon', 3), 8000);
  assert.equal(checkpointDuration('dragon', 4), 10000);
});

test('fencing late bout-1 lunge recovers into bout 2 instead of failing early against cue 2', () => {
  const sched = waveThreeSchedule('fencing', 101);
  const [cue1, cue2] = sched.cues;
  const lateBout1 = [{t: cue1 + 470, type: 'lunge'}];
  const mid = waveThreeEvaluation('fencing', 101, lateBout1, cue1 + 500);
  assert.equal(mid.bout, 1);
  assert.equal(mid.status, 'late');
  assert.equal(mid.done, false);
  const winBout2 = waveThreeEvaluation('fencing', 101, [...lateBout1, {t: cue2 + 200, type: 'lunge'}], cue2 + 250);
  assert.equal(winBout2.score, 2);
  assert.equal(winBout2.status, 'golden');
  assert.equal(winBout2.done, true);
});
