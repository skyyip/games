import { Game, MODES, PALETTE, seededRandom, dailySettings, formatTime, compareRecords, validNickname, EXTREME_ROUNDS, boardKey, isCurrentRun } from './game.js';
import { makeCells, separatePair, inside, outline } from './geometry.js';
import { saved, persist, record, mergeCloud } from './storage.js';
import * as cloud from './cloud.js';
const $ = selector => document.querySelector(selector);
const NS = 'http://www.w3.org/2000/svg';
let daily = dailySettings(), dailyRefreshTimeout;
let shape = 'circle', game = null, cells = [], dailyDay = null, generation = 0;
let lastResult = null, bannerTimeout, toastTimeout, audioContext;
let returnToPause = false, timerFrame = null;
let returningToResult = false, resultSaved = null, resultRank = null;
const geometryCache = new Map();
const boardCache = new Map();
function geometry(name) {
  if (!geometryCache.has(name)) geometryCache.set(name, makeCells(name, seededRandom(`focuscells-v1-${name}`)));
  return geometryCache.get(name);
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
function sound(success = true) {
  if (!saved.sound) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();
    const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = success ? 520 * 2 ** (Math.floor((game?.combo || 0) / 5) % 6 / 12) : 150;
    gain.gain.setValueAtTime(.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .18);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + .2);
  } catch { /* Audio feedback is optional on restricted devices. */ }
}
function updateSound() {
  $('#sound-button').textContent = saved.sound ? '♪' : '♩';
  $('#sound-button').setAttribute('aria-label', saved.sound ? '關閉音效' : '開啟音效');
  $('#sound-button').setAttribute('aria-pressed', String(saved.sound));
}
function banner(message, sub = '視覺放鬆，大腦高速運轉。', temporary = false) {
  clearTimeout(bannerTimeout);
  $('#banner').textContent = message;
  $('#banner-sub').textContent = sub;
  if (temporary) bannerTimeout = setTimeout(() => banner(baseBanner(), MODES[game.mode].name), 1200);
}
function baseBanner() { return { order: 'FIND YOUR FLOW.', extreme: 'SHIFT YOUR PERSPECTIVE.', pair: 'FIND YOUR OTHER HALF.' }[game?.mode] || 'SMALL CELLS. BIG FOCUS.'; }
function refreshDaily() {
  daily = dailySettings();
  $('#daily-date').textContent = daily.day.replaceAll('-', '.') + ' · UTC';
  clearTimeout(dailyRefreshTimeout);
  dailyRefreshTimeout = setTimeout(refreshDaily, 86400000 - Date.now() % 86400000 + 20);
}
function renderLobby() {
  refreshDaily();
  $('#mode-list').replaceChildren();
  for (const [mode, info] of Object.entries(MODES)) {
    const card = text('button', '', 'mode-card');
    card.dataset.mode = mode;
    card.setAttribute('aria-label', `開始${info.name}。${info.rule}`);
    const symbol = text('span', { order: '1→60', extreme: '▲ MAX\n▼ MIN', pair: '×2' }[mode], 'mode-symbol');
    const copy = text('span', '', 'mode-copy');
    const best = saved.best[boardKey(mode)];
    copy.append(text('strong', info.name), text('p', info.rule), text('small', best ? `個人最佳 ${(best.totalCs / 100).toFixed(2)}s` : '個人最佳 — 尚未挑戰'));
    card.append(symbol, copy, text('span', '開始', 'play-label'));
    card.addEventListener('click', () => startGame(mode));
    $('#mode-list').append(card);
  }
}
function renderPreview() {
  const svg = svgNode('svg', { viewBox: '0 0 500 500' });
  for (const [i, cell] of geometry(shape).entries()) {
    svg.append(svgNode('polygon', { points: cell.polygon.map(p => p.join(',')).join(' '), fill: i % 4 === 0 ? '#fffdf8' : PALETTE[i % 6], stroke: '#b9b5ab', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }));
  }
  $('#preview').replaceChildren(svg);
}
const measure = document.createElement('canvas').getContext('2d');
function fontSize(value, cell) {
  const label = String(value).replace('-', '−');
  const preferred = label.length <= 2 ? 24 : 18;
  // Fit the actual horizontal glyph rectangle inside the polygon with a clear margin.
  for (let size = preferred; size >= 10; size -= .5) {
    measure.font = `800 ${size}px Nunito, sans-serif`;
    const halfWidth = measure.measureText(label).width / 2 + 2;
    const halfHeight = size * .42 + 2;
    const fits = [-halfWidth, 0, halfWidth].every(dx => [-halfHeight, halfHeight].every(dy => inside([cell.x + dx, cell.y + dy], cell.polygon)));
    if (fits) return size;
  }
  return 10;
}
function renderBoard() {
  const svg = $('#board');
  const boundary = outline(shape), xs = boundary.map(point => point[0]), ys = boundary.map(point => point[1]);
  const left = Math.min(...xs) - 2, top = Math.min(...ys) - 2;
  svg.setAttribute('viewBox', [left, top, Math.max(...xs) - left + 2, Math.max(...ys) - top + 2].join(' '));
  svg.replaceChildren();
  for (const [i, cell] of cells.entries()) {
    const group = svgNode('g', { class: 'cell', role: 'button', tabindex: '0', 'data-index': i });
    const polygon = svgNode('polygon', { points: cell.polygon.map(point => point.join(',')).join(' ') });
    const label = svgNode('text', { x: cell.x, y: cell.y, 'font-size': fontSize(game.values[i], cell) });
    group.append(polygon, label);
    group.addEventListener('click', () => clickCell(i));
    group.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); clickCell(i); }
    });
    svg.append(group);
  }
  updateBoard();
}
function updateBoard() {
  const visible = ['playing', 'finished', 'transition'].includes(game.status);
  for (const group of $('#board').children) {
    const i = Number(group.dataset.index), value = game.values[i];
    group.querySelector('text').textContent = visible ? String(value).replace('-', '−') : '';
    group.setAttribute('aria-label', visible ? String(value) : '尚未揭曉');
    group.setAttribute('aria-disabled', String(!visible || game.completed.has(i) || game.excluded.has(i)));
    group.classList.toggle('done', game.completed.has(i) || game.status === 'finished');
    group.classList.toggle('selected', game.selected === i);
    group.classList.toggle('excluded', game.excluded.has(i));
    group.style.setProperty('--fill', PALETTE[(game.mode === 'order' ? value - 1 : i) % 6]);
  }
}
function updateHUD() {
  $('#mistakes').textContent = `${game.mistakes} 次失誤`;
  const finished = game.status === 'finished';
  const progress = finished ? 1 : game.mode === 'order' ? (game.next - 1) / 60 : game.mode === 'extreme' ? (game.round - 1) / EXTREME_ROUNDS : 0;
  $('#progress-fill').style.width = `${Math.max(0, progress * 100)}%`;
  $('#progress-label').textContent = game.mode === 'order' ? `${game.next - 1} / 60` : game.mode === 'extreme' ? `第 ${game.round} / ${EXTREME_ROUNDS} 關` : finished ? '配對完成' : '配對搜尋中';
  const progressTrack = $('.progress-track');
  const maximum = game.mode === 'order' ? 60 : game.mode === 'extreme' ? EXTREME_ROUNDS : 100;
  progressTrack.setAttribute('aria-valuemax', maximum);
  progressTrack.setAttribute('aria-valuenow', Math.round(progress * maximum));
  progressTrack.setAttribute('aria-valuetext', $('#progress-label').textContent);
  const task = $('#task');
  task.className = `task ${game.mode}`;
  if (game.mode === 'order') {
    const next = String(Math.min(60, game.next));
    if (task.querySelector('strong')?.textContent !== next) task.replaceChildren(text('span', '下一個'), text('strong', next));
  }
  else if (game.mode === 'extreme') { task.textContent = game.direction === 'max' ? '找最大值 ▲' : '找最小值 ▼'; task.classList.add(game.direction); }
  else task.textContent = finished ? '配對完成' : game.selected === null ? '找出相同的兩格' : `已選 ${String(game.values[game.selected]).replace('-', '−')} · 再找相同數字`;
  tick();
}
function tick() {
  if (timerFrame !== null) cancelAnimationFrame(timerFrame);
  timerFrame = null;
  if (!game) return;
  const value = formatTime(game.time() + game.penalty);
  if ($('#timer').textContent !== value) $('#timer').textContent = value;
  if (game.status === 'playing' && !document.hidden) timerFrame = requestAnimationFrame(tick);
}
function prepareBoard() {
  if (game.mode === 'pair') separatePair(game.values, cells);
  renderBoard(); updateHUD();
}
function startGame(mode, isDaily = false) {
  if (isDaily) { refreshDaily(); mode = daily.mode; }
  returningToResult = false;
  returnToPause = false;
  generation++;
  $('#modal').close();
  shape = isDaily ? daily.shape : shape;
  for (const item of document.querySelectorAll('[data-shape]')) item.setAttribute('aria-pressed', String(item.dataset.shape === shape));
  dailyDay = isDaily ? daily.day : null;
  game = new Game(mode, isDaily ? seededRandom(`daily-v1-${daily.day}-${mode}`) : Math.random);
  cells = geometry(shape);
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
  $('#cover-label').textContent = MODES[game.mode].name + '\n' + (game.mode === 'order' ? '依序找出 1 → 60' : game.mode === 'extreme' ? '找出' + (game.direction === 'max' ? '最大值 ▲' : '最小值 ▼') : '找出唯一相同的兩個數字');
  let count = 3;
  const next = () => {
    if (generation !== token) return;
    if (count === 0) {
      game.start();
      $('#board-cover').hidden = true;
      updateBoard(); updateHUD();
      if (document.hidden) pauseGame();
      return;
    }
    $('#countdown').replaceChildren(text('span', count--));
    sound();
    setTimeout(next, 1000);
  };
  next();
}
function clickCell(index) {
  const outcome = game.click(index);
  if (outcome.type === 'ignored') return;
  updateBoard(); updateHUD();
  if (outcome.type === 'select') {
    const selected = $('#board').children[index];
    clearTimeout(selected.errorTimeout);
    selected.classList.remove('error');
    return;
  }
  sound(outcome.type !== 'error');
  const token = generation;
  for (const id of outcome.ids) {
    const group = $('#board').children[id];
    clearTimeout(group.errorTimeout);
    group.classList.remove('error');
    if (outcome.type === 'error') {
      group.classList.add('error');
      group.errorTimeout = setTimeout(() => group.classList.remove('error'), 400);
    } else {
      const pigment = group.querySelector('polygon').cloneNode();
      pigment.setAttribute('class', 'paint-ripple');
      group.classList.add('painting');
      group.insertBefore(pigment, group.querySelector('text'));
      setTimeout(() => {
        pigment.remove();
        group.classList.remove('painting');
      }, 240);
    }
  }
  if (outcome.type === 'error') {
    if (saved.vibration) navigator.vibrate?.(30);
    const penalty = text('span', `+${outcome.penalty / 1000}.00s`);
    $('#penalty').replaceChildren(penalty);
    setTimeout(() => penalty.remove(), 900);
    banner(`點錯加 ${outcome.penalty / 1000} 秒`, '深呼吸，讓視線重新出發。', true);
  } else if (outcome.type === 'round') {
    setTimeout(() => {
      if (token !== generation) return;
      game.nextRound(); prepareBoard();
      if (document.hidden) pauseGame();
    }, 450);
  } else if (outcome.type === 'finish') {
    lastResult = game.result(shape, dailyDay);
    resultSaved = record(lastResult);
    if (!resultSaved.durable) toast('此瀏覽器無法保存紀錄。本局暫存於此頁面，離開前請分享戰績圖。');
    banner('A MOMENT WELL SPENT.', '每一格，都是專注留下的顏色。');
    setTimeout(() => { if (token === generation) showResult(); }, 450);
    syncRun(lastResult);
  } else if (game.combo % 5 === 0) banner(`連續答對 ${game.combo} 次`, '跟著自己的節奏，保持心流。', true);
}
function modal(title, content, canClose = true) {
  $('#modal').classList.remove('leaderboard-modal');
  const area = $('#modal-content');
  area.replaceChildren();
  const head = text('div', '', 'modal-head');
  const heading = text('h2', title); heading.id = 'dialog-title';
  head.append(heading);
  if (canClose) head.append(action('×', () => $('#modal').close(), '', '關閉'));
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
  returningToResult = false;
  returnToPause = false;
  generation++;
  game = null;
  tick();
  $('#modal').close();
  $('#lobby').hidden = false;
  $('#play').hidden = true;
  renderLobby(); renderPreview();
  banner('SMALL CELLS. BIG FOCUS.');
}
function pauseGame() {
  if (!game || !['playing', 'ready', 'paused'].includes(game.status)) return;
  const wasReady = game.status === 'ready';
  generation++;
  if (!wasReady) game.pause();
  updateBoard(); updateHUD();
  $('#board-cover').hidden = false;
  $('#cover-label').textContent = '深呼吸，休息一下。';
  $('#countdown').textContent = '';
  const content = text('div', '', 'center');
  content.append(text('p', `${formatTime(game.time() + game.penalty)} · ${$('#progress-label').textContent}`, 'muted'));
  content.append(text('p', '暫停時不計時，數字已隱藏。重新開始會捨棄本局進度。', 'muted'));
  content.append(action('繼續遊戲', () => {
    $('#modal').close();
    if (wasReady) countdown();
    else { game.start(); $('#board-cover').hidden = true; updateBoard(); updateHUD(); }
  }), action('重新開始', () => startGame(game.mode, !!dailyDay), 'secondary'), action('返回大廳', home, 'text-button'));
  const settings = text('div', '', 'settings');
  for (const [key, label] of [['sound', '音效'], ['vibration', '震動']]) {
    const wrapper = text('label', '');
    const input = document.createElement('input'); input.type = 'checkbox'; input.checked = saved[key];
    input.addEventListener('change', () => { saved[key] = input.checked; persist(); updateSound(); });
    wrapper.append(input, document.createTextNode(label)); settings.append(wrapper);
  }
  content.append(settings);
  modal('遊戲已暫停', content, false);
}
function resultPreview() {
  const wrap = text('div', '', 'result-preview');
  const svg = $('#board').cloneNode(true); svg.removeAttribute('id');
  for (const node of svg.querySelectorAll('[tabindex]')) { node.removeAttribute('tabindex'); node.removeAttribute('role'); }
  for (const label of svg.querySelectorAll('text')) label.setAttribute('font-size', Number(label.getAttribute('font-size')) * 1.1);
  svg.setAttribute('aria-hidden', 'true'); wrap.append(svg); return wrap;
}
function showResult() {
  if (!lastResult) return;
  returningToResult = false;
  const run = lastResult, content = text('div', '', 'center');
  content.append(resultPreview());
  if (resultSaved.pb) content.append(text('span', '刷新個人最佳', 'pb-badge'));
  const seconds = text('div', (run.totalCs / 100).toFixed(2), 'result-time'); seconds.append(text('small', ' s'));
  content.append(seconds, text('p', `純耗時 ${(run.rawMs / 1000).toFixed(2)}s ＋ 罰時 ${(run.penaltyMs / 1000).toFixed(2)}s · ${run.mistakes} 次失誤`, 'muted'));
  const metrics = text('div', '', 'metrics');
  const focus = text('div', ''); focus.append(text('strong', run.score), text('span', run.score >= 170 ? '心流掃描者 · Focus Score' : '專注探索者 · Focus Score'));
  const rank = text('div', ''); rank.append(text('strong', '—'), text('span', cloud.firebaseReady ? '正在查詢世界排名…' : '世界排行榜尚未開放'));
  metrics.append(focus, rank); content.append(metrics);
  if (cloud.firebaseReady) cloud.rankFor(run).then(estimate => {
    if (lastResult?.id === run.id) resultRank = estimate;
    rank.firstChild.textContent = `#${estimate.rank}`;
    rank.lastChild.textContent = estimate.population ? `本局預估名次 · 超越 ${estimate.percentile}%` : '本局預估名次 · 目前榜單無紀錄';
  }).catch(() => { rank.lastChild.textContent = '排名暫不可用，稍後再試'; });
  if (!cloud.user) {
    const claim = text('div', '', 'claim');
    claim.append(text('p', !resultSaved.durable ? '本局暫存於此頁面。請在離開前分享戰績圖，或登入嘗試保存成績。' : cloud.firebaseReady ? '本局已保存在此瀏覽器。登入後可提交成績，並同步跨裝置紀錄。' : '本局已保存在此瀏覽器，雲端功能尚未設定。'));
    claim.append(action('登入並認領成績', () => { returningToResult = true; showAuth(); }, 'secondary'));
    content.append(claim);
  } else content.append(text('p', '雲端同步結果會以通知顯示。', 'muted'));
  content.append(action('再玩一局', () => startGame(run.mode, !!run.daily)));
  const row = text('div', '', 'button-row');
  row.append(action('分享戰績圖', shareResult, 'secondary'), action('查看世界排行榜', () => showLeaderboard(run.mode, run.daily), 'secondary'));
  content.append(row, action('返回大廳', home, 'text-button'));
  modal('專注，留下了顏色。', content);
}
async function syncRun(run) {
  if (!cloud.user || !cloud.profile?.nicknameKey || !isCurrentRun(run)) return;
  try { await cloud.submitRun(run); boardCache.clear(); toast('成績已同步至雲端。'); }
  catch (error) { toast(cloud.cloudError(error)); }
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
  const content = text('div', '');
  const tabs = text('div', '', 'tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', '排行榜模式');
  for (const [key, info] of Object.entries(MODES)) {
    const button = action(info.name, () => showLeaderboard(key, day), '');
    button.setAttribute('role', 'tab'); button.setAttribute('aria-selected', String(mode === key)); tabs.append(button);
  }
  const scope = action(day ? '☀ 每日榜 · ' + day + ' UTC · 切換總榜' : '查看今日同題榜 ↗', () => {
    if (day) showLeaderboard(mode);
    else { refreshDaily(); showLeaderboard(daily.mode, daily.day); }
  }, 'text-button');
  const status = text('p', '正在載入前 50 名成績…', 'muted center');
  const list = text('ol', '', 'ranking');
  content.append(tabs, scope, status, list);
  const self = text('div', '', 'self-rank');
  const best = saved.best[boardKey(mode, day)];
  self.textContent = best ? `你的最佳 ${(best.totalCs / 100).toFixed(2)}s` : '完成一局，留下你的第一筆紀錄。';
  if (!cloud.user) self.append(action('登入並同步紀錄', () => showAuth(), 'text-button'));
  content.append(self);
  modal('世界排行榜', content);
  $('#modal').classList.add('leaderboard-modal');
  try {
    const rows = await loadBoard(mode, day);
    if (!content.isConnected) return;
    status.textContent = rows === null ? '世界排行榜尚未開放。你可以繼續遊玩，成績會依瀏覽器的儲存狀態保留。' : rows.length ? '每人保留最佳成績。同分時先比失誤次數，再比達成時間。' : '此模式尚無上榜紀錄。完成一局並登入，即可嘗試提交成績。';
    for (const [i, run] of (rows || []).entries()) {
      const item = text('li', '');
      const name = text('span', run.nickname, 'name'); name.append(text('small', new Date(run.achievedAt).toLocaleDateString('zh-TW')));
      const details = text('div', '', 'record-details');
      details.append(text('span', { circle: '圓形', heart: '愛心', rectangle: '矩形' }[run.shape] || '未記錄', 'record-shape'), text('small', run.mistakes ? `${run.mistakes} 失誤` : '零失誤'));
      item.append(text('strong', ['①', '②', '③'][i] || String(i + 1)), name, details, text('span', `${(run.totalCs / 100).toFixed(2)}s`, 'seconds'));
      list.append(item);
    }
    const mine = rows?.findIndex(run => run.uid === cloud.user?.uid);
    if (mine >= 0) self.prepend(document.createTextNode(`#${mine + 1} · `));
    else if (rows?.length === 50 && best) {
      self.prepend(document.createTextNode(`距 Top 50 約 ${Math.max(0, (best.totalCs - rows[49].totalCs) / 100).toFixed(2)}s · `));
      if (cloud.user) cloud.rankFor(best).then(estimate => self.prepend(document.createTextNode(`#${estimate.rank} · `))).catch(() => {});
    }
  } catch (error) { status.textContent = cloud.cloudError(error); content.append(action('重新載入排行榜', () => showLeaderboard(mode, day), 'secondary')); }
}
function showAuth() {
  if (cloud.user) { showProfile(); return; }
  const content = text('div', '');
  if (!cloud.firebaseReady) {
    content.append(text('p', '雲端功能準備中', 'claim'), text('p', '目前無法使用雲端帳號。你可以繼續以訪客遊玩，並在結算時分享戰績圖。', 'muted'), action(returningToResult ? '返回本局成績' : '繼續探索', () => { if (returningToResult && lastResult) showResult(); else $('#modal').close(); }));
    modal('登入並保存成績', content); return;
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
  const form = document.createElement('form');
  const email = document.createElement('input'); email.type = 'email'; email.required = true; email.id = 'email'; email.autocomplete = 'email';
  const password = document.createElement('input'); password.type = 'password'; password.minLength = 6; password.required = true; password.id = 'password'; password.autocomplete = 'current-password';
  const emailLabel = text('label', '電子郵件', 'form-field'); emailLabel.htmlFor = 'email';
  const passwordLabel = text('label', '密碼（至少 6 字元）', 'form-field'); passwordLabel.htmlFor = 'password';
  const login = text('button', '使用電子郵件登入', 'secondary'); login.type = 'submit';
  const signup = action('建立新帳號', () => { if (form.reportValidity()) execute(signup, () => cloud.emailLogin(email.value.trim(), password.value, true)); }, 'text-button');
  form.addEventListener('submit', event => { event.preventDefault(); execute(login, () => cloud.emailLogin(email.value.trim(), password.value, false)); });
  form.append(emailLabel, email, passwordLabel, password, login, signup);
  const reset = action('忘記密碼', () => {
    if (!email.reportValidity()) return;
    execute(reset, async () => {
      await cloud.resetPassword(email.value.trim());
      errorArea.classList.add('success');
      errorArea.textContent = '若此電子郵件已註冊，將收到重設密碼郵件。請檢查收件匣及垃圾郵件。';
    });
  }, 'text-button');
  content.append(form, reset, errorArea);
  modal('登入並保存成績', content);
}
function showProfile() {
  const content = text('div', '');
  content.append(text('p', '暱稱需為 3–16 個中英文字、數字或底線。', 'muted'));
  const form = document.createElement('form');
  const label = text('label', '遊戲暱稱', 'form-field'); label.htmlFor = 'nickname';
  const input = document.createElement('input'); input.id = 'nickname'; input.value = cloud.profile?.nickname || ''; input.maxLength = 32; input.minLength = 3; input.required = true; input.autocomplete = 'nickname';
  const status = text('p', '', 'notice'); status.setAttribute('role', 'status');
  let lookupTimer;
  let lookupVersion = 0;
  input.addEventListener('input', () => {
    clearTimeout(lookupTimer);
    const version = ++lookupVersion;
    input.setCustomValidity('');
    const nickname = input.value.trim();
    status.classList.remove('success');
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
  const submit = text('button', '儲存暱稱並同步紀錄', 'primary'); submit.type = 'submit';
  form.append(label, input, action('隨機產生暱稱', () => { input.value = '專注旅人_' + Math.floor(1000 + Math.random() * 9000); input.dispatchEvent(new Event('input')); }, 'text-button'), submit, status);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    clearTimeout(lookupTimer);
    lookupVersion++;
    submit.disabled = true; status.classList.remove('success');
    try {
      await cloud.setNickname(input.value.trim());
      $('#account-button').textContent = cloud.profile.nickname;
      // Claim the current result, plus the three standard local personal bests.
      const runs = new Map([lastResult, ...Object.keys(MODES).map(mode => saved.best[boardKey(mode)])].filter(isCurrentRun).map(run => [run.id, run]));
      for (const run of runs.values()) await cloud.submitRun(run);
      boardCache.clear();
      toast('暱稱與成績已同步。');
      if (returningToResult && lastResult) showResult(); else $('#modal').close();
    } catch (error) { status.textContent = cloud.cloudError(error); }
    finally { submit.disabled = false; }
  });
  content.append(form, action('查看個人進步', showStats, 'secondary'), action('登出', async () => {
    try { await cloud.logout(); $('#modal').close(); } catch (error) { status.textContent = cloud.cloudError(error); }
  }, 'text-button'));
  modal('你的專注足跡', content);
}
function showStats() {
  const content = text('div', '');
  content.append(text('p', `${cloud.user ? '此瀏覽器與已載入的雲端紀錄' : '此瀏覽器紀錄'} · 最近 ${saved.history.length} 局。專注力分數為遊戲趣味指標。`, 'muted'));
  for (const [mode, info] of Object.entries(MODES)) {
    const history = saved.history.filter(run => run.mode === mode && isCurrentRun(run));
    const row = text('div', '', 'stat-mode');
    row.append(text('strong', info.name), text('span', history.length ? `${history.length} 局 · ${Math.round(history.reduce((sum, run) => sum + accuracy(run), 0) / history.length)}% 準確率` : '尚未挑戰'));
    content.append(row);
    if (history.length) content.append(chart(history, info.name));
  }
  if (!saved.history.length) content.append(text('p', '先完成一局，這裡就會開始記錄你的進步。', 'center muted'));
  if (saved.history.length) content.append(radar());
  if (!cloud.user) content.append(action('登入同步跨裝置紀錄', showAuth, 'secondary'));
  modal('看見自己的進步', content);
}
function accuracy(run) {
  const hits = { order: 60, extreme: EXTREME_ROUNDS, pair: 1 }[run.mode];
  return hits / (hits + run.mistakes) * 100;
}
function chart(history, label) {
  const svg = svgNode('svg', { viewBox: '0 0 400 130', class: 'chart', 'data-mode': history[0].mode, role: 'img', 'aria-label': `${label}最近${history.length}局耗時折線圖，依日期排列` });
  const times = history.map(run => run.totalCs / 100), max = Math.max(...times) * 1.1;
  svg.append(svgNode('path', { d: 'M25 10V105H390', stroke: '#c4b89e', fill: 'none' }));
  const points = times.map((value, i) => [35 + i / Math.max(1, times.length - 1) * 345, 100 - value / max * 80]);
  svg.append(svgNode('polyline', { points: points.map(p => p.join(',')).join(' '), stroke: '#1c56a3', 'stroke-width': 2, fill: 'none' }));
  for (const [i, p] of points.entries()) {
    const dot = svgNode('circle', { cx: p[0], cy: p[1], r: 4, fill: '#1c56a3' });
    const title = svgNode('title'); title.textContent = `${new Date(history[i].achievedAt).toLocaleDateString('zh-TW')} · ${times[i].toFixed(2)}s`; dot.append(title); svg.append(dot);
  }
  const caption = svgNode('text', { x: 30, y: 125, fill: '#72695e', 'font-size': 10 }); caption.textContent = `最早 → 最近 · 最快 ${Math.min(...times).toFixed(2)}s · 最慢 ${Math.max(...times).toFixed(2)}s`; svg.append(caption);
  return svg;
}
function radar() {
  const svg = svgNode('svg', { viewBox: '0 0 400 230', class: 'radar', role: 'img', 'aria-label': '三種模式平均專注力遊戲分數雷達圖' });
  const axes = [[200, 35], [310, 190], [90, 190]];
  for (const factor of [.33, .66, 1]) svg.append(svgNode('polygon', { points: axes.map(([x, y]) => [200 + (x - 200) * factor, 135 + (y - 135) * factor].join(',')).join(' '), fill: 'none', stroke: '#c4b89e' }));
  const values = Object.keys(MODES).map(mode => {
    const runs = saved.history.filter(run => run.mode === mode && isCurrentRun(run));
    return runs.length ? runs.reduce((sum, run) => sum + run.score, 0) / runs.length / 200 : 0;
  });
  svg.append(svgNode('polygon', { points: axes.map(([x, y], i) => [200 + (x - 200) * values[i], 135 + (y - 135) * values[i]].join(',')).join(' '), fill: '#82e8bc88', stroke: '#267766', 'stroke-width': 2 }));
  ['掃描力', '極值判斷力', '細節記憶力'].forEach((label, i) => { const node = svgNode('text', { x: axes[i][0], y: axes[i][1] + (i === 0 ? -12 : 23), 'text-anchor': 'middle', fill: '#6b532b', 'font-size': 12 }); node.textContent = label; svg.append(node); });
  return svg;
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
  for (const [i, cell] of cells.entries()) {
    ctx.beginPath(); cell.polygon.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = PALETTE[i % 6]; ctx.fill(); ctx.strokeStyle = '#c4c1ba'; ctx.lineWidth = 1.25; ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#1c56a3'; ctx.font = 'bold 96px system-ui'; ctx.fillText((run.totalCs / 100).toFixed(2) + 's', 540, 1130);
  ctx.fillStyle = '#6b532b'; ctx.font = '30px system-ui'; ctx.fillText(`${MODES[run.mode].name} · FOCUS ${run.score} · ${run.mistakes} 次失誤`, 540, 1200);
  ctx.font = '23px system-ui'; ctx.fillText(resultRank ? `世界預估第 ${resultRank.rank} 名 · ${run.daily || 'SMALL CELLS. BIG FOCUS.'}` : run.daily ? `DAILY ${run.daily} UTC` : 'SMALL CELLS. BIG FOCUS.', 540, 1280);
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
$('#sound-button').addEventListener('click', () => { saved.sound = !saved.sound; persist(); updateSound(); if (saved.sound) sound(); });
$('#pause-button').addEventListener('click', pauseGame);
$('#restart-button').addEventListener('click', () => startGame(game.mode, !!dailyDay));
$('#home-button').addEventListener('click', () => game && ['playing', 'ready', 'paused'].includes(game.status) ? pauseGame() : home());
function openTool(callback) {
  if (game?.status === 'finished' && lastResult) {
    generation++;
    returningToResult = true;
  }
  if (game?.status === 'transition') { toast('正在換關，請稍後再開啟。'); return; }
  if (game && ['playing', 'ready'].includes(game.status)) {
    pauseGame();
    returnToPause = true;
  }
  callback();
}
$('#leader-button').addEventListener('click', () => openTool(() => showLeaderboard()));
$('#stats-button').addEventListener('click', () => openTool(showStats));
$('#account-button').addEventListener('click', () => openTool(showAuth));
$('#daily-button').addEventListener('click', () => startGame(daily.mode, true));
for (const button of document.querySelectorAll('[data-lobby-tab]')) button.addEventListener('click', () => {
  for (const tab of document.querySelectorAll('[data-lobby-tab]')) {
    const selected = tab === button;
    tab.setAttribute('aria-selected', String(selected));
    $(`#panel-${tab.dataset.lobbyTab}`).hidden = !selected;
  }
});
for (const button of document.querySelectorAll('[data-shape]')) button.addEventListener('click', () => {
  shape = button.dataset.shape;
  for (const item of document.querySelectorAll('[data-shape]')) item.setAttribute('aria-pressed', String(item === button));
  renderPreview();
});
$('#modal').addEventListener('cancel', event => {
  if ($('#modal').dataset.dismissible === 'false') event.preventDefault();
});
$('#modal').addEventListener('close', () => {
  if (returningToResult && game?.status === 'finished' && lastResult) { showResult(); return; }
  if (!returnToPause) return;
  returnToPause = false;
  if (game && ['paused', 'ready'].includes(game.status)) pauseGame();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshDaily();
  else if (game && ['playing', 'ready'].includes(game.status)) pauseGame();
});
window.addEventListener('focus', refreshDaily);
window.addEventListener('pagehide', () => { if (game?.status === 'playing') { game.pause(); updateBoard(); updateHUD(); } });
updateSound(); renderLobby(); renderPreview();
cloud.initCloud(async (user, profile, error) => {
  $('#account-button').textContent = profile?.nickname || (user ? '設定暱稱' : '訪客 / 登入');
  if (error) { toast(cloud.cloudError(error)); return; }
  if (profile) mergeCloud(profile);
  renderLobby();
  if (user && !profile?.nicknameKey) openTool(showProfile);
  else if (user && $('#modal').open && $('#email')) {
    for (const run of [lastResult, ...Object.keys(MODES).map(mode => saved.best[boardKey(mode)])].filter(Boolean)) await syncRun(run);
    if (returningToResult && lastResult) showResult(); else showProfile();
  }
}).catch(error => toast(cloud.cloudError(error)));
