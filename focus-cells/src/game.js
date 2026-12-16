export const EXTREME_ROUNDS = 3;
export const ANOMALY_ROUNDS = 3;
export const SHAPE_GROUPS = [
  { id: 'geometry', label: '幾何圖形', free: true, shapes: ['circle', 'heart', 'hexagon', 'octagram', 'brain', 'butterfly'] },
  { id: 'chiikawa', label: 'Chiikawa 系列', free: false, shapes: ['chiikawa', 'hachiware', 'usagi', 'rakko', 'momonga', 'kurimanju', 'shisa', 'furuhonya', 'ningyo', 'siren', 'hitoha', 'futaba', 'shimajiro', 'yoroisan', 'chimera', 'kabutomushi', 'anoko', 'goblin', 'pajama'] },
  { id: 'sanrio', label: '三麗鷗系列', free: false, shapes: ['hellokitty', 'mymelody', 'kuromi', 'cinnamoroll', 'pompompurin', 'pochacco'] },
  { id: 'pokemon', label: '寶可夢系列', free: false, shapes: ['pikachu', 'eevee', 'snorlax', 'jigglypuff', 'gengar', 'psyduck'] },
  { id: 'anime', label: '人氣療癒系列', free: false, shapes: ['totoro', 'calcifer', 'kirby', 'noface', 'snoopy', 'shirokuma'] }
];
export const SHAPES = SHAPE_GROUPS.flatMap(group => group.shapes);
export const SHAPE_LABELS = {
  circle: '圓形',
  heart: '愛心',
  hexagon: '六角蜂巢',
  octagram: '八芒星',
  brain: '大腦',
  butterfly: '蝴蝶',
  chiikawa: 'Chiikawa',
  hachiware: 'Hachiware',
  usagi: 'Usagi',
  rakko: '海獺師傅',
  momonga: '飛鼠',
  kurimanju: '栗子饅頭',
  shisa: '獅薩',
  furuhonya: '古本屋',
  ningyo: '人魚',
  siren: '賽蓮',
  hitoha: '一葉',
  futaba: '二葉',
  shimajiro: '島二郎',
  yoroisan: '盔甲先生',
  chimera: '奇美拉',
  kabutomushi: '獨角仙',
  anoko: '那孩子',
  goblin: '哥布林',
  pajama: '睡衣派對',
  hellokitty: 'Hello Kitty',
  mymelody: '美樂蒂',
  kuromi: '庫洛米',
  cinnamoroll: '大耳狗',
  pompompurin: '布丁狗',
  pochacco: '帕恰狗',
  pikachu: '皮卡丘',
  eevee: '伊布',
  snorlax: '卡比獸',
  jigglypuff: '胖丁',
  gengar: '耿鬼',
  psyduck: '可達鴨',
  totoro: '龍貓',
  calcifer: '卡西法',
  kirby: '星之卡比',
  noface: '無臉男',
  snoopy: '史努比',
  shirokuma: '角落白熊'
};
export const SNAKE_LENGTH = 30;
export const CHROMA_LENGTH = 20;
export const MEMORY_FOG_LIVES = 3;
export const MEMORY_FOG_WAVES = 8; // 4+5+6+7+8+9+10+11 = 60
export const MEMORY_FOG_MEMORIZE_MS = 2200;
export const MEMORY_FOG_RANK_UNIT = 10000000;
export const BLITZ_DURATION_MS = 60000;
export const BLITZ_PENALTY_MS = 3000;
export const BLITZ_COMBO_BONUS_MS = 1500;
export const BLITZ_BOARD_BONUS_MS = 10000;
export const BLITZ_BOARD_BONUS_PTS = 1000;
export const BLITZ_RANK_MAX = 1000000;
export const PEAK_RANK_UNIT = 10000000;
export const FUSE_LIVES = 3;
export const FUSE_BASE_MS = 10500;
export const FUSE_MIN_MS = 6800;
export const FUSE_COOLDOWN_MS = 5000;
export const FUSE_FLIP_STEP = 10;
export const FUSE_FLIP_BUFFER_MS = 2200;
export const FUSE_RANK_MAX = 1000000;
export const BLINK_WAVES = [8, 12, 18, 26, 36];
export const BLINK_LIVES = 3;
export const BLINK_STUDY_MS = 3500;
export const BLINK_MASK_MS = 300;
export const BLINK_FLASHBACK_MS = 2000;
export const BLINK_FLASHBACK_PENALTY_MS = 1500;
export const BLINK_RANK_UNIT = 10000000;
export const SONAR_ROUNDS = 5;
export const SONAR_RANK_UNIT = 10000000;
export const SONAR_PAR_PROBES = 18;
export const SONAR_TRAIL_LIMIT = 3;
export const SONAR_SHIFT_START_ROUND = 3;
export const SONAR_SHIFT_STEP = 4;
export const CLUSTER_ROUNDS = 10;
export const CLUSTER_PENALTY_MS = 3000;
export const SUMLINK_TARGET_PAIRS = 20;
export const SUMLINK_PENALTY_MS = 2000;
export const SUMLINK_SUMS = [10, 11, 12, 13, 14, 15];
export const SUMLINK_TIERS = [
  { minPairs: 0, minVal: 1, maxVal: 9, sums: [10, 11, 12, 13, 14, 15] },
  { minPairs: 5, minVal: 2, maxVal: 14, sums: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22] },
  { minPairs: 12, minVal: 3, maxVal: 16, sums: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27] }
];
export const CONTAGION_STAGES = 3;
export const CONTAGION_BREACH_LIMIT = 24;
export const CONTAGION_PENALTY_MS = 2000;
export const CONTAGION_SPREAD_PENALTY_MS = 700;
export const CONTAGION_RANK_UNIT = 10000000;
export const CONTAGION_STAGE_INTERVALS = [2100, 1750, 1450];
export const CONTAGION_FLIP_WALLS = 4;
export const CONTAGION_FLIP_BUFFER_MS = 900;
export function sumLinkTier(pairsCleared = 0) {
  for (let i = SUMLINK_TIERS.length - 1; i >= 0; i--) {
    if (pairsCleared >= SUMLINK_TIERS[i].minPairs) return i;
  }
  return 0;
}
export function blinkStudyMs(wave = 1) {
  return BLINK_STUDY_MS + Math.max(0, Math.min(BLINK_WAVES.length - 1, wave - 1)) * 500;
}
export const CHROMA_ORDER = ['blue', 'pink', 'yellow'];
export const CHROMA_COLORS = {
  blue: { name: '藍色', short: '藍', symbol: '●', marker: 'circle', fill: '#8AD8FF', stroke: '#6ab8df', badgeBg: '#e2f4ff', badgeInk: '#0f507a' },
  pink: { name: '粉色', short: '粉', symbol: '▲', marker: 'triangle', fill: '#F4A9EE', stroke: '#d68bd0', badgeBg: '#fce6fa', badgeInk: '#75246f' },
  yellow: { name: '黃色', short: '黃', symbol: '◆', marker: 'diamond', fill: '#FBF068', stroke: '#d9cc52', badgeBg: '#fff7b8', badgeInk: '#6e5200' }
};
export const CLUSTER_ORDER = ['blue', 'pink', 'yellow', 'mint', 'coral'];
export const CLUSTER_COLORS = {
  ...CHROMA_COLORS,
  mint: { name: '薄荷色', short: '綠', symbol: '■', marker: 'square', fill: '#7EE5B8', stroke: '#56c292', badgeBg: '#e1f9ee', badgeInk: '#0f5132' },
  coral: { name: '珊瑚橘', short: '橘', symbol: '★', marker: 'star', fill: '#FFA882', stroke: '#d97248', badgeBg: '#ffece3', badgeInk: '#7c2d12' }
};
export const MODES = {
  // 經典核心
  order: { name: '順序尋數', english: 'Find your flow', rule: '依序點選 1–60，點錯加 2 秒。', penalty: 2000, category: 'classic' },
  chroma_single: { name: '濾色專注(單色)', english: 'Chroma Filter · Single', rule: '只點指定糖果色的 1–20，忽略他色誘餌，點錯加 2 秒。', penalty: 2000, category: 'classic', family: 'chroma', difficulty: 'single' },
  chroma_cycle: { name: '濾色專注(輪轉)', english: 'Chroma Filter · Cycle', rule: '依藍 1 → 粉 2 → 黃 3 輪轉至 20，追蹤數字與色序，點錯加 2 秒。', penalty: 2000, category: 'classic', family: 'chroma', difficulty: 'cycle' },
  // 腦力實驗室
  blitz: { name: '60秒腦力狂潮', english: 'Focus Blitz', rule: '限時 60 秒狂刷隨機微任務！5 連擊 +1.5 秒、清盤 +10 秒、點錯 −3 秒。', penalty: BLITZ_PENALTY_MS, category: 'lab', family: 'blitz', kind: 'score' },
  fuse: { name: '引信排爆', english: 'Fuse Triage', rule: '3 顆愛心無盡拆彈！從燃燒晶格中專點最小（每 10 彈切換最大並獲 +2.2 秒緩衝），冷卻 5 秒換新數。', penalty: 0, category: 'lab', family: 'fuse', kind: 'triage' },
  snake: { name: '細胞蛇行(標準)', english: 'Voronoi Snake · Standard', rule: '3 個起點 1 含三岔路與 6–8 步深坑，接龍至 30，點錯或倒退加 2 秒。', penalty: 2000, category: 'lab', family: 'snake', difficulty: 'standard' },
  snake_hard: { name: '細胞蛇行(苦難)', english: 'Voronoi Snake · Torment', rule: '標準硬核迷宮＋2 圈局部視野迷霧，點錯或倒退加 2 秒。', penalty: 2000, category: 'lab', family: 'snake', difficulty: 'hard' },
  memory_fog: { name: '黑猩猩迷霧', english: 'Memory Fog', rule: '3 顆愛心闖 8 波（4→11 格），亮 2.2 秒化霧盲點，填滿 60 格稱王。', penalty: 0, category: 'lab', family: 'memory_fog', kind: 'survival' },
  anomaly: { name: '異類獵手', english: 'Anomaly Hunt', rule: '連闖 3 題！每題 60 格隨機出題，59 格守同一規則，抓出唯一破例異類，點錯加 3 秒。', penalty: 3000, category: 'lab', family: 'anomaly' },
  sonar: { name: '聲納尋寶', english: 'Sonar Hunt', rule: '盤面只保留最近 3 次聲納殘影！第 3–5 關每 4 步未中秘寶會沿鄰邊潛行逃竄，連闖 5 關比最少步數。', penalty: 0, category: 'lab', family: 'sonar', kind: 'sonar' },
  cluster: { name: '最大色塊', english: 'Chroma Cluster', rule: '連闖 10 題！第 4 題起最大塊僅贏 1 格、第 5 題起升級 5 色島嶼，點錯加 3 秒。', penalty: CLUSTER_PENALTY_MS, category: 'lab', family: 'cluster', kind: 'cluster' },
  sumlink: { name: '鄰格湊數', english: 'Sum Link', rule: '無鄰格提示！湊滿 20 組共享邊界相鄰晶格，第 6／13 組起升級雙位數高階心算，點錯加 2 秒。', penalty: SUMLINK_PENALTY_MS, category: 'lab', family: 'sumlink', kind: 'sumlink' },
  contagion: { name: '晶格防線', english: 'Contagion', rule: '高速擴散＋負數陷阱！第 2 波起每築 4 牆反轉最大／最小指令，第 3 波 3 源爆發，感染 24 格即失守！', penalty: CONTAGION_PENALTY_MS, category: 'lab', family: 'contagion', kind: 'contagion' },
  // 每日街機
  peak: { name: '攀峰路徑', english: 'Peak Climber', rule: '從最低數值出發，僅能點共享邊界且嚴格更大的鄰格，規劃最長彩繪長龍！', penalty: 0, category: 'arcade', family: 'peak', kind: 'climb' }
};
export function isSnakeMode(mode) { return mode === 'snake' || mode === 'snake_hard'; }
export function isChromaMode(mode) { return mode === 'chroma_single' || mode === 'chroma_cycle'; }
export function isMemoryFogMode(mode) { return mode === 'memory_fog'; }
export function isBlinkMode(mode) { return mode === 'blink'; }
export function isAnomalyMode(mode) { return mode === 'anomaly'; }
export function isBlitzMode(mode) { return mode === 'blitz'; }
export function isPeakMode(mode) { return mode === 'peak'; }
export function isFuseMode(mode) { return mode === 'fuse'; }
export function isSonarMode(mode) { return mode === 'sonar'; }
export function isClusterMode(mode) { return mode === 'cluster'; }
export function isSumLinkMode(mode) { return mode === 'sumlink'; }
export function isContagionMode(mode) { return mode === 'contagion'; }
export function memoryFogWaveSize(wave) { return 3 + wave; }
export function memoryFogMinCells(wavesCleared) { return wavesCleared * (7 + wavesCleared) / 2; }
export function memoryFogRankCs(clearedCells, rawMs) { return (60 - clearedCells) * MEMORY_FOG_RANK_UNIT + Math.round(rawMs / 10); }
export function blinkRankCs(wavesCleared, rawMs, penaltyMs) { return (BLINK_WAVES.length - wavesCleared) * BLINK_RANK_UNIT + Math.round((rawMs + penaltyMs) / 10); }
export function blitzMultiplier(combo) { return combo >= 10 ? 5 : combo >= 6 ? 3 : combo >= 3 ? 2 : 1; }
export function blitzRankCs(points) { return BLITZ_RANK_MAX - points; }
export function peakRankCs(pathLength, rawMs) { return (60 - pathLength) * PEAK_RANK_UNIT + Math.round(rawMs / 10); }
export function fuseMultiplier(combo) { return combo >= 15 ? 4 : combo >= 10 ? 3 : combo >= 5 ? 2 : 1; }
export function fuseRankCs(points) { return FUSE_RANK_MAX - points; }
export function sonarRankCs(probes, rawMs) { return probes * SONAR_RANK_UNIT + Math.round(rawMs / 10); }
export function contagionRankCs(stagesCleared, rawMs, penaltyMs) { return (CONTAGION_STAGES - stagesCleared) * CONTAGION_RANK_UNIT + Math.round((rawMs + penaltyMs) / 10); }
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
export function makeBlitzValues(random = Math.random) {
  const numbers = new Set();
  const addRange = (count, min, max, step = 1) => {
    let guard = 0;
    while (count > 0 && ++guard < 800) {
      const span = Math.floor((max - min) / step) + 1;
      const value = min + Math.floor(random() * span) * step;
      if (value !== 0 && !numbers.has(value)) { numbers.add(value); count--; }
    }
  };
  // Seed balanced extremes, negatives, 2-digit values, and multiples of 5 for rich directives.
  addRange(5, 805, 998);
  addRange(5, -998, -505);
  addRange(6, -95, 95);
  addRange(6, -995, 995, 5);
  addRange(14, -499, -11);
  while (numbers.size < 60) {
    const value = Math.floor(random() * 1999) - 999;
    if (value !== 0) numbers.add(value);
  }
  return shuffle([...numbers], random);
}
export function pickBlitzTask(values, completed, random = Math.random, lastType = null) {
  const remaining = [];
  for (let i = 0; i < values.length; i++) if (!completed.has(i)) remaining.push(values[i]);
  if (!remaining.length) return null;
  if (remaining.length <= 2) {
    return { type: 'finish_board', count: remaining.length, label: `清場最後 ${remaining.length} 格`, match: () => true };
  }
  const maxVal = Math.max(...remaining);
  const minVal = Math.min(...remaining);
  const maxAbs = Math.max(...remaining.map(Math.abs));
  const minAbs = Math.min(...remaining.map(Math.abs));
  const evens = remaining.filter(v => v % 2 === 0);
  const odds = remaining.filter(v => Math.abs(v) % 2 === 1);
  const negs = remaining.filter(v => v < 0);
  const pos = remaining.filter(v => v > 0);
  const mult5 = remaining.filter(v => v % 5 === 0);
  const twoDigits = remaining.filter(v => Math.abs(v) >= 10 && Math.abs(v) <= 99);
  const nearZero = remaining.filter(v => v >= -200 && v <= 200);
  const candidates = [
    { type: 'max', count: 1, label: '點出 最大的數', match: (v, rem) => v === Math.max(...rem) },
    { type: 'min', count: 1, label: '點出 最小的數', match: (v, rem) => v === Math.min(...rem) },
    { type: 'max_abs', count: 1, label: '點出 絕對值最大', match: (v, rem) => Math.abs(v) === Math.max(...rem.map(Math.abs)) },
    { type: 'closest_zero', count: 1, label: '點出 最接近 0 的數', match: (v, rem) => Math.abs(v) === Math.min(...rem.map(Math.abs)) }
  ];
  if (evens.length >= 2) {
    candidates.push({ type: 'min_even', count: 1, label: '點出 最小的偶數', match: (v, rem) => v % 2 === 0 && v === Math.min(...rem.filter(n => n % 2 === 0)) });
    candidates.push({ type: 'max_even', count: 1, label: '點出 最大的偶數', match: (v, rem) => v % 2 === 0 && v === Math.max(...rem.filter(n => n % 2 === 0)) });
  }
  if (odds.length >= 2) {
    candidates.push({ type: 'min_odd', count: 1, label: '點出 最小的奇數', match: (v, rem) => Math.abs(v) % 2 === 1 && v === Math.min(...rem.filter(n => Math.abs(n) % 2 === 1)) });
    candidates.push({ type: 'max_odd', count: 1, label: '點出 最大的奇數', match: (v, rem) => Math.abs(v) % 2 === 1 && v === Math.max(...rem.filter(n => Math.abs(n) % 2 === 1)) });
  }
  if (negs.length >= 2) {
    const k = negs.length >= 3 ? 3 : 2;
    candidates.push({ type: 'neg', count: k, label: `點出 任意 ${k} 個負數`, match: v => v < 0 });
  }
  if (pos.length >= 2) {
    const k = pos.length >= 3 ? 3 : 2;
    candidates.push({ type: 'pos', count: k, label: `點出 任意 ${k} 個正數`, match: v => v > 0 });
  }
  const digitBuckets = Array.from({ length: 10 }, (_, d) => ({ d, count: remaining.filter(v => Math.abs(v) % 10 === d).length })).filter(b => b.count >= 2);
  if (digitBuckets.length) {
    const pick = digitBuckets[Math.floor(random() * digitBuckets.length)];
    const k = pick.count >= 2 && random() < 0.55 ? 2 : 1;
    candidates.push({ type: 'ending', count: k, label: k === 1 ? `點出 尾數為 ${pick.d} 的數` : `點出 ${k} 個尾數為 ${pick.d}`, match: v => Math.abs(v) % 10 === pick.d });
  }
  for (const threshold of [800, 700, 600, 500]) {
    if (remaining.filter(v => v > threshold).length >= 2) {
      candidates.push({ type: 'gt', count: 2, label: `連續點出 2 個大於 ${threshold}`, match: v => v > threshold });
      break;
    }
  }
  for (const threshold of [500, 400, 300]) {
    if (remaining.filter(v => v < -threshold).length >= 2) {
      candidates.push({ type: 'lt', count: 2, label: `連續點出 2 個小於 −${threshold}`, match: v => v < -threshold });
      break;
    }
  }
  if (mult5.length >= 2) {
    candidates.push({ type: 'mult5', count: 2, label: '點出 2 個 5 的倍數', match: v => v % 5 === 0 });
  }
  if (twoDigits.length >= 2) {
    candidates.push({ type: 'two_digit', count: 2, label: '點出 2 個兩位數', match: v => Math.abs(v) >= 10 && Math.abs(v) <= 99 });
  }
  if (nearZero.length >= 2 && minVal < -200 && maxVal > 200) {
    candidates.push({ type: 'near_zero_band', count: 2, label: '點出 2 個介於 −200 到 200', match: v => v >= -200 && v <= 200 });
  }
  const fresh = candidates.filter(item => item.type !== lastType);
  const pool = fresh.length ? fresh : candidates;
  return pool[Math.floor(random() * pool.length)];
}
function findPeakBackbone(neighbors, targetLen, random) {
  const count = neighbors.length;
  const starts = shuffle(Array.from({ length: count }, (_, i) => i), random);
  for (const start of starts.slice(0, 12)) {
    const path = [start];
    const visited = new Uint8Array(count);
    visited[start] = 1;
    let steps = 0;
    let best = [start];
    const dfs = u => {
      if (path.length > best.length) best = [...path];
      if (path.length >= targetLen) return true;
      if (++steps > 2500) return false;
      const cands = [];
      for (const nb of neighbors[u]) {
        if (visited[nb]) continue;
        let deg = 0;
        for (const w of neighbors[nb]) if (!visited[w]) deg++;
        if (deg === 0 && path.length < targetLen - 1) continue;
        cands.push({ nb, score: deg + random() * 1.4 });
      }
      cands.sort((a, b) => a.score - b.score);
      for (const { nb } of cands) {
        visited[nb] = 1;
        path.push(nb);
        if (dfs(nb)) return true;
        path.pop();
        visited[nb] = 0;
      }
      return false;
    };
    if (dfs(start)) return path;
    if (best.length >= targetLen - 4) return best;
  }
  return null;
}
export function peakOptimalLength(neighbors, values, startIndex) {
  // Strictly increasing edges (values[v] > values[u]) form a DAG; memoized DFS gives exact optimum in O(V+E).
  const memo = new Int16Array(values.length);
  const dfs = u => {
    if (memo[u]) return memo[u];
    let best = 1;
    for (const v of neighbors[u]) {
      if (values[v] > values[u]) {
        const len = 1 + dfs(v);
        if (len > best) best = len;
      }
    }
    return (memo[u] = best);
  };
  return dfs(startIndex);
}
function greedySmallestPeak(neighbors, values, startIndex) {
  let u = startIndex, len = 1;
  while (true) {
    let bestNb = -1, bestVal = Infinity;
    for (const v of neighbors[u]) {
      if (values[v] > values[u] && values[v] < bestVal) { bestVal = values[v]; bestNb = v; }
    }
    if (bestNb === -1) break;
    u = bestNb; len++;
  }
  return len;
}
export function makePeakBoard(random = Math.random, adjacency = null) {
  const neighbors = adjacency?.neighbors;
  if (!Array.isArray(neighbors) || neighbors.length !== 60) {
    throw new Error('Peak Climber requires a 60-cell adjacency graph.');
  }
  let best = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const targetLen = 42 + Math.floor(random() * 6);
    const backbone = findPeakBackbone(neighbors, targetLen, random);
    if (!backbone || backbone.length < 40) continue;
    const L = backbone.length;
    const poolSet = new Set();
    while (poolSet.size < 60) poolSet.add(Math.floor(random() * 1999) - 999);
    const sorted = [...poolSet].sort((a, b) => a - b);
    const restIndices = shuffle(Array.from({ length: 59 }, (_, i) => i + 1), random);
    const spineIdx = restIndices.slice(0, L - 1).sort((a, b) => a - b);
    const trapVals = shuffle(restIndices.slice(L - 1).map(i => sorted[i]), random);
    const values = new Array(60).fill(null);
    values[backbone[0]] = sorted[0];
    for (let k = 1; k < L; k++) values[backbone[k]] = sorted[spineIdx[k - 1]];
    const unused = [];
    for (let i = 0; i < 60; i++) if (values[i] === null) unused.push(i);
    shuffle(unused, random).forEach((cell, idx) => { values[cell] = trapVals[idx]; });
    const startIndex = backbone[0];
    const optimalLength = peakOptimalLength(neighbors, values, startIndex);
    const greedy = greedySmallestPeak(neighbors, values, startIndex);
    const gap = optimalLength - greedy;
    const candidate = { values, direction: null, startIndex, optimalLength, gap };
    if (!best || (optimalLength >= 42 && optimalLength <= 52 && gap > best.gap) || (best.optimalLength < 42 && optimalLength > best.optimalLength)) {
      best = candidate;
    }
    if (optimalLength >= 42 && optimalLength <= 52 && gap >= 10) {
      return { values, direction: null, startIndex, optimalLength };
    }
  }
  if (best) return { values: best.values, direction: null, startIndex: best.startIndex, optimalLength: best.optimalLength };
  throw new Error('Could not build a valid Peak Climber board.');
}
export function makeFuseValues(random = Math.random) {
  const numbers = new Set();
  while (numbers.size < 28) numbers.add(-(1 + Math.floor(random() * 999)));
  while (numbers.size < 60) numbers.add(1 + Math.floor(random() * 999));
  return shuffle([...numbers], random);
}
const BLINK_TWINS = { 0: [8, 6], 1: [7, 4], 2: [5, 7], 3: [8, 5], 4: [9, 1], 5: [6, 3], 6: [8, 5, 9], 7: [1, 2], 8: [3, 6, 0], 9: [4, 6] };
export function morphBlinkValue(original, wave, usedSet, random = Math.random) {
  const sign = original < 0 ? -1 : 1;
  const digits = String(Math.abs(original));
  const swaps = [];
  for (let i = 0; i < digits.length - 1; i++) {
    if (digits[i] === digits[i + 1]) continue;
    if (i === 0 && digits[i + 1] === '0') continue;
    const swapped = digits.slice(0, i) + digits[i + 1] + digits[i] + digits.slice(i + 2);
    const val = sign * Number(swapped);
    if (val !== original && !usedSet.has(val)) swaps.push({ afterVal: val, kind: 'swap' });
  }
  const flips = !usedSet.has(-original) ? [{ afterVal: -original, kind: 'sign' }] : [];
  const boldMods = [];
  const lead = Number(digits[0]);
  for (let d = 1; d <= 9; d++) {
    if (Math.abs(d - lead) < 3) continue;
    const val = sign * Number(String(d) + digits.slice(1));
    if (val !== original && !usedSet.has(val)) boldMods.push({ afterVal: val, kind: 'digit' });
  }
  const buckets = [];
  if (flips.length) buckets.push(flips, flips);
  if (swaps.length) buckets.push(swaps, swaps);
  if (boldMods.length) buckets.push(boldMods, boldMods);
  if (buckets.length) {
    const group = buckets[Math.floor(random() * buckets.length)];
    return group[Math.floor(random() * group.length)];
  }
  for (let d = 10; d <= 80; d++) {
    const candidate = original + (original > 0 ? d : -d);
    if (Math.abs(candidate) >= 12 && Math.abs(candidate) <= 99 && !usedSet.has(candidate)) {
      return { afterVal: candidate, kind: 'digit' };
    }
  }
  return { afterVal: -original, kind: 'sign' };
}
export function makeBlinkWave(centerOrder, wave, random = Math.random) {
  const count = BLINK_WAVES[Math.max(0, Math.min(BLINK_WAVES.length - 1, wave - 1))];
  const order = Array.isArray(centerOrder) && centerOrder.length === 60
    ? centerOrder
    : Array.from({ length: 60 }, (_, i) => i);
  const activeIndices = order.slice(0, count);
  const used = new Set();
  const negTarget = Math.round(count * 0.35);
  while (used.size < negTarget) used.add(-(12 + Math.floor(random() * 88)));
  while (used.size < count) used.add(12 + Math.floor(random() * 88));
  const pool = shuffle([...used], random);
  const beforeValues = new Array(60).fill(null);
  const afterValues = new Array(60).fill(null);
  activeIndices.forEach((cellIndex, idx) => {
    beforeValues[cellIndex] = pool[idx];
    afterValues[cellIndex] = pool[idx];
  });
  const morphIndex = activeIndices[Math.floor(random() * activeIndices.length)];
  const beforeVal = beforeValues[morphIndex];
  const { afterVal, kind } = morphBlinkValue(beforeVal, wave, used, random);
  afterValues[morphIndex] = afterVal;
  return { activeSet: new Set(activeIndices), beforeValues, afterValues, morphIndex, beforeVal, afterVal, morphKind: kind };
}
export const ANOMALY_TYPES = ['missing_minus', 'lone_minus', 'lone_odd', 'lone_even', 'broken_palindrome', 'lone_palindrome', 'lone_two_digit', 'broken_mult5'];
export function pickAnomalySequence(random = Math.random) {
  return shuffle(ANOMALY_TYPES, random).slice(0, ANOMALY_ROUNDS);
}
export function makeAnomalyBoard(ruleType, random = Math.random) {
  const pickDistinct = (count, generator) => {
    const set = new Set();
    let guard = 0;
    while (set.size < count && ++guard < 5000) set.add(generator());
    return [...set];
  };
  let decoys = [], anomaly = 0, anomalyPrompt = '', anomalyHint = '';
  if (ruleType === 'missing_minus') {
    decoys = pickDistinct(59, () => random() < 0.8 ? -(100 + Math.floor(random() * 900)) : -(11 + Math.floor(random() * 89)));
    anomaly = 111 + Math.floor(random() * 879);
    anomalyPrompt = '唯一正數';
    anomalyHint = '滿屏負號中，找出少了「−」號的唯一正數。';
  } else if (ruleType === 'lone_minus') {
    decoys = pickDistinct(59, () => 101 + Math.floor(random() * 899));
    anomaly = -(111 + Math.floor(random() * 879));
    anomalyPrompt = '唯一負數';
    anomalyHint = '找出唯一帶著「−」號的負數。';
  } else if (ruleType === 'lone_odd') {
    decoys = pickDistinct(59, () => (51 + Math.floor(random() * 449)) * 2);
    anomaly = (50 + Math.floor(random() * 450)) * 2 + 1;
    anomalyPrompt = '唯一奇數';
    anomalyHint = '只盯個位數，快速濾出唯一的奇數。';
  } else if (ruleType === 'lone_even') {
    decoys = pickDistinct(59, () => (50 + Math.floor(random() * 450)) * 2 + 1);
    anomaly = (51 + Math.floor(random() * 449)) * 2;
    anomalyPrompt = '唯一偶數';
    anomalyHint = '只盯個位數，快速濾出唯一的偶數。';
  } else if (ruleType === 'broken_palindrome') {
    const allPals = [];
    for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) allPals.push(a * 100 + b * 10 + a);
    decoys = shuffle(allPals, random).slice(0, 59);
    const a = 1 + Math.floor(random() * 9);
    const b = Math.floor(random() * 10);
    const cChoices = [b, ...(BLINK_TWINS[a] || [])].filter(d => d !== a);
    const c = cChoices.length ? cChoices[Math.floor(random() * cChoices.length)] : ((a % 9) + 1);
    anomaly = a * 100 + b * 10 + c;
    anomalyPrompt = '唯一非迴文數';
    anomalyHint = '比對百位與個位，抓出唯一左右不對稱的數字。';
  } else if (ruleType === 'lone_palindrome') {
    decoys = pickDistinct(59, () => {
      if (random() < 0.5) {
        const a = 1 + Math.floor(random() * 9);
        const b = Math.floor(random() * 10);
        const c = b !== a ? b : ((a % 9) + 1);
        return a * 100 + b * 10 + c;
      }
      const v = 100 + Math.floor(random() * 900);
      return Math.floor(v / 100) === v % 10 ? (v % 10 === 9 ? v - 1 : v + 1) : v;
    });
    const a = 1 + Math.floor(random() * 9);
    const b = Math.floor(random() * 10);
    anomaly = a * 100 + b * 10 + a;
    anomalyPrompt = '唯一迴文數';
    anomalyHint = '比對百位與個位，抓出唯一左右對稱的迴文數。';
  } else if (ruleType === 'lone_two_digit') {
    decoys = pickDistinct(59, () => 100 + Math.floor(random() * 900));
    anomaly = 12 + Math.floor(random() * 87);
    anomalyPrompt = '唯一兩位數';
    anomalyHint = '掃描數字長度，抓出唯一的兩位數。';
  } else {
    decoys = pickDistinct(59, () => (21 + Math.floor(random() * 179)) * 5);
    const endings = [3, 6, 8];
    anomaly = (10 + Math.floor(random() * 89)) * 10 + endings[Math.floor(random() * endings.length)];
    anomalyPrompt = '唯一非 5 倍數';
    anomalyHint = '只盯尾數 0 與 5，抓出唯一不是 5 的倍數。';
  }
  const values = shuffle([...decoys, anomaly], random);
  return { values, direction: null, anomalyIndex: values.indexOf(anomaly), anomalyType: ruleType, anomalyPrompt, anomalyHint };
}
export function computeSonarDistances(targetId, neighbors) {
  const sonarDistances = new Array(60).fill(99);
  sonarDistances[targetId] = 0;
  const queue = [targetId];
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    const nextDist = sonarDistances[u] + 1;
    for (const nb of neighbors[u]) {
      if (sonarDistances[nb] > nextDist) {
        sonarDistances[nb] = nextDist;
        queue.push(nb);
      }
    }
  }
  return sonarDistances;
}
export function makeSonarRound(random = Math.random, adjacency = null, prevTarget = -1) {
  const neighbors = adjacency?.neighbors;
  if (!Array.isArray(neighbors) || neighbors.length !== 60) {
    throw new Error('Sonar Hunt requires a 60-cell adjacency graph.');
  }
  const pool = [];
  for (let i = 0; i < 60; i++) if (i !== prevTarget) pool.push(i);
  const sonarTarget = pool[Math.floor(random() * pool.length)];
  const sonarDistances = computeSonarDistances(sonarTarget, neighbors);
  return { values: new Array(60).fill(null), direction: null, sonarTarget, sonarDistances };
}
export function analyzeClusterComponents(colors, neighbors) {
  const visited = new Uint8Array(60);
  const components = [];
  for (let i = 0; i < 60; i++) {
    if (visited[i]) continue;
    const color = colors[i];
    const cells = [i];
    visited[i] = 1;
    for (let head = 0; head < cells.length; head++) {
      for (const nb of neighbors[cells[head]]) {
        if (!visited[nb] && colors[nb] === color) {
          visited[nb] = 1;
          cells.push(nb);
        }
      }
    }
    components.push({ color, cells });
  }
  components.sort((a, b) => b.cells.length - a.cells.length);
  const cellSizes = new Array(60).fill(0);
  for (const comp of components) {
    for (const id of comp.cells) cellSizes[id] = comp.cells.length;
  }
  return { components, cellSizes };
}
export function makeClusterBoard(random = Math.random, adjacency = null, round = 1) {
  const neighbors = adjacency?.neighbors;
  if (!Array.isArray(neighbors) || neighbors.length !== 60) {
    throw new Error('Chroma Cluster requires a 60-cell adjacency graph.');
  }
  const activeColors = round >= 5 ? CLUSTER_ORDER : CLUSTER_ORDER.slice(0, 4);
  const exactOne = round >= 4;
  let best = null;
  let bestMargin = Infinity;
  for (let attempt = 0; attempt < 90; attempt++) {
    const seedCount = (round >= 5 ? 12 : 10) + Math.floor(random() * 4);
    const seeds = shuffle(Array.from({ length: 60 }, (_, i) => i), random).slice(0, seedCount);
    const palette = shuffle([...activeColors], random);
    const colors = new Array(60).fill(null);
    const frontier = [];
    seeds.forEach((cell, idx) => {
      colors[cell] = palette[idx % palette.length];
      frontier.push(cell);
    });
    let filled = seeds.length;
    while (filled < 60 && frontier.length) {
      const pickIdx = Math.floor(random() * frontier.length);
      const u = frontier[pickIdx];
      const open = neighbors[u].filter(nb => colors[nb] === null);
      if (!open.length) {
        frontier.splice(pickIdx, 1);
        continue;
      }
      const next = open[Math.floor(random() * open.length)];
      colors[next] = colors[u];
      frontier.push(next);
      filled++;
    }
    for (let i = 0; i < 60; i++) {
      if (colors[i] === null) colors[i] = palette[i % palette.length];
    }
    const { components, cellSizes } = analyzeClusterComponents(colors, neighbors);
    const margin = components.length >= 2 ? components[0].cells.length - components[1].cells.length : 0;
    const uniqueTop = margin >= 1;
    const goodSize = components[0].cells.length >= 6 && components[0].cells.length <= 16;
    const closeThird = components.length >= 3 ? (components[0].cells.length - components[2].cells.length) <= 3 : true;
    const goodMargin = exactOne ? (margin === 1 && closeThird) : (margin <= 2);
    if (uniqueTop && goodSize && goodMargin) {
      return {
        values: new Array(60).fill(null),
        direction: null,
        colors,
        clusterWinnerCells: new Set(components[0].cells),
        clusterWinnerColor: components[0].color,
        clusterWinnerSize: components[0].cells.length,
        clusterCellSizes: cellSizes
      };
    }
    if (uniqueTop && margin < bestMargin) {
      bestMargin = margin;
      best = { colors, components, cellSizes };
    }
  }
  if (!best) {
    const colors = Array.from({ length: 60 }, (_, i) => activeColors[i % activeColors.length]);
    for (let k = 0; k < 8; k++) colors[k] = activeColors[0];
    const { components, cellSizes } = analyzeClusterComponents(colors, neighbors);
    best = { colors, components, cellSizes };
  }
  return {
    values: new Array(60).fill(null),
    direction: null,
    colors: best.colors,
    clusterWinnerCells: new Set(best.components[0].cells),
    clusterWinnerColor: best.components[0].color,
    clusterWinnerSize: best.components[0].cells.length,
    clusterCellSizes: best.cellSizes
  };
}
function makeSumLinkDigits(count, random, tier = 0) {
  const spec = SUMLINK_TIERS[Math.min(Math.max(0, tier), SUMLINK_TIERS.length - 1)];
  const base = [];
  for (let v = spec.minVal; v <= spec.maxVal; v++) base.push(v);
  const midStart = Math.min(spec.maxVal, spec.minVal + 2);
  const midEnd = Math.max(midStart, spec.maxVal - 1);
  const mid = [];
  for (let v = midStart; v <= midEnd; v++) mid.push(v);
  const digits = [];
  while (digits.length + base.length <= count) digits.push(...base);
  while (digits.length < count) digits.push(mid[Math.floor(random() * mid.length)]);
  return shuffle(digits, random);
}
export function countSumLinkPairs(values, completed, neighbors, targetSum) {
  let pairs = 0;
  for (let u = 0; u < 60; u++) {
    if (completed.has(u)) continue;
    for (const v of neighbors[u]) {
      if (v > u && !completed.has(v) && values[u] + values[v] === targetSum) pairs++;
    }
  }
  return pairs;
}
export function pickSumLinkTarget(values, completed, neighbors, pairsCleared = 0, random = Math.random) {
  const tier = sumLinkTier(pairsCleared);
  const pool = SUMLINK_TIERS[tier].sums;
  const candidates = pairsCleared < 2 && tier === 0
    ? [10, ...shuffle(pool.filter(s => s !== 10), random)]
    : shuffle([...pool], random);
  for (const sum of candidates) {
    if (countSumLinkPairs(values, completed, neighbors, sum) >= 2) return sum;
  }
  for (const sum of candidates) {
    if (countSumLinkPairs(values, completed, neighbors, sum) >= 1) return sum;
  }
  return null;
}
export function makeSumLinkBoard(random = Math.random, adjacency = null) {
  const neighbors = adjacency?.neighbors;
  if (!Array.isArray(neighbors) || neighbors.length !== 60) {
    throw new Error('Sum Link requires a 60-cell adjacency graph.');
  }
  const empty = new Set();
  for (let attempt = 0; attempt < 20; attempt++) {
    const values = makeSumLinkDigits(60, random, 0);
    const target = pickSumLinkTarget(values, empty, neighbors, 0, random);
    if (target !== null) return { values, direction: null, sumTarget: target };
  }
  const values = makeSumLinkDigits(60, random, 0);
  values[0] = 4;
  values[neighbors[0][0]] = 6;
  return { values, direction: null, sumTarget: 10 };
}
export function makeContagionStage(stage = 1, random = Math.random, adjacency = null, centerOrder = null) {
  const neighbors = adjacency?.neighbors;
  if (!Array.isArray(neighbors) || neighbors.length !== 60) {
    throw new Error('Contagion requires a 60-cell adjacency graph.');
  }
  let pool;
  if (stage >= 2) {
    pool = [];
    for (let v = -99; v <= 99; v++) if (v !== 0) pool.push(v);
  } else {
    pool = Array.from({ length: 90 }, (_, i) => i + 10);
  }
  const values = shuffle(pool, random).slice(0, 60);
  const corePool = Array.isArray(centerOrder) && centerOrder.length === 60
    ? centerOrder.slice(0, stage >= 3 ? 28 : 20)
    : Array.from({ length: 60 }, (_, i) => i).sort((a, b) => neighbors[b].length - neighbors[a].length).slice(0, 24);
  const seedCount = stage >= 3 ? 3 : stage === 2 ? 2 : 1;
  const seeds = [];
  const shuffledCore = shuffle(corePool, random);
  for (const cand of shuffledCore) {
    if (seeds.length >= seedCount) break;
    if (seeds.every(s => s !== cand && !neighbors[s].includes(cand))) seeds.push(cand);
  }
  while (seeds.length < seedCount) {
    const fallback = shuffledCore.find(id => !seeds.includes(id));
    if (fallback === undefined) break;
    seeds.push(fallback);
  }
  const spreadIntervalMs = CONTAGION_STAGE_INTERVALS[Math.min(Math.max(0, stage - 1), CONTAGION_STAGE_INTERVALS.length - 1)];
  return { values, direction: null, infected: new Set(seeds), walls: new Set(), spreadIntervalMs, contagionRule: 'max', stageWallsBuilt: 0 };
}
export function makeBoard(mode, random = Math.random, adjacency = null) {
  if (mode === 'order') return { values: shuffle(Array.from({ length: 60 }, (_, i) => i + 1), random) };
  if (isSnakeMode(mode)) return makeSnakeBoard(random, adjacency);
  if (isChromaMode(mode)) return makeChromaBoard(mode, random);
  if (isMemoryFogMode(mode) || isBlinkMode(mode)) return { values: new Array(60).fill(null), direction: null };
  if (isAnomalyMode(mode)) return makeAnomalyBoard(pickAnomalySequence(random)[0], random);
  if (isSonarMode(mode)) return makeSonarRound(random, adjacency);
  if (isClusterMode(mode)) return makeClusterBoard(random, adjacency);
  if (isSumLinkMode(mode)) return makeSumLinkBoard(random, adjacency);
  if (isContagionMode(mode)) return makeContagionStage(1, random, adjacency);
  if (isBlitzMode(mode)) return { values: makeBlitzValues(random), direction: null };
  if (isPeakMode(mode)) return makePeakBoard(random, adjacency);
  if (isFuseMode(mode)) return { values: makeFuseValues(random), direction: null };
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
  const peakRandom = seededRandom(`peak-shape-${day}`);
  return {
    day,
    peakShape: SHAPES[Math.floor(peakRandom() * SHAPES.length)]
  };
}
export class Game {
  constructor(mode, random = Math.random, now = () => performance.now(), options = {}) {
    this.mode = mode;
    this.random = random;
    this.now = now;
    this.adjacency = options.adjacency || null;
    this.centerOrder = options.centerOrder || null;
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
    this.blitzPoints = 0;
    this.hits = 0;
    this.maxCombo = 0;
    this.boardsCleared = 0;
    this.bonusMs = 0;
    this.task = null;
    this.taskProgress = 0;
    this.lastTaskType = null;
    this.optimalLength = 0;
    this.fuses = new Map();
    this.cooldowns = new Map();
    this.fuseRule = 'min';
    this.defused = 0;
    this.fuseScore = 0;
    this.nextSpawnAt = 0;
    this.fuseInitialized = false;
    this.beforeValues = [];
    this.afterValues = [];
    this.activeCells = new Set();
    this.morphIndex = -1;
    this.morphBefore = null;
    this.morphAfter = null;
    this.flashbacks = 0;
    this.flashbackActive = false;
    this.studyRemaining = BLINK_STUDY_MS;
    this.blinkRemaining = BLINK_MASK_MS;
    this.anomalyQueue = [];
    this.anomalyIndex = -1;
    this.anomalyType = null;
    this.anomalyPrompt = '';
    this.anomalyHint = '';
    this.sonarTarget = -1;
    this.sonarDistances = [];
    this.sonarRevealed = new Map();
    this.sonarTrail = [];
    this.sonarSinceShift = 0;
    this.probes = 0;
    this.roundProbes = 0;
    this.clusterWinnerCells = new Set();
    this.clusterWinnerColor = null;
    this.clusterWinnerSize = 0;
    this.clusterCellSizes = [];
    this.sumTarget = 10;
    this.sumTier = 0;
    this.pairsCleared = 0;
    this.infected = new Set();
    this.walls = new Set();
    this.spreadIntervalMs = CONTAGION_STAGE_INTERVALS[0];
    this.nextSpreadAt = 0;
    this.contagionInitialized = false;
    this.contagionRule = 'max';
    this.stageWallsBuilt = 0;
    this.stagesCleared = 0;
    this.wallsBuilt = 0;
    this.completed = new Set();
    this.excluded = new Set();
    this.newBoard();
  }
  newBoard() {
    if (isAnomalyMode(this.mode)) {
      if (this.round === 1 || !this.anomalyQueue.length) this.anomalyQueue = pickAnomalySequence(this.random);
      Object.assign(this, makeAnomalyBoard(this.anomalyQueue[this.round - 1], this.random));
    } else if (isSonarMode(this.mode)) {
      Object.assign(this, makeSonarRound(this.random, this.adjacency, this.round > 1 ? this.sonarTarget : -1));
    } else if (isClusterMode(this.mode)) {
      Object.assign(this, makeClusterBoard(this.random, this.adjacency, this.round));
    } else if (isContagionMode(this.mode)) {
      Object.assign(this, makeContagionStage(this.round, this.random, this.adjacency, this.centerOrder));
    } else {
      Object.assign(this, makeBoard(this.mode, this.random, this.adjacency));
    }
    this.completed.clear();
    this.excluded.clear();
    this.selected = null;
    this.sonarRevealed = new Map();
    this.sonarTrail = [];
    this.sonarSinceShift = 0;
    this.roundProbes = 0;
    if (this.round === 1) {
      this.probes = 0;
      this.pairsCleared = 0;
      this.sumTier = 0;
      this.stagesCleared = 0;
      this.wallsBuilt = 0;
    }
    this.nextSpreadAt = 0;
    this.contagionInitialized = false;
    this.contagionRule = 'max';
    this.stageWallsBuilt = 0;
    this.fuses.clear();
    this.cooldowns.clear();
    this.fuseRule = 'min';
    this.defused = 0;
    this.fuseScore = 0;
    this.nextSpawnAt = 0;
    this.fuseInitialized = false;
    this.beforeValues = [];
    this.afterValues = [];
    this.activeCells = new Set();
    this.morphIndex = -1;
    this.morphBefore = null;
    this.morphAfter = null;
    this.flashbacks = 0;
    this.flashbackActive = false;
    this.studyRemaining = BLINK_STUDY_MS;
    this.blinkRemaining = BLINK_MASK_MS;
    this.path = [];
    this.next = 1;
    if (isMemoryFogMode(this.mode)) {
      this.lives = MEMORY_FOG_LIVES;
      this.wave = 1;
      this.wavesCleared = 0;
      this.setupWave();
    } else if (isBlinkMode(this.mode)) {
      this.lives = BLINK_LIVES;
      this.wave = 1;
      this.wavesCleared = 0;
      this.flashbacks = 0;
      this.setupBlinkWave();
    } else if (isBlitzMode(this.mode)) {
      this.phase = null;
      this.waveCells = [];
      this.waveStep = 0;
      this.blitzPoints = 0;
      this.hits = 0;
      this.maxCombo = 0;
      this.boardsCleared = 0;
      this.bonusMs = 0;
      this.lastTaskType = null;
      this.nextBlitzTask();
    } else if (isPeakMode(this.mode)) {
      this.phase = null;
      this.waveCells = [];
      this.waveStep = 0;
      this.task = null;
      this.taskProgress = 0;
      this.path = [this.startIndex];
      this.completed.add(this.startIndex);
    } else if (isFuseMode(this.mode)) {
      this.phase = null;
      this.waveCells = [];
      this.waveStep = 0;
      this.task = null;
      this.taskProgress = 0;
      this.lives = FUSE_LIVES;
      this.maxCombo = 0;
    } else {
      this.phase = null;
      this.waveCells = [];
      this.waveStep = 0;
      this.task = null;
      this.taskProgress = 0;
    }
  }
  nextBlitzTask() {
    this.task = pickBlitzTask(this.values, this.completed, this.random, this.lastTaskType);
    this.lastTaskType = this.task?.type || null;
    this.taskProgress = 0;
  }
  remainingTime() {
    if (!isBlitzMode(this.mode)) return 0;
    return Math.max(0, BLITZ_DURATION_MS + this.bonusMs - this.time() - this.penalty);
  }
  checkTimeout() {
    if (isBlitzMode(this.mode) && this.status === 'playing' && this.remainingTime() <= 0) {
      this.freeze('finished');
      return true;
    }
    return false;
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
    if (isMemoryFogMode(this.mode) && this.status === 'transition') {
      if (this.phase !== 'reveal') this.wave++;
      this.setupWave();
      this.start();
    } else if (isBlinkMode(this.mode) && this.status === 'transition') {
      this.wave++;
      this.setupBlinkWave();
      this.start();
    }
  }
  setupBlinkWave() {
    const built = makeBlinkWave(this.centerOrder, this.wave, this.random);
    this.activeCells = built.activeSet;
    this.beforeValues = built.beforeValues;
    this.afterValues = built.afterValues;
    this.morphIndex = built.morphIndex;
    this.morphBefore = built.beforeVal;
    this.morphAfter = built.afterVal;
    this.values = [...this.beforeValues];
    this.completed.clear();
    this.excluded.clear();
    this.flashbackActive = false;
    this.phase = 'study';
    this.studyRemaining = blinkStudyMs(this.wave);
    this.blinkRemaining = BLINK_MASK_MS;
  }
  beginBlinkMask() {
    if (isBlinkMode(this.mode) && this.phase === 'study') {
      this.phase = 'blink';
      this.studyRemaining = 0;
      this.blinkRemaining = BLINK_MASK_MS;
    }
  }
  beginBlinkHunt() {
    if (isBlinkMode(this.mode) && this.phase === 'blink') {
      this.phase = 'hunt';
      this.blinkRemaining = 0;
      this.values = [...this.afterValues];
    }
  }
  startFlashback() {
    if (!isBlinkMode(this.mode) || this.status !== 'playing' || this.phase !== 'hunt' || this.flashbackActive) {
      return { ok: false };
    }
    this.flashbackActive = true;
    this.flashbacks++;
    this.penalty += BLINK_FLASHBACK_PENALTY_MS;
    this.values = [...this.beforeValues];
    return { ok: true, penalty: BLINK_FLASHBACK_PENALTY_MS };
  }
  endFlashback() {
    if (!isBlinkMode(this.mode) || !this.flashbackActive) return false;
    this.flashbackActive = false;
    if (this.phase === 'hunt') this.values = [...this.afterValues];
    return true;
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
  start() {
    if (['ready', 'paused', 'transition'].includes(this.status)) {
      this.startedAt = this.now();
      this.status = 'playing';
      if (isFuseMode(this.mode) && !this.fuseInitialized) this.initFuses(this.time());
      if (isContagionMode(this.mode) && !this.contagionInitialized) {
        this.contagionInitialized = true;
        this.nextSpreadAt = this.time() + this.spreadIntervalMs;
      }
    }
  }
  contagionFrontier() {
    if (!isContagionMode(this.mode)) return [];
    const frontier = [];
    for (let i = 0; i < 60; i++) {
      if (this.infected.has(i) || this.walls.has(i)) continue;
      if (this.neighborsOf(i).some(nb => this.infected.has(nb))) frontier.push(i);
    }
    return frontier;
  }
  contagionTargetIndex() {
    const frontier = this.contagionFrontier();
    if (!frontier.length) return -1;
    let bestId = frontier[0];
    for (const id of frontier) {
      if (this.contagionRule === 'min' ? this.values[id] < this.values[bestId] : this.values[id] > this.values[bestId]) {
        bestId = id;
      }
    }
    return bestId;
  }
  contagionSpreadRatio(nowMs = this.time()) {
    if (!isContagionMode(this.mode) || !this.contagionInitialized || !this.spreadIntervalMs) return 1;
    return Math.max(0, Math.min(1, (this.nextSpreadAt - nowMs) / this.spreadIntervalMs));
  }
  stepContagion() {
    const empty = { changed: false, spreadId: -1, breached: false, contained: false };
    if (!isContagionMode(this.mode) || this.status !== 'playing') return empty;
    const nowMs = this.time();
    if (!this.contagionInitialized) {
      this.contagionInitialized = true;
      this.nextSpreadAt = nowMs + this.spreadIntervalMs;
      return { changed: true, spreadId: -1, breached: false, contained: false };
    }
    if (nowMs < this.nextSpreadAt) return empty;
    const frontier = this.contagionFrontier();
    if (!frontier.length) {
      this.stagesCleared = this.round;
      if (this.round < CONTAGION_STAGES) {
        this.freeze('transition');
      } else {
        this.freeze('finished');
      }
      return { changed: true, spreadId: -1, breached: false, contained: true };
    }
    let spreadId = frontier[0];
    for (const id of frontier) {
      if (this.contagionRule === 'min' ? this.values[id] > this.values[spreadId] : this.values[id] < this.values[spreadId]) {
        spreadId = id;
      }
    }
    this.infected.add(spreadId);
    this.nextSpreadAt = nowMs + this.spreadIntervalMs;
    if (this.infected.size >= CONTAGION_BREACH_LIMIT) {
      this.freeze('finished');
      return { changed: true, spreadId, breached: true, contained: false };
    }
    if (this.contagionFrontier().length === 0) {
      this.stagesCleared = this.round;
      if (this.round < CONTAGION_STAGES) {
        this.freeze('transition');
      } else {
        this.freeze('finished');
      }
      return { changed: true, spreadId, breached: false, contained: true };
    }
    return { changed: true, spreadId, breached: false, contained: false };
  }
  refreshSumLinkTarget(forceRefresh = false) {
    const neighbors = this.adjacency?.neighbors;
    if (!neighbors) return false;
    const tier = sumLinkTier(this.pairsCleared);
    let refreshedBoard = false;
    const refillOpen = () => {
      const open = [];
      for (let i = 0; i < 60; i++) if (!this.completed.has(i)) open.push(i);
      const fresh = makeSumLinkDigits(open.length, this.random, tier);
      open.forEach((id, idx) => { this.values[id] = fresh[idx]; });
      refreshedBoard = true;
      return open;
    };
    if (forceRefresh || tier > this.sumTier) {
      this.sumTier = tier;
      refillOpen();
    }
    let next = pickSumLinkTarget(this.values, this.completed, neighbors, this.pairsCleared, this.random);
    if (next === null) {
      const open = refillOpen();
      next = pickSumLinkTarget(this.values, this.completed, neighbors, this.pairsCleared, this.random);
      if (next === null && open.length >= 2) {
        const u = open[0];
        const v = neighbors[u].find(nb => !this.completed.has(nb));
        if (v !== undefined) {
          const fallbackSum = SUMLINK_TIERS[tier].sums[0];
          const a = Math.floor(fallbackSum / 2);
          this.values[u] = a;
          this.values[v] = fallbackSum - a;
          next = fallbackSum;
        }
      }
    }
    this.sumTarget = next ?? SUMLINK_TIERS[tier].sums[0];
    return refreshedBoard;
  }
  fuseTargetCount() {
    return this.defused >= 45 ? 6 : this.defused >= 28 ? 5 : this.defused >= 14 ? 4 : 3;
  }
  fuseDurationMs() {
    return Math.max(FUSE_MIN_MS, FUSE_BASE_MS - Math.floor(this.defused / 6) * 180);
  }
  fuseSpawnIntervalMs() {
    return Math.max(650, 1550 - this.defused * 15);
  }
  freshFuseValue() {
    const used = new Set(this.values);
    for (let guard = 0; guard < 1000; guard++) {
      const value = Math.floor(this.random() * 1999) - 999;
      if (value !== 0 && !used.has(value)) return value;
    }
    for (let v = -999; v <= 999; v++) if (v !== 0 && !used.has(v)) return v;
    return 1;
  }
  igniteOneFuse(nowMs, extraMs = 0) {
    const available = [];
    for (let i = 0; i < 60; i++) if (!this.fuses.has(i) && !this.cooldowns.has(i)) available.push(i);
    if (!available.length) return -1;
    let pool = available;
    if (this.adjacency?.neighbors && this.fuses.size > 0) {
      const spaced = available.filter(i => !this.adjacency.neighbors[i].some(nb => this.fuses.has(nb)));
      if (spaced.length) pool = spaced;
    }
    const pick = pool[Math.floor(this.random() * pool.length)];
    this.fuses.set(pick, { ignitedAt: nowMs, durationMs: this.fuseDurationMs() + extraMs });
    return pick;
  }
  initFuses(nowMs) {
    this.fuseInitialized = true;
    for (let k = 0; k < 3; k++) this.igniteOneFuse(nowMs, k * 800);
    this.nextSpawnAt = nowMs + this.fuseSpawnIntervalMs();
  }
  fuseTargetIndex() {
    if (!this.fuses.size) return -1;
    let bestId = -1;
    let bestVal = this.fuseRule === 'min' ? Infinity : -Infinity;
    for (const id of this.fuses.keys()) {
      const v = this.values[id];
      if (this.fuseRule === 'min' ? v < bestVal : v > bestVal) {
        bestVal = v;
        bestId = id;
      }
    }
    return bestId;
  }
  fuseRemainingRatio(id, nowMs = this.time()) {
    const fuse = this.fuses.get(id);
    if (!fuse) return 0;
    return Math.max(0, Math.min(1, (fuse.ignitedAt + fuse.durationMs - nowMs) / fuse.durationMs));
  }
  stepFuse() {
    const empty = { changed: false, explodedIds: [], cooledIds: [], spawnedIds: [], finished: false };
    if (!isFuseMode(this.mode) || this.status !== 'playing') return empty;
    const nowMs = this.time();
    let changed = false;
    const explodedIds = [], cooledIds = [], spawnedIds = [];
    if (!this.fuseInitialized) {
      this.initFuses(nowMs);
      changed = true;
    }
    for (const [id, cd] of [...this.cooldowns.entries()]) {
      if (nowMs >= cd.untilMs) {
        this.cooldowns.delete(id);
        this.completed.delete(id);
        this.values[id] = this.freshFuseValue();
        cooledIds.push(id);
        changed = true;
      }
    }
    const expired = [...this.fuses.entries()]
      .filter(([, f]) => nowMs >= f.ignitedAt + f.durationMs)
      .sort((a, b) => (a[1].ignitedAt + a[1].durationMs) - (b[1].ignitedAt + b[1].durationMs));
    for (const [id] of expired) {
      this.fuses.delete(id);
      explodedIds.push(id);
      this.lives--;
      this.mistakes++;
      this.combo = 0;
      changed = true;
      if (this.lives <= 0) {
        this.freeze('finished');
        return { changed: true, explodedIds, cooledIds, spawnedIds, finished: true };
      }
    }
    const target = this.fuseTargetCount();
    while (this.fuses.size < Math.min(2, target)) {
      const id = this.igniteOneFuse(nowMs, spawnedIds.length * 350);
      if (id === -1) break;
      spawnedIds.push(id);
      this.nextSpawnAt = nowMs + this.fuseSpawnIntervalMs();
      changed = true;
    }
    if (this.fuses.size < target && nowMs >= this.nextSpawnAt) {
      const id = this.igniteOneFuse(nowMs);
      if (id !== -1) {
        spawnedIds.push(id);
        changed = true;
      }
      this.nextSpawnAt = nowMs + this.fuseSpawnIntervalMs();
    }
    return { changed, explodedIds, cooledIds, spawnedIds, finished: false };
  }
  time() { return this.elapsed + (this.status === 'playing' ? this.now() - this.startedAt : 0); }
  freeze(status) { this.elapsed = this.time(); this.status = status; }
  pause() {
    if (this.status === 'playing') {
      if (this.flashbackActive) this.endFlashback();
      this.freeze('paused');
    }
  }
  neighborsOf(index) { return this.adjacency?.neighbors?.[index] || []; }
  peakNextMoves() {
    if (!isPeakMode(this.mode) || !this.path.length) return [];
    const head = this.path[this.path.length - 1];
    const currentVal = this.values[head];
    return this.neighborsOf(head).filter(nb => this.values[nb] > currentVal);
  }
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
    if (isFuseMode(this.mode)) {
      const step = this.stepFuse();
      if (step.finished) return { type: 'finish', ids: [], explodedIds: step.explodedIds, reason: 'burnout' };
      if (!this.fuses.has(index)) return { type: 'ignored' };
      const targetId = this.fuseTargetIndex();
      if (index !== targetId) {
        this.lives--;
        this.mistakes++;
        this.combo = 0;
        const targetValue = this.values[targetId];
        if (this.lives <= 0) {
          this.freeze('finished');
          return { type: 'finish', ids: [index], wrongOrder: true, targetValue };
        }
        return { type: 'error', ids: [index], penalty: 0, reason: 'wrong-order', targetValue, lives: this.lives };
      }
      const nowMs = this.time();
      const fuse = this.fuses.get(index);
      const remMs = fuse.ignitedAt + fuse.durationMs - nowMs;
      const clutch = remMs <= 1500;
      this.fuses.delete(index);
      this.completed.add(index);
      this.cooldowns.set(index, { untilMs: nowMs + FUSE_COOLDOWN_MS });
      this.defused++;
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      const mult = fuseMultiplier(this.combo);
      const gained = 100 * mult + (clutch ? 50 : 0);
      this.fuseScore = Math.min(FUSE_RANK_MAX, this.fuseScore + gained);
      let ruleFlipped = false;
      if (this.defused % FUSE_FLIP_STEP === 0) {
        this.fuseRule = this.fuseRule === 'min' ? 'max' : 'min';
        ruleFlipped = true;
        for (const f of this.fuses.values()) f.ignitedAt = Math.min(nowMs, f.ignitedAt + FUSE_FLIP_BUFFER_MS);
      }
      if (this.fuses.size < 2) {
        this.igniteOneFuse(nowMs);
        this.nextSpawnAt = nowMs + Math.round(this.fuseSpawnIntervalMs() * 0.75);
      } else {
        this.nextSpawnAt = Math.min(this.nextSpawnAt, nowMs + Math.round(this.fuseSpawnIntervalMs() * 0.65));
      }
      return { type: 'correct', ids: [index], gained, mult, clutch, ruleFlipped, fuseRule: this.fuseRule };
    }
    if (this.completed.has(index) || this.excluded.has(index)) return { type: 'ignored' };
    if (isSonarMode(this.mode)) {
      if (this.sonarRevealed.has(index)) return { type: 'ignored' };
      const dist = this.sonarDistances[index] ?? 99;
      this.probes++;
      this.roundProbes++;
      this.sonarRevealed.set(index, dist);
      this.sonarTrail.push(index);
      if (index === this.sonarTarget) {
        this.completed.add(index);
        this.combo++;
        if (this.round < SONAR_ROUNDS) {
          this.freeze('transition');
          return { type: 'round', ids: [index], round: this.round, roundProbes: this.roundProbes, totalProbes: this.probes };
        }
        this.freeze('finished');
        return { type: 'finish', ids: [index], roundProbes: this.roundProbes, totalProbes: this.probes };
      }
      while (this.sonarTrail.length > SONAR_TRAIL_LIMIT) {
        const faded = this.sonarTrail.shift();
        this.sonarRevealed.delete(faded);
      }
      let shifted = false;
      if (this.round >= SONAR_SHIFT_START_ROUND) {
        this.sonarSinceShift++;
        if (this.sonarSinceShift >= SONAR_SHIFT_STEP) {
          this.sonarSinceShift = 0;
          const nbs = this.neighborsOf(this.sonarTarget).filter(nb => nb !== index);
          const pool = nbs.length ? nbs : this.neighborsOf(this.sonarTarget);
          if (pool.length) {
            this.sonarTarget = pool[Math.floor(this.random() * pool.length)];
            this.sonarDistances = computeSonarDistances(this.sonarTarget, this.adjacency.neighbors);
            this.sonarRevealed.clear();
            this.sonarTrail = [];
            shifted = true;
          }
        }
      }
      return { type: 'probe', ids: [index], dist, roundProbes: this.roundProbes, totalProbes: this.probes, shifted };
    }
    if (isClusterMode(this.mode)) {
      if (this.clusterWinnerCells.has(index)) {
        const winIds = [...this.clusterWinnerCells];
        winIds.forEach(id => this.completed.add(id));
        this.combo++;
        if (this.round < CLUSTER_ROUNDS) {
          this.freeze('transition');
          return { type: 'round', ids: winIds, round: this.round, clusterSize: this.clusterWinnerSize, clusterColor: this.clusterWinnerColor };
        }
        this.freeze('finished');
        return { type: 'finish', ids: winIds, clusterSize: this.clusterWinnerSize, clusterColor: this.clusterWinnerColor };
      }
      this.mistakes++;
      this.combo = 0;
      this.penalty += CLUSTER_PENALTY_MS;
      return { type: 'error', ids: [index], penalty: CLUSTER_PENALTY_MS, tappedSize: this.clusterCellSizes[index] || 0 };
    }
    if (isSumLinkMode(this.mode)) {
      if (this.selected === index) {
        this.selected = null;
        return { type: 'select', ids: [index] };
      }
      if (this.selected === null) {
        this.selected = index;
        return { type: 'select', ids: [index] };
      }
      const first = this.selected;
      this.selected = null;
      const adjacent = this.neighborsOf(first).includes(index);
      const sum = this.values[first] + this.values[index];
      if (!adjacent || sum !== this.sumTarget) {
        this.mistakes++;
        this.combo = 0;
        this.penalty += SUMLINK_PENALTY_MS;
        return { type: 'error', ids: [first, index], penalty: SUMLINK_PENALTY_MS, reason: adjacent ? 'wrong-sum' : 'not-adjacent', sum, target: this.sumTarget };
      }
      this.completed.add(first);
      this.completed.add(index);
      this.pairsCleared++;
      this.combo++;
      if (this.pairsCleared >= SUMLINK_TARGET_PAIRS) {
        this.freeze('finished');
        return { type: 'finish', ids: [first, index], pairsCleared: this.pairsCleared };
      }
      const prevTier = this.sumTier;
      const refreshedBoard = this.refreshSumLinkTarget();
      return { type: 'correct', ids: [first, index], pairsCleared: this.pairsCleared, nextTarget: this.sumTarget, tierUp: this.sumTier > prevTier ? this.sumTier : 0, refreshedBoard };
    }
    if (isContagionMode(this.mode)) {
      const step = this.stepContagion();
      if (step.breached) return { type: 'finish', ids: [], breached: true, spreadId: step.spreadId };
      if (step.contained) {
        if (this.status === 'finished') return { type: 'finish', ids: [], masterClear: true, stagesCleared: this.stagesCleared, wallsBuilt: this.wallsBuilt };
        return { type: 'round', ids: [], round: this.round, stagesCleared: this.stagesCleared, wallsBuilt: this.wallsBuilt };
      }
      if (this.infected.has(index) || this.walls.has(index)) return { type: 'ignored' };
      const frontier = this.contagionFrontier();
      const targetId = this.contagionTargetIndex();
      if (index !== targetId) {
        this.mistakes++;
        this.combo = 0;
        this.penalty += CONTAGION_PENALTY_MS;
        this.nextSpreadAt = Math.max(this.time() + 160, this.nextSpreadAt - CONTAGION_SPREAD_PENALTY_MS);
        return { type: 'error', ids: [index], penalty: CONTAGION_PENALTY_MS, reason: frontier.includes(index) ? 'wrong-extreme' : 'not-frontier', contagionRule: this.contagionRule, targetValue: targetId >= 0 ? this.values[targetId] : null };
      }
      this.walls.add(index);
      this.completed.add(index);
      this.wallsBuilt++;
      this.stageWallsBuilt++;
      this.combo++;
      let ruleFlipped = false;
      if (this.round >= 2 && this.stageWallsBuilt % CONTAGION_FLIP_WALLS === 0) {
        this.contagionRule = this.contagionRule === 'max' ? 'min' : 'max';
        this.nextSpreadAt = Math.max(this.nextSpreadAt, this.time() + CONTAGION_FLIP_BUFFER_MS);
        ruleFlipped = true;
      }
      const nextFrontier = this.contagionFrontier();
      if (nextFrontier.length === 0) {
        this.stagesCleared = this.round;
        if (this.round < CONTAGION_STAGES) {
          this.freeze('transition');
          return { type: 'round', ids: [index], round: this.round, stagesCleared: this.stagesCleared, wallsBuilt: this.wallsBuilt };
        }
        this.freeze('finished');
        return { type: 'finish', ids: [index], masterClear: true, stagesCleared: this.stagesCleared, wallsBuilt: this.wallsBuilt };
      }
      return { type: 'correct', ids: [index], frontierCount: nextFrontier.length, wallsBuilt: this.wallsBuilt, ruleFlipped, contagionRule: this.contagionRule };
    }
    if (isPeakMode(this.mode)) {
      const head = this.path[this.path.length - 1];
      const adjacent = this.neighborsOf(head).includes(index);
      const currentVal = this.values[head];
      if (!adjacent || this.values[index] <= currentVal) {
        this.mistakes++;
        this.combo = 0;
        return { type: 'error', ids: [index], penalty: 0, reason: adjacent ? 'not-greater' : 'not-adjacent' };
      }
      this.path.push(index);
      this.completed.add(index);
      this.combo++;
      const nextMoves = this.peakNextMoves();
      if (nextMoves.length === 0) {
        this.freeze('finished');
        return { type: 'finish', ids: [index], pathLength: this.path.length, optimalLength: this.optimalLength, perfect: this.path.length === this.optimalLength };
      }
      return { type: 'correct', ids: [index], nextCount: nextMoves.length };
    }
    if (isBlitzMode(this.mode)) {
      if (this.checkTimeout()) return { type: 'finish', ids: [], timeout: true };
      const remaining = [];
      for (let i = 0; i < 60; i++) if (!this.completed.has(i)) remaining.push(this.values[i]);
      const ok = this.task && this.task.match(this.values[index], remaining);
      if (!ok) {
        this.mistakes++;
        this.combo = 0;
        this.penalty += BLITZ_PENALTY_MS;
        if (this.remainingTime() <= 0) {
          this.freeze('finished');
          return { type: 'finish', ids: [index], error: true, penalty: BLITZ_PENALTY_MS };
        }
        return { type: 'error', ids: [index], penalty: BLITZ_PENALTY_MS };
      }
      this.completed.add(index);
      this.hits++;
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      const mult = blitzMultiplier(this.combo);
      const gained = 100 * mult;
      this.blitzPoints += gained;
      this.taskProgress++;
      let timeBonus = 0;
      if (this.combo % 5 === 0) {
        this.bonusMs += BLITZ_COMBO_BONUS_MS;
        timeBonus += BLITZ_COMBO_BONUS_MS;
      }
      if (this.completed.size === 60) {
        this.boardsCleared++;
        this.bonusMs += BLITZ_BOARD_BONUS_MS;
        timeBonus += BLITZ_BOARD_BONUS_MS;
        this.blitzPoints += BLITZ_BOARD_BONUS_PTS;
        this.values = makeBlitzValues(this.random);
        this.completed.clear();
        this.nextBlitzTask();
        return { type: 'board-clear', ids: [index], gained: gained + BLITZ_BOARD_BONUS_PTS, mult, timeBonus, boardsCleared: this.boardsCleared };
      }
      if (this.taskProgress >= this.task.count) {
        this.nextBlitzTask();
        return { type: 'task-clear', ids: [index], gained, mult, timeBonus };
      }
      return { type: 'correct', ids: [index], gained, mult, timeBonus };
    }
    if (isBlinkMode(this.mode)) {
      if (this.phase !== 'hunt' || this.flashbackActive || !this.activeCells.has(index) || this.excluded.has(index)) return { type: 'ignored' };
      if (index !== this.morphIndex) {
        this.lives--;
        this.mistakes++;
        this.combo = 0;
        this.excluded.add(index);
        if (this.lives <= 0) {
          this.phase = 'reveal';
          this.freeze('finished');
          return { type: 'finish', ids: [index], failed: true, morphIndex: this.morphIndex, beforeVal: this.morphBefore, afterVal: this.morphAfter };
        }
        return { type: 'error', ids: [index], penalty: 0, lives: this.lives };
      }
      this.completed.add(index);
      this.wavesCleared = this.wave;
      this.combo++;
      this.phase = 'solved';
      if (this.wave === BLINK_WAVES.length) {
        this.freeze('finished');
        return { type: 'finish', ids: [index], masterClear: true, beforeVal: this.morphBefore, afterVal: this.morphAfter };
      }
      this.freeze('transition');
      return { type: 'wave', ids: [index], clearedWave: this.wave, beforeVal: this.morphBefore, afterVal: this.morphAfter };
    }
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
    if (this.mode === 'anomaly') correct = index === this.anomalyIndex;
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
      if (this.mode === 'extreme' || this.mode === 'anomaly') this.excluded.add(index);
      return { type: 'error', ids, penalty: MODES[this.mode].penalty };
    }
    ids.forEach(id => this.completed.add(id));
    this.combo++;
    if (this.mode === 'order') this.next++;
    if ((this.mode === 'extreme' && this.round < EXTREME_ROUNDS) || (this.mode === 'anomaly' && this.round < ANOMALY_ROUNDS)) {
      this.freeze('transition');
      return { type: 'round', ids, foundValue: value, round: this.round };
    }
    if ((this.mode === 'order' && this.next === 61) || this.mode !== 'order') {
      this.freeze('finished');
      return { type: 'finish', ids, foundValue: value };
    }
    return { type: 'correct', ids };
  }
  nextRound() { if (this.status === 'transition') { this.round++; this.newBoard(); this.start(); } }
  result(shape, daily = null) {
    const rawMs = Math.round(this.time());
    if (isFuseMode(this.mode)) {
      const fuseScore = this.fuseScore;
      const defused = this.defused;
      const maxCombo = this.maxCombo;
      const totalCs = fuseRankCs(fuseScore);
      const score = Math.max(80, Math.min(200, Math.round(80 + Math.min(120, fuseScore / 15000 * 120))));
      return { id: globalThis.crypto.randomUUID(), mode: this.mode, shape, daily, rawMs, penaltyMs: 0, totalCs, mistakes: this.mistakes, score, fuseScore, defused, maxCombo, achievedAt: Date.now() };
    }
    if (isPeakMode(this.mode)) {
      const pathLength = this.path.length;
      const optimalLength = Math.max(pathLength, this.optimalLength);
      const totalCs = peakRankCs(pathLength, rawMs);
      const ratio = pathLength / Math.max(1, optimalLength);
      const paceBonus = Math.max(0, 15 - rawMs / 1000 / 240 * 15);
      const score = Math.max(80, Math.min(200, Math.round(80 + ratio * (105 + paceBonus) - this.mistakes * 2)));
      return { id: globalThis.crypto.randomUUID(), mode: this.mode, shape, daily, rawMs, penaltyMs: 0, totalCs, mistakes: this.mistakes, score, pathLength, optimalLength, achievedAt: Date.now() };
    }
    if (isBlitzMode(this.mode)) {
      const blitzPoints = this.blitzPoints;
      const hits = this.hits;
      const maxCombo = this.maxCombo;
      const penaltyMs = this.mistakes * BLITZ_PENALTY_MS;
      const totalCs = blitzRankCs(blitzPoints);
      const score = Math.max(80, Math.min(200, Math.round(80 + Math.min(120, blitzPoints / 25000 * 120) - this.mistakes * 2)));
      return { id: globalThis.crypto.randomUUID(), mode: this.mode, shape, daily, rawMs, penaltyMs, totalCs, mistakes: this.mistakes, score, blitzPoints, hits, maxCombo, achievedAt: Date.now() };
    }
    if (isBlinkMode(this.mode)) {
      const wavesCleared = this.wavesCleared;
      const flashbacks = this.flashbacks;
      const penaltyMs = flashbacks * BLINK_FLASHBACK_PENALTY_MS;
      const totalCs = blinkRankCs(wavesCleared, rawMs, penaltyMs);
      const ratio = wavesCleared / BLINK_WAVES.length;
      const speedBonus = Math.max(0, 20 - (rawMs + penaltyMs) / 1000 / 90 * 20);
      const score = Math.max(80, Math.min(200, Math.round(80 + ratio * (100 + speedBonus) - this.mistakes * 4)));
      return { id: globalThis.crypto.randomUUID(), mode: this.mode, shape, daily, rawMs, penaltyMs, totalCs, mistakes: this.mistakes, score, wavesCleared, flashbacks, achievedAt: Date.now() };
    }
    if (isMemoryFogMode(this.mode)) {
      const clearedCells = this.completed.size;
      const wavesCleared = this.wavesCleared;
      const totalCs = memoryFogRankCs(clearedCells, rawMs);
      const progressRatio = clearedCells / 60;
      const speedBonus = Math.max(0, 25 - rawMs / 1000 / 120 * 20);
      const score = Math.max(80, Math.min(200, Math.round(80 + progressRatio * (95 + speedBonus) - this.mistakes * 4)));
      return { id: globalThis.crypto.randomUUID(), mode: this.mode, shape, daily, rawMs, penaltyMs: 0, totalCs, mistakes: this.mistakes, score, clearedCells, wavesCleared, achievedAt: Date.now() };
    }
    if (isSonarMode(this.mode)) {
      const probes = this.probes;
      const totalCs = sonarRankCs(probes, rawMs);
      const efficiency = Math.max(0, 120 - Math.max(0, probes - SONAR_ROUNDS) * 4);
      const score = Math.max(80, Math.min(200, Math.round(80 + efficiency)));
      return { id: globalThis.crypto.randomUUID(), mode: this.mode, shape, daily, rawMs, penaltyMs: 0, totalCs, mistakes: 0, score, probes, achievedAt: Date.now() };
    }
    if (isContagionMode(this.mode)) {
      const stagesCleared = this.stagesCleared;
      const wallsBuilt = this.wallsBuilt;
      const penaltyMs = this.mistakes * CONTAGION_PENALTY_MS;
      const totalCs = contagionRankCs(stagesCleared, rawMs, penaltyMs);
      const ratio = stagesCleared / CONTAGION_STAGES;
      const speedBonus = Math.max(0, 20 - (rawMs + penaltyMs) / 1000 / 90 * 20);
      const score = Math.max(80, Math.min(200, Math.round(80 + ratio * (100 + speedBonus) - this.mistakes * 3)));
      return { id: globalThis.crypto.randomUUID(), mode: this.mode, shape, daily, rawMs, penaltyMs, totalCs, mistakes: this.mistakes, score, stagesCleared, wallsBuilt, achievedAt: Date.now() };
    }
    const totalCs = Math.round((rawMs + this.penalty) / 10);
    const benchmark = { order: 150, extreme: 45, pair: 45, snake: 115, snake_hard: 150, chroma_single: 45, chroma_cycle: 65, anomaly: 35, cluster: 50, sumlink: 55 }[this.mode];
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
export const NICKNAME_CHANGE_COOLDOWN_DAYS = 90;
export const NICKNAME_CHANGE_COOLDOWN_MS = NICKNAME_CHANGE_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
export function timestampToMs(value) {
  if (value == null) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.getTime() : null;
  if (typeof value.toMillis === 'function') {
    const ms = value.toMillis();
    return Number.isFinite(ms) ? ms : null;
  }
  const secs = typeof value.seconds === 'number' ? value.seconds : value._seconds;
  if (typeof secs === 'number' && Number.isFinite(secs)) {
    const rawNanos = typeof value.nanoseconds === 'number' ? value.nanoseconds : value._nanoseconds;
    const nanos = typeof rawNanos === 'number' && Number.isFinite(rawNanos) ? rawNanos : 0;
    return secs * 1000 + Math.floor(nanos / 1e6);
  }
  return null;
}
export function nicknameChangeStatus(profile, nowMs = Date.now()) {
  if (!profile?.nicknameKey) {
    return { canChange: true, lastChangedAt: null, nextChangeAt: null, remainingMs: 0, remainingDays: 0 };
  }
  const lastChangedAt = timestampToMs(profile.nicknameChangedAt);
  if (lastChangedAt === null) {
    return { canChange: true, lastChangedAt: null, nextChangeAt: null, remainingMs: 0, remainingDays: 0 };
  }
  const nextChangeAt = lastChangedAt + NICKNAME_CHANGE_COOLDOWN_MS;
  const remainingMs = Math.max(0, nextChangeAt - nowMs);
  const remainingDays = remainingMs > 0 ? Math.ceil(remainingMs / (24 * 60 * 60 * 1000)) : 0;
  return { canChange: remainingMs === 0, lastChangedAt, nextChangeAt, remainingMs, remainingDays };
}
export function formatCooldownDate(ms) {
  return new Date(ms).toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' });
}
export function formatResetCountdown(nowMs = Date.now()) {
  const nextUtcMidnight = Date.UTC(
    new Date(nowMs).getUTCFullYear(),
    new Date(nowMs).getUTCMonth(),
    new Date(nowMs).getUTCDate() + 1
  );
  const diffMin = Math.max(1, Math.ceil((nextUtcMidnight - nowMs) / 60000));
  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return hours > 0 ? `距每日重置尚餘 ${hours} 小時` : `距每日重置尚餘 ${mins} 分鐘`;
}

export function boardKey(mode, daily = null) {
  const format = mode === 'extreme' ? 'extreme3' : mode;
  return daily && isPeakMode(mode) ? `daily_${daily}_${format}` : format;
}
export function isCurrentRun(run) {
  if (!run || !Object.hasOwn(MODES, run.mode)) return false;
  const baseValid = typeof run.id === 'string' && SHAPES.includes(run.shape)
    && (run.daily === null || (isPeakMode(run.mode) && typeof run.daily === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(run.daily)))
    && Number.isSafeInteger(run.rawMs) && run.rawMs >= 0
    && Number.isSafeInteger(run.mistakes) && run.mistakes >= 0
    && Number.isSafeInteger(run.achievedAt) && run.achievedAt > 0
    && Number.isInteger(run.score) && run.score >= 80 && run.score <= 200;
  if (!baseValid) return false;
  if (isSonarMode(run.mode)) {
    if ('rounds' in run || 'clearedCells' in run || 'wavesCleared' in run || 'blitzPoints' in run || 'hits' in run || 'maxCombo' in run || 'pathLength' in run || 'optimalLength' in run || 'fuseScore' in run || 'defused' in run || 'flashbacks' in run || 'stagesCleared' in run || 'wallsBuilt' in run) return false;
    if (!Number.isInteger(run.probes) || run.probes < SONAR_ROUNDS || run.probes > 300) return false;
    return run.mistakes === 0 && run.penaltyMs === 0 && run.totalCs === sonarRankCs(run.probes, run.rawMs);
  }
  if (isContagionMode(run.mode)) {
    if ('rounds' in run || 'clearedCells' in run || 'wavesCleared' in run || 'blitzPoints' in run || 'hits' in run || 'maxCombo' in run || 'pathLength' in run || 'optimalLength' in run || 'fuseScore' in run || 'defused' in run || 'flashbacks' in run || 'probes' in run) return false;
    if (!Number.isInteger(run.stagesCleared) || run.stagesCleared < 0 || run.stagesCleared > CONTAGION_STAGES) return false;
    if (!Number.isInteger(run.wallsBuilt) || run.wallsBuilt < 0 || run.wallsBuilt > 180) return false;
    const expectedPenalty = run.mistakes * CONTAGION_PENALTY_MS;
    return run.penaltyMs === expectedPenalty && run.totalCs === contagionRankCs(run.stagesCleared, run.rawMs, expectedPenalty);
  }
  if (isBlinkMode(run.mode)) {
    if ('rounds' in run || 'clearedCells' in run || 'blitzPoints' in run || 'hits' in run || 'maxCombo' in run || 'pathLength' in run || 'optimalLength' in run || 'fuseScore' in run || 'defused' in run || 'probes' in run || 'stagesCleared' in run || 'wallsBuilt' in run) return false;
    if (!Number.isInteger(run.wavesCleared) || run.wavesCleared < 0 || run.wavesCleared > BLINK_WAVES.length) return false;
    if (!Number.isInteger(run.flashbacks) || run.flashbacks < 0 || run.flashbacks > 200) return false;
    if (run.wavesCleared === BLINK_WAVES.length ? run.mistakes > BLINK_LIVES - 1 : run.mistakes !== BLINK_LIVES) return false;
    const expectedPenalty = run.flashbacks * BLINK_FLASHBACK_PENALTY_MS;
    return run.penaltyMs === expectedPenalty && run.totalCs === blinkRankCs(run.wavesCleared, run.rawMs, expectedPenalty);
  }
  if (isFuseMode(run.mode)) {
    if ('rounds' in run || 'clearedCells' in run || 'wavesCleared' in run || 'blitzPoints' in run || 'hits' in run || 'pathLength' in run || 'optimalLength' in run || 'flashbacks' in run || 'probes' in run || 'stagesCleared' in run || 'wallsBuilt' in run) return false;
    if (!Number.isInteger(run.defused) || run.defused < 0 || run.defused > 5000) return false;
    if (!Number.isInteger(run.maxCombo) || run.maxCombo < 0 || run.maxCombo > run.defused) return false;
    if (!Number.isInteger(run.fuseScore) || run.fuseScore < run.defused * 100 || run.fuseScore > Math.min(FUSE_RANK_MAX, run.defused * 450)) return false;
    return run.mistakes === FUSE_LIVES && run.penaltyMs === 0 && run.totalCs === fuseRankCs(run.fuseScore);
  }
  if (isPeakMode(run.mode)) {
    if ('rounds' in run || 'clearedCells' in run || 'wavesCleared' in run || 'blitzPoints' in run || 'hits' in run || 'maxCombo' in run || 'fuseScore' in run || 'defused' in run || 'flashbacks' in run || 'probes' in run || 'stagesCleared' in run || 'wallsBuilt' in run) return false;
    if (!Number.isInteger(run.pathLength) || run.pathLength < 2 || run.pathLength > 60) return false;
    if (!Number.isInteger(run.optimalLength) || run.optimalLength < run.pathLength || run.optimalLength > 60) return false;
    return run.penaltyMs === 0 && run.totalCs === peakRankCs(run.pathLength, run.rawMs);
  }
  if (isBlitzMode(run.mode)) {
    if ('rounds' in run || 'clearedCells' in run || 'wavesCleared' in run || 'pathLength' in run || 'optimalLength' in run || 'fuseScore' in run || 'defused' in run || 'flashbacks' in run || 'probes' in run || 'stagesCleared' in run || 'wallsBuilt' in run) return false;
    if (!Number.isInteger(run.blitzPoints) || run.blitzPoints < 0 || run.blitzPoints > BLITZ_RANK_MAX) return false;
    if (!Number.isInteger(run.hits) || run.hits < 0 || run.hits > 5000) return false;
    if (!Number.isInteger(run.maxCombo) || run.maxCombo < 0 || run.maxCombo > run.hits) return false;
    if (run.blitzPoints > run.hits * 500 + Math.floor(run.hits / 60) * BLITZ_BOARD_BONUS_PTS) return false;
    return run.penaltyMs === run.mistakes * BLITZ_PENALTY_MS && run.totalCs === blitzRankCs(run.blitzPoints);
  }
  if (isMemoryFogMode(run.mode)) {
    if ('rounds' in run || 'blitzPoints' in run || 'hits' in run || 'maxCombo' in run || 'pathLength' in run || 'optimalLength' in run || 'fuseScore' in run || 'defused' in run || 'flashbacks' in run || 'probes' in run || 'stagesCleared' in run || 'wallsBuilt' in run) return false;
    if (!Number.isInteger(run.clearedCells) || run.clearedCells < 0 || run.clearedCells > 60) return false;
    if (!Number.isInteger(run.wavesCleared) || run.wavesCleared < 0 || run.wavesCleared > MEMORY_FOG_WAVES) return false;
    const minCells = memoryFogMinCells(run.wavesCleared);
    const maxExclusive = run.wavesCleared === MEMORY_FOG_WAVES ? 61 : memoryFogMinCells(run.wavesCleared + 1);
    if (run.clearedCells < minCells || run.clearedCells >= maxExclusive) return false;
    if (run.clearedCells === 60 && run.wavesCleared !== MEMORY_FOG_WAVES) return false;
    if (run.clearedCells === 60 ? run.mistakes > MEMORY_FOG_LIVES - 1 : run.mistakes !== MEMORY_FOG_LIVES) return false;
    return run.penaltyMs === 0 && run.totalCs === memoryFogRankCs(run.clearedCells, run.rawMs);
  }
  return !('clearedCells' in run) && !('wavesCleared' in run) && !('blitzPoints' in run) && !('hits' in run) && !('maxCombo' in run) && !('pathLength' in run) && !('optimalLength' in run) && !('fuseScore' in run) && !('defused' in run) && !('flashbacks' in run) && !('probes' in run) && !('stagesCleared' in run) && !('wallsBuilt' in run)
    && run.penaltyMs === run.mistakes * MODES[run.mode].penalty
    && run.totalCs === Math.round((run.rawMs + run.penaltyMs) / 10)
    && (run.mode === 'extreme' ? run.rounds === EXTREME_ROUNDS : !('rounds' in run));
}
export function nicknameKey(value) { return value.trim().toLowerCase(); }
