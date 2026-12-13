import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DUEL_MAJORITY,
  generateRoomCode,
  normalizeRoomCode,
  isValidRoomCode,
  cleanDuelName,
  makeDuelBoard,
  getDuelTarget,
  evaluateDuelWinner,
  applyDuelClaim,
  validDuelConfig
} from '../src/duel.js';
import { seededRandom } from '../src/game.js';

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
