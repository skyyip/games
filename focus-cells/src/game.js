export const EXTREME_ROUNDS = 3;
export const SNAKE_LENGTH = 30;
export const CHROMA_LENGTH = 20;
export const MEMORY_FOG_LIVES = 3;
export const MEMORY_FOG_WAVES = 8; // 4+5+6+7+8+9+10+11 = 60
export const MEMORY_FOG_MEMORIZE_MS = 2200;
export const MEMORY_FOG_RANK_UNIT = 10000000;
export const CHROMA_ORDER = ['blue', 'pink', 'yellow'];
export const CHROMA_COLORS = {
  blue: { name: '藍色', short: '藍', fill: '#8AD8FF', stroke: '#6ab8df', badgeBg: '#e2f4ff', badgeInk: '#0f507a' },
  pink: { name: '粉色', short: '粉', fill: '#F4A9EE', stroke: '#d68bd0', badgeBg: '#fce6fa', badgeInk: '#75246f' },
  yellow: { name: '黃色', short: '黃', fill: '#FBF068', stroke: '#d9cc52', badgeBg: '#fff7b8', badgeInk: '#6e5200' }
};
export const MODES = {
  order: { name: '順序尋數', english: 'Find your flow', rule: '依序點選 1–60，點錯加 2 秒。', penalty: 2000, category: 'classic' },
  extreme: { name: '極值獵手', english: 'A little perspective', rule: '連闖 3 關最大／最小值，點錯加 3 秒。', penalty: 3000, category: 'classic' },
  pair: { name: '唯一雙生', english: 'Two of a kind', rule: '找出唯一相同的兩格，配錯加 3 秒。', penalty: 3000, category: 'classic' },
  snake: { name: '細胞蛇行(標準)', english: 'Voronoi Snake · Standard', rule: '3 個起點 1 含三岔路與 6–8 步深坑，接龍至 30，點錯或倒退加 2 秒。', penalty: 2000, category: 'lab', family: 'snake', difficulty: 'standard' },
  snake_hard: { name: '細胞蛇行(苦難)', english: 'Voronoi Snake · Torment', rule: '標準硬核迷宮＋2 圈局部視野迷霧，點錯或倒退加 2 秒。', penalty: 2000, category: 'lab', family: 'snake', difficulty: 'hard' },
  chroma_single: { name: '濾色專注(單色)', english: 'Chroma Filter · Single', rule: '只點指定糖果色的 1–20，忽略他色誘餌，點錯加 2 秒。', penalty: 2000, category: 'lab', family: 'chroma', difficulty: 'single' },
  chroma_cycle: { name: '濾色專注(輪轉)', english: 'Chroma Filter · Cycle', rule: '依藍 1 → 粉 2 → 黃 3 輪轉至 20，追蹤數字與色序，點錯加 2 秒。', penalty: 2000, category: 'lab', family: 'chroma', difficulty: 'cycle' },
  memory_fog: { name: '黑猩猩迷霧', english: 'Memory Fog', rule: '3 顆愛心闖 8 波（4→11 格），亮 2.2 秒化霧盲點，填滿 60 格稱王。', penalty: 0, category: 'lab', family: 'memory_fog', kind: 'survival' }
};
export function isSnakeMode(mode) { return mode === 'snake' || mode === 'snake_hard'; }
export function isChromaMode(mode) { return mode === 'chroma_single' || mode === 'chroma_cycle'; }
export function isMemoryFogMode(mode) { return mode === 'memory_fog'; }
export function memoryFogWaveSize(wave) { return 3 + wave; }
export function memoryFogMinCells(wavesCleared) { return wavesCleared * (7 + wavesCleared) / 2; }
export function memoryFogRankCs(clearedCells, rawMs) { return (60 - clearedCells) * MEMORY_FOG_RANK_UNIT + Math.round(rawMs / 10); }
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
      if (++steps > 3000) return false;
      const candidates = [];
      for (const nb of neighbors[current]) {
        if (visited[nb]) continue;
        let freeDeg = 0, touchPath = 0;
        for (const next of neighbors[nb]) {
          if (visited[next]) touchPath++;
          else freeDeg++;
        }
        if (freeDeg === 0 && path.length < length - 1) continue;
        // Strong coiling keeps the 30-cell path compact so unused pockets support 6-8 step deep traps.
        candidates.push({ nb, score: freeDeg - touchPath * 1.8 + random() * 1.8 });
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
function canReachSnakeTarget(neighbors, values, start, targetLength = SNAKE_LENGTH) {
  if (values[start] !== 1) return false;
  const visited = new Uint8Array(neighbors.length);
  visited[start] = 1;
  const dfs = (current, nextVal) => {
    if (nextVal > targetLength) return true;
    for (const nb of neighbors[current]) {
      if (!visited[nb] && values[nb] === nextVal) {
        visited[nb] = 1;
        if (dfs(nb, nextVal + 1)) return true;
        visited[nb] = 0;
      }
    }
    return false;
  };
  return dfs(start, 2);
}
export function makeSnakeBoard(random = Math.random, adjacency = null) {
  const neighbors = adjacency?.neighbors;
  if (!Array.isArray(neighbors) || neighbors.length !== 60) {
    throw new Error('Voronoi Snake requires a 60-cell adjacency graph.');
  }
  let bestBoard = null;
  for (let attempt = 0; attempt < 100; attempt++) {
    const solution = findSnakePath(neighbors, SNAKE_LENGTH, random);
    const values = new Array(60).fill(null);
    const onTrue = new Map();
    solution.forEach((cell, i) => {
      values[cell] = i + 1;
      onTrue.set(cell, i);
    });
    const deadEndTips = new Set();
    const fakeStarts = [];
    const falseBranches = [];
    const forbiddenFor = (cell, val) => {
      for (const nb of neighbors[cell]) {
        const nv = values[nb];
        if (nv === null) continue;
        if (deadEndTips.has(nb) && nv + 1 === val) return true;
        if (onTrue.has(nb) && nv === val + 1) return true;
      }
      return false;
    };
    // Backtracking DFS carver reliably digs 6-8 step dead-end abyss tunnels inside unused Voronoi pockets.
    const findChain = (startCell, baseVal, minLen, maxLen, kIdx) => {
      const chain = [startCell];
      const usedLocal = new Set([startCell]);
      let steps = 0;
      let best = null;
      const dfs = (prev, depth) => {
        if (depth >= minLen) {
          const tipVal = baseVal + depth - 1;
          if (!neighbors[prev].some(nb => values[nb] === tipVal + 1)) {
            if (!best || chain.length > best.length) best = [...chain];
            if (depth === maxLen) return true;
          }
        }
        if (depth >= maxLen || ++steps > 900) return false;
        const val = baseVal + depth;
        const cands = shuffle(neighbors[prev].filter(v =>
          values[v] === null
          && !usedLocal.has(v)
          && !forbiddenFor(v, val)
          && !neighbors[v].some(nb => values[nb] === val + 1)
          && (kIdx < 0
            ? !neighbors[v].some(nb => onTrue.has(nb) && onTrue.get(nb) === val)
            : !neighbors[v].includes(solution[kIdx + depth]))
        ), random);
        cands.sort((a, b) => {
          const da = neighbors[a].filter(n => values[n] === null && !usedLocal.has(n)).length;
          const db = neighbors[b].filter(n => values[n] === null && !usedLocal.has(n)).length;
          return (db - da) + (random() - 0.5) * 1.2;
        });
        for (const v of cands) {
          usedLocal.add(v);
          chain.push(v);
          if (dfs(v, depth + 1)) return true;
          chain.pop();
          usedLocal.delete(v);
        }
        return false;
      };
      dfs(startCell, 1);
      return best;
    };
    // 1. Build >= 2 explicit 3-way junctions, each pairing a 6-8 step deep trap + 1-2 step sibling.
    let threeWayCount = 0;
    const deepAnchorOrder = shuffle(Array.from({ length: SNAKE_LENGTH - 7 }, (_, i) => i), random);
    for (const k of deepAnchorOrder) {
      if (threeWayCount >= 2) break;
      const anchor = solution[k];
      const baseVal = k + 2;
      const cands = shuffle(neighbors[anchor].filter(u =>
        values[u] === null && !forbiddenFor(u, baseVal) && !neighbors[u].some(nb => values[nb] === baseVal + 1)
      ), random);
      if (cands.length < 2) continue;
      for (const u of cands) {
        const desiredMax = Math.min(6 + Math.floor(random() * 3), SNAKE_LENGTH - 1 - k);
        if (desiredMax < 6) continue;
        const deep = findChain(u, baseVal, 6, desiredMax, k);
        if (!deep) continue;
        deep.forEach((c, idx) => { values[c] = baseVal + idx; });
        const sibling = cands.find(s =>
          s !== u && values[s] === null && !forbiddenFor(s, baseVal) && !neighbors[s].some(nb => values[nb] === baseVal + 1)
        );
        if (sibling !== undefined) {
          const sib = findChain(sibling, baseVal, 1, Math.min(2, SNAKE_LENGTH - 1 - k), k);
          if (sib) {
            deadEndTips.add(deep[deep.length - 1]);
            falseBranches.push(deep);
            sib.forEach((c, idx) => { values[c] = baseVal + idx; });
            deadEndTips.add(sib[sib.length - 1]);
            falseBranches.push(sib);
            threeWayCount++;
            break;
          }
        }
        deep.forEach(c => { values[c] = null; });
      }
    }
    // 2. Build 2 decoy start '1' branches (3-4 steps each) isolated from the true trail.
    const freeStarts = shuffle(
      Array.from({ length: 60 }, (_, i) => i).filter(i =>
        values[i] === null && !neighbors[i].includes(solution[0]) && !neighbors[i].includes(solution[1])
      ),
      random
    );
    for (const s of freeStarts) {
      if (fakeStarts.length >= 2) break;
      if (values[s] !== null || forbiddenFor(s, 1)) continue;
      if (neighbors[s].some(nb => onTrue.has(nb) && onTrue.get(nb) === 1)) continue;
      const chain = findChain(s, 1, 3, random() < 0.5 ? 4 : 3, -1);
      if (chain && chain.length >= 3) {
        chain.forEach((c, idx) => { values[c] = idx + 1; });
        deadEndTips.add(chain[chain.length - 1]);
        fakeStarts.push(chain);
      }
    }
    // 3. Add remaining 1-2 step decoy lures up to 10 total branches.
    for (const k of shuffle(Array.from({ length: SNAKE_LENGTH - 2 }, (_, i) => i), random)) {
      if (falseBranches.length >= 10) break;
      const anchor = solution[k];
      const baseVal = k + 2;
      const cands = shuffle(neighbors[anchor].filter(u =>
        values[u] === null && !forbiddenFor(u, baseVal) && !neighbors[u].some(nb => values[nb] === baseVal + 1)
      ), random);
      if (!cands.length) continue;
      const ch = findChain(cands[0], baseVal, 1, Math.min(2, SNAKE_LENGTH - 1 - k), k);
      if (ch) {
        ch.forEach((c, idx) => { values[c] = baseVal + idx; });
        deadEndTips.add(ch[ch.length - 1]);
        falseBranches.push(ch);
      }
    }
    // 4. Fill remaining empty cells with close-range distractors (never '1', never unblocking traps).
    const emptyCells = shuffle(values.map((v, i) => v === null ? i : -1).filter(i => i !== -1), random);
    for (const cell of emptyCells) {
      const forbidden = new Set([1]);
      const preferred = new Set();
      for (const nb of neighbors[cell]) {
        const nv = values[nb];
        if (nv === null) continue;
        if (deadEndTips.has(nb) || onTrue.has(nb)) forbidden.add(nv + 1);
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
    const startCandidates = [solution[0], ...fakeStarts.map(ch => ch[0])];
    const deepCount = falseBranches.filter(b => b.length >= 6 && b.length <= 8).length;
    const graphThreeWays = solution.slice(0, -1).filter((cell, k) =>
      neighbors[cell].filter(nb => values[nb] === k + 2).length >= 3
    ).length;
    const validStarts = canReachSnakeTarget(neighbors, values, solution[0]) && fakeStarts.every(ch => !canReachSnakeTarget(neighbors, values, ch[0]));
    const board = { values, direction: null, startIndex: solution[0], startCandidates, fakeStarts, solution, falseBranches, threeWayCount };
    if (validStarts) bestBoard = board;
    if (validStarts && fakeStarts.length >= 2 && deepCount >= 2 && threeWayCount >= 2 && graphThreeWays >= 2) return board;
  }
  if (bestBoard) return bestBoard;
  throw new Error('Could not build a valid Voronoi Snake board.');
}
export function makeChromaBoard(mode, random = Math.random) {
  const deck = [];
  for (const color of CHROMA_ORDER) {
    for (let value = 1; value <= CHROMA_LENGTH; value++) deck.push({ value, color });
  }
  const mixed = shuffle(deck, random);
  const values = mixed.map(item => item.value);
  const colors = mixed.map(item => item.color);
  const targetColor = mode === 'chroma_single' ? CHROMA_ORDER[Math.floor(random() * CHROMA_ORDER.length)] : null;
  return { values, colors, targetColor, direction: null };
}
export function makeBoard(mode, random = Math.random, adjacency = null) {
  if (mode === 'order') return { values: shuffle(Array.from({ length: 60 }, (_, i) => i + 1), random) };
  if (isSnakeMode(mode)) return makeSnakeBoard(random, adjacency);
  if (isChromaMode(mode)) return makeChromaBoard(mode, random);
  if (isMemoryFogMode(mode)) return { values: new Array(60).fill(null), direction: null };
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
    this.startCandidates = [];
    this.colors = [];
    this.targetColor = null;
    this.lives = MEMORY_FOG_LIVES;
    this.wave = 1;
    this.wavesCleared = 0;
    this.phase = null;
    this.waveCells = [];
    this.waveStep = 0;
    this.memorizeRemaining = MEMORY_FOG_MEMORIZE_MS;
    this.completed = new Set();
    this.excluded = new Set();
    this.newBoard();
  }
  newBoard() {
    Object.assign(this, makeBoard(this.mode, this.random, this.adjacency));
    this.completed.clear();
    this.excluded.clear();
    this.path = [];
    this.next = 1;
    if (isMemoryFogMode(this.mode)) {
      this.lives = MEMORY_FOG_LIVES;
      this.wave = 1;
      this.wavesCleared = 0;
      this.setupWave();
    } else {
      this.phase = null;
      this.waveCells = [];
      this.waveStep = 0;
    }
  }
  setupWave() {
    const remaining = [];
    for (let i = 0; i < 60; i++) if (!this.completed.has(i)) remaining.push(i);
    const count = Math.min(memoryFogWaveSize(this.wave), remaining.length);
    this.waveCells = shuffle(remaining, this.random).slice(0, count);
    this.values = new Array(60).fill(null);
    this.waveCells.forEach((cellIndex, order) => { this.values[cellIndex] = order + 1; });
    this.waveStep = 0;
    this.phase = 'memorize';
    this.memorizeRemaining = MEMORY_FOG_MEMORIZE_MS;
  }
  beginRecall() {
    if (isMemoryFogMode(this.mode) && this.phase === 'memorize') {
      this.phase = 'recall';
      this.memorizeRemaining = 0;
    }
  }
  nextWave() {
    if (!isMemoryFogMode(this.mode) || this.status !== 'transition') return;
    if (this.phase !== 'reveal') this.wave++;
    this.setupWave();
    this.start();
  }
  paintedCount() {
    if (!isMemoryFogMode(this.mode)) return this.completed.size;
    return this.completed.size + (this.status === 'playing' && this.phase === 'recall' ? this.waveStep : 0);
  }
  isWaveHit(index) {
    if (!isMemoryFogMode(this.mode) || this.phase !== 'recall') return false;
    for (let k = 0; k < this.waveStep; k++) if (this.waveCells[k] === index) return true;
    return false;
  }
  start() { if (['ready', 'paused', 'transition'].includes(this.status)) { this.startedAt = this.now(); this.status = 'playing'; } }
  time() { return this.elapsed + (this.status === 'playing' ? this.now() - this.startedAt : 0); }
  freeze(status) { this.elapsed = this.time(); this.status = status; }
  pause() { if (this.status === 'playing') this.freeze('paused'); }
  neighborsOf(index) { return this.adjacency?.neighbors?.[index] || []; }
  expectedColor() {
    if (this.mode === 'chroma_single') return this.targetColor;
    if (this.mode === 'chroma_cycle') return CHROMA_ORDER[(Math.min(this.next, CHROMA_LENGTH) - 1) % CHROMA_ORDER.length];
    return null;
  }
  visibleRings() {
    if (this.mode !== 'snake_hard' || this.status !== 'playing') return null;
    const rings = new Map();
    if (this.path.length === 0) {
      for (const start of this.startCandidates || []) {
        rings.set(start, 0);
        for (const nb of this.neighborsOf(start)) if (!rings.has(nb)) rings.set(nb, 1);
      }
      return rings;
    }
    for (const id of this.path) rings.set(id, 0);
    const head = this.path[this.path.length - 1];
    const ring1 = [];
    for (const nb of this.neighborsOf(head)) {
      if (!rings.has(nb)) rings.set(nb, 1);
      ring1.push(nb);
    }
    for (const u of ring1) {
      for (const nb of this.neighborsOf(u)) {
        if (!rings.has(nb)) rings.set(nb, 2);
      }
    }
    return rings;
  }
  rewindTo(pathIndex) {
    if (this.status !== 'playing' || !isSnakeMode(this.mode)) return { type: 'ignored' };
    if (!Number.isInteger(pathIndex) || pathIndex < -1 || pathIndex >= this.path.length - 1) return { type: 'ignored' };
    const removed = this.path.splice(pathIndex + 1);
    removed.forEach(id => this.completed.delete(id));
    const steps = removed.length;
    const penalty = steps * MODES[this.mode].penalty;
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
    if (isSnakeMode(this.mode)) {
      const rings = this.visibleRings();
      if (rings && !rings.has(index)) return { type: 'ignored' };
      if (this.path.length === 0) {
        if (this.values[index] !== 1) {
          this.mistakes++;
          this.combo = 0;
          this.penalty += MODES[this.mode].penalty;
          return { type: 'error', ids: [index], penalty: MODES[this.mode].penalty, reason: 'need-start' };
        }
        this.path.push(index);
        this.completed.add(index);
        this.combo++;
        this.next = 2;
        return { type: 'correct', ids: [index] };
      }
      const pos = this.path.indexOf(index);
      if (pos !== -1) {
        return pos === this.path.length - 1 ? this.rewindTo(this.path.length - 2) : this.rewindTo(pos);
      }
      const head = this.path[this.path.length - 1];
      const adjacent = this.neighborsOf(head).includes(index);
      if (!adjacent || this.values[index] !== this.next) {
        this.mistakes++;
        this.combo = 0;
        this.penalty += MODES[this.mode].penalty;
        return { type: 'error', ids: [index], penalty: MODES[this.mode].penalty, reason: adjacent ? 'wrong-number' : 'not-adjacent' };
      }
      this.path.push(index);
      this.completed.add(index);
      this.combo++;
      this.next++;
      if (this.path.length === SNAKE_LENGTH) {
        this.freeze('finished');
        return { type: 'finish', ids: [index] };
      }
      return { type: 'correct', ids: [index] };
    }
    if (this.completed.has(index) || this.excluded.has(index)) return { type: 'ignored' };
    if (isMemoryFogMode(this.mode)) {
      if (this.phase !== 'recall' || this.isWaveHit(index)) return { type: 'ignored' };
      const expectedIndex = this.waveCells[this.waveStep];
      if (index !== expectedIndex) {
        this.lives--;
        this.mistakes++;
        this.combo = 0;
        const revealIds = this.waveCells.slice(this.waveStep);
        if (this.lives <= 0) {
          for (let k = 0; k < this.waveStep; k++) this.completed.add(this.waveCells[k]);
          this.phase = 'reveal';
          this.freeze('finished');
          return { type: 'finish', ids: [index], masterClear: false, failed: true, revealIds };
        }
        this.phase = 'reveal';
        this.freeze('transition');
        return { type: 'wave-fail', ids: [index], lives: this.lives, revealIds };
      }
      this.waveStep++;
      this.combo++;
      if (this.waveStep === this.waveCells.length) {
        this.waveCells.forEach(id => this.completed.add(id));
        this.wavesCleared = this.wave;
        if (this.completed.size === 60) {
          this.freeze('finished');
          return { type: 'finish', ids: [index], masterClear: true };
        }
        this.freeze('transition');
        return { type: 'wave', ids: [index], clearedWave: this.wave };
      }
      return { type: 'correct', ids: [index] };
    }
    if (isChromaMode(this.mode)) {
      const value = this.values[index];
      const color = this.colors[index];
      const targetColor = this.expectedColor();
      if (value !== this.next || color !== targetColor) {
        this.mistakes++;
        this.combo = 0;
        this.penalty += MODES[this.mode].penalty;
        return { type: 'error', ids: [index], penalty: MODES[this.mode].penalty, reason: value === this.next ? 'wrong-color' : 'wrong-number' };
      }
      this.completed.add(index);
      this.combo++;
      this.next++;
      if (this.next > CHROMA_LENGTH) {
        this.freeze('finished');
        return { type: 'finish', ids: [index] };
      }
      return { type: 'correct', ids: [index] };
    }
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
    if (isMemoryFogMode(this.mode)) {
      const clearedCells = this.completed.size;
      const wavesCleared = this.wavesCleared;
      const totalCs = memoryFogRankCs(clearedCells, rawMs);
      const progressRatio = clearedCells / 60;
      const speedBonus = Math.max(0, 25 - rawMs / 1000 / 120 * 20);
      const score = Math.max(80, Math.min(200, Math.round(80 + progressRatio * (95 + speedBonus) - this.mistakes * 4)));
      return { id: globalThis.crypto.randomUUID(), mode: this.mode, shape, daily, rawMs, penaltyMs: 0, totalCs, mistakes: this.mistakes, score, clearedCells, wavesCleared, achievedAt: Date.now() };
    }
    const totalCs = Math.round((rawMs + this.penalty) / 10);
    const benchmark = { order: 150, extreme: 45, pair: 45, snake: 115, snake_hard: 150, chroma_single: 45, chroma_cycle: 65 }[this.mode];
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
  const baseValid = typeof run.id === 'string' && ['circle', 'heart', 'rectangle'].includes(run.shape)
    && (run.daily === null || typeof run.daily === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(run.daily))
    && Number.isSafeInteger(run.rawMs) && run.rawMs >= 0
    && Number.isSafeInteger(run.mistakes) && run.mistakes >= 0
    && Number.isSafeInteger(run.achievedAt) && run.achievedAt > 0
    && Number.isInteger(run.score) && run.score >= 80 && run.score <= 200;
  if (!baseValid) return false;
  if (isMemoryFogMode(run.mode)) {
    if ('rounds' in run) return false;
    if (!Number.isInteger(run.clearedCells) || run.clearedCells < 0 || run.clearedCells > 60) return false;
    if (!Number.isInteger(run.wavesCleared) || run.wavesCleared < 0 || run.wavesCleared > MEMORY_FOG_WAVES) return false;
    const minCells = memoryFogMinCells(run.wavesCleared);
    const maxExclusive = run.wavesCleared === MEMORY_FOG_WAVES ? 61 : memoryFogMinCells(run.wavesCleared + 1);
    if (run.clearedCells < minCells || run.clearedCells >= maxExclusive) return false;
    if (run.clearedCells === 60 && run.wavesCleared !== MEMORY_FOG_WAVES) return false;
    if (run.clearedCells === 60 ? run.mistakes > MEMORY_FOG_LIVES - 1 : run.mistakes !== MEMORY_FOG_LIVES) return false;
    return run.penaltyMs === 0 && run.totalCs === memoryFogRankCs(run.clearedCells, run.rawMs);
  }
  return !('clearedCells' in run) && !('wavesCleared' in run)
    && run.penaltyMs === run.mistakes * MODES[run.mode].penalty
    && run.totalCs === Math.round((run.rawMs + run.penaltyMs) / 10)
    && (run.mode === 'extreme' ? run.rounds === EXTREME_ROUNDS : !('rounds' in run));
}
export function nicknameKey(value) { return value.trim().toLowerCase(); }
