import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, makeBoard, seededRandom, dailySettings, compareRecords, validNickname, EXTREME_ROUNDS, boardKey, isCurrentRun, nicknameKey } from '../src/game.js';
import { makeCells, inside, separatePair } from '../src/geometry.js';
test('all generators preserve count, ranges, interference and unique answers over 100 seeds', () => {
  for (let seed = 0; seed < 100; seed++) {
    const order = makeBoard('order', seededRandom(seed));
    assert.deepEqual([...order.values].sort((a,b) => a-b), Array.from({length:60},(_,i)=>i+1));
    const extreme = makeBoard('extreme', seededRandom(seed));
    assert.equal(new Set(extreme.values).size, 60);
    assert.ok(extreme.values.every(n => n >= -999 && n <= 999));
    const sorted = [...extreme.values].sort((a,b) => extreme.direction === 'max' ? b-a : a-b);
    assert.ok(Math.abs(sorted[0] - sorted[2]) < 30);
    assert.ok(extreme.values.some(n => Math.sign(n) !== Math.sign(sorted[0]) && Math.abs(n) > Math.abs(sorted[0])));
    const pair = makeBoard('pair', seededRandom(seed));
    assert.equal(pair.values.length, 60); assert.equal(new Set(pair.values).size, 59);
    assert.ok([482,428,179,197,356,-356].every(n => pair.values.includes(n)));
  }
});
test('order handles penalties, ignored input, pauses, completion and monotonic timing', () => {
  let clock = 0;
  const game = new Game('order', seededRandom(1), () => clock);
  assert.equal(game.click(0).type, 'ignored'); game.start();
  clock = 1000;
  assert.equal(game.click(game.values.indexOf(2)).type, 'error');
  assert.equal(game.penalty, 2000);
  game.pause(); clock = 9000; assert.equal(game.time(), 1000);
  assert.equal(game.click(game.values.indexOf(1)).type, 'ignored');
  game.start(); clock = 10000;
  for (let n = 1; n <= 60; n++) game.click(game.values.indexOf(n));
  assert.equal(game.status, 'finished'); assert.equal(game.time(), 2000);
  const run = game.result('circle'); assert.equal(run.totalCs, 400); assert.equal(run.mistakes, 1);
});
test('extreme uses three rounds and excludes transition time and repeated wrong taps', () => {
  let clock = 0;
  const game = new Game('extreme', seededRandom(2), () => clock); game.start();
  for (let round = 1; round <= 3; round++) {
    const correct = game.values.indexOf(game.direction === 'max' ? Math.max(...game.values) : Math.min(...game.values));
    const wrong = (correct + 1) % 60;
    game.click(wrong); game.click(wrong);
    clock += 1000;
    const outcome = game.click(correct);
    if (round < 3) { assert.equal(outcome.type, 'round'); clock += 450; game.nextRound(); }
  }
  assert.equal(game.status, 'finished'); assert.equal(game.time(), 3000);
  assert.equal(game.mistakes, 3); assert.equal(game.penalty, 9000);
  assert.equal(game.result('heart').rounds, EXTREME_ROUNDS);
});
test('pair supports deselection, failed matches, and completion', () => {
  const game = new Game('pair', seededRandom(3), () => 0); game.start();
  game.click(0); assert.equal(game.selected, 0); game.click(0); assert.equal(game.selected, null);
  const different = game.values.findIndex(n => n !== game.values[0]);
  game.click(0); assert.equal(game.click(different).type, 'error'); assert.equal(game.selected, null); assert.equal(game.penalty, 3000);
  const second = game.values.findIndex((n,i) => game.values.indexOf(n) !== i);
  game.click(game.values.indexOf(game.values[second])); assert.equal(game.click(second).type, 'finish');
});
test('daily seeds reproduce every round, modes and shapes in UTC', () => {
  assert.deepEqual(dailySettings(new Date('2026-12-12T23:00Z')), dailySettings(new Date('2026-12-12T01:00Z')));
  for (const mode of ['order','extreme','pair']) assert.deepEqual(makeBoard(mode, seededRandom('daily')), makeBoard(mode, seededRandom('daily')));
});
test('tie breakers use hundredths, errors, then achievement date', () => {
  const rows = [{totalCs:200,mistakes:0,achievedAt:2},{totalCs:100,mistakes:2,achievedAt:1},{totalCs:100,mistakes:0,achievedAt:3},{totalCs:100,mistakes:0,achievedAt:2}];
  assert.deepEqual(rows.sort(compareRecords).map(n=>n.achievedAt), [2,3,1,2]);
  assert.ok(validNickname('專注旅人_12')); assert.ok(!validNickname('<script>')); assert.ok(!validNickname('fuck123')); assert.ok(!validNickname('ab'));
});
for (const shape of ['circle','heart','rectangle']) test(`${shape} has 60 readable cells, inner labels, nonadjacent duplicate pair`, () => {
  const cells = makeCells(shape, seededRandom(`focuscells-v1-${shape}`));
  assert.equal(cells.length, 60);
  const average = cells.reduce((sum,c) => sum+c.radius, 0)/60;
  for (const cell of cells) {
    assert.ok(cell.polygon.length >= 3); assert.ok(inside([cell.x, cell.y], cell.polygon));
    assert.ok(cell.radius >= average * .78, `small cell radius ${cell.radius}, mean ${average}`);
    assert.ok(Number.isFinite(cell.x));
  }
  const values = makeBoard('pair', seededRandom(shape)).values;
  separatePair(values,cells);
  const second = values.findIndex((n,i)=>values.indexOf(n)!==i), first=values.indexOf(values[second]);
  assert.ok(Math.hypot(cells[first].x-cells[second].x,cells[first].y-cells[second].y)>=180);
});

test('three-round scores use fresh boards and exclude five-round saves', () => {
  const game = new Game('extreme', seededRandom(2), () => 0);
  const run = game.result('circle');
  assert.equal(boardKey('extreme'), 'extreme3');
  assert.equal(boardKey('extreme', '2026-12-12'), 'daily_2026-12-12_extreme3');
  assert.ok(isCurrentRun(run));
  assert.ok(!isCurrentRun({...run, rounds: 5}));
  const {rounds, ...legacy} = run;
  assert.ok(!isCurrentRun(legacy));
  assert.ok(!isCurrentRun({...run, totalCs: NaN}));
  assert.ok(!isCurrentRun({...run, mistakes: -1}));
  assert.ok(!isCurrentRun(null));
  assert.equal(boardKey('order'), 'order');
  assert.equal(nicknameKey(' Focus_123 '), nicknameKey('focus_123'));
});
