import { compareRecords, boardKey, isCurrentRun } from './game.js';
import { sanitizeUnlockedShapes, sanitizeClearedModes, sanitizeStreak, sanitizeDailyQuestState } from './collection.js';
const KEY = 'focuscells-v1';
function defaultSession() {
  return {
    best: {},
    history: [],
    sound: true,
    vibration: true,
    coins: 0,
    unlockedShapes: [],
    clearedModes: [],
    streak: { count: 0, lastDay: null },
    dailyQuestState: { day: null, counts: {}, claimed: [] },
    rewardedRunIds: []
  };
}
export function load() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    if (value && Array.isArray(value.history) && value.best && typeof value.best === 'object') {
      const coins = Number.isInteger(value.coins) && value.coins >= 0 ? Math.min(1000000, value.coins) : 0;
      const rewardedRunIds = Array.isArray(value.rewardedRunIds)
        ? [...new Set(value.rewardedRunIds.filter(id => typeof id === 'string'))].slice(-40)
        : [];
      return {
        best: Object.fromEntries(Object.entries(value.best).filter(([key, run]) => isCurrentRun(run) && key === boardKey(run.mode, run.daily))),
        history: value.history.filter(isCurrentRun).slice(-30),
        sound: value.sound !== false,
        vibration: value.vibration !== false,
        coins,
        // Cartoon shape unlocks are strictly account-bound (never loaded from localStorage).
        unlockedShapes: [],
        clearedModes: sanitizeClearedModes(value.clearedModes),
        streak: sanitizeStreak(value.streak),
        dailyQuestState: sanitizeDailyQuestState(value.dailyQuestState),
        rewardedRunIds
      };
    }
  } catch { /* Private browsing and corrupted saves fall back to a playable session. */ }
  return defaultSession();
}
export const saved = load();
export function persist() {
  try {
    // Exclude account-bound cartoon shape unlocks from localStorage persistence.
    const { unlockedShapes: _accountOnly, ...localState } = saved;
    localStorage.setItem(KEY, JSON.stringify(localState));
    return true;
  } catch { return false; }
}
export function clearAccountUnlocks() {
  saved.unlockedShapes = [];
}
export function record(run) {
  const key = boardKey(run.mode, run.daily);
  const hadPreviousBest = Boolean(saved.best[key]);
  const pb = !hadPreviousBest || compareRecords(run, saved.best[key]) < 0;
  if (pb) saved.best[key] = run;
  saved.history = [...saved.history.filter(item => item.id !== run.id), run].slice(-30);
  const durable = persist();
  return { pb, durable, hadPreviousBest };
}
export function mergeCloud(profile) {
  for (const [mode, run] of Object.entries(profile.best || {})) {
    if (isCurrentRun(run) && mode === boardKey(run.mode, run.daily) && (!saved.best[mode] || compareRecords(run, saved.best[mode]) < 0)) saved.best[mode] = run;
  }
  const history = new Map([...saved.history, ...(Array.isArray(profile.history) ? profile.history.filter(isCurrentRun) : [])].map(run => [run.id, run]));
  saved.history = [...history.values()].sort((a, b) => a.achievedAt - b.achievedAt).slice(-30);
  saved.unlockedShapes = sanitizeUnlockedShapes(profile?.unlockedShapes);
  saved.clearedModes = sanitizeClearedModes([...(saved.clearedModes || []), ...(profile.clearedModes || [])]);
  if (Number.isInteger(profile.coins) && profile.coins >= 0) {
    saved.coins = Math.min(1000000, Math.max(saved.coins || 0, profile.coins));
  }
  const cloudStreak = sanitizeStreak(profile.streak);
  const localStreak = sanitizeStreak(saved.streak);
  if (cloudStreak.lastDay && (!localStreak.lastDay || cloudStreak.lastDay > localStreak.lastDay)) {
    saved.streak = cloudStreak;
  } else if (cloudStreak.lastDay && cloudStreak.lastDay === localStreak.lastDay) {
    saved.streak = { count: Math.max(localStreak.count, cloudStreak.count), lastDay: localStreak.lastDay };
  }
  persist();
}
