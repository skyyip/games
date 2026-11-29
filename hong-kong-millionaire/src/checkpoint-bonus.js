export const LEMON_MS = 5000;
export const STREET_MS = 10000;
export const LEMON_TARGET = 20;
export const LEMON_TOP_TARGET = 30;
export const LEMON_TARGET_VERSION = 2;
export const LEGACY_LEMON_TARGET = 15;
export const LEGACY_LEMON_TOP_TARGET = 22;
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
  const latest = version === LEMON_TARGET_VERSION;
  if (taps >= (latest ? LEMON_TOP_TARGET : LEGACY_LEMON_TOP_TARGET)) return 10000;
  if (taps >= (latest ? LEMON_TARGET : LEGACY_LEMON_TARGET)) return 5000;
  return 0;
}

export function canUseBonus(run, kind) {
  if (run.phase !== 'playing' || run.index > 14) return false;
  if (kind === 'time') return run.index >= 5 && lemonExtraMs(run.lemonTaps, run.lemonTargetVersion) > 0 && run.bonusTimeFor == null;
  return kind === 'remove' && run.index >= 10 && run.streetSelection === STREET_WIN &&
    run.bonusRemoveFor == null && run.halfFor !== run.index;
}
