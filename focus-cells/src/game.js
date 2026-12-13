export const EXTREME_ROUNDS = 3;
export const SNAKE_LENGTH = 30;
export const MODES = {
  order: { name: '順序尋數', english: 'Find your flow', rule: '依序點選 1–60，點錯加 2 秒。', penalty: 2000, category: 'classic' },
  extreme: { name: '極值獵手', english: 'A little perspective', rule: '連闖 3 關最大／最小值，點錯加 3 秒。', penalty: 3000, category: 'classic' },
  pair: { name: '唯一雙生', english: 'Two of a kind', rule: '找出唯一相同的兩格，配錯加 3 秒。', penalty: 3000, category: 'classic' },
  snake: { name: '細胞蛇行', english: 'Voronoi Snake', rule: '從高亮 1 沿相鄰邊界接龍至 30，點錯或倒退加 2 秒。', penalty: 2000, category: 'lab' }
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
function findSnakePath(neighbors, length, random) {
  const count = neighbors.length;
  const starts = shuffle(Array.from({ length: count }, (_, i) => i), random);
  for (const start of starts) {
    const path = [start];
    const visited = new Uint8Array(count);
    visited[start] = 1;
    let steps = 0;
    const dfs = current => {
      if (path.length === length) return true;
      if (++steps > 2500) return false;
      const candidates = [];
      for (const nb of neighbors[current]) {
        if (visited[nb]) continue;
        let deg = 0;
        for (const next of neighbors[nb]) if (!visited[next]) deg++;
        // Mild Warnsdorff bias with random jitter creates organic meandering trails.
        candidates.push({ nb, score: deg + random() * 2.5 });
      }
      candidates.sort((a, b) => a.score - b.score);
      for (const { nb } of candidates) {
        visited[nb] = 1;
        path.push(nb);
        if (dfs(nb)) return true;
        path.pop();
        visited[nb] = 0;
      }
      return false;
    };
    if (dfs(start)) return path;
  }
  throw new Error('Could not build a Voronoi Snake path on the provided adjacency graph.');
}
export function makeSnakeBoard(random = Math.random, adjacency = null) {
  const neighbors = adjacency?.neighbors;
  if (!Array.isArray(neighbors) || neighbors.length !== 60) {
    throw new Error('Voronoi Snake requires a 60-cell adjacency graph.');
  }
  const solution = findSnakePath(neighbors, SNAKE_LENGTH, random);
  const values = new Array(60).fill(null);
  const pathIndex = new Map();
  solution.forEach((cell, i) => {
    values[cell] = i + 1;
    pathIndex.set(cell, i);
  });
  const deadEndTips = new Set();
  const falseBranches = [];
  const hasAdjacentValue = (cell, target) => neighbors[cell].some(nb => values[nb] === target);
  const unblocksDeadEnd = (cell, value) => neighbors[cell].some(nb => deadEndTips.has(nb) && values[nb] + 1 === value);
  // Prioritize a decoy near 1 and spread 1-2 step dead-end branches across the trail.
  const anchors = [0, ...shuffle(Array.from({ length: SNAKE_LENGTH - 3 }, (_, i) => i + 1), random)];
  for (const k of anchors) {
    if (falseBranches.length >= 8) break;
    const anchor = solution[k];
    const nextValue = k + 2;
    const trueNext = solution[k + 1];
    const trueNext2 = k + 2 < SNAKE_LENGTH ? solution[k + 2] : -1;
    const firstCandidates = shuffle(neighbors[anchor].filter(u =>
      values[u] === null
      && (trueNext2 === -1 || !neighbors[u].includes(trueNext2))
      && !hasAdjacentValue(u, nextValue + 1)
      && !unblocksDeadEnd(u, nextValue)
    ), random);
    if (!firstCandidates.length) continue;
    const u = firstCandidates[0];
    let extended = null;
    if (k <= SNAKE_LENGTH - 4 && (falseBranches.length < 4 || random() < 0.6)) {
      const next2Value = k + 3;
      const trueNext3 = k + 3 < SNAKE_LENGTH ? solution[k + 3] : -1;
      const secondCandidates = shuffle(neighbors[u].filter(v =>
        v !== anchor
        && values[v] === null
        && !neighbors[v].includes(trueNext)
        && (trueNext3 === -1 || !neighbors[v].includes(trueNext3))
        && !hasAdjacentValue(v, next2Value + 1)
        && !unblocksDeadEnd(v, next2Value)
      ), random);
      if (secondCandidates.length) extended = secondCandidates[0];
    }
    values[u] = nextValue;
    if (extended !== null) {
      values[extended] = nextValue + 1;
      deadEndTips.add(extended);
      falseBranches.push([u, extended]);
    } else {
      deadEndTips.add(u);
      falseBranches.push([u]);
    }
  }
  const emptyCells = shuffle(values.map((v, i) => v === null ? i : -1).filter(i => i !== -1), random);
  for (const cell of emptyCells) {
    const forbidden = new Set([1]);
    const preferred = new Set();
    for (const nb of neighbors[cell]) {
      const nv = values[nb];
      if (nv === null) continue;
      if (deadEndTips.has(nb)) forbidden.add(nv + 1);
      if (pathIndex.has(nb)) {
        const idx = pathIndex.get(nb);
        // Avoid accidental bypasses back onto the true path.
        if (idx + 2 < SNAKE_LENGTH && neighbors[cell].includes(solution[idx + 2])) forbidden.add(nv + 1);
      }
      for (let delta = -3; delta <= 3; delta++) {
        const candidate = nv + delta;
        if (candidate >= 2 && candidate <= SNAKE_LENGTH) preferred.add(candidate);
      }
    }
    const pool = [...preferred].filter(v => !forbidden.has(v));
    const fallback = Array.from({ length: SNAKE_LENGTH - 1 }, (_, i) => i + 2).filter(v => !forbidden.has(v));
    const choices = pool.length ? pool : fallback.length ? fallback : [2];
    values[cell] = choices[Math.floor(random() * choices.length)];
  }
  return { values, direction: null, startIndex: solution[0], solution, falseBranches };
}
export function makeBoard(mode, random = Math.random, adjacency = null) {
  if (mode === 'order') return { values: shuffle(Array.from({ length: 60 }, (_, i) => i + 1), random) };
  if (mode === 'snake') return makeSnakeBoard(random, adjacency);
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
  constructor(mode, random = Math.random, now = () => performance.now(), options = {}) {
    this.mode = mode;
    this.random = random;
    this.now = now;
    this.adjacency = options.adjacency || null;
    this.status = 'ready';
    this.round = 1;
    this.next = 1;
    this.mistakes = 0;
    this.penalty = 0;
    this.elapsed = 0;
    this.combo = 0;
    this.selected = null;
    this.path = [];
    this.startIndex = null;
    this.completed = new Set();
    this.excluded = new Set();
    this.newBoard();
  }
  newBoard() {
    Object.assign(this, makeBoard(this.mode, this.random, this.adjacency));
    this.completed.clear();
    this.excluded.clear();
    if (this.mode === 'snake') {
      this.path = [this.startIndex];
      this.completed.add(this.startIndex);
      this.next = 2;
    } else {
      this.path = [];
      this.next = 1;
    }
  }
  start() { if (['ready', 'paused', 'transition'].includes(this.status)) { this.startedAt = this.now(); this.status = 'playing'; } }
  time() { return this.elapsed + (this.status === 'playing' ? this.now() - this.startedAt : 0); }
  freeze(status) { this.elapsed = this.time(); this.status = status; }
  pause() { if (this.status === 'playing') this.freeze('paused'); }
  neighborsOf(index) { return this.adjacency?.neighbors?.[index] || []; }
  isDeadEnd() {
    if (this.mode !== 'snake' || this.status !== 'playing' || !this.path.length || this.path.length >= SNAKE_LENGTH) return false;
    const head = this.path[this.path.length - 1];
    return !this.neighborsOf(head).some(nb => !this.completed.has(nb) && this.values[nb] === this.next);
  }
  rewindTo(pathIndex) {
    if (this.status !== 'playing' || this.mode !== 'snake') return { type: 'ignored' };
    if (!Number.isInteger(pathIndex) || pathIndex < 0 || pathIndex >= this.path.length - 1) return { type: 'ignored' };
    const removed = this.path.splice(pathIndex + 1);
    removed.forEach(id => this.completed.delete(id));
    const steps = removed.length;
    const penalty = steps * MODES.snake.penalty;
    this.mistakes += steps;
    this.combo = 0;
    this.penalty += penalty;
    this.next = this.path.length + 1;
    return { type: 'backtrack', ids: removed, steps, penalty };
  }
  stepBack() {
    return this.rewindTo(this.path.length - 2);
  }
  click(index) {
    if (this.status !== 'playing' || !Number.isInteger(index) || index < 0 || index >= 60) return { type: 'ignored' };
    if (this.mode === 'snake') {
      const pos = this.path.indexOf(index);
      if (pos !== -1) {
        if (this.path.length === 1) return { type: 'ignored' };
        return pos === this.path.length - 1 ? this.rewindTo(this.path.length - 2) : this.rewindTo(pos);
      }
      const head = this.path[this.path.length - 1];
      const adjacent = this.neighborsOf(head).includes(index);
      if (!adjacent || this.values[index] !== this.next) {
        this.mistakes++;
        this.combo = 0;
        this.penalty += MODES.snake.penalty;
        return { type: 'error', ids: [index], penalty: MODES.snake.penalty, reason: adjacent ? 'wrong-number' : 'not-adjacent' };
      }
      this.path.push(index);
      this.completed.add(index);
      this.combo++;
      this.next++;
      if (this.path.length === SNAKE_LENGTH) {
        this.freeze('finished');
        return { type: 'finish', ids: [index] };
      }
      return { type: 'correct', ids: [index], deadEnd: this.isDeadEnd() };
    }
    if (this.completed.has(index) || this.excluded.has(index)) return { type: 'ignored' };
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
    const benchmark = { order: 150, extreme: 45, pair: 45, snake: 75 }[this.mode];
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
