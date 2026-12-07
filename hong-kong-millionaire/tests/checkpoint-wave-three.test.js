import test from 'node:test';
import assert from 'node:assert/strict';
import {WAVE_THREE_KINDS, waveThreeDuration, waveThreeEventsValid, waveThreeSchedule, waveThreeEvaluation} from '../src/checkpoint-wave-three.js';
import {checkpointDuration, checkpointEventsValid, checkpointEvaluation} from '../src/checkpoint-games.js';
import {waveTwoBlade} from '../src/checkpoint-wave-two.js';

test('all three Wave 3 games have bounded durations, deterministic schedules and score zero on empty input', () => {
  assert.deepEqual(WAVE_THREE_KINDS, ['lion', 'wok', 'fencing']);
  for (const kind of WAVE_THREE_KINDS) {
    const dur = waveThreeDuration(kind);
    assert.equal(dur, kind === 'fencing' ? 8000 : 10000);
    assert.equal(checkpointDuration(kind, 5), dur);
    assert.deepEqual(waveThreeSchedule(kind, 42, 5), waveThreeSchedule(kind, 42, 5));
    const empty = checkpointEvaluation(kind, 42, [], dur, 5);
    assert.equal(empty.valid, true);
    assert.equal(empty.score, 0, `${kind} must score 0 with no player input`);
    assert.equal(checkpointEventsValid(kind, [{t: -1, type: 'x'}], 5), false);
  }
});

test('lion tightens tolerance to +-10 power and 850ms miss lock in Edition 5 while preserving Edition 4', () => {
  const poles = waveThreeSchedule('lion', 7).poles;
  assert.equal(poles.length, 4);
  const missAndWin = [
    {t: 400, type: 'jump', power: 0}, // Miss pole 0 -> locked until 1000ms (ed4) / 1250ms (ed5)
    {t: 1100, type: 'jump', power: poles[0].power}, // Valid in ed4, ignored in ed5 lock
    {t: 1300, type: 'jump', power: poles[0].power}, // Pole 0 valid in ed5
    {t: 2000, type: 'jump', power: poles[1].power + 11}, // +11 hits in ed4 (+-13), misses in ed5 (+-10)
    {t: 2900, type: 'jump', power: poles[1].power + 9},
    {t: 3700, type: 'jump', power: poles[2].power - 9},
    {t: 4500, type: 'jump', power: poles[3].power}
  ];
  assert.equal(checkpointEvaluation('lion', 7, missAndWin, 10000, 4).score, 4);
  assert.equal(checkpointEvaluation('lion', 7, missAndWin, 10000, 5).score, 4);
  assert.equal(checkpointEvaluation('lion', 7, [{t: 400, type: 'jump', power: poles[0].power + 12}], 10000, 4).score, 1);
  assert.equal(checkpointEvaluation('lion', 7, [{t: 400, type: 'jump', power: poles[0].power + 12}], 10000, 5).score, 0);
});

test('wok tightens golden-zone band (46..74) and faster cooling in Edition 5', () => {
  const ed5Sched = waveThreeSchedule('wok', 5, 5);
  assert.equal(ed5Sched.minHeat, 46);
  assert.equal(ed5Sched.maxHeat, 74);
  // Quick warm-up then steady toss every 330ms keeps heat inside 46..74 across 10s
  const steady = [{t: 50, type: 'toss'}, {t: 150, type: 'toss'}, ...Array.from({length: 29}, (_, i) => ({t: 400 + i * 330, type: 'toss'}))];
  const great5 = checkpointEvaluation('wok', 5, steady, 10000, 5);
  assert(great5.score >= 8, `expected >=8s golden wok-hei in ed5, got ${great5.score}`);
  const spam = Array.from({length: 40}, (_, i) => ({t: i * 50, type: 'toss'}));
  const vented = checkpointEvaluation('wok', 5, spam, 10000, 5);
  assert.equal(vented.valid, true);
  assert(vented.spills >= 1);
});

test('fencing tightens golden strike to <=230ms and normal hit to <=320ms in Edition 5', () => {
  const {cues} = waveThreeSchedule('fencing', 23);
  assert.equal(checkpointEvaluation('fencing', 23, [{t: cues[0] + 220, type: 'lunge'}], 8000, 5).score, 2);
  assert.equal(checkpointEvaluation('fencing', 23, [{t: cues[0] + 280, type: 'lunge'}], 8000, 5).score, 1);
  assert.equal(checkpointEvaluation('fencing', 23, [{t: cues[0] + 280, type: 'lunge'}], 8000, 4).score, 2);
  assert.equal(checkpointEvaluation('fencing', 23, [{t: cues[0] + 350, type: 'lunge'}], 8000, 5).score, 0);
  const recovered = checkpointEvaluation('fencing', 23, [
    {t: cues[0] - 300, type: 'lunge'},
    {t: cues[1] + 210, type: 'lunge'}
  ], 8000, 5);
  assert.equal(recovered.score, 2);
});

test('Edition 5 tightens Wave 1 and Wave 2 games while preserving Editions 3 and 4', () => {
  // Bun: ed3 1pt, ed4 13pt, ed5 drops 6 and hits more obstacles
  const climbs = Array.from({length: 15}, (_, i) => ({t: i * 110, type: 'climb'}));
  assert.equal(checkpointEvaluation('bun', 3, climbs, 2000, 3).score, 1);
  assert.equal(checkpointEvaluation('bun', 3, climbs, 2000, 4).score, 13);
  assert.equal(checkpointEvaluation('bun', 3, [], 0, 5).obstacles.length, 5);

  // Scale: ed5 tightens tolerances to +-10 deg / +-4 deg gold and speeds up needle sweep to 5400ms
  const target = checkpointEvaluation('scale', 9, [], 0, 5).targetAngle;
  const exactT5 = Math.round((target + 90) * 15);
  const offset8T5 = Math.min(2699, Math.max(0, Math.round((target + 8 + 90) * 15)));
  const offset12T5 = Math.min(2699, Math.max(0, Math.round((target + 12 + 90) * 15)));
  assert.equal(checkpointEvaluation('scale', 9, [{t: exactT5, type: 'stop'}], 6000, 5).score, 2);
  assert.equal(checkpointEvaluation('scale', 9, [{t: offset8T5, type: 'stop'}], 6000, 5).score, 1);
  assert.equal(checkpointEvaluation('scale', 9, [{t: offset12T5, type: 'stop'}], 6000, 5).score, 0);

  // Chop & Dragon: ed5 blade returns to 1000ms cycle with +-9 tol; dragon shortens to 7800ms
  assert.notEqual(waveTwoBlade(400, 4), waveTwoBlade(400, 5));
  assert.equal(checkpointDuration('dragon', 4), 8800);
  assert.equal(checkpointDuration('dragon', 5), 7800);
});

test('fencing late bout-1 lunge recovers into bout 2 instead of failing early against cue 2', () => {
  const sched = waveThreeSchedule('fencing', 101);
  const [cue1, cue2] = sched.cues;
  const lateBout1 = [{t: cue1 + 470, type: 'lunge'}];
  const mid = waveThreeEvaluation('fencing', 101, lateBout1, cue1 + 500, 5);
  assert.equal(mid.bout, 1);
  assert.equal(mid.status, 'late');
  assert.equal(mid.done, false);
  const winBout2 = waveThreeEvaluation('fencing', 101, [...lateBout1, {t: cue2 + 200, type: 'lunge'}], cue2 + 250, 5);
  assert.equal(winBout2.score, 2);
  assert.equal(winBout2.status, 'golden');
  assert.equal(winBout2.done, true);
});
