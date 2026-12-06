import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MODIFIERS,
  getModifier,
  getActInfo,
  getNagThresholds,
  getNagLine,
  REFLEX_AMBUSHES,
  pickReflexAmbush,
  BADGES,
  evaluateBadges,
  ENDINGS,
  resolveEnding,
  recordEnding
} from '../src/pacing-badges.js';
import { auditText } from '../scripts/audit-questions.mjs';

test('getActInfo defines 3 acts with 25s Boss Q12 and speed modifier override to 22s', () => {
  const q1 = getActInfo(0, 12, 'none');
  assert.equal(q1.id, 'act-1');
  assert.equal(q1.timeLimit, 35);
  assert.equal(q1.isBoss, false);
  assert.equal(q1.transitionTitle, '');

  const q5 = getActInfo(4, 12, 'none');
  assert.equal(q5.id, 'act-2');
  assert.equal(q5.timeLimit, 35);
  assert.match(q5.transitionTitle, /第二幕/);

  const q9 = getActInfo(8, 12, 'none');
  assert.equal(q9.id, 'act-3');
  assert.equal(q9.timeLimit, 35);
  assert.match(q9.transitionTitle, /第三幕/);

  const q12 = getActInfo(11, 12, 'none');
  assert.equal(q12.id, 'act-3');
  assert.equal(q12.isBoss, true);
  assert.equal(q12.timeLimit, 25);
  assert.match(q12.transitionTitle, /BOSS/);

  const q12Speed = getActInfo(11, 12, 'speed');
  assert.equal(q12Speed.timeLimit, 22);
  assert.equal(getActInfo(0, 12, 'speed').timeLimit, 22);
  assert.equal(getModifier('fragile').maxHp, 60);
  assert.equal(getModifier('no-hint').disableHints, true);
  assert.equal(getModifier('unknown').id, 'none');
});

test('getNagThresholds avoids 10s alert collision and skips mild on short timers', () => {
  const std = getNagThresholds(35);
  assert.deepEqual(std.map(t => t.tier), ['mild', 'tense', 'panic']);
  assert.equal(std[0].at, 22.05);
  assert.equal(std[1].at, 13.05);
  assert.equal(std[2].at, 5.05);

  const boss = getNagThresholds(25);
  assert.deepEqual(boss.map(t => t.tier), ['tense', 'panic']);
  assert.equal(boss[0].at, 14.05);
  assert.equal(boss[1].at, 5.05);

  const speed = getNagThresholds(22);
  assert.deepEqual(speed.map(t => t.tier), ['tense', 'panic']);
});

test('getNagLine covers all 4 solo factions and rotates without immediate repeats', () => {
  for (const faction of ['women', 'men', 'dog', 'cat']) {
    for (const tier of ['mild', 'tense', 'panic']) {
      const seen = new Set();
      let prev = '';
      for (let q = 0; q < 4; q++) {
        const line = getNagLine(faction, tier, q);
        assert.ok(line.length > 0);
        assert.notEqual(line, prev);
        prev = line;
        seen.add(line);
      }
      assert.equal(seen.size, 4, `${faction}/${tier} should have 4 unique lines`);
    }
  }
});

test('REFLEX_AMBUSHES has 6 valid prompts per faction and pickReflexAmbush avoids repeats', () => {
  for (const faction of ['women', 'men', 'dog', 'cat']) {
    const pool = REFLEX_AMBUSHES[faction];
    assert.equal(pool.length, 6);
    const used = [];
    for (let i = 0; i < 2; i++) {
      const item = pickReflexAmbush(faction, used, () => 0);
      assert.equal(item.opts.length, 2);
      assert.ok(item.correct === 0 || item.correct === 1);
      assert.ok(!used.includes(item.id));
      used.push(item.id);
    }
  }
});

test('evaluateBadges evaluates all 15 badges accurately including speed-demon timeout honesty and failed-run event badges', () => {
  assert.equal(BADGES.length, 15);

  // Full clutch survival run with speed modifier & 2 reflex hits
  const r1 = evaluateBadges({
    faction: 'women',
    survived: true,
    hp: 100,
    maxStreak: 6,
    questionCount: 12,
    runAnswerTimes: Array(12).fill(4.5),
    clutchCorrectCount: 2,
    bossClutch: true,
    act3CorrectCount: 4,
    panicNagCount: 3,
    reflexHits: 2,
    modifier: 'speed',
    zeroHpRound: null
  }, {}, []);

  const unlockedIds = new Set(r1.newlyUnlocked.map(b => b.id));
  for (const id of [
    'first-blood', 'perfect-run', 'boss-clutch', 'act3-sweep',
    'hot-streak', 'last-second', 'speed-demon', 'nag-survivor',
    'reflex-master', 'mod-speed'
  ]) {
    assert.ok(unlockedIds.has(id), `expected ${id} to unlock`);
  }
  assert.ok(!unlockedIds.has('miracle-hp'));
  assert.ok(!unlockedIds.has('epic-fail'));

  // Timeouts count as full questionTimeLimit so speed-demon cannot be gamed
  const rTimeout = evaluateBadges({
    faction: 'men',
    survived: true,
    hp: 12,
    maxStreak: 2,
    questionCount: 12,
    runAnswerTimes: [35, 35, ...Array(10).fill(3)],
    clutchCorrectCount: 0,
    bossClutch: false,
    act3CorrectCount: 2,
    panicNagCount: 0,
    reflexHits: 0,
    modifier: 'fragile',
    zeroHpRound: null
  }, r1.badges, r1.clearedFactions);
  const timeoutIds = new Set(rTimeout.newlyUnlocked.map(b => b.id));
  assert.ok(!timeoutIds.has('speed-demon'));
  assert.ok(timeoutIds.has('miracle-hp'));
  assert.ok(timeoutIds.has('mod-fragile'));

  // Failed run can still unlock event badges + epic-fail
  const rFail = evaluateBadges({
    faction: 'cat',
    survived: false,
    hp: 0,
    maxStreak: 6,
    questionCount: 12,
    runAnswerTimes: Array(12).fill(5),
    clutchCorrectCount: 2,
    bossClutch: true,
    act3CorrectCount: 4,
    panicNagCount: 4,
    reflexHits: 2,
    modifier: 'no-hint',
    zeroHpRound: 5
  }, {}, []);
  const failIds = new Set(rFail.newlyUnlocked.map(b => b.id));
  assert.ok(failIds.has('epic-fail'));
  assert.ok(failIds.has('boss-clutch'));
  assert.ok(failIds.has('hot-streak'));
  assert.ok(failIds.has('reflex-master'));
  assert.ok(!failIds.has('first-blood'));
  assert.ok(!failIds.has('mod-no-hint'));
  assert.ok(!failIds.has('nag-survivor'));

  // All 4 factions cleared unlocks all-factions
  const rAll = evaluateBadges({
    faction: 'dog',
    survived: true,
    hp: 60,
    maxStreak: 3,
    questionCount: 12,
    runAnswerTimes: Array(12).fill(10),
    clutchCorrectCount: 0,
    bossClutch: false,
    act3CorrectCount: 2,
    panicNagCount: 0,
    reflexHits: 0,
    modifier: 'no-hint',
    zeroHpRound: null
  }, {}, ['women', 'men', 'cat']);
  const allIds = new Set(rAll.newlyUnlocked.map(b => b.id));
  assert.ok(allIds.has('all-factions'));
  assert.ok(allIds.has('mod-no-hint'));
});

test('ENDINGS covers 16 faction endings across S/A/B/C tiers and recordEnding tracks new unlocks', () => {
  assert.equal(ENDINGS.length, 16);
  for (const faction of ['women', 'men', 'dog', 'cat']) {
    assert.equal(resolveEnding(faction, { survived: true, hp: 90, zeroHpRound: null }).tier, 'S');
    assert.equal(resolveEnding(faction, { survived: true, hp: 50, zeroHpRound: null }).tier, 'A');
    assert.equal(resolveEnding(faction, { survived: false, hp: 0, zeroHpRound: 9 }).tier, 'B');
    assert.equal(resolveEnding(faction, { survived: false, hp: 0, zeroHpRound: 5 }).tier, 'C');
  }
  const e = resolveEnding('women', { survived: true, hp: 95, zeroHpRound: null });
  const first = recordEnding(e, {});
  assert.equal(first.isNew, true);
  assert.equal(first.endings[e.id].count, 1);
  const second = recordEnding(e, first.endings);
  assert.equal(second.isNew, false);
  assert.equal(second.endings[e.id].count, 2);
});

test('all new copy in pacing-badges.js passes strict Traditional Chinese audit with zero hits', () => {
  const texts = [];
  for (const m of Object.values(MODIFIERS)) texts.push(m.label, m.shortLabel, m.desc);
  for (const f of ['women', 'men', 'dog', 'cat']) {
    for (const t of ['mild', 'tense', 'panic']) {
      for (let i = 0; i < 4; i++) texts.push(getNagLine(f, t, i));
    }
    for (const r of REFLEX_AMBUSHES[f]) {
      texts.push(r.prompt, ...r.opts, r.goodLine, r.badLine);
    }
  }
  for (const b of BADGES) texts.push(b.name, b.desc);
  for (const e of ENDINGS) texts.push(e.title, e.epilogue, e.hint);

  for (const sample of texts) {
    const hits = auditText(sample);
    assert.equal(hits.cantoHits.length, 0, `Cantonese hit in "${sample}": ${JSON.stringify(hits.cantoHits)}`);
    assert.equal(hits.clinicalHits.length, 0, `Clinical hit in "${sample}": ${JSON.stringify(hits.clinicalHits)}`);
  }
});
