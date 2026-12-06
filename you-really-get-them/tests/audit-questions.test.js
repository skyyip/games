import test from 'node:test';
import assert from 'node:assert/strict';
import {auditText, auditBanks} from '../scripts/audit-questions.mjs';

test('auditText flags heavy Cantonese tokens and clinical textbook phrasing without false-positiving clean copy', () => {
  const canto = auditText('你點算？唔係咁樣嘅。');
  assert(canto.cantoHits.length > 0);
  const clinical = auditText('在安全位置確認接手穩妥，先做好緩衝與固定');
  assert(clinical.clinicalHits.length > 0);
  const clean = auditText('先傳一句「忙的話晚點回就好」，順便買杯飲料過去。');
  assert.equal(clean.cantoHits.length, 0);
  assert.equal(clean.clinicalHits.length, 0);
});

test('auditBanks scans all question banks and copy modules and reports exact structure', () => {
  const report = auditBanks();
  assert(report.totalQuestions >= 827);
  assert.equal(report.clueBrokenCount, 0);
  assert.equal(report.positionCounts.length, 4);
  assert(Array.isArray(report.flaggedQuestions));
});

test('all question banks and in-game copy modules contain zero heavy Cantonese tokens', () => {
  const report = auditBanks();
  assert.equal(report.cantoQuestionCount, 0);
  assert.equal(report.copyCantoCount, 0);
  assert.equal(report.clueBrokenCount, 0);
});

test('normalized copy contains zero mechanical replacement artifacts or wrong pet pronouns', async () => {
  const {readFileSync} = await import('node:fs');
  const files = ['../src/questions.js', '../src/story-events.js', '../src/comedy.js', '../src/companions.js'];
  const badRe = /怎麼說出來|一東西|得不行|平時都係這麼|他走開就抱回來|明白，他可以不參與|搶了他份工|催他復工|他一向鍾意|你會不會這麼|以後屋企都想這麼|同事都係這麼|這麼影相/;
  for (const rel of files) {
    const src = readFileSync(new URL(rel, import.meta.url), 'utf8');
    assert.doesNotMatch(src, badRe, rel);
  }
});
