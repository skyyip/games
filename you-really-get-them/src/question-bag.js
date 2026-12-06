// Per-account shuffle-bag selector so consecutive runs do not repeat questions
// until the entire faction/bank pool has been played through.

function defaultShuffle(items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function questionKey(q) {
  if (Number.isInteger(q?.picture?.art)) return `p:${q.picture.art}`;
  const text = String(q?.text || '');
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `t:${(h >>> 0).toString(36)}`;
}

export function drawFromBag(pool, count, seenList = [], { shuffleFn = defaultShuffle, excludeKeys = new Set() } = {}) {
  if (!Array.isArray(pool) || !pool.length || count <= 0) {
    return { picked: [], nextSeen: [] };
  }
  const validKeys = new Set(pool.map(questionKey));
  const cleanSeen = Array.isArray(seenList) ? seenList.filter((k) => validKeys.has(k)) : [];
  const seenSet = new Set(cleanSeen);
  const available = pool.filter((q) => !excludeKeys.has(questionKey(q)));
  if (!available.length) {
    return { picked: [], nextSeen: cleanSeen };
  }
  const target = Math.min(count, available.length);
  const unseen = available.filter((q) => !seenSet.has(questionKey(q)));

  if (unseen.length >= target) {
    const picked = shuffleFn(unseen).slice(0, target);
    const nextSeen = [...cleanSeen, ...picked.map(questionKey)];
    return { picked, nextSeen };
  }

  // Pool exhausted: take all remaining unseen first, then reshuffle the rest
  // (excluding what was just picked) and start a fresh bag with this round's picks.
  const first = shuffleFn(unseen);
  const firstKeys = new Set(first.map(questionKey));
  const restPool = available.filter((q) => !firstKeys.has(questionKey(q)));
  const rest = shuffleFn(restPool).slice(0, target - first.length);
  const picked = [...first, ...rest];
  return { picked, nextSeen: picked.map(questionKey) };
}

export function drawFromStoredBag(pool, count, bagKey, { loadSave, save, shuffleFn = defaultShuffle, excludeKeys = new Set() } = {}) {
  const data = loadSave();
  const bags = data.seenQuestions && typeof data.seenQuestions === 'object' ? { ...data.seenQuestions } : {};
  const { picked, nextSeen } = drawFromBag(pool, count, bags[bagKey] || [], { shuffleFn, excludeKeys });
  bags[bagKey] = nextSeen;
  data.seenQuestions = bags;
  save(data);
  return picked;
}
