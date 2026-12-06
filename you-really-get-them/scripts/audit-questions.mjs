import {pathToFileURL} from 'node:url';
import {BANK, AIR_BANK, MIXED_BANK} from '../src/questions.js';
import {PICTURE_BANK} from '../src/picture-questions.js';
import {STORY_ARCS, MESSAGE_SCENES} from '../src/story-events.js';
import {COMIC_SCENES} from '../src/comedy.js';
import {SKILLS} from '../src/companions.js';
import {PRIVATE_LINES} from '../src/banter.js';
import {CARDS} from '../src/gacha.js';
import {SUBTEXT_SCENES} from '../src/comedy-mechanics.js';

export const HEAVY_CANTO_RE = /(?:唔|喺|佢|嘅|咁|點算|點解|邊句|邊個|點問|點做|咗|嚟|嘢|睇|搵|慳|揀|啱|偈|俾|畀|返工|返屋企|返嚟|返去|返低|傾偈)/g;

export const CLINICAL_OPTION_RE = /(?:在安全位置確認|先做好緩衝與固定|按實情安排|平靜的過渡|可預期的收尾|保留預留飲品|按號碼準備領取|建立認識|改走安全路線|完成外觀|減少直接干預|重新理順流程|取得平衡|照顧牠的老喜好|維持原路前進)/g;

export function auditText(text) {
  const value = String(text ?? '');
  const cantoHits = [...value.matchAll(HEAVY_CANTO_RE)].map(m => m[0]);
  const clinicalHits = [...value.matchAll(CLINICAL_OPTION_RE)].map(m => m[0]);
  return {cantoHits, clinicalHits};
}

function collectCopyStrings() {
  const entries = [];
  for (const [faction, arc] of Object.entries(STORY_ARCS)) {
    for (const [idx, q] of [arc.setup, ...arc.followUps].entries()) {
      entries.push({source: `story-events.js:${faction}[${idx}]`, text: [q.text, q.clue, ...q.opts, q.why].join(' ')});
    }
  }
  for (const [faction, msg] of Object.entries(MESSAGE_SCENES)) {
    entries.push({
      source: `story-events.js:message.${faction}`,
      text: [msg.text, msg.clue, ...msg.opts, msg.why, ...msg.message.draft, ...msg.message.replies].join(' ')
    });
  }
  for (const [id, scene] of Object.entries(COMIC_SCENES)) {
    const parts = [scene.said, ...(scene.good || []), ...(scene.miss || []), ...(scene.accidents || []), scene.best];
    entries.push({source: `comedy.js:scene[${id}]`, text: parts.filter(Boolean).join(' ')});
  }
  for (const [id, skill] of Object.entries(SKILLS)) {
    entries.push({source: `companions.js:${id}`, text: [skill.name, skill.quip].join(' ')});
  }
  for (const [id, [, line]] of Object.entries(PRIVATE_LINES)) {
    entries.push({source: `banter.js:${id}`, text: line});
  }
  for (const card of CARDS) {
    entries.push({source: `gacha.js:${card.id}`, text: [card.name, card.desc].join(' ')});
  }
  for (const [faction, scenes] of Object.entries(SUBTEXT_SCENES)) {
    for (const s of scenes) {
      entries.push({
        source: `comedy-mechanics.js:${faction}.${s.id}`,
        text: [s.text, s.clue, ...s.opts, s.why, s.subtext.incoming, s.subtext.status, s.subtext.xraySummary, ...s.subtext.reads.flatMap(r => [r.label, r.verdict])].join(' ')
      });
    }
  }
  return entries;
}

export function auditBanks() {
  const banks = {BANK, AIR_BANK, MIXED_BANK, PICTURE_BANK};
  let totalQuestions = 0;
  let cantoQuestionCount = 0;
  let clinicalQuestionCount = 0;
  let clueBrokenCount = 0;
  let longestCorrect = 0;
  let nonDuoTotal = 0;
  const positionCounts = [0, 0, 0, 0];
  const flaggedQuestions = [];

  for (const [bankName, bank] of Object.entries(banks)) {
    for (const [faction, rows] of Object.entries(bank)) {
      rows.forEach((q, index) => {
        totalQuestions++;
        const reasons = [];
        const combined = [q.text, q.clue || '', ...(q.opts || []), q.why || ''].join(' ');
        const {cantoHits} = auditText(combined);
        const {clinicalHits} = auditText([q.text, ...(q.opts || [])].join(' '));
        if (cantoHits.length > 0) {
          cantoQuestionCount++;
          reasons.push(`canto:${[...new Set(cantoHits)].join(',')}`);
        }
        if (clinicalHits.length > 0) {
          clinicalQuestionCount++;
          reasons.push(`clinical:${[...new Set(clinicalHits)].join(',')}`);
        }
        if (faction !== 'duo') {
          nonDuoTotal++;
          if (!q.clue || !q.text.includes(q.clue)) {
            clueBrokenCount++;
            reasons.push('clue-missing');
          }
          const best = q.correct ?? q.profiles.map(p => p.reduce((a, b) => a + b, 0)).reduce((b, v, i, a) => v > a[b] ? i : b, 0);
          positionCounts[best]++;
          const maxOther = Math.max(...q.opts.filter((_, i) => i !== best).map(o => o.length));
          if (q.opts[best].length > maxOther) longestCorrect++;
        }
        if (reasons.length > 0) {
          flaggedQuestions.push({bank: bankName, faction, index, reasons, text: q.text});
        }
      });
    }
  }

  const copyFlagged = [];
  for (const entry of collectCopyStrings()) {
    const {cantoHits} = auditText(entry.text);
    if (cantoHits.length > 0) {
      copyFlagged.push({source: entry.source, hits: [...new Set(cantoHits)]});
    }
  }

  return {
    totalQuestions,
    cantoQuestionCount,
    clinicalQuestionCount,
    clueBrokenCount,
    copyCantoCount: copyFlagged.length,
    longestCorrectRatio: nonDuoTotal ? Number((longestCorrect / nonDuoTotal).toFixed(4)) : 0,
    positionCounts,
    flaggedQuestions,
    copyFlagged
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = new Set(process.argv.slice(2));
  const report = auditBanks();
  if (args.has('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(JSON.stringify({
      totalQuestions: report.totalQuestions,
      cantoQuestionCount: report.cantoQuestionCount,
      clinicalQuestionCount: report.clinicalQuestionCount,
      clueBrokenCount: report.clueBrokenCount,
      copyCantoCount: report.copyCantoCount,
      longestCorrectRatio: report.longestCorrectRatio,
      positionCounts: report.positionCounts
    }, null, 2));
  }
  if (args.has('--strict') && (report.cantoQuestionCount > 0 || report.copyCantoCount > 0 || report.clueBrokenCount > 0)) {
    process.exitCode = 1;
  }
}
