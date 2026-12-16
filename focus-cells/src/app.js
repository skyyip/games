import { Game, MODES, SHAPES, SHAPE_GROUPS, SHAPE_LABELS, PALETTE, SNAKE_LENGTH, CHROMA_LENGTH, CHROMA_ORDER, CHROMA_COLORS, CLUSTER_COLORS, MEMORY_FOG_LIVES, MEMORY_FOG_WAVES, BLINK_WAVES, BLINK_LIVES, BLINK_FLASHBACK_MS, blinkStudyMs, ANOMALY_ROUNDS, BLITZ_DURATION_MS, FUSE_LIVES, FUSE_FLIP_STEP, SONAR_ROUNDS, SONAR_SHIFT_START_ROUND, SONAR_SHIFT_STEP, CLUSTER_ROUNDS, SUMLINK_TARGET_PAIRS, CONTAGION_STAGES, CONTAGION_BREACH_LIMIT, isSnakeMode, isChromaMode, isMemoryFogMode, isBlinkMode, isAnomalyMode, isBlitzMode, isPeakMode, isFuseMode, isSonarMode, isClusterMode, isSumLinkMode, isContagionMode, blitzMultiplier, fuseMultiplier, seededRandom, dailySettings, formatTime, compareRecords, validNickname, nicknameChangeStatus, formatCooldownDate, formatResetCountdown, EXTREME_ROUNDS, boardKey, isCurrentRun } from './game.js';
import { makeCells, separatePair, inside, insideXY, outline, buildAdjacency, edgeKey } from './geometry.js';
import { saved, persist, record, mergeCloud, clearAccountUnlocks } from './storage.js';
import * as cloud from './cloud.js';
import { buildSupportUrl, consumeTippedFlag } from './support.js';
import { DUEL_VARIANT_LABELS, DUEL_WIN_LABELS, DUEL_MAJORITY, DUEL_WRONG_LOCK_MS, DUEL_TACTIC_COOLDOWN_MS, DUEL_FREEZE_TAPS, DUEL_INVERT_MS, DUEL_FOG_MS, DUEL_RADAR_STEPS, DUEL_REFLECT_MS, DUEL_DOUBLE_MS, DUEL_GHOST_MS, DUEL_GHOST_VISIBLE_MS, DUEL_GHOST_HIDDEN_MS, DUEL_MIRROR_MS, DUEL_AMNESIA_MS, DUEL_AMNESIA_PEEK_MS, DUEL_TACTICS, getDuelRadarCells, normalizeRoomCode, isValidRoomCode, makeDuelBoard, getDuelTarget, materializeDuelRoom, formatDuelRoomAge } from './duel.js';
import { COIN_CLEAR_REWARD, COIN_ZERO_MISTAKE_BONUS, CARTOON_UNLOCK_COST, COIN_FIRST_CLEAR_BONUS, COIN_PB_BONUS, FREE_SHAPES, LOCKABLE_SHAPES, ALL_EXPLORE_MODES, isShapeUnlocked, dailyQuestsFor, sanitizeDailyQuestState, sanitizeStreak, streakBonusFor, settleRunRewards } from './collection.js';
const $ = selector => document.querySelector(selector);
const NS = 'http://www.w3.org/2000/svg';
let daily = dailySettings(), dailyRefreshTimeout;
let shape = 'butterfly', snakeMode = 'snake', chromaMode = 'chroma_single', peakScope = 'daily', game = null, cells = [], currentAdjacency = null, dailyDay = null, generation = 0;
let lastResult = null, bannerTimeout, toastTimeout, audioContext, memorizeTimer = null, memorizeStartedAt = 0, blinkTimer = null, blinkPhaseStartedAt = 0, flashbackTimer = null;
let returnToPause = false, timerFrame = null, liveAlertTimeout = null, pendingPauseResume = null, restartArmedUntil = 0, restartArmTimer = null;
const ACTIVE_RUN_KEY = 'focuscells-active-run-v1';
let returningToResult = false, resultSaved = null, resultRank = null, lastReward = null, resultSyncState = 'idle', resultSyncMessage = '';
let duelSession = null, duelVariant = 'order', duelWinMode = 'majority', duelTacticsEnabled = true, duelIsPublic = true, duelLobbyUnsub = null;
const geometryCache = new Map();
const adjacencyCache = new Map();
const centerOrderCache = new Map();
const viewBoxCache = new Map();
const boardCache = new Map();
const timerEl = $('#timer');
const progressFillEl = $('#progress-fill');
let boardCellEls = [], boardLabelEls = [], boardRibbonEl = null;
const fuseRingEls = new Map();
let lastBlitzWidth = '';
const SNAKE_STOPS = [
  [130, 232, 188],
  [125, 230, 245],
  [184, 200, 255],
  [244, 169, 238],
  [250, 212, 222],
  [251, 240, 104]
];
const SNAKE_RIBBON_STOPS = [
  [44, 198, 145],
  [44, 184, 224],
  [112, 134, 238],
  [217, 102, 209],
  [236, 128, 164],
  [238, 194, 48]
];
function interpolateStops(stops, step, total = SNAKE_LENGTH) {
  const t = Math.max(0, Math.min(1, step / Math.max(1, total - 1))) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t));
  const f = t - i;
  const a = stops[i], b = stops[i + 1];
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)}, ${Math.round(a[1] + (b[1] - a[1]) * f)}, ${Math.round(a[2] + (b[2] - a[2]) * f)})`;
}
function snakeFill(step, total = SNAKE_LENGTH) { return interpolateStops(SNAKE_STOPS, step, total); }
function snakeRibbonColor(step, total = SNAKE_LENGTH) { return interpolateStops(SNAKE_RIBBON_STOPS, step, total); }
function geometry(name) {
  if (!geometryCache.has(name)) geometryCache.set(name, makeCells(name, seededRandom(`focuscells-v1-${name}`)));
  return geometryCache.get(name);
}
function adjacency(name) {
  if (!adjacencyCache.has(name)) adjacencyCache.set(name, buildAdjacency(geometry(name)));
  return adjacencyCache.get(name);
}
function centerOrder(name) {
  if (!centerOrderCache.has(name)) {
    const list = geometry(name);
    const cx = list.reduce((sum, cell) => sum + cell.x, 0) / list.length;
    const cy = list.reduce((sum, cell) => sum + cell.y, 0) / list.length;
    centerOrderCache.set(name, list.map((cell, index) => ({ index, dist: Math.hypot(cell.x - cx, cell.y - cy) })).sort((a, b) => a.dist - b.dist).map(item => item.index));
  }
  return centerOrderCache.get(name);
}
function svgNode(name, attributes = {}) {
  const element = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}
function text(tag, content, className) {
  const element = document.createElement(tag);
  element.textContent = content;
  if (className) element.className = className;
  return element;
}
function toast(message) {
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => $('#toast').hidden = true, 5000);
}
const PENTATONIC_RATIOS = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
function sound(success = true, stepOverride = null) {
  if (!saved.sound) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();
    const now = audioContext.currentTime;
    if (success) {
      const step = stepOverride !== null ? stepOverride : Math.floor((game?.combo || 0) / 3);
      const baseFreq = 440 * PENTATONIC_RATIOS[Math.abs(step) % PENTATONIC_RATIOS.length];
      const osc1 = audioContext.createOscillator(), osc2 = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 2, now);
      const gain2 = audioContext.createGain();
      gain2.gain.setValueAtTime(0.28, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.095, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc1.connect(gain);
      osc2.connect(gain2).connect(gain);
      gain.connect(audioContext.destination);
      osc1.start(now); osc2.start(now);
      osc1.stop(now + 0.21); osc2.stop(now + 0.21);
    } else {
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.15);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain).connect(audioContext.destination);
      osc.start(now); osc.stop(now + 0.19);
    }
  } catch { /* Audio feedback is optional on restricted devices. */ }
}
function soundFanfare() {
  if (!saved.sound) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();
    const now = audioContext.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.085, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain).connect(audioContext.destination);
      osc.start(t); osc.stop(t + 0.36);
    });
  } catch { /* Audio feedback is optional on restricted devices. */ }
}
function updateSound() {
  const button = $('#sound-button');
  if (button) {
    const icon = button.querySelector('.footprint-icon');
    const label = button.querySelector('.footprint-sound-label');
    if (icon) icon.textContent = saved.sound ? '♪' : '♩';
    if (label) label.textContent = saved.sound ? '音效：開啟' : '音效：關閉';
    button.classList.toggle('is-muted', !saved.sound);
    button.setAttribute('aria-label', saved.sound ? '關閉音效' : '開啟音效');
    button.setAttribute('aria-pressed', String(saved.sound));
  }
  const topBtn = $('#topbar-sound-button');
  if (topBtn) {
    topBtn.classList.toggle('is-muted', !saved.sound);
    topBtn.setAttribute('aria-label', saved.sound ? '關閉音效' : '開啟音效');
    topBtn.setAttribute('aria-pressed', String(saved.sound));
    topBtn.title = saved.sound ? '關閉音效' : '開啟音效';
  }
}
function supportHref(user = cloud.user) {
  return buildSupportUrl({ uid: user?.uid || '', email: user?.email || '' });
}
function updateSupportLink(user = cloud.user) {
  const link = $('#support-button');
  if (link) link.href = supportHref(user);
}
function buildFootprintTools() {
  const tools = text('div', '', 'footprint-tools');
  const stats = document.createElement('button');
  stats.type = 'button';
  stats.id = 'stats-button';
  stats.className = 'secondary footprint-action';
  stats.setAttribute('aria-label', '個人成長紀錄，查看個人進步');
  stats.title = '個人成長紀錄';
  stats.append(text('span', '↗', 'footprint-icon'), text('span', '查看個人進步'));
  stats.firstChild.setAttribute('aria-hidden', 'true');
  stats.addEventListener('click', showStats);
  const soundToggle = document.createElement('button');
  soundToggle.type = 'button';
  soundToggle.id = 'sound-button';
  soundToggle.className = 'secondary footprint-action footprint-sound';
  const soundIcon = text('span', saved.sound ? '♪' : '♩', 'footprint-icon');
  soundIcon.setAttribute('aria-hidden', 'true');
  const soundLabel = text('span', saved.sound ? '音效：開啟' : '音效：關閉', 'footprint-sound-label');
  soundToggle.append(soundIcon, soundLabel);
  soundToggle.classList.toggle('is-muted', !saved.sound);
  soundToggle.setAttribute('aria-label', saved.sound ? '關閉音效' : '開啟音效');
  soundToggle.setAttribute('aria-pressed', String(saved.sound));
  soundToggle.addEventListener('click', () => {
    saved.sound = !saved.sound;
    persist();
    updateSound();
    if (saved.sound) sound();
  });
  tools.append(stats, soundToggle);
  return tools;
}
function showSupport() {
  const content = text('div', '');
  content.append(text('p', '「FocusCells 腦力晶格」完全免費遊玩。如果這些不規則晶格專注挑戰有陪你放鬆思緒、訓練眼腦反應，歡迎請開發者喝杯咖啡，支持我們持續打造更多創意模式與盤面（透過 Stripe 安全結帳）。', 'support-copy'));
  const cta = document.createElement('a');
  cta.className = 'support-cta-btn';
  cta.href = supportHref();
  cta.target = '_blank';
  cta.rel = 'noopener noreferrer';
  const icon = text('span', '☕', 'support-icon');
  icon.setAttribute('aria-hidden', 'true');
  cta.append(icon, text('span', '請我喝杯咖啡 →'));
  content.append(cta, text('p', '純屬自願打賞，不影響任何遊戲規則、難度或世界排行榜成績。', 'muted center'));
  modal('請我喝杯咖啡 ☕', content);
}
function showTipThanks() {
  const content = text('div', '');
  content.append(
    text('p', '非常感謝你請開發者喝咖啡！你的支持會化作更多有趣的晶格玩法與盤面設計，祝你每局都專注流暢、再創佳績！', 'support-copy'),
    action('繼續專注挑戰 →', () => $('#modal').close())
  );
  modal('謝謝你的贊助支持！☕', content);
}
function hideLiveAlert() {
  clearTimeout(liveAlertTimeout);
  liveAlertTimeout = null;
  const el = $('#live-alert');
  if (el) { el.hidden = true; el.textContent = ''; el.classList.remove('is-error', 'is-accent'); }
}
function showLiveAlert(message, tone = 'info') {
  const el = $('#live-alert');
  if (!el || $('#play')?.hidden) return;
  clearTimeout(liveAlertTimeout);
  el.textContent = message;
  el.classList.toggle('is-error', tone === 'error');
  el.classList.toggle('is-accent', tone === 'accent');
  el.hidden = false;
  liveAlertTimeout = setTimeout(() => { el.hidden = true; }, 1000);
}
function showDuelAlert(message) {
  if (!duelSession) return;
  showLiveAlert(message, 'duel');
}
function banner(message, sub = '視覺放鬆，大腦高速運轉。', temporary = false, showPopup = true, tone = 'info') {
  clearTimeout(bannerTimeout);
  $('#banner').textContent = message;
  $('#banner-sub').textContent = sub;
  if (temporary) {
    if (showPopup && !$('#play')?.hidden) showLiveAlert(message, duelSession ? 'duel' : tone);
    bannerTimeout = setTimeout(() => banner(baseBanner(), MODES[game?.mode]?.name || '視覺放鬆，大腦高速運轉。'), 2400);
  }
}
function spawnBoardFloat(cellIdx, label, tone = 'hit') {
  const svg = $('#board');
  const cell = cells[cellIdx];
  if (!svg || !cell) return;
  const node = svgNode('text', {
    x: cell.x.toFixed(1),
    y: Math.max(24, cell.y - 10).toFixed(1),
    class: `board-float is-${tone}`,
    'aria-hidden': 'true'
  });
  node.textContent = label;
  svg.append(node);
  setTimeout(() => node.remove(), 620);
}
function pulseBoardError() {
  const wrap = $('.board-wrap');
  if (!wrap) return;
  wrap.classList.remove('hit-error');
  void wrap.offsetWidth;
  wrap.classList.add('hit-error');
  setTimeout(() => wrap.classList.remove('hit-error'), 360);
}
function spawnConfetti(container) {
  const burst = text('div', '', 'confetti-burst');
  burst.setAttribute('aria-hidden', 'true');
  const colors = ['#FBF068', '#F4A9EE', '#82E8BC', '#7DE6F5', '#FF7B92', '#62B8FF', '#F59E0B'];
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('i');
    const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.14;
    const dist = 56 + (i % 4) * 24;
    p.style.setProperty('--cx', `${Math.round(Math.cos(angle) * dist)}px`);
    p.style.setProperty('--cy', `${Math.round(Math.sin(angle) * dist - 18)}px`);
    p.style.setProperty('--rot', `${(i * 47) % 360}deg`);
    p.style.setProperty('--delay', `${(i % 5) * 28}ms`);
    p.style.background = colors[i % colors.length];
    burst.append(p);
  }
  container.append(burst);
}
function hasGameProgress() {
  if (!game || game.status === 'finished') return false;
  if (game.mode === 'order') return game.next > 1;
  if (game.mode === 'extreme' || isAnomalyMode(game.mode)) return game.round > 1 || game.mistakes > 0;
  if (isSnakeMode(game.mode) || isPeakMode(game.mode)) return game.path.length > 0;
  if (isChromaMode(game.mode) || isMemoryFogMode(game.mode)) return game.completed.size > 0;
  if (isBlinkMode(game.mode)) return game.wavesCleared > 0 || game.mistakes > 0;
  if (isBlitzMode(game.mode)) return game.hits > 0 || game.blitzPoints > 0;
  if (isFuseMode(game.mode)) return game.defused > 0;
  if (isSonarMode(game.mode)) return game.probes > 0;
  if (isClusterMode(game.mode)) return game.round > 1 || game.mistakes > 0;
  if (isSumLinkMode(game.mode)) return game.pairsCleared > 0 || game.mistakes > 0;
  if (isContagionMode(game.mode)) return game.wallsBuilt > 0 || game.stagesCleared > 0;
  return game.mistakes > 0;
}
function disarmRestartButton() {
  clearTimeout(restartArmTimer);
  restartArmTimer = null;
  restartArmedUntil = 0;
  const btn = $('#restart-button');
  if (!btn) return;
  btn.classList.remove('is-armed');
  btn.textContent = '↻';
  btn.setAttribute('aria-label', '重開一局，捨棄目前進度');
}
function clearSavedActiveRun() {
  try { sessionStorage.removeItem(ACTIVE_RUN_KEY); } catch { /* ignore */ }
  const el = $('#resume-banner');
  if (el) { el.hidden = true; el.replaceChildren(); }
}
function saveActiveRunSnapshot() {
  if (!game || duelSession || game.status !== 'playing' || !hasGameProgress()) return;
  try {
    const snap = {
      v: 1,
      savedAt: Date.now(),
      mode: game.mode,
      shape,
      dailyDay,
      progressText: $('#progress-label')?.textContent || '',
      elapsedMs: Math.round(game.time()),
      penalty: game.penalty || 0,
      mistakes: game.mistakes || 0,
      values: game.mode === 'order' ? [...game.values] : null,
      next: game.mode === 'order' ? game.next : null,
      completed: game.mode === 'order' ? [...game.completed] : null
    };
    sessionStorage.setItem(ACTIVE_RUN_KEY, JSON.stringify(snap));
  } catch { /* ignore private mode quota */ }
}
function renderResumeBanner() {
  const host = $('#resume-banner');
  if (!host) return;
  let snap = null;
  try {
    const raw = sessionStorage.getItem(ACTIVE_RUN_KEY);
    if (raw) snap = JSON.parse(raw);
  } catch { snap = null; }
  if (!snap || snap.v !== 1 || !MODES[snap.mode] || (Date.now() - snap.savedAt > 30 * 60 * 1000)) {
    host.hidden = true;
    host.replaceChildren();
    return;
  }
  const copy = text('div', '', 'resume-banner-copy');
  copy.append(
    text('strong', `上次「${MODES[snap.mode].name}」尚未完成`),
    text('small', `${SHAPE_LABELS[snap.shape] || snap.shape} · ${snap.progressText || formatTime(snap.elapsedMs)}`)
  );
  const actions = text('div', '', 'resume-banner-actions');
  const goBtn = text('button', '繼續開玩', 'resume-btn');
  goBtn.type = 'button';
  goBtn.addEventListener('click', () => {
    clearSavedActiveRun();
    if (isShapeUnlocked(snap.shape, saved.unlockedShapes)) {
      shape = snap.shape;
      syncShapeUI();
    }
    startGame(snap.mode, Boolean(snap.dailyDay));
    if (snap.mode === 'order' && Array.isArray(snap.values) && snap.values.length === 60 && Number.isInteger(snap.next)) {
      generation++;
      game.values = [...snap.values];
      game.next = snap.next;
      game.completed = new Set(snap.completed || []);
      game.elapsed = snap.elapsedMs || 0;
      game.penalty = snap.penalty || 0;
      game.mistakes = snap.mistakes || 0;
      game.start();
      $('#board-cover').hidden = true;
      prepareBoard();
    }
  });
  const closeBtn = text('button', '×', 'resume-dismiss');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', '捨棄上次對局紀錄');
  closeBtn.addEventListener('click', clearSavedActiveRun);
  actions.append(goBtn, closeBtn);
  host.replaceChildren(copy, actions);
  host.hidden = false;
}
function baseBanner() { return { order: '依序點亮 1 到 60，進入心流。', extreme: '掃描全盤極值，快速切換視角。', pair: '從 60 格裡揪出唯一雙生。', snake: '沿著相鄰邊界，串起彩虹長龍。', snake_hard: '穿透兩圈迷霧，摸索真實路徑。', chroma_single: '鎖定目標色系，濾除所有干擾。', chroma_cycle: '藍、粉、黃輪轉，節奏不斷線。', memory_fog: '瞬間記憶落點，盲點彩繪全盤。', blink: '眨眼前後比對，抓出唯一變異。', anomaly: '打破視覺慣性，揪出唯一異類。', sonar: '發射聲納定位秘寶，熱力越紅越接近！', cluster: '看穿面積錯覺，找出格數最多的同色島嶼！', sumlink: '尋找共享邊界的相鄰兩格，相加湊出目標和！', contagion: '點擊紅區邊界「最大數字」築起藍牆封鎖病毒！', blitz: '60 秒全速衝刺，連擊翻倍搶分！', peak: '只往更大鄰格攀登，衝破極限！', fuse: '多線引信倒數，緊急排爆優先拆！' }[game?.mode] || '小晶格，大專注。'; }
function clearBlinkTimers() {
  clearTimeout(blinkTimer);
  blinkTimer = null;
  clearTimeout(flashbackTimer);
  flashbackTimer = null;
  const veil = $('#blink-veil');
  if (veil) veil.hidden = true;
  $('.board-wrap')?.classList.remove('flashback-active');
  const fb = $('#flashback-button');
  if (fb) {
    fb.classList.remove('active');
    fb.querySelector('.flashback-bar')?.remove();
  }
}
function pauseBlinkTimers() {
  if (game && isBlinkMode(game.mode) && blinkTimer !== null) {
    const dt = performance.now() - blinkPhaseStartedAt;
    if (game.phase === 'study') game.studyRemaining = Math.max(0, game.studyRemaining - dt);
    else if (game.phase === 'blink') game.blinkRemaining = Math.max(0, game.blinkRemaining - dt);
  }
  clearBlinkTimers();
}
function scheduleBlinkPhase() {
  clearTimeout(blinkTimer);
  blinkTimer = null;
  const veil = $('#blink-veil');
  if (!game || !isBlinkMode(game.mode) || game.status !== 'playing') {
    if (veil) veil.hidden = true;
    return;
  }
  const token = generation;
  if (game.phase === 'study') {
    if (veil) veil.hidden = true;
    const remaining = Math.max(0, game.studyRemaining);
    blinkPhaseStartedAt = performance.now();
    blinkTimer = setTimeout(() => {
      if (token !== generation || !game || game.status !== 'playing') return;
      blinkTimer = null;
      game.beginBlinkMask();
      updateBoard();
      updateHUD();
      scheduleBlinkPhase();
    }, remaining);
  } else if (game.phase === 'blink') {
    if (veil) {
      veil.hidden = true;
      void veil.offsetWidth;
      veil.hidden = false;
    }
    const remaining = Math.max(0, game.blinkRemaining);
    blinkPhaseStartedAt = performance.now();
    blinkTimer = setTimeout(() => {
      if (token !== generation || !game || game.status !== 'playing') return;
      blinkTimer = null;
      if (veil) veil.hidden = true;
      game.beginBlinkHunt();
      updateBoard();
      updateHUD();
    }, remaining);
  } else if (veil) {
    veil.hidden = true;
  }
}
function triggerFlashbackStart() {
  if (!game || !isBlinkMode(game.mode) || game.status !== 'playing' || game.phase !== 'hunt' || game.flashbackActive) return;
  const res = game.startFlashback();
  if (!res.ok) return;
  showPenaltyBadge(res.penalty);
  sound(true);
  $('.board-wrap')?.classList.add('flashback-active');
  const fb = $('#flashback-button');
  if (fb) {
    fb.classList.add('active');
    fb.querySelector('.flashback-bar')?.remove();
    fb.append(text('span', '', 'flashback-bar'));
  }
  updateBoard();
  updateHUD();
  const token = generation;
  clearTimeout(flashbackTimer);
  flashbackTimer = setTimeout(() => {
    if (token === generation) triggerFlashbackEnd();
  }, BLINK_FLASHBACK_MS);
}
function triggerFlashbackEnd() {
  clearTimeout(flashbackTimer);
  flashbackTimer = null;
  $('.board-wrap')?.classList.remove('flashback-active');
  const fb = $('#flashback-button');
  if (fb) {
    fb.classList.remove('active');
    fb.querySelector('.flashback-bar')?.remove();
  }
  if (game?.endFlashback()) {
    updateBoard();
    updateHUD();
  }
}
function clearMemorizeTimer() {
  clearTimeout(memorizeTimer);
  memorizeTimer = null;
}
function pauseMemorizeTimer() {
  if (game && isMemoryFogMode(game.mode) && game.phase === 'memorize' && memorizeTimer !== null) {
    game.memorizeRemaining = Math.max(0, game.memorizeRemaining - (performance.now() - memorizeStartedAt));
  }
  clearMemorizeTimer();
}
function scheduleMemorize() {
  clearMemorizeTimer();
  if (!game || !isMemoryFogMode(game.mode) || game.status !== 'playing' || game.phase !== 'memorize') return;
  const remaining = Math.max(0, game.memorizeRemaining);
  memorizeStartedAt = performance.now();
  const token = generation;
  memorizeTimer = setTimeout(() => {
    if (token !== generation || !game || game.status !== 'playing') return;
    memorizeTimer = null;
    game.beginRecall();
    updateBoard();
    updateHUD();
  }, remaining);
}
function formatBestSummary(mode, best, isDailyPeak = false) {
  if (!best) return isDailyPeak ? '今日全球同盤 — 尚未挑戰' : '個人最佳 — 尚未挑戰';
  if (isMemoryFogMode(mode)) {
    return best.clearedCells === 60
      ? `個人最佳 完美大師 · ${(best.rawMs / 1000).toFixed(2)}s`
      : `個人最佳 第 ${best.wavesCleared} 波 · ${best.clearedCells}/60 格`;
  }
  if (isBlinkMode(mode)) {
    return best.wavesCleared === BLINK_WAVES.length
      ? `個人最佳 神探全破 · ${((best.rawMs + best.penaltyMs) / 1000).toFixed(2)}s`
      : `個人最佳 第 ${best.wavesCleared}/${BLINK_WAVES.length} 波`;
  }
  if (isBlitzMode(mode)) return `個人最佳 ${best.blitzPoints.toLocaleString()} 分`;
  if (isPeakMode(mode)) return `${isDailyPeak ? '今日同盤最佳' : '個人最佳'} ${best.pathLength} 格 · ${(best.rawMs / 1000).toFixed(1)}s`;
  if (isFuseMode(mode)) return `個人最佳 ${best.fuseScore.toLocaleString()} 分 · ${best.defused} 彈`;
  if (isSonarMode(mode)) return `個人最佳 ${best.probes} 步 · ${(best.rawMs / 1000).toFixed(1)}s`;
  if (isContagionMode(mode)) {
    return best.stagesCleared === CONTAGION_STAGES
      ? `個人最佳 3 波全封鎖 · ${((best.rawMs + best.penaltyMs) / 1000).toFixed(1)}s`
      : `個人最佳 封鎖 ${best.stagesCleared}/${CONTAGION_STAGES} 波 · ${best.wallsBuilt} 牆`;
  }
  return `個人最佳 ${(best.totalCs / 100).toFixed(2)}s`;
}
function refreshDaily() {
  daily = dailySettings();
  clearTimeout(dailyRefreshTimeout);
  dailyRefreshTimeout = setTimeout(() => {
    refreshDaily();
    if (!$('#lobby').hidden) renderLobby();
  }, 86400000 - Date.now() % 86400000 + 20);
}
const UI_ICON_SPECS = {
  coin: [
    ['circle', { cx: 12, cy: 12, r: 8.5 }],
    ['path', { d: 'M12 7.5v9M9.5 10c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2-2.5.8-2.5 2 1.1 2 2.5 2 2.5-.8 2.5-2' }]
  ],
  gallery: [
    ['rect', { x: 3.5, y: 3.5, width: 7, height: 7, rx: 1.8 }],
    ['rect', { x: 13.5, y: 3.5, width: 7, height: 7, rx: 1.8 }],
    ['rect', { x: 3.5, y: 13.5, width: 7, height: 7, rx: 1.8 }],
    ['rect', { x: 13.5, y: 13.5, width: 7, height: 7, rx: 1.8 }]
  ],
  flame: [
    ['path', { d: 'M12 3.2c1.8 2.6 5.2 5.2 5.2 9.4a5.2 5.2 0 0 1-10.4 0c0-2 .8-3.8 2-5.1.2 1.5 1.1 2.4 2.1 2.7-.4-2.4-.1-4.8 1.1-7Z' }]
  ],
  lock: [
    ['rect', { x: 5.5, y: 11, width: 13, height: 9, rx: 2.2 }],
    ['path', { d: 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3' }]
  ],
  chevron: [
    ['path', { d: 'm9 6 6 6-6 6' }]
  ]
};
function makeUiIcon(name, className = 'ui-svg') {
  const icon = svgNode('svg', { viewBox: '0 0 24 24', class: className, 'aria-hidden': 'true' });
  for (const [tag, attrs] of UI_ICON_SPECS[name] || []) icon.append(svgNode(tag, attrs));
  return icon;
}
const MODE_ICON_SPECS = {
  order: [
    ['path', { d: 'M5 17 10 7l4 6 5-7' }],
    ['circle', { cx: 5, cy: 17, r: 1.8 }],
    ['circle', { cx: 19, cy: 6, r: 1.8 }]
  ],
  extreme: [
    ['path', { d: 'm7 9 5-5 5 5' }],
    ['path', { d: 'm17 15-5 5-5-5' }],
    ['path', { d: 'M12 4v16' }]
  ],
  pair: [
    ['rect', { x: 3.5, y: 6, width: 9, height: 12, rx: 2.2 }],
    ['rect', { x: 11.5, y: 6, width: 9, height: 12, rx: 2.2 }]
  ],
  blitz: [
    ['path', { d: 'M13.5 2.5 5.5 13h6l-1 8.5 8-10.5h-6l1-8.5Z' }]
  ],
  fuse: [
    ['circle', { cx: 10.5, cy: 14, r: 6.2 }],
    ['path', { d: 'M14.5 9.2c1-1.6 2.3-2.4 4-2.2' }],
    ['path', { d: 'M19 4v2.2M21 6.8h-2.2M17.2 4.8l1.2 1.2' }]
  ],
  snake: [
    ['path', { d: 'M4.5 17.5c0-3 2.5-3.5 5-3.5h5c2.5 0 4.5-1 4.5-3.5S17 7 14.5 7H8' }],
    ['circle', { cx: 7, cy: 7, r: 2 }],
    ['path', { d: 'm17.5 17.5 2.5-2.5' }]
  ],
  snake_hard: [
    ['path', { d: 'M4.5 17.5c0-3 2.5-3.5 5-3.5h5c2.5 0 4.5-1 4.5-3.5S17 7 14.5 7H8' }],
    ['circle', { cx: 12, cy: 12, r: 8.5, 'stroke-dasharray': '3 3' }]
  ],
  chroma_single: [
    ['circle', { cx: 12, cy: 9, r: 4.5 }],
    ['circle', { cx: 8.2, cy: 15.2, r: 3.8 }],
    ['circle', { cx: 15.8, cy: 15.2, r: 3.8 }]
  ],
  chroma_cycle: [
    ['path', { d: 'M19.5 12A7.5 7.5 0 0 1 7.2 17.8M4.5 12A7.5 7.5 0 0 1 16.8 6.2' }],
    ['path', { d: 'm17.5 3.8.5 3.3-3.3.5M6.5 20.2 6 16.9l3.3-.5' }]
  ],
  memory_fog: [
    ['path', { d: 'M6 15.5a4 4 0 0 1 .4-8A5.5 5.5 0 0 1 17 9a3.5 3.5 0 0 1 .5 6.9' }],
    ['path', { d: 'M5 19h14M8 16h8' }]
  ],
  blink: [
    ['path', { d: 'M2.5 12s3.8-6.2 9.5-6.2S21.5 12 21.5 12s-3.8 6.2-9.5 6.2S2.5 12 2.5 12Z' }],
    ['circle', { cx: 12, cy: 12, r: 2.8 }]
  ],
  anomaly: [
    ['circle', { cx: 7, cy: 7, r: 2 }],
    ['circle', { cx: 17, cy: 7, r: 2 }],
    ['circle', { cx: 7, cy: 17, r: 2 }],
    ['path', { d: 'm17 14 2.8 5.2h-5.6Z' }]
  ],
  sonar: [
    ['circle', { cx: 12, cy: 12, r: 2.3 }],
    ['circle', { cx: 12, cy: 12, r: 5.8 }],
    ['circle', { cx: 12, cy: 12, r: 9.2, 'stroke-dasharray': '4 3' }],
    ['path', { d: 'M12 12 18.5 5.5' }]
  ],
  cluster: [
    ['rect', { x: 3.5, y: 4, width: 7.5, height: 7.5, rx: 1.8 }],
    ['rect', { x: 13, y: 4, width: 7.5, height: 7.5, rx: 1.8 }],
    ['rect', { x: 3.5, y: 13, width: 7.5, height: 7.5, rx: 1.8 }],
    ['circle', { cx: 16.8, cy: 16.8, r: 3.6 }]
  ],
  sumlink: [
    ['circle', { cx: 6.5, cy: 12, r: 3.6 }],
    ['circle', { cx: 17.5, cy: 12, r: 3.6 }],
    ['path', { d: 'M10.1 12h3.8M12 10.1v3.8' }]
  ],
  contagion: [
    ['path', { d: 'M12 3.2 19 6.4v5.3c0 4.6-2.9 7.9-7 9.5-4.1-1.6-7-4.9-7-9.5V6.4L12 3.2Z' }],
    ['path', { d: 'M12 8.2v6.6M8.7 11.5h6.6' }]
  ],
  peak: [
    ['path', { d: 'm3.5 18.5 5.8-8.5 4.2 4.8 4-6.8 3 10.5Z' }],
    ['path', { d: 'M17.5 5v3' }]
  ],
  duel: [
    ['path', { d: 'm5 19 14-14M14 5h5v5' }],
    ['path', { d: 'm19 19-5.5-5.5M5 5l5.5 5.5M5 10V5h5' }]
  ]
};
const MODE_CARD_META = {
  order: { theme: 'mint', badge: '推薦首玩', featured: true, hook: '依序點亮 1–60，最純粹的視覺心流暖身。', chips: ['60 格', '點錯 +2s'] },
  extreme: { theme: 'amber', hook: '3 關高速切換最大／最小值，極限全域掃描。', chips: ['連闖 3 關', '點錯 +3s'] },
  pair: { theme: 'berry', hook: '從 60 格中一眼揪出唯一完全相同的雙生數。', chips: ['60 選 2', '點錯 +3s'] },
  blitz: { theme: 'coral', badge: '熱門街機', featured: true, hook: '限時 60 秒狂刷隨機微任務，連擊倍數狂飆！', chips: ['60 秒', '5 連擊 +1.5s'] },
  fuse: { theme: 'flame', hook: '多格引信同時燃燒倒數，專拆最小（每 10 彈反轉）！', chips: ['3 顆愛心', '無盡生存'] },
  snake: { theme: 'teal', hook: '3 個起點 1 暗藏深坑假路，沿鄰邊接龍到 30。', chips: ['30 步接龍', '支援倒退'] },
  snake_hard: { theme: 'indigo', hook: '硬核迷宮加上 2 圈視野迷霧，邊探路邊破局。', chips: ['30 步', '2 圈迷霧'] },
  chroma_single: { theme: 'sky', hook: '只點指定糖果色的 1–20，完全無視他色誘餌。', chips: ['單色 1–20', '點錯 +2s'] },
  chroma_cycle: { theme: 'violet', hook: '依藍 1 → 粉 2 → 黃 3 循環連點至 20！', chips: ['三色輪轉', '點錯 +2s'] },
  memory_fog: { theme: 'slate', hook: '亮 2.2 秒即化霧盲點，3 顆愛心闖 8 波全彩繪。', chips: ['8 波 60 格', '3 顆愛心'] },
  blink: { theme: 'amber', hook: '眨眼 0.3 秒後揪出全盤唯一悄悄變臉的數字！', chips: ['5 波擴張', '記憶閃回'] },
  anomaly: { theme: 'berry', hook: '3 道隨機 59:1 視覺異類題，秒破大腦慣性。', chips: ['連闖 3 題', '59:1 找碴'] },
  sonar: { theme: 'cyan', badge: '高難推理', hook: '僅留最近 3 格聲納殘影！第 3 關起每 4 步秘寶還會潛行逃竄！', chips: ['3 格殘影', '秘寶會逃'] },
  cluster: { theme: 'sunset', badge: '高難眼力', hook: '第 4 題起最大塊僅贏 1 格、第 5 題起升級 5 色島嶼，極限目測！', chips: ['1 格微差', '5 色進階'] },
  sumlink: { theme: 'ocean', badge: '高難心算', hook: '無鄰格提示！湊滿 20 組相鄰數字，逐步升級雙位數高階心算！', chips: ['20 組進階', '無提示'] },
  contagion: { theme: 'crimson', badge: '極限防線', hook: '高速多源爆發＋負數陷阱！每築 4 牆反轉大小指令，24 格即失守！', chips: ['大小反轉', '負數陷阱'] },
  peak: { theme: 'emerald', hook: '從最小數值出發，只走共享邊界的更大鄰格！', chips: ['極限長龍', '每日同盤'] }
};
function makeModeIcon(mode) {
  const svg = svgNode('svg', { viewBox: '0 0 24 24', class: 'mode-svg', 'aria-hidden': 'true' });
  for (const [tag, attrs] of MODE_ICON_SPECS[mode] || MODE_ICON_SPECS.order) svg.append(svgNode(tag, attrs));
  return svg;
}
function buildModeCard(mode, info, options = {}) {
  const meta = MODE_CARD_META[mode] || { theme: 'mint', hook: info.rule, chips: [] };
  const card = text('button', '', `mode-card${meta.featured && !options.plain ? ' is-featured' : ''}`);
  card.type = 'button';
  card.dataset.mode = mode;
  card.dataset.theme = options.theme || meta.theme;
  card.setAttribute('aria-label', `開始${options.title || info.name}。${options.rule || info.rule}`);
  const symbol = text('span', '', 'mode-symbol');
  symbol.append(makeModeIcon(mode));
  const copy = text('span', '', 'mode-copy');
  const titleEl = text('strong', options.title || info.name);
  const badgeText = options.badge ?? meta.badge;
  if (badgeText) titleEl.append(text('em', badgeText, 'mode-badge'));
  const dailyForCard = options.daily ?? null;
  const best = saved.best[boardKey(mode, dailyForCard)];
  const chipsWrap = text('span', '', 'mode-chips');
  for (const chip of options.chips || meta.chips || []) chipsWrap.append(text('span', chip, 'mode-chip'));
  copy.append(
    titleEl,
    text('p', options.rule || meta.hook || info.rule),
    chipsWrap,
    text('small', formatBestSummary(mode, best, Boolean(dailyForCard && isPeakMode(mode))))
  );
  card.append(symbol, copy, text('span', options.playLabel || '開始', 'play-label'));
  card.addEventListener('click', () => (options.onPlay ? options.onPlay() : startGame(mode)));
  return card;
}
function buildLabGroup(legendText, attrName, options, activeValue, cardNode, onSelect) {
  const group = text('div', '', 'lab-game-group');
  const subtabs = document.createElement('fieldset');
  subtabs.className = 'lab-subtabs';
  subtabs.append(text('legend', legendText));
  for (const opt of options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute(attrName, opt.mode);
    btn.setAttribute('aria-pressed', String(opt.mode === activeValue));
    btn.append(text('span', opt.label), text('small', opt.sub));
    btn.addEventListener('click', () => onSelect(opt.mode));
    subtabs.append(btn);
  }
  group.append(subtabs, cardNode);
  return group;
}
function renderLobby() {
  refreshDaily();
  updateCollectionBar();
  renderShapeShowcase();
  $('#mode-list').replaceChildren();
  $('#lab-mode-list').replaceChildren();
  $('#arcade-mode-list').replaceChildren();
  const shapeNames = SHAPE_LABELS;
  $('#mode-list').append(
    buildModeCard('order', MODES.order),
    buildLabGroup('濾色專注玩法', 'data-chroma-difficulty', [
      { mode: 'chroma_single', label: '單色濾鏡', sub: '指定色 1–20' },
      { mode: 'chroma_cycle', label: '三色輪轉', sub: '藍→粉→黃' }
    ], chromaMode, buildModeCard(chromaMode, MODES[chromaMode]), mode => { chromaMode = mode; renderLobby(); })
  );
  const labSection = (title, ...nodes) => {
    const sec = text('section', '', 'lab-category');
    sec.append(text('h3', title, 'lab-section-heading'), ...nodes);
    return sec;
  };
  $('#lab-mode-list').append(
    labSection(
      '極速高壓',
      buildModeCard('blitz', MODES.blitz),
      buildModeCard('fuse', MODES.fuse)
    ),
    labSection(
      '路徑迷宮',
      buildLabGroup('細胞蛇行難度', 'data-snake-difficulty', [
        { mode: 'snake', label: '標準', sub: '深坑＋假起點' },
        { mode: 'snake_hard', label: '苦難', sub: '＋2 圈迷霧' }
      ], snakeMode, buildModeCard(snakeMode, MODES[snakeMode]), mode => { snakeMode = mode; renderLobby(); })
    ),
    labSection(
      '記憶與洞察',
      buildModeCard('memory_fog', MODES.memory_fog),
      buildModeCard('anomaly', MODES.anomaly)
    ),
    labSection(
      '空間推理與策略',
      buildModeCard('sonar', MODES.sonar),
      buildModeCard('cluster', MODES.cluster),
      buildModeCard('sumlink', MODES.sumlink),
      buildModeCard('contagion', MODES.contagion)
    )
  );
  const isDailyPeak = peakScope === 'daily';
  const peakCard = buildModeCard('peak', MODES.peak, {
    daily: isDailyPeak ? daily.day : null,
    title: isDailyPeak ? '攀峰路徑 · 今日同盤' : '攀峰路徑 · 自由盤',
    badge: isDailyPeak ? `今日：${shapeNames[daily.peakShape]}` : '',
    rule: isDailyPeak
      ? `全球同盤「${shapeNames[daily.peakShape]}」60 格，比拼誰能連出突破 40 格的神路徑！`
      : MODE_CARD_META.peak.hook,
    chips: isDailyPeak ? [`固定 ${shapeNames[daily.peakShape]}`, '全球同盤'] : ['自選盤面', '無限練圖'],
    playLabel: isDailyPeak ? '挑戰' : '開始',
    onPlay: () => startGame('peak', isDailyPeak)
  });
  const duelCard = document.createElement('button');
  duelCard.type = 'button';
  duelCard.className = 'mode-card duel-paper-card is-featured';
  duelCard.dataset.mode = 'duel';
  duelCard.dataset.theme = 'duel';
  const duelSymbol = text('span', '', 'mode-symbol');
  duelSymbol.append(makeModeIcon('duel'));
  const duelCopy = text('span', '', 'mode-copy');
  const duelHead = text('strong', '好友 1v1 搶地');
  duelHead.append(text('em', 'LIVE 1v1', 'duel-seal-badge'));
  const duelChips = text('span', '', 'mode-chips');
  duelChips.append(text('span', '即時大廳', 'mode-chip'), text('span', '12 款隨機錦囊', 'mode-chip'));
  duelCopy.append(
    duelHead,
    text('p', '一鍵加入即時大廳或產生 5 位數房號 3 秒開打！藍粉搶佔 60 格領地。'),
    duelChips,
    text('small', `${DUEL_VARIANT_LABELS.order} · ${DUEL_VARIANT_LABELS.blitz}`)
  );
  duelCard.append(duelSymbol, duelCopy, text('span', '即時開戰', 'play-label'));
  duelCard.addEventListener('click', () => showDuelHub('lobby'));
  const peakGroup = buildLabGroup('攀峰路徑模式', 'data-peak-scope', [
    { mode: 'daily', label: '今日全球同盤', sub: `${daily.day.slice(5).replace('-', '/')} · ${shapeNames[daily.peakShape]}` },
    { mode: 'free', label: '隨機自由盤', sub: '自選盤面無限練' }
  ], peakScope, peakCard, scope => { peakScope = scope; renderLobby(); });
  if (isDailyPeak) {
    peakGroup.prepend(text('p', `今日攀峰同盤固定為「${shapeNames[daily.peakShape]}」（左側盤面選單適用於 1v1 搶地與自由盤）`, 'daily-shape-note'));
  }
  $('#arcade-mode-list').append(duelCard, peakGroup);
}
function shapeViewBox(name) {
  let cached = viewBoxCache.get(name);
  if (!cached) {
    const boundary = outline(name);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < boundary.length; i++) {
      const x = boundary[i][0], y = boundary[i][1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const left = minX - 2, top = minY - 2;
    cached = `${left} ${top} ${maxX - left + 2} ${maxY - top + 2}`;
    viewBoxCache.set(name, cached);
  }
  return cached;
}
const SHOWCASE_PRESETS = ['butterfly', 'heart', 'chiikawa', 'pikachu', 'kirby'];
let previewPaintCounter = 0;
function renderPreview() {
  const svg = svgNode('svg', { viewBox: shapeViewBox(shape), class: 'preview-svg' });
  const frag = document.createDocumentFragment();
  for (const [i, cell] of geometry(shape).entries()) {
    const g = svgNode('g', { class: 'preview-cell', 'data-preview-index': i });
    const poly = svgNode('polygon', {
      points: cell.pointsStr || cell.polygon.map(p => p.join(',')).join(' '),
      fill: i % 4 === 0 ? '#fffdf8' : PALETTE[i % 6],
      stroke: '#b9b5ab',
      'stroke-width': 1.4,
      'stroke-linejoin': 'round'
    });
    g.append(poly);
    frag.append(g);
  }
  svg.append(frag);
  svg.addEventListener('click', event => {
    const g = event.target.closest('.preview-cell');
    if (!g) return;
    const poly = g.querySelector('polygon');
    if (!poly) return;
    const nextColor = PALETTE[(previewPaintCounter++) % PALETTE.length];
    poly.setAttribute('fill', nextColor);
    const ripple = poly.cloneNode();
    ripple.setAttribute('class', 'paint-ripple');
    g.style.setProperty('--fill', nextColor);
    g.classList.add('painting');
    g.append(ripple);
    sound(true, previewPaintCounter);
    setTimeout(() => { ripple.remove(); g.classList.remove('painting'); }, 240);
  });
  $('#preview').replaceChildren(svg);
}
function renderShapeShowcase() {
  const strip = $('#shape-showcase');
  if (!strip) return;
  const picks = [];
  if (SHAPES.includes(shape) && !SHOWCASE_PRESETS.includes(shape)) picks.push(shape);
  for (const id of SHOWCASE_PRESETS) {
    if (picks.length >= 5) break;
    if (!picks.includes(id)) picks.push(id);
  }
  const frag = document.createDocumentFragment();
  for (const id of picks) {
    const unlocked = isShapeUnlocked(id, saved.unlockedShapes);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `showcase-chip${id === shape ? ' is-active' : ''}${unlocked ? '' : ' is-locked'}`;
    btn.dataset.showcaseShape = id;
    btn.setAttribute('aria-pressed', String(id === shape));
    btn.setAttribute('aria-label', unlocked ? `切換為${SHAPE_LABELS[id]}盤面` : `預覽並解鎖${SHAPE_LABELS[id]}盤面（需 ${CARTOON_UNLOCK_COST} 專注幣）`);
    const thumb = text('span', '', 'showcase-thumb');
    thumb.append(renderShapePreviewSvg(id));
    if (!unlocked) {
      const lockBadge = text('span', '', 'showcase-lock');
      lockBadge.append(makeUiIcon('lock', 'showcase-lock-svg'));
      thumb.append(lockBadge);
    }
    btn.append(thumb, text('span', SHAPE_LABELS[id], 'showcase-label'));
    btn.addEventListener('click', () => {
      if (!unlocked) { showUnlockShapeModal(id, false); return; }
      shape = id;
      syncShapeUI();
      renderPreview();
      renderShapeShowcase();
      sound(true, 2);
    });
    frag.append(btn);
  }
  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = 'showcase-chip showcase-more';
  allBtn.id = 'showcase-all-button';
  allBtn.setAttribute('aria-label', `瀏覽全部 ${SHAPES.length} 款盤面圖鑑`);
  const moreIcon = text('span', '', 'showcase-thumb showcase-more-thumb');
  moreIcon.append(makeUiIcon('gallery', 'ui-svg'));
  allBtn.append(moreIcon, text('span', `共 ${SHAPES.length} 款`, 'showcase-label'));
  allBtn.addEventListener('click', () => showCollectionHub('shapes'));
  frag.append(allBtn);
  strip.replaceChildren(frag);
}
const measure = document.createElement('canvas').getContext('2d');
if (measure) measure.font = '800 20px Nunito, sans-serif';
const labelWidthAt20 = new Map();
const fontSizeCache = new WeakMap();
function measureLabelWidth20(label) {
  let w = labelWidthAt20.get(label);
  if (w === undefined) {
    w = measure ? measure.measureText(label).width : label.length * 12;
    labelWidthAt20.set(label, w);
  }
  return w;
}
function fontSize(value, cell) {
  const label = String(value).replace('-', '−');
  let cellMap = fontSizeCache.get(cell);
  if (cellMap) {
    const cached = cellMap.get(label);
    if (cached !== undefined) return cached;
  } else {
    cellMap = new Map();
    fontSizeCache.set(cell, cellMap);
  }
  const preferred = label.length <= 2 ? 24 : 18;
  const baseWidth = measureLabelWidth20(label);
  const cx = cell.x, cy = cell.y, poly = cell.polygon;
  const fitsAt = size => {
    const hw = baseWidth * (size / 40) + 2;
    const hh = size * 0.42 + 2;
    return insideXY(cx - hw, cy - hh, poly)
      && insideXY(cx - hw, cy + hh, poly)
      && insideXY(cx, cy - hh, poly)
      && insideXY(cx, cy + hh, poly)
      && insideXY(cx + hw, cy - hh, poly)
      && insideXY(cx + hw, cy + hh, poly);
  };
  let best = 10;
  if (fitsAt(preferred)) {
    best = preferred;
  } else {
    // Binary search half-point steps between 10 (step 20) and preferred (step 36 or 48).
    let lo = 20, hi = Math.round(preferred * 2) - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (fitsAt(mid * 0.5)) { best = mid * 0.5; lo = mid + 1; }
      else hi = mid - 1;
    }
  }
  cellMap.set(label, best);
  return best;
}
function cellGroup(index) { return boardCellEls[index] || $('#board-cells')?.children[index]; }
function cellLabel(index) { return boardLabelEls[index] || $('#board-labels')?.children[index]; }
function sharedMidpoint(a, b, cellList, adj) {
  const edge = adj?.edges?.get(edgeKey(a, b));
  if (edge) return edge.mid;
  return [(cellList[a].x + cellList[b].x) / 2, (cellList[a].y + cellList[b].y) / 2];
}
function buildRibbonSegments(path, cellList, adj) {
  if (path.length < 2) return { full: '', segments: [] };
  const mids = [];
  for (let k = 0; k < path.length - 1; k++) mids.push(sharedMidpoint(path[k], path[k + 1], cellList, adj));
  const fmt = p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const segments = [];
  const start = [cellList[path[0]].x, cellList[path[0]].y];
  const end = [cellList[path[path.length - 1]].x, cellList[path[path.length - 1]].y];
  segments.push({ step: 0, d: `M ${fmt(start)} L ${fmt(mids[0])}` });
  for (let k = 1; k < path.length - 1; k++) {
    const ctrl = [cellList[path[k]].x, cellList[path[k]].y];
    segments.push({ step: k, d: `M ${fmt(mids[k - 1])} Q ${fmt(ctrl)} ${fmt(mids[k])}` });
  }
  segments.push({ step: path.length - 1, d: `M ${fmt(mids[mids.length - 1])} L ${fmt(end)}` });
  const parts = [`M ${fmt(start)}`, `L ${fmt(mids[0])}`];
  for (let k = 1; k < path.length - 1; k++) {
    const ctrl = [cellList[path[k]].x, cellList[path[k]].y];
    parts.push(`Q ${fmt(ctrl)} ${fmt(mids[k])}`);
  }
  parts.push(`L ${fmt(end)}`);
  return { full: parts.join(' '), segments };
}
function starPoints(cx, cy, outerR, innerR) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}
function renderSnakeRibbon(visible) {
  const layer = boardRibbonEl || $('#snake-ribbon');
  if (!layer) return;
  const usesRibbon = visible && (isChromaMode(game.mode) || isClusterMode(game.mode) || isFuseMode(game.mode) || isSnakeMode(game.mode) || isPeakMode(game.mode));
  if (!usesRibbon) {
    if (layer.childElementCount) layer.replaceChildren();
    if (fuseRingEls.size) fuseRingEls.clear();
    return;
  }
  fuseRingEls.clear();
  const frag = document.createDocumentFragment();
  if (isClusterMode(game.mode)) {
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      if (!cell) continue;
      if (game.completed.has(i)) {
        const outerR = Math.max(10, Math.min(16, cell.radius * 0.56));
        frag.append(svgNode('polygon', { points: starPoints(cell.x, cell.y, outerR, outerR * 0.44), class: 'chroma-star' }));
      } else {
        const info = CLUSTER_COLORS[game.colors?.[i]];
        if (!info) continue;
        const mx = cell.x, my = cell.y;
        if (info.marker === 'circle') {
          frag.append(svgNode('circle', { cx: mx, cy: my, r: '3.6', class: 'chroma-cvd-mark', fill: info.badgeInk }));
        } else if (info.marker === 'triangle') {
          frag.append(svgNode('polygon', { points: `${mx},${my - 4} ${mx - 4},${my + 3.2} ${mx + 4},${my + 3.2}`, class: 'chroma-cvd-mark', fill: info.badgeInk }));
        } else if (info.marker === 'square') {
          frag.append(svgNode('rect', { x: mx - 3.3, y: my - 3.3, width: '6.6', height: '6.6', rx: '1.2', class: 'chroma-cvd-mark', fill: info.badgeInk }));
        } else if (info.marker === 'star') {
          frag.append(svgNode('polygon', { points: starPoints(mx, my, 4.6, 2.1), class: 'chroma-cvd-mark', fill: info.badgeInk }));
        } else {
          frag.append(svgNode('polygon', { points: `${mx},${my - 4.2} ${mx + 4.2},${my} ${mx},${my + 4.2} ${mx - 4.2},${my}`, class: 'chroma-cvd-mark', fill: info.badgeInk }));
        }
      }
    }
    layer.replaceChildren(frag);
    return;
  }
  if (isChromaMode(game.mode)) {
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      if (!cell) continue;
      if (game.completed.has(i)) {
        const outerR = Math.max(10, Math.min(18, cell.radius * 0.62));
        frag.append(svgNode('polygon', { points: starPoints(cell.x, cell.y, outerR, outerR * 0.44), class: 'chroma-star' }));
      } else {
        // Non-color geometric marker so color-vision-deficient players can distinguish blue/pink/yellow cells.
        const colorKey = game.colors?.[i];
        const info = CHROMA_COLORS[colorKey];
        if (!info) continue;
        const my = cell.y + Math.min(15, cell.radius * 0.54);
        const mx = cell.x;
        if (info.marker === 'circle') {
          frag.append(svgNode('circle', { cx: mx, cy: my, r: '3.2', class: 'chroma-cvd-mark', fill: info.badgeInk }));
        } else if (info.marker === 'triangle') {
          frag.append(svgNode('polygon', { points: `${mx},${my - 3.6} ${mx - 3.6},${my + 3} ${mx + 3.6},${my + 3}`, class: 'chroma-cvd-mark', fill: info.badgeInk }));
        } else {
          frag.append(svgNode('polygon', { points: `${mx},${my - 3.8} ${mx + 3.8},${my} ${mx},${my + 3.8} ${mx - 3.8},${my}`, class: 'chroma-cvd-mark', fill: info.badgeInk }));
        }
      }
    }
    layer.replaceChildren(frag);
    return;
  }
  if (isFuseMode(game.mode)) {
    const nowMs = game.time();
    for (const [id, fuse] of game.fuses.entries()) {
      const cell = cells[id];
      if (!cell) continue;
      const pts = cell.pointsStr || cell.polygon.map(p => p.join(',')).join(' ');
      const ratio = game.fuseRemainingRatio(id, nowMs);
      const urgent = ratio * fuse.durationMs <= 2500;
      frag.append(svgNode('polygon', { points: pts, class: 'fuse-track' }));
      const ring = svgNode('polygon', {
        points: pts,
        class: urgent ? 'fuse-ring urgent' : 'fuse-ring',
        'data-fuse-index': id,
        pathLength: '100',
        'stroke-dasharray': '100',
        'stroke-dashoffset': ((1 - ratio) * 100).toFixed(2)
      });
      fuseRingEls.set(id, ring);
      frag.append(ring);
    }
    layer.replaceChildren(frag);
    return;
  }
  const totalSteps = isPeakMode(game.mode) ? Math.max(30, game.optimalLength || 44) : SNAKE_LENGTH;
  if (!game.path.length) {
    if (game.status !== 'playing') { layer.replaceChildren(); return; }
    for (const id of game.startCandidates || []) {
      const startCell = cells[id];
      if (!startCell) continue;
      const r = Math.max(12, Math.min(18, startCell.radius * 0.62));
      frag.append(svgNode('circle', { cx: startCell.x, cy: startCell.y, r: r * 0.85, class: 'snake-head-dot' }));
      frag.append(svgNode('circle', { cx: startCell.x, cy: startCell.y, r, class: 'snake-head-halo', filter: 'url(#snake-glow)' }));
    }
    layer.replaceChildren(frag);
    return;
  }
  const { full, segments } = buildRibbonSegments(game.path, cells, currentAdjacency);
  if (full) {
    frag.append(svgNode('path', { d: full, class: 'snake-ribbon-aura', filter: 'url(#snake-glow)' }));
    for (const seg of segments) {
      frag.append(svgNode('path', { d: seg.d, class: 'snake-ribbon-seg', stroke: snakeRibbonColor(seg.step, totalSteps) }));
    }
    frag.append(svgNode('path', { d: full, class: 'snake-ribbon-sheen' }));
  }
  const head = cells[game.path[game.path.length - 1]];
  if (head) {
    const r = Math.max(12, Math.min(18, head.radius * 0.62));
    frag.append(svgNode('circle', { cx: head.x, cy: head.y, r: r * 0.85, class: 'snake-head-dot' }));
    if (game.status === 'playing') {
      frag.append(svgNode('circle', { cx: head.x, cy: head.y, r, class: 'snake-head-halo', filter: 'url(#snake-glow)' }));
    }
  }
  layer.replaceChildren(frag);
}
function renderBoard() {
  const svg = $('#board');
  svg.setAttribute('viewBox', shapeViewBox(shape));
  svg.replaceChildren();
  const defs = svgNode('defs');
  const filter = svgNode('filter', { id: 'snake-glow', x: '-35%', y: '-35%', width: '170%', height: '170%' });
  filter.append(svgNode('feGaussianBlur', { stdDeviation: '3.6', result: 'blur' }));
  const merge = svgNode('feMerge');
  merge.append(svgNode('feMergeNode', { in: 'blur' }), svgNode('feMergeNode', { in: 'SourceGraphic' }));
  filter.append(merge);
  defs.append(filter);
  const cellsLayer = svgNode('g', { id: 'board-cells' });
  const ribbonLayer = svgNode('g', { id: 'snake-ribbon', 'aria-hidden': 'true', 'pointer-events': 'none' });
  const labelsLayer = svgNode('g', { id: 'board-labels', 'aria-hidden': 'true' });
  const cellsFrag = document.createDocumentFragment();
  const labelsFrag = document.createDocumentFragment();
  boardCellEls = new Array(cells.length);
  boardLabelEls = new Array(cells.length);
  boardRibbonEl = ribbonLayer;
  fuseRingEls.clear();
  for (const [i, cell] of cells.entries()) {
    const group = svgNode('g', { class: 'cell', role: 'button', tabindex: '0', 'data-index': i });
    const polygon = svgNode('polygon', { points: cell.pointsStr || cell.polygon.map(point => point.join(',')).join(' ') });
    const label = svgNode('text', { class: 'cell-label', 'data-index': i, x: cell.x, y: cell.y, 'font-size': fontSize(game.values[i] ?? 11, cell) });
    group.append(polygon);
    group.addEventListener('click', () => clickCell(i));
    group.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); clickCell(i); }
    });
    boardCellEls[i] = group;
    boardLabelEls[i] = label;
    cellsFrag.append(group);
    labelsFrag.append(label);
  }
  cellsLayer.append(cellsFrag);
  labelsLayer.append(labelsFrag);
  svg.append(defs, cellsLayer, ribbonLayer, labelsLayer);
  lastBlitzWidth = '';
  updateBoard();
}
function updateBoard() {
  const visible = ['playing', 'finished', 'transition'].includes(game.status);
  const isSnake = isSnakeMode(game.mode);
  const isChroma = isChromaMode(game.mode);
  const isMemoryFog = isMemoryFogMode(game.mode);
  const isBlink = isBlinkMode(game.mode);
  const isPeak = isPeakMode(game.mode);
  const isFuse = isFuseMode(game.mode);
  const isSonar = isSonarMode(game.mode);
  const isCluster = isClusterMode(game.mode);
  const isSumLink = isSumLinkMode(game.mode);
  const isContagion = isContagionMode(game.mode);
  const fuseNowMs = isFuse ? game.time() : 0;
  const contagionFrontierSet = isContagion && visible ? new Set(game.contagionFrontier()) : null;
  const pathStep = (isSnake || isPeak) ? new Map(game.path.map((id, step) => [id, step])) : null;
  const headId = (isSnake || isPeak) && game.path.length ? game.path[game.path.length - 1] : -1;
  const peakCandSet = isPeak && visible && game.status === 'playing' ? new Set(game.peakNextMoves()) : null;
  const peakTotal = isPeak ? Math.max(30, game.optimalLength || 44) : SNAKE_LENGTH;
  const rings = isSnake ? game.visibleRings() : null;
  const wavePosMap = isMemoryFog ? new Map(game.waveCells.map((id, idx) => [id, idx])) : null;
  const cellsLayer = $('#board-cells');
  if (!cellsLayer) return;
  for (const group of cellsLayer.children) {
    const i = Number(group.dataset.index), value = game.values[i];
    const label = cellLabel(i);
    group.classList.remove('done', 'selected', 'excluded', 'snake-start', 'snake-path', 'snake-head', 'snake-ring-2', 'snake-fog', 'snake-dim', 'chroma-active', 'chroma-cleared', 'fog-memorize', 'fog-blank', 'fog-painted', 'fog-reveal', 'peak-path', 'peak-head', 'peak-cand', 'peak-dim', 'fuse-lit', 'fuse-urgent', 'fuse-cooling', 'blink-inactive', 'blink-solved', 'blink-reveal', 'sonar-hidden', 'sonar-d1', 'sonar-d2', 'sonar-d3', 'sonar-d4', 'sonar-d5', 'sonar-found', 'cluster-cell', 'cluster-win', 'sum-selected', 'sum-neighbor-hint', 'contagion-infected', 'contagion-frontier', 'contagion-wall');
    label.classList.remove('done', 'selected', 'excluded', 'snake-start', 'snake-path', 'snake-head', 'snake-ring-2', 'snake-fog', 'snake-dim', 'chroma-active', 'chroma-cleared', 'fog-memorize', 'fog-blank', 'fog-painted', 'fog-reveal', 'peak-path', 'peak-head', 'peak-cand', 'peak-dim', 'fuse-lit', 'fuse-urgent', 'fuse-cooling', 'blink-inactive', 'blink-solved', 'blink-reveal', 'sonar-hidden', 'sonar-d1', 'sonar-d2', 'sonar-d3', 'sonar-d4', 'sonar-d5', 'sonar-found', 'cluster-cell', 'cluster-win', 'sum-selected', 'sum-neighbor-hint', 'contagion-infected', 'contagion-frontier', 'contagion-wall');
    if (isSnake) {
      const step = pathStep.has(i) ? pathStep.get(i) : -1;
      const onPath = step !== -1;
      const isHead = visible && i === headId;
      const isStart = visible && game.status === 'playing' && game.path.length === 0 && value === 1;
      const fogged = visible && Boolean(rings && !rings.has(i));
      const ring2 = visible && !fogged && !onPath && !isStart && rings?.get(i) === 2;
      const dimmed = visible && game.status === 'finished' && !onPath;
      label.textContent = visible && !fogged ? String(value).replace('-', '−') : '';
      group.setAttribute(
        'aria-label',
        !visible ? '尚未揭曉'
          : fogged ? '迷霧遮蔽'
          : isStart ? '1，候選起點'
          : isHead ? `${value}，目前位置，點擊倒退`
          : onPath ? `${value}，點擊倒退至此格`
          : String(value)
      );
      group.setAttribute('aria-disabled', String(!visible || game.status === 'finished' || fogged));
      group.classList.toggle('snake-start', isStart);
      group.classList.toggle('snake-path', visible && onPath);
      group.classList.toggle('snake-head', isHead);
      group.classList.toggle('snake-ring-2', ring2);
      group.classList.toggle('snake-fog', fogged);
      group.classList.toggle('snake-dim', dimmed);
      label.classList.toggle('snake-start', isStart);
      label.classList.toggle('snake-path', visible && onPath);
      label.classList.toggle('snake-head', isHead);
      label.classList.toggle('snake-ring-2', ring2);
      label.classList.toggle('snake-fog', fogged);
      label.classList.toggle('snake-dim', dimmed);
      if (onPath) group.style.setProperty('--fill', snakeFill(step));
      else group.style.removeProperty('--fill');
      group.style.removeProperty('--stroke');
    } else if (isChroma) {
      const cleared = game.completed.has(i);
      const colorInfo = CHROMA_COLORS[game.colors[i]];
      label.textContent = visible ? String(value) : '';
      group.setAttribute('aria-label', visible ? (cleared ? `${colorInfo.name} ${value}，已清除` : `${colorInfo.name} ${value}`) : '尚未揭曉');
      group.setAttribute('aria-disabled', String(!visible || cleared || game.status === 'finished'));
      group.classList.toggle('chroma-active', visible && !cleared);
      group.classList.toggle('chroma-cleared', visible && cleared);
      label.classList.toggle('chroma-active', visible && !cleared);
      label.classList.toggle('chroma-cleared', visible && cleared);
      if (visible && !cleared) {
        group.style.setProperty('--fill', colorInfo.fill);
        group.style.setProperty('--stroke', colorInfo.stroke);
      } else {
        group.style.removeProperty('--fill');
        group.style.removeProperty('--stroke');
      }
    } else if (isMemoryFog) {
      const wavePos = wavePosMap.has(i) ? wavePosMap.get(i) : -1;
      const permanentlyPainted = game.completed.has(i);
      const hitThisWave = game.isWaveHit(i);
      const isPainted = visible && (permanentlyPainted || hitThisWave);
      const isMemorizeTarget = visible && game.status === 'playing' && game.phase === 'memorize' && wavePos !== -1;
      const isRevealMiss = visible && game.phase === 'reveal' && wavePos >= game.waveStep && !permanentlyPainted;
      const isBlank = visible && !isPainted && !isMemorizeTarget && !isRevealMiss;
      label.textContent = isMemorizeTarget || isRevealMiss || (visible && hitThisWave) ? String(wavePos + 1) : '';
      group.setAttribute(
        'aria-label',
        !visible ? '尚未揭曉'
          : isMemorizeTarget ? `記憶位置 ${wavePos + 1}`
          : isRevealMiss ? `正確位置 ${wavePos + 1}`
          : isPainted ? '已完成彩格'
          : `迷霧白格 ${i + 1}`
      );
      group.setAttribute('aria-disabled', String(!visible || game.status !== 'playing' || game.phase !== 'recall' || isPainted));
      group.classList.toggle('fog-memorize', isMemorizeTarget);
      group.classList.toggle('fog-reveal', isRevealMiss);
      group.classList.toggle('fog-painted', isPainted);
      group.classList.toggle('fog-blank', isBlank);
      label.classList.toggle('fog-memorize', isMemorizeTarget);
      label.classList.toggle('fog-reveal', isRevealMiss);
      label.classList.toggle('fog-painted', isPainted);
      group.style.setProperty('--fill', PALETTE[i % 6]);
      group.style.removeProperty('--stroke');
    } else if (isBlink) {
      const active = game.activeCells.has(i);
      const isSolved = visible && game.phase === 'solved' && i === game.morphIndex;
      const isReveal = visible && game.phase === 'reveal' && i === game.morphIndex;
      const excluded = visible && game.excluded.has(i);
      const showNum = visible && active && game.phase !== 'blink';
      if (showNum) {
        label.setAttribute('font-size', fontSize(value, cells[i]));
        label.textContent = String(value).replace('-', '−');
      } else {
        label.textContent = '';
      }
      group.setAttribute(
        'aria-label',
        !visible ? '尚未揭曉'
          : !active ? '未啟用留白格'
          : isSolved ? `${value}，已找出變異格`
          : isReveal ? `${value}，正確變異格`
          : excluded ? `${value}，已排除`
          : String(value)
      );
      group.setAttribute('aria-disabled', String(!visible || !active || game.status !== 'playing' || game.phase !== 'hunt' || game.flashbackActive || excluded));
      group.classList.toggle('blink-inactive', visible && !active);
      group.classList.toggle('blink-solved', isSolved);
      group.classList.toggle('blink-reveal', isReveal);
      group.classList.toggle('excluded', excluded);
      label.classList.toggle('blink-solved', isSolved);
      label.classList.toggle('blink-reveal', isReveal);
      label.classList.toggle('excluded', excluded);
      group.style.removeProperty('--fill');
      group.style.removeProperty('--stroke');
    } else if (isPeak) {
      const step = pathStep.has(i) ? pathStep.get(i) : -1;
      const onPath = step !== -1;
      const isHead = visible && i === headId;
      const isCand = Boolean(peakCandSet && peakCandSet.has(i));
      const dimmed = visible && game.status === 'finished' && !onPath;
      label.textContent = visible ? String(value).replace('-', '−') : '';
      group.setAttribute(
        'aria-label',
        !visible ? '尚未揭曉'
          : isHead ? `${value}，目前位置`
          : onPath ? `${value}，已走過第 ${step + 1} 格`
          : isCand ? `${value}，可前進相鄰格`
          : String(value)
      );
      group.setAttribute('aria-disabled', String(!visible || game.status === 'finished' || onPath));
      group.classList.toggle('peak-path', visible && onPath);
      group.classList.toggle('peak-head', isHead);
      group.classList.toggle('peak-cand', isCand);
      group.classList.toggle('peak-dim', dimmed);
      label.classList.toggle('peak-path', visible && onPath);
      label.classList.toggle('peak-head', isHead);
      label.classList.toggle('peak-cand', isCand);
      label.classList.toggle('peak-dim', dimmed);
      if (onPath) group.style.setProperty('--fill', snakeFill(step, peakTotal));
      else group.style.removeProperty('--fill');
      group.style.removeProperty('--stroke');
    } else if (isFuse) {
      const fuse = game.fuses.get(i);
      const lit = visible && Boolean(fuse);
      const cooling = visible && game.cooldowns.has(i);
      const urgent = lit && (game.fuseRemainingRatio(i, fuseNowMs) * fuse.durationMs <= 2500);
      label.textContent = visible ? String(value).replace('-', '−') : '';
      group.setAttribute(
        'aria-label',
        !visible ? '尚未揭曉'
          : lit ? `${value}，燃燒中引信`
          : cooling ? `${value}，冷卻中`
          : String(value)
      );
      group.setAttribute('aria-disabled', String(!visible || game.status === 'finished' || !lit));
      group.classList.toggle('fuse-lit', lit && !urgent);
      group.classList.toggle('fuse-urgent', urgent);
      group.classList.toggle('fuse-cooling', cooling);
      label.classList.toggle('fuse-lit', lit && !urgent);
      label.classList.toggle('fuse-urgent', urgent);
      label.classList.toggle('fuse-cooling', cooling);
      if (cooling) group.style.setProperty('--fill', PALETTE[i % 6]);
      else group.style.removeProperty('--fill');
      group.style.removeProperty('--stroke');
    } else if (isSonar) {
      const revealed = visible && game.sonarRevealed.has(i);
      const dist = revealed ? game.sonarRevealed.get(i) : null;
      const found = revealed && dist === 0;
      const heatClass = found ? 'sonar-found' : revealed ? `sonar-d${Math.min(5, Math.max(1, dist))}` : 'sonar-hidden';
      label.textContent = !visible ? '' : found ? '★' : revealed ? String(dist) : '';
      group.setAttribute('aria-label', !visible ? '尚未揭曉' : found ? '黃金秘寶' : revealed ? `距離秘寶 ${dist} 步` : `探測晶格 ${i + 1}`);
      group.setAttribute('aria-disabled', String(!visible || revealed || game.status !== 'playing'));
      group.classList.add(heatClass);
      label.classList.add(heatClass);
      group.style.removeProperty('--fill');
      group.style.removeProperty('--stroke');
    } else if (isCluster) {
      const colorInfo = CLUSTER_COLORS[game.colors?.[i]];
      const won = visible && game.completed.has(i);
      label.textContent = '';
      group.setAttribute('aria-label', !visible ? '尚未揭曉' : `${colorInfo?.name || ''}色塊晶格 ${i + 1}`);
      group.setAttribute('aria-disabled', String(!visible || game.status !== 'playing'));
      group.classList.add('cluster-cell');
      if (won) { group.classList.add('cluster-win'); label.classList.add('cluster-win'); }
      if (visible && colorInfo) {
        group.style.setProperty('--fill', colorInfo.fill);
        group.style.setProperty('--stroke', colorInfo.stroke);
      } else {
        group.style.removeProperty('--fill');
        group.style.removeProperty('--stroke');
      }
    } else if (isSumLink) {
      const done = game.completed.has(i) || game.status === 'finished';
      const selected = visible && game.selected === i;
      label.textContent = visible ? String(value) : '';
      label.setAttribute('font-size', fontSize(value ?? 11, cells[i]));
      group.setAttribute('aria-label', visible ? `數字 ${value}${done ? '，已完成' : selected ? '，已選取' : ''}` : '尚未揭曉');
      group.setAttribute('aria-disabled', String(!visible || done));
      group.classList.toggle('done', done);
      group.classList.toggle('sum-selected', selected);
      label.classList.toggle('done', done);
      label.classList.toggle('sum-selected', selected);
      group.style.setProperty('--fill', PALETTE[i % 6]);
      group.style.removeProperty('--stroke');
    } else if (isContagion) {
      const infected = visible && game.infected.has(i);
      const wall = visible && game.walls.has(i);
      const frontier = visible && Boolean(contagionFrontierSet?.has(i));
      const formattedVal = String(value).replace('-', '−');
      label.textContent = visible ? formattedVal : '';
      label.setAttribute('font-size', fontSize(value ?? 11, cells[i]));
      group.setAttribute('aria-label', !visible ? '尚未揭曉' : infected ? `感染區 ${formattedVal}` : wall ? `藍色防線 ${formattedVal}` : frontier ? `邊界威脅格 ${formattedVal}` : `安全格 ${formattedVal}`);
      group.setAttribute('aria-disabled', String(!visible || infected || wall || game.status !== 'playing'));
      group.classList.toggle('contagion-infected', infected);
      group.classList.toggle('contagion-wall', wall);
      group.classList.toggle('contagion-frontier', frontier);
      label.classList.toggle('contagion-infected', infected);
      label.classList.toggle('contagion-wall', wall);
      label.classList.toggle('contagion-frontier', frontier);
      group.style.removeProperty('--fill');
      group.style.removeProperty('--stroke');
    } else {
      const done = game.completed.has(i) || (game.status === 'finished' && !isBlitzMode(game.mode));
      const selected = game.selected === i;
      const excluded = game.excluded.has(i);
      label.textContent = visible ? String(value).replace('-', '−') : '';
      group.setAttribute('aria-label', visible ? String(value) : '尚未揭曉');
      group.setAttribute('aria-disabled', String(!visible || game.completed.has(i) || excluded));
      group.classList.toggle('done', done);
      group.classList.toggle('selected', selected);
      group.classList.toggle('excluded', excluded);
      label.classList.toggle('done', done);
      label.classList.toggle('selected', selected);
      label.classList.toggle('excluded', excluded);
      group.style.setProperty('--fill', PALETTE[(game.mode === 'order' ? value - 1 : i) % 6]);
      group.style.removeProperty('--stroke');
    }
  }
  renderSnakeRibbon(visible);
}
function heartSvg(filled) {
  const svg = svgNode('svg', { viewBox: '0 0 24 24', class: filled ? 'fog-heart filled' : 'fog-heart', 'aria-hidden': 'true' });
  svg.append(svgNode('path', { d: 'M12 20 4 12C-2 5 7-1 12 6c5-7 14-1 8 6Z' }));
  return svg;
}
function updateHUD() {
  const isMemoryFog = isMemoryFogMode(game.mode);
  const isBlink = isBlinkMode(game.mode);
  const isAnomaly = isAnomalyMode(game.mode);
  const isBlitz = isBlitzMode(game.mode);
  const isPeak = isPeakMode(game.mode);
  const isFuse = isFuseMode(game.mode);
  const isSonar = isSonarMode(game.mode);
  const isCluster = isClusterMode(game.mode);
  const isSumLink = isSumLinkMode(game.mode);
  const isContagion = isContagionMode(game.mode);
  $('#mistakes').textContent = isMemoryFog
    ? `剩餘 ${game.lives} / ${MEMORY_FOG_LIVES} 愛心`
    : isBlink
      ? `剩餘 ${game.lives}/${BLINK_LIVES} ♥ · 閃回 ${game.flashbacks} 次`
      : isBlitz
        ? `清盤 ${game.boardsCleared} · 最高 ${game.maxCombo} 連擊 · ${game.mistakes} 失誤`
        : isPeak
          ? `${dailyDay ? `☀ 今日同盤 ${dailyDay} · ` : ''}${game.mistakes} 次誤點`
          : isFuse
            ? `已拆 ${game.defused} 彈 · 最高 ${game.maxCombo} 連擊 · 剩餘 ${game.lives}/${FUSE_LIVES} ♥`
            : isSonar
              ? `累計探測 ${game.probes} 步 · 本關 ${game.roundProbes} 步`
              : isContagion
                ? `已築 ${game.wallsBuilt} 牆 · 感染 ${game.infected.size}/${CONTAGION_BREACH_LIMIT} · ${game.mistakes} 失誤`
                : `${game.mistakes} 次失誤`;
  const finished = game.status === 'finished';
  const isSnake = isSnakeMode(game.mode);
  const isChroma = isChromaMode(game.mode);
  const painted = isMemoryFog ? game.paintedCount() : 0;
  const blitzMult = isBlitz ? blitzMultiplier(game.combo) : 1;
  const blitzRem = isBlitz ? game.remainingTime() : 0;
  const fuseMult = isFuse ? fuseMultiplier(game.combo) : 1;
  const progress = isBlitz ? Math.min(1, blitzRem / BLITZ_DURATION_MS) : isPeak ? game.path.length / 60 : isFuse ? (finished ? 1 : (game.defused % FUSE_FLIP_STEP) / FUSE_FLIP_STEP) : isBlink ? game.wavesCleared / BLINK_WAVES.length : isContagion ? game.stagesCleared / CONTAGION_STAGES : finished && !isMemoryFog ? 1 : game.mode === 'order' ? (game.next - 1) / 60 : game.mode === 'extreme' ? (game.round - 1) / EXTREME_ROUNDS : isAnomaly ? (game.round - 1) / ANOMALY_ROUNDS : isSonar ? (game.round - 1) / SONAR_ROUNDS : isCluster ? (game.round - 1) / CLUSTER_ROUNDS : isSumLink ? game.pairsCleared / SUMLINK_TARGET_PAIRS : isSnake ? game.path.length / SNAKE_LENGTH : isChroma ? game.completed.size / CHROMA_LENGTH : isMemoryFog ? painted / 60 : 0;
  const fill = $('#progress-fill');
  fill.style.width = `${Math.max(0, progress * 100)}%`;
  fill.classList.toggle('fever', (isBlitz && blitzMult === 5) || (isFuse && fuseMult === 4));
  fill.classList.toggle('urgent', (isBlitz && game.status === 'playing' && blitzRem <= 10000) || (isFuse && game.status === 'playing' && game.lives === 1) || (isContagion && game.status === 'playing' && game.infected.size >= CONTAGION_BREACH_LIMIT - 6));
  $('.board-wrap')?.classList.toggle('is-fever', !finished && ((isBlitz && blitzMult >= 3) || (isFuse && fuseMult >= 3) || (game.mode === 'order' && (game.combo || 0) >= 8)));
  $('#progress-label').textContent = game.mode === 'order' ? `${game.next - 1} / 60` : game.mode === 'extreme' ? `第 ${game.round} / ${EXTREME_ROUNDS} 關` : isAnomaly ? `第 ${game.round} / ${ANOMALY_ROUNDS} 題` : isSonar ? `第 ${game.round} / ${SONAR_ROUNDS} 關 · ${game.probes} 步` : isCluster ? `第 ${game.round} / ${CLUSTER_ROUNDS} 題` : isSumLink ? `${game.pairsCleared} / ${SUMLINK_TARGET_PAIRS} 組` : isContagion ? (finished && game.stagesCleared === CONTAGION_STAGES ? '3 波全數封鎖！' : `第 ${game.round} / ${CONTAGION_STAGES} 波 · 感染 ${game.infected.size}/${CONTAGION_BREACH_LIMIT}`) : isSnake ? `${game.path.length} / ${SNAKE_LENGTH}` : isChroma ? `${game.completed.size} / ${CHROMA_LENGTH}` : isMemoryFog ? `${painted} / 60` : isBlink ? (finished && game.wavesCleared === BLINK_WAVES.length ? '神探全破 5 / 5' : `第 ${game.wave} / ${BLINK_WAVES.length} 波 · ${game.activeCells.size} 格`) : isBlitz ? `${game.blitzPoints.toLocaleString()} 分 · x${blitzMult}${blitzMult === 5 ? ' FEVER' : ''} · 連擊 ${game.combo}` : isPeak ? `已攀登 ${game.path.length} 格` : isFuse ? `${game.fuseScore.toLocaleString()} 分 · 已拆 ${game.defused} 彈 · x${fuseMult}` : finished ? '配對完成' : '配對搜尋中';
  const progressTrack = $('.progress-track');
  const maximum = game.mode === 'order' || isMemoryFog || isPeak ? 60 : game.mode === 'extreme' ? EXTREME_ROUNDS : isAnomaly ? ANOMALY_ROUNDS : isSonar ? SONAR_ROUNDS : isCluster ? CLUSTER_ROUNDS : isSumLink ? SUMLINK_TARGET_PAIRS : isContagion ? CONTAGION_STAGES : isSnake ? SNAKE_LENGTH : isChroma ? CHROMA_LENGTH : isFuse ? FUSE_FLIP_STEP : isBlink ? BLINK_WAVES.length : 100;
  progressTrack.setAttribute('aria-valuemax', maximum);
  progressTrack.setAttribute('aria-valuenow', Math.round(progress * maximum));
  progressTrack.setAttribute('aria-valuetext', $('#progress-label').textContent);
  const task = $('#task');
  task.className = `task ${game.mode}`;
  task.style.removeProperty('--chroma-bg');
  task.style.removeProperty('--chroma-ink');
  task.style.removeProperty('--chroma-border');
  if (game.mode === 'order') {
    const next = String(Math.min(60, game.next));
    if (task.querySelector('strong')?.textContent !== next) task.replaceChildren(text('span', '下一個'), text('strong', next));
  } else if (isSnake) {
    const next = String(Math.min(SNAKE_LENGTH, game.next));
    const prompt = game.path.length === 0 ? '選擇起點' : '相鄰下一個';
    if (finished) task.textContent = '彩帶接龍完成';
    else if (task.querySelector('strong')?.textContent !== next || task.querySelector('span')?.textContent !== prompt) {
      task.replaceChildren(text('span', prompt), text('strong', next));
    }
  } else if (isChroma) {
    if (finished) {
      task.textContent = '色彩淨化完成';
    } else {
      const targetKey = game.expectedColor();
      const info = CHROMA_COLORS[targetKey];
      const next = String(Math.min(CHROMA_LENGTH, game.next));
      task.style.setProperty('--chroma-bg', info.badgeBg);
      task.style.setProperty('--chroma-ink', info.badgeInk);
      task.style.setProperty('--chroma-border', info.stroke);
      const swatch = text('span', info.symbol, 'chroma-swatch');
      swatch.style.setProperty('--swatch-fill', info.fill);
      swatch.style.setProperty('--swatch-stroke', info.stroke);
      swatch.style.setProperty('--swatch-ink', info.badgeInk);
      swatch.setAttribute('aria-hidden', 'true');
      const nodes = [swatch, text('span', game.mode === 'chroma_single' ? `只點 ${info.short}` : info.short), text('strong', next)];
      if (game.mode === 'chroma_cycle') {
        const dots = text('span', '', 'chroma-cycle-dots');
        dots.setAttribute('aria-hidden', 'true');
        for (const key of CHROMA_ORDER) {
          const dot = document.createElement('i');
          dot.style.setProperty('--dot-fill', CHROMA_COLORS[key].fill);
          dot.style.setProperty('--dot-stroke', CHROMA_COLORS[key].stroke);
          if (key === targetKey) dot.className = 'active';
          dots.append(dot);
        }
        nodes.push(dots);
      }
      task.replaceChildren(...nodes);
    }
  } else if (isMemoryFog) {
    const hearts = text('span', '', 'fog-hearts');
    hearts.setAttribute('aria-label', `剩餘 ${game.lives} 顆愛心`);
    for (let h = 0; h < MEMORY_FOG_LIVES; h++) hearts.append(heartSvg(h < game.lives));
    const nodes = [hearts];
    if (finished) {
      nodes.push(text('span', game.completed.size === 60 ? '完美大師通關！' : `止步第 ${game.wave} 波`));
    } else if (game.phase === 'memorize') {
      nodes.push(text('span', `第 ${game.wave} 波 · 記住 ${game.waveCells.length} 格`));
      if (game.status === 'playing') {
        const bar = text('span', '', 'memorize-bar');
        bar.style.animationDuration = `${Math.max(100, Math.round(game.memorizeRemaining))}ms`;
        nodes.push(bar);
      }
    } else if (game.phase === 'reveal') {
      nodes.push(text('span', '失誤 −1 ♥ · 查看位置'));
    } else {
      nodes.push(text('span', `第 ${game.wave} 波 · 點`), text('strong', String(game.waveStep + 1)));
    }
    task.replaceChildren(...nodes);
  } else if (isBlink) {
    task.classList.toggle('flashback', game.flashbackActive);
    const hearts = text('span', '', 'fog-hearts');
    hearts.setAttribute('aria-label', `剩餘 ${game.lives} 次失誤額度`);
    for (let h = 0; h < BLINK_LIVES; h++) hearts.append(heartSvg(h < game.lives));
    const fmt = v => String(v).replace('-', '−');
    const nodes = [hearts];
    if (game.phase === 'study') {
      nodes.push(text('span', `記住這 ${game.activeCells.size} 格`));
      if (game.status === 'playing') {
        const bar = text('span', '', 'memorize-bar');
        bar.style.animationDuration = `${Math.max(100, Math.round(game.studyRemaining))}ms`;
        nodes.push(bar);
      }
    } else if (game.phase === 'blink') {
      nodes.push(text('span', '眨眼變異中…'));
    } else if (game.flashbackActive) {
      nodes.push(text('span', '記憶閃回中（原盤面）'));
    } else if (game.phase === 'solved') {
      nodes.push(text('span', `破案！${fmt(game.morphBefore)} → ${fmt(game.morphAfter)}`));
    } else if (game.phase === 'reveal') {
      nodes.push(text('span', `答案：${fmt(game.morphBefore)} → ${fmt(game.morphAfter)}`));
    } else {
      nodes.push(text('span', '找出唯一變異數字'));
    }
    task.replaceChildren(...nodes);
  } else if (isAnomaly) {
    if (finished) task.textContent = `${ANOMALY_ROUNDS} 題異類全數破獲`;
    else task.replaceChildren(text('span', '找'), text('strong', game.anomalyPrompt), text('span', '59:1', 'anomaly-tag'));
  } else if (isSonar) {
    if (finished) task.textContent = `5 關秘寶全數定位 · ${game.probes} 步`;
    else {
      const shiftHint = game.round >= SONAR_SHIFT_START_ROUND ? `潛行剩 ${SONAR_SHIFT_STEP - game.sonarSinceShift} 步` : `僅留 3 格殘影`;
      task.replaceChildren(text('span', `第 ${game.round}/${SONAR_ROUNDS} 關`), text('strong', '點擊發射聲納'), text('span', shiftHint, 'anomaly-tag'));
    }
  } else if (isCluster) {
    if (finished) task.textContent = `${CLUSTER_ROUNDS} 題最大色塊全破`;
    else task.replaceChildren(text('span', `第 ${game.round}/${CLUSTER_ROUNDS} 題`), text('strong', '點最大同色連通塊'), text('span', game.round >= 5 ? '5 色 · 差 1 格' : game.round >= 4 ? '差 1 格' : '4 色', 'anomaly-tag'));
  } else if (isSumLink) {
    if (finished) task.textContent = `${SUMLINK_TARGET_PAIRS} 組相鄰湊數完成`;
    else if (game.selected !== null) {
      task.replaceChildren(text('span', `已選 ${game.values[game.selected]} · 點相鄰格湊出`), text('strong', String(game.sumTarget)));
    } else {
      task.replaceChildren(text('span', '相鄰兩格相加等於'), text('strong', String(game.sumTarget)));
    }
  } else if (isContagion) {
    task.classList.toggle('is-min', game.contagionRule === 'min');
    if (finished) {
      task.textContent = game.stagesCleared === CONTAGION_STAGES ? `3 波全封鎖 · 築 ${game.wallsBuilt} 牆` : `防線失守 · 封鎖 ${game.stagesCleared}/${CONTAGION_STAGES} 波`;
    } else {
      const frontierCount = game.contagionFrontier().length;
      const barWrap = text('span', '', 'contagion-meter');
      const barFill = text('i', '');
      barFill.id = 'contagion-spread-fill';
      barFill.style.width = `${Math.round(game.contagionSpreadRatio() * 100)}%`;
      barWrap.append(barFill);
      const ruleLabel = game.contagionRule === 'min' ? '最小數字 ▼' : '最大數字 ▲';
      task.replaceChildren(text('span', '點紅區邊界'), text('strong', ruleLabel), text('span', `缺口 ${frontierCount}`, 'fuse-count'), barWrap);
    }
  } else if (isBlitz) {
    task.classList.toggle('fever', blitzMult === 5);
    if (finished) {
      task.textContent = `時間到 · ${game.blitzPoints.toLocaleString()} 分`;
    } else if (game.task) {
      const nodes = [
        text('span', blitzMult === 5 ? 'x5 FEVER' : `x${blitzMult}`, 'blitz-mult'),
        text('span', game.task.label)
      ];
      if (game.task.count > 1) nodes.push(text('span', `${game.taskProgress}/${game.task.count}`, 'blitz-count'));
      task.replaceChildren(...nodes);
    }
  } else if (isPeak) {
    if (finished) {
      task.textContent = game.path.length === game.optimalLength ? `★ 極限神路徑 · ${game.path.length} 格！` : `攀峰止步 · ${game.path.length} 格`;
    } else {
      const headVal = String(game.values[game.path[game.path.length - 1]]).replace('-', '−');
      const nextCount = game.peakNextMoves().length;
      task.replaceChildren(text('span', '目前'), text('strong', headVal), text('span', `可走 ${nextCount} 格`, 'peak-moves'));
    }
  } else if (isFuse) {
    task.classList.toggle('max', game.fuseRule === 'max');
    const hearts = text('span', '', 'fog-hearts');
    hearts.setAttribute('aria-label', `剩餘 ${game.lives} 顆愛心`);
    for (let h = 0; h < FUSE_LIVES; h++) hearts.append(heartSvg(h < game.lives));
    if (finished) {
      task.replaceChildren(hearts, text('span', `排爆結束 · ${game.fuseScore.toLocaleString()} 分`));
    } else {
      const ruleText = game.fuseRule === 'max' ? '拆最大 ▲' : '拆最小 ▼';
      task.replaceChildren(hearts, text('span', ruleText, 'fuse-rule'), text('span', `燃燒 ${game.fuses.size} 格`, 'fuse-count'));
    }
  }
  else if (game.mode === 'extreme') { task.textContent = game.direction === 'max' ? '找最大值 ▲' : '找最小值 ▼'; task.classList.add(game.direction); }
  else task.textContent = finished ? '配對完成' : game.selected === null ? '找出相同的兩格' : `已選 ${String(game.values[game.selected]).replace('-', '−')} · 再找相同數字`;
  const undoButton = $('#undo-button');
  if (undoButton) {
    undoButton.hidden = !isSnake;
    undoButton.disabled = !isSnake || game.status !== 'playing' || game.path.length === 0;
  }
  const flashbackButton = $('#flashback-button');
  if (flashbackButton) {
    flashbackButton.hidden = !isBlink;
    flashbackButton.disabled = !isBlink || game.status !== 'playing' || game.phase !== 'hunt' || game.flashbackActive;
  }
  const metaBrand = $('#meta-brand');
  if (metaBrand) metaBrand.hidden = isBlink;
  tick();
}
function flashErrorCells(ids) {
  for (const id of ids) {
    const group = cellGroup(id);
    const label = cellLabel(id);
    if (!group) continue;
    clearTimeout(group.errorTimeout);
    group.classList.add('error');
    label?.classList.add('error');
    group.errorTimeout = setTimeout(() => {
      group.classList.remove('error');
      label?.classList.remove('error');
    }, 450);
  }
}
function tick() {
  if (timerFrame !== null) cancelAnimationFrame(timerFrame);
  timerFrame = null;
  if (duelSession) {
    if (timerEl?.classList.contains('urgent')) timerEl.classList.remove('urgent');
    const room = duelSession.room;
    if (room?.status === 'playing' && room.startedAt) {
      const value = formatTime(Math.max(0, Date.now() - room.startedAt));
      if (timerEl && timerEl.textContent !== value) timerEl.textContent = value;
      if (!document.hidden) timerFrame = requestAnimationFrame(tick);
    }
    return;
  }
  if (!game) {
    if (timerEl?.classList.contains('urgent')) timerEl.classList.remove('urgent');
    return;
  }
  if (isBlitzMode(game.mode)) {
    if (game.checkTimeout()) {
      updateBoard(); updateHUD();
      finishRun(generation, { timeout: true });
      return;
    }
    const rem = game.remainingTime();
    const value = formatTime(rem);
    const urgent = game.status === 'playing' && rem <= 10000;
    if (timerEl) {
      if (timerEl.textContent !== value) timerEl.textContent = value;
      if (timerEl.classList.contains('urgent') !== urgent) timerEl.classList.toggle('urgent', urgent);
    }
    if (progressFillEl) {
      const width = `${Math.max(0, Math.min(100, rem / BLITZ_DURATION_MS * 100)).toFixed(1)}%`;
      if (width !== lastBlitzWidth) { progressFillEl.style.width = width; lastBlitzWidth = width; }
      if (progressFillEl.classList.contains('urgent') !== urgent) progressFillEl.classList.toggle('urgent', urgent);
    }
  } else if (isFuseMode(game.mode)) {
    if (timerEl?.classList.contains('urgent')) timerEl.classList.remove('urgent');
    if (game.status === 'playing') {
      const step = game.stepFuse();
      if (step.cooledIds.length) {
        for (const id of step.cooledIds) cellLabel(id)?.setAttribute('font-size', fontSize(game.values[id], cells[id]));
      }
      if (step.explodedIds.length) {
        sound(false);
        if (saved.vibration) navigator.vibrate?.(45);
        flashErrorCells(step.explodedIds);
        if (!step.finished) banner(`引信燒盡 −1 ♥（剩餘 ${game.lives} 顆愛心）`, '別分心，優先拆除臨界引信！', true);
      }
      if (step.finished) {
        updateBoard(); updateHUD();
        finishRun(generation, { explodedIds: step.explodedIds, burnout: true });
        return;
      }
      if (step.changed) {
        updateBoard(); updateHUD();
      } else {
        const nowMs = game.time();
        for (const [id, fuse] of game.fuses.entries()) {
          const ratio = game.fuseRemainingRatio(id, nowMs);
          const urgent = ratio * fuse.durationMs <= 2500;
          const ring = fuseRingEls.get(id);
          if (ring) {
            const offset = ((1 - ratio) * 100).toFixed(2);
            if (ring.getAttribute('stroke-dashoffset') !== offset) ring.setAttribute('stroke-dashoffset', offset);
            if (ring.classList.contains('urgent') !== urgent) ring.classList.toggle('urgent', urgent);
          }
          const group = boardCellEls[id];
          const label = boardLabelEls[id];
          if (group && group.classList.contains('fuse-urgent') !== urgent) {
            group.classList.toggle('fuse-lit', !urgent);
            group.classList.toggle('fuse-urgent', urgent);
          }
          if (label && label.classList.contains('fuse-urgent') !== urgent) {
            label.classList.toggle('fuse-lit', !urgent);
            label.classList.toggle('fuse-urgent', urgent);
          }
        }
      }
    }
    const value = formatTime(game.time());
    if (timerEl && timerEl.textContent !== value) timerEl.textContent = value;
  } else if (isContagionMode(game.mode)) {
    const token = generation;
    if (game.status === 'playing') {
      const step = game.stepContagion();
      if (step.spreadId >= 0) {
        sound(false);
        if (saved.vibration) navigator.vibrate?.(25);
        flashErrorCells([step.spreadId]);
      }
      if (step.breached) {
        updateBoard(); updateHUD();
        finishRun(token, { breached: true, spreadId: step.spreadId });
        return;
      }
      if (step.contained) {
        updateBoard(); updateHUD();
        if (game.status === 'finished') {
          finishRun(token, { masterClear: true, stagesCleared: game.stagesCleared, wallsBuilt: game.wallsBuilt });
        } else {
          banner(`第 ${game.round} 波病毒已徹底封鎖！`, '下一波將加速擴散！', true, true, 'accent');
          setTimeout(() => {
            if (token !== generation) return;
            game.nextRound(); prepareBoard();
            if (document.hidden) pauseGame();
            else tick();
          }, 650);
        }
        return;
      }
      if (step.changed) {
        updateBoard(); updateHUD();
      } else {
        const bar = $('#contagion-spread-fill');
        if (bar) bar.style.width = `${(game.contagionSpreadRatio() * 100).toFixed(1)}%`;
      }
    }
    const urgent = game.status === 'playing' && game.infected.size >= CONTAGION_BREACH_LIMIT - 6;
    if (timerEl?.classList.contains('urgent') !== urgent) timerEl?.classList.toggle('urgent', urgent);
    const value = formatTime(game.time() + game.penalty);
    if (timerEl && timerEl.textContent !== value) timerEl.textContent = value;
  } else {
    if (timerEl?.classList.contains('urgent')) timerEl.classList.remove('urgent');
    const value = formatTime(game.time() + game.penalty);
    if (timerEl && timerEl.textContent !== value) timerEl.textContent = value;
  }
  if (game.status === 'playing' && !document.hidden) timerFrame = requestAnimationFrame(tick);
}
function prepareBoard() {
  if (game.mode === 'pair') separatePair(game.values, cells);
  renderBoard(); updateHUD();
}
function startGame(mode, isDaily = false) {
  clearMemorizeTimer();
  clearBlinkTimers();
  clearSavedActiveRun();
  disarmRestartButton();
  pendingPauseResume = null;
  const dailyPeak = Boolean(isDaily && isPeakMode(mode));
  if (dailyPeak) refreshDaily();
  returningToResult = false;
  returnToPause = false;
  generation++;
  $('#modal').close();
  $('#play').classList.remove('is-duel');
  $('#duel-tug').hidden = true;
  $('#pause-button').classList.remove('duel-leave-btn');
  $('#pause-button').textContent = 'Ⅱ';
  $('#pause-button').setAttribute('aria-label', '暫停遊戲');
  shape = dailyPeak ? daily.peakShape : (isShapeUnlocked(shape, saved.unlockedShapes) ? shape : 'butterfly');
  syncShapeUI(dailyPeak);
  dailyDay = dailyPeak ? daily.day : null;
  cells = geometry(shape);
  currentAdjacency = adjacency(shape);
  game = new Game(mode, dailyPeak ? seededRandom(`daily-v1-${daily.day}-peak`) : Math.random, () => performance.now(), { adjacency: currentAdjacency, centerOrder: centerOrder(shape) });
  lastResult = null;
  resultRank = null;
  $('#lobby').hidden = true;
  $('#play').hidden = false;
  $('#penalty').textContent = '';
  prepareBoard();
  banner(baseBanner(), MODES[mode].name);
  countdown();
}
function countdown() {
  const token = ++generation;
  game.status = 'ready';
  updateBoard();
  $('#board-cover').hidden = false;
  $('#cover-label').textContent = MODES[game.mode].name + '\n' + (game.mode === 'order' ? '依序找出 1 → 60' : game.mode === 'extreme' ? '找出' + (game.direction === 'max' ? '最大值 ▲' : '最小值 ▼') : game.mode === 'snake' ? '3 個起點 1 含假分支 · 接龍至 30' : game.mode === 'snake_hard' ? '2 圈視野迷霧 · 找出真起點接龍至 30' : game.mode === 'chroma_single' ? `只點擊 ${CHROMA_COLORS[game.targetColor].name}格 的 1 → 20` : game.mode === 'chroma_cycle' ? '依 藍 1 → 粉 2 → 黃 3 輪轉至 20' : game.mode === 'memory_fog' ? '亮 2.2 秒後化霧盲點 · 8 波填滿 60 格' : game.mode === 'blink' ? `觀察 ${(blinkStudyMs(1) / 1000).toFixed(1)} 秒 · 閃過 0.3 秒後抓出唯一變異格` : game.mode === 'anomaly' ? `${ANOMALY_ROUNDS} 道隨機 59:1 異類快刷 · 找出唯一破例數字` : game.mode === 'blitz' ? '限時 60 秒狂刷隨機微任務 · 連擊衝高分' : game.mode === 'peak' ? (dailyDay ? `今日全球同盤 ${dailyDay} · 只走嚴格更大的相鄰格` : '從最低數值出發 · 只走嚴格更大的相鄰格') : game.mode === 'fuse' ? '3–6 個燃燒引信同時倒數 · 專點最小（每 10 彈換最大）' : '找出唯一相同的兩個數字');
  let count = 3;
  const cover = $('#board-cover');
  const finishCountdown = () => {
    if (generation !== token || !game || game.status !== 'ready') return;
    game.start();
    cover.hidden = true;
    cover.onclick = null;
    updateBoard(); updateHUD();
    if (document.hidden) pauseGame();
    else { scheduleMemorize(); scheduleBlinkPhase(); }
  };
  cover.onclick = () => {
    if (generation !== token || game?.status !== 'ready') return;
    finishCountdown();
  };
  const next = () => {
    if (generation !== token) return;
    if (count === 0) {
      finishCountdown();
      return;
    }
    $('#countdown').replaceChildren(text('span', count--));
    sound(true, 3 - count);
    setTimeout(next, 1000);
  };
  next();
}
function showPenaltyBadge(penaltyMs) {
  const penalty = text('span', `+${(penaltyMs / 1000).toFixed(2)}s`);
  $('#penalty').replaceChildren(penalty);
  setTimeout(() => penalty.remove(), 900);
}
function showTimeDelta(deltaMs) {
  const positive = deltaMs > 0;
  const label = `${positive ? '+' : '−'}${(Math.abs(deltaMs) / 1000).toFixed(1)}s`;
  const badge = text('span', label, positive ? 'bonus' : '');
  $('#penalty').replaceChildren(badge);
  setTimeout(() => badge.remove(), 900);
}
function finishRun(token, outcome = {}) {
  if (!game || lastResult) return;
  clearMemorizeTimer();
  clearBlinkTimers();
  clearSavedActiveRun();
  disarmRestartButton();
  $('.board-wrap')?.classList.remove('is-fever');
  lastResult = game.result(shape, dailyDay);
  resultSaved = record(lastResult);
  lastReward = settleRunRewards(saved, lastResult, { day: daily.day, pb: resultSaved.pb, hadPreviousBest: resultSaved.hadPreviousBest });
  if (lastReward.total > 0) {
    persist();
    cloud.syncCollection?.(saved).catch(() => {});
  }
  updateCollectionBar();
  if (!resultSaved.durable) toast('此瀏覽器無法保存紀錄。本局暫存於此頁面，離開前請分享戰績圖。');
  const fmt = v => String(v).replace('-', '−');
  banner(
    isBlinkMode(game.mode) ? (outcome.masterClear ? '神探全破！眼力滿分！' : '眨眼真相揭曉！') : isFuseMode(game.mode) ? '引信排爆結算完成！' : isPeakMode(game.mode) ? (outcome.perfect ? '登峰造極！達成當盤極限！' : '攀峰路徑完成！') : isBlitzMode(game.mode) ? '時間到！狂潮結算！' : isSonarMode(game.mode) ? '5 關秘寶全數定位！' : isContagionMode(game.mode) ? (outcome.breached ? '防線失守！病毒突破 30 格。' : '全數封鎖！病毒無路可逃！') : outcome.masterClear ? '迷霧大師！60 格全破！' : outcome.failed ? '迷霧散去，留下你的色彩。' : '專注完成，每一格都發光！',
    isBlinkMode(game.mode) ? (outcome.masterClear ? `5 波全破！最終變異 ${fmt(outcome.beforeVal)} → ${fmt(outcome.afterVal)}。` : `答案：${fmt(outcome.beforeVal)} → ${fmt(outcome.afterVal)}（通過 ${lastResult.wavesCleared}/${BLINK_WAVES.length} 波）。`) : isFuseMode(game.mode) ? `排爆結束 · 總分 ${lastResult.fuseScore.toLocaleString()} 分 · 成功拆彈 ${lastResult.defused} 顆！` : isPeakMode(game.mode) ? (outcome.perfect ? `達成當盤理論極限 ${lastResult.pathLength} / ${lastResult.optimalLength} 格！` : `本局攀登 ${lastResult.pathLength} 格（當盤理論極限 ${lastResult.optimalLength} 格）！`) : isBlitzMode(game.mode) ? `狂潮結束 · 總分 ${lastResult.blitzPoints.toLocaleString()} 分 · 最高 ${lastResult.maxCombo} 連擊！` : isSonarMode(game.mode) ? `共使用 ${lastResult.probes} 步定位 5 顆秘寶 · 耗時 ${(lastResult.rawMs / 1000).toFixed(2)}s！` : isContagionMode(game.mode) ? (outcome.breached ? `成功封鎖 ${lastResult.stagesCleared}/${CONTAGION_STAGES} 波 · 共築起 ${lastResult.wallsBuilt} 格藍色防線。` : `3 波完美封鎖 · 共築起 ${lastResult.wallsBuilt} 格防線！`) : outcome.masterClear ? '8 波全破，60 格迷霧繪畫完美綻放！' : outcome.failed ? `愛心耗盡 · 累計彩繪 ${lastResult.clearedCells} / 60 格。` : '每一格，都是專注留下的顏色。'
  );
  setTimeout(() => { if (token === generation) showResult(); }, outcome.failed || outcome.breached ? 950 : isBlinkMode(game.mode) ? 750 : 450);
  syncRun(lastResult);
}
function applyOutcome(outcome) {
  if (outcome.type === 'ignored') return;
  if (outcome.type === 'board-clear') renderBoard();
  else updateBoard();
  updateHUD();
  if (outcome.type === 'select') {
    const selected = cellGroup(game.selected ?? 0);
    if (selected) {
      clearTimeout(selected.errorTimeout);
      selected.classList.remove('error');
      cellLabel(Number(selected.dataset.index))?.classList.remove('error');
    }
    return;
  }
  const negative = outcome.type === 'error' || outcome.type === 'backtrack' || outcome.type === 'wave-fail' || outcome.failed || outcome.breached || outcome.error || outcome.wrongOrder || outcome.reason === 'burnout';
  sound(!negative);
  const token = generation;
  if (outcome.type !== 'board-clear') {
    for (const id of outcome.ids) {
      const group = cellGroup(id);
      const label = cellLabel(id);
      if (!group) continue;
      clearTimeout(group.errorTimeout);
      group.classList.remove('error');
      label?.classList.remove('error');
      if (outcome.type === 'error' || outcome.type === 'wave-fail' || outcome.failed || outcome.error || outcome.wrongOrder) {
        group.classList.add('error');
        label?.classList.add('error');
        pulseBoardError();
        if (outcome.penalty) spawnBoardFloat(id, isBlitzMode(game.mode) ? `−${outcome.penalty / 1000}s` : `+${outcome.penalty / 1000}s`, 'error');
        else if (isFuseMode(game.mode) || isBlinkMode(game.mode) || isMemoryFogMode(game.mode)) spawnBoardFloat(id, '−1 ♥', 'error');
        group.errorTimeout = setTimeout(() => {
          group.classList.remove('error');
          label?.classList.remove('error');
        }, 450);
      } else if (outcome.type !== 'backtrack') {
        const pigment = group.querySelector('polygon').cloneNode();
        pigment.setAttribute('class', 'paint-ripple');
        const animClass = isChromaMode(game.mode) ? 'bleaching' : 'painting';
        group.classList.add(animClass, 'hit-pop');
        group.append(pigment);
        if (outcome.clutch) spawnBoardFloat(id, `極限 +${outcome.gained}`, 'accent');
        else if (isBlitzMode(game.mode) && outcome.gained) spawnBoardFloat(id, outcome.timeBonus ? `FEVER +${outcome.gained}` : `+${outcome.gained}`, outcome.timeBonus ? 'accent' : 'hit');
        else if (isFuseMode(game.mode) && outcome.gained) spawnBoardFloat(id, `+${outcome.gained}`, outcome.ruleFlipped ? 'accent' : 'hit');
        else if (game.combo && game.combo >= 5 && game.combo % 5 === 0) spawnBoardFloat(id, `連擊 x${game.combo}`, 'accent');
        setTimeout(() => {
          pigment.remove();
          group.classList.remove(animClass, 'hit-pop');
        }, 240);
      }
    }
  }
  if (outcome.type === 'error') {
    if (saved.vibration) navigator.vibrate?.(30);
    if (isBlitzMode(game.mode)) {
      showTimeDelta(-outcome.penalty);
      banner('點錯扣 3 秒 · 倍率歸零', '穩住節奏，重新累積連擊！', true, true, 'error');
    } else if (isPeakMode(game.mode)) {
      const headVal = String(game.values[game.path[game.path.length - 1]]).replace('-', '−');
      if (outcome.reason === 'not-greater') {
        banner(`必須嚴格大於 ${headVal}`, '下一格數值必須嚴格大於目前所在晶格。', true, true, 'error');
      } else {
        banner('請點共享邊界的相鄰晶格', '只能往與目前位置相連的鄰格前進。', true, true, 'error');
      }
    } else if (isFuseMode(game.mode)) {
      const targetStr = String(outcome.targetValue).replace('-', '−');
      banner(`順序錯誤 −1 ♥（剩餘 ${outcome.lives} 顆愛心）`, `目前應優先拆除${game.fuseRule === 'max' ? '最大' : '最小'}燃燒格 ${targetStr}！`, true, true, 'error');
    } else if (isBlinkMode(game.mode)) {
      banner(`找錯了 −1 ♥（剩餘 ${outcome.lives} 次額度）`, '可按住底部「記憶閃回」偷看原盤面 2 秒（+1.5s）。', true, true, 'error');
    } else {
      showPenaltyBadge(outcome.penalty);
      if (isSnakeMode(game.mode) && outcome.reason === 'need-start') {
        banner(`請先選擇起點 1（+${outcome.penalty / 1000} 秒）`, '盤面有 3 個起點 1，只有一個能通往 30。', true, true, 'error');
      } else if (isSnakeMode(game.mode) && outcome.reason === 'not-adjacent') {
        banner(`請點相鄰晶格（+${outcome.penalty / 1000} 秒）`, '只能往共享邊界的鄰格移動。', true, true, 'error');
      } else if (isChromaMode(game.mode) && outcome.reason === 'wrong-color') {
        banner(`顏色不符（+${outcome.penalty / 1000} 秒）`, '專注目標色，忽略其他顏色誘餌。', true, true, 'error');
      } else if (isAnomalyMode(game.mode)) {
        banner(`點錯加 ${outcome.penalty / 1000} 秒`, game.anomalyHint, true, true, 'error');
      } else if (isClusterMode(game.mode)) {
        banner(`這塊只有 ${outcome.tappedSize} 格（+${outcome.penalty / 1000} 秒）`, '找格數最多的同色連通島嶼！', true, true, 'error');
      } else if (isSumLinkMode(game.mode)) {
        banner(outcome.reason === 'not-adjacent' ? `兩格未相鄰（+${outcome.penalty / 1000} 秒）` : `總和 ${outcome.sum} ≠ ${outcome.target}（+${outcome.penalty / 1000} 秒）`, '請點 2 格共享邊界的相鄰晶格！', true, true, 'error');
      } else if (isContagionMode(game.mode)) {
        const ruleName = outcome.contagionRule === 'min' ? '最小數字' : '最大數字';
        banner(outcome.reason === 'not-frontier' ? `請點紅區邊界格（+${outcome.penalty / 1000} 秒）` : `非邊界${ruleName}（+${outcome.penalty / 1000} 秒）`, `必須點擊紅區相鄰邊界中「${ruleName}」築牆！`, true, true, 'error');
      } else {
        banner(`點錯加 ${outcome.penalty / 1000} 秒`, '深呼吸，讓視線重新出發。', true, true, 'error');
      }
    }
  } else if (outcome.type === 'backtrack') {
    if (saved.vibration) navigator.vibrate?.(20);
    showPenaltyBadge(outcome.penalty);
    if (game.path.length === 0) {
      banner(`已退回起點選擇（+${outcome.penalty / 1000} 秒）`, '改選另一個起點 1 再出發。', true);
    } else {
      banner(`倒退 ${outcome.steps} 步（+${outcome.penalty / 1000} 秒）`, '換個方向，避開死路。', true);
    }
  } else if (outcome.type === 'board-clear') {
    showTimeDelta(outcome.timeBonus);
    banner(`全盤清空！+${outcome.timeBonus / 1000} 秒 · +1,000 分`, '全新 60 格已刷新，繼續衝刺高分！', true);
  } else if (outcome.type === 'wave') {
    if (isBlinkMode(game.mode)) {
      const fmt = v => String(v).replace('-', '−');
      banner(`Aha! 第 ${outcome.clearedWave} 波破案（${fmt(outcome.beforeVal)} → ${fmt(outcome.afterVal)}）`, `下一波擴張至 ${BLINK_WAVES[game.wave]} 格！`, true);
      setTimeout(() => {
        if (token !== generation) return;
        game.nextWave(); updateBoard(); updateHUD();
        if (document.hidden) pauseGame();
        else scheduleBlinkPhase();
      }, 850);
    } else {
      banner(`第 ${outcome.clearedWave} 波完成！`, `已永久彩繪 ${game.completed.size} / 60 格，準備迎接下一波。`, true);
      setTimeout(() => {
        if (token !== generation) return;
        game.nextWave(); updateBoard(); updateHUD();
        if (document.hidden) pauseGame();
        else scheduleMemorize();
      }, 650);
    }
  } else if (outcome.type === 'wave-fail') {
    if (saved.vibration) navigator.vibrate?.(40);
    banner(`失誤 −1 ♥（剩餘 ${outcome.lives} 顆愛心）`, '記住漏點位置，本波重新出題！', true);
    setTimeout(() => {
      if (token !== generation) return;
      game.nextWave(); updateBoard(); updateHUD();
      if (document.hidden) pauseGame();
      else scheduleMemorize();
    }, 900);
  } else if (outcome.type === 'probe') {
    if (outcome.shifted) {
      if (saved.vibration) navigator.vibrate?.(35);
      banner('秘寶沿鄰邊潛行逃竄！舊聲納已清空！', '把握 4 步內精準鎖定秘寶新位置！', true, true, 'accent');
    } else {
      banner(outcome.dist === 1 ? '燙手！秘寶就在緊鄰 1 步內！' : `距離秘寶 ${outcome.dist} 步`, '盤面僅保留最近 3 格殘影，靠記憶三角定位！', true, outcome.dist === 1, outcome.dist === 1 ? 'accent' : 'info');
    }
  } else if (outcome.type === 'round') {
    if (isAnomalyMode(game.mode)) {
      banner(`抓到異類 ${String(outcome.foundValue).replace('-', '−')}！（第 ${outcome.round}/${ANOMALY_ROUNDS} 題）`, '下一題換全新規則！', true);
    } else if (isSonarMode(game.mode)) {
      banner(`★ 找到第 ${outcome.round}/${SONAR_ROUNDS} 顆秘寶！（本關 ${outcome.roundProbes} 步）`, '下一顆秘寶已藏入盤面！', true, true, 'accent');
    } else if (isClusterMode(game.mode)) {
      banner(`命中最大色塊 ${outcome.clusterSize} 格！（第 ${outcome.round}/${CLUSTER_ROUNDS} 題）`, '快速切換下一張島嶼圖！', true, true, 'accent');
    } else if (isContagionMode(game.mode)) {
      banner(`第 ${outcome.round}/${CONTAGION_STAGES} 波病毒已徹底封鎖！`, '下一波病毒將加速擴散！', true, true, 'accent');
    }
    setTimeout(() => {
      if (token !== generation) return;
      game.nextRound(); prepareBoard();
      if (document.hidden) pauseGame();
      else if (isContagionMode(game.mode)) tick();
    }, isSonarMode(game.mode) || isContagionMode(game.mode) ? 620 : 450);
  } else if (outcome.type === 'finish') {
    if (outcome.error && isBlitzMode(game.mode)) showTimeDelta(-outcome.penalty);
    finishRun(token, outcome);
  } else if (isBlitzMode(game.mode) && outcome.timeBonus > 0) {
    showTimeDelta(outcome.timeBonus);
    banner(outcome.mult === 5 ? `FEVER x5！連擊 ${game.combo} (+1.5 秒)` : `連擊 ${game.combo} 獎勵 +1.5 秒！`, '火力全開，持續搶分！', true, true, 'accent');
  } else if (isFuseMode(game.mode) && outcome.ruleFlipped) {
    banner(`階段切換！改拆${outcome.fuseRule === 'max' ? '最大 ▲' : '最小 ▼'}`, '場上引信獲得 +2.2 秒緩衝，迅速反轉優先級！', true, true, 'accent');
  } else if (isFuseMode(game.mode) && outcome.clutch) {
    banner(`極限搶救！+${outcome.gained} 分`, '千鈞一髮拆除臨界引信！', true, true, 'accent');
  } else if (isSumLinkMode(game.mode) && outcome.tierUp) {
    banner(outcome.tierUp >= 2 ? '終極升階！高難雙位數湊數！' : '階段升階！雙位數相鄰心算！', '未佔晶格已刷新，迅速辨識相鄰總和！', true, true, 'accent');
  } else if (isContagionMode(game.mode) && outcome.ruleFlipped) {
    banner(`指令反轉！改點邊界${outcome.contagionRule === 'min' ? '最小數字 ▼' : '最大數字 ▲'}`, '已獲 +0.9 秒緩衝，小心負數陷阱！', true, true, 'accent');
  }
}
function clickCell(index) {
  if (duelSession) { clickDuelCell(index); return; }
  if (!game) return;
  const outcome = game.click(index);
  if (outcome.type === 'select') {
    updateBoard(); updateHUD();
    const selected = cellGroup(index);
    if (selected) {
      clearTimeout(selected.errorTimeout);
      selected.classList.remove('error');
      cellLabel(index)?.classList.remove('error');
    }
    return;
  }
  applyOutcome(outcome);
}
function undoSnake() {
  if (!game || !isSnakeMode(game.mode) || game.status !== 'playing') return;
  applyOutcome(game.stepBack());
}
function modal(title, content, canClose = true) {
  stopDuelLobby();
  $('#modal').classList.remove('leaderboard-modal', 'collection-modal', 'duel-modal');
  const area = $('#modal-content');
  area.replaceChildren();
  const head = text('div', '', 'modal-head');
  const heading = text('h2', title); heading.id = 'dialog-title';
  head.append(heading);
  if (canClose) head.append(action('×', () => {
    stopDuelLobby();
    if (pendingPauseResume) {
      const resume = pendingPauseResume;
      pendingPauseResume = null;
      resume();
      return;
    }
    $('#modal').close();
  }, '', '關閉'));
  area.append(head, content);
  $('#modal').setAttribute('aria-labelledby', 'dialog-title');
  $('#modal').dataset.dismissible = String(canClose);
  if (!$('#modal').open) $('#modal').showModal();
}
function action(label, callback, className = 'primary', ariaLabel) {
  const button = text('button', label, className);
  button.type = 'button';
  if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
  button.addEventListener('click', callback);
  return button;
}
function home() {
  if (duelSession) { exitDuel(false); return; }
  clearMemorizeTimer();
  clearBlinkTimers();
  clearSavedActiveRun();
  disarmRestartButton();
  pendingPauseResume = null;
  returningToResult = false;
  returnToPause = false;
  generation++;
  game = null;
  tick();
  $('#modal').close();
  $('#play').classList.remove('is-duel');
  $('.board-wrap')?.classList.remove('is-fever');
  $('#duel-tug').hidden = true;
  if ($('#duel-tactics')) $('#duel-tactics').hidden = true;
  clearDuelFx();
  $('#pause-button').classList.remove('duel-leave-btn');
  $('#pause-button').textContent = 'Ⅱ';
  $('#pause-button').setAttribute('aria-label', '暫停遊戲');
  $('#lobby').hidden = false;
  $('#play').hidden = true;
  syncShapeUI();
  renderLobby(); renderPreview();
  banner('小晶格，大專注。');
}
function pauseGame() {
  if (duelSession) { confirmLeaveDuel(); return; }
  if (!game || !['playing', 'ready', 'paused'].includes(game.status)) return;
  const wasReady = game.status === 'ready';
  pauseMemorizeTimer();
  pauseBlinkTimers();
  generation++;
  if (!wasReady) game.pause();
  updateBoard(); updateHUD();
  $('#board-cover').hidden = false;
  $('#cover-label').textContent = '深呼吸，休息一下。';
  $('#countdown').textContent = '';
  const content = text('div', '', 'center');
  const modeInfo = MODES[game.mode];
  const ruleCard = text('div', '', 'pause-rule-card');
  ruleCard.append(text('strong', modeInfo.name), text('p', modeInfo.rule));
  const shortcutHint = isSnakeMode(game.mode) ? '快捷鍵：Z / Backspace 倒退一步' : isBlinkMode(game.mode) ? '快捷鍵：按住 F 鍵啟動記憶閃回' : '';
  if (shortcutHint) ruleCard.append(text('small', shortcutHint));
  content.append(ruleCard);
  content.append(text('p', `${isBlitzMode(game.mode) ? formatTime(game.remainingTime()) : formatTime(game.time() + game.penalty)} · ${$('#progress-label').textContent}`, 'muted'));
  content.append(text('p', '暫停時不計時，數字已隱藏。重新開始會捨棄本局進度。', 'muted pause-note'));
  const resumeFromPause = () => {
    pendingPauseResume = null;
    if ($('#modal').open) $('#modal').close();
    if (!game) return;
    if (wasReady) countdown();
    else { game.start(); $('#board-cover').hidden = true; updateBoard(); updateHUD(); scheduleMemorize(); scheduleBlinkPhase(); tick(); }
  };
  content.append(action('繼續遊戲', resumeFromPause), action('重新開始', () => { pendingPauseResume = null; startGame(game.mode, !!dailyDay); }, 'secondary'), action('返回大廳', () => { pendingPauseResume = null; home(); }, 'secondary pause-home-btn'));
  const settings = text('div', '', 'settings');
  for (const [key, label] of [['sound', '音效'], ['vibration', '震動']]) {
    const wrapper = text('label', '');
    const input = document.createElement('input'); input.type = 'checkbox'; input.checked = saved[key];
    input.addEventListener('change', () => { saved[key] = input.checked; persist(); updateSound(); });
    wrapper.append(input, document.createTextNode(label)); settings.append(wrapper);
  }
  content.append(settings);
  modal('遊戲已暫停', content, true);
  pendingPauseResume = resumeFromPause;
}
function resultPreview() {
  const wrap = text('div', '', 'result-preview');
  const svg = $('#board').cloneNode(true); svg.removeAttribute('id');
  for (const node of svg.querySelectorAll('[id]')) {
    if (node.id === 'snake-glow') node.id = 'snake-glow-preview';
    else if (node.id === 'duel-b-hatch') node.id = 'duel-b-hatch-preview';
    else node.removeAttribute('id');
  }
  for (const node of svg.querySelectorAll('[filter="url(#snake-glow)"]')) node.setAttribute('filter', 'url(#snake-glow-preview)');
  for (const node of svg.querySelectorAll('[fill="url(#duel-b-hatch)"]')) node.setAttribute('fill', 'url(#duel-b-hatch-preview)');
  for (const node of svg.querySelectorAll('[tabindex]')) { node.removeAttribute('tabindex'); node.removeAttribute('role'); }
  for (const label of svg.querySelectorAll('text')) label.setAttribute('font-size', Number(label.getAttribute('font-size')) * 1.1);
  svg.setAttribute('aria-hidden', 'true'); wrap.append(svg); return wrap;
}
function showResult() {
  if (!lastResult) return;
  returningToResult = false;
  const run = lastResult, content = text('div', '', 'center');
  const isMemoryFog = isMemoryFogMode(run.mode);
  const isBlink = isBlinkMode(run.mode);
  const isBlitz = isBlitzMode(run.mode);
  const isPeak = isPeakMode(run.mode);
  const isFuse = isFuseMode(run.mode);
  const isSonar = isSonarMode(run.mode);
  const isContagion = isContagionMode(run.mode);
  const celebrate = Boolean(resultSaved.pb || (!isMemoryFog && !isBlink && !isBlitz && !isFuse && !isPeak && !isContagion) || run.clearedCells === 60 || run.wavesCleared === BLINK_WAVES.length || run.pathLength === run.optimalLength || run.stagesCleared === CONTAGION_STAGES);
  if (celebrate) {
    soundFanfare();
    spawnConfetti(content);
  }
  content.append(resultPreview());
  if (resultSaved.pb) content.append(text('span', '刷新個人最佳', 'pb-badge'));
  if (isMemoryFog) {
    const hero = text('div', run.clearedCells === 60 ? '完美大師 60/60' : `第 ${run.wavesCleared} 波 · ${run.clearedCells}/60`, 'result-time survival');
    content.append(hero, text('p', `耗時 ${(run.rawMs / 1000).toFixed(2)}s · 剩餘 ${MEMORY_FOG_LIVES - run.mistakes} 顆愛心 · ${run.mistakes} 次失誤`, 'muted'));
  } else if (isBlink) {
    const totalSec = ((run.rawMs + run.penaltyMs) / 1000).toFixed(2);
    const hero = text('div', run.wavesCleared === BLINK_WAVES.length ? `神探全破 ${totalSec}s` : `通過 ${run.wavesCleared} / ${BLINK_WAVES.length} 波`, 'result-time survival');
    content.append(hero, text('p', `純耗時 ${(run.rawMs / 1000).toFixed(2)}s ＋ 閃回罰時 ${(run.penaltyMs / 1000).toFixed(2)}s（${run.flashbacks} 次）· ${run.mistakes} 次失誤`, 'muted'));
  } else if (isBlitz) {
    const hero = text('div', run.blitzPoints.toLocaleString(), 'result-time survival'); hero.append(text('small', ' 分'));
    content.append(hero, text('p', `命中 ${run.hits} 格 · 最高 ${run.maxCombo} 連擊 · ${run.mistakes} 次失誤`, 'muted'));
  } else if (isPeak) {
    const ratio = Math.round(run.pathLength / Math.max(1, run.optimalLength) * 100);
    const hero = text('div', run.pathLength === run.optimalLength ? `★ 極限 ${run.pathLength}` : String(run.pathLength), 'result-time survival'); hero.append(text('small', ' 格'));
    content.append(hero, text('p', `本盤理論極限 ${run.optimalLength} 格（達成率 ${ratio}%） · 耗時 ${(run.rawMs / 1000).toFixed(2)}s · ${run.mistakes} 次誤點`, 'muted'));
  } else if (isFuse) {
    const hero = text('div', run.fuseScore.toLocaleString(), 'result-time survival'); hero.append(text('small', ' 分'));
    content.append(hero, text('p', `成功拆彈 ${run.defused} 顆 · 最高 ${run.maxCombo} 連擊 · 存活 ${(run.rawMs / 1000).toFixed(2)}s`, 'muted'));
  } else if (isSonar) {
    const hero = text('div', String(run.probes), 'result-time survival'); hero.append(text('small', ' 步'));
    content.append(hero, text('p', `5 關秘寶全數定位 · 總耗時 ${(run.rawMs / 1000).toFixed(2)}s · 平均 ${(run.probes / SONAR_ROUNDS).toFixed(1)} 步/關`, 'muted'));
  } else if (isContagion) {
    const totalSec = ((run.rawMs + run.penaltyMs) / 1000).toFixed(2);
    const hero = text('div', run.stagesCleared === CONTAGION_STAGES ? `3 波全封鎖 ${totalSec}s` : `封鎖 ${run.stagesCleared} / ${CONTAGION_STAGES} 波`, 'result-time survival');
    content.append(hero, text('p', `共築起 ${run.wallsBuilt} 格藍色防線 · 純耗時 ${(run.rawMs / 1000).toFixed(2)}s ＋ 罰時 ${(run.penaltyMs / 1000).toFixed(2)}s · ${run.mistakes} 次失誤`, 'muted'));
  } else {
    const seconds = text('div', (run.totalCs / 100).toFixed(2), 'result-time'); seconds.append(text('small', ' s'));
    content.append(seconds, text('p', `純耗時 ${(run.rawMs / 1000).toFixed(2)}s ＋ 罰時 ${(run.penaltyMs / 1000).toFixed(2)}s · ${run.mistakes} 次失誤`, 'muted'));
  }
  const metrics = text('div', '', 'metrics');
  const focus = text('div', ''); focus.append(text('strong', run.score), text('span', run.score >= 170 ? '心流掃描者 · Focus Score' : '專注探索者 · Focus Score'));
  const rank = text('div', ''); rank.append(text('strong', '—'), text('span', cloud.firebaseReady ? '正在查詢世界排名…' : '世界排行榜尚未開放'));
  metrics.append(focus, rank); content.append(metrics);
  const rewardCard = buildRewardCard(lastReward);
  if (rewardCard) content.append(rewardCard);
  const fetchRank = () => {
    rank.firstChild.textContent = '—';
    rank.lastChild.textContent = '正在查詢世界排名…';
    cloud.rankFor(run).then(estimate => {
      if (lastResult?.id === run.id) resultRank = estimate;
      rank.firstChild.textContent = `#${estimate.rank}`;
      rank.lastChild.textContent = estimate.population ? `本局預估名次 · 超越 ${estimate.percentile}%` : '本局預估名次 · 目前榜單無紀錄';
    }).catch(() => {
      rank.lastChild.replaceChildren(
        document.createTextNode('排名暫不可用 '),
        action('重試', fetchRank, 'inline-retry-btn')
      );
    });
  };
  if (cloud.firebaseReady) fetchRank();
  if (!cloud.user) {
    const claim = text('div', '', 'claim');
    claim.append(text('p', !resultSaved.durable ? '本局暫存於此頁面。請在離開前分享戰績圖，或登入嘗試保存成績。' : cloud.firebaseReady ? '本局已保存在此瀏覽器。登入後可提交成績，並同步跨裝置紀錄。' : '本局已保存在此瀏覽器，雲端功能尚未設定。'));
    claim.append(action('登入並認領成績', () => { returningToResult = true; showAuth('login'); }, 'secondary'));
    content.append(claim);
  } else {
    const syncWrap = text('div', '', 'result-sync-wrap');
    syncWrap.id = 'result-sync-status';
    renderSyncStatus(syncWrap, run);
    content.append(syncWrap);
  }
  content.append(action(isPeak && run.daily ? '再推演今日同盤' : '再玩一局', () => startGame(run.mode, !!run.daily)));
  const row = text('div', '', 'button-row');
  row.append(action('分享戰績圖', shareResult, 'secondary'), action(isPeak && run.daily ? '查看今日攀峰榜' : '查看世界排行榜', () => showLeaderboard(run.mode, run.daily), 'secondary'));
  content.append(row, action('返回大廳', home, 'text-button'));
  modal(isBlink ? (run.wavesCleared === BLINK_WAVES.length ? '神探洞察，5 波全破！' : '眨眼一瞬，真相揭曉。') : isFuse ? '引信排爆結算！' : isPeak ? (run.pathLength === run.optimalLength ? '登峰造極，完美神路徑！' : '山勢已盡，長龍留色。') : isBlitz ? '60 秒狂潮結算！' : isSonar ? '聲納鎖定，秘寶全現！' : isContagion ? (run.stagesCleared === CONTAGION_STAGES ? '防線固若金湯，3 波全封鎖！' : '病毒突破防線，下次更快！') : isMemoryFog ? (run.clearedCells === 60 ? '完美大師，全盤綻放！' : '迷霧散去，記憶留色。') : '專注，留下了顏色。', content);
}
function renderSyncStatus(el, run) {
  if (!el) return;
  el.replaceChildren();
  if (resultSyncState === 'synced') {
    el.append(text('p', '✓ 成績已同步至世界排行榜', 'notice success'));
  } else if (resultSyncState === 'error') {
    el.append(
      text('p', resultSyncMessage || '成績同步未完成，請重試。', 'notice'),
      action('重試同步', () => syncRun(run), 'text-button')
    );
  } else if (resultSyncState === 'syncing') {
    el.append(text('p', '☁ 正在同步成績至雲端…', 'muted'));
  } else {
    el.append(text('p', '本局已完成，等待同步。', 'muted'));
  }
}
async function syncRun(run) {
  if (!cloud.user || !cloud.profile?.nicknameKey || !isCurrentRun(run)) return;
  const isCurrent = lastResult?.id === run.id;
  if (isCurrent) {
    resultSyncState = 'syncing';
    resultSyncMessage = '';
    renderSyncStatus($('#result-sync-status'), run);
  }
  try {
    await cloud.submitRun(run);
    boardCache.clear();
    if (isCurrent) {
      resultSyncState = 'synced';
      renderSyncStatus($('#result-sync-status'), run);
    }
    toast('成績已同步至雲端。');
  } catch (error) {
    const msg = cloud.cloudError(error);
    if (isCurrent) {
      resultSyncState = 'error';
      resultSyncMessage = msg;
      renderSyncStatus($('#result-sync-status'), run);
    }
    toast(msg);
  }
}
async function loadBoard(mode, day = null, refresh = false) {
  const key = `${mode}-${day}`;
  const cached = boardCache.get(key);
  if (!refresh && cached && Date.now() - cached.time < 60000) return cached.rows;
  const rows = await cloud.leaderboard(mode, day);
  if (rows) boardCache.set(key, { time: Date.now(), rows });
  return rows;
}
async function showLeaderboard(mode = 'order', day = null) {
  const isMemoryFog = isMemoryFogMode(mode);
  const isBlink = isBlinkMode(mode);
  const isBlitz = isBlitzMode(mode);
  const isPeak = isPeakMode(mode);
  const isFuse = isFuseMode(mode);
  const isSonar = isSonarMode(mode);
  const isContagion = isContagionMode(mode);
  day = isPeak ? day : null;
  const content = text('div', '', 'leaderboard-body');
  const catFilter = text('div', '', 'lb-cat-filter');
  catFilter.setAttribute('role', 'group');
  catFilter.setAttribute('aria-label', '依分類篩選排行榜模式');
  const tabsWrap = text('div', '', 'tabs-scroll-wrap');
  const tabs = text('div', '', 'tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', '排行榜模式');
  for (const [key, info] of Object.entries(MODES)) {
    const button = action(info.name, () => showLeaderboard(key, null), '');
    button.dataset.lbCategory = info.category;
    button.setAttribute('role', 'tab'); button.setAttribute('aria-selected', String(mode === key)); tabs.append(button);
  }
  const updateTabScrollCues = () => {
    tabsWrap.classList.toggle('can-scroll-left', tabs.scrollLeft > 4);
    tabsWrap.classList.toggle('can-scroll-right', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 4);
  };
  let activeLbCat = 'all';
  const applyLbCat = nextCat => {
    activeLbCat = nextCat;
    for (const btn of catFilter.querySelectorAll('button')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.cat === activeLbCat));
    }
    for (const tabBtn of tabs.querySelectorAll('button')) {
      tabBtn.hidden = activeLbCat !== 'all' && tabBtn.dataset.lbCategory !== activeLbCat;
    }
    tabs.scrollLeft = 0;
    requestAnimationFrame(updateTabScrollCues);
  };
  for (const [catId, catLabel] of [['all', '全部'], ['classic', '經典'], ['lab', '實驗室'], ['arcade', '街機']]) {
    const btn = text('button', catLabel, 'lb-cat-pill');
    btn.type = 'button';
    btn.dataset.cat = catId;
    btn.setAttribute('aria-pressed', String(catId === 'all'));
    btn.addEventListener('click', () => applyLbCat(catId));
    catFilter.append(btn);
  }
  tabs.addEventListener('scroll', updateTabScrollCues, { passive: true });
  tabsWrap.append(tabs);
  const status = text('p', '正在載入前 50 名成績…', 'muted center leaderboard-status');
  const feedback = text('div', '', 'leaderboard-feedback');
  const list = text('ol', '', 'ranking');
  content.append(catFilter, tabsWrap);
  if (isPeak) {
    const scope = action(day ? `☀ 今日攀峰同盤榜 · ${day}（${formatResetCountdown()}）· 切換總榜` : '查看今日攀峰同盤榜 ↗', () => {
      if (day) showLeaderboard('peak', null);
      else { refreshDaily(); showLeaderboard('peak', daily.day); }
    }, 'text-button');
    content.append(scope);
  }
  content.append(status, feedback, list);
  const self = text('div', '', 'self-rank');
  const best = saved.best[boardKey(mode, day)];
  self.textContent = best
    ? (isMemoryFog
      ? (best.clearedCells === 60 ? `你的最佳 完美 60/60 (${(best.rawMs / 1000).toFixed(2)}s)` : `你的最佳 第 ${best.wavesCleared} 波 · ${best.clearedCells}/60 格`)
      : isBlink
        ? (best.wavesCleared === BLINK_WAVES.length ? `你的最佳 神探 5/5 (${((best.rawMs + best.penaltyMs) / 1000).toFixed(2)}s)` : `你的最佳 ${best.wavesCleared}/${BLINK_WAVES.length} 波`)
        : isBlitz
          ? `你的最佳 ${best.blitzPoints.toLocaleString()} 分 (${best.maxCombo} 連擊)`
          : isPeak
            ? `你的最佳 ${best.pathLength} 格 (${(best.rawMs / 1000).toFixed(2)}s)`
            : isFuse
              ? `你的最佳 ${best.fuseScore.toLocaleString()} 分 (${best.defused} 拆彈)`
              : isSonar
                ? `你的最佳 ${best.probes} 步 (${(best.rawMs / 1000).toFixed(2)}s)`
                : isContagion
                  ? (best.stagesCleared === CONTAGION_STAGES ? `你的最佳 3/3 全封鎖 (${((best.rawMs + best.penaltyMs) / 1000).toFixed(2)}s)` : `你的最佳 封鎖 ${best.stagesCleared}/${CONTAGION_STAGES} 波`)
                  : `你的最佳 ${(best.totalCs / 100).toFixed(2)}s`)
    : '完成一局，留下你的第一筆紀錄。';
  if (!cloud.user) self.append(action('登入並同步紀錄', () => showAuth('login'), 'text-button'));
  content.append(self);
  modal('世界排行榜', content);
  $('#modal').classList.add('leaderboard-modal');
  tabs.querySelector('[aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  updateTabScrollCues();
  requestAnimationFrame(updateTabScrollCues);
  try {
    const rows = await loadBoard(mode, day);
    if (!content.isConnected) return;
    feedback.replaceChildren();
    status.textContent = rows === null ? '世界排行榜尚未開放。你可以繼續遊玩，成績會依瀏覽器的儲存狀態保留。' : rows.length ? (isMemoryFog ? '依填色格數高低排名（60/60 完美大師優先）。同格數比耗時與失誤。' : isBlink ? '依通關波數高低排名（5/5 全破優先）。同波數比含閃回罰時之總耗時。' : isBlitz ? '依 60 秒衝分總分高低排名。同分時先比失誤次數，再比達成時間。' : isPeak ? '依攀登最長格數高低排名。同格數時先比耗時，再比誤點與達成時間。' : isFuse ? '依引信排爆總分高低排名。同分時依達成時間排序。' : isSonar ? '依 5 關總探測步數由少至多排名。同步數時比總耗時。' : isContagion ? '依成功封鎖波數高低排名（3/3 全封鎖優先）。同波數比總耗時與失誤。' : '每人保留最佳成績。同分時先比失誤次數，再比達成時間。') : '此模式尚無上榜紀錄。搶先完成一局並登入，成為榜首！';
    if (rows && !rows.length) {
      feedback.append(action(`立即挑戰「${MODES[mode].name}」`, () => startGame(mode, Boolean(day && isPeak)), 'secondary'));
    }
    for (const [i, run] of (rows || []).entries()) {
      const item = text('li', '');
      const name = text('span', run.nickname, 'name'); name.append(text('small', new Date(run.achievedAt).toLocaleDateString('zh-TW')));
      const details = text('div', '', 'record-details');
      details.append(text('span', SHAPE_LABELS[run.shape] || '未記錄', 'record-shape'), text('small', isMemoryFog ? `第 ${run.wavesCleared} 波` : isBlink ? (run.flashbacks ? `${run.flashbacks} 閃回` : '零閃回') : (isBlitz || isFuse) ? `${run.maxCombo} 連擊` : isPeak ? (run.pathLength === run.optimalLength ? '★ 極限' : `極限 ${run.optimalLength} 格`) : isSonar ? `平均 ${(run.probes / SONAR_ROUNDS).toFixed(1)} 步` : isContagion ? `${run.wallsBuilt} 格防線` : (run.mistakes ? `${run.mistakes} 失誤` : '零失誤')));
      const metric = text('span', isMemoryFog ? (run.clearedCells === 60 ? '完美 60/60' : `${run.clearedCells}/60 格`) : isBlink ? (run.wavesCleared === BLINK_WAVES.length ? '全破 5/5' : `${run.wavesCleared}/${BLINK_WAVES.length} 波`) : isBlitz ? `${run.blitzPoints.toLocaleString()} 分` : isPeak ? `${run.pathLength} 格` : isFuse ? `${run.fuseScore.toLocaleString()} 分` : isSonar ? `${run.probes} 步` : isContagion ? (run.stagesCleared === CONTAGION_STAGES ? '全封鎖 3/3' : `${run.stagesCleared}/${CONTAGION_STAGES} 波`) : `${(run.totalCs / 100).toFixed(2)}s`, 'seconds');
      if (isMemoryFog || isPeak || isSonar) metric.append(text('small', `${(run.rawMs / 1000).toFixed(2)}s`));
      else if (isBlink || isContagion) metric.append(text('small', `${((run.rawMs + run.penaltyMs) / 1000).toFixed(2)}s`));
      else if (isBlitz) metric.append(text('small', `${run.hits} 命中`));
      else if (isFuse) metric.append(text('small', `${run.defused} 拆彈`));
      item.append(text('strong', ['①', '②', '③'][i] || String(i + 1)), name, details, metric);
      list.append(item);
    }
    const mine = rows?.findIndex(run => run.uid === cloud.user?.uid);
    if (mine >= 0) self.prepend(document.createTextNode(`#${mine + 1} · `));
    else if (rows?.length === 50 && best) {
      if (!isMemoryFog && !isBlink && !isBlitz && !isPeak && !isFuse && !isSonar && !isContagion) self.prepend(document.createTextNode(`距 Top 50 約 ${Math.max(0, (best.totalCs - rows[49].totalCs) / 100).toFixed(2)}s · `));
      if (cloud.user) cloud.rankFor(best).then(estimate => self.prepend(document.createTextNode(`#${estimate.rank} · `))).catch(() => {});
    }
  } catch (error) {
    status.textContent = cloud.cloudError(error);
    feedback.replaceChildren(action('重新載入排行榜', () => showLeaderboard(mode, day), 'secondary'));
  }
}
function showAuth(intent = 'account') {
  if (cloud.user) { showProfile(); return; }
  const content = text('div', '');
  const showTools = intent !== 'login';
  if (showTools) {
    content.append(buildCollectionBar(), buildFootprintTools());
    const divider = document.createElement('hr');
    divider.className = 'footprint-divider';
    content.append(divider, text('h3', '登入並保存成績', 'footprint-section-title'));
  }
  if (!cloud.firebaseReady) {
    content.append(text('p', '雲端功能準備中', 'claim'), text('p', '目前無法使用雲端帳號。你可以繼續以訪客遊玩，並在結算時分享戰績圖。', 'muted'), action(returningToResult ? '返回本局成績' : '繼續探索', () => { if (returningToResult && lastResult) showResult(); else $('#modal').close(); }));
    modal(showTools ? '你的專注足跡' : '登入並保存成績', content); return;
  }
  content.append(text('p', '登入即可同步跨裝置紀錄，並認領已完成的最佳成績。', 'muted'));
  const errorArea = text('p', '', 'notice'); errorArea.setAttribute('role', 'status');
  let busy = false;
  const execute = async (button, callback) => {
    if (busy) return;
    busy = true;
    const buttons = [...content.querySelectorAll('button')];
    buttons.forEach(item => item.disabled = true);
    button.disabled = true; errorArea.textContent = ''; errorArea.classList.remove('success');
    try { await callback(); } catch (error) { errorArea.textContent = cloud.cloudError(error); }
    finally { busy = false; buttons.forEach(item => item.disabled = false); }
  };
  const google = action('使用 Google 帳號繼續', () => execute(google, cloud.googleLogin));
  content.append(google);
  let isSignup = false;
  const authTabs = text('div', '', 'duel-hub-tabs auth-mode-tabs');
  authTabs.setAttribute('role', 'tablist');
  const loginTab = text('button', '電子郵件登入'); loginTab.type = 'button'; loginTab.setAttribute('role', 'tab'); loginTab.setAttribute('aria-selected', 'true');
  const signupTab = text('button', '建立新帳號'); signupTab.type = 'button'; signupTab.setAttribute('role', 'tab'); signupTab.setAttribute('aria-selected', 'false');
  authTabs.append(loginTab, signupTab);
  const form = document.createElement('form');
  const email = document.createElement('input'); email.type = 'email'; email.required = true; email.id = 'email'; email.autocomplete = 'email'; email.placeholder = 'name@example.com';
  const password = document.createElement('input'); password.type = 'password'; password.minLength = 6; password.required = true; password.id = 'password'; password.autocomplete = 'current-password';
  const passWrap = text('div', '', 'password-wrap');
  const togglePass = text('button', '顯示', 'password-toggle');
  togglePass.type = 'button';
  togglePass.setAttribute('aria-label', '顯示或隱藏密碼');
  togglePass.addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    togglePass.textContent = show ? '隱藏' : '顯示';
  });
  passWrap.append(password, togglePass);
  const emailLabel = text('label', '電子郵件', 'form-field'); emailLabel.htmlFor = 'email';
  const passwordLabel = text('label', '密碼（至少 6 字元）', 'form-field'); passwordLabel.htmlFor = 'password';
  const submitBtn = text('button', '使用電子郵件登入', 'secondary'); submitBtn.type = 'submit';
  const reset = action('忘記密碼', () => {
    const addr = email.value.trim();
    if (!addr || !email.checkValidity()) {
      errorArea.classList.remove('success');
      errorArea.textContent = '請先在上方輸入完整的電子郵件地址，再點擊「忘記密碼」。';
      email.focus();
      return;
    }
    execute(reset, async () => {
      await cloud.resetPassword(addr);
      errorArea.classList.add('success');
      errorArea.textContent = '若此電子郵件已註冊，將收到重設密碼郵件。請檢查收件匣及垃圾郵件。';
    });
  }, 'text-button');
  const syncAuthMode = nextSignup => {
    isSignup = nextSignup;
    loginTab.setAttribute('aria-selected', String(!isSignup));
    signupTab.setAttribute('aria-selected', String(isSignup));
    password.autocomplete = isSignup ? 'new-password' : 'current-password';
    submitBtn.textContent = isSignup ? '建立新帳號' : '使用電子郵件登入';
    reset.hidden = isSignup;
    errorArea.textContent = '';
  };
  loginTab.addEventListener('click', () => syncAuthMode(false));
  signupTab.addEventListener('click', () => syncAuthMode(true));
  form.addEventListener('submit', event => {
    event.preventDefault();
    execute(submitBtn, () => cloud.emailLogin(email.value.trim(), password.value, isSignup));
  });
  form.append(emailLabel, email, passwordLabel, passWrap, submitBtn);
  content.append(authTabs, form, reset, errorArea);
  modal(showTools ? '你的專注足跡' : '登入並保存成績', content);
}
function showProfile(initialNotice = '') {
  const content = text('div', '');
  const hasNickname = Boolean(cloud.profile?.nicknameKey);
  const cooldown = nicknameChangeStatus(cloud.profile);
  const canEditNickname = !hasNickname || cooldown.canChange;
  const nicknameHint = text(
    'p',
    !hasNickname
      ? '暱稱需為 3–16 個中英文字、數字或底線。設定後每 3 個月（90 天）可更改一次。'
      : canEditNickname
        ? '暱稱需為 3–16 個中英文字、數字或底線。每 3 個月（90 天）可更改一次。'
        : '遊戲暱稱每 3 個月（90 天）可更改一次。',
    'muted'
  );
  const form = document.createElement('form');
  const label = text('label', '遊戲暱稱', 'form-field'); label.htmlFor = 'nickname';
  const input = document.createElement('input'); input.id = 'nickname'; input.value = cloud.profile?.nickname || ''; input.maxLength = 32; input.minLength = 3; input.required = true; input.autocomplete = 'nickname';
  const status = text('p', initialNotice, 'notice'); status.setAttribute('role', 'status');
  let lookupTimer;
  let lookupVersion = 0;
  if (canEditNickname) {
    input.addEventListener('input', () => {
      clearTimeout(lookupTimer);
      const version = ++lookupVersion;
      input.setCustomValidity('');
      const nickname = input.value.trim();
      status.classList.remove('success');
      if (hasNickname && nickname === cloud.profile?.nickname) {
        status.classList.add('success');
        status.textContent = '目前使用中的暱稱，儲存將僅同步紀錄。';
        return;
      }
      if (!validNickname(nickname)) {
        input.setCustomValidity('暱稱需為 3–16 個中英文字、數字或底線。');
        status.textContent = '此暱稱無法使用，請調整後再試。';
        return;
      }
      status.textContent = '正在確認暱稱是否可用…';
      lookupTimer = setTimeout(async () => {
        try {
          const available = await cloud.checkNickname(nickname);
          if (version !== lookupVersion || !input.isConnected) return;
          input.setCustomValidity(available ? '' : '此暱稱已有人使用，請選擇其他暱稱。');
          status.classList.toggle('success', available);
          status.textContent = available ? '✓ 此暱稱可使用，儲存時會再次確認。' : '此暱稱已有人使用，請選擇其他暱稱。';
        } catch (error) {
          if (version === lookupVersion && input.isConnected) status.textContent = '暫時無法檢查暱稱，儲存時會再次確認。';
        }
      }, 250);
    });
  } else {
    input.disabled = true;
    input.readOnly = true;
  }
  const submit = text('button', canEditNickname ? '儲存暱稱並同步紀錄' : '同步本機紀錄', canEditNickname ? 'primary' : 'secondary');
  submit.type = 'submit';
  if (canEditNickname) {
    form.append(label, input, action('隨機產生暱稱', () => { input.value = '專注旅人_' + Math.floor(1000 + Math.random() * 9000); input.dispatchEvent(new Event('input')); }, 'text-button'), submit, status);
  } else {
    const cooldownNote = text('p', `下次可更改日期：${formatCooldownDate(cooldown.nextChangeAt)}（尚餘 ${cooldown.remainingDays} 天）`, 'nickname-cooldown-note');
    form.append(label, input, cooldownNote, submit, status);
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    clearTimeout(lookupTimer);
    lookupVersion++;
    submit.disabled = true; status.classList.remove('success');
    let nicknameSaved = false;
    try {
      if (canEditNickname) {
        await cloud.setNickname(input.value.trim());
        nicknameSaved = true;
        if (cloud.profile?.nickname) $('#account-button').textContent = cloud.profile.nickname;
      }
      // Claim the current result, plus the standard local personal bests.
      const runs = new Map([lastResult, saved.best[boardKey('peak', daily.day)], ...Object.keys(MODES).map(mode => saved.best[boardKey(mode)])].filter(isCurrentRun).map(run => [run.id, run]));
      for (const run of runs.values()) await cloud.submitRun(run);
      await cloud.syncCollection?.(saved);
      boardCache.clear();
      toast(canEditNickname ? '暱稱與成績已同步。' : '本機紀錄已同步。');
      if (returningToResult && lastResult) showResult(); else $('#modal').close();
    } catch (error) {
      const msg = cloud.cloudError(error);
      const nowLocked = Boolean(cloud.profile?.nicknameKey) && !nicknameChangeStatus(cloud.profile).canChange;
      if (canEditNickname && (nicknameSaved || nowLocked)) {
        showProfile(msg);
      } else {
        status.textContent = msg;
      }
    }
    finally { submit.disabled = false; }
  });
  const logoutBtn = action('登出', async () => {
    try {
      await cloud.logout();
      clearAccountUnlocks();
      syncShapeUI();
      renderPreview();
      updateCollectionBar();
      $('#modal').close();
    } catch (error) { status.textContent = cloud.cloudError(error); }
  }, 'text-button');
  if (hasNickname) {
    const divider = document.createElement('hr');
    divider.className = 'footprint-divider';
    content.append(
      buildCollectionBar(),
      buildFootprintTools(),
      divider,
      text('h3', '帳號與暱稱', 'footprint-section-title'),
      nicknameHint,
      form,
      logoutBtn
    );
  } else {
    const divider = document.createElement('hr');
    divider.className = 'footprint-divider';
    content.append(
      nicknameHint,
      form,
      divider,
      buildCollectionBar(),
      buildFootprintTools(),
      logoutBtn
    );
  }
  modal('你的專注足跡', content);
  // Refresh profile from Firestore when opening the modal so cooldown lock & nickname stay in sync across tabs/devices.
  if (cloud.user && typeof cloud.refreshProfile === 'function') {
    const prevNickname = cloud.profile?.nickname || '';
    const prevEditable = canEditNickname;
    const prevNextAt = cooldown.nextChangeAt;
    cloud.refreshProfile().then(fresh => {
      if (!content.isConnected || !fresh) return;
      const nextStatus = nicknameChangeStatus(fresh);
      const nextEditable = !fresh.nicknameKey || nextStatus.canChange;
      if (nextEditable !== prevEditable || nextStatus.nextChangeAt !== prevNextAt || (!prevNickname && fresh.nickname)) {
        if (fresh.nickname) $('#account-button').textContent = fresh.nickname;
        showProfile(status.textContent);
      }
    }).catch(() => {});
  }
}
function showStats() {
  const content = text('div', '');
  if (!saved.history.length) {
    const empty = text('div', '', 'claim center');
    empty.append(
      text('p', '還沒有任何專注紀錄。先完成第一局，這裡就會自動繪製你的進步曲線與專注雷達圖！')
    );
    content.append(
      empty,
      action('前往大廳開始第一局', () => { $('#modal').close(); home(); })
    );
    if (!cloud.user) content.append(action('登入同步跨裝置紀錄', () => showAuth('login'), 'secondary'));
    modal('看見自己的進步', content);
    return;
  }
  content.append(text('p', `${cloud.user ? '此瀏覽器與已載入的雲端紀錄' : '此瀏覽器紀錄'} · 最近 ${saved.history.length} 局。專注力分數為遊戲趣味指標。`, 'muted'));
  const unplayed = [];
  for (const [mode, info] of Object.entries(MODES)) {
    const history = saved.history.filter(run => run.mode === mode && isCurrentRun(run));
    if (!history.length) { unplayed.push([mode, info]); continue; }
    const row = text('div', '', 'stat-mode');
    const summary = isMemoryFogMode(mode)
      ? `${history.length} 局 · 最高 ${Math.max(...history.map(run => run.clearedCells))}/60 格`
      : isBlinkMode(mode)
        ? `${history.length} 局 · 最高 ${Math.max(...history.map(run => run.wavesCleared))}/${BLINK_WAVES.length} 波`
        : isBlitzMode(mode)
          ? `${history.length} 局 · 最高 ${Math.max(...history.map(run => run.blitzPoints)).toLocaleString()} 分`
          : isPeakMode(mode)
            ? `${history.length} 局 · 最長 ${Math.max(...history.map(run => run.pathLength))} 格`
            : isFuseMode(mode)
              ? `${history.length} 局 · 最高 ${Math.max(...history.map(run => run.fuseScore)).toLocaleString()} 分`
              : isSonarMode(mode)
                ? `${history.length} 局 · 最少 ${Math.min(...history.map(run => run.probes))} 步`
                : isContagionMode(mode)
                  ? `${history.length} 局 · 最高封鎖 ${Math.max(...history.map(run => run.stagesCleared))}/${CONTAGION_STAGES} 波`
                  : `${history.length} 局 · ${Math.round(history.reduce((sum, run) => sum + accuracy(run), 0) / history.length)}% 準確率`;
    row.append(text('strong', info.name), text('span', summary));
    content.append(row, chart(history, info.name));
  }
  content.append(radar());
  if (unplayed.length) {
    const details = document.createElement('details');
    details.className = 'stats-unplayed';
    details.append(text('summary', `尚未挑戰的模式（${unplayed.length} 款）`));
    for (const [mode, info] of unplayed) {
      const row = text('div', '', 'stat-mode');
      row.append(text('strong', info.name), action('去挑戰 →', () => startGame(mode, false), 'text-button stats-try-btn'));
      details.append(row);
    }
    content.append(details);
  }
  if (!cloud.user) content.append(action('登入同步跨裝置紀錄', () => showAuth('login'), 'secondary'));
  modal('看見自己的進步', content);
}
function accuracy(run) {
  if (isMemoryFogMode(run.mode)) return run.clearedCells / Math.max(1, run.clearedCells + run.mistakes) * 100;
  if (isBlinkMode(run.mode)) return run.wavesCleared / Math.max(1, run.wavesCleared + run.mistakes) * 100;
  if (isBlitzMode(run.mode)) return run.hits / Math.max(1, run.hits + run.mistakes) * 100;
  if (isPeakMode(run.mode)) return run.pathLength / Math.max(1, run.pathLength + run.mistakes) * 100;
  if (isFuseMode(run.mode)) return run.defused / Math.max(1, run.defused + run.mistakes) * 100;
  if (isSonarMode(run.mode)) return Math.min(100, SONAR_ROUNDS / Math.max(SONAR_ROUNDS, run.probes) * 100);
  if (isContagionMode(run.mode)) return run.wallsBuilt / Math.max(1, run.wallsBuilt + run.mistakes) * 100;
  const hits = { order: 60, extreme: EXTREME_ROUNDS, pair: 1, snake: SNAKE_LENGTH, snake_hard: SNAKE_LENGTH, chroma_single: CHROMA_LENGTH, chroma_cycle: CHROMA_LENGTH, anomaly: ANOMALY_ROUNDS, cluster: CLUSTER_ROUNDS, sumlink: SUMLINK_TARGET_PAIRS }[run.mode];
  return hits / (hits + run.mistakes) * 100;
}
function chart(history, label) {
  const mode = history[0].mode;
  const isMemoryFog = isMemoryFogMode(mode);
  const isBlink = isBlinkMode(mode);
  const isBlitz = isBlitzMode(mode);
  const isPeak = isPeakMode(mode);
  const isFuse = isFuseMode(mode);
  const isSonar = isSonarMode(mode);
  const isContagion = isContagionMode(mode);
  const svg = svgNode('svg', { viewBox: '0 0 400 130', class: 'chart', 'data-mode': mode, role: 'img', 'aria-label': `${label}最近${history.length}局${isMemoryFog ? '填色格數' : isBlink ? '通關波數' : (isBlitz || isFuse) ? '排爆與衝分總分' : isPeak ? '攀登格數' : isSonar ? '探測步數' : isContagion ? '封鎖波數' : '耗時'}折線圖，依日期排列` });
  const vals = isMemoryFog ? history.map(run => run.clearedCells) : isBlink ? history.map(run => run.wavesCleared) : isBlitz ? history.map(run => run.blitzPoints) : isPeak ? history.map(run => run.pathLength) : isFuse ? history.map(run => run.fuseScore) : isSonar ? history.map(run => run.probes) : isContagion ? history.map(run => run.stagesCleared) : history.map(run => run.totalCs / 100);
  const max = (isMemoryFog || isPeak) ? 60 : isBlink ? BLINK_WAVES.length : isContagion ? CONTAGION_STAGES : Math.max(1, ...vals) * 1.1;
  svg.append(svgNode('path', { d: 'M25 10V105H390', stroke: '#c4b89e', fill: 'none' }));
  const points = vals.map((value, i) => [35 + i / Math.max(1, vals.length - 1) * 345, 100 - value / max * 80]);
  svg.append(svgNode('polyline', { points: points.map(p => p.join(',')).join(' '), stroke: '#1c56a3', 'stroke-width': 2, fill: 'none' }));
  for (const [i, p] of points.entries()) {
    const dot = svgNode('circle', { cx: p[0], cy: p[1], r: 4, fill: '#1c56a3' });
    const title = svgNode('title');
    title.textContent = isMemoryFog
      ? `${new Date(history[i].achievedAt).toLocaleDateString('zh-TW')} · 第 ${history[i].wavesCleared} 波 · ${vals[i]}/60 格`
      : isBlink
        ? `${new Date(history[i].achievedAt).toLocaleDateString('zh-TW')} · ${vals[i]}/${BLINK_WAVES.length} 波 · ${((history[i].rawMs + history[i].penaltyMs) / 1000).toFixed(2)}s`
        : isBlitz
          ? `${new Date(history[i].achievedAt).toLocaleDateString('zh-TW')} · ${vals[i].toLocaleString()} 分`
          : isPeak
            ? `${new Date(history[i].achievedAt).toLocaleDateString('zh-TW')} · ${vals[i]} / ${history[i].optimalLength} 格`
            : isFuse
              ? `${new Date(history[i].achievedAt).toLocaleDateString('zh-TW')} · ${vals[i].toLocaleString()} 分 · ${history[i].defused} 彈`
              : isSonar
                ? `${new Date(history[i].achievedAt).toLocaleDateString('zh-TW')} · ${vals[i]} 步 · ${(history[i].rawMs / 1000).toFixed(1)}s`
                : isContagion
                  ? `${new Date(history[i].achievedAt).toLocaleDateString('zh-TW')} · 封鎖 ${vals[i]}/${CONTAGION_STAGES} 波`
                  : `${new Date(history[i].achievedAt).toLocaleDateString('zh-TW')} · ${vals[i].toFixed(2)}s`;
    dot.append(title); svg.append(dot);
  }
  const caption = svgNode('text', { x: 30, y: 125, fill: '#72695e', 'font-size': 10 });
  caption.textContent = isMemoryFog
    ? `最早 → 最近 · 最高 ${Math.max(...vals)} 格 · 最近 ${vals[vals.length - 1]} 格`
    : isBlink
      ? `最早 → 最近 · 最高 ${Math.max(...vals)}/${BLINK_WAVES.length} 波 · 最近 ${vals[vals.length - 1]}/${BLINK_WAVES.length} 波`
      : (isBlitz || isFuse)
        ? `最早 → 最近 · 最高 ${Math.max(...vals).toLocaleString()} 分 · 最近 ${vals[vals.length - 1].toLocaleString()} 分`
        : isPeak
          ? `最早 → 最近 · 最長 ${Math.max(...vals)} 格 · 最近 ${vals[vals.length - 1]} 格`
          : `最早 → 最近 · 最快 ${Math.min(...vals).toFixed(2)}s · 最慢 ${Math.max(...vals).toFixed(2)}s`;
  svg.append(caption);
  return svg;
}
function radar() {
  const svg = svgNode('svg', { viewBox: '0 0 400 265', class: 'radar', role: 'img', 'aria-label': '十項專注能力平均遊戲分數雷達圖' });
  const center = [200, 134], radius = 78;
  const axes = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + i * (Math.PI * 2 / 10);
    return [center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)];
  });
  for (const factor of [.33, .66, 1]) {
    svg.append(svgNode('polygon', {
      points: axes.map(([x, y]) => [center[0] + (x - center[0]) * factor, center[1] + (y - center[1]) * factor].join(',')).join(' '),
      fill: 'none', stroke: '#c4b89e'
    }));
  }
  for (const [x, y] of axes) svg.append(svgNode('line', { x1: center[0], y1: center[1], x2: x, y2: y, stroke: '#d8cfbd' }));
  const axisGroups = [['order'], ['extreme'], ['pair'], ['snake', 'snake_hard'], ['chroma_single', 'chroma_cycle'], ['memory_fog'], ['blink', 'anomaly'], ['blitz'], ['peak'], ['fuse']];
  const values = axisGroups.map(modes => {
    const runs = saved.history.filter(run => modes.includes(run.mode) && isCurrentRun(run));
    return runs.length ? runs.reduce((sum, run) => sum + run.score, 0) / runs.length / 200 : 0;
  });
  svg.append(svgNode('polygon', {
    points: axes.map(([x, y], i) => [center[0] + (x - center[0]) * values[i], center[1] + (y - center[1]) * values[i]].join(',')).join(' '),
    fill: '#82e8bc88', stroke: '#267766', 'stroke-width': 2
  }));
  const labels = [
    { text: '掃描力', x: 200, y: 36, anchor: 'middle' },
    { text: '極值判斷力', x: 254, y: 62, anchor: 'start' },
    { text: '細節記憶力', x: 284, y: 110, anchor: 'start' },
    { text: '空間路徑力', x: 284, y: 162, anchor: 'start' },
    { text: '抑制濾色力', x: 254, y: 210, anchor: 'start' },
    { text: '瞬間記憶力', x: 200, y: 244, anchor: 'middle' },
    { text: '異常洞察力', x: 146, y: 210, anchor: 'end' },
    { text: '極速應變力', x: 116, y: 162, anchor: 'end' },
    { text: '策略規劃力', x: 116, y: 110, anchor: 'end' },
    { text: '高壓排程力', x: 146, y: 62, anchor: 'end' }
  ];
  for (const item of labels) {
    const node = svgNode('text', { x: item.x, y: item.y, 'text-anchor': item.anchor, fill: '#6b532b', 'font-size': 12 });
    node.textContent = item.text;
    svg.append(node);
  }
  return svg;
}
function drawShareSnakeRibbon(ctx, path, cellList, adj, totalSteps = SNAKE_LENGTH) {
  if (!path || path.length < 2) return;
  const mids = [];
  for (let k = 0; k < path.length - 1; k++) mids.push(sharedMidpoint(path[k], path[k + 1], cellList, adj));
  const traceFull = () => {
    ctx.beginPath();
    ctx.moveTo(cellList[path[0]].x, cellList[path[0]].y);
    ctx.lineTo(mids[0][0], mids[0][1]);
    for (let k = 1; k < path.length - 1; k++) ctx.quadraticCurveTo(cellList[path[k]].x, cellList[path[k]].y, mids[k][0], mids[k][1]);
    ctx.lineTo(cellList[path[path.length - 1]].x, cellList[path[path.length - 1]].y);
  };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(255, 253, 245, 0.95)';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = 'rgba(255, 253, 245, 0.85)';
  ctx.lineWidth = 15;
  traceFull();
  ctx.stroke();
  ctx.shadowBlur = 0;
  for (let k = 0; k < path.length; k++) {
    ctx.beginPath();
    if (k === 0) {
      ctx.moveTo(cellList[path[0]].x, cellList[path[0]].y);
      ctx.lineTo(mids[0][0], mids[0][1]);
    } else if (k === path.length - 1) {
      ctx.moveTo(mids[mids.length - 1][0], mids[mids.length - 1][1]);
      ctx.lineTo(cellList[path[k]].x, cellList[path[k]].y);
    } else {
      ctx.moveTo(mids[k - 1][0], mids[k - 1][1]);
      ctx.quadraticCurveTo(cellList[path[k]].x, cellList[path[k]].y, mids[k][0], mids[k][1]);
    }
    ctx.strokeStyle = snakeRibbonColor(k, totalSteps);
    ctx.lineWidth = 7.4;
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2.4;
  traceFull();
  ctx.stroke();
  ctx.restore();
}
async function shareResult() {
  if (!lastResult) return;
  const run = lastResult;
  const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f5efe1'; ctx.fillRect(0, 0, 1080, 1350);
  ctx.textAlign = 'center'; ctx.fillStyle = '#6b532b'; ctx.font = 'bold 42px system-ui'; ctx.fillText('FocusCells · 腦力晶格', 540, 100);
  ctx.font = '26px system-ui'; ctx.fillText('把片刻，留給專注。', 540, 155);
  ctx.save(); ctx.translate(115, 220); ctx.scale(1.7, 1.7);
  const snakeSteps = (isSnakeMode(run.mode) || isPeakMode(run.mode)) && game?.path?.length ? new Map(game.path.map((id, step) => [id, step])) : null;
  const ribbonTotal = isPeakMode(run.mode) ? Math.max(30, run.optimalLength || 44) : SNAKE_LENGTH;
  const isChromaShare = isChromaMode(run.mode) && game?.colors?.length === 60;
  const isMemoryFogShare = isMemoryFogMode(run.mode);
  const isBlinkShare = isBlinkMode(run.mode);
  const isBlitzShare = isBlitzMode(run.mode);
  const isPeakShare = isPeakMode(run.mode);
  const isFuseShare = isFuseMode(run.mode);
  const isSonarShare = isSonarMode(run.mode);
  const isClusterShare = isClusterMode(run.mode);
  const isContagionShare = isContagionMode(run.mode);
  for (const [i, cell] of cells.entries()) {
    ctx.beginPath(); cell.polygon.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    if (snakeSteps) {
      ctx.fillStyle = snakeSteps.has(i) ? snakeFill(snakeSteps.get(i), ribbonTotal) : '#fffdf8';
      ctx.strokeStyle = snakeSteps.has(i) ? '#fffaf2' : '#d7d1c5';
    } else if (isChromaShare) {
      const cleared = game.completed.has(i);
      const colorInfo = CHROMA_COLORS[game.colors[i]];
      ctx.fillStyle = cleared ? '#fffef9' : colorInfo.fill;
      ctx.strokeStyle = cleared ? '#e3dbc7' : colorInfo.stroke;
    } else if (isBlinkShare) {
      const active = game?.activeCells?.has(i);
      const isTarget = i === game?.morphIndex;
      ctx.fillStyle = isTarget ? (run.wavesCleared === BLINK_WAVES.length ? '#fbf068' : '#fde9e4') : active ? '#fffdf8' : '#f7f2e7';
      ctx.strokeStyle = isTarget ? '#c9921c' : active ? '#c4c1ba' : '#e1d9c8';
    } else if (isClusterShare && game?.colors?.length === 60) {
      const colorInfo = CLUSTER_COLORS[game.colors[i]];
      ctx.fillStyle = game.completed.has(i) ? '#fbf068' : (colorInfo?.fill || '#fffdf8');
      ctx.strokeStyle = game.completed.has(i) ? '#c9921c' : (colorInfo?.stroke || '#d7d1c5');
    } else if (isContagionShare) {
      ctx.fillStyle = game?.infected?.has(i) ? '#dc2626' : game?.walls?.has(i) ? '#1e63d6' : '#fffdf8';
      ctx.strokeStyle = game?.infected?.has(i) ? '#991b1b' : game?.walls?.has(i) ? '#124296' : '#d7d1c5';
    } else if (isMemoryFogShare || isBlitzShare || isFuseShare) {
      const painted = game?.completed?.has(i);
      const lit = isFuseShare && game?.fuses?.has(i);
      ctx.fillStyle = painted ? PALETTE[i % 6] : lit ? '#fde2dc' : '#fffdf8';
      ctx.strokeStyle = painted ? '#fffaf2' : lit ? '#dc2626' : '#d7d1c5';
    } else {
      ctx.fillStyle = PALETTE[i % 6];
      ctx.strokeStyle = '#c4c1ba';
    }
    ctx.fill(); ctx.lineWidth = 1.25; ctx.stroke();
    if (isChromaShare && game.completed.has(i)) {
      const outerR = Math.max(10, Math.min(18, cell.radius * 0.62));
      const innerR = outerR * 0.44;
      ctx.beginPath();
      for (let s = 0; s < 10; s++) {
        const r = s % 2 === 0 ? outerR : innerR;
        const a = -Math.PI / 2 + s * Math.PI / 5;
        const px = cell.x + r * Math.cos(a), py = cell.y + r * Math.sin(a);
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(227, 180, 60, 0.48)';
      ctx.strokeStyle = 'rgba(201, 146, 28, 0.72)';
      ctx.lineWidth = 1.1;
      ctx.fill(); ctx.stroke();
    }
  }
  if (snakeSteps) drawShareSnakeRibbon(ctx, game.path, cells, currentAdjacency, ribbonTotal);
  ctx.restore();
  ctx.fillStyle = '#1c56a3'; ctx.font = (isMemoryFogShare || isBlinkShare || isBlitzShare || isPeakShare || isFuseShare || isSonarShare || isContagionShare) ? 'bold 76px system-ui' : 'bold 94px system-ui';
  ctx.fillText(isBlinkShare ? (run.wavesCleared === BLINK_WAVES.length ? `全破 5/5 · ${((run.rawMs + run.penaltyMs) / 1000).toFixed(2)}s` : `通過 ${run.wavesCleared}/${BLINK_WAVES.length} 波`) : isFuseShare ? `${run.fuseScore.toLocaleString()} 分` : isPeakShare ? `${run.pathLength} 格` : isBlitzShare ? `${run.blitzPoints.toLocaleString()} 分` : isSonarShare ? `${run.probes} 步定位` : isContagionShare ? (run.stagesCleared === CONTAGION_STAGES ? `全封鎖 3/3` : `封鎖 ${run.stagesCleared}/${CONTAGION_STAGES} 波`) : isMemoryFogShare ? (run.clearedCells === 60 ? '完美大師 60/60' : `第 ${run.wavesCleared} 波 · ${run.clearedCells}/60`) : (run.totalCs / 100).toFixed(2) + 's', 540, 1130);
  ctx.fillStyle = '#6b532b'; ctx.font = '30px system-ui';
  ctx.fillText(isBlinkShare ? `${MODES[run.mode].name} · ${run.flashbacks} 次閃回 · 專注指數 ${run.score}` : isFuseShare ? `${MODES[run.mode].name} · 拆彈 ${run.defused} 顆 · 最高 ${run.maxCombo} 連擊` : isPeakShare ? `${MODES[run.mode].name} · 本盤極限 ${run.optimalLength} 格 · 專注指數 ${run.score}` : isBlitzShare ? `${MODES[run.mode].name} · 最高 ${run.maxCombo} 連擊 · 專注指數 ${run.score}` : isSonarShare ? `${MODES[run.mode].name} · ${(run.rawMs / 1000).toFixed(2)}s · 專注指數 ${run.score}` : isContagionShare ? `${MODES[run.mode].name} · 共築 ${run.wallsBuilt} 格防線 · 專注指數 ${run.score}` : isMemoryFogShare ? `${MODES[run.mode].name} · ${(run.rawMs / 1000).toFixed(2)}s · 專注指數 ${run.score}` : `${MODES[run.mode].name} · 專注指數 ${run.score} · ${run.mistakes} 次失誤`, 540, 1200);
  ctx.font = '23px system-ui'; ctx.fillText(resultRank ? `世界預估第 ${resultRank.rank} 名 · ${run.daily ? `每日同盤 ${run.daily}` : '腦力晶格 FocusCells'}` : run.daily ? `每日同盤 ${run.daily} · 腦力晶格 FocusCells` : '腦力晶格 FocusCells · 把片刻留給專注', 540, 1280);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) { toast('無法產生分享圖，請再次嘗試。'); return; }
  const file = new File([blob], 'focuscells-result.png', { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ title: '我的腦力晶格戰績', files: [file] });
    else {
      const link = document.createElement('a'); const url = URL.createObjectURL(blob);
      link.href = url; link.download = file.name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('戰績圖已下載。');
    }
  } catch (error) { if (error.name !== 'AbortError') toast('分享未完成，請再次嘗試。'); }
}
$('#pause-button').addEventListener('click', pauseGame);
$('#restart-button').addEventListener('click', () => {
  if (!game) return;
  if (game.status === 'playing' && hasGameProgress() && Date.now() > restartArmedUntil) {
    restartArmedUntil = Date.now() + 3000;
    const btn = $('#restart-button');
    btn.classList.add('is-armed');
    btn.textContent = '重開?';
    btn.setAttribute('aria-label', '再按一次確認重新開始本局');
    showLiveAlert('再按一次「重開?」確認捨棄本局進度', 'accent');
    clearTimeout(restartArmTimer);
    restartArmTimer = setTimeout(disarmRestartButton, 3000);
    return;
  }
  disarmRestartButton();
  startGame(game.mode, !!dailyDay);
});
$('#undo-button').addEventListener('click', undoSnake);
const flashbackBtn = $('#flashback-button');
if (flashbackBtn) {
  flashbackBtn.addEventListener('pointerdown', event => { event.preventDefault(); triggerFlashbackStart(); });
  for (const evt of ['pointerup', 'pointercancel', 'pointerleave']) flashbackBtn.addEventListener(evt, triggerFlashbackEnd);
  flashbackBtn.addEventListener('keydown', event => { if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) { event.preventDefault(); triggerFlashbackStart(); } });
  flashbackBtn.addEventListener('keyup', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); triggerFlashbackEnd(); } });
}
$('#home-button').addEventListener('click', () => {
  if (duelSession) { confirmLeaveDuel(); return; }
  if (game && ['playing', 'ready', 'paused'].includes(game.status)) pauseGame();
  else home();
});
document.addEventListener('keydown', event => {
  if (event.target && ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return;
  if ($('#modal').open) {
    if ((event.key === 'r' || event.key === 'R') && !event.repeat && game?.status === 'finished' && lastResult && !duelSession) {
      event.preventDefault();
      startGame(lastResult.mode, !!lastResult.daily);
    }
    return;
  }
  if (duelSession?.room?.status === 'playing' && ['1', '2', '3'].includes(event.key) && !event.repeat) {
    const idx = Number(event.key) - 1;
    const tacticId = myDuelTactics(duelSession.room)[idx];
    if (tacticId) {
      event.preventDefault();
      castDuelTacticAction(tacticId);
    }
    return;
  }
  if ((event.key === 'p' || event.key === 'P' || event.key === 'Escape') && !event.repeat && !duelSession && game && ['playing', 'ready'].includes(game.status)) {
    event.preventDefault();
    pauseGame();
    return;
  }
  if (isBlinkMode(game?.mode) && game.status === 'playing' && (event.key === 'f' || event.key === 'F') && !event.repeat) {
    event.preventDefault();
    triggerFlashbackStart();
    return;
  }
  if (!isSnakeMode(game?.mode) || game.status !== 'playing') return;
  if (event.key === 'Backspace' || event.key === 'z' || event.key === 'Z') {
    event.preventDefault();
    undoSnake();
  }
});
document.addEventListener('keyup', event => {
  if (event.key === 'f' || event.key === 'F') triggerFlashbackEnd();
});
function openTool(callback) {
  if (duelSession && ['waiting', 'countdown', 'playing'].includes(duelSession.room?.status)) {
    toast('1v1 搶地進行中，請先結束或離開房間。');
    return;
  }
  if (game?.status === 'finished' && lastResult) {
    generation++;
    returningToResult = true;
  }
  if (game?.status === 'transition') { toast('正在換關，請稍後再開啟。'); return; }
  if (game && ['playing', 'ready'].includes(game.status)) {
    pauseGame();
    pendingPauseResume = null;
    returnToPause = true;
  }
  callback();
}
$('#topbar-sound-button')?.addEventListener('click', () => {
  saved.sound = !saved.sound;
  persist();
  updateSound();
  if (saved.sound) sound(true);
});
$('#support-button').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  openTool(showSupport);
});
$('#leader-button').addEventListener('click', () => openTool(() => showLeaderboard()));
$('#account-button').addEventListener('click', () => openTool(() => showAuth('account')));
for (const button of document.querySelectorAll('[data-lobby-tab]')) button.addEventListener('click', () => {
  closeShapeMenus();
  for (const tab of document.querySelectorAll('[data-lobby-tab]')) {
    const selected = tab === button;
    tab.setAttribute('aria-selected', String(selected));
    $(`#panel-${tab.dataset.lobbyTab}`).hidden = !selected;
  }
});
const SHAPE_ICON_SPECS = {
  circle: [['circle', { cx: 12, cy: 12, r: 8 }]],
  heart: [['path', { d: 'M12 20 4 12C-2 5 7-1 12 6c5-7 14-1 8 6Z' }]],
  chiikawa: [['path', { d: 'M8.5 7.2a2.6 2.6 0 1 0-3.7 3A7.6 7.6 0 0 0 12 20.5a7.6 7.6 0 0 0 7.2-10.3 2.6 2.6 0 1 0-3.7-3 7.5 7.5 0 0 0-7 0Z' }]],
  hachiware: [
    ['path', { d: 'M5.5 11.2 4.8 4.4l4.8 3a7.5 7.5 0 0 1 4.8 0l4.8-3-.7 6.8A7.4 7.4 0 0 1 12 20.5a7.4 7.4 0 0 1-6.5-9.3Z' }],
    ['path', { d: 'M7.2 10.6 12 8.8l4.8 1.8' }]
  ],
  usagi: [['path', { d: 'M10.4 9.2C9.8 5.2 8.7 2.5 7.4 2.7 6 2.9 5.9 6.3 6.6 10.3A6.8 6.8 0 0 0 12 21a6.8 6.8 0 0 0 5.4-10.7c.7-4 .6-7.4-.8-7.6-1.3-.2-2.4 2.5-3 6.5a6.6 6.6 0 0 0-3.2 0Z' }]],
  rakko: [
    ['path', { d: 'M5.2 9.5a2.3 2.3 0 0 0 .2 4.5 7.4 7.4 0 0 0 13.2 0 2.3 2.3 0 0 0 .2-4.5 7.3 7.3 0 0 0-13.6 0Z' }],
    ['path', { d: 'm10.8 7.6 2.4 2.2m0-2.2-2.4 2.2' }]
  ],
  momonga: [
    ['path', { d: 'M8.5 7.4a2.4 2.4 0 1 0-3.3 2.9C4 12.2 4.3 15 6.2 16.4c-.6 1.9.8 4.1 3.3 4.2h5c2.5-.1 3.9-2.3 3.3-4.2 1.9-1.4 2.2-4.2 1-6.1a2.4 2.4 0 1 0-3.3-2.9 7.2 7.2 0 0 0-7 0Z' }],
    ['path', { d: 'M8.5 14.2c1.1 1 2.4 1 3.5 0 1.1 1 2.4 1 3.5 0' }]
  ],
  kurimanju: [
    ['path', { d: 'M12 4.2C8.2 4.6 5.2 9.4 4.8 14.6c-.2 3.3 2.4 5.4 7.2 5.4s7.4-2.1 7.2-5.4c-.4-5.2-3.4-10-7.2-10.4Z' }],
    ['path', { d: 'M6.4 11.4c1.8 1 3.7 1.4 5.6 1.4s3.8-.4 5.6-1.4' }]
  ],
  shisa: [
    ['path', { d: 'M7.4 7.6C4.4 7 3 9.6 4.4 12.2c-1.4 1.8-.8 4.6 1.4 5.4.8 2 3.2 3 6.2 3s5.4-1 6.2-3c2.2-.8 2.8-3.6 1.4-5.4 1.4-2.6 0-5.2-3-4.6a7 7 0 0 0-9.2 0Z' }],
    ['path', { d: 'M8.8 11.6h1.6M13.6 11.6h1.6' }]
  ],
  furuhonya: [
    ['path', { d: 'M8.4 8.8C7.6 5 5 4.2 4.4 6.8c-.4 1.6.4 2.8 1.5 3.3A7 7 0 0 0 12 20.5a7 7 0 0 0 6.1-10.4c1.1-.5 1.9-1.7 1.5-3.3-.6-2.6-3.2-1.8-4 2a7 7 0 0 0-7.2 0Z' }],
    ['path', { d: 'M6.2 6.8 7.6 8.2M17.8 6.8l-1.4 1.4' }]
  ],
  ningyo: [
    ['circle', { cx: 12, cy: 7.4, r: 3.8 }],
    ['path', { d: 'M9.6 11c-.6 2.4-.2 4.6.8 6-2.4.7-3.4 2.4-2.2 3.6 1.4 1.2 3.1.2 3.8-1.4.7 1.6 2.4 2.6 3.8 1.4 1.2-1.2.2-2.9-2.2-3.6 1-1.4 1.4-3.6.8-6' }]
  ],
  siren: [
    ['path', { d: 'M8.4 6.8C5 5.4 2.8 7.8 4 11c.8 2 2.4 2.6 4.2 2.4-.4 1.8.2 3.4 1.2 4.4-2.6.6-3.8 2.4-2.2 3.4 1.8 1 3.6 0 4.8-1.4 1.2 1.4 3 2.4 4.8 1.4 1.6-1 .4-2.8-2.2-3.4 1-1 1.6-2.6 1.2-4.4 1.8.2 3.4-.4 4.2-2.4 1.2-3.2-1-5.6-4.4-4.2a5.4 5.4 0 0 0-7.2 0Z' }]
  ],
  hitoha: [
    ['circle', { cx: 12, cy: 14.4, r: 6 }],
    ['path', { d: 'M12 8.4c.4-3.4 3.4-5.2 6.4-4.6-.4 3-2.6 5-6.4 4.6Z' }]
  ],
  futaba: [
    ['circle', { cx: 12, cy: 14.6, r: 5.8 }],
    ['path', { d: 'M12 8.8c-.4-3.2-3.2-5-6.2-4.4.4 2.8 2.4 4.8 6.2 4.4Zm0 0c.4-3.2 3.2-5 6.2-4.4-.4 2.8-2.4 4.8-6.2 4.4Z' }]
  ],
  shimajiro: [
    ['path', { d: 'M12 3.4 14.8 8c3-.4 5.2 1.4 4.2 4.2 1 1.6.8 4.4-1.2 6-1.4 1.4-3.6 2.2-5.8 2.2s-4.4-.8-5.8-2.2c-2-1.6-2.2-4.4-1.2-6-1-2.8 1.2-4.6 4.2-4.2Z' }]
  ],
  yoroisan: [
    ['path', { d: 'M6 10a6 6 0 0 1 12 0v4l1.6 2.6c.4 1.6-.6 3.4-2.6 3.4H7c-2 0-3-1.8-2.6-3.4L6 14Z' }],
    ['path', { d: 'M7.5 11.2h9M12 11.2v3.6' }]
  ],
  chimera: [
    ['path', { d: 'M8.5 8.5C7 4.5 4.2 4.5 5 9c-2 .5-2.5 3.2-1 5-.6 3 1.8 6.5 8 6.5s8.6-3.5 8-6.5c1.5-1.8 1-4.5-1-5 .8-4.5-2-4.5-3.5-.5a7.2 7.2 0 0 0-7 0Z' }]
  ],
  kabutomushi: [
    ['path', { d: 'M9 8.8 7.6 4.2l2.4 1.8M15 8.8l1.4-4.6-2.4 1.8' }],
    ['path', { d: 'M6 14a6 6.2 0 1 0 12 0 6 5.2 0 1 0-12 0Z' }]
  ],
  anoko: [
    ['path', { d: 'M8.4 9.5C6.8 4.6 3.2 4.8 3.6 10c.2 1.8 1 2.8 1.8 3.2A7 7 0 0 0 12 20.6a7 7 0 0 0 6.6-7.4c.8-.4 1.6-1.4 1.8-3.2.4-5.2-3.2-5.4-4.8-.5a6.6 6.6 0 0 0-7.2 0Z' }]
  ],
  goblin: [
    ['path', { d: 'M6.4 10.6C3.2 10 2.4 12.2 4.4 14l1.4.8A6.8 6.8 0 0 0 12 20.6a6.8 6.8 0 0 0 6.2-5.8l1.4-.8c2-1.8 1.2-4-2-3.4a6.4 6.4 0 0 0-11.2 0Z' }]
  ],
  pajama: [
    ['path', { d: 'M7 8.4a5.4 5.4 0 0 1 10 0c2.2.4 3 3 1.4 4.8 1.2 2.2.6 5.6-2 6.8a9 9 0 0 1-8.8 0c-2.6-1.2-3.2-4.6-2-6.8-1.6-1.8-.8-4.4 1.4-4.8Z' }],
    ['circle', { cx: 12, cy: 13.4, r: 3.4 }]
  ],
  hellokitty: [
    ['path', { d: 'M8.4 8.2 5.4 4.6 5 10.6A7.2 7.2 0 0 0 12 20.4a7.2 7.2 0 0 0 7-9.8l-.4-6-3 3.6a7.4 7.4 0 0 0-7.2 0Z' }],
    ['circle', { cx: 16.8, cy: 7.4, r: 1.5 }]
  ],
  mymelody: [
    ['path', { d: 'M9.6 10.2C9.2 5.2 7.8 3 6.2 3.2 4.6 3.4 4.4 7.6 5.4 12A7 7 0 0 0 12 20.6a7 7 0 0 0 6.6-8.4c2.4-1.2 2.6-5.2.2-6.4-2-1-4.4 1.4-5.2 4.4a6 6 0 0 0-4 0Z' }]
  ],
  kuromi: [
    ['path', { d: 'M8.2 9.4 4.2 4.4 5.6 11A7.2 7.2 0 0 0 12 20.6a7.2 7.2 0 0 0 6.4-9.6l1.4-6.6-4 5a7.2 7.2 0 0 0-7.6 0Z' }],
    ['circle', { cx: 4, cy: 4.4, r: 1 }],
    ['circle', { cx: 20, cy: 4.4, r: 1 }]
  ],
  cinnamoroll: [
    ['path', { d: 'M7 11.4c-3.2 0-4.6 2.2-3.8 4.4.6 1.8 2.4 2.4 4.2 1.4A6.2 6.2 0 0 0 12 20a6.2 6.2 0 0 0 4.6-2.8c1.8 1 3.6.4 4.2-1.4.8-2.2-.6-4.4-3.8-4.4a5.4 5.4 0 0 0-10 0Z' }]
  ],
  pompompurin: [
    ['path', { d: 'M8 8.4a4.6 3 0 0 1 8 0c2.8 1.6 4.4 5.2 3.4 8.2-1 2.8-3.8 4-7.4 4s-6.4-1.2-7.4-4C3.6 13.6 5.2 10 8 8.4Z' }],
    ['path', { d: 'M12 4.2v1.6M8.2 8.2h7.6' }]
  ],
  pochacco: [
    ['path', { d: 'M7.4 9.2C4.4 9.8 3.2 13 4.4 15.6c.8 1.6 2.2 1.8 3 1.4A5.8 5.8 0 0 0 12 20.6a5.8 5.8 0 0 0 4.6-3.6c.8.4 2.2.2 3-1.4 1.2-2.6 0-5.8-3-6.4a5.4 5.4 0 0 0-9.2 0Z' }]
  ],
  pikachu: [
    ['path', { d: 'M8.4 10.2 3.8 4.2l2.4 7.8A6.8 6.8 0 0 0 12 20.6a6.8 6.8 0 0 0 5.8-8.6l2.4-7.8-4.6 6a7.2 7.2 0 0 0-7.2 0Z' }]
  ],
  eevee: [
    ['path', { d: 'M8.8 10.4 4 4.2l2.2 8.2c-2.2 1.6-2.2 4.8 0 6.2 1.4 1.4 3.6 2 5.8 2s4.4-.6 5.8-2c2.2-1.4 2.2-4.6 0-6.2L20 4.2l-4.8 6.2a6.6 6.6 0 0 0-6.4 0Z' }]
  ],
  snorlax: [
    ['path', { d: 'M8.4 7.4 6.6 4.6 6 8.8c-2 1.4-2.8 3.6-2.2 5.8-.6 3 1.8 6 8.2 6s8.8-3 8.2-6c.6-2.2-.2-4.4-2.2-5.8l-.6-4.2-1.8 2.8a6.8 6.8 0 0 0-7.2 0Z' }]
  ],
  jigglypuff: [
    ['path', { d: 'M8.4 7.8 5.4 5l.4 5A7.2 7.2 0 0 0 12 20.6a7.2 7.2 0 0 0 6.2-10.6l.4-5-3 2.8a4 4 0 0 0-7.2 0Z' }],
    ['path', { d: 'M10.4 8.2a2 2 0 1 1 3.2 0' }]
  ],
  gengar: [
    ['path', { d: 'M8.8 8.4 4.2 4l1.4 7.4A7.4 7.4 0 0 0 12 20.6a7.4 7.4 0 0 0 6.4-9.2L19.8 4l-4.6 4.4-1.6-1.8L12 8.2l-1.6-1.6Z' }]
  ],
  psyduck: [
    ['path', { d: 'M12 4v2.6M9.8 5l1.2 1.8M14.2 5 13 6.8' }],
    ['path', { d: 'M7.4 11.4a4.8 4.8 0 0 1 9.2 0c2 1.4 2.6 4.6 1 6.8-1.2 1.6-3.4 2.4-5.6 2.4s-4.4-.8-5.6-2.4c-1.6-2.2-1-5.4 1-6.8Z' }]
  ],
  totoro: [
    ['path', { d: 'M9.6 8.6 8 3.4 6.6 9.8C4 12.2 3.8 16.8 6.4 19.2c1.6 1.2 3.6 1.6 5.6 1.6s4-.4 5.6-1.6c2.6-2.4 2.4-7-.2-9.4L16 3.4l-1.6 5.2a6.4 6.4 0 0 0-4.8 0Z' }]
  ],
  calcifer: [
    ['path', { d: 'M12 3.4c1.8 2.4 2.2 4.6 2.8 6.2 1.4-2.2 3.6-2 3.8.8 1.6 2.4 1.6 6.6-.8 8.6-1.4 1.2-3.4 1.6-5.8 1.6s-4.4-.4-5.8-1.6c-2.4-2-2.4-6.2-.8-8.6.2-2.8 2.4-3 3.8-.8.6-1.6 1-3.8 2.8-6.2Z' }]
  ],
  kirby: [
    ['path', { d: 'M6.2 10.6a6.4 6.4 0 0 1 11.6 0c2.2.2 2.8 2.4 1 3.8 0 2-1 3.6-2.4 4.4.8 1.4-.6 2.2-2.6 1.6a6 6 0 0 1-3.6 0c-2 .6-3.4-.2-2.6-1.6-1.4-.8-2.4-2.4-2.4-4.4-1.8-1.4-1.2-3.6 1-3.8Z' }]
  ],
  noface: [
    ['path', { d: 'M12 3.4c3.4 0 5.4 2.6 6 6.6l1 7.6c.2 2.2-2.2 3.2-7 3.2s-7.2-1-7-3.2l1-7.6c.6-4 2.6-6.6 6-6.6Z' }],
    ['ellipse', { cx: 12, cy: 9.8, rx: 2.6, ry: 3.4 }]
  ],
  snoopy: [
    ['path', { d: 'M11.6 5.4c3.2 0 4.8 2 5.2 4.2 2.6.2 4.4 1.6 4.2 4.2-.2 2.6-2.4 3.8-5.2 4-1 2-3.2 2.8-5.8 2.8-3.4 0-5.8-1.8-5.8-5 0-2.4.8-4.4 1.8-6 .8-2.6 2.8-4.2 5.6-4.2Z' }],
    ['path', { d: 'M7.4 11.2c-.8 2-.8 4.4.6 5.4' }]
  ],
  shirokuma: [
    ['path', { d: 'M8.6 7.4a2.2 2.2 0 1 0-3.2 2.6C3.8 12.6 3.8 16.8 6.4 19c1.4 1.2 3.4 1.6 5.6 1.6s4.2-.4 5.6-1.6c2.6-2.2 2.6-6.4 1-9a2.2 2.2 0 1 0-3.2-2.6 6.6 6.6 0 0 0-6.8 0Z' }]
  ],
  hexagon: [
    ['path', { d: 'M12 3 19.8 7.5v9L12 21 4.2 16.5v-9Z' }],
    ['path', { d: 'M12 8.2 15.3 10.1v3.8L12 15.8l-3.3-1.9v-3.8Z' }]
  ],
  octagram: [['path', { d: 'M12 3 14.1 7 18.4 5.6 17 9.9 21 12 17 14.1 18.4 18.4 14.1 17 12 21 9.9 17 5.6 18.4 7 14.1 3 12 7 9.9 5.6 5.6 9.9 7Z' }]],
  butterfly: [
    ['path', { d: 'M12 7v11' }],
    ['path', { d: 'M12 10.5C9.5 5.8 3.6 5.2 3.8 10c.1 2.2 1.8 3.4 4.2 3.6-2.5.7-3.4 3.2-1.8 5 1.7 1.8 4.4.8 5.8-2.2 1.4 3 4.1 4 5.8 2.2 1.6-1.8.7-4.3-1.8-5 2.4-.2 4.1-1.4 4.2-3.6.2-4.8-5.7-4.2-8.2.5Z' }]
  ],
  brain: [
    ['path', { d: 'M12 5.2v13.6' }],
    ['path', { d: 'M12 6.5c-1.3-1.7-4.3-1.5-5.3.7-2.2.4-3.4 2.7-2.4 4.8-1.2 1.7-.4 4.4 1.8 5 .9 2.2 4.2 2.6 5.9.8 1.7 1.8 5 1.4 5.9-.8 2.2-.6 3-3.3 1.8-5 1-2.1-.2-4.4-2.4-4.8-1-2.2-4-2.4-5.3-.7Z' }]
  ]
};
function makeShapeIcon(id) {
  const icon = svgNode('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  for (const [tag, attrs] of SHAPE_ICON_SPECS[id] || []) icon.append(svgNode(tag, attrs));
  return icon;
}
function shapeGroupLabel(id) {
  return SHAPE_GROUPS.find(group => group.shapes.includes(id))?.label || '';
}
function closeShapeMenus(except = null) {
  for (const fieldset of document.querySelectorAll('#lobby .shapes')) {
    if (fieldset === except) continue;
    const trigger = fieldset.querySelector('.shape-trigger');
    const menu = fieldset.querySelector('.shape-menu');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    if (menu) menu.hidden = true;
    fieldset.classList.remove('is-open');
  }
}
function syncShapeGroupCounters() {
  for (const group of SHAPE_GROUPS) {
    if (group.free) continue;
    const unlockedInGroup = group.shapes.filter(id => isShapeUnlocked(id, saved.unlockedShapes)).length;
    for (const el of document.querySelectorAll(`#lobby .shape-group[data-shape-group="${group.id}"] .shape-group-title small`)) {
      el.textContent = `${unlockedInGroup}/${group.shapes.length} · ${CARTOON_UNLOCK_COST} 幣`;
    }
  }
}
function syncShapeUI(allowLocked = false) {
  if (!allowLocked && !duelSession && !game && !isShapeUnlocked(shape, saved.unlockedShapes)) shape = 'butterfly';
  const label = SHAPE_LABELS[shape] || '蝴蝶';
  const groupLabel = shapeGroupLabel(shape);
  for (const trigger of document.querySelectorAll('#lobby .shape-trigger')) {
    const current = trigger.querySelector('.shape-trigger-current');
    if (current) {
      current.replaceChildren(makeShapeIcon(shape), text('span', label, 'shape-trigger-label'));
    }
    const badge = trigger.querySelector('.shape-trigger-group');
    if (badge) badge.textContent = groupLabel;
    trigger.setAttribute('aria-label', `選擇盤面，目前為${label}（${groupLabel}）`);
  }
  for (const item of document.querySelectorAll('[data-shape]')) {
    const id = item.dataset.shape;
    const unlocked = isShapeUnlocked(id, saved.unlockedShapes);
    item.setAttribute('aria-pressed', String(id === shape));
    item.dataset.locked = String(!unlocked);
    item.classList.toggle('is-locked', !unlocked);
    let tag = item.querySelector('.shape-lock-tag');
    if (tag && !unlocked) {
      tag.textContent = `🔒 ${CARTOON_UNLOCK_COST}`;
    } else if (!unlocked) {
      tag = text('small', `🔒 ${CARTOON_UNLOCK_COST}`, 'shape-lock-tag');
      item.append(tag);
    } else if (tag) {
      tag.remove();
    }
  }
  syncShapeGroupCounters();
}
function renderShapePreviewSvg(shapeId) {
  const svg = svgNode('svg', { viewBox: '0 0 500 500', 'aria-hidden': 'true' });
  const frag = document.createDocumentFragment();
  for (const [i, cell] of geometry(shapeId).entries()) {
    frag.append(svgNode('polygon', { points: cell.pointsStr || cell.polygon.map(p => p.join(',')).join(' '), fill: i % 4 === 0 ? '#fffdf8' : PALETTE[i % 6], stroke: '#b9b5ab', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }));
  }
  svg.append(frag);
  return svg;
}
function buildCollectionBar() {
  const bar = text('div', '', 'collection-bar');
  bar.id = 'collection-bar';
  bar.setAttribute('aria-label', '專注幣、盤面圖鑑與每日任務');

  const unlockedTotal = FREE_SHAPES.length + (saved.unlockedShapes?.length || 0);
  const allTotal = SHAPES.length;
  const remainingLocked = LOCKABLE_SHAPES.length - (saved.unlockedShapes?.length || 0);
  const canUnlock = (saved.coins || 0) >= CARTOON_UNLOCK_COST && remainingLocked > 0;

  const coinsBtn = document.createElement('button');
  coinsBtn.type = 'button';
  coinsBtn.id = 'coins-button';
  coinsBtn.className = `collection-pill${canUnlock ? ' can-unlock' : ''}`;
  coinsBtn.setAttribute('aria-label', '開啟盤面圖鑑與專注幣');
  const coinsMain = text('span', '', 'collection-pill-main');
  const coinIcon = text('span', '🪙', 'coin-icon');
  coinIcon.setAttribute('aria-hidden', 'true');
  const coinsCount = text('strong', String(saved.coins || 0));
  coinsCount.id = 'coins-count';
  coinsMain.append(coinIcon, coinsCount, text('span', ' 幣', 'collection-pill-unit'));
  const coinsSub = text('span', `圖鑑 ${unlockedTotal}/${allTotal}`, 'collection-pill-sub');
  coinsSub.id = 'collection-progress';
  const coinsCopy = text('span', '', 'collection-pill-copy');
  coinsCopy.append(coinsMain, coinsSub);
  const coinsArrow = text('span', '›', 'collection-pill-arrow');
  coinsArrow.setAttribute('aria-hidden', 'true');
  coinsBtn.append(coinsCopy, coinsArrow);
  coinsBtn.addEventListener('click', () => showCollectionHub('shapes', { returnToProfile: true }));

  const streak = sanitizeStreak(saved.streak);
  const qState = sanitizeDailyQuestState(saved.dailyQuestState, daily.day);
  const quests = dailyQuestsFor(daily.day);
  const doneCount = quests.filter(q => qState.claimed.includes(q.id)).length;

  const questsBtn = document.createElement('button');
  questsBtn.type = 'button';
  questsBtn.id = 'quests-button';
  questsBtn.className = 'collection-pill quests-pill';
  questsBtn.setAttribute('aria-label', '開啟每日任務與連勝獎勵');
  const streakEl = text('strong', `🔥 ${streak.count}天`, 'collection-pill-main');
  streakEl.id = 'streak-badge';
  const questsSub = text('span', `任務 ${doneCount}/${quests.length}`, 'collection-pill-sub');
  questsSub.id = 'quests-progress';
  const questsCopy = text('span', '', 'collection-pill-copy');
  questsCopy.append(streakEl, questsSub);
  const questsArrow = text('span', '›', 'collection-pill-arrow');
  questsArrow.setAttribute('aria-hidden', 'true');
  questsBtn.append(questsCopy, questsArrow);
  questsBtn.addEventListener('click', () => showCollectionHub('quests', { returnToProfile: true }));

  bar.append(coinsBtn, questsBtn);
  return bar;
}
function renderLobbyProgress() {
  const host = $('#lobby-progress');
  if (!host) return;
  const coins = saved.coins || 0;
  const unlockedTotal = FREE_SHAPES.length + (saved.unlockedShapes?.length || 0);
  const allTotal = SHAPES.length;
  const remainingLocked = LOCKABLE_SHAPES.length - (saved.unlockedShapes?.length || 0);
  const canUnlock = coins >= CARTOON_UNLOCK_COST && remainingLocked > 0;
  const pct = remainingLocked > 0 ? Math.min(100, Math.round((coins / CARTOON_UNLOCK_COST) * 100)) : 100;
  const streak = sanitizeStreak(saved.streak);
  const qState = sanitizeDailyQuestState(saved.dailyQuestState, daily.day);
  const quests = dailyQuestsFor(daily.day);
  const doneCount = quests.filter(q => qState.claimed.includes(q.id)).length;

  const coinBtn = document.createElement('button');
  coinBtn.type = 'button';
  coinBtn.id = 'lobby-coins-pill';
  coinBtn.className = `lobby-stat-pill coin-stat${canUnlock ? ' can-unlock' : ''}`;
  coinBtn.setAttribute('aria-label', `目前 ${coins} 專注幣，已解鎖 ${unlockedTotal}/${allTotal} 款盤面，點擊開啟圖鑑`);
  const coinTop = text('span', '', 'lobby-stat-top');
  coinTop.append(makeUiIcon('coin', 'ui-svg'), text('strong', `${coins} 幣`), text('em', canUnlock ? '可解鎖' : `圖鑑 ${unlockedTotal}/${allTotal}`, 'lobby-stat-tag'));
  const meter = text('span', '', 'lobby-stat-meter');
  const fill = document.createElement('span');
  fill.style.width = `${pct}%`;
  meter.append(fill);
  coinBtn.append(coinTop, meter);
  coinBtn.addEventListener('click', () => showCollectionHub('shapes'));

  const questBtn = document.createElement('button');
  questBtn.type = 'button';
  questBtn.id = 'lobby-quests-pill';
  questBtn.className = 'lobby-stat-pill quest-stat';
  questBtn.setAttribute('aria-label', `連續專注 ${streak.count} 天，今日任務完成 ${doneCount}/${quests.length}，點擊查看`);
  const questTop = text('span', '', 'lobby-stat-top');
  questTop.append(makeUiIcon('flame', 'ui-svg'), text('strong', `${streak.count} 天連勝`), text('em', `任務 ${doneCount}/${quests.length}`, 'lobby-stat-tag'));
  const questSub = text('span', doneCount >= quests.length ? '今日任務已全數領取' : '通關＋零失誤速賺專注幣', 'lobby-stat-sub');
  questBtn.append(questTop, questSub);
  questBtn.addEventListener('click', () => showCollectionHub('quests'));

  host.replaceChildren(coinBtn, questBtn);
}
function updateCollectionBar() {
  const coinsEl = $('#coins-count');
  const progressEl = $('#collection-progress');
  const coinsBtn = $('#coins-button');
  const streakEl = $('#streak-badge');
  const questsEl = $('#quests-progress');
  const accountBtn = $('#account-button');
  const unlockedTotal = FREE_SHAPES.length + (saved.unlockedShapes?.length || 0);
  const allTotal = SHAPES.length;
  const remainingLocked = LOCKABLE_SHAPES.length - (saved.unlockedShapes?.length || 0);
  const canUnlock = (saved.coins || 0) >= CARTOON_UNLOCK_COST && remainingLocked > 0;
  if (coinsEl) coinsEl.textContent = String(saved.coins || 0);
  if (progressEl) progressEl.textContent = `圖鑑 ${unlockedTotal}/${allTotal}`;
  if (coinsBtn) coinsBtn.classList.toggle('can-unlock', canUnlock);
  if (accountBtn) {
    accountBtn.classList.toggle('has-unlock', canUnlock);
    if (canUnlock) accountBtn.title = `專注幣已滿 ${CARTOON_UNLOCK_COST}，點此解鎖新盤面！`;
    else accountBtn.removeAttribute('title');
  }
  const streak = sanitizeStreak(saved.streak);
  if (streakEl) streakEl.textContent = `🔥 ${streak.count}天`;
  const qState = sanitizeDailyQuestState(saved.dailyQuestState, daily.day);
  const quests = dailyQuestsFor(daily.day);
  const doneCount = quests.filter(q => qState.claimed.includes(q.id)).length;
  if (questsEl) questsEl.textContent = `任務 ${doneCount}/${quests.length}`;
  renderLobbyProgress();
  renderShapeShowcase();
  syncShapeGroupCounters();
}
function buildRewardCard(reward) {
  if (!reward || !reward.total) return null;
  const card = text('div', '', 'reward-card');
  const head = text('div', '', 'reward-head');
  head.append(text('span', `🪙 本局獲得 +${reward.total} 專注幣`), text('small', `餘額 ${saved.coins || 0}`));
  const chips = text('div', '', 'reward-chips');
  for (const item of reward.breakdown) {
    chips.append(text('span', `${item.label} +${item.amount}`, 'reward-chip'));
  }
  card.append(head, chips);
  const remainingLocked = LOCKABLE_SHAPES.length - (saved.unlockedShapes?.length || 0);
  if (remainingLocked > 0) {
    const coins = saved.coins || 0;
    const pct = Math.min(100, Math.round((coins / CARTOON_UNLOCK_COST) * 100));
    const meter = text('div', '', 'coin-meter');
    const fill = document.createElement('div');
    fill.style.width = `${pct}%`;
    meter.append(fill);
    card.append(meter);
    if (coins >= CARTOON_UNLOCK_COST) {
      const btn = action(`✨ 專注幣已滿 ${CARTOON_UNLOCK_COST}！前往盤面圖鑑解鎖新角色 →`, () => {
        if (duelSession?.room?.status === 'finished') returningToResult = true;
        showCollectionHub('shapes');
      }, 'primary reward-unlock-cta');
      card.append(btn);
    } else {
      card.append(text('p', `再收集 ${CARTOON_UNLOCK_COST - coins} 專注幣即可解鎖下一款卡通盤面（尚有 ${remainingLocked} 款待解鎖）`, 'quest-card-sub'));
    }
  }
  return card;
}
function showUnlockShapeModal(shapeId, returnToHub = false, returnToProfile = false) {
  const label = SHAPE_LABELS[shapeId] || shapeId;
  const coins = saved.coins || 0;
  const canAfford = coins >= CARTOON_UNLOCK_COST;
  const hasUser = Boolean(cloud.user);
  const hasProfile = Boolean(cloud.user && cloud.profile?.nicknameKey);
  const content = text('div', '', 'center');
  const previewWrap = text('div', '', 'unlock-preview-svg');
  previewWrap.append(renderShapePreviewSvg(shapeId));
  content.append(
    previewWrap,
    text('p', `卡通圖形 · 需花費 ${CARTOON_UNLOCK_COST} 專注幣解鎖（跟隨玩家帳號）`, 'muted')
  );
  const meter = text('div', '', 'coin-meter');
  const fill = document.createElement('div');
  fill.style.width = `${Math.min(100, Math.round((coins / CARTOON_UNLOCK_COST) * 100))}%`;
  meter.append(fill);
  content.append(meter);
  const notice = text('p', '', 'notice');
  notice.setAttribute('role', 'status');
  if (!hasUser) {
    content.append(text('p', '卡通圖形的解鎖紀錄會綁定至你的玩家帳號（跨裝置同步），不會只儲存在本機瀏覽器。', 'claim'));
    if (cloud.firebaseReady) {
      const loginBtn = action(`登入帳號以解鎖「${label}」`, () => showAuth('login'));
      loginBtn.id = 'login-to-unlock-shape';
      content.append(loginBtn);
    } else {
      content.append(text('p', '目前雲端帳號服務尚未連線，請確認網路並登入帳號後再解鎖。', 'muted'));
    }
  } else if (!hasProfile) {
    content.append(
      text('p', '請先設定遊戲暱稱，即可將卡通盤面解鎖紀錄保存至你的帳號。', 'claim'),
      action(`設定暱稱以解鎖「${label}」`, () => showProfile())
    );
  } else if (canAfford) {
    const unlockBtn = action(`🪙 花費 ${CARTOON_UNLOCK_COST} 專注幣解鎖「${label}」`, async () => {
      if (unlockBtn.disabled) return;
      unlockBtn.disabled = true;
      notice.textContent = '';
      try {
        const res = await cloud.unlockShape(shapeId, { coins: saved.coins, clearedModes: saved.clearedModes, streak: saved.streak });
        saved.coins = res.coins;
        saved.unlockedShapes = res.unlockedShapes;
        persist();
        shape = shapeId;
        syncShapeUI();
        renderPreview();
        updateCollectionBar();
        sound(true);
        toast(`已解鎖並套用「${label}」！已儲存至你的帳號，剩餘 ${saved.coins} 專注幣。`);
        if (returnToHub) showCollectionHub('shapes', { returnToProfile });
        else $('#modal').close();
      } catch (error) {
        notice.textContent = cloud.cloudError(error);
        unlockBtn.disabled = false;
      }
    });
    unlockBtn.id = 'confirm-unlock-shape';
    content.append(text('p', `目前擁有 ${coins} 專注幣，解鎖後剩餘 ${coins - CARTOON_UNLOCK_COST} 專注幣。`, 'muted'), unlockBtn, notice);
  } else {
    content.append(
      text('p', `目前擁有 ${coins} 專注幣，還差 ${CARTOON_UNLOCK_COST - coins} 專注幣！通關每局 +${COIN_CLEAR_REWARD}、零失誤 +${COIN_ZERO_MISTAKE_BONUS}，每日任務每題 +15。`, 'claim'),
      action('查看今日專注任務（快速賺幣）', () => showCollectionHub('quests', { returnToProfile }), 'secondary')
    );
  }
  if (returnToHub) content.append(action('返回盤面圖鑑', () => showCollectionHub('shapes', { returnToProfile }), 'text-button'));
  modal(`解鎖「${label}」盤面`, content);
}
function showCollectionHub(activeTab = 'shapes', { returnToProfile = false } = {}) {
  const content = text('div', '');
  const tabs = text('div', '', 'duel-hub-tabs');
  tabs.setAttribute('role', 'tablist');
  const shapesTab = text('button', `盤面圖鑑（${FREE_SHAPES.length + (saved.unlockedShapes?.length || 0)}/${SHAPES.length}）`);
  shapesTab.type = 'button'; shapesTab.setAttribute('role', 'tab');
  const questsTab = text('button', '每日任務與獎勵');
  questsTab.type = 'button'; questsTab.setAttribute('role', 'tab');
  tabs.append(shapesTab, questsTab);
  const body = text('div', '');
  const renderTab = tab => {
    shapesTab.setAttribute('aria-selected', String(tab === 'shapes'));
    questsTab.setAttribute('aria-selected', String(tab === 'quests'));
    body.replaceChildren();
    const stat = text('div', '', 'collection-header-stat');
    stat.append(text('span', '🪙 目前專注幣餘額'), text('strong', `${saved.coins || 0} 幣`));
    body.append(stat);
    if (tab === 'shapes') {
      let accountNoteShown = false;
      for (const group of SHAPE_GROUPS) {
        const unlockedInGroup = group.shapes.filter(id => isShapeUnlocked(id, saved.unlockedShapes)).length;
        const heading = text('h3', `${group.label}（${unlockedInGroup} / ${group.shapes.length}）`, 'footprint-section-title');
        if (!group.free && !cloud.user && !accountNoteShown) {
          accountNoteShown = true;
          const accountNote = text('p', '☁ 卡通圖形解鎖紀錄跟隨玩家帳號（跨裝置同步），登入帳號後即可使用專注幣解鎖。', 'claim');
          body.append(accountNote, heading);
        } else {
          body.append(heading);
        }
        const grid = text('div', '', 'collection-grid');
        for (const id of group.shapes) {
          const unlocked = isShapeUnlocked(id, saved.unlockedShapes);
          const card = document.createElement('button');
          card.type = 'button';
          card.className = `collection-card${unlocked ? (id === shape ? ' is-active' : '') : ' is-locked'}`;
          card.dataset.collectionShape = id;
          const copy = text('span', '', 'collection-card-copy');
          copy.append(
            text('strong', SHAPE_LABELS[id]),
            text('small', unlocked ? (id === shape ? '使用中' : '點擊套用') : `🔒 ${CARTOON_UNLOCK_COST} 專注幣`)
          );
          card.append(makeShapeIcon(id), copy);
          card.addEventListener('click', () => {
            if (unlocked) {
              shape = id;
              syncShapeUI();
              renderPreview();
              toast(`已切換為「${SHAPE_LABELS[id]}」盤面。`);
              $('#modal').close();
            } else {
              showUnlockShapeModal(id, true, returnToProfile);
            }
          });
          grid.append(card);
        }
        body.append(grid);
      }
    } else {
      const streak = sanitizeStreak(saved.streak);
      const checkedToday = streak.lastDay === daily.day;
      const nextStreakBonus = streakBonusFor(checkedToday ? streak.count + 1 : streak.count + 1);
      const streakBox = text('div', '', 'streak-banner');
      streakBox.append(
        text('strong', `🔥 連續專注打卡：${streak.count} 天`),
        text('p', checkedToday
          ? `今日已完成打卡！明天繼續通關可領取 +${nextStreakBonus} 專注幣（上限 +20 幣）。`
          : `今日首局通關即領取 +${streakBonusFor(streak.lastDay ? streak.count + 1 : 1)} 專注幣連勝獎勵！`)
      );
      body.append(streakBox);
      body.append(text('h3', `今日專注任務（${daily.day} · ${formatResetCountdown()}）`, 'footprint-section-title'));
      const qState = sanitizeDailyQuestState(saved.dailyQuestState, daily.day);
      for (const quest of dailyQuestsFor(daily.day)) {
        const done = qState.claimed.includes(quest.id);
        const cur = Math.min(quest.target, qState.counts[quest.id] || 0);
        const card = text('div', '', `quest-card${done ? ' is-done' : ''}`);
        const top = text('div', '', 'quest-card-top');
        top.append(text('span', quest.title), text('span', done ? '已領取 ✓' : `+${quest.reward} 幣`, 'quest-reward-badge'));
        const meter = text('div', '', 'coin-meter');
        const fill = document.createElement('div');
        fill.style.width = `${Math.round((cur / quest.target) * 100)}%`;
        meter.append(fill);
        card.append(top, meter, text('p', `進度：${cur} / ${quest.target}`, 'quest-card-sub'));
        body.append(card);
      }
      const explored = saved.clearedModes?.length || 0;
      const exploreCard = text('div', '', 'quest-card');
      const exploreTop = text('div', '', 'quest-card-top');
      exploreTop.append(text('span', `🧭 全模式首次通關探索（${explored} / ${ALL_EXPLORE_MODES.length}）`), text('span', `每模式 +${COIN_FIRST_CLEAR_BONUS} 幣`, 'quest-reward-badge'));
      exploreCard.append(exploreTop, text('p', `常駐獎勵：通關 +${COIN_CLEAR_REWARD} 幣 · 單局零失誤 +${COIN_ZERO_MISTAKE_BONUS} 幣 · 刷新個人最佳（PB）+${COIN_PB_BONUS} 幣`, 'quest-card-sub'));
      body.append(exploreCard);
    }
  };
  shapesTab.addEventListener('click', () => renderTab('shapes'));
  questsTab.addEventListener('click', () => renderTab('quests'));
  content.append(tabs, body);
  if (returnToProfile) {
    content.append(action('← 返回你的專注足跡', () => showAuth('account'), 'text-button'));
  }
  renderTab(activeTab);
  modal('盤面圖鑑與專注幣', content);
  $('#modal').classList.add('collection-modal');
}
function renderShapeSelectors() {
  for (const [index, fieldset] of [...document.querySelectorAll('#lobby .shapes')].entries()) {
    const legend = fieldset.querySelector('legend') || text('legend', '選擇盤面');
    fieldset.replaceChildren(legend);
    const menuId = `shape-menu-${index}`;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'shape-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', menuId);
    const current = text('div', '', 'shape-trigger-current');
    const groupBadge = text('em', '', 'shape-trigger-group');
    const chevron = svgNode('svg', { viewBox: '0 0 24 24', class: 'shape-chevron', 'aria-hidden': 'true' });
    chevron.append(svgNode('path', { d: 'm6 9 6 6 6-6' }));
    const meta = text('div', '', 'shape-trigger-meta');
    meta.append(groupBadge, chevron);
    trigger.append(current, meta);
    const menu = document.createElement('div');
    menu.id = menuId;
    menu.className = 'shape-menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', '選擇盤面');
    menu.hidden = true;
    const filterBar = text('div', '', 'shape-filter-bar');
    const filterDefs = [
      { id: 'all', label: `全部 ${SHAPES.length}` },
      ...SHAPE_GROUPS.map(g => ({ id: g.id, label: g.label.replace('系列', '').replace('圖形', '') }))
    ];
    let activeFilter = 'all';
    const applyFilter = nextId => {
      activeFilter = nextId;
      for (const pill of filterBar.querySelectorAll('.shape-filter-pill')) {
        pill.setAttribute('aria-pressed', String(pill.dataset.filterGroup === activeFilter));
      }
      for (const sec of menu.querySelectorAll('.shape-group')) {
        sec.hidden = activeFilter !== 'all' && sec.dataset.shapeGroup !== activeFilter;
      }
    };
    for (const f of filterDefs) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'shape-filter-pill';
      pill.dataset.filterGroup = f.id;
      pill.setAttribute('aria-pressed', String(f.id === 'all'));
      pill.textContent = f.label;
      pill.addEventListener('click', () => applyFilter(f.id));
      filterBar.append(pill);
    }
    const menuScroll = text('div', '', 'shape-menu-scroll');
    menu.append(filterBar, menuScroll);
    for (const group of SHAPE_GROUPS) {
      const section = document.createElement('section');
      section.className = 'shape-group';
      section.dataset.shapeGroup = group.id;
      const heading = text('div', group.label, 'shape-group-title');
      heading.append(text('small', String(group.shapes.length)));
      const options = text('div', '', 'shape-options');
      for (const id of group.shapes) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'shape-option';
        button.dataset.shape = id;
        button.setAttribute('aria-pressed', String(id === shape));
        button.append(makeShapeIcon(id), text('span', SHAPE_LABELS[id]));
        button.addEventListener('click', () => {
          closeShapeMenus();
          if (!isShapeUnlocked(id, saved.unlockedShapes)) {
            showUnlockShapeModal(id, false);
            return;
          }
          shape = id;
          syncShapeUI();
          renderPreview();
          renderShapeShowcase();
          trigger.focus();
        });
        options.append(button);
      }
      section.append(heading, options);
      menuScroll.append(section);
    }
    trigger.addEventListener('click', () => {
      const opening = menu.hidden;
      closeShapeMenus(opening ? fieldset : null);
      menu.hidden = !opening;
      trigger.setAttribute('aria-expanded', String(opening));
      fieldset.classList.toggle('is-open', opening);
    });
    menu.addEventListener('keydown', event => {
      const items = [...menu.querySelectorAll('.shape-group:not([hidden]) .shape-option')];
      const idx = items.indexOf(document.activeElement);
      if (event.key === 'Escape') {
        event.preventDefault();
        closeShapeMenus();
        trigger.focus();
      } else if (event.key === 'ArrowDown' && items.length) {
        event.preventDefault();
        items[(idx + 1 + items.length) % items.length].focus();
      } else if (event.key === 'ArrowUp' && items.length) {
        event.preventDefault();
        items[(idx - 1 + items.length) % items.length].focus();
      }
    });
    fieldset.append(trigger, menu);
  }
  syncShapeUI();
}
document.addEventListener('click', event => {
  if (!event.target.closest('#lobby .shapes')) closeShapeMenus();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const openFieldset = document.querySelector('#lobby .shapes.is-open');
  if (!openFieldset) return;
  const trigger = openFieldset.querySelector('.shape-trigger');
  closeShapeMenus();
  trigger?.focus();
});
renderShapeSelectors();
$('#modal').addEventListener('cancel', event => {
  if ($('#modal').dataset.dismissible === 'false') { event.preventDefault(); return; }
  stopDuelLobby();
  if (pendingPauseResume) {
    event.preventDefault();
    const resume = pendingPauseResume;
    pendingPauseResume = null;
    resume();
  }
});
$('#modal').addEventListener('close', () => {
  stopDuelLobby();
  if (pendingPauseResume) {
    const resume = pendingPauseResume;
    pendingPauseResume = null;
    resume();
    return;
  }
  if (returningToResult && duelSession?.room?.status === 'finished') { showDuelResult(duelSession.room); return; }
  if (returningToResult && game?.status === 'finished' && lastResult) { showResult(); return; }
  if (!returnToPause) return;
  returnToPause = false;
  if (game && ['paused', 'ready'].includes(game.status)) pauseGame();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshDaily();
  else if (game && ['playing', 'ready'].includes(game.status)) { saveActiveRunSnapshot(); pauseGame(); }
});
window.addEventListener('focus', refreshDaily);
window.addEventListener('pagehide', () => { if (game?.status === 'playing') { saveActiveRunSnapshot(); pauseMemorizeTimer(); pauseBlinkTimers(); game.pause(); updateBoard(); updateHUD(); } });
const DUEL_COLORS = { A: '#62b8ff', B: '#ff7b92' };
const TACTIC_ICON_SPECS = {
  shuffle: [
    ['path', { d: 'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5' }]
  ],
  freeze: [
    ['path', { d: 'M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1' }],
    ['path', { d: 'm9 4 3 3 3-3M9 20l3-3 3 3M4 9l3 3-3 3M20 9l-3 3 3 3' }]
  ],
  invert: [
    ['path', { d: 'M21 12a9 9 0 0 1-15.5 6.3M3 12a9 9 0 0 1 15.5-6.3' }],
    ['path', { d: 'M21 5v5h-5M3 19v-5h5' }]
  ],
  fog: [
    ['circle', { cx: 11, cy: 11, r: 5 }],
    ['path', { d: 'm21 21-4.3-4.3M4 6h3M17 6h3M3 16h3' }]
  ],
  steal: [
    ['path', { d: 'M7 16 3 12l4-4M17 8l4 4-4 4M3 12h18' }]
  ],
  radar: [
    ['circle', { cx: 12, cy: 12, r: 9 }],
    ['circle', { cx: 12, cy: 12, r: 4.5 }],
    ['path', { d: 'M12 3v3M12 18v3M3 12h3M18 12h3' }]
  ],
  reflect: [
    ['path', { d: 'M12 3 4.5 6.2V12c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6.2L12 3Z' }],
    ['path', { d: 'm9.5 11.5 2.5-2.5 2.5 2.5M12 9v6' }]
  ],
  double: [
    ['path', { d: 'M11 2 4.5 12h5L8.5 22 15 11h-5L11 2Z' }],
    ['path', { d: 'M18 5v6M15 8h6' }]
  ],
  ghost: [
    ['path', { d: 'M5.5 20V11a6.5 6.5 0 0 1 13 0v9l-2.2-1.8L14 20l-2-1.8L10 20l-2.3-1.8L5.5 20Z' }],
    ['circle', { cx: 9.8, cy: 11, r: 1 }],
    ['circle', { cx: 14.2, cy: 11, r: 1 }]
  ],
  mirror: [
    ['path', { d: 'M12 3v18' }],
    ['path', { d: 'M9 7 4 12l5 5V7ZM15 7l5 5-5 5V7Z' }]
  ],
  amnesia: [
    ['path', { d: 'M9.2 9a3 3 0 1 1 5.2 2c-.9.9-2.4 1.4-2.4 3' }],
    ['circle', { cx: 12, cy: 17.5, r: 1 }],
    ['circle', { cx: 12, cy: 12, r: 9 }]
  ],
  seal: [
    ['rect', { x: 5, y: 11, width: 14, height: 10, rx: 2.5 }],
    ['path', { d: 'M8 11V7.5a4 4 0 0 1 8 0V11M12 15v2.5' }]
  ]
};
function makeTacticIcon(id) {
  const icon = svgNode('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  for (const [tag, attrs] of TACTIC_ICON_SPECS[id] || []) icon.append(svgNode(tag, attrs));
  return icon;
}
function clearDuelFx() {
  if (duelSession) {
    clearInterval(duelSession.fxTickTimer);
    duelSession.fxTickTimer = null;
    clearInterval(duelSession.tacticCooldownTimer);
    duelSession.tacticCooldownTimer = null;
    duelSession.freezeRemaining = 0;
    duelSession.invertUntil = 0;
    duelSession.fogUntil = 0;
    duelSession.reflectUntil = 0;
    duelSession.doubleUntil = 0;
    duelSession.notifiedDoubleBonus = false;
    duelSession.ghostStartedAt = 0;
    duelSession.ghostUntil = 0;
    duelSession.mirrorUntil = 0;
    duelSession.amnesiaUntil = 0;
    duelSession.amnesiaPeekUntil = 0;
    duelSession.amnesiaLastStep = 0;
    duelSession.radarEndStep = 0;
  }
  $('#board')?.classList.remove('duel-inverted', 'duel-mirrored', 'duel-ghost-hidden');
  $('.board-wrap')?.classList.remove('duel-has-reflect', 'duel-has-double');
  const ice = $('#duel-ice');
  if (ice) { ice.hidden = true; ice.dataset.stage = '0'; ice.classList.remove('is-hit'); }
  const fog = $('#duel-fog');
  if (fog) fog.hidden = true;
  const badge = $('#duel-fx-badge');
  if (badge) { badge.hidden = true; badge.textContent = ''; }
  hideLiveAlert();
}
function ensureDuelFxTicker() {
  if (!duelSession || duelSession.fxTickTimer) return;
  duelSession.fxTickTimer = setInterval(syncDuelFxState, 100);
}
function syncDuelFxState() {
  if (!duelSession) return;
  const now = Date.now();
  const role = duelSession.role;
  const room = duelSession.room;
  const labels = [];
  if (duelSession.reflectUntil > 0) {
    const left = duelSession.reflectUntil - now;
    if (left <= 0 || room?.reflectConsumed?.[role]) {
      duelSession.reflectUntil = 0;
      $('.board-wrap')?.classList.remove('duel-has-reflect');
    } else {
      labels.push(`🛡 反彈 ${(left / 1000).toFixed(1)}s`);
    }
  }
  if (duelSession.doubleUntil > 0) {
    const left = duelSession.doubleUntil - now;
    if (room?.doubleConsumed?.[role]) {
      duelSession.doubleUntil = 0;
      $('.board-wrap')?.classList.remove('duel-has-double');
      if (!duelSession.notifiedDoubleBonus) {
        duelSession.notifiedDoubleBonus = true;
        banner('⚡ 「勢如破竹」觸發！連收 2 格領地！', '', true);
      }
    } else if (left <= 0) {
      duelSession.doubleUntil = 0;
      $('.board-wrap')?.classList.remove('duel-has-double');
    } else {
      labels.push(`⚡ 雙收 ${(left / 1000).toFixed(1)}s`);
    }
  }
  if (duelSession.invertUntil > 0) {
    const left = duelSession.invertUntil - now;
    if (left <= 0) {
      duelSession.invertUntil = 0;
      $('#board')?.classList.remove('duel-inverted');
      banner('盤面已轉正！', '繼續全力搶點。', true);
    } else {
      labels.push(`🔄 倒轉 ${(left / 1000).toFixed(1)}s`);
    }
  }
  if (duelSession.mirrorUntil > 0) {
    const left = duelSession.mirrorUntil - now;
    if (left <= 0) {
      duelSession.mirrorUntil = 0;
      $('#board')?.classList.remove('duel-mirrored');
      banner('鏡像世界結束！', '盤面左右恢復正常。', true);
    } else {
      labels.push(`🪞 鏡像 ${(left / 1000).toFixed(1)}s`);
    }
  }
  if (duelSession.fogUntil > 0) {
    const left = duelSession.fogUntil - now;
    if (left <= 0) {
      duelSession.fogUntil = 0;
      const fog = $('#duel-fog');
      if (fog) fog.hidden = true;
      banner('迷霧散去！', '全盤視野恢復清晰。', true);
    } else {
      labels.push(`🔦 迷霧 ${(left / 1000).toFixed(1)}s`);
    }
  }
  if (duelSession.ghostUntil > 0) {
    const left = duelSession.ghostUntil - now;
    if (left <= 0) {
      duelSession.ghostUntil = 0;
      duelSession.ghostStartedAt = 0;
      $('#board')?.classList.remove('duel-ghost-hidden');
      banner('隱形墨水退散！', '全盤數字恢復常亮。', true);
    } else {
      const cycle = DUEL_GHOST_VISIBLE_MS + DUEL_GHOST_HIDDEN_MS;
      const hidden = ((now - duelSession.ghostStartedAt) % cycle) >= DUEL_GHOST_VISIBLE_MS;
      $('#board')?.classList.toggle('duel-ghost-hidden', hidden);
      labels.push(`👻 隱形 ${(left / 1000).toFixed(1)}s`);
    }
  }
  if (duelSession.amnesiaUntil > 0) {
    const left = duelSession.amnesiaUntil - now;
    if (left <= 0) {
      duelSession.amnesiaUntil = 0;
      duelSession.amnesiaPeekUntil = 0;
      duelSession.amnesiaLastStep = 0;
      updateDuelHUD();
      banner('🧠 記憶恢復！', '頂部目標提示已重新顯示。', true);
    } else {
      if (duelSession.amnesiaPeekUntil > 0 && now >= duelSession.amnesiaPeekUntil) {
        duelSession.amnesiaPeekUntil = 0;
        updateDuelHUD();
      }
      labels.push(`❓ 失憶 ${(left / 1000).toFixed(1)}s`);
    }
  }
  const curStep = room?.step || 1;
  if (duelSession.radarEndStep > curStep && room?.status === 'playing') {
    labels.push(`🎯 雷達 剩 ${duelSession.radarEndStep - curStep} 題`);
  }
  const badge = $('#duel-fx-badge');
  if (badge) {
    if (labels.length && room?.status === 'playing') {
      badge.textContent = labels.join(' · ');
      badge.hidden = false;
    } else {
      badge.hidden = true;
      badge.textContent = '';
    }
  }
  if (!duelSession.reflectUntil && !duelSession.doubleUntil && !duelSession.invertUntil && !duelSession.mirrorUntil && !duelSession.fogUntil && !duelSession.ghostUntil && !duelSession.amnesiaUntil) {
    clearInterval(duelSession.fxTickTimer);
    duelSession.fxTickTimer = null;
  }
}
function renderDuelIce() {
  const ice = $('#duel-ice');
  if (!ice || !duelSession) return;
  const rem = Math.max(0, duelSession.freezeRemaining);
  if (rem <= 0) {
    ice.hidden = true;
    return;
  }
  const done = DUEL_FREEZE_TAPS - rem;
  const pct = Math.min(100, Math.round((done / DUEL_FREEZE_TAPS) * 100));
  ice.dataset.stage = rem <= 10 ? '3' : rem <= 20 ? '2' : '1';
  ice.hidden = false;
  let countEl = ice.querySelector('.duel-ice-count');
  let fillEl = ice.querySelector('.duel-ice-fill');
  if (!countEl || !fillEl) {
    ice.replaceChildren();
    const cracks = svgNode('svg', { viewBox: '0 0 300 300', class: 'duel-ice-cracks', 'aria-hidden': 'true' });
    cracks.append(
      svgNode('path', { class: 'crack-1', d: 'M150 150 L118 92 L82 64 M150 150 L196 108 L234 86' }),
      svgNode('path', { class: 'crack-2', d: 'M150 150 L102 186 L56 224 M150 150 L204 196 L248 232 M118 92 L144 42' }),
      svgNode('path', { class: 'crack-3', d: 'M150 150 L156 238 L142 282 M102 186 L42 154 M204 196 L268 164 M196 108 L256 122' })
    );
    const card = text('div', '', 'duel-ice-card');
    countEl = text('span', '', 'duel-ice-count');
    const meter = text('div', '', 'duel-ice-meter');
    fillEl = document.createElement('div');
    fillEl.className = 'duel-ice-fill';
    meter.append(fillEl);
    card.append(text('strong', '❄️ 盤面已被冰凍'), countEl, meter);
    ice.append(cracks, card, text('p', '快速連點破冰解封（仍可點下方錦囊反制）', 'duel-ice-hint'));
  }
  countEl.textContent = `剩餘 ${rem} 下`;
  fillEl.style.width = `${pct}%`;
  ice.setAttribute('aria-label', `盤面已被冰凍，還需連續點擊 ${rem} 下破冰解封`);
}
function hitDuelIce() {
  if (!duelSession || duelSession.freezeRemaining <= 0) return;
  duelSession.freezeRemaining--;
  const ice = $('#duel-ice');
  if (ice) {
    ice.classList.add('is-hit');
    setTimeout(() => ice.classList.remove('is-hit'), 65);
  }
  if (duelSession.freezeRemaining % 4 === 0 || duelSession.freezeRemaining === 0) sound(true);
  if (saved.vibration) navigator.vibrate?.(8);
  renderDuelIce();
  if (duelSession.freezeRemaining === 0) {
    banner('❄️ 破冰解封！', '全速反擊搶佔晶格！', true);
  }
}
function activateDuelFreeze(reflected = false) {
  if (!duelSession) return;
  duelSession.freezeRemaining = DUEL_FREEZE_TAPS;
  renderDuelIce();
  sound(false);
  banner(
    reflected ? '🛡 對手「以彼之道」反彈了你的「冰凍盤面」！' : '❄️ 對手施放「冰凍盤面」！',
    `快速連點冰層 ${DUEL_FREEZE_TAPS} 下破冰解封！`,
    true
  );
}
function activateDuelInvert(reflected = false) {
  if (!duelSession) return;
  duelSession.invertUntil = Date.now() + DUEL_INVERT_MS;
  $('#board')?.classList.add('duel-inverted');
  ensureDuelFxTicker();
  syncDuelFxState();
  sound(false);
  banner(
    reflected ? '🛡 對手「以彼之道」反彈了你的「乾坤倒轉」！' : '🔄 對手施放「乾坤倒轉」！',
    `盤面旋轉 180° 持續 ${DUEL_INVERT_MS / 1000} 秒！`,
    true
  );
}
function activateDuelFog(reflected = false) {
  if (!duelSession) return;
  duelSession.fogUntil = Date.now() + DUEL_FOG_MS;
  const fog = $('#duel-fog');
  if (fog) {
    fog.style.setProperty('--fog-x', '50%');
    fog.style.setProperty('--fog-y', '50%');
    fog.hidden = false;
  }
  ensureDuelFxTicker();
  syncDuelFxState();
  sound(false);
  banner(
    reflected ? '🛡 對手「以彼之道」反彈了你的「探照迷霧」！' : '🔦 對手施放「探照迷霧」！',
    `滑動手指／游標照亮數字，持續 ${DUEL_FOG_MS / 1000} 秒！`,
    true
  );
}
function activateDuelGhost(reflected = false) {
  if (!duelSession) return;
  duelSession.ghostStartedAt = Date.now();
  duelSession.ghostUntil = duelSession.ghostStartedAt + DUEL_GHOST_MS;
  ensureDuelFxTicker();
  syncDuelFxState();
  sound(false);
  banner(
    reflected ? '🛡 對手「以彼之道」反彈了你的「隱形墨水」！' : '👻 對手施放「隱形墨水」！',
    `數字將循環閃現 ${DUEL_GHOST_MS / 1000} 秒，把握亮起瞬間搶點！`,
    true
  );
}
function activateDuelMirror(reflected = false) {
  if (!duelSession) return;
  duelSession.mirrorUntil = Date.now() + DUEL_MIRROR_MS;
  $('#board')?.classList.add('duel-mirrored');
  ensureDuelFxTicker();
  syncDuelFxState();
  sound(false);
  banner(
    reflected ? '🛡 對手「以彼之道」反彈了你的「鏡像世界」！' : '🪞 對手施放「鏡像世界」！',
    `盤面左右鏡像翻轉 ${DUEL_MIRROR_MS / 1000} 秒！`,
    true
  );
}
function activateDuelAmnesia(reflected = false) {
  if (!duelSession) return;
  duelSession.amnesiaUntil = Date.now() + DUEL_AMNESIA_MS;
  duelSession.amnesiaPeekUntil = 0;
  duelSession.amnesiaLastStep = duelSession.room?.step || 1;
  ensureDuelFxTicker();
  updateDuelHUD();
  syncDuelFxState();
  sound(false);
  banner(
    reflected ? '🛡 對手「以彼之道」反彈了你的「失憶迷障」！' : '❓ 對手施放「失憶迷障」！',
    `頂部目標提示隱藏 ${DUEL_AMNESIA_MS / 1000} 秒，靠記憶繼續搶！`,
    true
  );
}
function myDuelTactics(room, role = duelSession?.role) {
  return room?.tacticsByRole?.[role] || [];
}
function renderDuelTacticsBar(room) {
  const bar = $('#duel-tactics');
  if (!bar) return;
  const list = myDuelTactics(room);
  if (!room?.tacticsEnabled || !list.length) {
    bar.hidden = true;
    bar.replaceChildren();
    return;
  }
  bar.replaceChildren();
  for (const [idx, id] of list.entries()) {
    const info = DUEL_TACTICS[id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'duel-tactic-btn';
    btn.dataset.tactic = id;
    btn.dataset.tacticTarget = info.target || 'shared';
    btn.title = `${info.name}：${info.desc}`;
    const head = text('span', '', 'tactic-head');
    head.append(makeTacticIcon(id), text('span', info.name));
    const keycap = text('kbd', String(idx + 1), 'tactic-key');
    keycap.setAttribute('aria-hidden', 'true');
    const sub = text('small', info.short || '可用', 'tactic-status');
    const cdBar = text('span', '', 'tactic-cd-bar');
    cdBar.hidden = true;
    btn.append(keycap, head, sub, cdBar);
    btn.addEventListener('click', () => castDuelTacticAction(id));
    bar.append(btn);
  }
  bar.hidden = false;
  updateDuelTacticsBar();
}
function remainingDuelTacticsCount(room, role) {
  const used = new Set(room?.usedTactics?.[role] || []);
  const sealed = new Set(room?.sealedTactics?.[role] || []);
  return myDuelTactics(room, role).filter(id => !used.has(id) && !sealed.has(id)).length;
}
function updateDuelTacticsBar() {
  const bar = $('#duel-tactics');
  if (!bar || bar.hidden || !duelSession?.room) return;
  const room = duelSession.room;
  const role = duelSession.role;
  const oppRole = role === 'A' ? 'B' : 'A';
  const used = new Set(room.usedTactics?.[role] || []);
  const sealed = new Set(room.sealedTactics?.[role] || []);
  const now = Date.now();
  const cdLeft = Math.max(0, duelSession.tacticCooldownUntil - now);
  const playing = room.status === 'playing';
  const oppHasCell = room.lastOwnedBy?.[oppRole] !== null && room.lastOwnedBy?.[oppRole] !== undefined;
  const oppHasTactic = remainingDuelTacticsCount(room, oppRole) > 0;
  for (const btn of bar.querySelectorAll('.duel-tactic-btn')) {
    const id = btn.dataset.tactic;
    const isSealed = sealed.has(id);
    const isUsed = !isSealed && (used.has(id) || duelSession.pendingTactics.has(id));
    const needTarget = (id === 'steal' && !oppHasCell) || (id === 'seal' && !oppHasTactic);
    const inCd = !isSealed && !isUsed && cdLeft > 0;
    btn.disabled = !playing || isSealed || isUsed || inCd || needTarget;
    btn.classList.toggle('is-sealed', isSealed);
    btn.classList.toggle('is-used', isUsed);
    btn.classList.toggle('is-cooldown', inCd);
    btn.classList.toggle('is-unavailable', !isSealed && !isUsed && !inCd && needTarget);
    const statusEl = btn.querySelector('.tactic-status');
    const cdBar = btn.querySelector('.tactic-cd-bar');
    if (statusEl) {
      const shortLabel = DUEL_TACTICS[id]?.short || '可用';
      statusEl.textContent = isSealed ? '已封印' : isUsed ? '已用' : inCd ? `冷卻 ${(cdLeft / 1000).toFixed(1)}s` : needTarget ? (id === 'seal' ? '對手無招' : '對手 0 格') : playing ? shortLabel : '待開戰';
    }
    if (cdBar) {
      cdBar.hidden = !inCd;
      if (inCd) cdBar.style.transform = `scaleX(${(cdLeft / DUEL_TACTIC_COOLDOWN_MS).toFixed(3)})`;
    }
  }
  if (cdLeft <= 0 && duelSession.tacticCooldownTimer) {
    clearInterval(duelSession.tacticCooldownTimer);
    duelSession.tacticCooldownTimer = null;
  }
}
async function castDuelTacticAction(tacticId) {
  if (!duelSession?.room || duelSession.room.status !== 'playing') return;
  const room = duelSession.room;
  const role = duelSession.role;
  if (!room.tacticsEnabled || !myDuelTactics(room, role).includes(tacticId)) return;
  const used = room.usedTactics?.[role] || [];
  const sealed = room.sealedTactics?.[role] || [];
  if (used.includes(tacticId) || sealed.includes(tacticId) || duelSession.pendingTactics.has(tacticId)) return;
  if (Date.now() < duelSession.tacticCooldownUntil) return;
  const oppRole = role === 'A' ? 'B' : 'A';
  let targetCell = null;
  if (tacticId === 'steal') {
    targetCell = room.lastOwnedBy?.[oppRole] ?? null;
    if (targetCell === null) {
      banner('對手尚未佔領任何晶格', '等對手佔格後再施放「偷天換日」！', true);
      return;
    }
  }
  if (tacticId === 'seal' && remainingDuelTacticsCount(room, oppRole) === 0) {
    banner('對手已無可用錦囊', '無法再施放「封喉鎖技」！', true);
    return;
  }
  const salt = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e5).toString(36)}`.slice(0, 16);
  const castRound = room.round;
  duelSession.pendingTactics.add(tacticId);
  duelSession.tacticCooldownUntil = Date.now() + DUEL_TACTIC_COOLDOWN_MS;
  clearInterval(duelSession.tacticCooldownTimer);
  duelSession.tacticCooldownTimer = setInterval(updateDuelTacticsBar, 100);
  updateDuelTacticsBar();
  sound(true);
  try {
    const res = await cloud.castDuelTactic({
      code: room.code,
      round: castRound,
      role,
      tacticId,
      step: room.authoritativeStep || room.step || 1,
      salt,
      targetCell
    });
    if (!duelSession || duelSession.renderedRound !== castRound) return;
    if (!res?.ok) {
      duelSession.pendingTactics.delete(tacticId);
      updateDuelTacticsBar();
    }
  } catch (error) {
    if (duelSession && duelSession.renderedRound === castRound) {
      duelSession.pendingTactics.delete(tacticId);
      duelSession.tacticCooldownUntil = 0;
      updateDuelTacticsBar();
    }
    toast(cloud.cloudError(error));
  }
}
function processDuelTacticEvents(room, { silent = false } = {}) {
  if (!duelSession || !room?.tacticsEnabled) return;
  const events = room.tacticEvents || [];
  const myRole = duelSession.role;
  for (const ev of events) {
    if (duelSession.seenTactics.has(ev.key)) continue;
    duelSession.seenTactics.add(ev.key);
    if (ev.by === myRole) duelSession.pendingTactics.delete(ev.id);
    if (silent || room.status !== 'playing') continue;
    const isMine = ev.by === myRole;
    const hitsMe = ev.effectiveTarget === myRole;
    const info = DUEL_TACTICS[ev.id];
    if (ev.reflected && !hitsMe) {
      duelSession.reflectUntil = 0;
      $('.board-wrap')?.classList.remove('duel-has-reflect');
      sound(true);
    }
    if (ev.id === 'shuffle') {
      banner(`🔀 ${isMine ? '你' : '對手'}施放「${info.name}」！`, '所有未佔領晶格已重新隨機排列！', true);
    } else if (ev.id === 'freeze') {
      if (hitsMe) activateDuelFreeze(ev.reflected);
      else banner(ev.reflected ? '🛡 「以彼之道」反彈成功！對手反被「冰凍盤面」！' : '❄️ 已施放「冰凍盤面」！', `對手必須連點 ${DUEL_FREEZE_TAPS} 下破冰解封！`, true);
    } else if (ev.id === 'invert') {
      if (hitsMe) activateDuelInvert(ev.reflected);
      else banner(ev.reflected ? '🛡 「以彼之道」反彈成功！對手反遭「乾坤倒轉」！' : '🔄 已施放「乾坤倒轉」！', `對手盤面已旋轉 180°（${DUEL_INVERT_MS / 1000} 秒）！`, true);
    } else if (ev.id === 'fog') {
      if (hitsMe) activateDuelFog(ev.reflected);
      else banner(ev.reflected ? '🛡 「以彼之道」反彈成功！對手反陷「探照迷霧」！' : '🔦 已施放「探照迷霧」！', `對手進入探照視野（${DUEL_FOG_MS / 1000} 秒）！`, true);
    } else if (ev.id === 'ghost') {
      if (hitsMe) activateDuelGhost(ev.reflected);
      else banner(ev.reflected ? '🛡 「以彼之道」反彈成功！對手反中「隱形墨水」！' : '👻 已施放「隱形墨水」！', `對手數字將循環閃現（${DUEL_GHOST_MS / 1000} 秒）！`, true);
    } else if (ev.id === 'mirror') {
      if (hitsMe) activateDuelMirror(ev.reflected);
      else banner(ev.reflected ? '🛡 「以彼之道」反彈成功！對手反入「鏡像世界」！' : '🪞 已施放「鏡像世界」！', `對手盤面已左右鏡像（${DUEL_MIRROR_MS / 1000} 秒）！`, true);
    } else if (ev.id === 'amnesia') {
      if (hitsMe) activateDuelAmnesia(ev.reflected);
      else banner(ev.reflected ? '🛡 「以彼之道」反彈成功！對手反陷「失憶迷障」！' : '❓ 已施放「失憶迷障」！', `對手頂部目標提示已隱藏（${DUEL_AMNESIA_MS / 1000} 秒）！`, true);
    } else if (ev.id === 'steal') {
      if (ev.reflected) {
        if (isMine) {
          sound(false);
          banner('🛡 對手「以彼之道」反彈了你的「偷天換日」！', '你的領地反遭奪走！', true);
        } else {
          banner(ev.resolvedTargetCell != null ? '🛡 「以彼之道」反奪對手 1 格領地！' : '🛡 「以彼之道」擋下對手的「偷天換日」！', '', true);
        }
      } else if (isMine) {
        banner('🎭 「偷天換日」成功！', '已奪回對手最近佔領的 1 格領地！', true);
      } else {
        sound(false);
        banner('🎭 對手施放「偷天換日」！', '你最近佔領的 1 格已被搶走！', true);
      }
    } else if (ev.id === 'seal') {
      const sealedName = ev.sealedId ? DUEL_TACTICS[ev.sealedId].name : '';
      if (hitsMe) {
        sound(false);
        banner(
          ev.reflected
            ? (sealedName ? `🛡 反彈「封喉鎖技」！你的「${sealedName}」反被封印！` : '🛡 對手「以彼之道」反彈了「封喉鎖技」！')
            : (sealedName ? `🔒 對手施放「封喉鎖技」！「${sealedName}」已被封印！` : '🔒 對手施放了「封喉鎖技」！'),
          '',
          true
        );
      } else {
        banner(
          ev.reflected
            ? (sealedName ? `🛡 「以彼之道」反彈！對手「${sealedName}」反被封印！` : '🛡 「以彼之道」反彈了「封喉鎖技」！')
            : (sealedName ? `🔒 「封喉鎖技」成功！已封印對手「${sealedName}」！` : '🔒 已施放「封喉鎖技」！'),
          '',
          true
        );
      }
    } else if (ev.id === 'radar') {
      if (isMine) {
        duelSession.radarEndStep = Math.max(ev.step, room.step) + DUEL_RADAR_STEPS;
        ensureDuelFxTicker();
        syncDuelFxState();
        banner('🎯 「鷹眼雷達」啟動！', `接下來 ${DUEL_RADAR_STEPS} 題將以柔光鎖定目標所在區域！`, true);
      } else {
        banner('🎯 對手啟動「鷹眼雷達」！', '注意防守，對手正鎖定目標區域！', true);
      }
    } else if (ev.id === 'reflect') {
      if (isMine) {
        if (!room.reflectConsumed?.[myRole]) {
          duelSession.reflectUntil = Date.now() + DUEL_REFLECT_MS;
          $('.board-wrap')?.classList.add('duel-has-reflect');
          ensureDuelFxTicker();
          syncDuelFxState();
        }
        banner('🛡 「以彼之道」護盾開啟！', `${DUEL_REFLECT_MS / 1000} 秒內反彈對手下 1 個攻擊錦囊！`, true);
      } else {
        banner('🛡 對手開啟「以彼之道」反彈護盾！', '注意別把攻擊錦囊打在護盾上！', true);
      }
    } else if (ev.id === 'double') {
      if (isMine) {
        if (!room.doubleConsumed?.[myRole]) {
          duelSession.doubleUntil = Date.now() + DUEL_DOUBLE_MS;
          duelSession.notifiedDoubleBonus = false;
          $('.board-wrap')?.classList.add('duel-has-double');
          ensureDuelFxTicker();
          syncDuelFxState();
        }
        banner('⚡ 「勢如破竹」啟動！', `${DUEL_DOUBLE_MS / 1000} 秒內下 1 次搶點一次進帳 +2 領地！`, true);
      } else {
        banner('⚡ 對手啟動「勢如破竹」雙倍連搶！', '搶先截斷目標阻止對手連收兩格！', true);
      }
    }
  }
}
const duelIceEl = $('#duel-ice');
if (duelIceEl) {
  duelIceEl.addEventListener('pointerdown', event => {
    event.preventDefault();
    hitDuelIce();
  });
  duelIceEl.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      hitDuelIce();
    }
  });
}
const boardWrapEl = $('.board-wrap');
if (boardWrapEl) {
  const updateDuelPointerFx = event => {
    if (!duelSession) return;
    if (duelSession.fogUntil > Date.now()) {
      const fog = $('#duel-fog');
      if (fog && !fog.hidden) {
        const rect = boardWrapEl.getBoundingClientRect();
        fog.style.setProperty('--fog-x', `${Math.round(event.clientX - rect.left)}px`);
        fog.style.setProperty('--fog-y', `${Math.round(event.clientY - rect.top)}px`);
      }
    }
  };
  boardWrapEl.addEventListener('pointermove', updateDuelPointerFx);
  boardWrapEl.addEventListener('pointerdown', updateDuelPointerFx);
}
function clearDuelTimers() {
  if (!duelSession) return;
  clearTimeout(duelSession.countdownTimer);
  duelSession.countdownTimer = null;
  clearTimeout(duelSession.lockTimer);
  duelSession.lockTimer = null;
  clearInterval(duelSession.tacticCooldownTimer);
  duelSession.tacticCooldownTimer = null;
  clearInterval(duelSession.fxTickTimer);
  duelSession.fxTickTimer = null;
}
async function exitDuel(forfeit = false) {
  const session = duelSession;
  clearDuelFx();
  duelSession = null;
  if (session) {
    clearTimeout(session.countdownTimer);
    clearTimeout(session.lockTimer);
    clearInterval(session.tacticCooldownTimer);
    clearInterval(session.fxTickTimer);
    try { session.unsubscribe?.(); } catch { /* ignore */ }
    if (forfeit) cloud.leaveDuelRoom(session.code, session.role).catch(() => {});
  }
  tick();
  $('#modal').close();
  $('#play').classList.remove('is-duel');
  $('#duel-tug').hidden = true;
  if ($('#duel-tactics')) $('#duel-tactics').hidden = true;
  $('#pause-button').classList.remove('duel-leave-btn');
  $('#pause-button').textContent = 'Ⅱ';
  $('#pause-button').setAttribute('aria-label', '暫停遊戲');
  $('#lobby').hidden = false;
  $('#play').hidden = true;
  renderLobby();
  renderPreview();
  banner('SMALL CELLS. BIG FOCUS.');
}
function confirmLeaveDuel() {
  if (!duelSession) return;
  const status = duelSession.room?.status;
  if (!status || status === 'finished') { exitDuel(false); return; }
  const content = text('div', '', 'center');
  content.append(
    text('p', status === 'waiting' ? '離開將取消此 5 位數房間。' : '1v1 對戰無法暫停，現在離開會直接判對手獲勝。', 'muted'),
    action('繼續留在對戰', () => $('#modal').close()),
    action(status === 'waiting' ? '取消並返回大廳' : '確認離開（棄權）', () => exitDuel(true), 'secondary')
  );
  modal('離開 1v1 搶地？', content);
}
function stopDuelLobby() {
  if (duelLobbyUnsub) {
    try { duelLobbyUnsub(); } catch { /* ignore */ }
    duelLobbyUnsub = null;
  }
}
function attachDuelSession({ code, role }) {
  stopDuelLobby();
  if (duelSession) {
    clearDuelTimers();
    try { duelSession.unsubscribe?.(); } catch { /* ignore */ }
  }
  duelSession = {
    code,
    role,
    rawRoom: null,
    room: null,
    values: [],
    renderedRound: 0,
    countdownRound: 0,
    countdownTimer: null,
    resultShownRound: 0,
    notifiedRematchRound: 0,
    rewardByRound: new Map(),
    prevOwners: {},
    optimisticClaims: new Map(),
    seenTactics: new Set(),
    pendingTactics: new Set(),
    tacticCooldownUntil: 0,
    tacticCooldownTimer: null,
    freezeRemaining: 0,
    invertUntil: 0,
    fogUntil: 0,
    reflectUntil: 0,
    doubleUntil: 0,
    notifiedDoubleBonus: false,
    ghostStartedAt: 0,
    ghostUntil: 0,
    mirrorUntil: 0,
    amnesiaUntil: 0,
    amnesiaPeekUntil: 0,
    amnesiaLastStep: 0,
    radarEndStep: 0,
    fxTickTimer: null,
    lastShuffleCount: 0,
    lockUntil: 0,
    lockTimer: null,
    unsubscribe: null
  };
  duelSession.unsubscribe = cloud.subscribeDuelRoom(code, role, onDuelSnapshot, error => {
    toast(cloud.cloudError(error));
  });
}
function renderDuelBoard() {
  if (!duelSession) return;
  const svg = $('#board');
  svg.setAttribute('viewBox', shapeViewBox(shape));
  svg.replaceChildren();
  const defs = svgNode('defs');
  const hatch = svgNode('pattern', {
    id: 'duel-b-hatch',
    width: 8,
    height: 8,
    patternUnits: 'userSpaceOnUse',
    patternTransform: 'rotate(45)'
  });
  hatch.append(svgNode('line', {
    x1: 0, y1: 0, x2: 0, y2: 8,
    stroke: 'rgba(110, 16, 42, 0.24)',
    'stroke-width': 2
  }));
  defs.append(hatch);
  const cellsLayer = svgNode('g', { id: 'board-cells' });
  const ribbonLayer = svgNode('g', { id: 'snake-ribbon', 'aria-hidden': 'true', 'pointer-events': 'none' });
  const labelsLayer = svgNode('g', { id: 'board-labels', 'aria-hidden': 'true' });
  const cellsFrag = document.createDocumentFragment();
  const labelsFrag = document.createDocumentFragment();
  boardCellEls = new Array(cells.length);
  boardLabelEls = new Array(cells.length);
  boardRibbonEl = ribbonLayer;
  fuseRingEls.clear();
  for (const [i, cell] of cells.entries()) {
    const group = svgNode('g', { class: 'cell', role: 'button', tabindex: '0', 'data-index': i });
    const pts = cell.pointsStr || cell.polygon.map(point => point.join(',')).join(' ');
    const polygon = svgNode('polygon', { points: pts });
    const hatchOverlay = svgNode('polygon', { class: 'duel-hatch', points: pts, fill: 'url(#duel-b-hatch)', 'pointer-events': 'none' });
    const label = svgNode('text', { class: 'cell-label', 'data-index': i, x: cell.x, y: cell.y, 'font-size': fontSize(duelSession.values[i] ?? 11, cell) });
    group.append(polygon, hatchOverlay);
    group.addEventListener('click', () => clickCell(i));
    group.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); clickCell(i); }
    });
    boardCellEls[i] = group;
    boardLabelEls[i] = label;
    cellsFrag.append(group);
    labelsFrag.append(label);
  }
  cellsLayer.append(cellsFrag);
  labelsLayer.append(labelsFrag);
  svg.append(defs, cellsLayer, ribbonLayer, labelsLayer);
  updateDuelBoard();
}
function updateDuelBoard(newlyClaimed = [], refreshSizes = false) {
  if (!duelSession?.room) return;
  const room = duelSession.room;
  const visible = ['playing', 'finished'].includes(room.status);
  const owners = room.owners || {};
  const cellsLayer = $('#board-cells');
  if (!cellsLayer) return;
  const radarActive = room.status === 'playing' && duelSession.radarEndStep > room.step;
  const radarSet = radarActive
    ? new Set(getDuelRadarCells(room.variant, duelSession.values, owners, room.step, room.seed, currentAdjacency))
    : null;
  for (const group of cellsLayer.children) {
    const i = Number(group.dataset.index);
    const val = duelSession.values[i];
    const owner = owners[String(i)] || null;
    const label = cellLabel(i);
    group.classList.toggle('duel-a', owner === 'A');
    group.classList.toggle('duel-b', owner === 'B');
    group.classList.toggle('duel-radar-zone', Boolean(radarSet?.has(i) && !owner));
    group.classList.remove('done', 'selected', 'excluded');
    if (owner) group.style.setProperty('--fill', DUEL_COLORS[owner]);
    else group.style.removeProperty('--fill');
    if (label) {
      label.textContent = visible ? String(val).replace('-', '−') : '';
      if (refreshSizes && cells[i]) label.setAttribute('font-size', fontSize(val ?? 11, cells[i]));
      label.classList.toggle('duel-a', owner === 'A');
      label.classList.toggle('duel-b', owner === 'B');
      label.classList.toggle('is-claimed', Boolean(owner));
    }
    group.setAttribute('aria-label', visible ? (owner ? `${val}（${owner === 'A' ? '藍方已佔領' : '粉方已佔領'}）` : String(val)) : '對戰晶格');
  }
  for (const idx of newlyClaimed) {
    const group = cellGroup(idx);
    const poly = group?.querySelector('polygon');
    if (!group || !poly) continue;
    const pigment = poly.cloneNode();
    pigment.setAttribute('class', 'paint-ripple');
    group.classList.add('painting');
    group.append(pigment);
    setTimeout(() => {
      pigment.remove();
      group.classList.remove('painting');
    }, 240);
  }
}
function updateDuelHUD() {
  if (!duelSession?.room) return;
  const room = duelSession.room;
  const role = duelSession.role;
  const total = room.winMode === 'majority' ? DUEL_MAJORITY : 60;
  const scoreA = room.scoreA || 0;
  const scoreB = room.scoreB || 0;
  const pctA = room.winMode === 'majority' ? Math.min(50, (scoreA / DUEL_MAJORITY) * 50) : (scoreA / 60) * 100;
  const pctB = room.winMode === 'majority' ? Math.min(50, (scoreB / DUEL_MAJORITY) * 50) : (scoreB / 60) * 100;
  $('#duel-bar-a').style.width = `${pctA.toFixed(1)}%`;
  $('#duel-bar-b').style.width = `${pctB.toFixed(1)}%`;
  $('#duel-score-a').textContent = `${room.hostName || '藍方'} ${scoreA}`;
  $('#duel-score-b').textContent = `${scoreB} ${room.guestName || '粉方'}`;
  $('#duel-mid-mark').textContent = room.winMode === 'majority' ? `先達 ${DUEL_MAJORITY} 勝` : `${scoreA + scoreB} / 60`;
  const task = $('#task');
  task.className = `task duel-task ${role === 'A' ? 'role-a' : 'role-b'}`;
  const chip = text('span', role === 'A' ? '晴空藍' : '珊瑚粉', `duel-role-chip ${role === 'A' ? 'role-a' : 'role-b'}`);
  if (room.status === 'finished') {
    const label = room.winner === role ? '搶地獲勝！' : room.winner === 'draw' ? '30 : 30 平手' : '對戰結束';
    task.replaceChildren(chip, text('strong', label));
  } else {
    const now = Date.now();
    const isAmnesia = room.status === 'playing' && duelSession.amnesiaUntil > now;
    if (isAmnesia && room.variant === 'blitz' && duelSession.amnesiaLastStep !== room.step) {
      if (duelSession.amnesiaLastStep > 0) duelSession.amnesiaPeekUntil = now + DUEL_AMNESIA_PEEK_MS;
      duelSession.amnesiaLastStep = room.step;
    }
    if (isAmnesia && !(room.variant === 'blitz' && now < duelSession.amnesiaPeekUntil)) {
      task.classList.add('is-amnesia');
      task.replaceChildren(chip, text('span', room.variant === 'order' ? '下一個' : '目標'), text('strong', room.variant === 'order' ? '？' : '？？？'));
    } else {
      const target = getDuelTarget(room.variant, duelSession.values, room.owners || {}, room.step, room.seed);
      task.replaceChildren(chip, text('span', target.promptPrefix || '搶點'), text('strong', target.label));
    }
  }
  $('#mistakes').textContent = `房號 ${room.code} · ${DUEL_VARIANT_LABELS[room.variant]}`;
  $('#undo-button').hidden = true;
  $('#flashback-button').hidden = true;
  const metaBrand = $('#meta-brand');
  if (metaBrand) {
    metaBrand.hidden = false;
    metaBrand.textContent = room.winMode === 'majority' ? `先佔 ${total} 格獲勝` : '60 格領地爭奪戰';
  }
  tick();
}
function startDuelCountdown(room) {
  if (!duelSession) return;
  clearTimeout(duelSession.countdownTimer);
  const round = room.round;
  $('#board-cover').hidden = false;
  const roleLabel = duelSession.role === 'A' ? '你是 晴空藍（房主）' : '你是 珊瑚粉（挑戰者）';
  const myTactics = myDuelTactics(room);
  const tacticsSummary = room.tacticsEnabled && myTactics.length
    ? `\n你的錦囊：${myTactics.map(id => DUEL_TACTICS[id].name).join(' · ')}`
    : '';
  $('#cover-label').textContent = `好友 1v1 搶地 · 房號 ${room.code}\n${roleLabel} · ${DUEL_VARIANT_LABELS[room.variant]}${tacticsSummary}`;
  let count = 3;
  const stepDown = () => {
    if (!duelSession || duelSession.room?.round !== round || duelSession.room?.status !== 'countdown') return;
    if (count > 0) {
      $('#countdown').textContent = String(count--);
      duelSession.countdownTimer = setTimeout(stepDown, 1000);
      return;
    }
    $('#countdown').textContent = '搶！';
    cloud.beginDuelPlay(room.code, round).catch(() => {});
  };
  stepDown();
}
function applyDuelView({ notifyOpponent = false, prevStatus = null } = {}) {
  if (!duelSession?.rawRoom) return;
  const view = materializeDuelRoom(duelSession.rawRoom, duelSession.optimisticClaims);
  duelSession.room = view;
  let shuffled = false;
  if (view.boardValues) {
    if ((view.shuffleCount || 0) !== duelSession.lastShuffleCount) {
      duelSession.lastShuffleCount = view.shuffleCount || 0;
      shuffled = true;
    }
    duelSession.values = view.boardValues;
  }
  processDuelTacticEvents(view);
  const owners = view.owners || {};
  const newlyClaimed = Object.keys(owners).filter(key => duelSession.prevOwners[key] !== owners[key]).map(Number);
  if (notifyOpponent && newlyClaimed.length) {
    const oppClaimed = newlyClaimed.some(idx => !(String(idx) in duelSession.prevOwners) && owners[String(idx)] !== duelSession.role);
    if (oppClaimed && prevStatus === 'playing') {
      sound(false);
      banner('對手搶先佔領！自動跳下一目標', `${view.hostName} ${view.scoreA} : ${view.scoreB} ${view.guestName}`, true, false);
    }
  }
  duelSession.prevOwners = { ...owners };
  updateDuelBoard(newlyClaimed, shuffled);
  updateDuelHUD();
  updateDuelTacticsBar();
  syncDuelFxState();
  return view;
}
function onDuelSnapshot(serverRoom) {
  if (!duelSession) return;
  if (!serverRoom) {
    toast('房間已關閉。');
    exitDuel(false);
    return;
  }
  const prevStatus = duelSession.room?.status || null;
  duelSession.rawRoom = serverRoom;
  if (serverRoom.status === 'waiting') {
    duelSession.room = serverRoom;
    showDuelWaiting(serverRoom);
    return;
  }
  if (serverRoom.status === 'finished' && serverRoom.forfeitBy === 'A' && !serverRoom.guestUid) {
    toast('房間已取消。');
    exitDuel(false);
    return;
  }
  if (duelSession.renderedRound !== serverRoom.round) {
    clearDuelFx();
    duelSession.renderedRound = serverRoom.round;
    duelSession.values = serverRoom.boardValues || makeDuelBoard(serverRoom.variant, serverRoom.seed);
    duelSession.prevOwners = {};
    duelSession.optimisticClaims.clear();
    duelSession.seenTactics.clear();
    duelSession.pendingTactics.clear();
    duelSession.tacticCooldownUntil = 0;
    duelSession.lastShuffleCount = serverRoom.shuffleCount || 0;
    duelSession.lockUntil = 0;
    shape = serverRoom.shape;
    syncShapeUI();
    cells = geometry(serverRoom.shape);
    currentAdjacency = adjacency(serverRoom.shape);
    $('#modal').close();
    $('#lobby').hidden = true;
    $('#play').hidden = false;
    $('#play').classList.add('is-duel');
    $('#duel-tug').hidden = false;
    $('#pause-button').classList.add('duel-leave-btn');
    $('#pause-button').textContent = '離開';
    $('#pause-button').setAttribute('aria-label', '離開 1v1 房間');
    $('#timer').textContent = '00:00.00';
    $('#penalty').textContent = '';
    duelSession.room = serverRoom;
    renderDuelBoard();
    renderDuelTacticsBar(serverRoom);
    processDuelTacticEvents(serverRoom, { silent: true });
    banner('1v1 TURF DUEL.', `${serverRoom.hostName} vs ${serverRoom.guestName || '挑戰者'}`);
  }
  // Drop optimistic entries once RTDB confirms those steps (detecting steals if opponent won a contested step).
  const authStep = serverRoom.authoritativeStep || serverRoom.step || 1;
  let stolenFromOptimistic = false;
  for (const [pendingStep, pending] of [...duelSession.optimisticClaims.entries()]) {
    if (pendingStep < authStep) {
      const roundClaims = serverRoom.claims?.[`r${serverRoom.round}`] || {};
      const confirmed = roundClaims[String(pendingStep)];
      if (confirmed && confirmed.by !== duelSession.role) stolenFromOptimistic = true;
      duelSession.optimisticClaims.delete(pendingStep);
    }
  }
  if (stolenFromOptimistic) {
    // Discard subsequent optimistic chain steps after a contested loss so state snaps cleanly to truth.
    duelSession.optimisticClaims.clear();
    sound(false);
    banner('慢了一步！對手搶先佔領', '已自動切至下一個目標', true, false);
  }
  if (serverRoom.status === 'countdown') {
    duelSession.room = serverRoom;
    updateDuelBoard();
    updateDuelHUD();
    updateDuelTacticsBar();
    if (duelSession.countdownRound !== serverRoom.round) {
      duelSession.countdownRound = serverRoom.round;
      startDuelCountdown(serverRoom);
    }
    return;
  }
  if (serverRoom.status === 'playing') {
    clearTimeout(duelSession.countdownTimer);
    $('#board-cover').hidden = true;
    applyDuelView({ notifyOpponent: !stolenFromOptimistic, prevStatus });
    return;
  }
  if (serverRoom.status === 'finished') {
    clearTimeout(duelSession.countdownTimer);
    clearDuelFx();
    $('#board-cover').hidden = true;
    duelSession.optimisticClaims.clear();
    const view = applyDuelView();
    if (duelSession.resultShownRound !== view.round) {
      duelSession.resultShownRound = view.round;
      if (serverRoom.status === 'finished' && view.winner && serverRoom.forfeitBy == null) {
        cloud.markDuelFinished?.(view.code, view.round);
      }
      showDuelResult(view);
    } else {
      updateDuelRematchButton(view, { notify: true });
    }
  }
}
async function clickDuelCell(index) {
  if (!duelSession?.room || duelSession.room.status !== 'playing') return;
  if (duelSession.freezeRemaining > 0) return;
  const room = duelSession.room;
  const owners = room.owners || {};
  if (String(index) in owners) return;
  if (Date.now() < duelSession.lockUntil) return;
  const target = getDuelTarget(room.variant, duelSession.values, owners, room.step, room.seed);
  if (!target.matches(duelSession.values[index], index)) {
    sound(false);
    if (saved.vibration) navigator.vibrate?.(35);
    flashErrorCells([index]);
    duelSession.lockUntil = Date.now() + DUEL_WRONG_LOCK_MS;
    $('#penalty').textContent = '冷卻 0.8s';
    clearTimeout(duelSession.lockTimer);
    duelSession.lockTimer = setTimeout(() => { $('#penalty').textContent = ''; }, DUEL_WRONG_LOCK_MS);
    banner('點錯！冷卻 0.8 秒', duelSession.amnesiaUntil > Date.now() ? '憑記憶推算下一個目標！' : target.hint, true);
    return;
  }
  const claimStep = room.step;
  const claimRound = room.round;
  if (duelSession.optimisticClaims.has(claimStep)) return;
  // 0ms optimistic paint & instant target advance for zero perceived input lag.
  sound(true);
  if (saved.vibration) navigator.vibrate?.(12);
  duelSession.optimisticClaims.set(claimStep, {
    cell: index,
    by: duelSession.role,
    at: Date.now(),
    useDouble: duelSession.doubleUntil > Date.now() && !room.doubleConsumed?.[duelSession.role]
  });
  applyDuelView();
  try {
    const res = await cloud.claimDuelCell({
      code: room.code,
      round: claimRound,
      step: claimStep,
      cellIndex: index,
      role: duelSession.role,
      values: duelSession.values
    });
    if (!duelSession || duelSession.renderedRound !== claimRound) return;
    if (!res?.ok) {
      duelSession.optimisticClaims.delete(claimStep);
      applyDuelView();
      if (res?.reason === 'stale' || res?.reason === 'claimed') {
        sound(false);
        banner('慢了一步！對手搶先佔領', '已自動切至下一個目標', true, false);
      }
    }
  } catch (error) {
    if (duelSession && duelSession.renderedRound === claimRound) {
      duelSession.optimisticClaims.delete(claimStep);
      applyDuelView();
    }
    toast(cloud.cloudError(error));
  }
}
function showDuelWaiting(room) {
  const content = text('div', '', 'center');
  const box = text('div', '', 'duel-code-box');
  const isPublicRoom = room.isPublic !== false;
  box.append(
    text('strong', room.code),
    text('small', `${SHAPE_LABELS[room.shape]} · ${DUEL_VARIANT_LABELS[room.variant]} · ${DUEL_WIN_LABELS[room.winMode]} · ${room.tacticsEnabled ? '含各 3 招隨機錦囊' : '無道具'} · ${isPublicRoom ? '公開大廳' : '私密房'}`)
  );
  const waitingTactics = myDuelTactics(room, duelSession?.role || 'A');
  if (room.tacticsEnabled && waitingTactics.length) {
    const pills = text('div', '', 'duel-tactic-preview-row');
    const descBox = text('p', '', 'duel-tactic-preview-desc');
    descBox.setAttribute('role', 'status');
    descBox.setAttribute('aria-live', 'polite');
    let selectedTactic = waitingTactics[0];
    const syncPreviewDesc = () => {
      for (const btn of pills.querySelectorAll('.duel-tactic-preview-pill')) {
        btn.setAttribute('aria-pressed', String(btn.dataset.tactic === selectedTactic));
      }
      const info = DUEL_TACTICS[selectedTactic];
      if (info) {
        descBox.classList.remove('is-hint');
        descBox.replaceChildren(text('b', `${info.name}（${info.short}）`, 'duel-tactic-preview-name'), text('span', `：${info.desc}`));
      }
    };
    for (const id of waitingTactics) {
      const info = DUEL_TACTICS[id];
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'duel-tactic-preview-pill';
      pill.dataset.tactic = id;
      pill.dataset.tacticTarget = info.target || 'shared';
      pill.setAttribute('aria-pressed', String(id === selectedTactic));
      pill.title = info.desc;
      pill.append(makeTacticIcon(id), text('span', info.name));
      pill.addEventListener('click', () => {
        selectedTactic = id;
        syncPreviewDesc();
      });
      pills.append(pill);
    }
    syncPreviewDesc();
    box.append(pills, descBox);
  }
  const copyCode = action('複製 5 位數房間碼', async () => {
    try { await navigator.clipboard.writeText(room.code); toast(`已複製房間碼 ${room.code}`); }
    catch { toast(`房間碼：${room.code}`); }
  });
  const copyLink = action('複製對戰邀請連結', async () => {
    const invite = `${location.origin}${location.pathname}?duel=${room.code}`;
    try { await navigator.clipboard.writeText(invite); toast('已複製邀請連結，傳給好友點擊即開戰！'); }
    catch { toast(`請分享房間碼：${room.code}`); }
  }, 'secondary');
  const waitingPill = text('p', '', 'claim duel-waiting-pill');
  waitingPill.append(text('i', '', 'duel-waiting-dot'), text('span', isPublicRoom ? '等待對手加入中…（你是晴空藍）' : '等待朋友加入中…（你是晴空藍）'));
  content.append(
    text('p', isPublicRoom ? '已同步上架即時大廳，任何人皆可一鍵加入；也可分享 5 位數房號直接邀好友！' : '私密房間不會顯示於大廳，請將 5 位數房間碼分享給好友加入。', 'muted'),
    box,
    waitingPill,
    copyCode,
    copyLink,
    action('取消房間', () => exitDuel(true), 'text-button')
  );
  modal('等待好友加入', content, false);
  $('#modal').classList.add('duel-modal');
}
function updateDuelRematchButton(room, { notify = false } = {}) {
  if (!duelSession) return;
  const myReady = duelSession.role === 'A' ? Boolean(room.rematchA) : Boolean(room.rematchB);
  const oppReady = duelSession.role === 'A' ? Boolean(room.rematchB) : Boolean(room.rematchA);
  let btn = $('#duel-rematch-btn');
  if (!btn) {
    if (oppReady && !myReady && !room.forfeitBy && room.guestUid) {
      showDuelResult(room);
      btn = $('#duel-rematch-btn');
    } else {
      return;
    }
  }
  if (!btn) return;
  btn.disabled = myReady;
  btn.classList.toggle('is-opp-ready', oppReady && !myReady);
  btn.textContent = myReady ? '已就緒 · 等待對手點擊再戰…' : oppReady ? '🔥 對手已就緒 · 點此立刻再戰！' : '再戰一局（同房換新盤）';
  const inviteBanner = $('#duel-rematch-banner');
  if (inviteBanner) {
    inviteBanner.hidden = !(oppReady && !myReady);
  }
  if (notify && oppReady && !myReady && duelSession.notifiedRematchRound !== room.round) {
    duelSession.notifiedRematchRound = room.round;
    sound(true);
    toast('🔥 對手邀請再戰一局！點擊「點此立刻再戰」開始新盤');
    btn.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }
}
function showDuelResult(room) {
  if (!duelSession) return;
  returningToResult = false;
  const role = duelSession.role;
  const iWon = room.winner === role;
  const isDraw = room.winner === 'draw';
  const headline = room.forfeitBy
    ? (room.forfeitBy === role ? '已離開對戰' : '對手已離開 · 你獲勝！')
    : isDraw ? '30 : 30 勢均力敵！'
    : iWon ? (role === 'A' ? '勝利！晴空藍稱霸盤面' : '勝利！珊瑚粉稱霸盤面')
    : (room.winner === 'A' ? '惜敗！晴空藍搶先勝出' : '惜敗！珊瑚粉搶先勝出');
  const content = text('div', '', 'center');
  if (iWon) {
    soundFanfare();
    spawnConfetti(content);
  }
  content.append(resultPreview());
  const cards = text('div', '', 'duel-metrics');
  const cardA = text('div', '', 'duel-metric-card role-a');
  cardA.append(text('strong', String(room.scoreA || 0)), text('span', `${room.hostName || '藍方'}（晴空藍）`));
  const cardB = text('div', '', 'duel-metric-card role-b');
  cardB.append(text('strong', String(room.scoreB || 0)), text('span', `${room.guestName || '粉方'}（珊瑚粉）`));
  cards.append(cardA, cardB);
  const elapsed = room.startedAt ? formatTime(Math.max(0, Date.now() - room.startedAt)) : '';
  let duelReward = duelSession.rewardByRound?.get(room.round);
  if (!duelReward) {
    duelReward = settleRunRewards(saved, {
      id: `duel-${room.code}-r${room.round}`,
      mode: 'duel',
      forfeitBy: room.forfeitBy,
      won: iWon
    }, { day: daily.day });
    duelSession.rewardByRound?.set(room.round, duelReward);
    if (duelReward.total > 0) {
      persist();
      cloud.syncCollection?.(saved).catch(() => {});
      updateCollectionBar();
    }
  }
  content.append(
    cards,
    text('p', `${SHAPE_LABELS[room.shape]} · ${DUEL_VARIANT_LABELS[room.variant]}${elapsed ? ` · 耗時 ${elapsed}` : ''}`, 'muted')
  );
  if (!room.forfeitBy && room.guestUid) {
    const inviteBanner = text('p', '🔥 對手已點擊再戰！按下方按鈕立即開啟下一局', 'duel-rematch-banner');
    inviteBanner.id = 'duel-rematch-banner';
    inviteBanner.hidden = true;
    const rematch = action('再戰一局（同房換新盤）', async () => {
      rematch.disabled = true;
      try { await cloud.requestDuelRematch(room.code, role); }
      catch (error) { rematch.disabled = false; toast(cloud.cloudError(error)); }
    });
    rematch.id = 'duel-rematch-btn';
    content.append(inviteBanner, rematch);
  }
  const duelRewardCard = buildRewardCard(duelReward);
  if (duelRewardCard) content.append(duelRewardCard);
  content.append(
    action('分享藍粉戰績圖', () => shareDuelResult(room), 'secondary'),
    action('返回大廳', () => exitDuel(false), 'text-button')
  );
  modal(headline, content, false);
  $('#modal').classList.add('duel-modal');
  updateDuelRematchButton(room, { notify: true });
}
async function shareDuelResult(room) {
  const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f5efe1'; ctx.fillRect(0, 0, 1080, 1350);
  ctx.textAlign = 'center'; ctx.fillStyle = '#6b532b'; ctx.font = 'bold 42px system-ui'; ctx.fillText('腦力晶格 FocusCells · 好友 1v1 搶地', 540, 100);
  ctx.font = '26px system-ui'; ctx.fillText(`${SHAPE_LABELS[room.shape]} · ${DUEL_VARIANT_LABELS[room.variant]}`, 540, 155);
  ctx.save(); ctx.translate(115, 220); ctx.scale(1.7, 1.7);
  const owners = room.owners || {};
  for (const [i, cell] of cells.entries()) {
    ctx.beginPath(); cell.polygon.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    const owner = owners[String(i)];
    ctx.fillStyle = owner ? DUEL_COLORS[owner] : '#fffdf8';
    ctx.strokeStyle = owner === 'A' ? '#1b6ec2' : owner === 'B' ? '#c93654' : '#d7d1c5';
    ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#1c56a3'; ctx.font = 'bold 88px system-ui';
  ctx.fillText(`${room.scoreA}  :  ${room.scoreB}`, 540, 1130);
  ctx.fillStyle = '#6b532b'; ctx.font = '30px system-ui';
  ctx.fillText(`${room.hostName || '藍方'}（晴空藍） vs ${room.guestName || '粉方'}（珊瑚粉）`, 540, 1200);
  ctx.font = '23px system-ui';
  ctx.fillText(`房號 ${room.code} · 好友 1v1 搶地`, 540, 1275);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) { toast('無法產生戰績圖，請再試一次。'); return; }
  const file = new File([blob], `focuscells-duel-${room.code}.png`, { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ title: '腦力晶格 1v1 搶地戰績', files: [file] });
    else {
      const link = document.createElement('a'); const url = URL.createObjectURL(blob);
      link.href = url; link.download = file.name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('藍粉戰績圖已下載。');
    }
  } catch (error) { if (error.name !== 'AbortError') toast('分享未完成，請再次嘗試。'); }
}
function showDuelHub(activeTab = 'lobby', prefillCode = '') {
  stopDuelLobby();
  cloud.preloadDuel?.();
  const content = text('div', '');
  if (!cloud.firebaseReady) {
    content.append(text('p', '雲端連線尚未設定，暫時無法開啟即時 1v1 對戰。', 'muted'));
    modal('好友 1v1 搶地', content);
    $('#modal').classList.add('duel-modal');
    return;
  }
  const initialMode = activeTab === 'create' ? 'create' : 'lobby';
  let currentMode = initialMode;
  let lobbyRooms = [];
  let lobbyUid = null;
  let lobbyLoaded = !cloud.subscribeDuelLobby;
  let lobbyError = '';
  let lobbyListEl = null;
  let lobbyStatusEl = null;
  let joinNameInputEl = null;
  let joiningRoom = false;

  const tabs = text('div', '', 'duel-hub-tabs');
  tabs.setAttribute('role', 'tablist');
  const lobbyTab = document.createElement('button');
  lobbyTab.type = 'button';
  lobbyTab.dataset.duelTab = 'lobby';
  lobbyTab.setAttribute('role', 'tab');
  const liveCountBadge = text('em', '0', 'duel-live-count');
  liveCountBadge.hidden = true;
  lobbyTab.append(text('span', '即時大廳'), liveCountBadge);
  const createTab = text('button', '建立房間 (挑戰好友)');
  createTab.type = 'button';
  createTab.dataset.duelTab = 'create';
  createTab.setAttribute('role', 'tab');
  tabs.append(lobbyTab, createTab);
  const body = text('div', '');
  const notice = text('p', '', 'notice'); notice.setAttribute('role', 'status');

  const joinByCode = async (code, triggerBtn = null) => {
    if (joiningRoom) return;
    if (!isValidRoomCode(code)) { notice.textContent = '請輸入完整的 5 位數字房間碼。'; return; }
    joiningRoom = true;
    if (triggerBtn) triggerBtn.disabled = true;
    notice.textContent = '';
    try {
      const joined = await cloud.joinDuelRoom({ code, guestName: joinNameInputEl?.value || '' });
      attachDuelSession(joined);
    } catch (error) {
      notice.textContent = cloud.cloudError(error);
      if (triggerBtn) triggerBtn.disabled = false;
      joiningRoom = false;
    }
  };

  const renderLobbyList = () => {
    liveCountBadge.textContent = String(lobbyRooms.length);
    liveCountBadge.hidden = lobbyRooms.length === 0;
    if (!lobbyListEl) return;
    lobbyListEl.replaceChildren();
    if (lobbyStatusEl) {
      lobbyStatusEl.textContent = lobbyError
        ? '連線中斷'
        : !lobbyLoaded
          ? '同步中…'
          : lobbyRooms.length
            ? `${lobbyRooms.length} 間等待中`
            : '目前無公開房';
    }
    if (lobbyError) {
      const errBox = text('div', '', 'duel-lobby-empty');
      errBox.append(
        text('p', lobbyError),
        action('重新連線大廳', () => connectDuelLobby(), 'secondary')
      );
      lobbyListEl.append(errBox);
      return;
    }
    if (!lobbyLoaded) {
      lobbyListEl.append(text('p', '正在同步即時對戰房間…', 'duel-lobby-empty'));
      return;
    }
    if (!lobbyRooms.length) {
      const empty = text('div', '', 'duel-lobby-empty');
      empty.append(
        text('p', '目前還沒有等待中的公開房間，率先開房等人來戰！'),
        action('立即開房等人挑戰 →', () => renderTab('create'), 'secondary')
      );
      lobbyListEl.append(empty);
      return;
    }
    for (const entry of lobbyRooms) {
      const isMine = Boolean(lobbyUid && entry.hostUid === lobbyUid);
      const card = text('div', '', `duel-lobby-card${isMine ? ' is-mine' : ''}`);
      card.dataset.roomCode = entry.code;
      const iconWrap = text('span', '', 'duel-lobby-icon');
      iconWrap.append(makeShapeIcon(entry.shape));
      const info = text('div', '', 'duel-lobby-info');
      const head = text('div', '', 'duel-lobby-card-head');
      head.append(
        text('strong', entry.hostName),
        text('span', `#${entry.code}`, 'duel-lobby-code'),
        text('small', formatDuelRoomAge(entry.createdAt), 'duel-lobby-age')
      );
      const tags = `${SHAPE_LABELS[entry.shape] || entry.shape} · ${DUEL_VARIANT_LABELS[entry.variant] || entry.variant} · ${entry.winMode === 'majority' ? '先達 31' : '60 格'} · ${entry.tacticsEnabled ? '含錦囊' : '無道具'}`;
      info.append(head, text('small', tags, 'duel-lobby-meta'));
      const joinAction = document.createElement('button');
      joinAction.type = 'button';
      joinAction.className = `duel-lobby-join-btn${isMine ? ' is-mine' : ''}`;
      joinAction.textContent = isMine ? '返回等待' : '加入開戰';
      joinAction.addEventListener('click', () => joinByCode(entry.code, joinAction));
      card.append(iconWrap, info, joinAction);
      lobbyListEl.append(card);
    }
  };

  const renderTab = mode => {
    currentMode = mode;
    lobbyTab.setAttribute('aria-selected', String(mode === 'lobby'));
    createTab.setAttribute('aria-selected', String(mode === 'create'));
    notice.textContent = '';
    lobbyListEl = null;
    lobbyStatusEl = null;
    joinNameInputEl = null;
    body.replaceChildren();
    if (mode === 'create') {
      body.append(text('p', '支援匿名對戰，免登入即刻開打！', 'muted'));
      const sLabel = text('label', '對戰盤面', 'form-field');
      const shapeField = document.createElement('div');
      shapeField.className = 'shapes duel-shape-select';
      const menuId = 'duel-shape-menu';
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'shape-trigger';
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', menuId);
      const current = text('div', '', 'shape-trigger-current');
      const groupBadge = text('em', '', 'shape-trigger-group');
      const chevron = svgNode('svg', { viewBox: '0 0 24 24', class: 'shape-chevron', 'aria-hidden': 'true' });
      chevron.append(svgNode('path', { d: 'm6 9 6 6 6-6' }));
      const meta = text('div', '', 'shape-trigger-meta');
      meta.append(groupBadge, chevron);
      trigger.append(current, meta);
      const menu = document.createElement('div');
      menu.id = menuId;
      menu.className = 'shape-menu';
      menu.setAttribute('role', 'listbox');
      menu.setAttribute('aria-label', '選擇 1v1 對戰盤面');
      menu.hidden = true;
      const closeDuelMenu = () => {
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        shapeField.classList.remove('is-open');
      };
      const syncDuelShapeTrigger = () => {
        const label = SHAPE_LABELS[shape] || '蝴蝶';
        const gLabel = shapeGroupLabel(shape);
        current.replaceChildren(makeShapeIcon(shape), text('span', label, 'shape-trigger-label'));
        groupBadge.textContent = gLabel;
        trigger.setAttribute('aria-label', `選擇對戰盤面，目前為${label}（${gLabel}）`);
        for (const opt of menu.querySelectorAll('.shape-option')) {
          opt.setAttribute('aria-pressed', String(opt.dataset.duelShape === shape));
        }
      };
      for (const group of SHAPE_GROUPS) {
        const section = document.createElement('section');
        section.className = 'shape-group';
        section.dataset.shapeGroup = group.id;
        const unlockedInGroup = group.shapes.filter(id => isShapeUnlocked(id, saved.unlockedShapes)).length;
        const heading = text('div', group.label, 'shape-group-title');
        heading.append(text('small', !group.free
          ? `${unlockedInGroup}/${group.shapes.length} · ${CARTOON_UNLOCK_COST} 幣`
          : String(group.shapes.length)));
        const options = text('div', '', 'shape-options');
        for (const id of group.shapes) {
          const unlocked = isShapeUnlocked(id, saved.unlockedShapes);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `shape-option${unlocked ? '' : ' is-locked'}`;
          b.dataset.duelShape = id;
          b.dataset.locked = String(!unlocked);
          b.setAttribute('aria-pressed', String(shape === id));
          b.append(makeShapeIcon(id), text('span', SHAPE_LABELS[id]));
          if (!unlocked) b.append(text('small', `🔒 ${CARTOON_UNLOCK_COST}`, 'shape-lock-tag'));
          b.addEventListener('click', () => {
            closeDuelMenu();
            if (!unlocked) {
              notice.replaceChildren(
                document.createTextNode(`「${SHAPE_LABELS[id]}」尚未解鎖（需 ${CARTOON_UNLOCK_COST} 專注幣）。`),
                action('前往圖鑑解鎖 →', () => showUnlockShapeModal(id, false), 'inline-retry-btn')
              );
              trigger.focus();
              return;
            }
            notice.textContent = '';
            shape = id;
            syncShapeUI();
            renderPreview();
            syncDuelShapeTrigger();
            trigger.focus();
          });
          options.append(b);
        }
        section.append(heading, options);
        menu.append(section);
      }
      trigger.addEventListener('click', () => {
        const opening = menu.hidden;
        menu.hidden = !opening;
        trigger.setAttribute('aria-expanded', String(opening));
        shapeField.classList.toggle('is-open', opening);
      });
      menu.addEventListener('keydown', event => {
        const items = [...menu.querySelectorAll('.shape-option')];
        const idx = items.indexOf(document.activeElement);
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          closeDuelMenu();
          trigger.focus();
        } else if (event.key === 'ArrowDown' && items.length) {
          event.preventDefault();
          items[(idx + 1 + items.length) % items.length].focus();
        } else if (event.key === 'ArrowUp' && items.length) {
          event.preventDefault();
          items[(idx - 1 + items.length) % items.length].focus();
        }
      });
      body.addEventListener('click', event => {
        if (!event.target.closest('.duel-shape-select')) closeDuelMenu();
      });
      shapeField.append(trigger, menu);
      syncDuelShapeTrigger();
      const sRow = shapeField;
      const vLabel = text('label', '搶地玩法', 'form-field');
      const vRow = text('div', '', 'duel-choice-row');
      for (const id of ['order', 'blitz']) {
        const b = text('button', DUEL_VARIANT_LABELS[id], 'duel-choice');
        b.type = 'button'; b.dataset.duelVariant = id; b.setAttribute('aria-pressed', String(duelVariant === id));
        b.addEventListener('click', () => {
          duelVariant = id;
          for (const item of vRow.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item.dataset.duelVariant === duelVariant));
        });
        vRow.append(b);
      }
      const wLabel = text('label', '勝負規則', 'form-field');
      const wRow = text('div', '', 'duel-choice-row');
      for (const id of ['majority', 'full']) {
        const b = text('button', DUEL_WIN_LABELS[id], 'duel-choice');
        b.type = 'button'; b.dataset.duelWin = id; b.setAttribute('aria-pressed', String(duelWinMode === id));
        b.addEventListener('click', () => {
          duelWinMode = id;
          for (const item of wRow.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item.dataset.duelWin === duelWinMode));
        });
        wRow.append(b);
      }
      const tLabel = text('label', '錦囊道具', 'form-field');
      const tRow = text('div', '', 'duel-choice-row');
      for (const [val, label] of [[true, '含錦囊（隨機 3 招）'], [false, '純粹無道具']]) {
        const b = text('button', label, 'duel-choice');
        b.type = 'button'; b.dataset.duelTactics = String(val); b.setAttribute('aria-pressed', String(duelTacticsEnabled === val));
        b.addEventListener('click', () => {
          duelTacticsEnabled = val;
          for (const item of tRow.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item.dataset.duelTactics === String(duelTacticsEnabled)));
        });
        tRow.append(b);
      }
      const tNote = text('p', '雙方各自從 12 種錦囊獨立隨機抽 3 招，每人每招限用 1 次，兩次施放間隔 3 秒。', 'duel-tactic-note');
      const pLabel = text('label', '房間公開設定', 'form-field');
      const pRow = text('div', '', 'duel-choice-row');
      for (const [val, label] of [[true, '公開大廳（預設）'], [false, '私密房（僅限房號）']]) {
        const b = text('button', label, 'duel-choice');
        b.type = 'button'; b.dataset.duelPublic = String(val); b.setAttribute('aria-pressed', String(duelIsPublic === val));
        b.addEventListener('click', () => {
          duelIsPublic = val;
          for (const item of pRow.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item.dataset.duelPublic === String(duelIsPublic)));
        });
        pRow.append(b);
      }
      const nameLabel = text('label', '你的對戰暱稱（選填，預設藍方玩家）', 'form-field'); nameLabel.htmlFor = 'duel-host-name';
      const nameInput = document.createElement('input');
      nameInput.id = 'duel-host-name'; nameInput.maxLength = 16; nameInput.placeholder = '藍方玩家';
      nameInput.value = cloud.profile?.nickname || '';
      const createBtn = action('建立房間 · 產生 5 位數房間碼', async () => {
        createBtn.disabled = true; createBtn.classList.add('is-busy'); notice.textContent = '';
        try {
          const created = await cloud.createDuelRoom({
            variant: duelVariant,
            winMode: duelWinMode,
            shape,
            hostName: nameInput.value,
            tacticsEnabled: duelTacticsEnabled,
            isPublic: duelIsPublic
          });
          attachDuelSession(created);
        } catch (error) {
          notice.textContent = cloud.cloudError(error);
          createBtn.disabled = false;
          createBtn.classList.remove('is-busy');
        }
      });
      createBtn.id = 'duel-create-btn';
      createBtn.classList.add('duel-create-cta');
      const formGrid = text('div', '', 'duel-create-compact');
      const pairGrid = text('div', '', 'duel-compact-pair');
      const winCol = text('div', '', 'duel-compact-col');
      winCol.append(wLabel, wRow);
      const pubCol = text('div', '', 'duel-compact-col');
      pubCol.append(pLabel, pRow);
      pairGrid.append(winCol, pubCol);
      formGrid.append(sLabel, sRow, vLabel, vRow, pairGrid, tLabel, tRow, tNote, nameLabel, nameInput);
      const footer = text('div', '', 'duel-create-footer');
      footer.append(createBtn);
      body.append(formGrid, footer);
    } else {
      const nameLabel = text('label', '你的對戰暱稱（選填，預設粉方玩家）', 'form-field'); nameLabel.htmlFor = 'duel-join-name';
      const nameInput = document.createElement('input');
      nameInput.id = 'duel-join-name'; nameInput.maxLength = 16; nameInput.placeholder = '粉方玩家';
      nameInput.value = cloud.profile?.nickname || '';
      joinNameInputEl = nameInput;

      const lobbyHead = text('div', '', 'duel-lobby-head');
      const liveTitle = text('span', '', 'duel-lobby-title');
      liveTitle.append(text('i', '', 'duel-live-dot'), text('span', '即時等待中的公開房間'));
      lobbyStatusEl = text('small', '同步中…', 'duel-lobby-status');
      lobbyHead.append(liveTitle, lobbyStatusEl);

      lobbyListEl = text('div', '', 'duel-lobby-list');
      lobbyListEl.setAttribute('aria-live', 'polite');

      const codeSection = text('div', '', 'duel-code-inline');
      codeSection.append(text('span', '或輸入 5 位數房號加入私密房', 'duel-code-divider'));
      const form = document.createElement('form');
      form.className = 'duel-code-form';
      const codeInput = document.createElement('input');
      codeInput.id = 'duel-code-input'; codeInput.className = 'duel-code-input';
      codeInput.inputMode = 'numeric'; codeInput.maxLength = 5; codeInput.placeholder = '00000';
      codeInput.setAttribute('aria-label', '5 位數房間碼');
      codeInput.autocomplete = 'one-time-code'; codeInput.required = true;
      codeInput.value = normalizeRoomCode(prefillCode);
      codeInput.addEventListener('input', () => { codeInput.value = normalizeRoomCode(codeInput.value); });
      const joinBtn = text('button', '加入房間', 'primary'); joinBtn.type = 'submit'; joinBtn.id = 'duel-join-btn';
      form.addEventListener('submit', async event => {
        event.preventDefault();
        await joinByCode(normalizeRoomCode(codeInput.value), joinBtn);
      });
      form.append(codeInput, joinBtn);
      codeSection.append(form);

      body.append(nameLabel, nameInput, lobbyHead, lobbyListEl, codeSection);
      renderLobbyList();
    }
  };
  lobbyTab.addEventListener('click', () => renderTab('lobby'));
  createTab.addEventListener('click', () => renderTab('create'));
  content.append(tabs, body, notice);
  renderTab(initialMode);
  modal('好友 1v1 搶地', content);
  $('#modal').classList.add('duel-modal');
  const connectDuelLobby = () => {
    stopDuelLobby();
    if (!cloud.subscribeDuelLobby) return;
    lobbyLoaded = false;
    lobbyError = '';
    renderLobbyList();
    duelLobbyUnsub = cloud.subscribeDuelLobby(
      (list, uid) => {
        lobbyRooms = list || [];
        lobbyUid = uid || null;
        lobbyLoaded = true;
        lobbyError = '';
        renderLobbyList();
      },
      error => {
        lobbyLoaded = true;
        lobbyError = cloud.cloudError(error);
        renderLobbyList();
      }
    );
  };
  connectDuelLobby();
}
updateSound(); updateSupportLink(); updateCollectionBar(); renderLobby(); renderPreview(); renderResumeBanner();
if (consumeTippedFlag(location.search, next => history.replaceState(null, '', next + location.hash))) showTipThanks();
const inviteDuelCode = normalizeRoomCode(new URLSearchParams(location.search).get('duel'));
if (isValidRoomCode(inviteDuelCode)) {
  const params = new URLSearchParams(location.search);
  params.delete('duel');
  const next = params.toString() ? `?${params}` : './';
  history.replaceState(null, '', next + location.hash);
  showDuelHub('lobby', inviteDuelCode);
}
cloud.initCloud(async (user, profile, error) => {
  $('#account-button').textContent = profile?.nickname || (user ? '設定暱稱' : '訪客 / 登入');
  updateSupportLink(user);
  if (error) { toast(cloud.cloudError(error)); return; }
  if (user && profile) {
    mergeCloud(profile);
  } else {
    clearAccountUnlocks();
  }
  syncShapeUI();
  renderPreview();
  updateCollectionBar();
  renderLobby();
  if (user && !profile?.nicknameKey) openTool(showProfile);
  else if (user && $('#modal').open && $('#nickname')) {
    showProfile();
  }
  else if (user && $('#modal').open && $('#email')) {
    for (const run of [lastResult, saved.best[boardKey('peak', daily.day)], ...Object.keys(MODES).map(mode => saved.best[boardKey(mode)])].filter(Boolean)) await syncRun(run);
    await cloud.syncCollection?.(saved).catch(() => {});
    if (returningToResult && lastResult) showResult(); else showProfile();
  }
}).catch(error => toast(cloud.cloudError(error)));
