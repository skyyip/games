import { SHAPES, makeBlitzValues, seededRandom, shuffle } from './game.js';

export const DUEL_VARIANTS = ['order', 'blitz'];
export const DUEL_WIN_MODES = ['majority', 'full'];
export const DUEL_VARIANT_LABELS = {
  order: '1–60 順序搶點',
  blitz: '動態微任務搶點'
};
export const DUEL_WIN_LABELS = {
  majority: '先達 31 格過半勝',
  full: '清空全盤 60 格'
};
export const DUEL_MAJORITY = 31;
export const DUEL_WRONG_LOCK_MS = 800;
export const DUEL_COUNTDOWN_MS = 3000;

export function generateRoomCode(random = Math.random) {
  return String(Math.floor(random() * 100000)).padStart(5, '0');
}

export function normalizeRoomCode(input) {
  return String(input ?? '').replace(/\D/g, '').slice(0, 5);
}

export function isValidRoomCode(code) {
  return typeof code === 'string' && /^\d{5}$/.test(code);
}

export function cleanDuelName(name, fallback = '專注玩家') {
  const cleaned = String(name ?? '').trim().replace(/\s+/g, ' ').slice(0, 16);
  return cleaned || fallback;
}

export function makeDuelSeed(code, round = 1, salt = Date.now()) {
  return `duel-${code}-r${round}-${salt.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export function makeDuelBoard(variant, seed) {
  const random = seededRandom(`focuscells-duel-${variant}-${seed}`);
  if (variant === 'blitz') return makeBlitzValues(random);
  return shuffle(Array.from({ length: 60 }, (_, i) => i + 1), random);
}

function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
  return true;
}

function isPerfectSquare(n) {
  if (n < 1) return false;
  const root = Math.round(Math.sqrt(n));
  return root * root === n;
}

function buildDuelBlitzCandidates(values, owners) {
  const remaining = [];
  for (let i = 0; i < values.length; i++) {
    if (!owners[String(i)]) remaining.push({ index: i, value: values[i] });
  }
  if (!remaining.length) return [];

  const maxVal = Math.max(...remaining.map(c => c.value));
  const minVal = Math.min(...remaining.map(c => c.value));
  const evens = remaining.filter(c => Math.abs(c.value) % 2 === 0);
  const odds = remaining.filter(c => Math.abs(c.value) % 2 === 1);
  const negatives = remaining.filter(c => c.value < 0);
  const gt800 = remaining.filter(c => c.value > 800);
  const lt50 = remaining.filter(c => c.value > 0 && c.value < 50);
  const mult3 = remaining.filter(c => c.value > 0 && c.value % 3 === 0);
  const mult5 = remaining.filter(c => c.value > 0 && c.value % 5 === 0);
  const twoDigits = remaining.filter(c => c.value >= 10 && c.value <= 99);
  const hundreds = remaining.filter(c => c.value >= 100 && c.value <= 999);
  const primes = remaining.filter(c => c.value > 1 && isPrime(c.value));
  const squares = remaining.filter(c => isPerfectSquare(c.value));

  const candidates = [
    {
      ruleType: 'max',
      label: '最大的數',
      hint: '全場剩餘格中數值最大的一格',
      matches: v => v === maxVal
    },
    {
      ruleType: 'min',
      label: '最小的數',
      hint: '全場剩餘格中數值最小的一格（含負數）',
      matches: v => v === minVal
    }
  ];

  if (evens.length) {
    const minEven = Math.min(...evens.map(c => c.value));
    candidates.push({
      ruleType: 'min_even',
      label: '最小的偶數',
      hint: '在所有偶數中搶下最小那格',
      matches: v => v === minEven
    });
  }
  if (odds.length) {
    const maxOdd = Math.max(...odds.map(c => c.value));
    candidates.push({
      ruleType: 'max_odd',
      label: '最大的奇數',
      hint: '在所有奇數中搶下最大那格',
      matches: v => v === maxOdd
    });
  }
  if (negatives.length) {
    candidates.push({
      ruleType: 'negative',
      label: '任意負數',
      hint: '搶點任一帶有「−」號的負數',
      matches: v => v < 0
    });
  }
  if (gt800.length) {
    candidates.push({
      ruleType: 'gt_800',
      label: '大於 800 的數',
      hint: '搶點任一大於 800 的數字',
      matches: v => v > 800
    });
  }
  if (lt50.length) {
    candidates.push({
      ruleType: 'lt_50',
      label: '1–49 的正數',
      hint: '搶點任一介於 1 與 49 之間的正數',
      matches: v => v > 0 && v < 50
    });
  }
  if (mult3.length) {
    candidates.push({
      ruleType: 'mult_3',
      label: '3 的倍數',
      hint: '搶點任一正的 3 的倍數',
      matches: v => v > 0 && v % 3 === 0
    });
  }
  if (mult5.length) {
    candidates.push({
      ruleType: 'mult_5',
      label: '5 的倍數',
      hint: '搶點任一尾數為 0 或 5 的正數',
      matches: v => v > 0 && v % 5 === 0
    });
  }
  if (twoDigits.length) {
    candidates.push({
      ruleType: 'two_digit',
      label: '兩位正數',
      hint: '搶點任一 10–99 的兩位正數',
      matches: v => v >= 10 && v <= 99
    });
  }
  if (hundreds.length) {
    candidates.push({
      ruleType: 'three_digit',
      label: '三位正數',
      hint: '搶點任一 100–999 的三位正數',
      matches: v => v >= 100 && v <= 999
    });
  }
  if (primes.length) {
    candidates.push({
      ruleType: 'prime',
      label: '質數',
      hint: '搶點任一只能被 1 與自身整除的正整數',
      matches: v => v > 1 && isPrime(v)
    });
  }
  if (squares.length) {
    candidates.push({
      ruleType: 'square',
      label: '完全平方數',
      hint: '搶點任一完全平方數（如 4、9、16、25…）',
      matches: v => isPerfectSquare(v)
    });
  }

  // Last-digit micro-tasks from remaining positive digits.
  const digitBuckets = new Map();
  for (const c of remaining) {
    const d = Math.abs(c.value) % 10;
    digitBuckets.set(d, (digitBuckets.get(d) || 0) + 1);
  }
  const availableDigits = [...digitBuckets.keys()].sort((a, b) => a - b);
  for (const digit of availableDigits) {
    candidates.push({
      ruleType: `end_${digit}`,
      label: `尾數為 ${digit} 的數`,
      hint: `搶點任一個位數是 ${digit} 的數字`,
      matches: v => Math.abs(v) % 10 === digit
    });
  }

  return candidates;
}

export function getDuelTarget(variant, values, owners = {}, step = 1, seed = '') {
  if (variant === 'order') {
    const targetNumber = step;
    return {
      ruleType: 'order',
      label: String(targetNumber),
      promptPrefix: '搶點數字',
      hint: `先搶點數字 ${targetNumber} 即佔領該格！`,
      matches: (value, index) => !owners[String(index)] && value === targetNumber
    };
  }
  const candidates = buildDuelBlitzCandidates(values, owners);
  if (!candidates.length) {
    return {
      ruleType: 'done',
      label: '搶地完成',
      promptPrefix: '',
      hint: '',
      matches: () => false
    };
  }
  const random = seededRandom(`focuscells-duel-task-${seed}-${step}`);
  const picked = candidates[Math.floor(random() * candidates.length)];
  return {
    ruleType: picked.ruleType,
    label: picked.label,
    promptPrefix: '搶點',
    hint: picked.hint,
    matches: (value, index) => !owners[String(index)] && picked.matches(value)
  };
}

export function evaluateDuelWinner(scoreA, scoreB, winMode = 'majority') {
  if (winMode === 'majority') {
    if (scoreA >= DUEL_MAJORITY) return 'A';
    if (scoreB >= DUEL_MAJORITY) return 'B';
  }
  if (scoreA + scoreB >= 60) {
    if (scoreA > scoreB) return 'A';
    if (scoreB > scoreA) return 'B';
    return 'draw';
  }
  return null;
}

export function materializeDuelRoom(raw, optimisticClaims = null) {
  if (!raw) return null;
  const round = raw.round || 1;
  const roundClaims = raw.claims?.[`r${round}`] || {};
  const owners = {};
  let scoreA = 0;
  let scoreB = 0;
  let step = 1;
  let lastClaim = null;

  const consume = (claim, stepNum) => {
    if (!claim || (claim.by !== 'A' && claim.by !== 'B')) return false;
    if (!Number.isInteger(claim.cell) || claim.cell < 0 || claim.cell >= 60) return false;
    const key = String(claim.cell);
    if (key in owners) return false;
    owners[key] = claim.by;
    if (claim.by === 'A') scoreA++;
    else scoreB++;
    lastClaim = { cell: claim.cell, by: claim.by, step: stepNum };
    return true;
  };

  while (step <= 60) {
    const authClaim = roundClaims[String(step)];
    if (!authClaim) break;
    consume(authClaim, step);
    step++;
  }

  const authoritativeStep = step;
  const authoritativeOwners = { ...owners };

  // Layer any in-flight local optimistic claims for steps not yet confirmed by RTDB.
  if (optimisticClaims && !raw.forfeitBy && raw.status === 'playing') {
    while (step <= 60) {
      const pending = optimisticClaims.get(step);
      if (!pending) break;
      if (!consume(pending, step)) break;
      step++;
    }
  }

  const forfeitBy = raw.forfeitBy || null;
  let winner = null;
  if (forfeitBy) {
    winner = raw.guestUid ? (forfeitBy === 'A' ? 'B' : 'A') : null;
  } else {
    winner = evaluateDuelWinner(scoreA, scoreB, raw.winMode || 'majority');
  }
  const status = forfeitBy || winner ? 'finished' : raw.status;

  return {
    ...raw,
    round,
    owners,
    authoritativeOwners,
    authoritativeStep,
    scoreA,
    scoreB,
    step,
    lastClaim,
    forfeitBy,
    winner,
    status
  };
}

export function applyDuelClaim(room, role, cellIndex, values) {
  if (!room || room.status !== 'playing') return { ok: false, reason: 'not_playing' };
  if (role !== 'A' && role !== 'B') return { ok: false, reason: 'invalid_role' };
  if (!Number.isInteger(cellIndex) || cellIndex < 0 || cellIndex >= 60) return { ok: false, reason: 'invalid_cell' };
  const owners = room.owners || {};
  const key = String(cellIndex);
  if (key in owners) return { ok: false, reason: 'claimed', claimedBy: owners[key] };

  const target = getDuelTarget(room.variant, values, owners, room.step, room.seed);
  if (!target.matches(values[cellIndex], cellIndex)) {
    return { ok: false, reason: 'wrong', target };
  }

  const nextOwners = { ...owners, [key]: role };
  const nextScoreA = role === 'A' ? room.scoreA + 1 : room.scoreA;
  const nextScoreB = role === 'B' ? room.scoreB + 1 : room.scoreB;
  const nextStep = room.step + 1;
  const nextWinner = evaluateDuelWinner(nextScoreA, nextScoreB, room.winMode);
  const nextStatus = nextWinner ? 'finished' : 'playing';

  return {
    ok: true,
    patch: {
      owners: nextOwners,
      scoreA: nextScoreA,
      scoreB: nextScoreB,
      step: nextStep,
      lastClaim: { cell: cellIndex, by: role, step: room.step },
      status: nextStatus,
      winner: nextWinner
    }
  };
}

export function validDuelConfig({ variant, winMode, shape }) {
  return DUEL_VARIANTS.includes(variant) && DUEL_WIN_MODES.includes(winMode) && SHAPES.includes(shape);
}
