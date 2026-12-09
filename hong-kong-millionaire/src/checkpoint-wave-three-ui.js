import {CHECKPOINT_EDITION, FISH_CASH_TARGET, FISH_CARD_TARGET, fishRewardTarget, CHECKPOINT_FRAMES, CHECKPOINT_CARDS, checkpointCashFor, checkpointUnlockedItem} from './checkpoint-bonus.js';

// Wave 3 intros (Edition 5 tightened challenge mini-games). Pure strings: safe to import without a DOM.
export const WAVE_THREE_INTROS = {
  lion:'10 秒內操控醒獅跳上 4 條梅花樁，採下高掛生菜。按住蓄力，入綠色範圍就放手。跳到第 3 樁已算採青成功，緊接兩題每題答對另得 $6,000；四樁全中更可解鎖限定圖鑑卡。',
  wok:'大牌檔炒乾炒牛河：點一下「拋鑊」或向上掃加火，入咗金色範圍就等一等。過熱會倒瀉河粉。鑊氣累積 6 秒以上，下一題自動 +8 秒並補回一個已用錦囊；8 秒以上解鎖「大牌檔金鑊氣」頭像框。',
  fencing:'黃金一劍：兩位劍手對峙，等「對手露空檔！」閃光先好刺（點擊、空白鍵或 Enter）。太早按會偷步，第一回合失手仲有第二回合。快手命中係金劍；普通命中亦有獎。命中贏 $8,000，並可喺第 13 至 15 題用一次「黃金一劍 +15 秒」；金劍解鎖「香江金劍榮耀」頭像框。'
};

export const FISH_INTRO = `10 秒內夾起浮起嘅魚蛋，避開辣椒同八角，夾錯會停手約 1 秒。夾中 ${FISH_CASH_TARGET} 粒贏 $8,000，緊接下一題自動 +8 秒；${FISH_CARD_TARGET} 粒解鎖限定卡「街頭咖喱魚蛋檔」。`;

// Rebalanced Edition 5 intros, also used for unchanged games in Edition 6.
export const EDITION_FOUR_INTROS = {
  lemon:'10 秒內篤檸檬：篤 30 下贏 +5 秒，篤 50 下贏 +10 秒並解鎖「冰室凍檸片」頭像框！第 6 至 15 題可用一次。',
  street:'9 秒內按題目分類揀啱 4 張，贏一次「刪一個錯項」；6 秒內交卷更可解鎖限定圖鑑卡「街角藍白路牌」。第 11 至 15 題可用，與 50:50 每題二揀一。已揀嘅卡會打 ✓。',
  bun:'10 秒內按「爬高」或空白鍵，每下爬兩格；5 段竹枝障礙預警較短、撞中會跌 6 格並停頓約 1 秒。左右方向鍵、滑動或跑道掣閃避。每 10 格得 1／3／9 分，最多 39 分，每分 $200；30 分解鎖「長洲平安包」頭像框。',
  fish:'10 秒內夾起浮起嘅魚蛋，浮面時間更短，辣椒同八角會停手約 1 秒。夾中 10 粒贏 $8,000，緊接下一題自動 +8 秒；12 粒解鎖限定卡「街頭咖喱魚蛋檔」。',
  scale:'見指針入綠色範圍，就按「停針」。正式關卡限 6 秒，有一次機會。落喺外圈（±10°）贏 $8,000 並補回一個已用錦囊；停喺金心（±4°）解鎖「懷舊磅重盤」頭像框。',
  dimsum:'移動托盤接住落下嘅蒸籠，睇準落點，保持平衡。疊穩 6 層贏 $8,000 及一次「刪一個錯項」；7 層解鎖限定卡「茶樓竹籠點心山」。',
  chop:'刀鋒進入目標框就按「落刀」，一共 7 刀。準確 6 刀贏 $8,000，緊接兩題每題答對另得 $4,000；7 刀全中解鎖限定卡「燒味明檔斬料」。',
  beat:'跟住亮起嘅拍點打「小人」，見到「貴人」就留手。取得 7 分贏 $8,000 並補回一個已用錦囊；8 個全中解鎖「鵝頸橋吉慶鑼」頭像框。',
  ...WAVE_THREE_INTROS
};

const find = id => [...CHECKPOINT_FRAMES, ...CHECKPOINT_CARDS].find(item => item.id === id);
const money = n => '$' + n.toLocaleString('en-US');
const unlockLine = (kind, score, ed = CHECKPOINT_EDITION) => {
  const item = checkpointUnlockedItem(kind, score, ed);
  return item && find(item) ? ` 解鎖${find(item).kind === 'frame' ? '頭像框' : '限定圖鑑卡'}「${find(item).name}」（已擁有則不重複發放）。` : '';
};
const cashLine = (kind, score, ed = CHECKPOINT_EDITION) => ` 本關現金 ${money(checkpointCashFor(kind, score, ed))}。`;

export function waveThreeSummary(kind, score, ed = CHECKPOINT_EDITION) {
  const wokNeed = ed >= 5 ? 6 : 5;
  if (kind === 'lion') return `跳過 ${score}／4 條梅花樁。` + (score >= 3 ? ' 採青成功！好意頭加碼：緊接兩題每題答對另得 $6,000。' : ' 今次未能採青，下次再嚟。') + unlockLine(kind, score, ed);
  if (kind === 'wok') return `鑊氣十足 ${score}／10 秒。` + (score >= wokNeed ? ' 緊接下一題自動 +8 秒，並補回一個已用錦囊。' : ` 未夠 ${wokNeed} 秒，下次火候再穩啲。`) + unlockLine(kind, score, ed);
  if (kind === 'fencing') return (score === 2 ? '金劍！一劍封喉。' : score === 1 ? '命中！' : '今次未刺中。') + cashLine(kind, score, ed) + (score >= 1 ? ' 第 13 至 15 題可用一次「黃金一劍 +15 秒」。' : '') + unlockLine(kind, score, ed);
  return '';
}

export function editionFourSummary(kind, score, ed = CHECKPOINT_EDITION) {
  if (WAVE_THREE_PREVIEW.has(kind)) return waveThreeSummary(kind, score, ed);
  const top = ed >= 5 ? 50 : 36, target = ed >= 5 ? 30 : 22;
  if (kind === 'lemon') return `篤咗 ${score} 下。${score >= top ? '獎勵 +10 秒，爆汁！' : score >= target ? '獎勵 +5 秒。' : '今關未達標。'}${unlockLine(kind, score, ed)}`;
  if (kind === 'street') return (score ? `4 張真貨全部揀啱${score === 2 ? `，而且 ${ed >= 5 ? 6 : 8} 秒內交卷` : ''}。獎勵一次「刪一個錯項」。` : '今關未揀齊 4 張真貨。') + unlockLine(kind, score, ed);
  const text = {
    bun: `得 ${score}／39 分。`,
    fish: `夾中 ${score} 粒。` + (score >= fishRewardTarget(ed) ? ' 緊接下一題自動 +8 秒。' : ''),
    scale: ['停針未命中。', '停喺外圈。', '金心！'][score] + (score >= 1 ? ' 並補回一個已用錦囊。' : ''),
    dimsum: `疊穩 ${score} 層。` + (score >= (ed >= 5 ? 6 : 5) ? ' 獲「刪一個錯項」資格。' : ''),
    chop: `準確 ${score}／7 刀。` + (score >= (ed >= 5 ? 6 : 5) ? ' 緊接兩題每題答對另得 $4,000。' : ''),
    beat: `打中 ${score}／8 個小人。` + (score >= (ed >= 5 ? 7 : 6) ? ' 並補回一個已用錦囊。' : '')
  }[kind] ?? '';
  return text + cashLine(kind, score, ed) + unlockLine(kind, score, ed);
}

const NS = 'http://www.w3.org/2000/svg';
const html = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const WAVE_THREE_PREVIEW = new Set(['lion', 'wok', 'fencing']);

// Builds the interactive scene. `ctx` = {elapsed, inTime, bindActivation, record}.
export function buildWaveThreeStage(stage, attempt, ctx) {
  const {kind} = attempt, {record, inTime, bindActivation, elapsed} = ctx, ed5 = (attempt.edition ?? 5) >= 5;
  attempt.aim = {x: 50, y: 50};
  attempt.charge = null;
  if (kind === 'lion') {
    stage.innerHTML = '<div class="checkpoint-lion-scene"><svg viewBox="0 0 320 190" role="img" aria-label="醒獅與四條梅花樁，樁頂高掛生菜"><rect width="320" height="190" rx="12" fill="#ffe9c9"/><path d="M0 176H320" stroke="#7a5230" stroke-width="8"/><g class="checkpoint-lion-poles"></g><g class="checkpoint-lettuce" transform="translate(300 30)"><circle r="13" fill="#3aa856" stroke="#1d6b34" stroke-width="2"/><path d="M-8 0Q0-10 8 0" fill="none" stroke="#d8f5c8" stroke-width="2"/><path d="M0-13V-26" stroke="#c0392b" stroke-width="2"/></g><g class="checkpoint-lion"><path d="M-17 4Q-14-18 4-17Q20-14 17 3Q14 15 0 14Q-16 14-17 4Z" fill="#d93a2b" stroke="#6f1d14" stroke-width="2"/><circle cx="6" cy="-4" r="5" fill="#fff"/><circle cx="7" cy="-4" r="2.4" fill="#111"/><path d="M-10-14Q-14-26-4-24" fill="#f6d948" stroke="#8a6d00"/><path d="M-17 8Q-30 14-24 24" fill="none" stroke="#f6d948" stroke-width="5"/></g></svg><div class="checkpoint-power" aria-hidden="true"><i class="checkpoint-power-band"></i><b class="checkpoint-power-fill"></b></div></div>';
    const power = () => clamp(Math.round((elapsed() - attempt.charge) / (ed5 ? 9 : 12)), 0, 100);
    const release = () => { if (attempt.charge == null) return; const p = power(); attempt.charge = null; if (inTime()) record('jump', {power: p}); };
    const press = () => { if (inTime() && attempt.charge == null) attempt.charge = elapsed(); };
    const hold = html('button', 'checkpoint-hold', '按住蓄力 · 放開跳！'); hold.type = 'button'; hold.dataset.checkpointAction = 'lion-jump';
    hold.addEventListener('pointerdown', e => { hold.setPointerCapture?.(e.pointerId); press(); });
    hold.addEventListener('pointerup', release);
    hold.addEventListener('pointercancel', () => {attempt.charge=null;});
    stage.addEventListener('keydown', e => { if (ctx.current() === attempt && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) press(); } }, {signal: ctx.signal});
    stage.addEventListener('keyup', e => { if (ctx.current() === attempt && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); release(); } }, {signal: ctx.signal});
    stage.append(hold);
  } else if (kind === 'wok') {
    stage.innerHTML = '<div class="checkpoint-wok-scene"><svg viewBox="0 0 320 170" role="img" aria-label="大牌檔炒鑊與火喉溫度計"><rect width="320" height="170" rx="12" fill="#3a2a22"/><g class="checkpoint-flame"><path d="M110 150Q100 120 118 100Q122 118 135 110Q130 135 150 150Z" fill="#ff8a1f"/><path d="M170 150Q165 128 178 112Q184 128 196 124Q190 140 205 150Z" fill="#ffd23f"/></g><g class="checkpoint-wok-pan"><path d="M95 95Q160 150 225 95Z" fill="#2f2f2f" stroke="#111" stroke-width="3"/><path d="M225 100L290 80" stroke="#6b4a2f" stroke-width="9" stroke-linecap="round"/><ellipse cx="160" cy="92" rx="45" ry="9" fill="#f1d99b"/><path d="M130 88q10-8 20 0t20 0t20 0" fill="none" stroke="#8a5a2b" stroke-width="3"/></g></svg><div class="checkpoint-heat" aria-hidden="true"><i class="checkpoint-heat-band"></i><b class="checkpoint-heat-fill"></b></div></div>';
    const toss = () => { if (inTime()) record('toss'); };
    const b = html('button', 'checkpoint-hold', '拋鑊！（向上掃／空白鍵）'); b.type = 'button'; b.dataset.checkpointAction = 'wok-toss'; bindActivation(b, toss); stage.append(b);
    let down = null; const scene = stage.querySelector('.checkpoint-wok-scene');
    scene.addEventListener('pointerdown', e => { scene.setPointerCapture?.(e.pointerId); down = {id:e.pointerId,y:e.clientY,tossed:false}; });
    scene.addEventListener('pointermove', e => { if(down?.id===e.pointerId&&!down.tossed&&down.y-e.clientY>24){down.tossed=true;toss();} });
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
  const {kind} = attempt, ed5 = (attempt.edition ?? 5) >= 5;
  if (kind === 'lion') {
    const poles = el(stage, '.checkpoint-lion-poles'), xs = [85, 140, 195, 250];
    if (!poles.childElementCount) s.poles.forEach((p, i) => { const top = 176 - p.height * 1.4; setSvg(poles, 'rect', {x: xs[i] - 14, y: top, width: 28, height: 176 - top, rx: 6, fill: '#b07a46', stroke: '#5b3a1e', 'stroke-width': 3}); setSvg(poles, 'circle', {cx: xs[i], cy: top, r: 8, fill: '#e0b070', stroke: '#5b3a1e', 'stroke-width': 2}); });
    const here = s.pole === 0 ? {x: 28, y: 176 - 14} : {x: xs[s.pole - 1], y: 176 - s.poles[s.pole - 1].height * 1.4 - 22}, end = s.pole >= 4;
    el(stage, '.checkpoint-lion').setAttribute('transform', `translate(${end ? 292 : here.x} ${end ? 52 : here.y}) ${s.locked ? 'rotate(18)' : ''}`);
    const tol = s.tol ?? (ed5 ? 10 : 13), band = el(stage, '.checkpoint-power-band'), target = s.nextPole?.power ?? 50;
    band.style.left = clamp(target - tol, 0, 100) + '%'; band.style.width = (Math.min(100, target + tol) - Math.max(0, target - tol)) + '%';
    const live = attempt.charge == null ? 0 : clamp(Math.round((ctx.elapsed() - attempt.charge) / (ed5 ? 9 : 12)), 0, 100);
    el(stage, '.checkpoint-power-fill').style.width = live + '%';
    if(attempt.edition>=7&&attempt.phase==='playing'){
      const last=s.jumps.at(-1),charged=attempt.charge!=null,ready=charged&&Math.abs(live-target)<=tol;
      const hold=el(stage,'.checkpoint-hold'),label=ready?'而家放手！':charged?'蓄力中…':'按住蓄力 · 放開跳';
      if(hold.textContent!==label)hold.textContent=label;
      hold.classList.toggle('checkpoint-go',ready);
      if(ready)ctx.playCue('lion-charge-'+attempt.charge,'beat');
      if(last?.ok)ctx.playCue('lion-jump-'+last.t,'hit');
      return `已跳 ${s.pole}／4 樁 · ${s.locked?(last.power<last.target?'太輕，稍等再跳':'太重，稍等再跳'):end?'採青成功！':ready?'而家放手！':charged&&live>target+tol?'過咗力度，下次早啲放':'入綠色先放手'}`;
    }
    return `已跳 ${s.pole}／4 樁${s.locked ? ' · 跌落樁底，稍等再跳' : end ? ' · 採青成功！' : ' · 力度對準綠色範圍放手'}`;
  }
  if (kind === 'wok') {
    el(stage, '.checkpoint-heat-fill').style.height = clamp(s.heat, 0, 100) + '%';
    const band = el(stage, '.checkpoint-heat-band'); band.style.bottom = s.minHeat + '%'; band.style.height = (s.maxHeat - s.minHeat) + '%';
    el(stage, '.checkpoint-flame').setAttribute('transform', `translate(0 ${(100 - clamp(s.heat, 0, 100)) * .4}) `);
    const gold = s.heat >= s.minHeat && s.heat <= s.maxHeat;
    if(attempt.edition>=7){
      const hold=el(stage,'.checkpoint-hold'),label=s.venting?'等一等':gold?'火候啱，等一等':s.heat<s.minHeat?'火細 · 拋一下':'火太猛 · 等降溫';
      if(hold.textContent!==label)hold.textContent=label;
      hold.classList.toggle('checkpoint-go',!gold&&s.heat<s.minHeat&&!s.venting);
    }
    return `鑊氣 ${(s.goldenMs / 1000).toFixed(1)}／10 秒 · ${s.venting ? '河粉飛出鑊外！等一等' : gold ? '鑊氣十足！' : s.heat < s.minHeat ? '火太細，快啲拋' : '太熱，唔好拋住'}`;
  }
  const flash = el(stage, '.checkpoint-fence-flash');
  const msg = {open: '對手露空檔！刺！', early: '偷步！重新交鋒', late: '慢咗，再等下一回合', golden: '一劍封喉！金劍！', hit: '命中！', 'missed-1': '第二回合，專心！', waiting: '對峙中…'}[s.status] ?? '對峙中…';
  flash.textContent = msg; flash.classList.toggle('is-cue', s.cueActive);
  stage.querySelector('.checkpoint-fence-scene').dataset.status = s.status;
  if(attempt.edition>=7){
    const button=el(stage,'.checkpoint-hold'),label=s.cueActive?'而家刺！':'等對手露空檔';
    if(button.textContent!==label)button.textContent=label;
    button.classList.toggle('checkpoint-go',s.cueActive);
    if(s.cueActive)ctx.playCue('fencing-'+s.bout,'go');
    return `第 ${s.bout + 1}／2 回合 · ${msg}`;
  }
  return `第 ${s.bout + 1}／2 回合 · ${msg}${s.reactionMs != null && s.status !== 'waiting' ? ` · 反應 ${Math.max(0, s.reactionMs)} 毫秒` : ''}`;
}
