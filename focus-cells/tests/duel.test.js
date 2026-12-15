import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DUEL_MAJORITY,
  DUEL_TACTIC_IDS,
  DUEL_TACTIC_SLOTS,
  DUEL_LOBBY_TTL_MS,
  DUEL_LOBBY_LIMIT,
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
  validDuelConfig,
  normalizeDuelLobbyList,
  formatDuelRoomAge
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
  for (const key of ['code', 'status', 'variant', 'winMode', 'shape', 'seed', 'round', 'hostUid', 'hostName', 'guestUid', 'guestName', 'startedAt', 'forfeitBy', 'rematchA', 'rematchB', 'tacticsEnabled', 'isPublic', 'createdAt', 'updatedAt', 'claims', 'tactics']) {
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
  assert.equal(tacticRule['.validate'].includes('ink'), false);
  assert.equal(tacticRule.id['.validate'].includes('ink'), false);
  for (const id of DUEL_TACTIC_IDS) {
    assert.ok(tacticRule['.validate'].includes(id), `Missing ${id} in $tacticKey regex`);
    assert.ok(tacticRule.id['.validate'].includes(`'${id}'`), `Missing ${id} in tactic id rule`);
  }
  const lobbyRoot = rules.rules.fc_duel_lobby;
  assert.equal(lobbyRoot['.read'], 'auth != null');
  assert.deepEqual(lobbyRoot['.indexOn'], ['createdAt']);
  const lobbyEntry = lobbyRoot.$code;
  for (const key of ['code', 'hostUid', 'hostName', 'shape', 'variant', 'winMode', 'tacticsEnabled', 'createdAt']) {
    assert.ok(key in lobbyEntry, `Missing explicit lobby key in database.rules.json: ${key}`);
  }
  assert.equal(lobbyEntry.$other['.validate'], false);
});

test('normalizeDuelLobbyList filters stale/invalid rooms, sorts newest-first, caps at 30, and formatDuelRoomAge formats relative age', () => {
  const now = 2_000_000_000;
  const raw = {
    '10001': { code: '10001', hostUid: 'u1', hostName: '房主甲', shape: 'circle', variant: 'order', winMode: 'majority', tacticsEnabled: true, createdAt: now - 30_000 },
    '10002': { code: '10002', hostUid: 'u2', hostName: '房主乙', shape: 'heart', variant: 'blitz', winMode: 'full', tacticsEnabled: false, createdAt: now - 5_000 },
    // Stale (> 15 min) should be dropped.
    '10003': { code: '10003', hostUid: 'u3', hostName: '過期房', shape: 'circle', variant: 'order', winMode: 'majority', tacticsEnabled: true, createdAt: now - DUEL_LOBBY_TTL_MS - 1000 },
    // Invalid shape & mismatched code should be dropped.
    '10004': { code: '10004', hostUid: 'u4', hostName: '壞形狀', shape: 'rectangle', variant: 'order', winMode: 'majority', tacticsEnabled: true, createdAt: now - 1000 },
    '10005': { code: '99999', hostUid: 'u5', hostName: '碼不符', shape: 'circle', variant: 'order', winMode: 'majority', tacticsEnabled: true, createdAt: now - 1000 }
  };
  const list = normalizeDuelLobbyList(raw, now);
  assert.deepEqual(list.map(r => r.code), ['10002', '10001']);
  assert.equal(list[0].tacticsEnabled, false);
  assert.equal(list[1].tacticsEnabled, true);

  // Verify 30-room cap.
  const bulk = {};
  for (let i = 0; i < 40; i++) {
    const c = String(20000 + i);
    bulk[c] = { code: c, hostUid: `u${i}`, hostName: `P${i}`, shape: 'circle', variant: 'order', winMode: 'majority', tacticsEnabled: true, createdAt: now - i * 1000 };
  }
  assert.equal(normalizeDuelLobbyList(bulk, now).length, DUEL_LOBBY_LIMIT);

  assert.equal(formatDuelRoomAge(now - 4_000, now), '剛剛');
  assert.equal(formatDuelRoomAge(now - 35_000, now), '35 秒前');
  assert.equal(formatDuelRoomAge(now - 180_000, now), '3 分鐘前');
});

test('pickDuelTactics independently deals 3 random tactics per player across all 12 tactics (no ink), allowing overlap while keeping hands distinct', () => {
  assert.equal(DUEL_TACTIC_IDS.length, 12);
  assert.equal(DUEL_TACTIC_IDS.includes('ink'), false);
  const seenA = new Set();
  const seenB = new Set();
  let overlapSeeds = 0;
  for (let i = 0; i < 120; i++) {
    const seed = `duel-tactic-seed-${i}`;
    const first = pickDuelTactics(seed);
    const second = pickDuelTactics(seed);
    assert.deepEqual(first, second);
    assert.equal(first.A.length, DUEL_TACTIC_SLOTS);
    assert.equal(first.B.length, DUEL_TACTIC_SLOTS);
    assert.equal(new Set(first.A).size, DUEL_TACTIC_SLOTS);
    assert.equal(new Set(first.B).size, DUEL_TACTIC_SLOTS);
    const setA = new Set(first.A);
    assert.equal(first.B.every(id => setA.has(id)), false, 'A and B hands should not be identical sets');
    if (first.B.some(id => setA.has(id))) overlapSeeds++;
    for (const id of first.A) {
      assert.ok(DUEL_TACTIC_IDS.includes(id));
      seenA.add(id);
    }
    for (const id of first.B) {
      assert.ok(DUEL_TACTIC_IDS.includes(id));
      seenB.add(id);
    }
  }
  assert.ok(overlapSeeds > 10, `Expected overlapping hands to occur naturally, got ${overlapSeeds}`);
  assert.equal(seenA.size, DUEL_TACTIC_IDS.length);
  assert.equal(seenB.size, DUEL_TACTIC_IDS.length);
});

test('shuffle tactic rearranges only unclaimed cells and keeps 1..60 bijection even with concurrent claim', () => {
  // Find a deterministic seed where A receives 'shuffle'.
  let seed = '';
  for (let i = 0; i < 100; i++) {
    const candidate = `shuffle-seed-${i}`;
    if (pickDuelTactics(candidate).A.includes('shuffle')) { seed = candidate; break; }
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

test('steal tactic transfers opponent territory, supports counter-steal on overlap, rejects undealt role cast, and triggers 31-cell walk-off win', () => {
  let seedAOnly = '';
  let seedBoth = '';
  for (let i = 0; i < 200; i++) {
    const candidate = `steal-seed-${i}`;
    const dealt = pickDuelTactics(candidate);
    if (!seedAOnly && dealt.A.includes('steal') && !dealt.B.includes('steal')) seedAOnly = candidate;
    if (!seedBoth && dealt.A.includes('steal') && dealt.B.includes('steal')) seedBoth = candidate;
    if (seedAOnly && seedBoth) break;
  }
  assert.ok(seedAOnly && seedBoth);
  const claims = {};
  for (let s = 1; s <= 30; s++) claims[String(s)] = { cell: s - 1, by: 'A', at: 1000 + s * 10 };
  claims['31'] = { cell: 30, by: 'B', at: 1500 };
  const raw = {
    code: '48291',
    status: 'playing',
    variant: 'order',
    winMode: 'majority',
    seed: seedAOnly,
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

  // When only A holds 'steal', B's forged cast is rejected.
  const forgedRaw = {
    code: '48291',
    status: 'playing',
    variant: 'order',
    winMode: 'majority',
    seed: seedAOnly,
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
  const forgedMat = materializeDuelRoom(forgedRaw);
  assert.equal(forgedMat.owners['12'], 'A');
  assert.equal(forgedMat.scoreA, 2);
  assert.equal(forgedMat.scoreB, 0);
  assert.deepEqual(forgedMat.usedTactics.B, []);

  // When both A and B overlap on 'steal', counter-steal transfers cell 12 back to B.
  const counterMat = materializeDuelRoom({
    ...forgedRaw,
    seed: seedBoth
  });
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

test('reflect tactic bounces opponent freeze, steal, and seal once within 12s and stops after consumption or expiry', () => {
  let seedFreeze = '', seedSteal = '', seedSeal = '';
  for (let i = 0; i < 4000; i++) {
    const c = `reflect-seed-${i}`;
    const d = pickDuelTactics(c);
    if (!seedFreeze && d.A.includes('reflect') && d.B.includes('freeze') && d.B.includes('invert')) seedFreeze = c;
    if (!seedSteal && d.A.includes('reflect') && d.B.includes('steal')) seedSteal = c;
    if (!seedSeal && d.A.includes('reflect') && d.B.includes('seal')) seedSeal = c;
    if (seedFreeze && seedSteal && seedSeal) break;
  }
  assert.ok(seedFreeze && seedSteal && seedSeal);

  // 1. Freeze bounces back onto B; subsequent invert hits A normally because shield was consumed.
  const mat1 = materializeDuelRoom({
    code: '48291', status: 'playing', variant: 'order', winMode: 'majority', seed: seedFreeze, round: 1, tacticsEnabled: true,
    claims: {},
    tactics: {
      r1: {
        A_reflect: { id: 'reflect', by: 'A', step: 1, at: 1000 },
        B_freeze: { id: 'freeze', by: 'B', step: 1, at: 4000 },
        B_invert: { id: 'invert', by: 'B', step: 1, at: 8000 }
      }
    }
  });
  assert.equal(mat1.reflectConsumed.A, true);
  const freezeEv = mat1.tacticEvents.find(e => e.id === 'freeze');
  const invertEv = mat1.tacticEvents.find(e => e.id === 'invert');
  assert.equal(freezeEv.reflected, true);
  assert.equal(freezeEv.effectiveTarget, 'B');
  assert.equal(invertEv.reflected, false);
  assert.equal(invertEv.effectiveTarget, 'A');

  // 2. Expired shield (> 12s) does not bounce.
  const matExp = materializeDuelRoom({
    code: '48291', status: 'playing', variant: 'order', winMode: 'majority', seed: seedFreeze, round: 1, tacticsEnabled: true,
    claims: {},
    tactics: {
      r1: {
        A_reflect: { id: 'reflect', by: 'A', step: 1, at: 1000 },
        B_freeze: { id: 'freeze', by: 'B', step: 1, at: 14000 }
      }
    }
  });
  assert.equal(matExp.reflectConsumed.A, false);
  assert.equal(matExp.tacticEvents.find(e => e.id === 'freeze').reflected, false);

  // 3. Reflected steal transfers B's last owned cell to A instead of stealing A's cell.
  const matSteal = materializeDuelRoom({
    code: '48291', status: 'playing', variant: 'order', winMode: 'majority', seed: seedSteal, round: 1, tacticsEnabled: true,
    claims: {
      r1: {
        1: { cell: 4, by: 'A', at: 1000 },
        2: { cell: 9, by: 'B', at: 1100 }
      }
    },
    tactics: {
      r1: {
        A_reflect: { id: 'reflect', by: 'A', step: 3, at: 1200 },
        B_steal: { id: 'steal', by: 'B', step: 3, targetCell: 4, at: 1500 }
      }
    }
  });
  assert.equal(matSteal.owners['4'], 'A');
  assert.equal(matSteal.owners['9'], 'A');
  assert.equal(matSteal.scoreA, 2);
  assert.equal(matSteal.scoreB, 0);

  // 4. Reflected seal seals one of B's own remaining unused tactics.
  const matSeal = materializeDuelRoom({
    code: '48291', status: 'playing', variant: 'order', winMode: 'majority', seed: seedSeal, round: 1, tacticsEnabled: true,
    claims: {},
    tactics: {
      r1: {
        A_reflect: { id: 'reflect', by: 'A', step: 1, at: 1000 },
        B_seal: { id: 'seal', by: 'B', step: 1, salt: 's1', at: 2000 }
      }
    }
  });
  assert.equal(matSeal.sealedTactics.A.length, 0);
  assert.equal(matSeal.sealedTactics.B.length, 1);
  assert.notEqual(matSeal.sealedTactics.B[0], 'seal');
});

test('double tactic auto-claims next target (+2 territory) within 8s in order & blitz, respects expiry, and preserves shuffle bijection', () => {
  let seed = '';
  for (let i = 0; i < 4000; i++) {
    const c = `double-seed-${i}`;
    const d = pickDuelTactics(c);
    if (d.A.includes('double') && d.B.includes('shuffle')) { seed = c; break; }
  }
  assert.ok(seed);
  const board = makeDuelBoard('order', seed);
  const idx1 = board.indexOf(1);
  const idx2 = board.indexOf(2);
  const idx3 = board.indexOf(3);
  const matOrder = materializeDuelRoom({
    code: '48291', status: 'playing', variant: 'order', winMode: 'majority', seed, round: 1, tacticsEnabled: true,
    claims: {
      r1: {
        1: { cell: idx1, by: 'A', at: 2000 },
        // Step 2 is auto-claimed by A's double; next player writes step 3!
        3: { cell: idx3, by: 'B', at: 4000 }
      }
    },
    tactics: {
      r1: {
        A_double: { id: 'double', by: 'A', step: 1, at: 1500 },
        B_shuffle: { id: 'shuffle', by: 'B', step: 3, salt: 'sh1', at: 3000 }
      }
    }
  });
  assert.equal(matOrder.doubleConsumed.A, true);
  assert.equal(matOrder.owners[String(idx1)], 'A');
  assert.equal(matOrder.owners[String(idx2)], 'A');
  assert.equal(matOrder.owners[String(idx3)], 'B');
  assert.equal(matOrder.scoreA, 2);
  assert.equal(matOrder.scoreB, 1);
  assert.equal(matOrder.step, 4);
  assert.equal(matOrder.bonusClaims.length, 1);
  assert.equal(new Set(matOrder.boardValues).size, 60);
  assert.equal(matOrder.boardValues[idx1], 1);
  assert.equal(matOrder.boardValues[idx2], 2);
  assert.equal(matOrder.boardValues[idx3], 3);

  // Blitz variant also grants +2 territory cleanly.
  const blitzBoard = makeDuelBoard('blitz', seed);
  const t1 = getDuelTarget('blitz', blitzBoard, {}, 1, seed);
  const bIdx1 = blitzBoard.findIndex(v => t1.matches(v));
  const matBlitz = materializeDuelRoom({
    code: '48291', status: 'playing', variant: 'blitz', winMode: 'majority', seed, round: 1, tacticsEnabled: true,
    claims: { r1: { 1: { cell: bIdx1, by: 'A', at: 2000 } } },
    tactics: { r1: { A_double: { id: 'double', by: 'A', step: 1, at: 1000 } } }
  });
  assert.equal(matBlitz.doubleConsumed.A, true);
  assert.equal(matBlitz.scoreA, 2);
  assert.equal(matBlitz.step, 3);

  // Claim after 8s expiry does NOT trigger double.
  const matLate = materializeDuelRoom({
    code: '48291', status: 'playing', variant: 'order', winMode: 'majority', seed, round: 1, tacticsEnabled: true,
    claims: { r1: { 1: { cell: idx1, by: 'A', at: 11000 } } },
    tactics: { r1: { A_double: { id: 'double', by: 'A', step: 1, at: 1000 } } }
  });
  assert.equal(matLate.doubleConsumed.A, false);
  assert.equal(matLate.scoreA, 1);
  assert.equal(matLate.step, 2);
});

test('seal tactic deterministically locks an unused opponent tactic and rejects later cast of that sealed tactic', () => {
  let seed = '';
  for (let i = 0; i < 4000; i++) {
    const c = `seal-seed-${i}`;
    if (pickDuelTactics(c).A.includes('seal')) { seed = c; break; }
  }
  assert.ok(seed);
  const probe = materializeDuelRoom({
    code: '48291', status: 'playing', variant: 'order', winMode: 'majority', seed, round: 1, tacticsEnabled: true,
    claims: {},
    tactics: { r1: { A_seal: { id: 'seal', by: 'A', step: 1, salt: 'fixedsalt', at: 1000 } } }
  });
  assert.equal(probe.sealedTactics.B.length, 1);
  const sealedId = probe.sealedTactics.B[0];

  // If B later tries to cast that sealed tactic, parseRoundTactics ignores it.
  const blocked = materializeDuelRoom({
    code: '48291', status: 'playing', variant: 'order', winMode: 'majority', seed, round: 1, tacticsEnabled: true,
    claims: {},
    tactics: {
      r1: {
        A_seal: { id: 'seal', by: 'A', step: 1, salt: 'fixedsalt', at: 1000 },
        [`B_${sealedId}`]: { id: sealedId, by: 'B', step: 1, at: 2000 }
      }
    }
  });
  assert.deepEqual(blocked.usedTactics.B, []);
  assert.equal(blocked.tacticEvents.some(e => e.by === 'B' && e.id === sealedId), false);
});
