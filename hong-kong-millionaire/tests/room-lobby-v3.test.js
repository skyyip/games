import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  ROOM_FEE_V3,
  ROOM_ENTRY_MAX,
  ROOM_TARGET_OPTIONS,
  roomTargetPlayers,
  roomTargetValid,
  roomFeeTotal,
  roomFeeReserve,
  roomPlayerFee,
  roomEntry
} from '../src/session-engine.js';
import {createRoom, joinRoom, openRooms} from '../src/features-cloud.js';

function fakeRoomCloud(initialBalances = {host: 2000000, p2: 2000000, p3: 2000000}) {
  const docs = new Map();
  let now = Date.now();
  for (const [uid, total] of Object.entries(initialBalances)) {
    docs.set(`hkm_players/${uid}`, {uid, displayName: `街坊_${uid}`, total, dailyRewardTotal: 0});
    docs.set(`hkm_wallets/${uid}`, {uid, spent: 0, bonus: 0, supportGift: 0, revision: 0, owned: [], cards: {}, activeSession: '', activeKind: '', activeRoom: ''});
  }
  const snap = path => ({
    exists: () => docs.has(path),
    data: () => structuredClone(docs.get(path))
  });
  const applyPatch = (base, patch) => {
    const out = structuredClone(base ?? {});
    for (const [k, v] of Object.entries(patch)) {
      if (k.includes('.')) {
        const [head, rest] = k.split('.');
        out[head] = {...(out[head] ?? {}), [rest]: v};
      } else {
        out[k] = v;
      }
    }
    return out;
  };
  const c = {
    db: {},
    doc: (_db, ...parts) => parts.join('/'),
    collection: (_db, name) => name,
    where: (field, op, value) => ({kind: 'where', field, op, value}),
    orderBy: (field, dir = 'asc') => ({kind: 'orderBy', field, dir}),
    limit: n => ({kind: 'limit', n}),
    query: (col, ...clauses) => ({col, clauses}),
    serverTimestamp: () => now,
    getDocFromServer: async path => snap(path),
    getDoc: async path => snap(path),
    getDocs: async q => {
      let rows = [...docs.entries()]
        .filter(([k]) => k.startsWith(q.col + '/') && k.split('/').length === 2)
        .map(([, v]) => structuredClone(v));
      for (const cl of q.clauses) {
        if (cl.kind === 'where' && cl.op === '==') rows = rows.filter(r => r[cl.field] === cl.value);
        if (cl.kind === 'where' && cl.op === 'array-contains') rows = rows.filter(r => Array.isArray(r[cl.field]) && r[cl.field].includes(cl.value));
        if (cl.kind === 'orderBy') rows.sort((a, b) => cl.dir === 'desc' ? (b[cl.field] ?? 0) - (a[cl.field] ?? 0) : (a[cl.field] ?? 0) - (b[cl.field] ?? 0));
        if (cl.kind === 'limit') rows = rows.slice(0, cl.n);
      }
      return {docs: rows.map(r => ({data: () => r}))};
    },
    runTransaction: async (_db, fn) => {
      const writes = [];
      const t = {
        get: async path => snap(path),
        set: (path, data) => writes.push(['set', path, data]),
        update: (path, patch) => writes.push(['update', path, patch])
      };
      await fn(t);
      for (const [op, path, data] of writes) {
        docs.set(path, op === 'set' ? structuredClone(data) : applyPatch(docs.get(path), data));
      }
    }
  };
  return {c, docs, setNow: v => { now = v; }, getNow: () => now};
}

test('feeVersion 3 splits $6,000 cleanly across 2/3/4 players and allows entryFee up to $1,000,000', () => {
  assert.equal(ROOM_FEE_V3, 6000);
  assert.equal(ROOM_ENTRY_MAX, 1000000);
  assert.deepEqual(ROOM_TARGET_OPTIONS, [2, 3, 4]);
  assert.equal(roomEntry(1000), 1000);
  assert.equal(roomEntry(1000000), 1000000);
  assert.throws(() => roomEntry(1000001), /invalid-entry/);
  assert.equal(roomTargetValid(2), true);
  assert.equal(roomTargetValid(4), true);
  assert.equal(roomTargetValid(1), false);
  assert.equal(roomTargetValid(5), false);
  for (const [target, expectedShare] of [[2, 3000], [3, 2000], [4, 1500]]) {
    const room = {feeVersion: 3, targetPlayers: target, hostUid: 'host', players: ['host']};
    assert.equal(roomTargetPlayers(room), target);
    assert.equal(roomFeeTotal(room), 6000);
    assert.equal(roomFeeReserve(room), expectedShare);
    assert.equal(roomPlayerFee(room, 'host'), expectedShare);
    assert.equal(roomPlayerFee(room, 'p2'), expectedShare);
  }
  // Legacy feeVersion 2 preserved
  assert.equal(roomFeeTotal({feeVersion: 2}), 10000);
  assert.equal(roomFeeReserve({feeVersion: 2}), 5000);
  assert.equal(roomTargetPlayers({feeVersion: 2}), 4);
});

test('createRoom + joinRoom auto-starts atomically on reaching targetPlayers and openRooms filters expired/full rooms', async () => {
  const {c, docs, setNow, getNow} = fakeRoomCloud();
  const code = await createRoom(c, 'host', {topic: 'food', entryFee: 10000, targetPlayers: 3, code: 'AB23CD45'});
  const afterCreate = docs.get(`hkm_rooms/${code}`);
  assert.equal(afterCreate.feeVersion, 3);
  assert.equal(afterCreate.targetPlayers, 3);
  assert.equal(afterCreate.feeShare, 2000);
  assert.equal(afterCreate.status, 'lobby');
  assert.equal(afterCreate.rebates.host, true);
  assert.equal(docs.get('hkm_wallets/host').spent, 12000);

  // Visible in openRooms while waiting
  const visible1 = await openRooms(c, 'p2', getNow());
  assert.equal(visible1.length, 1);
  assert.equal(visible1[0].id, code);

  // Recruitment remains open until exactly 18 hours after creation.
  assert.equal((await openRooms(c, 'p2', getNow() + 18*3600000 - 1)).length, 1);
  assert.equal((await openRooms(c, 'p2', getNow() + 18*3600000)).length, 0);

  // Player 2 joins -> still lobby (2/3)
  setNow(getNow() + 5000);
  const afterP2 = await joinRoom(c, 'p2', code);
  assert.equal(afterP2.status, 'lobby');
  assert.equal(afterP2.players.length, 2);
  assert.equal(afterP2.pool, 20000);
  assert.equal(docs.get('hkm_wallets/p2').spent, 12000);

  // Player 3 joins -> reaches targetPlayers (3/3), auto-starts atomically!
  setNow(getNow() + 5000);
  const afterP3 = await joinRoom(c, 'p3', code);
  assert.equal(afterP3.status, 'playing');
  assert.equal(afterP3.players.length, 3);
  assert.equal(afterP3.pool, 30000);
  assert.equal(afterP3.startedAt, getNow());
  assert.equal(afterP3.feeShare, 2000);
  assert.equal(docs.get('hkm_wallets/p3').spent, 12000);

  // No longer in openRooms once playing
  assert.equal((await openRooms(c, 'host', getNow())).length, 0);
});

test('Firestore rules and indexes support public lobby listing, feeVersion 3 auto-start, and $1M entry cap', () => {
  const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  const indexes = JSON.parse(readFileSync(new URL('../firestore.indexes.json', import.meta.url), 'utf8'));
  assert.ok(rules.includes('targetPlayers'), 'rules must validate targetPlayers');
  assert.ok(rules.includes('1000000'), 'rules must allow entryFee up to 1000000');
  assert.ok(rules.includes("resource.data.status=='lobby'") || rules.includes("resource.data.status == 'lobby'"), 'rules must allow listing lobby rooms');
  assert.ok(rules.includes('6000'), 'rules must include v3 6000 room fee');
  const hasLobbyIndex = indexes.indexes.some(idx =>
    idx.collectionGroup === 'hkm_rooms' &&
    idx.fields.length === 2 &&
    idx.fields[0].fieldPath === 'status' &&
    idx.fields[1].fieldPath === 'createdAt'
  );
  assert.ok(hasLobbyIndex, 'firestore.indexes.json must index hkm_rooms(status, createdAt)');
});

test('MAX_HOSTED_ROOMS is 1: activeHostedRooms filters active hosted rooms and createRoom enforces cap', async () => {
  const {MAX_HOSTED_ROOMS, activeHostedRooms} = await import('../src/session-engine.js');
  assert.equal(MAX_HOSTED_ROOMS, 1);
  const {c, docs, setNow, getNow} = fakeRoomCloud({host: 2000000, p2: 2000000});
  const now = getNow();
  const sample = [
    {id: 'AA22BB33', hostUid: 'host', status: 'lobby', createdAt: now - 1000},
    {id: 'CC44DD55', hostUid: 'host', status: 'lobby', createdAt: now - 18*3600000}, // expired
    {id: 'EE66FF77', hostUid: 'host', status: 'finished', createdAt: now - 1000},
    {id: 'GG88HH99', hostUid: 'host', status: 'cancelled', createdAt: now - 1000},
    {id: 'JJ22KK33', hostUid: 'p2', status: 'playing', createdAt: now - 1000} // not host
  ];
  assert.deepEqual(activeHostedRooms(sample, 'host', now).map(r => r.id), ['AA22BB33']);

  const first = await createRoom(c, 'host', {topic: 'all', entryFee: 1000, targetPlayers: 2, code: 'AA22BB33'});
  assert.equal(first, 'AA22BB33');
  // Idempotent retry with same code succeeds
  assert.equal(await createRoom(c, 'host', {topic: 'all', entryFee: 1000, targetPlayers: 2, code: 'AA22BB33'}), 'AA22BB33');
  // Second concurrent room by same host is rejected
  await assert.rejects(() => createRoom(c, 'host', {topic: 'all', entryFee: 1000, targetPlayers: 2, code: 'CC44DD55'}), /room-limit-reached/);
  // Another player can still host their own room
  assert.equal(await createRoom(c, 'p2', {topic: 'all', entryFee: 1000, targetPlayers: 2, code: 'EE66FF77'}), 'EE66FF77');
  // After cancelling first room, host can open a new room
  docs.get('hkm_rooms/AA22BB33').status = 'cancelled';
  setNow(now + 2000);
  assert.equal(await createRoom(c, 'host', {topic: 'all', entryFee: 1000, targetPlayers: 2, code: 'CC44DD55'}), 'CC44DD55');
});

test('arcade close fix prevents dialog overlap, open() stays on home, and target buttons are enlarged +10%', () => {
  const rewardsCss = readFileSync(new URL('../rewards.css', import.meta.url), 'utf8');
  const mobileCss = readFileSync(new URL('../mobile.css', import.meta.url), 'utf8');
  const arcadeUi = readFileSync(new URL('../src/arcade-ui.js', import.meta.url), 'utf8');
  assert.ok(rewardsCss.includes('.arcade-dialog.arcade-playing[open]'), 'rewards.css must scope display:flex to [open]');
  assert.ok(!rewardsCss.includes('.arcade-dialog.arcade-playing{'), 'unscoped .arcade-dialog.arcade-playing must not remain');
  assert.ok(arcadeUi.includes("dialog.classList.remove('arcade-playing','arcade-finished')"), 'close event must clear playing classes');
  assert.ok(arcadeUi.includes('arcade-resume-button'), 'resume button must carry enlargement class');
  assert.ok(mobileCss.includes('.arcade-resume-button') && mobileCss.includes('[data-view=join] .primary'), 'mobile.css must enlarge resume, 我去開房, and 查看房間 buttons to 15.4px');
  const openFn = arcadeUi.slice(arcadeUi.indexOf('async function open()'));
  assert.ok(!openFn.includes('bindRun(next)'), 'open() must stay on arcade home instead of auto-entering game view');
});

test('arcade deduplicates refresh buttons, keeps home refresh on home, and hides 遊樂場首頁 on home only', () => {
  const arcadeUi = readFileSync(new URL('../src/arcade-ui.js', import.meta.url), 'utf8');
  assert.ok(!arcadeUi.includes("button('重新整理',()=>loadOpenRooms()"), 'join panel must not duplicate footer refresh button');
  assert.ok(!arcadeUi.includes("button('更新房間狀態',()=>operation('room-refresh'"), 'room view must not duplicate footer refresh button');
  assert.ok(arcadeUi.includes('async function refreshView()'), 'must define context-aware refreshView()');
  assert.ok(arcadeUi.includes('async function resumeChallenge()'), 'must separate resumeChallenge() from refreshView()');
  assert.ok(arcadeUi.includes("$('arcade-lobby').hidden=view==='home'"), 'must hide 遊樂場首頁 on landing page only');
  const refreshFn = arcadeUi.slice(arcadeUi.indexOf('async function refreshView()'), arcadeUi.indexOf('async function open()'));
  assert.ok(!refreshFn.includes('bindRun('), 'refreshView() must not directly call bindRun() on home');
});

test('MAX_JOINED_ROOMS is 1: player can host 1 room and join 1 other room concurrently, but cannot join a 2nd other room', async () => {
  const {MAX_JOINED_ROOMS, activeJoinedRooms} = await import('../src/session-engine.js');
  assert.equal(MAX_JOINED_ROOMS, 1);
  const {c, docs, setNow, getNow} = fakeRoomCloud({a: 2000000, b: 2000000, c3: 2000000});
  const now = getNow();
  const sample = [
    {id: 'AA22BB33', hostUid: 'a', players: ['a'], status: 'lobby', createdAt: now - 1000}, // own hosted room
    {id: 'BB22CC33', hostUid: 'b', players: ['b', 'a'], status: 'lobby', createdAt: now - 1000}, // active joined
    {id: 'CC22DD33', hostUid: 'c3', players: ['c3', 'a'], status: 'lobby', createdAt: now - 18*3600000}, // expired
    {id: 'DD22EE33', hostUid: 'c3', players: ['c3', 'a'], status: 'finished', createdAt: now - 1000}, // finished
    {id: 'EE22FF33', hostUid: 'c3', players: ['c3', 'a'], status: 'cancelled', createdAt: now - 1000} // cancelled
  ];
  assert.deepEqual(activeJoinedRooms(sample, 'a', now).map(r => r.id), ['BB22CC33']);

  // Player A hosts 1 room; B and C each host 1 room (target 3 so joining doesn't immediately finish)
  await createRoom(c, 'a', {topic: 'all', entryFee: 1000, targetPlayers: 3, code: 'AA22BB33'});
  await createRoom(c, 'b', {topic: 'all', entryFee: 1000, targetPlayers: 3, code: 'BB22CC33'});
  await createRoom(c, 'c3', {topic: 'all', entryFee: 1000, targetPlayers: 3, code: 'CC22DD33'});

  // Player A can still join B's room while hosting own room (1 hosted + 1 joined)
  const joinedB = await joinRoom(c, 'a', 'BB22CC33');
  assert.ok(joinedB.players.includes('a'));
  // Idempotent retry on B's room succeeds
  assert.ok((await joinRoom(c, 'a', 'BB22CC33')).players.includes('a'));
  // Joining a 2nd other player's room (C's room) is rejected
  await assert.rejects(() => joinRoom(c, 'a', 'CC22DD33'), /join-limit-reached/);

  // Once B's room finishes, Player A can join C's room
  docs.get('hkm_rooms/BB22CC33').status = 'finished';
  setNow(now + 2000);
  const joinedC = await joinRoom(c, 'a', 'CC22DD33');
  assert.ok(joinedC.players.includes('a'));

  // UI & error text wiring check
  const arcadeUi = readFileSync(new URL('../src/arcade-ui.js', import.meta.url), 'utf8');
  const cloudJs = readFileSync(new URL('../src/cloud.js', import.meta.url), 'utf8');
  assert.ok(arcadeUi.includes('MAX_JOINED_ROOMS') && arcadeUi.includes('activeJoinedRooms'), 'arcade-ui must render joined-room quota');
  assert.ok(cloudJs.includes('join-limit-reached'), 'cloud.js must provide friendly error text for join-limit-reached');
});

test('all room topics under questionOrderEdition 3 inject 2 distinct photo/spot-the-difference questions at Q4 and Q8 while keeping edition 2 unchanged', async () => {
  const {ROOM_ALL_PHOTO_SLOTS, TOPICS, sessionQid, sessionQuestion} = await import('../src/session-engine.js');
  assert.deepEqual(ROOM_ALL_PHOTO_SLOTS, [3, 7]);
  const regularTopics = TOPICS.filter(t => t.id !== 'photos').map(t => t.id);
  assert.equal(regularTopics.length, 8, 'all 8 non-photos room topics must be covered');
  for (const topic of regularTopics) {
    for (const seed of [1, 42, 99999]) {
      const v3Run = {kind: 'room', topic, seed, questionOrderEdition: 3};
      const v2Run = {kind: 'room', topic, seed, questionOrderEdition: 2};
      const q3 = sessionQuestion({...v3Run, index: 3});
      const q7 = sessionQuestion({...v3Run, index: 7});
      assert.ok(Array.isArray(q3?.choiceImages) && q3.choiceImages.length === 4, `${topic} Q4 must be a 4-image photo/spot-the-difference question`);
      assert.ok(Array.isArray(q7?.choiceImages) && q7.choiceImages.length === 4, `${topic} Q8 must be a 4-image photo/spot-the-difference question`);
      assert.notEqual(q3.id, q7.id, `${topic} Q4 and Q8 photo questions must be distinct`);
      for (const idx of [0, 1, 2, 4, 5, 6, 8, 9]) {
        assert.equal(sessionQid(v3Run, idx), sessionQid(v2Run, idx), `${topic} non-photo slot ${idx} stays regular`);
        assert.ok(!sessionQuestion({...v3Run, index: idx})?.choiceImages, `${topic} slot ${idx} is regular`);
      }
      assert.ok(!sessionQuestion({...v2Run, index: 3})?.choiceImages, `${topic} legacy edition 2 Q4 unchanged`);
    }
  }
  // Pure photos topic remains 10/10 photo questions under edition 3
  for (let idx = 0; idx < 10; idx++) {
    const q = sessionQuestion({kind: 'room', topic: 'photos', seed: 42, questionOrderEdition: 3, index: idx});
    assert.ok(Array.isArray(q?.choiceImages) && q.choiceImages.length === 4, `photos slot ${idx} stays photo question`);
  }
  const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  assert.ok(rules.includes('[1,2,3]'), 'rules must allow questionOrderEdition 3');
  assert.ok(rules.includes("r.kind=='room'?(r.get('questionOrderEdition',1)>=3&&r.index in [3,7]?additionalRoomQuestion(r,'photos'):"), 'rules must route Q4/Q8 of ALL room topics to photos pool');
});

test('arcade landing shows direct active room CTAs, roomView hides start when finished, and open() awaits refreshMyRooms', () => {
  const arcadeUi = readFileSync(new URL('../src/arcade-ui.js', import.meta.url), 'utf8');
  assert.ok(arcadeUi.includes('arcade-active-panel'), 'home() must render direct active/unclaimed cards');
  assert.ok(arcadeUi.includes('開始我的挑戰'), 'home() must provide 1-tap 開始我的挑戰 CTA');
  assert.ok(arcadeUi.includes('!room.scores[uid]?.finished'), 'roomView must hide start button after player already finished');
  assert.ok(arcadeUi.includes('await refreshMyRooms()'), 'open() must await refreshMyRooms() to prevent layout jump');
  assert.ok(arcadeUi.includes('sessionQuestion(value)?.choiceImages'), 'preloadRoomPhotos must preload choiceImages for 香港綜合 too');
});

test('arcade navigation & refresh controls live in sticky top toolbar and weekend copy omits removed cap phrase', () => {
  const arcadeUi = readFileSync(new URL('../src/arcade-ui.js', import.meta.url), 'utf8');
  const rewardsCss = readFileSync(new URL('../rewards.css', import.meta.url), 'utf8');
  assert.ok(arcadeUi.includes('<div class="arcade-top">') && arcadeUi.includes('<nav class="arcade-toolbar"'), 'controls must live in top sticky toolbar');
  assert.ok(!arcadeUi.includes('class="arcade-footer"'), 'bottom arcade-footer must be removed from dialog markup');
  assert.ok(arcadeUi.indexOf('id="arcade-lobby"') < arcadeUi.indexOf('id="arcade-content"'), '遊樂場首頁 must appear above main content');
  assert.ok(arcadeUi.indexOf('id="arcade-retry"') < arcadeUi.indexOf('id="arcade-content"'), '重新整理 must appear above main content');
  assert.ok(arcadeUi.includes("dialog.scrollTo({top:0,behavior:'instant'})"), 'view transitions must scroll dialog back to top');
  assert.ok(!arcadeUi.includes('獎金不設每場及每日上限'), 'weekend copy must omit removed cap phrase');
  assert.ok(rewardsCss.includes('.arcade-top{position:sticky;top:0;'), 'rewards.css must pin .arcade-top to top');
  assert.ok(rewardsCss.includes('.arcade-playing .arcade-top{position:static;'), 'playing mode must unpin .arcade-top so timer stays unobstructed');
});
