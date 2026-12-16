import { MODES, SHAPE_GROUPS, BLINK_WAVES, SONAR_PAR_PROBES, CONTAGION_STAGES, seededRandom } from './game.js';

export const COIN_CLEAR_REWARD = 10;
export const COIN_ZERO_MISTAKE_BONUS = 5;
export const CARTOON_UNLOCK_COST = 100;
export const COIN_QUEST_REWARD = 15;
export const COIN_FIRST_CLEAR_BONUS = 15;
export const COIN_PB_BONUS = 5;
export const STREAK_BASE_BONUS = 5;
export const STREAK_STEP_BONUS = 3;
export const STREAK_MAX_BONUS = 20;

export const FREE_SHAPES = SHAPE_GROUPS.filter(g => g.free).flatMap(g => g.shapes);
export const LOCKABLE_SHAPES = SHAPE_GROUPS.filter(g => !g.free).flatMap(g => g.shapes);
export const ALL_EXPLORE_MODES = [...Object.keys(MODES), 'duel'];

const EXPLORE_QUEST_POOL = [
  { id: 'lab_1', title: '今日玩 1 局腦力實驗室模式', target: 1, reward: COIN_QUEST_REWARD, matches: run => MODES[run.mode]?.category === 'lab' },
  { id: 'strategy_1', title: '今日玩 1 局空間推理與策略模式', target: 1, reward: COIN_QUEST_REWARD, matches: run => ['sonar', 'cluster', 'sumlink', 'contagion'].includes(run.mode) },
  { id: 'peak_1', title: '今日挑戰 1 次攀峰路徑', target: 1, reward: COIN_QUEST_REWARD, matches: run => run.mode === 'peak' },
  { id: 'arcade_1', title: '今日玩 1 局每日街機模式', target: 1, reward: COIN_QUEST_REWARD, matches: run => MODES[run.mode]?.category === 'arcade' || run.mode === 'duel' }
];

export function isShapeUnlocked(shapeId, unlockedShapes = []) {
  if (FREE_SHAPES.includes(shapeId)) return true;
  return Array.isArray(unlockedShapes) && unlockedShapes.includes(shapeId);
}

export function sanitizeUnlockedShapes(list) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter(id => LOCKABLE_SHAPES.includes(id)))];
}

export function sanitizeClearedModes(list) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter(id => ALL_EXPLORE_MODES.includes(id)))];
}

export function sanitizeStreak(streak) {
  if (!streak || typeof streak !== 'object') return { count: 0, lastDay: null };
  const count = Number.isInteger(streak.count) && streak.count >= 0 ? Math.min(10000, streak.count) : 0;
  const lastDay = typeof streak.lastDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(streak.lastDay) ? streak.lastDay : null;
  return { count: lastDay ? count : 0, lastDay };
}

export function sanitizeDailyQuestState(state, day = null) {
  if (!state || typeof state !== 'object' || typeof state.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(state.day)) {
    return { day, counts: {}, claimed: [] };
  }
  if (day && state.day !== day) return { day, counts: {}, claimed: [] };
  const counts = {};
  if (state.counts && typeof state.counts === 'object') {
    for (const [k, v] of Object.entries(state.counts)) {
      if (Number.isInteger(v) && v >= 0 && v <= 999) counts[k] = v;
    }
  }
  const claimed = Array.isArray(state.claimed) ? [...new Set(state.claimed.filter(x => typeof x === 'string'))].slice(0, 10) : [];
  return { day: state.day, counts, claimed };
}

export function streakBonusFor(days) {
  const n = Math.max(1, Math.floor(days || 1));
  return Math.min(STREAK_MAX_BONUS, STREAK_BASE_BONUS + (n - 1) * STREAK_STEP_BONUS);
}

export function dayDistance(fromDay, toDay) {
  if (!fromDay || !toDay) return Infinity;
  const a = Date.parse(`${fromDay}T00:00:00Z`);
  const b = Date.parse(`${toDay}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity;
  return Math.round((b - a) / 86400000);
}

export function dailyQuestsFor(day) {
  const rng = seededRandom(`focuscells-quests-v1-${day}`);
  const explore = EXPLORE_QUEST_POOL[Math.floor(rng() * EXPLORE_QUEST_POOL.length)];
  return [
    { id: 'play_3', title: '今日完成 3 局專注挑戰', target: 3, reward: COIN_QUEST_REWARD, matches: () => true },
    { id: 'zero_mistake', title: '今日達成 1 次單局零失誤', target: 1, reward: COIN_QUEST_REWARD, matches: (run, zeroMistake) => zeroMistake },
    explore
  ];
}

export function qualifiesForClear(run) {
  if (!run || typeof run.mode !== 'string') return false;
  if (run.mode === 'duel') return !run.forfeitBy;
  if (run.mode === 'memory_fog') return (run.wavesCleared || 0) >= 1;
  if (run.mode === 'blink') return (run.wavesCleared || 0) >= 1;
  if (run.mode === 'fuse') return (run.defused || 0) >= 5;
  if (run.mode === 'blitz') return (run.hits || 0) >= 1;
  if (run.mode === 'peak') return (run.pathLength || 0) >= 2;
  if (run.mode === 'contagion') return (run.stagesCleared || 0) >= 1 || (run.wallsBuilt || 0) >= 8;
  return true;
}

export function qualifiesForZeroMistake(run) {
  if (!run || !qualifiesForClear(run)) return false;
  if (run.mode === 'duel') return Boolean(run.won);
  if (run.mode === 'memory_fog') return run.clearedCells === 60 && run.mistakes === 0;
  if (run.mode === 'blink') return run.wavesCleared === BLINK_WAVES.length && run.mistakes === 0;
  if (run.mode === 'fuse') return false;
  if (run.mode === 'sonar') return (run.probes || Infinity) <= SONAR_PAR_PROBES;
  if (run.mode === 'contagion') return run.stagesCleared === CONTAGION_STAGES && run.mistakes === 0;
  return run.mistakes === 0;
}

export function settleRunRewards(state, run, { day, pb = false, hadPreviousBest = false } = {}) {
  const breakdown = [];
  const rewardedIds = Array.isArray(state.rewardedRunIds) ? [...state.rewardedRunIds] : [];
  if (!run || !run.id || rewardedIds.includes(run.id)) {
    return { total: 0, breakdown, newlyCompletedQuests: [], streakCount: state.streak?.count || 0 };
  }
  if (!qualifiesForClear(run)) {
    return { total: 0, breakdown, newlyCompletedQuests: [], streakCount: state.streak?.count || 0 };
  }

  let total = 0;
  const add = (label, amount) => {
    total += amount;
    breakdown.push({ label, amount });
  };

  // 1. Base clear reward (+10)
  add(run.mode === 'duel' ? '1v1 完賽獎勵' : '通關獎勵', COIN_CLEAR_REWARD);

  // 2. Zero-mistake / Duel victory bonus (+5)
  const zeroMistake = qualifiesForZeroMistake(run);
  if (zeroMistake) {
    add(run.mode === 'duel' ? '1v1 獲勝加碼' : '單局零失誤', COIN_ZERO_MISTAKE_BONUS);
  }

  // 3. First Clear per mode (+15) OR PB Bonus (+5)
  const clearedModes = sanitizeClearedModes(state.clearedModes);
  if (ALL_EXPLORE_MODES.includes(run.mode) && !clearedModes.includes(run.mode)) {
    clearedModes.push(run.mode);
    add('首玩探索獎', COIN_FIRST_CLEAR_BONUS);
  } else if (hadPreviousBest && pb && run.mode !== 'duel') {
    add('刷新個人紀錄', COIN_PB_BONUS);
  }

  // 4. Daily Streak (#2: +5 -> +20 on first clear of a new day)
  const streak = sanitizeStreak(state.streak);
  if (day && streak.lastDay !== day) {
    const diff = dayDistance(streak.lastDay, day);
    streak.count = diff === 1 ? streak.count + 1 : 1;
    streak.lastDay = day;
    const streakBonus = streakBonusFor(streak.count);
    add(`連勝第 ${streak.count} 天 🔥`, streakBonus);
  }

  // 5. Daily Quests (#1: 3 quests/day, +15 each automatically claimed on completion)
  const dailyQuestState = sanitizeDailyQuestState(state.dailyQuestState, day);
  const newlyCompletedQuests = [];
  if (day) {
    const quests = dailyQuestsFor(day);
    for (const quest of quests) {
      if (dailyQuestState.claimed.includes(quest.id)) continue;
      if (quest.matches(run, zeroMistake)) {
        const nextCount = Math.min(quest.target, (dailyQuestState.counts[quest.id] || 0) + 1);
        dailyQuestState.counts[quest.id] = nextCount;
        if (nextCount >= quest.target) {
          dailyQuestState.claimed.push(quest.id);
          newlyCompletedQuests.push(quest);
          add(`每日任務：${quest.title}`, quest.reward);
        }
      }
    }
  }

  state.coins = Math.min(1000000, Math.max(0, (Number.isInteger(state.coins) ? state.coins : 0) + total));
  state.clearedModes = clearedModes;
  state.streak = streak;
  state.dailyQuestState = dailyQuestState;
  state.rewardedRunIds = [...rewardedIds, run.id].slice(-40);

  return { total, breakdown, newlyCompletedQuests, streakCount: streak.count };
}

export function unlockShapeInState(state, shapeId) {
  if (!LOCKABLE_SHAPES.includes(shapeId)) return { ok: false, reason: 'not_lockable' };
  const unlocked = sanitizeUnlockedShapes(state.unlockedShapes);
  if (unlocked.includes(shapeId)) return { ok: false, reason: 'already_unlocked' };
  const coins = Number.isInteger(state.coins) ? state.coins : 0;
  if (coins < CARTOON_UNLOCK_COST) return { ok: false, reason: 'insufficient_coins', needed: CARTOON_UNLOCK_COST - coins };
  state.coins = coins - CARTOON_UNLOCK_COST;
  state.unlockedShapes = [...unlocked, shapeId];
  return { ok: true, coins: state.coins, unlockedShapes: state.unlockedShapes };
}
