// Pure deterministic replay engines for Wave 3 Hong Kong checkpoint mini-games.
export const WAVE_THREE_KINDS = Object.freeze(['lion', 'wok', 'fencing']);
const LIMITS = {lion: 24, wok: 160, fencing: 2};
const number = (seed, index, range) => (Math.abs(Math.trunc(seed)) * 31 + index * 19 + index * index * 6) % range;

export const waveThreeDuration = kind => kind === 'fencing' ? 8000 : Object.hasOwn(LIMITS, kind) ? 10000 : 0;

export function waveThreeEventsValid(kind, events) {
  if (!Object.hasOwn(LIMITS, kind) || !Array.isArray(events) || events.length > LIMITS[kind]) return false;
  let previous = -1;
  return events.every(e => {
    if (!e || !Number.isInteger(e.t) || e.t < 0 || e.t < previous || e.t >= waveThreeDuration(kind)) return false;
    previous = e.t;
    if (kind === 'lion') return e.type === 'jump' && Number.isInteger(e.power) && e.power >= 0 && e.power <= 100 && Object.keys(e).every(k => ['t', 'type', 'power'].includes(k));
    if (kind === 'wok') return e.type === 'toss' && Object.keys(e).every(k => ['t', 'type'].includes(k));
    return e.type === 'lunge' && Object.keys(e).every(k => ['t', 'type'].includes(k));
  });
}

export function waveThreeSchedule(kind, seed, edition = 5) {
  if (kind === 'lion') return {poles: Array.from({length: 4}, (_, id) => ({id, power: 32 + number(seed, id, 47), height: 28 + number(seed, id + 4, 42)}))};
  if (kind === 'wok') return edition >= 5 ? {minHeat: 46, maxHeat: 74, startHeat: 44} : {minHeat: 40, maxHeat: 78, startHeat: 45};
  if (kind === 'fencing') return {cues: [1800 + number(seed, 0, 1401), 4800 + number(seed, 1, 1601)]};
  return {};
}

export function waveThreeEvaluation(kind, seed, events = [], elapsedMs = 0, edition = 5) {
  const duration = waveThreeDuration(kind);
  const elapsed = Math.max(0, Math.min(duration, Number.isFinite(elapsedMs) ? elapsedMs : 0));
  const valid = waveThreeEventsValid(kind, events);
  const inputs = valid ? events.filter(e => e.t <= elapsed) : [];
  const base = {score: 0, valid, elapsed, done: elapsed >= duration};
  const schedule = waveThreeSchedule(kind, seed, edition);
  const ed5 = edition >= 5;

  if (kind === 'lion') {
    const tolerance = pole => edition >= 7 && pole === 0 ? 17 : ed5 ? 10 : 13;
    const lockMs = edition >= 7 ? 500 : ed5 ? 850 : 600;
    let pole = 0, lockedUntil = 0, slips = 0;
    const jumps = [];
    for (const e of inputs) {
      if (pole >= 4 || e.t < lockedUntil) continue;
      const target = schedule.poles[pole].power;
      const ok = Math.abs(e.power - target) <= tolerance(pole);
      jumps.push({t: e.t, power: e.power, target, ok, pole});
      if (ok) pole++;
      else { slips++; lockedUntil = e.t + lockMs; }
    }
    return {...base, score: valid ? pole : 0, tol: tolerance(pole), pole, poles: schedule.poles, nextPole: schedule.poles[pole] ?? null, locked: elapsed < lockedUntil, slips, jumps, done: base.done || pole >= 4};
  }

  if (kind === 'wok') {
    const cool = ed5 ? 2.7 : 2.35, limit = ed5 ? 84 : 88, ventHeat = ed5 ? 73 : 72, ventMs = ed5 ? 550 : 400;
    const steps = Math.min(100, Math.floor(elapsed / 100));
    let heat = schedule.startHeat, ventUntil = 0, goldenSteps = 0, spills = 0, pointer = 0;
    for (let s = 0; s < steps; s++) {
      const start = s * 100, end = start + 100;
      while (pointer < inputs.length && inputs[pointer].t < end) {
        const ev = inputs[pointer++];
        if (ev.t >= start && ev.t >= ventUntil) {
          heat += 9;
          if (heat > limit) { heat = ventHeat; ventUntil = end + ventMs; spills++; }
        }
      }
      heat = Math.max(0, heat - cool);
      if (heat >= schedule.minHeat && heat <= schedule.maxHeat) goldenSteps++;
    }
    while (pointer < inputs.length) {
      const ev = inputs[pointer++];
      if (ev.t >= ventUntil) {
        heat += 9;
        if (heat > limit) { heat = ventHeat; ventUntil = ev.t + ventMs; spills++; }
      }
    }
    const goldenMs = goldenSteps * 100;
    return {...base, score: valid && inputs.length > 0 ? Math.min(10, Math.floor(goldenMs / 1000)) : 0, heat: Math.round(heat), goldenMs, spills, venting: elapsed < ventUntil, minHeat: schedule.minHeat, maxHeat: schedule.maxHeat};
  }

  if (kind === 'fencing') {
    const [cue1, cue2] = schedule.cues;
    const goldenMs = ed5 ? 230 : 300, hitMs = ed5 ? 320 : 400;
    let score = 0, bout = 0, status = 'waiting', reactionMs = null;
    const hitWindow = cue => edition >= 7 && cue === cue2 ? 480 : hitMs;
    const judge = (ev, cue) => ev.t < cue ? {score: 0, status: 'early', reactionMs: ev.t - cue}
      : ev.t <= cue + goldenMs ? {score: 2, status: 'golden', reactionMs: ev.t - cue}
      : ev.t <= cue + hitWindow(cue) ? {score: 1, status: 'hit', reactionMs: ev.t - cue}
      : {score: 0, status: 'late', reactionMs: ev.t - cue};
    const first = inputs[0];
    if (first && first.t <= cue2 - 500) {
      const r1 = judge(first, cue1);
      if (r1.score > 0) return {...base, score: valid ? r1.score : 0, bout: 0, cues: schedule.cues, cueActive: false, status: r1.status, reactionMs: r1.reactionMs, done: true};
      bout = 1; status = r1.status;
      const second = inputs[1];
      if (second) {
        const r2 = judge(second, cue2);
        return {...base, score: valid ? r2.score : 0, bout: 1, cues: schedule.cues, cueActive: false, status: r2.status, reactionMs: r2.reactionMs, done: true};
      }
    } else if (elapsed > cue1 + hitMs) {
      bout = 1; status = 'missed-1';
      const lateOrSecond = inputs.find(e => e.t > cue2 - 500);
      if (lateOrSecond) {
        const r2 = judge(lateOrSecond, cue2);
        return {...base, score: valid ? r2.score : 0, bout: 1, cues: schedule.cues, cueActive: false, status: r2.status, reactionMs: r2.reactionMs, done: true};
      }
    }
    const activeCue = schedule.cues[bout];
    const cueActive = elapsed >= activeCue && elapsed <= activeCue + hitWindow(activeCue);
    if (cueActive) status = 'open';
    else if (bout === 1 && elapsed > cue2 + hitWindow(cue2)) status = 'late';
    return {...base, score: valid ? score : 0, bout, cues: schedule.cues, cueActive, status, reactionMs, done: base.done || (bout === 1 && elapsed > cue2 + hitWindow(cue2))};
  }

  return {...base, valid: false};
}
