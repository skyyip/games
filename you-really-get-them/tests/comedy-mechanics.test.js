import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUBTEXT_SCENES,
  addComedyEvents,
  planTraps,
  getTrapPrompt,
  getTrapOutcomeNote,
  getAtmosphereState,
  getVibeToast
} from '../src/comedy-mechanics.js';
import {BANK, AIR_BANK, MIXED_BANK} from '../src/questions.js';
import {PICTURE_BANK} from '../src/picture-questions.js';
import {addStoryEvents} from '../src/story-events.js';

const factions = ['women', 'men', 'dog', 'cat'];
const makeRound = f => addStoryEvents([
  ...BANK[f].slice(0, 3).map((q, i) => ({...q, kind: 'classic', legacyIndex: i})),
  ...PICTURE_BANK[f].slice(0, 2).map(q => ({...q, kind: 'classic'})),
  ...AIR_BANK[f].slice(0, 4).map(q => ({...q, kind: 'air'})),
  ...MIXED_BANK[f].slice(0, 3).map(q => ({...q, kind: 'hybrid'}))
], f);

test('SUBTEXT_SCENES provides 3 valid scenes per solo faction with verbatim clues and 3 readings', () => {
  for (const f of factions) {
    assert.equal(SUBTEXT_SCENES[f].length, 3, f);
    for (const scene of SUBTEXT_SCENES[f]) {
      assert.equal(scene.kind, 'air');
      assert(scene.text.includes(scene.clue), scene.id);
      assert.equal(scene.opts.length, 4);
      assert.equal(new Set(scene.opts).size, 4);
      assert.equal(scene.profiles.length, 4);
      assert.equal(scene.subtext.reads.length, 3);
      assert(scene.subtext.realIndex >= 0 && scene.subtext.realIndex < 3);
      assert(scene.subtext.sender && scene.subtext.incoming && scene.subtext.status && scene.subtext.xraySummary);
    }
  }
});

test('addComedyEvents preserves 12 questions (5 classic + 7 profile) and disables for duo/challenges', () => {
  for (const f of factions) {
    const base = makeRound(f);
    const before = JSON.stringify(base);
    const next = addComedyEvents(base, f, {enabled: true, random: () => 0.2});
    assert.equal(next.length, 12);
    assert.equal(next.filter(q => q.kind === 'classic').length, 5);
    assert.equal(next.filter(q => q.profiles).length, 7);
    assert.equal(next.filter(q => q.subtext).length, 1);
    assert.equal(JSON.stringify(base), before);
    assert.deepEqual(addComedyEvents(base, f, {enabled: false}), base);
  }
  const duoBase = makeRound('women');
  assert.deepEqual(addComedyEvents(duoBase, 'duo', {enabled: true}), duoBase);
});

test('planTraps selects 1-2 eligible non-special slots in solo runs and 0 when disabled', () => {
  const round = addComedyEvents(makeRound('women'), 'women', {enabled: true, random: () => 0.1});
  const traps = planTraps(round, {enabled: true, random: () => 0.4});
  assert(traps.size >= 1 && traps.size <= 2);
  for (const idx of traps) {
    assert(idx >= 1 && idx <= 10);
    assert(!round[idx].message && !round[idx].subtext);
  }
  assert.equal(planTraps(round, {enabled: false}).size, 0);
});

test('trap prompts, outcome notes, atmosphere tiers, and vibe toasts cover all states', () => {
  for (const f of factions) {
    const p = getTrapPrompt(f, 2);
    assert(p.line && p.confirmLabel && p.rethinkLabel);
    assert.equal(getAtmosphereState(100, f).tier, 'calm');
    assert.equal(getAtmosphereState(65, f).tier, 'cool');
    assert.equal(getAtmosphereState(35, f).tier, 'warning');
    assert.equal(getAtmosphereState(10, f).tier, 'critical');
    assert.equal(getAtmosphereState(0, f).tier, 'dead');
  }
  const notes = [
    getTrapOutcomeNote({changed: false, wasRight: true, isRight: true}),
    getTrapOutcomeNote({changed: true, wasRight: false, isRight: true}),
    getTrapOutcomeNote({changed: true, wasRight: true, isRight: false}),
    getTrapOutcomeNote({changed: true, wasRight: false, isRight: false}),
    getTrapOutcomeNote({changed: true, wasRight: true, isRight: true})
  ];
  assert.equal(new Set(notes).size, 5);
  assert(!notes[4].includes('踩雷'));
  assert(getVibeToast({success: true, streak: 3, faction: 'women', round: 4}).length > 4);
  assert(getVibeToast({success: false, fatal: true, faction: 'cat', round: 5}).length > 4);
});

test('SUBTEXT_SCENES balances Step 1 realIndex, Step 2 best index, and avoids longest-answer skew', () => {
  const step1Counts = [0, 0, 0];
  const step2Counts = [0, 0, 0, 0];
  let step1Longest = 0;
  let step2Longest = 0;
  let total = 0;
  for (const f of factions) {
    for (const s of SUBTEXT_SCENES[f]) {
      total++;
      const rIdx = s.subtext.realIndex;
      step1Counts[rIdx]++;
      const rLens = s.subtext.reads.map(r => r.label.length);
      if (rLens[rIdx] > Math.max(...rLens.filter((_, i) => i !== rIdx))) step1Longest++;

      const scores = s.profiles.map(pr => pr.reduce((a, b) => a + b, 0));
      const bIdx = scores.indexOf(Math.max(...scores));
      step2Counts[bIdx]++;
      const oLens = s.opts.map(o => o.length);
      if (oLens[bIdx] > Math.max(...oLens.filter((_, i) => i !== bIdx))) step2Longest++;
    }
  }
  assert.deepEqual(step1Counts, [4, 4, 4]);
  assert.deepEqual(step2Counts, [3, 3, 3, 3]);
  assert(step1Longest / total < 0.35, `step1Longest=${step1Longest}/${total}`);
  assert(step2Longest / total < 0.35, `step2Longest=${step2Longest}/${total}`);
});

test('planTraps excludes 3s pet rescue interaction (legacyIndex === 6) and round-scenes includes SUBTEXT_SCENES', async () => {
  const {playableScenes} = await import('./fixtures/round-scenes.mjs');
  const round = Array.from({length: 12}, (_, i) => ({kind: 'classic', legacyIndex: i === 2 ? 6 : i}));
  for (let r = 0; r < 20; r++) {
    const traps = planTraps(round, {enabled: true, random: () => (r * 0.05) % 1});
    assert(!traps.has(2), 'legacyIndex 6 should never be trapped');
  }
  for (const f of factions) {
    const scenes = playableScenes(f);
    for (const s of SUBTEXT_SCENES[f]) {
      assert(scenes.some(item => item.text === s.text), `missing ${s.id} in playableScenes(${f})`);
    }
  }
});
