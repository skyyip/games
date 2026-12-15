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
export const DUEL_LOBBY_TTL_MS = 15 * 60 * 1000;
export const DUEL_LOBBY_LIMIT = 30;
export const DUEL_TACTIC_SLOTS = 3;
export const DUEL_TACTIC_COOLDOWN_MS = 3000;
export const DUEL_FREEZE_TAPS = 30;
export const DUEL_INVERT_MS = 8000;
export const DUEL_FOG_MS = 7000;
export const DUEL_RADAR_STEPS = 2;
export const DUEL_REFLECT_MS = 12000;
export const DUEL_DOUBLE_MS = 8000;
export const DUEL_GHOST_MS = 8000;
export const DUEL_GHOST_VISIBLE_MS = 700;
export const DUEL_GHOST_HIDDEN_MS = 900;
export const DUEL_MIRROR_MS = 8000;
export const DUEL_AMNESIA_MS = 7000;
export const DUEL_AMNESIA_PEEK_MS = 1200;

export const DUEL_TACTIC_IDS = [
  'shuffle', 'freeze', 'invert', 'fog', 'steal', 'radar',
  'reflect', 'double', 'ghost', 'mirror', 'amnesia', 'seal'
];
export const DUEL_REFLECTABLE_IDS = new Set([
  'freeze', 'invert', 'fog', 'steal', 'ghost', 'mirror', 'amnesia', 'seal'
]);
export const DUEL_TACTICS = {
  shuffle: { id: 'shuffle', name: '移形換位', short: '隨機重排', target: 'shared', desc: '雙方未佔晶格即時隨機重排' },
  freeze: { id: 'freeze', name: '冰凍盤面', short: '冰凍30下', target: 'opponent', taps: DUEL_FREEZE_TAPS, desc: '凍結對手盤面，須連點 30 下破冰' },
  invert: { id: 'invert', name: '乾坤倒轉', short: '180°倒轉', target: 'opponent', durationMs: DUEL_INVERT_MS, desc: '對手盤面旋轉 180° 持續 8 秒' },
  fog: { id: 'fog', name: '探照迷霧', short: '霧裡探照', target: 'opponent', durationMs: DUEL_FOG_MS, desc: '對手盤面起霧，僅手勢探照燈可見 7 秒' },
  steal: { id: 'steal', name: '偷天換日', short: '偷敵1格', target: 'shared', desc: '奪取對手最近佔領的 1 格領地' },
  radar: { id: 'radar', name: '鷹眼雷達', short: '區域提示', target: 'self', steps: DUEL_RADAR_STEPS, desc: '接下來 2 題柔光鎖定目標所在小區域' },
  reflect: { id: 'reflect', name: '以彼之道', short: '反彈1招', target: 'self', durationMs: DUEL_REFLECT_MS, desc: '開啟 12 秒金色護盾，反彈對手下 1 個攻擊錦囊' },
  double: { id: 'double', name: '勢如破竹', short: '下題+2格', target: 'self', durationMs: DUEL_DOUBLE_MS, desc: '8 秒內下 1 次搶點連收下一目標，一次進帳 +2 領地' },
  ghost: { id: 'ghost', name: '隱形墨水', short: '字閃隱形', target: 'opponent', durationMs: DUEL_GHOST_MS, desc: '對手數字閃現 8 秒（亮 0.7s／隱 0.9s），考驗瞬間記憶' },
  mirror: { id: 'mirror', name: '鏡像世界', short: '左右鏡像', target: 'opponent', durationMs: DUEL_MIRROR_MS, desc: '對手盤面與數字水平左右鏡像翻轉 8 秒' },
  amnesia: { id: 'amnesia', name: '失憶迷障', short: '隱藏目標', target: 'opponent', durationMs: DUEL_AMNESIA_MS, desc: '隱藏對手頂部目標提示 7 秒，靠工作記憶搶點' },
  seal: { id: 'seal', name: '封喉鎖技', short: '鎖敵1招', target: 'opponent', desc: '隨機永久封印對手尚未使用的 1 個錦囊' }
};

export function pickDuelTactics(seed) {
  const handA = shuffle(DUEL_TACTIC_IDS, seededRandom(`focuscells-duel-tactics-${seed}-A`)).slice(0, DUEL_TACTIC_SLOTS);
  const setA = new Set(handA);
  let handB = shuffle(DUEL_TACTIC_IDS, seededRandom(`focuscells-duel-tactics-${seed}-B`)).slice(0, DUEL_TACTIC_SLOTS);
  let attempt = 1;
  while (handB.every(id => setA.has(id)) && attempt < 20) {
    handB = shuffle(DUEL_TACTIC_IDS, seededRandom(`focuscells-duel-tactics-${seed}-B-${attempt++}`)).slice(0, DUEL_TACTIC_SLOTS);
  }
  return { A: handA, B: handB };
}

export function getDuelRadarCells(variant, values, owners = {}, step = 1, seed = '', adjacency = null) {
  if (!Array.isArray(values) || !values.length) return [];
  const target = getDuelTarget(variant, values, owners, step, seed);
  let targetIdx = -1;
  for (let i = 0; i < values.length; i++) {
    if (!owners[String(i)] && target.matches(values[i], i)) {
      targetIdx = i;
      break;
    }
  }
  if (targetIdx < 0) return [];
  const neighbors = adjacency?.neighbors?.[targetIdx] || [];
  return [targetIdx, ...neighbors];
}

export function parseRoundTactics(raw, round, tacticsByRole, seed = '') {
  const allowedByRole = {
    A: new Set(Array.isArray(tacticsByRole) ? tacticsByRole : tacticsByRole?.A || []),
    B: new Set(Array.isArray(tacticsByRole) ? tacticsByRole : tacticsByRole?.B || [])
  };
  const roundMap = raw?.tactics?.[`r${round}`] || {};
  const rawEvents = [];
  for (const [key, item] of Object.entries(roundMap)) {
    if (!item || (item.by !== 'A' && item.by !== 'B')) continue;
    if (!allowedByRole[item.by]?.has(item.id)) continue;
    if (key !== `${item.by}_${item.id}`) continue;
    const step = Number(item.step);
    if (!Number.isInteger(step) || step < 1 || step > 60) continue;
    const at = typeof item.at === 'number' && Number.isFinite(item.at) ? item.at : 0;
    rawEvents.push({
      key,
      id: item.id,
      by: item.by,
      step,
      at,
      salt: typeof item.salt === 'string' ? item.salt : '',
      targetCell: Number.isInteger(item.targetCell) && item.targetCell >= 0 && item.targetCell < 60 ? item.targetCell : null
    });
  }
  rawEvents.sort((a, b) =>
    a.at - b.at ||
    (a.id === 'reflect' ? -1 : b.id === 'reflect' ? 1 : 0) ||
    a.step - b.step ||
    a.by.localeCompare(b.by) ||
    a.id.localeCompare(b.id)
  );

  const sealed = { A: new Set(), B: new Set() };
  const usedSet = { A: new Set(), B: new Set() };
  const usedTactics = { A: [], B: [] };
  const activeReflect = { A: null, B: null };
  const reflectConsumed = { A: false, B: false };
  const events = [];
  const effectiveSeed = seed || raw?.seed || '';

  for (const ev of rawEvents) {
    if (sealed[ev.by].has(ev.id)) continue;
    usedSet[ev.by].add(ev.id);
    usedTactics[ev.by].push(ev.id);

    if (ev.id === 'reflect') {
      activeReflect[ev.by] = { at: ev.at, until: ev.at + DUEL_REFLECT_MS, consumed: false };
      events.push({ ...ev, reflected: false, effectiveTarget: ev.by, sealedId: null });
      continue;
    }

    if (DUEL_REFLECTABLE_IDS.has(ev.id)) {
      const opp = ev.by === 'A' ? 'B' : 'A';
      const shield = activeReflect[opp];
      const reflected = Boolean(shield && !shield.consumed && ev.at >= shield.at && ev.at <= shield.until);
      if (reflected) {
        shield.consumed = true;
        reflectConsumed[opp] = true;
      }
      const effectiveTarget = reflected ? ev.by : opp;
      let sealedId = null;
      if (ev.id === 'seal') {
        const pool = [...allowedByRole[effectiveTarget]].filter(
          id => !usedSet[effectiveTarget].has(id) && !sealed[effectiveTarget].has(id)
        );
        if (pool.length) {
          const rand = seededRandom(`focuscells-duel-seal-${effectiveSeed}-${ev.by}-${ev.salt || ev.at}`);
          sealedId = pool[Math.floor(rand() * pool.length)];
          sealed[effectiveTarget].add(sealedId);
        }
      }
      events.push({ ...ev, reflected, effectiveTarget, sealedId });
      continue;
    }

    events.push({ ...ev, reflected: false, effectiveTarget: ev.id === 'shuffle' ? 'shared' : ev.by, sealedId: null });
  }

  return {
    tacticEvents: events,
    usedTactics,
    sealedTactics: { A: [...sealed.A], B: [...sealed.B] },
    reflectConsumed
  };
}

export function computeDuelBoardValues(variant, seed, raw, tacticEvents = []) {
  const values = makeDuelBoard(variant, seed);
  const shuffles = tacticEvents.filter(ev => ev.id === 'shuffle');
  if (!shuffles.length) return values;

  const round = raw?.round || 1;
  const roundClaims = raw?.claims?.[`r${round}`] || {};
  const timeline = [];
  for (let s = 1; s <= 60; s++) {
    const c = roundClaims[String(s)];
    if (!c) break;
    if ((c.by !== 'A' && c.by !== 'B') || !Number.isInteger(c.cell) || c.cell < 0 || c.cell >= 60) continue;
    timeline.push({ kind: 'claim', step: s, cell: c.cell, by: c.by, at: typeof c.at === 'number' && Number.isFinite(c.at) ? c.at : 0 });
  }
  for (const ev of shuffles) {
    timeline.push({ kind: 'shuffle', step: ev.step, by: ev.by, salt: ev.salt || String(ev.at || 0), at: ev.at });
  }
  timeline.sort((a, b) => {
    if (a.at !== b.at) return a.at - b.at;
    if (a.kind !== b.kind) return a.kind === 'claim' ? -1 : 1;
    if (a.step !== b.step) return a.step - b.step;
    return a.by.localeCompare(b.by);
  });

  const claimed = new Set();
  for (const item of timeline) {
    if (item.kind === 'claim') {
      if (variant === 'order' && values[item.cell] !== item.step) {
        const other = values.findIndex((v, idx) => !claimed.has(idx) && v === item.step);
        if (other >= 0) [values[item.cell], values[other]] = [values[other], values[item.cell]];
      }
      claimed.add(item.cell);
    } else {
      const unclaimed = [];
      for (let i = 0; i < values.length; i++) if (!claimed.has(i)) unclaimed.push(i);
      if (unclaimed.length > 1) {
        const pool = unclaimed.map(i => values[i]);
        const nextPool = shuffle(pool, seededRandom(`focuscells-duel-shuffle-${seed}-${item.by}-${item.salt}`));
        for (let k = 0; k < unclaimed.length; k++) values[unclaimed[k]] = nextPool[k];
      }
    }
  }
  return values;
}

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
  const variant = raw.variant || 'order';
  const winMode = raw.winMode || 'majority';
  const seed = raw.seed || '';
  const roundClaims = raw.claims?.[`r${round}`] || {};
  const tacticsEnabled = Boolean(raw.tacticsEnabled);
  const tacticsByRole = tacticsEnabled && seed ? pickDuelTactics(seed) : { A: [], B: [] };
  const { tacticEvents, usedTactics, sealedTactics, reflectConsumed } = tacticsEnabled
    ? parseRoundTactics(raw, round, tacticsByRole, seed)
    : { tacticEvents: [], usedTactics: { A: [], B: [] }, sealedTactics: { A: [], B: [] }, reflectConsumed: { A: false, B: false } };

  const boardValues = seed ? makeDuelBoard(variant, seed) : null;
  const owners = {};
  const ownedHistory = { A: [], B: [] };
  const boardEvents = tacticEvents.filter(ev => ev.id === 'shuffle' || ev.id === 'steal');
  const doubleByRole = {
    A: tacticEvents.find(ev => ev.id === 'double' && ev.by === 'A') || null,
    B: tacticEvents.find(ev => ev.id === 'double' && ev.by === 'B') || null
  };
  const doubleConsumed = { A: false, B: false };
  const bonusClaims = [];
  let scoreA = 0;
  let scoreB = 0;
  let step = 1;
  let lastClaim = null;

  const applyBoardEvent = ev => {
    if (ev.id === 'shuffle') {
      if (!boardValues) return;
      const unclaimed = [];
      for (let i = 0; i < boardValues.length; i++) if (!(String(i) in owners)) unclaimed.push(i);
      if (unclaimed.length > 1) {
        const pool = unclaimed.map(i => boardValues[i]);
        const nextPool = shuffle(pool, seededRandom(`focuscells-duel-shuffle-${seed}-${ev.by}-${ev.salt || String(ev.at || 0)}`));
        for (let k = 0; k < unclaimed.length; k++) boardValues[unclaimed[k]] = nextPool[k];
      }
      return;
    }
    if (ev.id === 'steal') {
      const beneficiary = ev.reflected ? (ev.by === 'A' ? 'B' : 'A') : ev.by;
      const victim = beneficiary === 'A' ? 'B' : 'A';
      const cellToSteal = ev.reflected
        ? (ownedHistory[victim].length ? ownedHistory[victim][ownedHistory[victim].length - 1] : null)
        : ev.targetCell;
      if (cellToSteal === null || cellToSteal === undefined) return;
      const key = String(cellToSteal);
      if (owners[key] !== victim) return;
      owners[key] = beneficiary;
      if (beneficiary === 'A') { scoreA++; scoreB--; }
      else { scoreB++; scoreA--; }
      const idx = ownedHistory[victim].lastIndexOf(cellToSteal);
      if (idx >= 0) ownedHistory[victim].splice(idx, 1);
      ownedHistory[beneficiary].push(cellToSteal);
      ev.resolvedTargetCell = cellToSteal;
    }
  };

  const consume = (claim, stepNum) => {
    if (!claim || (claim.by !== 'A' && claim.by !== 'B')) return false;
    if (!Number.isInteger(claim.cell) || claim.cell < 0 || claim.cell >= 60) return false;
    const key = String(claim.cell);
    if (key in owners) return false;
    if (boardValues && variant === 'order' && boardValues[claim.cell] !== stepNum) {
      const other = boardValues.findIndex((v, idx) => !(String(idx) in owners) && v === stepNum);
      if (other >= 0) [boardValues[claim.cell], boardValues[other]] = [boardValues[other], boardValues[claim.cell]];
    }
    owners[key] = claim.by;
    ownedHistory[claim.by].push(claim.cell);
    if (claim.by === 'A') scoreA++;
    else scoreB++;
    lastClaim = { cell: claim.cell, by: claim.by, step: stepNum };
    return true;
  };

  const tryDoubleBonus = (role, claimAt, optimisticUseDouble = false) => {
    if (!boardValues || step > 60 || doubleConsumed[role]) return false;
    if (evaluateDuelWinner(scoreA, scoreB, winMode)) return false;
    const dbl = doubleByRole[role];
    if (!dbl) return false;
    if (!optimisticUseDouble) {
      if (typeof claimAt !== 'number' || !Number.isFinite(claimAt)) return false;
      if (claimAt < dbl.at || claimAt > dbl.at + DUEL_DOUBLE_MS) return false;
    }
    let bonusIdx = -1;
    if (variant === 'order') {
      bonusIdx = boardValues.findIndex((v, i) => !(String(i) in owners) && v === step);
    } else {
      const nextTarget = getDuelTarget('blitz', boardValues, owners, step, seed);
      bonusIdx = boardValues.findIndex((v, i) => !(String(i) in owners) && nextTarget.matches(v, i));
    }
    if (bonusIdx < 0) return false;
    doubleConsumed[role] = true;
    consume({ cell: bonusIdx, by: role, at: claimAt }, step);
    bonusClaims.push({ cell: bonusIdx, by: role, step });
    step++;
    return true;
  };

  let evIdx = 0;
  while (step <= 60) {
    const authClaim = roundClaims[String(step)];
    if (!authClaim) break;
    const claimAt = typeof authClaim.at === 'number' && Number.isFinite(authClaim.at) ? authClaim.at : 0;
    while (evIdx < boardEvents.length && boardEvents[evIdx].at <= claimAt) {
      applyBoardEvent(boardEvents[evIdx++]);
    }
    if (!consume(authClaim, step)) break;
    step++;
    tryDoubleBonus(authClaim.by, claimAt, false);
  }
  while (evIdx < boardEvents.length) {
    applyBoardEvent(boardEvents[evIdx++]);
  }

  const authoritativeStep = step;
  const authoritativeOwners = { ...owners };
  const lastOwnedBy = {
    A: ownedHistory.A.length ? ownedHistory.A[ownedHistory.A.length - 1] : null,
    B: ownedHistory.B.length ? ownedHistory.B[ownedHistory.B.length - 1] : null
  };

  // Layer any in-flight local optimistic claims for steps not yet confirmed by RTDB.
  if (optimisticClaims && !raw.forfeitBy && raw.status === 'playing') {
    while (step <= 60) {
      const pending = optimisticClaims.get(step);
      if (!pending) break;
      if (!consume(pending, step)) break;
      step++;
      tryDoubleBonus(pending.by, pending.at, Boolean(pending.useDouble));
    }
  }

  const forfeitBy = raw.forfeitBy || null;
  let winner = null;
  if (forfeitBy) {
    winner = raw.guestUid ? (forfeitBy === 'A' ? 'B' : 'A') : null;
  } else {
    winner = evaluateDuelWinner(scoreA, scoreB, winMode);
  }
  const status = forfeitBy || winner ? 'finished' : raw.status;
  const shuffleCount = tacticEvents.reduce((acc, ev) => acc + (ev.id === 'shuffle' ? 1 : 0), 0);

  return {
    ...raw,
    round,
    tacticsEnabled,
    tacticsByRole,
    usedTactics,
    sealedTactics,
    reflectConsumed,
    doubleConsumed,
    bonusClaims,
    tacticEvents,
    shuffleCount,
    boardValues,
    lastOwnedBy,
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

export function normalizeDuelLobbyList(rawMap, now = Date.now()) {
  if (!rawMap || typeof rawMap !== 'object') return [];
  const entries = [];
  for (const [key, item] of Object.entries(rawMap)) {
    if (!item || typeof item !== 'object') continue;
    const code = typeof item.code === 'string' ? item.code : key;
    if (!isValidRoomCode(code) || key !== code) continue;
    if (!validDuelConfig({ variant: item.variant, winMode: item.winMode, shape: item.shape })) continue;
    if (typeof item.hostUid !== 'string' || !item.hostUid.trim()) continue;
    const createdAt = typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) ? item.createdAt : 0;
    if (createdAt > 0 && now - createdAt > DUEL_LOBBY_TTL_MS) continue;
    entries.push({
      code,
      hostUid: item.hostUid,
      hostName: cleanDuelName(item.hostName, '藍方玩家'),
      shape: item.shape,
      variant: item.variant,
      winMode: item.winMode,
      tacticsEnabled: Boolean(item.tacticsEnabled),
      createdAt
    });
  }
  entries.sort((a, b) => b.createdAt - a.createdAt || a.code.localeCompare(b.code));
  return entries.slice(0, DUEL_LOBBY_LIMIT);
}

export function formatDuelRoomAge(createdAt, now = Date.now()) {
  if (typeof createdAt !== 'number' || !Number.isFinite(createdAt) || createdAt <= 0) return '剛剛';
  const diffSec = Math.max(0, Math.floor((now - createdAt) / 1000));
  if (diffSec < 15) return '剛剛';
  if (diffSec < 60) return `${diffSec} 秒前`;
  const diffMin = Math.floor(diffSec / 60);
  return `${diffMin} 分鐘前`;
}
