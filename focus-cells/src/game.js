export const EXTREME_ROUNDS = 3;
export const MODES = {
  order: { name: '順序尋數', english: 'Find your flow', rule: '依序點選 1–60，點錯加 2 秒。', penalty: 2000 },
  extreme: { name: '極值獵手', english: 'A little perspective', rule: '連闖 3 關最大／最小值，點錯加 3 秒。', penalty: 3000 },
  pair: { name: '唯一雙生', english: 'Two of a kind', rule: '找出唯一相同的兩格，配錯加 3 秒。', penalty: 3000 }
};
export const PALETTE = ['#FBF068', '#F4A9EE', '#82E8BC', '#7DE6F5', '#FAD4DE', '#B8C8FF'];
export function seededRandom(seed) {
  let state = 2166136261;
  for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state += 0x6D2B79F5;
    let t = Math.imul(state ^ state >>> 15, state | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export function shuffle(values, random = Math.random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function makeBoard(mode, random = Math.random) {
  if (mode === 'order') return { values: shuffle(Array.from({ length: 60 }, (_, i) => i + 1), random) };
  const numbers = new Set();
  let direction = null;
  if (mode === 'extreme') {
    direction = random() > 0.5 ? 'max' : 'min';
    const peak = 920 + Math.floor(random() * 60);
    const sign = direction === 'max' ? 1 : -1;
    for (const n of [peak, peak - 7, peak - 19, -(peak + 12)]) numbers.add(n * sign);
    while (numbers.size < 60) numbers.add((Math.floor(random() * 1801) - 900));
  } else {
    for (const n of [482, 428, 179, 197, 356, -356, 681, 618]) numbers.add(n);
    while (numbers.size < 59) numbers.add(Math.floor(random() * 1999) - 999);
  }
  let values = [...numbers];
  if (mode === 'pair') values.push(values[Math.floor(random() * values.length)]);
  values = shuffle(values, random);
  return { values, direction };
}
export function dailySettings(date = new Date()) {
  const day = date.toISOString().slice(0, 10);
  const random = seededRandom(day);
  return { day, mode: ['order', 'extreme', 'pair'][Math.floor(random() * 3)], shape: ['circle', 'heart', 'rectangle'][Math.floor(random() * 3)] };
}
export class Game {
  constructor(mode, random = Math.random, now = () => performance.now()) {
    this.mode = mode;
    this.random = random;
    this.now = now;
    this.status = 'ready';
    this.round = 1;
    this.next = 1;
    this.mistakes = 0;
    this.penalty = 0;
    this.elapsed = 0;
    this.combo = 0;
    this.selected = null;
    this.completed = new Set();
    this.excluded = new Set();
    this.newBoard();
  }
  newBoard() {
    Object.assign(this, makeBoard(this.mode, this.random));
    this.completed.clear();
    this.excluded.clear();
  }
  start() { if (['ready', 'paused', 'transition'].includes(this.status)) { this.startedAt = this.now(); this.status = 'playing'; } }
  time() { return this.elapsed + (this.status === 'playing' ? this.now() - this.startedAt : 0); }
  freeze(status) { this.elapsed = this.time(); this.status = status; }
  pause() { if (this.status === 'playing') this.freeze('paused'); }
  click(index) {
    if (this.status !== 'playing' || !Number.isInteger(index) || index < 0 || index >= 60 || this.completed.has(index) || this.excluded.has(index)) return { type: 'ignored' };
    const value = this.values[index];
    let correct = false;
    let ids = [index];
    if (this.mode === 'order') correct = value === this.next;
    if (this.mode === 'extreme') correct = value === (this.direction === 'max' ? Math.max(...this.values) : Math.min(...this.values));
    if (this.mode === 'pair') {
      if (this.selected === index) { this.selected = null; return { type: 'select' }; }
      if (this.selected === null) { this.selected = index; return { type: 'select' }; }
      ids = [this.selected, index];
      correct = this.values[this.selected] === value;
      this.selected = null;
    }
    if (!correct) {
      this.mistakes++;
      this.combo = 0;
      this.penalty += MODES[this.mode].penalty;
      if (this.mode === 'extreme') this.excluded.add(index);
      return { type: 'error', ids, penalty: MODES[this.mode].penalty };
    }
    ids.forEach(id => this.completed.add(id));
    this.combo++;
    if (this.mode === 'order') this.next++;
    if (this.mode === 'extreme' && this.round < EXTREME_ROUNDS) {
      this.freeze('transition');
      return { type: 'round', ids };
    }
    if ((this.mode === 'order' && this.next === 61) || this.mode !== 'order') {
      this.freeze('finished');
      return { type: 'finish', ids };
    }
    return { type: 'correct', ids };
  }
  nextRound() { if (this.status === 'transition') { this.round++; this.newBoard(); this.start(); } }
  result(shape, daily = null) {
    const rawMs = Math.round(this.time());
    const totalCs = Math.round((rawMs + this.penalty) / 10);
    const benchmark = { order: 150, extreme: 45, pair: 45 }[this.mode];
    const score = Math.max(80, Math.min(200, Math.round(200 - totalCs / 100 / benchmark * 70 - this.mistakes * 3)));
    const run = { id: globalThis.crypto.randomUUID(), mode: this.mode, shape, daily, rawMs, penaltyMs: this.penalty, totalCs, mistakes: this.mistakes, score, achievedAt: Date.now() };
    if (this.mode === 'extreme') run.rounds = EXTREME_ROUNDS;
    return run;
  }
}
export function compareRecords(a, b) { return a.totalCs - b.totalCs || a.mistakes - b.mistakes || a.achievedAt - b.achievedAt; }
export function formatTime(ms) {
  const cs = Math.floor(ms / 10);
  return `${String(Math.floor(cs / 6000)).padStart(2, '0')}:${String(Math.floor(cs / 100) % 60).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`;
}
export function validNickname(value) {
  return /^[\p{Script=Han}A-Za-z0-9_]{3,16}$/u.test(value) && !/(fuck|shit|屌|操你|幹你)/i.test(value);
}

export function boardKey(mode, daily = null) {
  const format = mode === 'extreme' ? 'extreme3' : mode;
  return daily ? `daily_${daily}_${format}` : format;
}
export function isCurrentRun(run) {
  if (!run || !Object.hasOwn(MODES, run.mode)) return false;
  return typeof run.id === 'string' && ['circle', 'heart', 'rectangle'].includes(run.shape)
    && (run.daily === null || typeof run.daily === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(run.daily))
    && Number.isSafeInteger(run.rawMs) && run.rawMs >= 0
    && Number.isSafeInteger(run.mistakes) && run.mistakes >= 0
    && run.penaltyMs === run.mistakes * MODES[run.mode].penalty
    && run.totalCs === Math.round((run.rawMs + run.penaltyMs) / 10)
    && Number.isSafeInteger(run.achievedAt) && run.achievedAt > 0
    && Number.isInteger(run.score) && run.score >= 80 && run.score <= 200
    && (run.mode !== 'extreme' || run.rounds === EXTREME_ROUNDS);
}
export function nicknameKey(value) { return value.trim().toLowerCase(); }
