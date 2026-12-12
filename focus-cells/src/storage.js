import { compareRecords, boardKey, isCurrentRun } from './game.js';
const KEY = 'focuscells-v1';
export function load() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    if (value && Array.isArray(value.history) && value.best && typeof value.best === 'object') {
      return {
        best: Object.fromEntries(Object.entries(value.best).filter(([key, run]) => isCurrentRun(run) && key === boardKey(run.mode, run.daily))),
        history: value.history.filter(isCurrentRun).slice(-30),
        sound: value.sound !== false,
        vibration: value.vibration !== false
      };
    }
  } catch { /* Private browsing and corrupted saves fall back to a playable session. */ }
  return { best: {}, history: [], sound: true, vibration: true };
}
export const saved = load();
export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch { return false; }
}
export function record(run) {
  const key = boardKey(run.mode, run.daily);
  const pb = !saved.best[key] || compareRecords(run, saved.best[key]) < 0;
  if (pb) saved.best[key] = run;
  saved.history = [...saved.history.filter(item => item.id !== run.id), run].slice(-30);
  const durable = persist();
  return { pb, durable };
}
export function mergeCloud(profile) {
  for (const [mode, run] of Object.entries(profile.best || {})) {
    if (isCurrentRun(run) && mode === boardKey(run.mode, run.daily) && (!saved.best[mode] || compareRecords(run, saved.best[mode]) < 0)) saved.best[mode] = run;
  }
  const history = new Map([...saved.history, ...(Array.isArray(profile.history) ? profile.history.filter(isCurrentRun) : [])].map(run => [run.id, run]));
  saved.history = [...history.values()].sort((a, b) => a.achievedAt - b.achievedAt).slice(-30);
  persist();
}
