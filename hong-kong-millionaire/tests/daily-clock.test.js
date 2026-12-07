import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hkDay, newRun, remaining} from '../src/game.js';
import {sessionClock} from '../src/session-clock.js';
import {claimDailyRound} from '../src/daily-cloud.js';
import {checkpointClock} from '../src/checkpoint-cloud.js';

function dailyCloudStub(uid, day, serverStamp) {
  const records = new Map();
  records.set(`hkm_players/${uid}`, {uid, displayName: '測試', total: 0, bestPrize: 0, games: 0, titles: [], unlocked: [], wrong: [], favourites: [], activeDay: null, lastSettledDay: null});
  const snap = ref => ({exists: () => records.has(ref), data: () => records.get(ref)});
  return {
    records,
    c: {
      db: {},
      doc: (_, ...parts) => parts.join('/'),
      serverTimestamp: () => serverStamp,
      getDocFromServer: async ref => snap(ref),
      updateDoc: async (ref, patch) => records.set(ref, {...records.get(ref), ...patch}),
      runTransaction: async (_, fn) => fn({
        get: async ref => snap(ref),
        set: (ref, val) => records.set(ref, val),
        update: (ref, patch) => records.set(ref, {...records.get(ref), ...patch})
      })
    }
  };
}

test('daily claimDailyRound and checkpointClock calibrate sessionClock despite skewed device clock', async () => {
  const serverNow = Date.UTC(2026, 11, 7, 14, 18, 33);
  const day = hkDay(serverNow);
  const realDateNow = Date.now;
  sessionClock.reset();
  try {
    // Device clock lags 25 seconds behind server time.
    Date.now = () => serverNow - 25000;
    const {c} = dailyCloudStub('u-skew', day, serverNow);
    const run = await claimDailyRound(c, 'u-skew', day);
    assert.equal(run.questionAt, serverNow);
    assert.ok(Math.abs(sessionClock.now() - serverNow) < 500, 'sessionClock.now tracks server time');
    assert.ok(sessionClock.lowerBound() <= sessionClock.now(), 'lowerBound never exceeds server estimate');

    // Device clock jumped 25 seconds ahead on checkpointClock.
    const laterServer = serverNow + 45000;
    Date.now = () => laterServer + 25000;
    const stub = dailyCloudStub('u-skew', day, laterServer);
    stub.records.set(`hkm_players/u-skew/runs/${day}`, {...newRun(day, serverNow, 'u-skew'), questionAt: serverNow});
    const stamped = await checkpointClock(stub.c, 'u-skew', day);
    assert.equal(stamped, laterServer);
    assert.ok(Math.abs(sessionClock.now() - laterServer) < 500);
    const left = remaining({...newRun(day, serverNow, 'u-skew'), questionAt: laterServer}, sessionClock.now());
    assert.ok(left >= 29500 && left <= 30000, `expected ~30000ms remaining, got ${left}`);
  } finally {
    Date.now = realDateNow;
    sessionClock.reset();
  }
});

test('app.js uses calibrated clock and falls back to timeout when retrying an expired answer', () => {
  const appJs = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.ok(appJs.includes('remaining(run,serverNow())'));
  assert.ok(appJs.includes('remaining(run,safeNow())<=0'));
  assert.ok(appJs.includes("!(attempt?.action.type==='answer'&&expired)"));
});
