import {CHECKPOINT_FRAMES, CHECKPOINT_CARDS, checkpointCashFor, checkpointUnlockedItem} from './checkpoint-bonus.js';

// Wave 3 intros (Edition 4 mini-games). Pure strings: safe to import without a DOM.
export const WAVE_THREE_INTROS = {
  lion:'10 秒內操控醒獅跳上 4 條梅花樁，採下高掛生菜。按住掣蓄力、放開跳；力度條上綠色範圍就係下一樁嘅理想力度，太輕太重都會跌落樁底（停一停再試）。跳到第 3 樁已算採青成功，緊接兩題每題答對另得 $6,000；四樁全中更可解鎖限定圖鑑卡。',
  rainbow:'懷舊「掟彩虹」：你有 3 粒代幣。按住（或用方向鍵）瞄準，放手掟出，代幣要完全停喺色塊內、唔好壓到黑色界線。綠藍區算命中，黃區更好，紅心最高分。命中贏 $8,000 並補回一個已用錦囊；黃區或紅心解鎖「荔園彩虹代幣」頭像框。',
  ferry:'天星小輪準備泊岸：留意風向標同船身搖擺。拉動瞄準掣，等落點標記移入綠色範圍再按「拋纜」，套中岸邊繫船柱。你有 3 次機會；第一拋就中更可解鎖限定卡。成功得「維穩免死金牌」：下一次答錯唔會直接跌回保險線，改為保留一半獎金（孖寶模式不適用）。',
  wok:'大牌檔炒乾炒牛河：火力會慢慢跌，快啲點「拋鑊」（或向上掃、空白鍵）加火，將溫度保持喺金色「鑊氣十足」範圍。太熱會拋出啲河粉，要等一等先再拋。鑊氣累積 5 秒以上，下一題自動 +8 秒並補回一個已用錦囊；7 秒以上解鎖「大牌檔金鑊氣」頭像框。',
  fencing:'黃金一劍：兩位劍手對峙，等「對手露空檔！」閃光先好刺（點擊、空白鍵或 Enter）。太早按會偷步，第一回合失手仲有第二回合。0.35 秒內刺中為金劍、0.45 秒內為命中。命中贏 $8,000，並可喺第 13 至 15 題用一次「黃金一劍 +15 秒」；金劍解鎖「香江金劍榮耀」頭像框。'
};

// Rebalanced Edition 4 intros for every game (replaces the legacy numbers for new runs).
export const EDITION_FOUR_INTROS = {
  lemon:'10 秒內篤檸檬：篤 22 下贏 +5 秒，篤 36 下贏 +10 秒並解鎖「冰室凍檸片」頭像框。篤得愈多，檸檬爆汁愈爽！第 6 至 15 題可用一次。',
  street:'12 秒內揀齊 4 張真貨，贏一次「刪一個錯項」；8 秒內交卷更可解鎖限定圖鑑卡「街角藍白路牌」。第 11 至 15 題可用，與 50:50 每題二揀一。已揀嘅卡會打 ✓。',
  bun:'10 秒內按「爬高」或空白鍵，每下爬兩格；障礙會提早 1.2 秒預警，撞中只停約半秒。左右方向鍵、滑動或跑道掣閃避。每 10 格得 1／3／9 分，最多 39 分，每分 $200；27 分解鎖「長洲平安包」頭像框。',
  tram:'10 秒內轉轍三次，按終點掣或左右方向鍵選路。每班車出發前有 3 秒看清楚目的地。答中 2 班贏 $8,000 並補回一個已用錦囊；3 班全中解鎖限定卡「叮叮雙軌轉轍」。',
  fish:'10 秒內夾起浮起嘅魚蛋，魚蛋浮面時間更長。按魚蛋或數字鍵 1 至 6；辣椒同八角只會停手半秒。夾中 8 粒贏 $8,000，緊接下一題自動 +8 秒；10 粒解鎖限定卡「街頭咖喱魚蛋檔」。',
  scale:'6 秒內按「停針」、空白鍵或 Enter 一次，指針轉得更慢。落喺外圈（±18°）贏 $8,000 並補回一個已用錦囊；停喺金心（±8°）解鎖「懷舊磅重盤」頭像框。只有一次機會。',
  dimsum:'10 秒內移動托盤接蒸籠，接位更闊、更唔易倒；偏得太多只會停止再接，唔會清走已疊嘅層數。疊穩 5 層贏 $8,000 及一次「刪一個錯項」；6 層解鎖限定卡「茶樓竹籠點心山」。',
  chop:'10 秒內跟準切線落 7 刀，刀鋒更慢、準繩範圍更闊。準確 5 刀贏 $8,000，緊接兩題每題答對另得 $4,000；6 刀解鎖限定卡「燒味明檔斬料」。',
  beat:'10 秒內跟住亮起嘅拍點打「小人」，拍點更寬鬆。避開「貴人」。打中 6 個贏 $8,000 並補回一個已用錦囊；7 個以上解鎖「鵝頸橋吉慶鑼」頭像框。',
  dragon:'10 秒內為龍頭 12 個標記插香，按標記或由香束拖到標記；空白鍵可依次插香。插中 9 個贏 $8,000；11 個解鎖限定卡「大坑舞火龍」。',
  ...WAVE_THREE_INTROS
};

const find = id => [...CHECKPOINT_FRAMES, ...CHECKPOINT_CARDS].find(item => item.id === id);
const money = n => '$' + n.toLocaleString('en-US');
const unlockLine = (kind, score) => {
  const item = checkpointUnlockedItem(kind, score, 4);
  return item ? ` 解鎖${find(item).kind === 'frame' ? '頭像框' : '限定圖鑑卡'}「${find(item).name}」（已擁有則不重複發放）。` : '';
};
const cashLine = (kind, score) => ` 本關現金 ${money(checkpointCashFor(kind, score, 4))}。`;

export function waveThreeSummary(kind, score) {
  if (kind === 'lion') return `跳過 ${score}／4 條梅花樁。` + (score >= 3 ? ' 採青成功！好意頭加碼：緊接兩題每題答對另得 $6,000。' : ' 今次未能採青，下次再嚟。') + unlockLine(kind, score);
  if (kind === 'rainbow') return `代幣落喺${['界線上或界外', '綠藍區', '黃區', '紅心'][score] ?? '界外'}。` + cashLine(kind, score) + (score >= 1 ? ' 並補回一個已用錦囊（每局最多一次）。' : '') + unlockLine(kind, score);
  if (kind === 'ferry') return (score === 2 ? '第一拋就套中繫船柱！' : score === 1 ? '套中繫船柱！' : '三拋都未套中。') + (score >= 1 ? ' 取得「維穩免死金牌」：下一次答錯保留一半獎金退場（孖寶模式不適用）。' : '') + unlockLine(kind, score);
  if (kind === 'wok') return `鑊氣十足 ${score}／10 秒。` + (score >= 5 ? ' 緊接下一題自動 +8 秒，並補回一個已用錦囊。' : ' 未夠 5 秒，下次火候再穩啲。') + unlockLine(kind, score);
  if (kind === 'fencing') return (score === 2 ? '金劍！一劍封喉。' : score === 1 ? '命中！' : '今次未刺中。') + cashLine(kind, score) + (score >= 1 ? ' 第 13 至 15 題可用一次「黃金一劍 +15 秒」。' : '') + unlockLine(kind, score);
  return '';
}

export function editionFourSummary(kind, score) {
  if (['lion', 'rainbow', 'ferry', 'wok', 'fencing'].includes(kind)) return waveThreeSummary(kind, score);
  if (kind === 'lemon') return `篤咗 ${score} 下。${score >= 36 ? '獎勵 +10 秒，爆汁！' : score >= 22 ? '獎勵 +5 秒。' : '今關未達標。'}${unlockLine(kind, score)}`;
  if (kind === 'street') return (score ? `4 張真貨全部揀啱${score === 2 ? '，而且 8 秒內交卷' : ''}。獎勵一次「刪一個錯項」。` : '今關未揀齊 4 張真貨。') + unlockLine(kind, score);
  const text = {
    bun: `得 ${score}／39 分。`, tram: `正確 ${score}／3 班。` + (score >= 2 ? ' 並補回一個已用錦囊。' : ''), fish: `夾中 ${score} 粒。` + (score >= 8 ? ' 緊接下一題自動 +8 秒。' : ''),
    scale: ['停針未命中。', '停喺外圈。', '金心！'][score] + (score >= 1 ? ' 並補回一個已用錦囊。' : ''), dimsum: `疊穩 ${score} 層。` + (score >= 5 ? ' 獲「刪一個錯項」資格。' : ''),
    chop: `準確 ${score}／7 刀。` + (score >= 5 ? ' 緊接兩題每題答對另得 $4,000。' : ''), beat: `打中 ${score}／8 個小人。` + (score >= 6 ? ' 並補回一個已用錦囊。' : ''), dragon: `插中 ${score}／12 個標記。`
  }[kind] ?? '';
  return text + cashLine(kind, score) + unlockLine(kind, score);
}

const NS = 'http://www.w3.org/2000/svg';
const html = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const WAVE_THREE_PREVIEW = new Set(['lion', 'rainbow', 'ferry', 'wok', 'fencing']);

// Builds the interactive scene. `ctx` = {elapsed, inTime, bindActivation, record}.
export function buildWaveThreeStage(stage, attempt, ctx) {
  const {kind} = attempt, {record, inTime, bindActivation, elapsed} = ctx;
  attempt.aim = kind === 'ferry' ? 0 : {x: 50, y: 50};
  attempt.charge = null;
  if (kind === 'lion') {
    stage.innerHTML = '<div class="checkpoint-lion-scene"><svg viewBox="0 0 320 190" role="img" aria-label="醒獅與四條梅花樁，樁頂高掛生菜"><rect width="320" height="190" rx="12" fill="#ffe9c9"/><path d="M0 176H320" stroke="#7a5230" stroke-width="8"/><g class="checkpoint-lion-poles"></g><g class="checkpoint-lettuce" transform="translate(300 30)"><circle r="13" fill="#3aa856" stroke="#1d6b34" stroke-width="2"/><path d="M-8 0Q0-10 8 0" fill="none" stroke="#d8f5c8" stroke-width="2"/><path d="M0-13V-26" stroke="#c0392b" stroke-width="2"/></g><g class="checkpoint-lion"><path d="M-17 4Q-14-18 4-17Q20-14 17 3Q14 15 0 14Q-16 14-17 4Z" fill="#d93a2b" stroke="#6f1d14" stroke-width="2"/><circle cx="6" cy="-4" r="5" fill="#fff"/><circle cx="7" cy="-4" r="2.4" fill="#111"/><path d="M-10-14Q-14-26-4-24" fill="#f6d948" stroke="#8a6d00"/><path d="M-17 8Q-30 14-24 24" fill="none" stroke="#f6d948" stroke-width="5"/></g></svg><div class="checkpoint-power" aria-hidden="true"><i class="checkpoint-power-band"></i><b class="checkpoint-power-fill"></b></div></div>';
    const power = () => clamp(Math.round((elapsed() - attempt.charge) / 12), 0, 100);
    const release = () => { if (attempt.charge == null) return; const p = power(); attempt.charge = null; if (inTime()) record('jump', {power: p}); };
    const press = () => { if (inTime() && attempt.charge == null) attempt.charge = elapsed(); };
    const hold = html('button', 'checkpoint-hold', '按住蓄力 · 放開跳！'); hold.type = 'button'; hold.dataset.checkpointAction = 'lion-jump';
    hold.addEventListener('pointerdown', e => { hold.setPointerCapture?.(e.pointerId); press(); });
    for (const type of ['pointerup', 'pointercancel']) hold.addEventListener(type, release);
    stage.addEventListener('keydown', e => { if (ctx.current() === attempt && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) press(); } }, {signal: ctx.signal});
    stage.addEventListener('keyup', e => { if (ctx.current() === attempt && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); release(); } }, {signal: ctx.signal});
    stage.append(hold);
  } else if (kind === 'rainbow') {
    stage.innerHTML = '<div class="checkpoint-rainbow-scene"><svg viewBox="0 0 100 100" role="img" aria-label="紅黃藍綠格子桌面，黑色界線之間為有效區"><rect width="100" height="100" rx="6" fill="#2b2118"/><g class="checkpoint-rainbow-board"></g><g class="checkpoint-rainbow-tokens"></g><g class="checkpoint-reticle"><circle r="4" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M-7 0H7M0-7V7" stroke="#fff" stroke-width="1"/></g></svg></div>';
    const svg = stage.querySelector('svg');
    const point = e => { const b = svg.getBoundingClientRect(); return {x: Math.round(clamp((e.clientX - b.left) / b.width * 100, 0, 100)), y: Math.round(clamp((e.clientY - b.top) / b.height * 100, 0, 100))}; };
    const toss = () => { if (inTime()) record('toss', {x: attempt.aim.x, power: attempt.aim.y}); };
    let aiming = false;
    svg.addEventListener('pointerdown', e => { if (!inTime()) return; aiming = true; svg.setPointerCapture?.(e.pointerId); attempt.aim = point(e); ctx.redraw(); });
    svg.addEventListener('pointermove', e => { if (aiming) { attempt.aim = point(e); ctx.redraw(); } });
    svg.addEventListener('pointerup', e => { if (!aiming) return; aiming = false; attempt.aim = point(e); toss(); });
    svg.addEventListener('pointercancel', () => { aiming = false; });
    const b = html('button', 'checkpoint-hold', '掟出代幣（空白鍵）'); b.type = 'button'; b.dataset.checkpointAction = 'rainbow-toss'; bindActivation(b, toss); stage.append(b);
    stage.addEventListener('keydown', e => { if (!inTime() || ctx.current() !== attempt) return; const d = {ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4]}[e.key]; if (d) { e.preventDefault(); attempt.aim = {x: clamp(attempt.aim.x + d[0], 0, 100), y: clamp(attempt.aim.y + d[1], 0, 100)}; ctx.redraw(); } else if (e.key === ' ' && !e.repeat) { e.preventDefault(); toss(); } }, {signal: ctx.signal});
  } else if (kind === 'ferry') {
    stage.innerHTML = '<div class="checkpoint-ferry-scene"><svg viewBox="0 0 320 150" role="img" aria-label="天星小輪搖擺靠岸，岸邊有鐵製繫船柱"><rect width="320" height="150" rx="12" fill="#cfe9ff"/><path d="M0 100H320V150H0Z" fill="#2d7fc1"/><g class="checkpoint-ferry-boat"><path d="M20 78L40 100H150L170 78Z" fill="#fff" stroke="#27475f" stroke-width="2"/><rect x="45" y="50" width="100" height="28" rx="4" fill="#2f9e6a" stroke="#27475f" stroke-width="2"/><rect x="85" y="32" width="20" height="20" fill="#f4f4f4" stroke="#27475f"/></g><rect x="250" y="92" width="70" height="16" fill="#8a8f95"/><g class="checkpoint-bollard"><rect x="-6" y="-26" width="12" height="26" rx="3" fill="#333" stroke="#111"/><ellipse cy="-26" rx="10" ry="4" fill="#555"/></g><g class="checkpoint-wind"><text x="160" y="20" text-anchor="middle" font-size="13" fill="#27475f"></text></g></svg><div class="checkpoint-ferry-gauge" aria-hidden="true"><i class="checkpoint-ferry-band"></i><b class="checkpoint-ferry-marker"></b></div></div><label class="checkpoint-tray-label">瞄準角度 <input data-checkpoint-action="ferry-aim" type="range" min="-45" max="45" step="1" value="0" aria-label="拋纜瞄準角度"></label>';
    const slider = stage.querySelector('input'); slider.oninput = () => { attempt.aim = Number(slider.value); ctx.redraw(); };
    const throwRope = () => { if (inTime()) record('throw', {angle: attempt.aim}); };
    const b = html('button', 'checkpoint-hold', '拋纜！（空白鍵／Enter）'); b.type = 'button'; b.dataset.checkpointAction = 'ferry-throw'; bindActivation(b, throwRope); stage.append(b);
    stage.addEventListener('keydown', e => { if (!inTime() || ctx.current() !== attempt || e.target === slider) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); attempt.aim = clamp(attempt.aim + (e.key === 'ArrowLeft' ? -3 : 3), -45, 45); slider.value = String(attempt.aim); ctx.redraw(); } else if ([' ', 'Enter'].includes(e.key) && !e.repeat) { e.preventDefault(); throwRope(); } }, {signal: ctx.signal});
  } else if (kind === 'wok') {
    stage.innerHTML = '<div class="checkpoint-wok-scene"><svg viewBox="0 0 320 170" role="img" aria-label="大牌檔師傅拋鑊炒河粉，旁邊有鑊氣溫度計"><rect width="320" height="170" rx="12" fill="#3a2a22"/><g class="checkpoint-flame"><path d="M110 150Q100 120 118 100Q122 118 135 110Q130 135 150 150Z" fill="#ff8a1f"/><path d="M170 150Q165 128 178 112Q184 128 196 124Q190 140 205 150Z" fill="#ffd23f"/></g><g class="checkpoint-wok-pan"><path d="M95 95Q160 150 225 95Z" fill="#2f2f2f" stroke="#111" stroke-width="3"/><path d="M225 100L290 80" stroke="#6b4a2f" stroke-width="9" stroke-linecap="round"/><ellipse cx="160" cy="92" rx="45" ry="9" fill="#f1d99b"/><path d="M130 88q10-8 20 0t20 0t20 0" fill="none" stroke="#8a5a2b" stroke-width="3"/></g></svg><div class="checkpoint-heat" aria-hidden="true"><i class="checkpoint-heat-band"></i><b class="checkpoint-heat-fill"></b></div></div>';
    const toss = () => { if (inTime()) record('toss'); };
    const b = html('button', 'checkpoint-hold', '拋鑊！（向上掃／空白鍵）'); b.type = 'button'; b.dataset.checkpointAction = 'wok-toss'; bindActivation(b, toss); stage.append(b);
    let down = null; const scene = stage.querySelector('.checkpoint-wok-scene');
    scene.addEventListener('pointerdown', e => { scene.setPointerCapture?.(e.pointerId); down = {y: e.clientY}; });
    scene.addEventListener('pointermove', e => { if (down && Math.abs(e.clientY - down.y) > 24) { down.y = e.clientY; toss(); } });
    for (const type of ['pointerup', 'pointercancel']) scene.addEventListener(type, () => { down = null; });
    stage.addEventListener('keydown', e => { if (!inTime() || ctx.current() !== attempt) return; if ([' ', 'Enter', 'ArrowUp', 'ArrowDown'].includes(e.key)) { e.preventDefault(); if (!e.repeat) toss(); } }, {signal: ctx.signal});
  } else {
    stage.innerHTML = '<div class="checkpoint-fence-scene"><svg viewBox="0 0 320 170" role="img" aria-label="兩名花劍劍手對峙"><rect width="320" height="170" rx="12" fill="#1c2a44"/><path d="M0 140H320" stroke="#c9ced6" stroke-width="6"/><g class="checkpoint-fencer-left"><circle cx="95" cy="70" r="14" fill="#f0c9a0" stroke="#111" stroke-width="2"/><path d="M80 84H110L116 140H76Z" fill="#fff" stroke="#111" stroke-width="2"/><path d="M110 98L170 90" stroke="#e5e9ee" stroke-width="3"/></g><g class="checkpoint-fencer-right"><circle cx="225" cy="70" r="14" fill="#f0c9a0" stroke="#111" stroke-width="2"/><path d="M210 84H240L244 140H204Z" fill="#fff" stroke="#111" stroke-width="2"/><path d="M210 98L150 106" stroke="#e5e9ee" stroke-width="3"/></g></svg><div class="checkpoint-fence-flash" aria-live="assertive">對峙中…</div></div>';
    const lunge = () => { if (inTime()) record('lunge'); };
    const b = html('button', 'checkpoint-hold', '刺！（點擊／空白鍵／Enter）'); b.type = 'button'; b.dataset.checkpointAction = 'fencing-lunge'; bindActivation(b, lunge); stage.append(b);
    stage.querySelector('.checkpoint-fence-scene').addEventListener('pointerdown', () => lunge());
    stage.addEventListener('keydown', e => { if (!inTime() || ctx.current() !== attempt) return; if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) lunge(); } }, {signal: ctx.signal});
  }
}

const el = (stage, sel) => stage.querySelector(sel);
const setSvg = (node, name, attrs) => { const n = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); node.append(n); return n; };

// Updates the scene for evaluation state `s`; returns the status line.
export function drawWaveThree(stage, s, attempt, ctx) {
  const {kind} = attempt;
  if (kind === 'lion') {
    const poles = el(stage, '.checkpoint-lion-poles'), xs = [85, 140, 195, 250];
    if (!poles.childElementCount) s.poles.forEach((p, i) => { const top = 176 - p.height * 1.4; setSvg(poles, 'rect', {x: xs[i] - 14, y: top, width: 28, height: 176 - top, rx: 6, fill: '#b07a46', stroke: '#5b3a1e', 'stroke-width': 3}); setSvg(poles, 'circle', {cx: xs[i], cy: top, r: 8, fill: '#e0b070', stroke: '#5b3a1e', 'stroke-width': 2}); });
    const here = s.pole === 0 ? {x: 28, y: 176 - 14} : {x: xs[s.pole - 1], y: 176 - s.poles[s.pole - 1].height * 1.4 - 22}, end = s.pole >= 4;
    el(stage, '.checkpoint-lion').setAttribute('transform', `translate(${end ? 292 : here.x} ${end ? 52 : here.y}) ${s.locked ? 'rotate(18)' : ''}`);
    const band = el(stage, '.checkpoint-power-band'), target = s.nextPole?.power ?? 50;
    band.style.left = clamp(target - 16, 0, 100) + '%'; band.style.width = (Math.min(100, target + 16) - Math.max(0, target - 16)) + '%';
    const live = attempt.charge == null ? 0 : clamp(Math.round((ctx.elapsed() - attempt.charge) / 12), 0, 100);
    el(stage, '.checkpoint-power-fill').style.width = live + '%';
    return `已跳 ${s.pole}／4 樁${s.locked ? ' · 跌落樁底，稍等再跳' : end ? ' · 採青成功！' : ' · 力度對準綠色範圍放手'}`;
  }
  if (kind === 'rainbow') {
    const board = el(stage, '.checkpoint-rainbow-board');
    if (!board.childElementCount) {
      const {cx, cy} = s.board;
      setSvg(board, 'circle', {cx, cy, r: 47, fill: '#111'}); setSvg(board, 'circle', {cx, cy, r: 46, fill: '#3fae5a'});
      setSvg(board, 'circle', {cx, cy, r: 38, fill: 'none', stroke: '#2a7de1', 'stroke-width': 15, 'stroke-dasharray': '12 12'});
      setSvg(board, 'circle', {cx, cy, r: 30, fill: '#111'}); setSvg(board, 'circle', {cx, cy, r: 26, fill: '#f6d948'});
      setSvg(board, 'circle', {cx, cy, r: 15, fill: '#111'}); setSvg(board, 'circle', {cx, cy, r: 11, fill: '#e63946'});
    }
    const tokens = el(stage, '.checkpoint-rainbow-tokens');
    tokens.replaceChildren(); for (const t of s.tosses) setSvg(tokens, 'circle', {cx: t.x, cy: t.y, r: 3, fill: t.tier ? '#fff' : '#888', stroke: '#000', 'stroke-width': 1});
    el(stage, '.checkpoint-reticle').setAttribute('transform', `translate(${attempt.aim.x} ${attempt.aim.y})`);
    const last = s.tosses.at(-1);
    return `代幣剩 ${s.tokensLeft} 粒${last ? ' · 上一粒：' + {red: '紅心！', yellow: '黃區！', green: '綠藍區', line: '壓線／界外'}[last.zone] : ' · 按住拖動瞄準，放手掟出'}`;
  }
  if (kind === 'ferry') {
    const wind = s.wind, landing = attempt.aim + wind + s.sway, pct = v => clamp((v + 60) / 120 * 100, 0, 100);
    const band = el(stage, '.checkpoint-ferry-band'); band.style.left = pct(s.bollard - 14) + '%'; band.style.width = (pct(s.bollard + 14) - pct(s.bollard - 14)) + '%';
    el(stage, '.checkpoint-ferry-marker').style.left = pct(landing) + '%';
    el(stage, '.checkpoint-ferry-boat').setAttribute('transform', `translate(0 ${s.sway / 3}) rotate(${s.sway / 4} 90 90)`);
    el(stage, '.checkpoint-bollard').setAttribute('transform', `translate(${255 + s.bollard * 1.1} 92)`);
    el(stage, '.checkpoint-wind text').textContent = (wind < -5 ? '← 微風偏左 ' : wind > 5 ? '微風偏右 → ' : '無風 ') + Math.abs(wind);
    const last = s.throws.at(-1);
    return `繩索剩 ${s.ropesLeft} 條${last ? (last.hit ? ' · 套中繫船柱！' : ' · 上一拋' + (last.landing < s.bollard ? '偏左' : '偏右')) : ' · 等綠色範圍對準標記再拋'}`;
  }
  if (kind === 'wok') {
    el(stage, '.checkpoint-heat-fill').style.height = clamp(s.heat, 0, 100) + '%';
    const band = el(stage, '.checkpoint-heat-band'); band.style.bottom = s.minHeat + '%'; band.style.height = (s.maxHeat - s.minHeat) + '%';
    el(stage, '.checkpoint-flame').setAttribute('transform', `translate(0 ${(100 - clamp(s.heat, 0, 100)) * .4}) `);
    const gold = s.heat >= s.minHeat && s.heat <= s.maxHeat;
    return `鑊氣 ${(s.goldenMs / 1000).toFixed(1)}／10 秒 · ${s.venting ? '河粉飛出鑊外！等一等' : gold ? '鑊氣十足！' : s.heat < s.minHeat ? '火太細，快啲拋' : '太熱，唔好拋住'}`;
  }
  const flash = el(stage, '.checkpoint-fence-flash');
  const msg = {open: '對手露空檔！刺！', early: '偷步！重新交鋒', late: '慢咗，再等下一回合', golden: '一劍封喉！金劍！', hit: '命中！', 'missed-1': '第二回合，專心！', waiting: '對峙中…'}[s.status] ?? '對峙中…';
  flash.textContent = msg; flash.classList.toggle('is-cue', s.cueActive);
  stage.querySelector('.checkpoint-fence-scene').dataset.status = s.status;
  return `第 ${s.bout + 1}／2 回合 · ${msg}${s.reactionMs != null && s.status !== 'waiting' ? ` · 反應 ${Math.max(0, s.reactionMs)} 毫秒` : ''}`;
}
