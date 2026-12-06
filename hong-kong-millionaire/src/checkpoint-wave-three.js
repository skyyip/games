// Pure deterministic replay engines for Wave 3 Hong Kong checkpoint mini-games.
export const WAVE_THREE_KINDS = Object.freeze(['lion', 'rainbow', 'ferry', 'wok', 'fencing']);
const LIMITS = {lion: 24, rainbow: 3, ferry: 3, wok: 160, fencing: 2};
const number = (seed, index, range) => (Math.abs(Math.trunc(seed)) * 31 + index * 19 + index * index * 6) % range;

export const waveThreeDuration = kind => kind === 'fencing' ? 8000 : Object.hasOwn(LIMITS, kind) ? 10000 : 0;

export function waveThreeEventsValid(kind, events) {
  if (!Object.hasOwn(LIMITS, kind) || !Array.isArray(events) || events.length > LIMITS[kind]) return false;
  let previous = -1;
  return events.every(e => {
    if (!e || !Number.isInteger(e.t) || e.t < 0 || e.t < previous || e.t >= waveThreeDuration(kind)) return false;
    previous = e.t;
    if (kind === 'lion') return e.type === 'jump' && Number.isInteger(e.power) && e.power >= 0 && e.power <= 100 && Object.keys(e).every(k => ['t', 'type', 'power'].includes(k));
    if (kind === 'rainbow') return e.type === 'toss' && Number.isInteger(e.x) && e.x >= 0 && e.x <= 100 && Number.isInteger(e.power) && e.power >= 0 && e.power <= 100 && Object.keys(e).every(k => ['t', 'type', 'x', 'power'].includes(k));
    if (kind === 'ferry') return e.type === 'throw' && Number.isInteger(e.angle) && e.angle >= -45 && e.angle <= 45 && Object.keys(e).every(k => ['t', 'type', 'angle'].includes(k));
    if (kind === 'wok') return e.type === 'toss' && Object.keys(e).every(k => ['t', 'type'].includes(k));
    return e.type === 'lunge' && Object.keys(e).every(k => ['t', 'type'].includes(k));
  });
}

export function waveThreeSchedule(kind, seed) {
  if (kind === 'lion') return {poles: Array.from({length: 4}, (_, id) => ({id, power: 32 + number(seed, id, 47), height: 28 + number(seed, id + 4, 42)}))};
  if (kind === 'rainbow') {
    const shift = -10 + number(seed, 0, 21);
    return {cx: 50 + shift, cy: 52 + (-4 + number(seed, 1, 9))};
  }
  if (kind === 'ferry') return {wind: -18 + number(seed, 0, 37), bollard: -12 + number(seed, 1, 25)};
  if (kind === 'wok') return {minHeat: 35, maxHeat: 82, startHeat: 45};
  if (kind === 'fencing') return {cues: [1800 + number(seed, 0, 1401), 4800 + number(seed, 1, 1601)]};
  return {};
}

export const ferrySway = elapsedMs => Math.round(Math.sin(elapsedMs / 650) * 10);

export function waveThreeEvaluation(kind, seed, events = [], elapsedMs = 0) {
  const duration = waveThreeDuration(kind);
  const elapsed = Math.max(0, Math.min(duration, Number.isFinite(elapsedMs) ? elapsedMs : 0));
  const valid = waveThreeEventsValid(kind, events);
  const inputs = valid ? events.filter(e => e.t <= elapsed) : [];
  const base = {score: 0, valid, elapsed, done: elapsed >= duration};
  const schedule = waveThreeSchedule(kind, seed);

  if (kind === 'lion') {
    let pole = 0, lockedUntil = 0, slips = 0;
    const jumps = [];
    for (const e of inputs) {
      if (pole >= 4 || e.t < lockedUntil) continue;
      const target = schedule.poles[pole].power;
      const ok = Math.abs(e.power - target) <= 16;
      jumps.push({t: e.t, power: e.power, target, ok, pole});
      if (ok) pole++;
      else { slips++; lockedUntil = e.t + 450; }
    }
    return {...base, score: valid ? pole : 0, pole, poles: schedule.poles, nextPole: schedule.poles[pole] ?? null, locked: elapsed < lockedUntil, slips, jumps, done: base.done || pole >= 4};
  }

  if (kind === 'rainbow') {
    const tosses = inputs.map(e => {
      const dist = Math.hypot(e.x - schedule.cx, e.power - schedule.cy);
      const tier = dist <= 11 ? 3 : dist >= 15 && dist <= 26 ? 2 : dist >= 30 && dist <= 46 ? 1 : 0;
      const zone = tier === 3 ? 'red' : tier === 2 ? 'yellow' : tier === 1 ? 'green' : 'line';
      return {t: e.t, x: e.x, y: e.power, dist: Math.round(dist * 10) / 10, tier, zone};
    });
    const best = tosses.reduce((m, o) => Math.max(m, o.tier), 0);
    return {...base, score: valid ? best : 0, board: schedule, tosses, tokensLeft: Math.max(0, 3 - tosses.length), done: base.done || tosses.length >= 3};
  }

  if (kind === 'ferry') {
    const throws = [];
    let moored = 0;
    for (const e of inputs) {
      if (moored > 0 || throws.length >= 3) break;
      const sway = ferrySway(e.t);
      const landing = e.angle + schedule.wind + sway;
      const hit = Math.abs(landing - schedule.bollard) <= 14;
      throws.push({t: e.t, angle: e.angle, landing, hit});
      if (hit) moored = throws.length === 1 ? 2 : 1;
    }
    return {...base, score: valid ? moored : 0, wind: schedule.wind, bollard: schedule.bollard, sway: ferrySway(elapsed), throws, ropesLeft: moored ? 0 : Math.max(0, 3 - throws.length), done: base.done || moored > 0 || throws.length >= 3};
  }

  if (kind === 'wok') {
    const steps = Math.min(100, Math.floor(elapsed / 100));
    let heat = schedule.startHeat, ventUntil = 0, goldenSteps = 0, spills = 0, pointer = 0;
    for (let s = 0; s < steps; s++) {
      const start = s * 100, end = start + 100;
      while (pointer < inputs.length && inputs[pointer].t < end) {
        const ev = inputs[pointer++];
        if (ev.t >= start && ev.t >= ventUntil) {
          heat += 9;
          if (heat > 88) { heat = 72; ventUntil = end + 300; spills++; }
        }
      }
      heat = Math.max(0, heat - 2.2);
      if (heat >= schedule.minHeat && heat <= schedule.maxHeat) goldenSteps++;
    }
    while (pointer < inputs.length) {
      const ev = inputs[pointer++];
      if (ev.t >= ventUntil) {
        heat += 9;
        if (heat > 88) { heat = 72; ventUntil = ev.t + 300; spills++; }
      }
    }
    const goldenMs = goldenSteps * 100;
    return {...base, score: valid && inputs.length > 0 ? Math.min(10, Math.floor(goldenMs / 1000)) : 0, heat: Math.round(heat), goldenMs, spills, venting: elapsed < ventUntil, minHeat: schedule.minHeat, maxHeat: schedule.maxHeat};
  }

  if (kind === 'fencing') {
    const [cue1, cue2] = schedule.cues;
    let score = 0, bout = 0, status = 'waiting', reactionMs = null;
    const judge = (ev, cue) => ev.t < cue ? {score: 0, status: 'early', reactionMs: ev.t - cue}
      : ev.t <= cue + 350 ? {score: 2, status: 'golden', reactionMs: ev.t - cue}
      : ev.t <= cue + 450 ? {score: 1, status: 'hit', reactionMs: ev.t - cue}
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
    } else if (elapsed > cue1 + 450) {
      bout = 1; status = 'missed-1';
      const lateOrSecond = inputs.find(e => e.t > cue2 - 500);
      if (lateOrSecond) {
        const r2 = judge(lateOrSecond, cue2);
        return {...base, score: valid ? r2.score : 0, bout: 1, cues: schedule.cues, cueActive: false, status: r2.status, reactionMs: r2.reactionMs, done: true};
      }
    }
    const activeCue = schedule.cues[bout];
    const cueActive = elapsed >= activeCue && elapsed <= activeCue + 450;
    if (cueActive) status = 'open';
    else if (bout === 1 && elapsed > cue2 + 450) status = 'late';
    return {...base, score: valid ? score : 0, bout, cues: schedule.cues, cueActive, status, reactionMs, done: base.done || (bout === 1 && elapsed > cue2 + 450)};
  }

  return {...base, valid: false};
}
