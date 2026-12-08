import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {CHECKPOINT_FRAMES, CHECKPOINT_CARDS} from '../src/checkpoint-bonus.js';
import {ART} from '../src/art.js';
import {STANDARD_CARDS, FOIL_CARDS, GEAR, DISPLAY_GEAR} from '../src/economy.js';

const root = new URL('../', import.meta.url);
const css = readFileSync(new URL('cosmetics.css', root), 'utf8');

test('all 7 checkpoint frames have CSS, assets and reward-only metadata', () => {
  for (const f of CHECKPOINT_FRAMES) {
    assert.ok(f.rewardOnly && f.name && f.description && f.unlockHint, f.id);
    assert.ok(DISPLAY_GEAR.some(g => g.id === f.id), f.id);
    assert.ok(!GEAR.some(g => g.id === f.id), 'not purchasable');
    assert.ok(css.includes(`.profile-avatar.${f.id}::after`), f.id);
    if (f.id !== 'frame-bun') {
      assert.ok(existsSync(new URL(`assets/${f.id}.svg`, root)), f.id);
      assert.ok(css.includes(`assets/${f.id}.svg`), f.id);
      assert.match(readFileSync(new URL(`assets/${f.id}.svg`, root), 'utf8'), /viewBox="0 0 120 120"/);
    }
  }
});

test('all 5 checkpoint cards map to existing art with story, source and unlock hint', () => {
  assert.equal(CHECKPOINT_CARDS.length, 5);
  for (const c of CHECKPOINT_CARDS) {
    assert.ok(c.name && c.story && c.source && c.unlockHint && c.rewardOnly, c.id);
    assert.ok(ART[c.art], c.id);
    assert.ok(existsSync(new URL(`assets/${c.art}`, root)), c.art);
    if (c.art.endsWith('.svg')) assert.match(readFileSync(new URL(`assets/${c.art}`, root), 'utf8'), /viewBox="0 0 800 600"/);
  }
  assert.ok(!STANDARD_CARDS.some(c => CHECKPOINT_CARDS.some(k => k.id === c.id)));
  assert.ok(FOIL_CARDS.length > 0);
  for (const removed of ['assets/checkpoint-fire-dragon.webp', 'assets/checkpoint-tram-switch.jpg', 'assets/checkpoint-star-ferry.jpg', 'assets/frame-rainbow.svg']) {
    assert.equal(existsSync(new URL(removed, root)), false, removed + ' must be removed');
  }
});

test('collection UI renders every checkpoint card and frame hint', () => {
  const ui = readFileSync(new URL('src/collection-ui.js', root), 'utf8');
  assert.ok(ui.includes('CHECKPOINT_CARDS'));
  assert.ok(ui.includes('unlockHint'));
});
