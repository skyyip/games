export const STREET_MS = 10000;
export const LEMON_TARGET_VERSION = 3;
export const LEMON_RULES = {
  1:{duration:5000, target:15, top:22},
  2:{duration:5000, target:20, top:30},
  3:{duration:10000, target:40, top:60}
};
export const {duration:LEMON_MS, target:LEMON_TARGET, top:LEMON_TOP_TARGET} = LEMON_RULES[LEMON_TARGET_VERSION];
export const STREET_WIN = 15; // The first four cards in each set are genuine.

export function checkpointBonus(run) {
  if (run?.phase !== 'reveal' || run.outcome !== 'correct') return null;
  if (run.index === 4) return 'lemon';
  if (run.index === 9) return 'street';
  return null;
}

export function offerBonus(run) {
  const kind = checkpointBonus(run);
  return kind && run[`${kind}StartedAt`] == null ? kind : null;
}

export function lemonExtraMs(taps, version) {
  const {target,top} = LEMON_RULES[version ?? 1];
  if (taps >= top) return 10000;
  if (taps >= target) return 5000;
  return 0;
}

export function canUseBonus(run, kind) {
  if (run.phase !== 'playing' || run.index > 14) return false;
  if (kind === 'time') return run.index >= 5 && lemonExtraMs(run.lemonTaps, run.lemonTargetVersion) > 0 && run.bonusTimeFor == null;
  return kind === 'remove' && run.index >= 10 && run.streetSelection === STREET_WIN &&
    run.bonusRemoveFor == null && run.halfFor !== run.index;
}
