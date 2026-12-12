import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync, readFileSync} from 'node:fs';
import {EGG_EDITION, HARD_EGG_QUESTIONS, HK_2026_EGG_QUESTIONS, eggQuestion, EGG_START_DAY} from '../src/daily-extras.js';
import {QUESTIONS} from '../src/questions.js';
import {DAILY_FEATURE_QUESTIONS, DAILY_FEATURE_EDITION, DAILY_FEATURE_BANKS, dailyFeatureQuestion, secondFeatureQuestion} from '../src/daily-feature-questions.js';
import {ROOM_POOLS} from '../src/session-engine.js';

test('EGG_EDITION 7 adds 6 new bonus egg questions while keeping edition 6 unchanged', () => {
  assert.equal(EGG_EDITION, 7);
  assert.equal(HK_2026_EGG_QUESTIONS.length, HARD_EGG_QUESTIONS.length + 6);
  const newEggs = HK_2026_EGG_QUESTIONS.slice(HARD_EGG_QUESTIONS.length);
  for (const egg of newEggs) {
    assert.ok([2, 6, 11].includes(egg.index));
    assert.equal(egg.options.length, 4);
    assert.ok(egg.answer >= 0 && egg.answer <= 3);
    assert.ok(egg.question.length > 8 && egg.explanation.length > 10);
  }
  assert.equal(eggQuestion(EGG_START_DAY + 45, 6).question, HARD_EGG_QUESTIONS[0].question);
  assert.equal(eggQuestion(EGG_START_DAY + 45, 7).question, HK_2026_EGG_QUESTIONS[45].question);
});

test('HK_CULTURE_2026_QUESTIONS supplies 60 unique HK culture/current-affairs/reasoning questions wired into QUESTIONS and room topics', async () => {
  const {HK_CULTURE_2026_QUESTIONS} = await import('../src/hk-culture-2026-questions.js');
  assert.equal(HK_CULTURE_2026_QUESTIONS.length, 60);
  const featureIds = new Set(DAILY_FEATURE_QUESTIONS.map(q => q.id));
  const questionIds = new Set(QUESTIONS.map(q => q.id));
  assert.equal(questionIds.size, QUESTIONS.length, 'all QUESTIONS IDs must be unique');
  assert.equal(new Set(QUESTIONS.map(q => q.question)).size, QUESTIONS.length, 'all QUESTIONS wording must be unique');
  const specialistTopics = Object.keys(ROOM_POOLS).filter(t => t !== 'all' && t !== 'photos');
  const reverseCount = HK_CULTURE_2026_QUESTIONS.filter(q => q.polarity === 'incorrect').length;
  const clueCount = HK_CULTURE_2026_QUESTIONS.filter(q => q.clueReasoning === true).length;
  assert.equal(reverseCount, 15);
  assert.equal(clueCount, 15);
  for (let i = 0; i < 60; i++) {
    const q = HK_CULTURE_2026_QUESTIONS[i];
    const expectedId = 'hk26_' + String(i + 1).padStart(2, '0');
    assert.equal(q.id, expectedId);
    assert.ok(questionIds.has(q.id), `${q.id} must be appended to QUESTIONS`);
    assert.ok(!featureIds.has(q.id), `${q.id} must stay disjoint from DAILY_FEATURE_QUESTIONS`);
    assert.ok([1, 2, 3].includes(q.tier));
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3);
    assert.equal(q.textOnly, true);
    assert.ok(q.explanation.length >= 12 && q.hint.length >= 6);
    assert.ok(q.source?.label && q.source?.url?.startsWith('https://'));
    assert.ok(specialistTopics.some(t => ROOM_POOLS[t].ids.includes(q.id)), `${q.id} (${q.category}) must match at least one specialist room topic`);
  }
});

test('HK_VISUAL_EXPANSION_2026 adds 20 four-image visual puzzles (80 SVG assets) under DAILY_FEATURE_EDITION 20', async () => {
  assert.equal(DAILY_FEATURE_BANKS[20].photos.some(q=>q.id==='ph121'), true);
  assert.equal(DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].photos.some(q=>q.id==='ph121'), false);
  const {HK_VISUAL_EXPANSION_2026} = await import('../src/hk-visual-expansion-2026.js');
  assert.equal(HK_VISUAL_EXPANSION_2026.length, 20);
  assert.equal(DAILY_FEATURE_BANKS[19].photos.length, 206);
  assert.equal(DAILY_FEATURE_BANKS[20].photos.length, 226);
  const nonRare = HK_VISUAL_EXPANSION_2026.filter(q => !q.rareVisual);
  const rare = HK_VISUAL_EXPANSION_2026.filter(q => q.rareVisual === true);
  assert.equal(nonRare.length, 8);
  assert.equal(rare.length, 12);
  const seenAssets = new Set();
  for (let i = 0; i < 20; i++) {
    const q = HK_VISUAL_EXPANSION_2026[i];
    assert.equal(q.id, 'ph' + (207 + i));
    assert.equal(q.learningTopic, '視覺觀察');
    assert.ok([6, 11].includes(q.index));
    assert.equal(q.tier, Math.floor(q.index / 5) + 1);
    assert.equal(q.options.length, 4);
    assert.equal(q.choiceImages.length, 4);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3);
    assert.ok(q.source?.label && q.source?.url?.startsWith('https://'));
    const panelContents = new Set();
    for (const rel of q.choiceImages) {
      assert.ok(rel.startsWith('./assets/find-hk-2026-') && rel.endsWith('.svg'));
      assert.ok(!seenAssets.has(rel), `duplicate asset ${rel}`);
      seenAssets.add(rel);
      const assetUrl = new URL('.' + rel, new URL('../src/', import.meta.url));
      const size = statSync(assetUrl).size;
      assert.ok(size > 300, `asset ${rel} must be non-empty (${size} bytes)`);
      panelContents.add(readFileSync(assetUrl, 'utf8'));
    }
    assert.equal(panelContents.size, 4, `${q.id} must have 4 distinct SVG panels`);
  }
  // Trailing 52 photos in edition 20 must all be rare visual / twin puzzles
  const trailingRare = DAILY_FEATURE_BANKS[20].photos.slice(-52);
  assert.ok(trailingRare.every(q => q.rareVisual || q.category.includes('雙胞胎')));
  // Edition 20 daily & Round-2 rotation works across 365 days without error or repeat
  for (let day = 20500; day < 20865; day++) {
    for (const idx of [6, 11]) {
      const q1 = dailyFeatureQuestion(day, idx, 20);
      if (q1) {
        const q2 = secondFeatureQuestion(day, idx, [q1.id], 20);
        assert.notEqual(q1.id, q2.id);
      }
    }
  }
});

test('compacted firestore.rules stays <= 132,000 bytes, omits legacyPool, and includes Edition 20 + HK 2026 questions', () => {
  const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  assert.ok(rules.length <= 132000, `firestore.rules must stay <= 132,000 bytes, got ${rules.length}`);
  assert.ok(!rules.includes('function legacyPool('), 'retired v1 legacyPool must be removed');
  assert.ok(rules.includes('ph207') && rules.includes('ph226'), 'new photo puzzles ph207..ph226 must be in rules');
  assert.ok(rules.includes('hk26_01') && rules.includes('hk26_60'), 'new text questions hk26_01..hk26_60 must be in rules');
  assert.ok(rules.includes('edition>=20?52'), 'edition 20 rareCount 52 must be in rules');
  assert.ok(rules.includes('r.dailyFeatureEdition>=19'), 'dailyFeatureEdition creation floor >= 19 must be enforced');
  assert.ok(rules.includes('r.eggEdition>=6'), 'eggEdition creation floor >= 6 must be enforced');
  assert.ok(!rules.includes('questionOrderEdition in [1,2,3]'), 'retired v1 room questionOrderEdition must be disallowed');

  const visualSrc = readFileSync(new URL('../src/hk-visual-expansion-2026.js', import.meta.url), 'utf8');
  assert.ok(!visualSrc.includes('${'), 'choiceImages must use literal asset strings for build-site.mjs hashing');
  const neonSvg = readFileSync(new URL('../assets/find-hk-2026-glitch-neon-bracket-1.svg', import.meta.url), 'utf8');
  assert.ok(neonSvg.includes('stroke="#cfd8de"'), 'ph224 neon brackets must use high-contrast stroke');
  const mtrSvg = readFileSync(new URL('../assets/find-hk-2026-twin-mtr-logo-3.svg', import.meta.url), 'utf8');
  assert.ok(mtrSvg.includes('M136 96 Q200 136 264 96'), 'ph216 MTR top arc must curve inward toward center');
});
