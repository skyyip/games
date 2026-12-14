import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DUEL_MAJORITY,
  DUEL_TACTIC_IDS,
  DUEL_TACTIC_SLOTS,
  pickDuelTactics,
  getDuelRadarCells,
  generateRoomCode,
  normalizeRoomCode,
  isValidRoomCode,
  cleanDuelName,
  makeDuelBoard,
  getDuelTarget,
  evaluateDuelWinner,
  materializeDuelRoom,
  applyDuelClaim,
  validDuelConfig
} from '../src/duel.js';
import { seededRandom } from '../src/game.js';
import { makeCells, buildAdjacency } from '../src/geometry.js';

test('room code generation, normalization, and validation enforce strict 5-digit codes', () => {
  for (let i = 0; i < 40; i++) {
    const code = generateRoomCode(seededRandom(`code-${i}`));
    assert.ok(isValidRoomCode(code), `Invalid code: ${code}`);
    assert.equal(code.length, 5);
  }
  assert.equal(normalizeRoomCode(' 48a29-199 '), '48291');
  assert.equal(isValidRoomCode('00042'), true);
  assert.equal(isValidRoomCode('1234'), false);
  assert.equal(isValidRoomCode('1234a'), false);
  assert.equal(cleanDuelName('  藍方   選手  ', '預設'), '藍方 選手');
  assert.equal(cleanDuelName('   ', '預設'), '預設');
  assert.equal(validDuelConfig({ variant: 'order', winMode: 'majority', shape: 'heart' }), true);
  assert.equal(validDuelConfig({ variant: 'order', winMode: 'majority', shape: 'rectangle' }), false);
});

test('1v1 Turf Duel order variant shares identical board, prevents double claim, and resolves 31-cell majority win', () => {
  const seed = 'duel-48291-r1-test';
  const boardA = makeDuelBoard('order', seed);
  const boardB = makeDuelBoard('order', seed);
  assert.deepEqual(boardA, boardB);
  assert.equal(boardA.length, 60);
  assert.equal(new Set(boardA).size, 60);

  let room = { status: 'playing', variant: 'order', winMode: 'majority', seed, owners: {}, scoreA: 0, scoreB: 0, step: 1, winner: null };
  // Wrong number rejected.
  const wrongIdx = boardA.indexOf(2);
  assert.equal(applyDuelClaim(room, 'A', wrongIdx, boardA).reason, 'wrong');

  // Race until Player A hits 31 cells (A takes 31, B takes 15).
  let aTurns = 0, bTurns = 0;
  for (let n = 1; n <= 60 && room.status === 'playing'; n++) {
    const idx = boardA.indexOf(n);
    const role = (n % 3 === 0 && bTurns < 15) ? 'B' : 'A';
    const res = applyDuelClaim(room, role, idx, boardA);
    assert.equal(res.ok, true);
    if (role === 'A') aTurns++; else bTurns++;
    // Second claim on same cell fails cleanly.
    const dup = applyDuelClaim({ ...room, ...res.patch }, role === 'A' ? 'B' : 'A', idx, boardA);
    assert.equal(dup.ok, false);
    room = { ...room, ...res.patch };
  }
  assert.equal(room.status, 'finished');
  assert.equal(room.winner, 'A');
  assert.equal(room.scoreA, DUEL_MAJORITY);
  assert.equal(room.scoreB, bTurns);
});

test('1v1 Turf Duel blitz variant stays solvable across all 60 cells and supports 30:30 full-board draw', () => {
  const seed = 'duel-99102-r1-blitz';
  const values = makeDuelBoard('blitz', seed);
  assert.equal(values.length, 60);
  assert.equal(new Set(values).size, 60);

  let room = { status: 'playing', variant: 'blitz', winMode: 'full', seed, owners: {}, scoreA: 0, scoreB: 0, step: 1, winner: null };
  for (let step = 1; step <= 60; step++) {
    const targetA = getDuelTarget('blitz', values, room.owners, step, seed);
    const targetB = getDuelTarget('blitz', values, room.owners, step, seed);
    assert.equal(targetA.label, targetB.label);
    const validIdx = values.findIndex((v, i) => targetA.matches(v, i));
    assert.ok(validIdx >= 0, `Unsolvable blitz duel step ${step}: ${targetA.label}`);
    const role = step % 2 === 1 ? 'A' : 'B';
    const res = applyDuelClaim(room, role, validIdx, values);
    assert.equal(res.ok, true);
    room = { ...room, ...res.patch };
  }
  assert.equal(room.status, 'finished');
  assert.equal(room.scoreA, 30);
  assert.equal(room.scoreB, 30);
  assert.equal(room.winner, 'draw');
  assert.equal(evaluateDuelWinner(31, 29, 'full'), 'A');
});

test('materializeDuelRoom derives scores, optimistic overlay, win detection, and forfeit from RTDB claims', () => {
  const raw = {
    code: '48291',
    status: 'playing',
    variant: 'order',
    winMode: 'majority',
    round: 1,
    hostUid: 'u1',
    guestUid: 'u2',
    claims: {
      r1: {
        1: { cell: 10, by: 'A', at: 1000 },
        2: { cell: 22, by: 'B', at: 1100 }
      }
    }
  };
  const base = materializeDuelRoom(raw);
  assert.equal(base.step, 3);
  assert.equal(base.scoreA, 1);
  assert.equal(base.scoreB, 1);
  assert.equal(base.owners['10'], 'A');
  assert.equal(base.owners['22'], 'B');
  assert.equal(base.status, 'playing');

  // Layer 0ms local optimistic claim on step 3 before RTDB echoes back.
  const optimistic = new Map([[3, { cell: 5, by: 'A' }]]);
  const projected = materializeDuelRoom(raw, optimistic);
  assert.equal(projected.step, 4);
  assert.equal(projected.scoreA, 2);
  assert.equal(projected.owners['5'], 'A');
  assert.equal(projected.authoritativeStep, 3);

  // Forfeit immediately settles winner for opponent.
  const forfeited = materializeDuelRoom({ ...raw, forfeitBy: 'B' });
  assert.equal(forfeited.status, 'finished');
  assert.equal(forfeited.winner, 'A');
});

test('RTDB database.rules.json declares explicit child rules alongside every $other false guard', () => {
  const rules = JSON.parse(readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'));
  const roomRule = rules.rules.fc_duels.$code;
  for (const key of ['code', 'status', 'variant', 'winMode', 'shape', 'seed', 'round', 'hostUid', 'hostName', 'guestUid', 'guestName', 'startedAt', 'forfeitBy', 'rematchA', 'rematchB', 'tacticsEnabled', 'createdAt', 'updatedAt', 'claims', 'tactics']) {
    assert.ok(key in roomRule, `Missing explicit room key in database.rules.json: ${key}`);
  }
  const stepRule = roomRule.claims.$roundKey.$step;
  for (const key of ['cell', 'by', 'at']) {
    assert.ok(key in stepRule, `Missing explicit claim key in database.rules.json: ${key}`);
  }
  assert.equal(stepRule.$other['.validate'], false);
  const tacticRule = roomRule.tactics.$roundKey.$tacticKey;
  for (const key of ['id', 'by', 'step', 'at', 'salt', 'targetCell']) {
    assert.ok(key in tacticRule, `Missing explicit tactic key in database.rules.json: ${key}`);
  }
  assert.equal(tacticRule.$other['.validate'], false);
});

test('pickDuelTactics draws 3 unique deterministic tactics per round across all 7 tactics', () => {
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const seed = `duel-tactic-seed-${i}`;
    const first = pickDuelTactics(seed);
    const second = pickDuelTactics(seed);
    assert.deepEqual(first, second);
    assert.equal(first.length, DUEL_TACTIC_SLOTS);
    assert.equal(new Set(first).size, DUEL_TACTIC_SLOTS);
    for (const id of first) {
      assert.ok(DUEL_TACTIC_IDS.includes(id));
      seen.add(id);
    }
  }
  assert.equal(seen.size, DUEL_TACTIC_IDS.length);
});

test('shuffle tactic rearranges only unclaimed cells and keeps 1..60 bijection even with concurrent claim', () => {
  // Find a deterministic seed that includes 'shuffle'.
  let seed = '';
  for (let i = 0; i < 100; i++) {
    const candidate = `shuffle-seed-${i}`;
    if (pickDuelTactics(candidate).includes('shuffle')) { seed = candidate; break; }
  }
  assert.ok(seed);
  const initial = makeDuelBoard('order', seed);
  const idx1 = initial.indexOf(1);
  const idx2 = initial.indexOf(2);
  const idx3 = initial.indexOf(3);
  const raw = {
    code: '48291',
    status: 'playing',
    variant: 'order',
    winMode: 'majority',
    seed,
    round: 1,
    tacticsEnabled: true,
    claims: {
      r1: {
        1: { cell: idx1, by: 'A', at: 1000 },
        2: { cell: idx2, by: 'B', at: 1050 },
        // Concurrent in-flight claim right after shuffle at t=1080.
        3: { cell: idx3, by: 'A', at: 1085 }
      }
    },
    tactics: {
      r1: {
        A_shuffle: { id: 'shuffle', by: 'A', step: 3, salt: 'abc123', at: 1080 }
      }
    }
  };
  const mat = materializeDuelRoom(raw);
  assert.equal(mat.shuffleCount, 1);
  assert.equal(mat.boardValues.length, 60);
  assert.equal(new Set(mat.boardValues).size, 60);
  // Claimed cells keep their claimed numbers intact.
  assert.equal(mat.boardValues[idx1], 1);
  assert.equal(mat.boardValues[idx2], 2);
  assert.equal(mat.boardValues[idx3], 3);
  // Unclaimed cells moved compared to initial layout.
  let moved = 0;
  for (let i = 0; i < 60; i++) {
    if (!mat.owners[String(i)] && mat.boardValues[i] !== initial[i]) moved++;
  }
  assert.ok(moved > 30, `Expected unclaimed cells to shuffle, only ${moved} moved`);
});

test('steal tactic transfers opponent territory, supports counter-steal, and triggers 31-cell walk-off win', () => {
  let seed = '';
  for (let i = 0; i < 100; i++) {
    const candidate = `steal-seed-${i}`;
    if (pickDuelTactics(candidate).includes('steal')) { seed = candidate; break; }
  }
  assert.ok(seed);
  const claims = {};
  for (let s = 1; s <= 30; s++) claims[String(s)] = { cell: s - 1, by: 'A', at: 1000 + s * 10 };
  claims['31'] = { cell: 30, by: 'B', at: 1500 };
  const raw = {
    code: '48291',
    status: 'playing',
    variant: 'order',
    winMode: 'majority',
    seed,
    round: 1,
    tacticsEnabled: true,
    claims: { r1: claims },
    tactics: {
      r1: {
        A_steal: { id: 'steal', by: 'A', step: 32, targetCell: 30, at: 1600 }
      }
    }
  };
  const winMat = materializeDuelRoom(raw);
  assert.equal(winMat.owners['30'], 'A');
  assert.equal(winMat.scoreA, 31);
  assert.equal(winMat.scoreB, 0);
  assert.equal(winMat.winner, 'A');
  assert.equal(winMat.status, 'finished');

  // Counter-steal in non-finished state returns cell back to B.
  const midRaw = {
    code: '48291',
    status: 'playing',
    variant: 'order',
    winMode: 'majority',
    seed,
    round: 1,
    tacticsEnabled: true,
    claims: {
      r1: {
        1: { cell: 5, by: 'A', at: 1000 },
        2: { cell: 12, by: 'B', at: 1100 }
      }
    },
    tactics: {
      r1: {
        A_steal: { id: 'steal', by: 'A', step: 3, targetCell: 12, at: 1200 },
        B_steal: { id: 'steal', by: 'B', step: 3, targetCell: 12, at: 1300 }
      }
    }
  };
  const counterMat = materializeDuelRoom(midRaw);
  assert.equal(counterMat.owners['12'], 'B');
  assert.equal(counterMat.scoreA, 1);
  assert.equal(counterMat.scoreB, 1);
});

test('getDuelRadarCells returns target cell and its Voronoi neighbors', () => {
  const seed = 'radar-seed-1';
  const board = makeDuelBoard('order', seed);
  const adj = buildAdjacency(makeCells('circle', seededRandom('focuscells-v1-circle')));
  const zone = getDuelRadarCells('order', board, {}, 1, seed, adj);
  const targetIdx = board.indexOf(1);
  assert.equal(zone[0], targetIdx);
  assert.ok(zone.length >= 4 && zone.length <= 10);
  for (const nb of adj.neighbors[targetIdx]) assert.ok(zone.includes(nb));
});
