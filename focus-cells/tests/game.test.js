import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, MODES, makeBoard, seededRandom, dailySettings, compareRecords, validNickname, NICKNAME_CHANGE_COOLDOWN_DAYS, NICKNAME_CHANGE_COOLDOWN_MS, timestampToMs, nicknameChangeStatus, formatCooldownDate, formatResetCountdown, EXTREME_ROUNDS, ANOMALY_ROUNDS, ANOMALY_TYPES, SHAPES, SHAPE_GROUPS, makeAnomalyBoard, pickAnomalySequence, SNAKE_LENGTH, CHROMA_LENGTH, CHROMA_ORDER, CHROMA_COLORS, CLUSTER_ORDER, CLUSTER_ROUNDS, SONAR_ROUNDS, SONAR_TRAIL_LIMIT, SONAR_SHIFT_STEP, SUMLINK_TARGET_PAIRS, CONTAGION_STAGES, CONTAGION_BREACH_LIMIT, CONTAGION_FLIP_WALLS, makeClusterBoard, analyzeClusterComponents, countSumLinkPairs, sonarRankCs, contagionRankCs, MEMORY_FOG_LIVES, MEMORY_FOG_WAVES, BLINK_WAVES, BLINK_LIVES, BLINK_FLASHBACK_MS, BLINK_FLASHBACK_PENALTY_MS, blinkStudyMs, BLITZ_DURATION_MS, FUSE_LIVES, FUSE_BASE_MS, FUSE_MIN_MS, FUSE_COOLDOWN_MS, FUSE_FLIP_STEP, memoryFogWaveSize, memoryFogRankCs, blinkRankCs, blitzMultiplier, blitzRankCs, peakRankCs, peakOptimalLength, fuseMultiplier, fuseRankCs, boardKey, isCurrentRun, nicknameKey } from '../src/game.js';
import { makeCells, inside, separatePair, buildAdjacency, edgeKey } from '../src/geometry.js';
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
  assert.equal(isCurrentRun({ ...run, mode: 'extreme' }), false);
  assert.equal(isCurrentRun({ ...run, mode: 'pair' }), false);
  assert.equal(isCurrentRun({ ...run, mode: 'blink' }), false);
});
test('daily seeds reproduce Peak Climber board and shape in UTC, and restrict daily boards to peak only', () => {
  const a = dailySettings(new Date('2026-12-12T23:00Z'));
  const b = dailySettings(new Date('2026-12-12T01:00Z'));
  assert.deepEqual(a, b);
  assert.deepEqual(Object.keys(a), ['day', 'peakShape']);
  const adj = buildAdjacency(makeCells(a.peakShape, seededRandom(`focuscells-v1-${a.peakShape}`)));
  assert.deepEqual(makeBoard('peak', seededRandom(`daily-v1-${a.day}-peak`), adj), makeBoard('peak', seededRandom(`daily-v1-${a.day}-peak`), adj));
  assert.equal(boardKey('peak', '2026-12-12'), 'daily_2026-12-12_peak');
  assert.equal(boardKey('order', '2026-12-12'), 'order');
});
test('tie breakers use hundredths, errors, then achievement date', () => {
  const rows = [{totalCs:200,mistakes:0,achievedAt:2},{totalCs:100,mistakes:2,achievedAt:1},{totalCs:100,mistakes:0,achievedAt:3},{totalCs:100,mistakes:0,achievedAt:2}];
  assert.deepEqual(rows.sort(compareRecords).map(n=>n.achievedAt), [2,3,1,2]);
  assert.ok(validNickname('專注旅人_12')); assert.ok(!validNickname('<script>')); assert.ok(!validNickname('fuck123')); assert.ok(!validNickname('ab'));
});
for (const shape of SHAPES) test(`${shape} has 60 readable cells, inner labels, nonadjacent duplicate pair`, () => {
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

test('boardKey and isCurrentRun reject invalid and retired mode runs', () => {
  const orderRun = new Game('order', seededRandom(1), () => 0).result('circle');
  assert.ok(isCurrentRun(orderRun));
  assert.equal(isCurrentRun({ ...orderRun, daily: '2026-12-12' }), false);
  assert.ok(!isCurrentRun({ ...orderRun, totalCs: NaN }));
  assert.ok(!isCurrentRun({ ...orderRun, mistakes: -1 }));
  assert.ok(!isCurrentRun(null));
  assert.equal(boardKey('order'), 'order');
  assert.equal(boardKey('snake'), 'snake');
  assert.equal(boardKey('snake_hard'), 'snake_hard');
  assert.equal(boardKey('chroma_single'), 'chroma_single');
  assert.equal(boardKey('chroma_cycle'), 'chroma_cycle');
  assert.equal(boardKey('memory_fog'), 'memory_fog');
  assert.equal(boardKey('blitz'), 'blitz');
  assert.equal(nicknameKey(' Focus_123 '), nicknameKey('focus_123'));
});

for (const shape of SHAPES) test(`${shape} Voronoi adjacency is connected with visible shared edges`, () => {
  const cells = makeCells(shape, seededRandom(`focuscells-v1-${shape}`));
  const adj = buildAdjacency(cells);
  assert.equal(adj.neighbors.length, 60);
  const visited = new Set([0]);
  const queue = [0];
  while (queue.length) {
    const u = queue.shift();
    for (const v of adj.neighbors[u]) {
      assert.ok(adj.neighbors[v].includes(u));
      const edge = adj.edges.get(edgeKey(u, v));
      assert.ok(edge && edge.len >= 6);
      if (!visited.has(v)) { visited.add(v); queue.push(v); }
    }
  }
  assert.equal(visited.size, 60);
});

test('hardcore snake generator builds 3 start 1s, >=2 deep 6-8 step traps, >=2 three-way junctions, and 0 winning fake starts over 100 seeds', () => {
  const shapes = ['circle', 'heart', 'hexagon', 'octagram', 'butterfly', 'brain'];
  const adjacencies = Object.fromEntries(shapes.map(s => [s, buildAdjacency(makeCells(s, seededRandom(`focuscells-v1-${s}`)))]));
  const canReach30 = (neighbors, values, start) => {
    const vis = new Uint8Array(60);
    vis[start] = 1;
    const dfs = (u, next) => {
      if (next > SNAKE_LENGTH) return true;
      for (const v of neighbors[u]) if (!vis[v] && values[v] === next) {
        vis[v] = 1;
        if (dfs(v, next + 1)) return true;
        vis[v] = 0;
      }
      return false;
    };
    return dfs(start, 2);
  };
  for (let seed = 0; seed < 100; seed++) {
    const adj = adjacencies[shapes[seed % 3]];
    const board = makeBoard('snake', seededRandom(`snake-${seed}`), adj);
    assert.equal(board.values.length, 60);
    assert.ok(board.values.every(n => Number.isInteger(n) && n >= 1 && n <= SNAKE_LENGTH));
    assert.equal(board.values.filter(n => n === 1).length, 3, `Expected 3 start 1s on seed ${seed}`);
    assert.equal(board.startCandidates.length, 3);
    assert.equal(board.fakeStarts.length, 2);
    assert.equal(board.solution.length, SNAKE_LENGTH);
    assert.equal(new Set(board.solution).size, SNAKE_LENGTH);
    assert.equal(board.startIndex, board.solution[0]);
    for (let k = 0; k < SNAKE_LENGTH; k++) {
      assert.equal(board.values[board.solution[k]], k + 1);
      if (k > 0) assert.ok(adj.neighbors[board.solution[k - 1]].includes(board.solution[k]));
    }
    assert.equal(canReach30(adj.neighbors, board.values, board.solution[0]), true);
    for (const fake of board.fakeStarts) {
      assert.ok(fake.length >= 3 && fake.length <= 4);
      assert.equal(canReach30(adj.neighbors, board.values, fake[0]), false, `Fake start reached 30 on seed ${seed}`);
      const tip = fake[fake.length - 1];
      assert.ok(!adj.neighbors[tip].some(nb => board.values[nb] === board.values[tip] + 1));
    }
    const deepTraps = board.falseBranches.filter(b => b.length >= 6 && b.length <= 8);
    assert.ok(deepTraps.length >= 2, `Expected >=2 deep 6-8 step traps on seed ${seed}, got ${deepTraps.length}`);
    assert.ok(board.threeWayCount >= 2, `Expected >=2 three-way junctions on seed ${seed}`);
    const graphThreeWays = board.solution.slice(0, -1).filter((cell, k) =>
      adj.neighbors[cell].filter(nb => board.values[nb] === k + 2).length >= 3
    ).length;
    assert.ok(graphThreeWays >= 2, `Expected >=2 nodes with >=3 adjacent next-step options on seed ${seed}, got ${graphThreeWays}`);
    for (const branch of board.falseBranches) {
      const tip = branch[branch.length - 1];
      const tipValue = board.values[tip];
      assert.ok(!adj.neighbors[tip].some(nb => board.values[nb] === tipValue + 1), `False branch tip ${tip} (${tipValue}) leaked next value`);
    }
  }
});

test('snake standard supports multi-start selection, rewinding to 0/30, no auto dead-end flag, and clean completion', () => {
  const cells = makeCells('heart', seededRandom('focuscells-v1-heart'));
  const adj = buildAdjacency(cells);
  let clock = 0;
  const game = new Game('snake', seededRandom('snake-play-test'), () => clock, { adjacency: adj });
  assert.deepEqual(game.path, []);
  assert.equal(game.next, 1);
  assert.equal(game.click(game.solution[0]).type, 'ignored');
  game.start();
  clock = 500;
  // Clicking non-1 before selecting a start incurs +2s error.
  const nonStart = game.solution[1];
  const needStart = game.click(nonStart);
  assert.equal(needStart.type, 'error');
  assert.equal(needStart.reason, 'need-start');
  assert.equal(game.penalty, 2000);
  // Enter a fake start branch to its dead end: no auto deadEnd alert flag is emitted.
  const fake = game.fakeStarts[0];
  for (const id of fake) {
    const stepOut = game.click(id);
    assert.equal(stepOut.type, 'correct');
    assert.equal('deadEnd' in stepOut, false);
  }
  assert.equal(game.path.length, fake.length);
  // Rewind to the fake start '1', then stepBack one more time to return to 0/30.
  const toStart = game.click(fake[0]);
  assert.equal(toStart.type, 'backtrack');
  assert.equal(toStart.steps, fake.length - 1);
  assert.equal(game.path.length, 1);
  const backToZero = game.stepBack();
  assert.equal(backToZero.type, 'backtrack');
  assert.equal(backToZero.steps, 1);
  assert.deepEqual(game.path, []);
  assert.equal(game.next, 1);
  // Select the true start '1', verify non-adjacent tap error, then complete to 30.
  assert.equal(game.click(game.solution[0]).type, 'correct');
  const far = game.solution.find(id => id !== game.solution[0] && !adj.neighbors[game.solution[0]].includes(id));
  const farOut = game.click(far);
  assert.equal(farOut.type, 'error');
  assert.equal(farOut.reason, 'not-adjacent');
  clock = 4500;
  for (let k = 1; k < SNAKE_LENGTH; k++) {
    const out = game.click(game.solution[k]);
    assert.equal(out.type, k === SNAKE_LENGTH - 1 ? 'finish' : 'correct');
  }
  assert.equal(game.status, 'finished');
  const run = game.result('heart');
  assert.equal(run.mode, 'snake');
  assert.equal(run.rawMs, 4500);
  assert.equal(run.penaltyMs, run.mistakes * 2000);
  assert.ok(isCurrentRun(run));
});

test('snake_hard applies 2-ring Voronoi fog, ignores fog taps, and reveals full board on finish', () => {
  const cells = makeCells('circle', seededRandom('focuscells-v1-circle'));
  const adj = buildAdjacency(cells);
  let clock = 0;
  const game = new Game('snake_hard', seededRandom('snake-hard-test'), () => clock, { adjacency: adj });
  assert.equal(game.visibleRings(), null);
  game.start();
  // Before picking a start 1, only start candidates (ring 0) and their 1-hop neighbors (ring 1) are visible.
  const preRings = game.visibleRings();
  for (const s of game.startCandidates) {
    assert.equal(preRings.get(s), 0);
    for (const nb of adj.neighbors[s]) assert.ok(preRings.get(nb) <= 1);
  }
  const fogCellPre = Array.from({ length: 60 }, (_, i) => i).find(i => !preRings.has(i));
  assert.ok(fogCellPre !== undefined);
  assert.equal(game.click(fogCellPre).type, 'ignored');
  assert.equal(game.mistakes, 0);
  // Pick true start 1 -> 2-ring lantern expands around head.
  assert.equal(game.click(game.solution[0]).type, 'correct');
  const activeRings = game.visibleRings();
  assert.equal(activeRings.get(game.solution[0]), 0);
  assert.equal(activeRings.get(game.solution[1]), 1);
  assert.ok(activeRings.get(game.solution[2]) <= 2);
  const fogCellActive = Array.from({ length: 60 }, (_, i) => i).find(i => !activeRings.has(i));
  assert.ok(fogCellActive !== undefined);
  assert.equal(game.click(fogCellActive).type, 'ignored');
  assert.equal(game.mistakes, 0);
  // Complete 2..30 -> fog lifts completely.
  clock = 6000;
  for (let k = 1; k < SNAKE_LENGTH; k++) {
    const out = game.click(game.solution[k]);
    assert.equal(out.type, k === SNAKE_LENGTH - 1 ? 'finish' : 'correct');
  }
  assert.equal(game.visibleRings(), null);
  const run = game.result('circle');
  assert.equal(run.mode, 'snake_hard');
  assert.equal(run.mistakes, 0);
  assert.ok(isCurrentRun(run));
});

test('chroma filter generator partitions 60 cells into 3 colors x (1..20) over 100 seeds', () => {
  for (let seed = 0; seed < 100; seed++) {
    for (const mode of ['chroma_single', 'chroma_cycle']) {
      const board = makeBoard(mode, seededRandom(`chroma-${mode}-${seed}`));
      assert.equal(board.values.length, 60);
      assert.equal(board.colors.length, 60);
      if (mode === 'chroma_single') assert.ok(CHROMA_ORDER.includes(board.targetColor));
      else assert.equal(board.targetColor, null);
      for (const color of CHROMA_ORDER) {
        const nums = board.values.filter((_, i) => board.colors[i] === color).sort((a, b) => a - b);
        assert.deepEqual(nums, Array.from({ length: CHROMA_LENGTH }, (_, i) => i + 1));
      }
    }
  }
});

test('chroma_single enforces target color and number, flags wrong-color decoys, and completes at 20', () => {
  let clock = 0;
  const game = new Game('chroma_single', seededRandom('chroma-single-test'), () => clock);
  assert.ok(CHROMA_ORDER.includes(game.targetColor));
  game.start();
  clock = 500;
  // Tapping the right number in the wrong color triggers a wrong-color Stroop error (+2s).
  const decoyOne = game.values.findIndex((v, i) => v === 1 && game.colors[i] !== game.targetColor);
  const wrongColor = game.click(decoyOne);
  assert.equal(wrongColor.type, 'error');
  assert.equal(wrongColor.reason, 'wrong-color');
  assert.equal(game.penalty, 2000);
  // Tapping the wrong number in the right color triggers wrong-number (+2s).
  const wrongNumIdx = game.values.findIndex((v, i) => v === 2 && game.colors[i] === game.targetColor);
  const wrongNum = game.click(wrongNumIdx);
  assert.equal(wrongNum.type, 'error');
  assert.equal(wrongNum.reason, 'wrong-number');
  // Complete 1..20 in targetColor, confirming cleared cells are ignored if tapped again.
  clock = 4000;
  for (let n = 1; n <= CHROMA_LENGTH; n++) {
    const idx = game.values.findIndex((v, i) => v === n && game.colors[i] === game.targetColor);
    const out = game.click(idx);
    assert.equal(out.type, n === CHROMA_LENGTH ? 'finish' : 'correct');
    if (n === 1) assert.equal(game.click(idx).type, 'ignored');
  }
  assert.equal(game.status, 'finished');
  assert.equal(game.completed.size, CHROMA_LENGTH);
  const run = game.result('circle');
  assert.equal(run.mode, 'chroma_single');
  assert.equal(run.mistakes, 2);
  assert.equal(run.penaltyMs, 4000);
  assert.ok(isCurrentRun(run));
});

test('chroma_cycle strictly follows blue 1 -> pink 2 -> yellow 3 -> ... -> pink 20', () => {
  let clock = 0;
  const game = new Game('chroma_cycle', seededRandom('chroma-cycle-test'), () => clock);
  game.start();
  assert.equal(game.expectedColor(), 'blue');
  // Clicking pink 1 instead of blue 1 is rejected as wrong-color.
  const pinkOne = game.values.findIndex((v, i) => v === 1 && game.colors[i] === 'pink');
  const err = game.click(pinkOne);
  assert.equal(err.type, 'error');
  assert.equal(err.reason, 'wrong-color');
  clock = 5500;
  for (let n = 1; n <= CHROMA_LENGTH; n++) {
    const expectedColor = CHROMA_ORDER[(n - 1) % 3];
    assert.equal(game.expectedColor(), expectedColor);
    const idx = game.values.findIndex((v, i) => v === n && game.colors[i] === expectedColor);
    const out = game.click(idx);
    assert.equal(out.type, n === CHROMA_LENGTH ? 'finish' : 'correct');
  }
  assert.equal(game.status, 'finished');
  const run = game.result('heart');
  assert.equal(run.mode, 'chroma_cycle');
  assert.equal(run.mistakes, 1);
  assert.ok(isCurrentRun(run));
});

test('memory_fog 8 waves sum to exactly 60, supports wave retries, master clear, game over, and survival ranking', () => {
  let sum = 0;
  for (let w = 1; w <= MEMORY_FOG_WAVES; w++) sum += memoryFogWaveSize(w);
  assert.equal(sum, 60);

  // Path A: Fail once on Wave 2, retry Wave 2, then master-clear all 8 waves (60/60).
  let clock = 0;
  const masterGame = new Game('memory_fog', seededRandom('fog-master'), () => clock);
  masterGame.start();
  assert.equal(masterGame.phase, 'memorize');
  assert.equal(masterGame.waveCells.length, 4);
  // Clicks during 2.2s memorize window are ignored.
  assert.equal(masterGame.click(masterGame.waveCells[0]).type, 'ignored');
  clock += 2200;
  masterGame.beginRecall();
  // Complete Wave 1 (4 cells).
  for (let i = 0; i < 4; i++) {
    const out = masterGame.click(masterGame.waveCells[i]);
    assert.equal(out.type, i === 3 ? 'wave' : 'correct');
  }
  assert.equal(masterGame.completed.size, 4);
  assert.equal(masterGame.wavesCleared, 1);
  masterGame.nextWave();
  assert.equal(masterGame.wave, 2);
  assert.equal(masterGame.waveCells.length, 5);
  clock += 2200;
  masterGame.beginRecall();
  // Click cell 1 right, then intentionally miss cell 2 -> lose 1 heart, wave reverts on retry.
  assert.equal(masterGame.click(masterGame.waveCells[0]).type, 'correct');
  const failOut = masterGame.click(masterGame.waveCells[2]);
  assert.equal(failOut.type, 'wave-fail');
  assert.equal(failOut.lives, 2);
  assert.equal(masterGame.completed.size, 4);
  masterGame.nextWave();
  assert.equal(masterGame.wave, 2);
  assert.equal(masterGame.waveCells.length, 5);
  // Complete Wave 2 through Wave 8 cleanly to reach exact 60/60 Master Clear!
  for (let w = 2; w <= MEMORY_FOG_WAVES; w++) {
    clock += 2200;
    masterGame.beginRecall();
    const targets = [...masterGame.waveCells];
    assert.equal(targets.length, memoryFogWaveSize(w));
    for (let i = 0; i < targets.length; i++) {
      const out = masterGame.click(targets[i]);
      if (i < targets.length - 1) assert.equal(out.type, 'correct');
      else if (w < MEMORY_FOG_WAVES) { assert.equal(out.type, 'wave'); masterGame.nextWave(); }
      else { assert.equal(out.type, 'finish'); assert.equal(out.masterClear, true); }
    }
  }
  assert.equal(masterGame.status, 'finished');
  assert.equal(masterGame.completed.size, 60);
  const masterRun = masterGame.result('heart');
  assert.equal(masterRun.clearedCells, 60);
  assert.equal(masterRun.wavesCleared, 8);
  assert.equal(masterRun.mistakes, 1);
  assert.equal(masterRun.penaltyMs, 0);
  assert.equal(masterRun.totalCs, memoryFogRankCs(60, masterRun.rawMs));
  assert.ok(isCurrentRun(masterRun));

  // Path B: Lose all 3 hearts on Wave 2 after 2 right taps -> 4 + 2 = 6/60 cells, wavesCleared = 1.
  let clock2 = 0;
  const failGame = new Game('memory_fog', seededRandom('fog-fail'), () => clock2);
  failGame.start();
  clock2 += 2200;
  failGame.beginRecall();
  for (let i = 0; i < 4; i++) failGame.click(failGame.waveCells[i]);
  failGame.nextWave();
  for (let attempt = 1; attempt <= MEMORY_FOG_LIVES; attempt++) {
    clock2 += 2200;
    failGame.beginRecall();
    if (attempt === MEMORY_FOG_LIVES) {
      failGame.click(failGame.waveCells[0]);
      failGame.click(failGame.waveCells[1]);
    }
    const miss = failGame.click(failGame.waveCells[4]);
    if (attempt < MEMORY_FOG_LIVES) { assert.equal(miss.type, 'wave-fail'); failGame.nextWave(); }
    else { assert.equal(miss.type, 'finish'); assert.equal(miss.failed, true); }
  }
  const failRun = failGame.result('circle');
  assert.equal(failRun.clearedCells, 6);
  assert.equal(failRun.wavesCleared, 1);
  assert.equal(failRun.mistakes, 3);
  assert.ok(isCurrentRun(failRun));
  // Survival ranking: 60/60 master clear strictly beats faster 6/60 run.
  assert.ok(compareRecords(masterRun, failRun) < 0);
  // Inconsistent wavesCleared/clearedCells rejected by isCurrentRun.
  assert.equal(isCurrentRun({ ...failRun, clearedCells: 3 }), false);
  assert.equal(isCurrentRun({ ...masterRun, mistakes: 3 }), false);
});

test('blitz directives remain solvable across full board clear, trigger combo multipliers, +1.5s, +10s refresh, -3s error, and score ranking', () => {
  assert.equal(blitzMultiplier(0), 1);
  assert.equal(blitzMultiplier(3), 2);
  assert.equal(blitzMultiplier(6), 3);
  assert.equal(blitzMultiplier(10), 5);

  let clock = 0;
  const game = new Game('blitz', seededRandom('blitz-test-1'), () => clock);
  game.start();
  assert.equal(game.remainingTime(), BLITZ_DURATION_MS);
  const seenTypes = new Set();
  let boardCleared = false;
  // Clear an entire 60-cell board + 5 extra hits on the refreshed 2nd board!
  for (let step = 0; step < 65; step++) {
    assert.ok(game.task && typeof game.task.label === 'string');
    seenTypes.add(game.task.type);
    const remainingVals = [];
    for (let i = 0; i < 60; i++) if (!game.completed.has(i)) remainingVals.push(game.values[i]);
    const matchIdx = game.values.findIndex((v, i) => !game.completed.has(i) && game.task.match(v, remainingVals));
    assert.ok(matchIdx >= 0, `Unsolvable blitz task ${game.task.type} at step ${step}`);
    clock += 200;
    const out = game.click(matchIdx);
    if (step === 4) assert.equal(out.timeBonus, 1500);
    if (step === 59) {
      assert.equal(out.type, 'board-clear');
      assert.equal(game.boardsCleared, 1);
      assert.equal(game.completed.size, 0);
      assert.ok(out.timeBonus >= 10000);
      boardCleared = true;
    }
  }
  assert.equal(boardCleared, true);
  assert.ok(seenTypes.size >= 6, `Expected diverse blitz directive types, got ${seenTypes.size}`);
  assert.equal(game.combo, 65);
  assert.equal(blitzMultiplier(game.combo), 5);
  // Intentional wrong click resets combo and deducts 3 seconds.
  const remainingVals = [];
  for (let i = 0; i < 60; i++) if (!game.completed.has(i)) remainingVals.push(game.values[i]);
  const wrongIdx = game.values.findIndex((v, i) => !game.completed.has(i) && !game.task.match(v, remainingVals));
  if (wrongIdx >= 0) {
    const beforeRem = game.remainingTime();
    const err = game.click(wrongIdx);
    assert.equal(err.type, 'error');
    assert.equal(game.combo, 0);
    assert.equal(game.remainingTime(), beforeRem - 3000);
  }
  // Advance clock past remaining time -> timeout finishes cleanly.
  clock += game.remainingTime() + 100;
  assert.equal(game.checkTimeout(), true);
  assert.equal(game.status, 'finished');
  const highRun = game.result('circle');
  assert.equal(highRun.mode, 'blitz');
  assert.equal(highRun.hits, 65);
  assert.equal(highRun.maxCombo, 65);
  assert.equal(highRun.totalCs, blitzRankCs(highRun.blitzPoints));
  assert.ok(isCurrentRun(highRun));
  // Higher points strictly beats lower points in compareRecords.
  const lowRun = { ...highRun, id: 'low-blitz', blitzPoints: 300, hits: 3, maxCombo: 3, mistakes: 0, penaltyMs: 0, totalCs: blitzRankCs(300) };
  assert.ok(isCurrentRun(lowRun));
  assert.ok(compareRecords(highRun, lowRun) < 0);
  // Forged points exceeding hits ceiling rejected.
  assert.equal(isCurrentRun({ ...lowRun, blitzPoints: 99999, totalCs: blitzRankCs(99999) }), false);
});

test('peak climber builds 42-52 optimal boards across shapes, enforces Next > Current, ends on dead-end, and ranks by length then speed', () => {
  for (const shape of ['circle', 'heart', 'hexagon', 'octagram', 'butterfly', 'brain']) {
    const adj = buildAdjacency(makeCells(shape, seededRandom(`focuscells-v1-${shape}`)));
    for (let s = 0; s < 5; s++) {
      const a = makeBoard('peak', seededRandom(`daily-v1-2026-12-1${s}-peak`), adj);
      const b = makeBoard('peak', seededRandom(`daily-v1-2026-12-1${s}-peak`), adj);
      assert.deepEqual(a.values, b.values);
      assert.equal(a.startIndex, b.startIndex);
      assert.equal(a.values.length, 60);
      assert.equal(new Set(a.values).size, 60);
      assert.ok(a.values.every(v => v >= -999 && v <= 999));
      assert.equal(a.values[a.startIndex], Math.min(...a.values));
      assert.equal(a.optimalLength, peakOptimalLength(adj.neighbors, a.values, a.startIndex));
      assert.ok(a.optimalLength >= 42 && a.optimalLength <= 52, `Unexpected optimalLength ${a.optimalLength} on ${shape}`);
    }
  }

  const adj = buildAdjacency(makeCells('circle', seededRandom('focuscells-v1-circle')));
  // Reconstruct the exact optimal DAG path and verify full perfect climb.
  let clock = 0;
  const optGame = new Game('peak', seededRandom('daily-v1-2026-12-13-peak'), () => clock, { adjacency: adj });
  optGame.start();
  assert.deepEqual(optGame.path, [optGame.startIndex]);
  // Re-clicking startIndex is ignored (no mistake).
  assert.equal(optGame.click(optGame.startIndex).type, 'ignored');
  assert.equal(optGame.mistakes, 0);
  // Clicking a non-adjacent cell records a mistake with 0 penalty and does not end the game.
  const nonAdj = Array.from({ length: 60 }, (_, i) => i).find(i => i !== optGame.startIndex && !adj.neighbors[optGame.startIndex].includes(i));
  const errNonAdj = optGame.click(nonAdj);
  assert.equal(errNonAdj.type, 'error');
  assert.equal(errNonAdj.reason, 'not-adjacent');
  assert.equal(errNonAdj.penalty, 0);
  assert.equal(optGame.mistakes, 1);
  assert.equal(optGame.status, 'playing');

  // Reconstruct an optimal path from startIndex using exact DAG lengths.
  const memo = new Int16Array(60);
  const longestFrom = u => {
    if (memo[u]) return memo[u];
    let best = 1;
    for (const v of adj.neighbors[u]) if (optGame.values[v] > optGame.values[u]) best = Math.max(best, 1 + longestFrom(v));
    return (memo[u] = best);
  };
  longestFrom(optGame.startIndex);
  let cur = optGame.startIndex;
  const optimalPath = [cur];
  while (true) {
    let nextBest = -1;
    for (const v of adj.neighbors[cur]) {
      if (optGame.values[v] > optGame.values[cur] && memo[v] === memo[cur] - 1) { nextBest = v; break; }
    }
    if (nextBest === -1) break;
    optimalPath.push(nextBest);
    cur = nextBest;
  }
  assert.equal(optimalPath.length, optGame.optimalLength);
  for (let step = 1; step < optimalPath.length; step++) {
    clock += 1000;
    const out = optGame.click(optimalPath[step]);
    if (step < optimalPath.length - 1) assert.equal(out.type, 'correct');
    else { assert.equal(out.type, 'finish'); assert.equal(out.perfect, true); }
  }
  assert.equal(optGame.status, 'finished');
  const perfectRun = optGame.result('circle', '2026-12-13');
  assert.equal(perfectRun.pathLength, optGame.optimalLength);
  assert.equal(perfectRun.optimalLength, optGame.optimalLength);
  assert.equal(perfectRun.penaltyMs, 0);
  assert.equal(perfectRun.totalCs, peakRankCs(perfectRun.pathLength, perfectRun.rawMs));
  assert.ok(isCurrentRun(perfectRun));

  // Verify stepping into a smaller neighbor triggers not-greater error, and greedy largest-jump dead-ends fast.
  let clock2 = 0;
  const greedyHigh = new Game('peak', seededRandom('daily-v1-2026-12-13-peak'), () => clock2, { adjacency: adj });
  greedyHigh.start();
  let steps = 1;
  let testedNotGreater = false;
  while (greedyHigh.status === 'playing' && steps < 60) {
    const moves = greedyHigh.peakNextMoves();
    assert.ok(moves.length > 0);
    // Test clicking an adjacent cell with smaller value when available (after step 1).
    if (!testedNotGreater && greedyHigh.path.length >= 2) {
      const head = greedyHigh.path[greedyHigh.path.length - 1];
      const lowerNb = adj.neighbors[head].find(nb => !greedyHigh.completed.has(nb) && greedyHigh.values[nb] < greedyHigh.values[head]);
      if (lowerNb !== undefined) {
        const err = greedyHigh.click(lowerNb);
        assert.equal(err.type, 'error');
        assert.equal(err.reason, 'not-greater');
        testedNotGreater = true;
      }
    }
    // Always pick the LARGEST adjacent value to trigger an early dead-end!
    moves.sort((a, b) => greedyHigh.values[b] - greedyHigh.values[a]);
    clock2 += 1200;
    greedyHigh.click(moves[0]);
    steps++;
  }
  assert.equal(greedyHigh.status, 'finished');
  const shortRun = greedyHigh.result('circle', '2026-12-13');
  assert.ok(shortRun.pathLength < perfectRun.pathLength);
  assert.ok(isCurrentRun(shortRun));
  // Longer path strictly beats faster shorter path.
  assert.ok(compareRecords(perfectRun, shortRun) < 0);
  // Invalid pathLength > optimalLength rejected.
  assert.equal(isCurrentRun({ ...shortRun, pathLength: shortRun.optimalLength + 1, totalCs: peakRankCs(shortRun.optimalLength + 1, shortRun.rawMs) }), false);
  // Daily settings preserve peakShape deterministically.
  const d1 = dailySettings(new Date('2026-12-13T00:00:00Z'));
  const d2 = dailySettings(new Date('2026-12-13T23:59:59Z'));
  assert.equal(d1.peakShape, d2.peakShape);
  assert.ok(SHAPES.includes(d1.peakShape));
});

test('fuse triage ignites 3-6 fuses, enforces min/max order flips, 5s candy cooldown refill, burnout game-over, and score ranking', () => {
  assert.equal(fuseMultiplier(0), 1);
  assert.equal(fuseMultiplier(5), 2);
  assert.equal(fuseMultiplier(10), 3);
  assert.equal(fuseMultiplier(15), 4);

  const adj = buildAdjacency(makeCells('circle', seededRandom('focuscells-v1-circle')));
  let clock = 0;
  const game = new Game('fuse', seededRandom('fuse-test-1'), () => clock, { adjacency: adj });
  assert.equal(new Set(game.values).size, 60);
  assert.ok(game.values.every(v => v >= -999 && v <= 999 && v !== 0));
  game.start();
  assert.equal(game.fuses.size, 3);
  assert.equal(game.lives, FUSE_LIVES);
  assert.equal(game.fuseRule, 'min');

  // Tapping an unlit cell is safely ignored.
  const unlit = Array.from({ length: 60 }, (_, i) => i).find(i => !game.fuses.has(i));
  assert.equal(game.click(unlit).type, 'ignored');
  assert.equal(game.lives, 3);

  // Tapping a burning cell that is NOT the minimum costs 1 heart.
  const targetMin = game.fuseTargetIndex();
  const wrongLit = [...game.fuses.keys()].find(id => id !== targetMin);
  const err = game.click(wrongLit);
  assert.equal(err.type, 'error');
  assert.equal(err.reason, 'wrong-order');
  assert.equal(game.lives, 2);
  assert.equal(game.mistakes, 1);

  // Defuse 10 bombs in correct order -> triggers 5s cooldowns, value refills, and min->max phase flip at 10!
  const firstDefusedId = targetMin;
  const firstValBefore = game.values[firstDefusedId];
  let flippedAtTen = false;
  for (let step = 1; step <= FUSE_FLIP_STEP; step++) {
    clock += 400;
    game.stepFuse();
    const tid = game.fuseTargetIndex();
    assert.ok(tid >= 0);
    const out = game.click(tid);
    assert.equal(out.type, 'correct');
    if (step === 1) {
      assert.ok(game.cooldowns.has(firstDefusedId));
      // Clicking cooling cell is ignored.
      assert.equal(game.click(firstDefusedId).type, 'ignored');
    }
    if (step === FUSE_FLIP_STEP) {
      assert.equal(out.ruleFlipped, true);
      assert.equal(game.fuseRule, 'max');
      flippedAtTen = true;
    }
  }
  assert.equal(flippedAtTen, true);
  assert.equal(game.defused, 10);
  assert.equal(FUSE_BASE_MS, 10500);
  assert.equal(FUSE_MIN_MS, 6800);
  assert.equal(game.fuseTargetCount(), 3);

  // Advance past 5s cooldown of firstDefusedId (while still before burning fuses expire) -> cools and refreshes unique value.
  clock += 2000;
  const cdStep = game.stepFuse();
  assert.equal(game.cooldowns.has(firstDefusedId), false);
  assert.equal(new Set(game.values).size, 60);
  assert.ok(cdStep.cooledIds.includes(firstDefusedId) || game.values[firstDefusedId] !== firstValBefore);

  // Defuse 1 bomb under 'max' rule (confirming max target works).
  const maxTid = game.fuseTargetIndex();
  const maxVals = [...game.fuses.keys()].map(id => game.values[id]);
  assert.equal(game.values[maxTid], Math.max(...maxVals));
  assert.equal(game.click(maxTid).type, 'correct');
  assert.equal(game.defused, 11);

  // Pause freezes all fuse timers cleanly.
  const snapRatio = game.fuseRemainingRatio([...game.fuses.keys()][0]);
  game.pause();
  clock += 20000;
  game.start();
  assert.equal(game.fuseRemainingRatio([...game.fuses.keys()][0]), snapRatio);

  // Let remaining fuses burn out to lose the remaining 2 hearts -> clean finish!
  let safety = 0;
  while (game.status === 'playing' && ++safety < 60) {
    clock += 1000;
    game.stepFuse();
  }
  assert.equal(game.status, 'finished');
  assert.equal(game.lives, 0);
  assert.equal(game.mistakes, 3);
  const highRun = game.result('circle');
  assert.equal(highRun.mode, 'fuse');
  assert.equal(highRun.defused, 11);
  assert.equal(highRun.mistakes, 3);
  assert.equal(highRun.penaltyMs, 0);
  assert.equal(highRun.totalCs, fuseRankCs(highRun.fuseScore));
  assert.ok(isCurrentRun(highRun));
  const lowRun = { ...highRun, id: 'low-fuse', defused: 2, maxCombo: 2, fuseScore: 200, totalCs: fuseRankCs(200) };
  assert.ok(isCurrentRun(lowRun));
  assert.ok(compareRecords(highRun, lowRun) < 0);
  // Reject forged fuseScore exceeding defused * 450 ceiling or mistakes != 3.
  assert.equal(isCurrentRun({ ...lowRun, fuseScore: 5000, totalCs: fuseRankCs(5000) }), false);
  assert.equal(isCurrentRun({ ...lowRun, mistakes: 2 }), false);
});

test('anomaly hunt generates strict 59:1 boards across all 8 rules, randomly picks 3 unique rounds, and penalizes +3s', () => {
  const isPal3 = v => { const s = String(v); return s.length === 3 && s[0] === s[2]; };
  const predicates = {
    missing_minus: v => v > 0,
    lone_minus: v => v < 0,
    lone_odd: v => Math.abs(v) % 2 === 1,
    lone_even: v => v % 2 === 0,
    broken_palindrome: v => !isPal3(v),
    lone_palindrome: v => isPal3(v),
    lone_two_digit: v => Math.abs(v) >= 10 && Math.abs(v) <= 99,
    broken_mult5: v => v % 5 !== 0
  };
  for (const type of ANOMALY_TYPES) {
    for (let s = 0; s < 10; s++) {
      const b = makeAnomalyBoard(type, seededRandom(`anom-${type}-${s}`));
      assert.equal(b.values.length, 60);
      assert.equal(new Set(b.values).size, 60, `Duplicate value in ${type}`);
      const matches = b.values.map((v, i) => predicates[type](v) ? i : -1).filter(i => i >= 0);
      assert.deepEqual(matches, [b.anomalyIndex], `Expected unique anomaly for ${type}`);
    }
  }
  // Every 3-round sequence picks 3 unique random rules across all 8 types.
  assert.equal(ANOMALY_ROUNDS, 3);
  const seenRules = new Set();
  for (let s = 0; s < 60; s++) {
    const seq = pickAnomalySequence(seededRandom(`seq-${s}`));
    assert.equal(seq.length, ANOMALY_ROUNDS);
    assert.equal(new Set(seq).size, ANOMALY_ROUNDS);
    for (const type of seq) {
      assert.ok(ANOMALY_TYPES.includes(type));
      seenRules.add(type);
    }
  }
  assert.equal(seenRules.size, ANOMALY_TYPES.length);
  // Full 3-round run with 1 wrong tap (+3s & excluded), zero transition clock bleed, clean finish.
  let clock = 0;
  const game = new Game('anomaly', seededRandom('anom-run-1'), () => clock);
  game.start();
  for (let r = 1; r <= ANOMALY_ROUNDS; r++) {
    assert.equal(game.round, r);
    if (r === 1) {
      const wrong = game.values.findIndex((_, i) => i !== game.anomalyIndex);
      const err = game.click(wrong);
      assert.equal(err.type, 'error');
      assert.equal(err.penalty, 3000);
      assert.equal(game.click(wrong).type, 'ignored');
    }
    clock += 1000;
    const hit = game.click(game.anomalyIndex);
    if (r < ANOMALY_ROUNDS) {
      assert.equal(hit.type, 'round');
      clock += 450;
      game.nextRound();
    } else {
      assert.equal(hit.type, 'finish');
    }
  }
  assert.equal(game.status, 'finished');
  assert.equal(game.time(), 3000);
  const run = game.result('circle');
  assert.equal(run.mode, 'anomaly');
  assert.equal(run.mistakes, 1);
  assert.equal(run.penaltyMs, 3000);
  assert.equal(run.totalCs, 600);
  assert.ok(isCurrentRun(run));
  assert.equal(isCurrentRun({ ...run, daily: '2026-12-13' }), false);
  assert.deepEqual(SHAPE_GROUPS, [
    { id: 'geometry', label: '幾何圖形', free: true, shapes: ['circle', 'heart', 'hexagon', 'octagram', 'brain', 'butterfly'] },
    { id: 'chiikawa', label: 'Chiikawa 系列', free: false, shapes: ['chiikawa', 'hachiware', 'usagi', 'rakko', 'momonga', 'kurimanju', 'shisa', 'furuhonya', 'ningyo', 'siren', 'hitoha', 'futaba', 'shimajiro', 'yoroisan', 'chimera', 'kabutomushi', 'anoko', 'goblin', 'pajama'] },
    { id: 'sanrio', label: '三麗鷗系列', free: false, shapes: ['hellokitty', 'mymelody', 'kuromi', 'cinnamoroll', 'pompompurin', 'pochacco'] },
    { id: 'pokemon', label: '寶可夢系列', free: false, shapes: ['pikachu', 'eevee', 'snorlax', 'jigglypuff', 'gengar', 'psyduck'] },
    { id: 'anime', label: '人氣療癒系列', free: false, shapes: ['totoro', 'calcifer', 'kirby', 'noface', 'snoopy', 'shirokuma'] }
  ]);
  assert.equal(SHAPES.length, 43);
  assert.equal(SHAPES[0], 'circle');
  for (const s of SHAPES.filter(id => id !== 'circle' && id !== 'heart')) {
    assert.ok(isCurrentRun({ ...run, shape: s }), `Expected isCurrentRun true for ${s}`);
    const adj = buildAdjacency(makeCells(s, seededRandom(`focuscells-v1-${s}`)));
    const sn = makeBoard('snake', seededRandom(`sn-${s}`), adj);
    assert.equal(sn.solution.length, SNAKE_LENGTH, `Snake failed for ${s}`);
    const pk = makeBoard('peak', seededRandom(`pk-${s}`), adj);
    assert.ok(pk.optimalLength >= 42 && pk.optimalLength <= 52, `Peak optimal ${pk.optimalLength} out of range for ${s}`);
  }
  assert.equal(isCurrentRun({ ...run, shape: 'rectangle' }), false);
  assert.equal(isCurrentRun({ ...run, shape: 'cat' }), false);
  assert.equal(isCurrentRun({ ...run, shape: 'dog' }), false);
  assert.equal(isCurrentRun({ ...run, shape: 'star' }), false);
});

test('nickname change enforces 90-day (3-month) cooldown with legacy & Timestamp support', () => {
  assert.equal(NICKNAME_CHANGE_COOLDOWN_DAYS, 90);
  assert.equal(NICKNAME_CHANGE_COOLDOWN_MS, 90 * 24 * 60 * 60 * 1000);
  const base = Date.UTC(2026, 11, 13, 0, 0, 0);
  assert.equal(timestampToMs(null), null);
  assert.equal(timestampToMs(base), base);
  assert.equal(timestampToMs(new Date(base)), base);
  assert.equal(timestampToMs({ toMillis: () => base }), base);
  assert.equal(timestampToMs({ seconds: Math.floor(base / 1000), nanoseconds: 500_000_000 }), base + 500);
  assert.equal(timestampToMs({ _seconds: Math.floor(base / 1000), _nanoseconds: 250_000_000 }), base + 250);
  assert.equal(timestampToMs(new Date(base).toISOString()), base);

  // Initial setup (no nicknameKey yet) and legacy profiles (no nicknameChangedAt) can change immediately.
  assert.equal(nicknameChangeStatus(null, base).canChange, true);
  assert.equal(nicknameChangeStatus({}, base).canChange, true);
  assert.equal(nicknameChangeStatus({ nickname: '專注玩家', nicknameKey: '專注玩家' }, base).canChange, true);

  // Right after setting/changing nickname: locked for 90 days.
  const fresh = nicknameChangeStatus({ nickname: '專注玩家', nicknameKey: '專注玩家', nicknameChangedAt: { toMillis: () => base } }, base + 1000);
  assert.equal(fresh.canChange, false);
  assert.equal(fresh.remainingDays, 90);
  assert.equal(fresh.nextChangeAt, base + NICKNAME_CHANGE_COOLDOWN_MS);
  assert.match(formatCooldownDate(fresh.nextChangeAt), /2027/);

  // 89 days and 23 hours later: still locked with 1 remaining day.
  const almost = nicknameChangeStatus({ nickname: '專注玩家', nicknameKey: '專注玩家', nicknameChangedAt: base }, base + NICKNAME_CHANGE_COOLDOWN_MS - 3600 * 1000);
  assert.equal(almost.canChange, false);
  assert.equal(almost.remainingDays, 1);

  // Exactly 90 days later: unlocked.
  const ready = nicknameChangeStatus({ nickname: '專注玩家', nicknameKey: '專注玩家', nicknameChangedAt: base }, base + NICKNAME_CHANGE_COOLDOWN_MS);
  assert.equal(ready.canChange, true);
  assert.equal(ready.remainingDays, 0);
});

test('MODES order matches lobby tabs: Classic -> Brain Lab -> Daily Arcade', () => {
  assert.deepEqual(Object.keys(MODES), [
    'order',
    'chroma_single',
    'chroma_cycle',
    'blitz',
    'fuse',
    'snake',
    'snake_hard',
    'memory_fog',
    'anomaly',
    'sonar',
    'cluster',
    'sumlink',
    'contagion',
    'peak'
  ]);
});

test('sonar hunt enforces 3-cell trail decay, fleeing treasure on round 3+ every 4 misses, and finishes 5 rounds ranked by probes then time', () => {
  const cells = makeCells('butterfly', seededRandom('focuscells-v1-butterfly'));
  const adj = buildAdjacency(cells);
  let clock = 0;
  const game = new Game('sonar', seededRandom('sonar-seed-1'), () => clock, { adjacency: adj });
  game.start();
  // Round 1: verify 3-cell trail decay (4th miss fades 1st cell back to hidden)
  const nonTargets1 = Array.from({ length: 60 }, (_, i) => i).filter(i => i !== game.sonarTarget);
  for (let k = 0; k < SONAR_TRAIL_LIMIT; k++) {
    const p = game.click(nonTargets1[k]);
    assert.equal(p.type, 'probe');
    assert.equal(p.shifted, false);
  }
  assert.equal(game.sonarRevealed.size, SONAR_TRAIL_LIMIT);
  assert.equal(game.click(nonTargets1[0]).type, 'ignored');
  // 4th probe fades nonTargets1[0]
  assert.equal(game.click(nonTargets1[3]).type, 'probe');
  assert.equal(game.sonarRevealed.size, SONAR_TRAIL_LIMIT);
  assert.equal(game.sonarRevealed.has(nonTargets1[0]), false);
  clock += 400;
  assert.equal(game.click(game.sonarTarget).type, 'round');
  game.nextRound();
  // Round 2: quick find
  clock += 400;
  assert.equal(game.click(game.sonarTarget).type, 'round');
  game.nextRound();
  // Round 3: 4 consecutive misses shift the treasure to an adjacent cell and clear sonarRevealed
  const origTarget3 = game.sonarTarget;
  const nonTargets3 = Array.from({ length: 60 }, (_, i) => i).filter(i => i !== origTarget3);
  for (let k = 0; k < SONAR_SHIFT_STEP - 1; k++) {
    const p = game.click(nonTargets3[k]);
    assert.equal(p.shifted, false);
  }
  const shiftProbe = game.click(nonTargets3[SONAR_SHIFT_STEP - 1]);
  assert.equal(shiftProbe.shifted, true);
  assert.equal(game.sonarRevealed.size, 0);
  assert.ok(adj.neighbors[origTarget3].includes(game.sonarTarget));
  clock += 400;
  assert.equal(game.click(game.sonarTarget).type, 'round');
  game.nextRound();
  // Rounds 4 & 5
  clock += 400;
  assert.equal(game.click(game.sonarTarget).type, 'round');
  game.nextRound();
  clock += 400;
  assert.equal(game.click(game.sonarTarget).type, 'finish');
  assert.equal(game.status, 'finished');
  const run = game.result('butterfly');
  assert.equal(run.probes, 13);
  assert.equal(run.mistakes, 0);
  assert.equal(run.penaltyMs, 0);
  assert.equal(run.totalCs, sonarRankCs(13, run.rawMs));
  assert.ok(isCurrentRun(run));
  assert.equal(isCurrentRun({ ...run, probes: 4 }), false);
});

test('chroma cluster escalates to exact 1-cell margin from round 4 and 5 colors from round 5 with +3s error penalty', () => {
  const adj = buildAdjacency(makeCells('butterfly', seededRandom('focuscells-v1-butterfly')));
  for (let s = 0; s < 30; s++) {
    const b1 = makeClusterBoard(seededRandom(`cluster-r1-${s}`), adj, 1);
    assert.equal(new Set(b1.colors).size <= 4, true);
    const { components: c1 } = analyzeClusterComponents(b1.colors, adj.neighbors);
    assert.ok(c1[0].cells.length > c1[1].cells.length);
    const b5 = makeClusterBoard(seededRandom(`cluster-r5-${s}`), adj, 5);
    assert.equal(new Set(b5.colors).size, 5, `Expected 5 colors on round 5 seed ${s}`);
    const { components: c5 } = analyzeClusterComponents(b5.colors, adj.neighbors);
    assert.equal(c5[0].cells.length - c5[1].cells.length, 1, `Expected exact 1-cell margin on round 5 seed ${s}`);
  }
  let clock = 0;
  const game = new Game('cluster', seededRandom('cluster-run-1'), () => clock, { adjacency: adj });
  game.start();
  for (let r = 1; r <= CLUSTER_ROUNDS; r++) {
    if (r === 1) {
      const wrong = Array.from({ length: 60 }, (_, i) => i).find(i => !game.clusterWinnerCells.has(i));
      const err = game.click(wrong);
      assert.equal(err.type, 'error');
      assert.equal(err.penalty, 3000);
    }
    clock += 500;
    const winId = [...game.clusterWinnerCells][0];
    const hit = game.click(winId);
    if (r < CLUSTER_ROUNDS) {
      assert.equal(hit.type, 'round');
      game.nextRound();
    } else {
      assert.equal(hit.type, 'finish');
    }
  }
  const run = game.result('butterfly');
  assert.equal(run.mistakes, 1);
  assert.equal(run.penaltyMs, 3000);
  assert.ok(isCurrentRun(run));
});

test('sum link escalates through 3 tiers across 20 pairs, penalizes non-adjacent/wrong sums +2s, and completes cleanly', () => {
  const adj = buildAdjacency(makeCells('butterfly', seededRandom('focuscells-v1-butterfly')));
  let clock = 0;
  const game = new Game('sumlink', seededRandom('sumlink-run-1'), () => clock, { adjacency: adj });
  game.start();
  assert.equal(SUMLINK_TARGET_PAIRS, 20);
  assert.equal(game.sumTarget, 10);
  assert.equal(game.click(0).type, 'select');
  assert.equal(game.selected, 0);
  assert.equal(game.click(0).type, 'select');
  assert.equal(game.selected, null);
  const far = Array.from({ length: 60 }, (_, i) => i).find(i => i !== 0 && !adj.neighbors[0].includes(i));
  game.click(0);
  const err = game.click(far);
  assert.equal(err.type, 'error');
  assert.equal(err.reason, 'not-adjacent');
  assert.equal(err.penalty, 2000);
  let sawTier1 = false, sawTier2 = false;
  for (let p = 0; p < SUMLINK_TARGET_PAIRS; p++) {
    assert.ok(countSumLinkPairs(game.values, game.completed, adj.neighbors, game.sumTarget) >= 1, `No pair at step ${p}`);
    let pair = null;
    for (let u = 0; u < 60 && !pair; u++) {
      if (game.completed.has(u)) continue;
      for (const v of adj.neighbors[u]) {
        if (!game.completed.has(v) && game.values[u] + game.values[v] === game.sumTarget) { pair = [u, v]; break; }
      }
    }
    assert.ok(pair);
    clock += 300;
    assert.equal(game.click(pair[0]).type, 'select');
    const res = game.click(pair[1]);
    if (res.tierUp === 1) sawTier1 = true;
    if (res.tierUp === 2) sawTier2 = true;
    assert.equal(res.type, p === SUMLINK_TARGET_PAIRS - 1 ? 'finish' : 'correct');
  }
  assert.equal(sawTier1, true);
  assert.equal(sawTier2, true);
  const run = game.result('butterfly');
  assert.equal(run.mistakes, 1);
  assert.equal(run.penaltyMs, 2000);
  assert.ok(isCurrentRun(run));
});

test('contagion escalates with 1/2/3 seeds, negative numbers & min/max flips on stage 2-3, and breaches at 24 infected', () => {
  const cells = makeCells('butterfly', seededRandom('focuscells-v1-butterfly'));
  const adj = buildAdjacency(cells);
  let clock = 0;
  const game = new Game('contagion', seededRandom('contagion-win-1'), () => clock, { adjacency: adj });
  game.start();
  assert.equal(CONTAGION_BREACH_LIMIT, 24);
  assert.equal(game.infected.size, 1);
  const frontier0 = game.contagionFrontier();
  const target0 = game.contagionTargetIndex();
  const wrong0 = frontier0.find(id => id !== target0);
  const err = game.click(wrong0);
  assert.equal(err.type, 'error');
  assert.equal(err.penalty, 2000);
  let sawFlip = false;
  for (let stage = 1; stage <= CONTAGION_STAGES; stage++) {
    assert.equal(game.round, stage);
    if (stage === 2) {
      assert.equal(game.infected.size, 2);
      assert.ok(game.values.some(v => v < 0), 'Expected negative numbers on stage 2');
    }
    if (stage === 3) {
      assert.equal(game.infected.size, 3);
      assert.ok(game.values.some(v => v < 0), 'Expected negative numbers on stage 3');
    }
    let safety = 0;
    while (game.status === 'playing' && safety++ < 60) {
      clock += 100;
      const target = game.contagionTargetIndex();
      assert.ok(target >= 0);
      const res = game.click(target);
      if (res.ruleFlipped) sawFlip = true;
      if (res.type === 'round') {
        assert.equal(res.stagesCleared, stage);
        game.nextRound();
        break;
      }
      if (res.type === 'finish') {
        assert.equal(res.masterClear, true);
        break;
      }
    }
  }
  assert.equal(sawFlip, true, `Expected min/max rule flip after ${CONTAGION_FLIP_WALLS} walls on stage 2/3`);
  assert.equal(game.status, 'finished');
  const winRun = game.result('butterfly');
  assert.equal(winRun.stagesCleared, 3);
  assert.ok(winRun.wallsBuilt >= 10);
  assert.equal(winRun.totalCs, contagionRankCs(3, winRun.rawMs, winRun.penaltyMs));
  assert.ok(isCurrentRun(winRun));

  let clock2 = 0;
  const breachGame = new Game('contagion', seededRandom('contagion-breach-1'), () => clock2, { adjacency: adj });
  breachGame.start();
  let breached = false;
  for (let t = 0; t < 40 && !breached; t++) {
    clock2 += 2500;
    const step = breachGame.stepContagion();
    if (step.breached) breached = true;
  }
  assert.equal(breached, true);
  assert.ok(breachGame.infected.size >= CONTAGION_BREACH_LIMIT);
  const breachRun = breachGame.result('butterfly');
  assert.equal(breachRun.stagesCleared, 0);
  assert.ok(isCurrentRun(breachRun));
  assert.ok(compareRecords(winRun, breachRun) < 0);
});

test('CHROMA_COLORS provides unique CVD symbols/markers and formatResetCountdown formats UTC countdown', () => {
  const symbols = CHROMA_ORDER.map(c => CHROMA_COLORS[c].symbol);
  const markers = CHROMA_ORDER.map(c => CHROMA_COLORS[c].marker);
  assert.deepEqual(symbols, ['●', '▲', '◆']);
  assert.deepEqual(markers, ['circle', 'triangle', 'diamond']);
  assert.equal(formatResetCountdown(Date.UTC(2026, 11, 13, 18, 30, 0)), '距每日重置尚餘 5 小時');
  assert.equal(formatResetCountdown(Date.UTC(2026, 11, 13, 23, 45, 0)), '距每日重置尚餘 15 分鐘');
});
