import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHECKPOINT_KINDS, CHECKPOINT_FRAMES, CHECKPOINT_CARDS, LEMON_RULES} from '../src/checkpoint-bonus.js';
import {CHECKPOINT_LABELS} from '../src/checkpoint-bonus-ui.js';
import {FISH_INTRO, WAVE_THREE_INTROS, EDITION_FOUR_INTROS, waveThreeSummary, editionFourSummary} from '../src/checkpoint-wave-three-ui.js';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('all ten active games have labels, intros and summaries', () => {
  assert.equal(CHECKPOINT_KINDS.length, 10);
  assert.ok(!CHECKPOINT_KINDS.includes('bun'));
  for (const removed of ['tram', 'rainbow', 'ferry', 'dragon']) {
    assert.ok(!CHECKPOINT_KINDS.includes(removed), removed);
    assert.equal(CHECKPOINT_LABELS[removed], undefined, removed + ' label removed');
  }
  for (const kind of CHECKPOINT_KINDS) {
    assert.ok(CHECKPOINT_LABELS[kind], kind + ' label');
    assert.ok(EDITION_FOUR_INTROS[kind]?.length > 10, kind + ' intro');
    assert.equal(typeof editionFourSummary(kind, 0, 5), 'string');
  }
  for (const kind of ['lion', 'wok', 'fencing']) assert.ok(WAVE_THREE_INTROS[kind], kind);
  assert.match(FISH_INTRO, /20 粒贏 \$8,000.*30 粒解鎖/);
  assert.doesNotMatch(editionFourSummary('fish', 19, 6), /\+8 秒|\$8,000/);
  assert.match(editionFourSummary('fish', 20, 6), /\+8 秒.*\$8,000/);
  assert.match(editionFourSummary('fish', 30, 6), /街頭咖喱魚蛋檔/);
  assert.deepEqual(LEMON_RULES[5], {duration: 10000, target: 30, top: 50});
});

test('summaries report accurate Edition 5 score, cash, perk and collectible', () => {
  const name = id => [...CHECKPOINT_FRAMES, ...CHECKPOINT_CARDS].find(i => i.id === id).name;
  assert.match(editionFourSummary('bun', 30, 5), /\$6,000/);
  assert.match(editionFourSummary('bun', 30, 5), new RegExp(name('frame-bun')));
  assert.doesNotMatch(editionFourSummary('bun', 27, 5), new RegExp(name('frame-bun')));
  assert.match(editionFourSummary('scale', 0, 5), /\$0/);
  assert.doesNotMatch(editionFourSummary('lemon', 36, 5), new RegExp(name('frame-lemon')));
  assert.match(editionFourSummary('lemon', 30, 5), /\+5 秒/);
  assert.match(editionFourSummary('lemon', 50, 5), new RegExp(name('frame-lemon')));
  assert.match(editionFourSummary('street', 2, 5), new RegExp(name('card-street-sign')));
  assert.match(waveThreeSummary('lion', 4, 5), /\$6,000/);
  assert.match(waveThreeSummary('lion', 4, 5), new RegExp(name('card-lion-dance')));
  assert.match(waveThreeSummary('lion', 2, 5), /未能採青/);
  assert.match(waveThreeSummary('wok', 8, 5), /\+8 秒/);
  assert.match(waveThreeSummary('wok', 8, 5), new RegExp(name('frame-wok')));
  assert.doesNotMatch(waveThreeSummary('wok', 5, 5), /\+8 秒/);
  assert.match(waveThreeSummary('fencing', 1, 5), /\+15 秒/);
  assert.match(waveThreeSummary('fencing', 2, 5), new RegExp(name('frame-fencing')));
  assert.doesNotMatch(waveThreeSummary('fencing', 0, 5), /\$8,000/);
});

test('page exposes ten-game rules copy, resized buttons, and clears stale perk banner', () => {
  const html = read('index.html'), app = read('src/app.js'), mobile = read('mobile.css'), cpCss = read('checkpoint-games.css');
  assert.ok(html.includes('id="bonus-fencing-time"'));
  assert.ok(html.includes('十款輪換'));
  assert.ok(!html.includes('十二款輪換'));
  assert.ok(!html.includes('十五款輪換'));
  assert.ok(!html.includes('維穩免死金牌'));
  assert.ok(html.includes('max="50"'));
  assert.ok(app.includes("kind:'fencing-time'"));
  assert.ok(app.includes('bonus-fencing-time'));
  assert.ok(app.includes("put('chop-answer-reward',perkNote)"));
  assert.ok(mobile.includes('#next-question{font-size:calc(var(--reveal-action-size) * 1.20175)}'));
  assert.ok(mobile.includes('#reveal.has-bonus-offer #next-question{font-size:calc(var(--reveal-action-size) * 1.045)}'));
  assert.ok(mobile.includes('#arcade-dialog.arcade-finished .learning-radar{font-size:15px}'));
  assert.ok(mobile.includes('#arcade-dialog.arcade-finished .learning-radar h3{font-size:19px}'));
  assert.ok(cpCss.includes('#bonus-start, .bonus-screen-inner > #bonus-skip { font-size: 15.4px; }'));
  assert.ok(app.includes('已完成本期 5 天，每 5 天重置重新計算'));
});

test('reconcile handles Edition 4+ streetScore, stage cleans listeners with AbortController, and luck card survives restore text', () => {
  const app = read('src/app.js');
  const bonusUi = read('src/checkpoint-bonus-ui.js');
  const wave3Ui = read('src/checkpoint-wave-three-ui.js');
  const collectionUi = read('src/collection-ui.js');
  assert.ok(!app.includes("next[attempt.action.kind==='lemon'?'lemonTaps':attempt.action.kind==='street'?'streetSelection'"), 'reconcile must check checkpointEdition >= 4');
  assert.ok(bonusUi.includes('AbortController'), 'buildStage must abort previous stage listeners');
  assert.ok(wave3Ui.includes('signal'), 'buildWaveThreeStage must pass AbortSignal to stage listeners');
  assert.ok(bonusUi.indexOf('RESTORE_AT') < bonusUi.indexOf('checkpoint-luck-card') || bonusUi.lastIndexOf('RESTORE_AT') < bonusUi.lastIndexOf('checkpoint-luck-card'), 'luck card must be appended after textContent updates');
  assert.ok(!collectionUi.includes('section.dataset.checkpointCard'), 'section must not duplicate data-checkpoint-card attribute');
});
