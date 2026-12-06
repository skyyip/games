import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHECKPOINT_KINDS, CHECKPOINT_FRAMES, CHECKPOINT_CARDS} from '../src/checkpoint-bonus.js';
import {CHECKPOINT_LABELS} from '../src/checkpoint-bonus-ui.js';
import {WAVE_THREE_INTROS, EDITION_FOUR_INTROS, waveThreeSummary, editionFourSummary} from '../src/checkpoint-wave-three-ui.js';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('all 15 kinds have labels, Edition 4 intros and summaries', () => {
  for (const kind of CHECKPOINT_KINDS) {
    assert.ok(CHECKPOINT_LABELS[kind], kind + ' label');
    assert.ok(EDITION_FOUR_INTROS[kind]?.length > 10, kind + ' intro');
    assert.equal(typeof editionFourSummary(kind, 0), 'string');
  }
  for (const kind of ['lion', 'rainbow', 'ferry', 'wok', 'fencing']) assert.ok(WAVE_THREE_INTROS[kind], kind);
});

test('summaries report accurate score, cash, perk and collectible', () => {
  const name = id => [...CHECKPOINT_FRAMES, ...CHECKPOINT_CARDS].find(i => i.id === id).name;
  assert.match(editionFourSummary('bun', 27), /\$5,400/);
  assert.match(editionFourSummary('bun', 27), new RegExp(name('frame-bun')));
  assert.match(editionFourSummary('scale', 0), /\$0/);
  assert.match(editionFourSummary('tram', 2), /\$8,000/);
  assert.doesNotMatch(editionFourSummary('tram', 2), new RegExp(name('card-tram-switch')));
  assert.match(editionFourSummary('tram', 3), new RegExp(name('card-tram-switch')));
  assert.match(editionFourSummary('lemon', 36), new RegExp(name('frame-lemon')));
  assert.match(editionFourSummary('street', 2), new RegExp(name('card-street-sign')));
  assert.match(waveThreeSummary('lion', 4), /\$6,000/);
  assert.match(waveThreeSummary('lion', 4), new RegExp(name('card-lion-dance')));
  assert.match(waveThreeSummary('lion', 2), /未能採青/);
  assert.match(waveThreeSummary('rainbow', 2), /\$8,000/);
  assert.match(waveThreeSummary('rainbow', 2), new RegExp(name('frame-rainbow')));
  assert.match(waveThreeSummary('ferry', 2), /維穩免死金牌/);
  assert.match(waveThreeSummary('ferry', 2), new RegExp(name('card-star-ferry')));
  assert.match(waveThreeSummary('wok', 7), /\+8 秒/);
  assert.match(waveThreeSummary('wok', 7), new RegExp(name('frame-wok')));
  assert.match(waveThreeSummary('fencing', 1), /\+15 秒/);
  assert.match(waveThreeSummary('fencing', 2), new RegExp(name('frame-fencing')));
  assert.doesNotMatch(waveThreeSummary('fencing', 0), /\$8,000/);
});

test('page exposes the fencing reserve button, 15-game rules copy and wires it up', () => {
  const html = read('index.html'), app = read('src/app.js');
  assert.ok(html.includes('id="bonus-fencing-time"'));
  assert.ok(html.includes('十五款輪換'));
  assert.ok(!html.includes('十款輪換'));
  assert.ok(app.includes("kind:'fencing-time'"));
  assert.ok(app.includes('bonus-fencing-time'));
});

test('reconcile handles Edition 4 streetScore, stage cleans listeners with AbortController, and luck card survives restore text', () => {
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
