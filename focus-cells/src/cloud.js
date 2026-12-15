import { firebaseConfig, firebaseReady } from './config.js';
import { MODES, compareRecords, validNickname, nicknameKey, nicknameChangeStatus, formatCooldownDate, boardKey, isCurrentRun } from './game.js';
import { generateRoomCode, isValidRoomCode, cleanDuelName, makeDuelSeed, materializeDuelRoom, validDuelConfig, DUEL_TACTIC_IDS, DUEL_LOBBY_LIMIT, normalizeDuelLobbyList } from './duel.js';
import { sanitizeUnlockedShapes, sanitizeClearedModes, sanitizeStreak, unlockShapeInState } from './collection.js';
export { firebaseReady };
const FIREBASE_CDN = 'https://www.gstatic.com/firebasejs/12.5.0';
let firebaseApp, auth, db, fs, sdk, rtdb, rtdbSdk, rtdbPromise;
export let user = null;
export let profile = null;
export function isRegisteredUser(account = user) { return Boolean(account && !account.isAnonymous); }
export async function initCloud(onChange) {
  if (!firebaseReady) return;
  const [appSdk, authSdk, firestore] = await Promise.all([
    import(`${FIREBASE_CDN}/firebase-app.js`),
    import(`${FIREBASE_CDN}/firebase-auth.js`),
    import(`${FIREBASE_CDN}/firebase-firestore.js`)
  ]);
  sdk = authSdk;
  fs = firestore;
  firebaseApp = appSdk.initializeApp(firebaseConfig, 'focus-cells');
  auth = sdk.getAuth(firebaseApp);
  db = fs.getFirestore(firebaseApp);
  let authVersion = 0;
  sdk.onAuthStateChanged(auth, async current => {
    const version = ++authVersion;
    const registered = isRegisteredUser(current);
    user = registered ? current : null;
    profile = null;
    try {
      const loaded = registered ? (await fs.getDoc(fs.doc(db, 'fc_profiles', current.uid))).data() || null : null;
      if (version !== authVersion) return;
      profile = loaded;
      await onChange(user, profile);
    } catch (error) { if (version === authVersion) onChange(user, null, error); }
  });
}
function requireCloud() { if (!auth || !db) throw new Error('雲端服務尚未連線。請確認網路後重新整理，再嘗試登入。'); }
export async function googleLogin() { requireCloud(); await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider()); }
export async function emailLogin(email, password, signup) {
  requireCloud();
  if (signup) await sdk.createUserWithEmailAndPassword(auth, email, password);
  else await sdk.signInWithEmailAndPassword(auth, email, password);
}
export async function logout() { requireCloud(); await sdk.signOut(auth); }
export async function resetPassword(email) { requireCloud(); await sdk.sendPasswordResetEmail(auth, email); }
export async function refreshProfile() {
  if (!db || !user) return profile;
  const uid = user.uid;
  const loaded = (await fs.getDoc(fs.doc(db, 'fc_profiles', uid))).data() || null;
  if (user?.uid === uid) profile = loaded;
  return profile;
}
export async function checkNickname(nickname) {
  requireCloud();
  if (!validNickname(nickname.trim())) return false;
  const claim = await fs.getDoc(fs.doc(db, 'fc_names', nicknameKey(nickname)));
  return !claim.exists() || claim.data().uid === user?.uid;
}
export async function setNickname(value) {
  requireCloud();
  const nickname = value.trim();
  if (!validNickname(nickname)) throw new Error('此暱稱無法使用，請調整後再試。');
  if (!user) throw new Error('請先登入。');
  const uid = user.uid;
  const key = nicknameKey(nickname);
  const playerRef = fs.doc(db, 'fc_profiles', uid);
  const claimRef = fs.doc(db, 'fc_names', key);
  let changed = false;
  await fs.runTransaction(db, async transaction => {
    const [player, claim] = await Promise.all([transaction.get(playerRef), transaction.get(claimRef)]);
    const current = player.data() || {};
    const isInitial = !player.exists() || !current.nicknameKey;
    if (!isInitial && current.nickname === nickname && current.nicknameKey === key) return;
    if (!isInitial) {
      const status = nicknameChangeStatus(current);
      if (!status.canChange) {
        if (user?.uid === uid) profile = current;
        throw new Error(`遊戲暱稱每 3 個月（90 天）可更改一次，下次可更改日期為 ${formatCooldownDate(status.nextChangeAt)}（尚餘 ${status.remainingDays} 天）。`);
      }
    }
    if (claim.exists() && claim.data().uid !== uid) throw new Error('此暱稱已有人使用，請選擇其他暱稱。');
    let previousRef = null;
    let previous = null;
    if (current.nicknameKey && current.nicknameKey !== key) {
      previousRef = fs.doc(db, 'fc_names', current.nicknameKey);
      previous = await transaction.get(previousRef);
    }
    const refs = [...new Set(current.boards || [])].map(board => fs.doc(db, 'fc_boards', board, 'records', uid));
    const records = await Promise.all(refs.map(ref => transaction.get(ref)));
    transaction.set(claimRef, { uid, nickname });
    transaction.set(playerRef, { nickname, nicknameKey: key, nicknameChangedAt: fs.serverTimestamp() }, { merge: true });
    if (previous?.exists() && previous.data().uid === uid) transaction.delete(previousRef);
    records.forEach((record, index) => {
      if (record.exists()) transaction.update(refs[index], { nickname, updatedAt: fs.serverTimestamp() });
    });
    changed = true;
  });
  if (user?.uid === uid) {
    const fresh = (await fs.getDoc(playerRef)).data() || null;
    profile = fresh && changed && !fresh.nicknameChangedAt ? { ...fresh, nicknameChangedAt: Date.now() } : fresh;
  }
}
export async function submitRun(run) {
  requireCloud();
  if (!user || !profile?.nicknameKey) throw new Error('請先登入並設定暱稱。');
  if (!isCurrentRun(run)) throw new Error('此紀錄不屬於目前賽制，請重新挑戰。');
  const uid = user.uid;
  const minimum = { order: 3000, extreme: 2000, pair: 500, snake: 2000, snake_hard: 2000, chroma_single: 2000, chroma_cycle: 2000, memory_fog: 2000, blink: 2000, anomaly: 2000, blitz: 3000, peak: 2000, fuse: 3000 }[run.mode];
  if (run.rawMs < minimum) throw new Error('本局耗時未通過排行榜檢查，無法上榜。你可以再玩一局或分享戰績圖。');
  const board = boardKey(run.mode, run.daily);
  const playerRef = fs.doc(db, 'fc_profiles', uid);
  const bestRef = fs.doc(db, 'fc_boards', board, 'records', uid);
  await fs.runTransaction(db, async transaction => {
    const [player, best] = await Promise.all([transaction.get(playerRef), transaction.get(bestRef)]);
    const current = player.data() || {};
    const history = [...(Array.isArray(current.history) ? current.history : []).filter(item => isCurrentRun(item) && item.id !== run.id), run].sort((a, b) => a.achievedAt - b.achievedAt).slice(-30);
    const bestRuns = Object.fromEntries(Object.entries(current.best || {}).filter(([key, item]) => isCurrentRun(item) && key === boardKey(item.mode, item.daily)));
    if (!best.exists() || compareRecords(run, best.data()) < 0) {
      transaction.set(bestRef, { ...run, nickname: current.nickname, uid: uid, updatedAt: fs.serverTimestamp() });
      bestRuns[board] = run;
    }
    const dailyKeys = Object.keys(bestRuns).filter(key => key.startsWith('daily_')).sort();
    const maxDaily = 200 - Object.keys(MODES).length;
    for (const key of dailyKeys.slice(0, -maxDaily)) delete bestRuns[key];
    const boards = Object.keys(bestRuns);

    transaction.set(playerRef, { history, best: bestRuns, boards }, { merge: true });
  });
  if (user?.uid === uid) profile = (await fs.getDoc(playerRef)).data();
}
export async function syncCollection({ coins = 0, clearedModes = [], streak = null } = {}) {
  if (!db || !user || !profile?.nicknameKey) return;
  const uid = user.uid;
  const playerRef = fs.doc(db, 'fc_profiles', uid);
  const safeCoins = Number.isInteger(coins) && coins >= 0 ? Math.min(1000000, coins) : 0;
  const payload = {
    coins: safeCoins,
    clearedModes: sanitizeClearedModes(clearedModes),
    streak: sanitizeStreak(streak)
  };
  await fs.setDoc(playerRef, payload, { merge: true });
  if (user?.uid === uid && profile) profile = { ...profile, ...payload };
}
export async function unlockShape(shapeId, { coins = 0, clearedModes = [], streak = null } = {}) {
  requireCloud();
  if (!user) throw new Error('請先登入帳號後再解鎖卡通盤面。');
  if (!profile?.nicknameKey) throw new Error('請先完成遊戲暱稱設定後再解鎖卡通盤面。');
  const uid = user.uid;
  const playerRef = fs.doc(db, 'fc_profiles', uid);
  let result = null;
  await fs.runTransaction(db, async transaction => {
    const snap = await transaction.get(playerRef);
    if (!snap.exists() || !snap.data()?.nicknameKey) throw new Error('請先完成遊戲暱稱設定後再解鎖卡通盤面。');
    const current = snap.data();
    const cloudCoins = Number.isInteger(current.coins) && current.coins >= 0 ? current.coins : 0;
    const localCoins = Number.isInteger(coins) && coins >= 0 ? coins : 0;
    const working = {
      coins: Math.min(1000000, Math.max(cloudCoins, localCoins)),
      unlockedShapes: sanitizeUnlockedShapes(current.unlockedShapes)
    };
    const res = unlockShapeInState(working, shapeId);
    if (!res.ok) {
      if (res.reason === 'already_unlocked') {
        result = { ok: true, alreadyUnlocked: true, coins: working.coins, unlockedShapes: working.unlockedShapes };
        return;
      }
      throw new Error(res.reason === 'insufficient_coins' ? `專注幣不足，還差 ${res.needed} 專注幣。` : '此盤面無需解鎖。');
    }
    const payload = {
      coins: working.coins,
      unlockedShapes: working.unlockedShapes,
      clearedModes: sanitizeClearedModes([...(current.clearedModes || []), ...(clearedModes || [])]),
      streak: sanitizeStreak(streak || current.streak)
    };
    transaction.set(playerRef, payload, { merge: true });
    result = { ok: true, alreadyUnlocked: false, ...payload };
  });
  if (user?.uid === uid && result) {
    profile = { ...(profile || {}), ...result };
  }
  return result;
}
export async function leaderboard(mode, daily = null) {
  if (!db) { if (firebaseReady) throw new Error('排行榜尚未連線。請確認網路後重新整理，再嘗試開啟排行榜。'); return null; }
  const board = boardKey(mode, daily);
  const query = fs.query(fs.collection(db, 'fc_boards', board, 'records'), fs.orderBy('totalCs'), fs.orderBy('mistakes'), fs.orderBy('achievedAt'), fs.limit(50));
  const snapshot = await fs.getDocs(query);
  return snapshot.docs.map(doc => doc.data());
}
export async function rankFor(run) {
  requireCloud();
  const board = boardKey(run.mode, run.daily);
  const records = fs.collection(db, 'fc_boards', board, 'records');
  const count = async constraints => (await fs.getCountFromServer(fs.query(records, ...constraints))).data().count;
  const [faster, fewerMistakes, earlier, population] = await Promise.all([
    count([fs.where('totalCs', '<', run.totalCs)]),
    count([fs.where('totalCs', '==', run.totalCs), fs.where('mistakes', '<', run.mistakes)]),
    count([fs.where('totalCs', '==', run.totalCs), fs.where('mistakes', '==', run.mistakes), fs.where('achievedAt', '<', run.achievedAt)]),
    count([])
  ]);
  let ahead = faster + fewerMistakes + earlier;
  let total = population + 1;
  if (user) {
    const own = await fs.getDoc(fs.doc(records, user.uid));
    if (own.exists()) { if (compareRecords(own.data(), run) < 0) ahead--; total--; }
  }
  return { rank: ahead + 1, percentile: Math.round((1 - ahead / Math.max(total, 1)) * 100), population };
}
export async function ensureDuelAuth() {
  requireCloud();
  if (auth.currentUser) return auth.currentUser;
  try {
    const credential = await sdk.signInAnonymously(auth);
    return credential.user;
  } catch (error) {
    if (error?.code === 'auth/operation-not-allowed' || error?.code === 'auth/admin-restricted-operation') {
      throw new Error('匿名對戰尚未在 Firebase 啟用。請於 Firebase Console 開啟 Anonymous 登入，或先使用 Google／Email 登入後再對戰。');
    }
    throw error;
  }
}
async function ensureRtdb() {
  requireCloud();
  if (rtdb && rtdbSdk) return;
  if (!firebaseConfig.databaseURL || !firebaseApp) {
    throw new Error('即時對戰伺服器尚未設定，請確認 Realtime Database 連線。');
  }
  if (!rtdbPromise) {
    rtdbPromise = import(`${FIREBASE_CDN}/firebase-database.js`).then(database => {
      rtdbSdk = database;
      rtdb = rtdbSdk.getDatabase(firebaseApp, firebaseConfig.databaseURL);
    }).catch(error => {
      rtdbPromise = null;
      throw error;
    });
  }
  await rtdbPromise;
}
export function preloadDuel() {
  if (firebaseReady && firebaseApp && firebaseConfig.databaseURL && !rtdb) {
    ensureRtdb().catch(() => {});
  }
}
function requireRtdb() {
  requireCloud();
  if (!rtdb || !rtdbSdk) throw new Error('即時對戰伺服器尚未設定，請確認 Realtime Database 連線。');
}
function isExpiredRtdbRoom(data) {
  if (!data) return true;
  if (data.status === 'finished' || data.forfeitBy) return true;
  const updatedMs = typeof data.updatedAt === 'number' ? data.updatedAt : 0;
  return updatedMs > 0 && Date.now() - updatedMs > 2 * 60 * 60 * 1000;
}
function removeLobbyEntry(code) {
  if (!rtdb || !rtdbSdk || !code) return Promise.resolve();
  return rtdbSdk.remove(rtdbSdk.ref(rtdb, `fc_duel_lobby/${code}`)).catch(() => {});
}
export async function createDuelRoom({ variant = 'order', winMode = 'majority', shape = 'butterfly', hostName = '', tacticsEnabled = true, isPublic = true } = {}) {
  await ensureRtdb();
  if (!validDuelConfig({ variant, winMode, shape })) throw new Error('對戰設定無效，請重新選擇。');
  const current = await ensureDuelAuth();
  const uid = current.uid;
  const displayName = cleanDuelName(hostName || profile?.nickname, '藍方玩家');
  const publicRoom = Boolean(isPublic);
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generateRoomCode();
    const roomRef = rtdbSdk.ref(rtdb, `fc_duels/${code}`);
    const snap = await rtdbSdk.get(roomRef);
    if (snap.exists() && !isExpiredRtdbRoom(snap.val())) continue;
    const seed = makeDuelSeed(code, 1);
    try {
      await rtdbSdk.set(roomRef, {
        code,
        status: 'waiting',
        variant,
        winMode,
        shape,
        seed,
        round: 1,
        hostUid: uid,
        hostName: displayName,
        rematchA: false,
        rematchB: false,
        tacticsEnabled: Boolean(tacticsEnabled),
        isPublic: publicRoom,
        createdAt: rtdbSdk.serverTimestamp(),
        updatedAt: rtdbSdk.serverTimestamp()
      });
      if (publicRoom) {
        const lobbyRef = rtdbSdk.ref(rtdb, `fc_duel_lobby/${code}`);
        await rtdbSdk.set(lobbyRef, {
          code,
          hostUid: uid,
          hostName: displayName,
          shape,
          variant,
          winMode,
          tacticsEnabled: Boolean(tacticsEnabled),
          createdAt: rtdbSdk.serverTimestamp()
        }).catch(() => {});
        rtdbSdk.onDisconnect(lobbyRef).remove().catch(() => {});
      } else {
        removeLobbyEntry(code);
      }
      return { code, role: 'A', uid };
    } catch (error) {
      const msg = `${error?.code || ''} ${error?.message || ''}`;
      if (/PERMISSION_DENIED|permission_denied/i.test(msg)) continue;
      throw error;
    }
  }
  throw new Error('目前房間較擁擠，請再試一次。');
}
export async function joinDuelRoom({ code, guestName = '' }) {
  await ensureRtdb();
  if (!isValidRoomCode(code)) throw new Error('請輸入正確的 5 位數房間碼。');
  const current = await ensureDuelAuth();
  const uid = current.uid;
  const displayName = cleanDuelName(guestName || profile?.nickname, '粉方玩家');
  const roomRef = rtdbSdk.ref(rtdb, `fc_duels/${code}`);
  const snap = await rtdbSdk.get(roomRef);
  if (!snap.exists()) {
    removeLobbyEntry(code);
    throw new Error('找不到此 5 位數房間碼，請確認房號是否正確。');
  }
  const currentData = snap.val();
  if (currentData.hostUid === uid && currentData.status !== 'finished' && !currentData.forfeitBy) {
    return { code, role: 'A', uid, rejoined: true };
  }
  if (currentData.guestUid === uid && currentData.status !== 'finished' && !currentData.forfeitBy) {
    return { code, role: 'B', uid, rejoined: true };
  }
  if (currentData.status !== 'waiting' || currentData.guestUid || currentData.forfeitBy) {
    removeLobbyEntry(code);
    throw new Error('這個房間已經滿員或對戰已結束。');
  }
  try {
    // Atomic server-side first-joiner-wins enforced by RTDB .write rule
    // (avoids RTDB runTransaction aborting on initial null local cache).
    await rtdbSdk.update(roomRef, {
      guestUid: uid,
      guestName: displayName,
      status: 'countdown',
      updatedAt: rtdbSdk.serverTimestamp()
    });
  } catch (error) {
    const msg = `${error?.code || ''} ${error?.message || ''}`;
    if (/PERMISSION_DENIED|permission_denied/i.test(msg)) {
      removeLobbyEntry(code);
      throw new Error('這個房間已經滿員或對戰已結束。');
    }
    throw error;
  }
  removeLobbyEntry(code);
  return { code, role: 'B', uid, rejoined: false };
}
export function subscribeDuelLobby(onUpdate, onError) {
  let disposed = false;
  let unsub = null;
  (async () => {
    try {
      await ensureRtdb();
      const current = await ensureDuelAuth();
      if (disposed) return;
      const lobbyQuery = rtdbSdk.query(
        rtdbSdk.ref(rtdb, 'fc_duel_lobby'),
        rtdbSdk.orderByChild('createdAt'),
        rtdbSdk.limitToLast(DUEL_LOBBY_LIMIT)
      );
      unsub = rtdbSdk.onValue(lobbyQuery, snap => {
        if (disposed) return;
        const list = normalizeDuelLobbyList(snap.exists() ? snap.val() : null);
        onUpdate(list, current?.uid || null);
      }, error => {
        if (!disposed && onError) onError(error);
      });
    } catch (error) {
      if (!disposed && onError) onError(error);
    }
  })();
  return () => {
    disposed = true;
    try { unsub?.(); } catch { /* ignore */ }
    unsub = null;
  };
}
export function subscribeDuelRoom(code, role, onUpdate, onError) {
  requireRtdb();
  const roomRef = rtdbSdk.ref(rtdb, `fc_duels/${code}`);
  const forfeitRef = rtdbSdk.ref(rtdb, `fc_duels/${code}/forfeitBy`);
  const lobbyRef = rtdbSdk.ref(rtdb, `fc_duel_lobby/${code}`);
  let disconnectArmed = false;
  let lobbyDisconnectArmed = false;
  const syncDisconnect = (active, waitingPublic) => {
    if (active && !disconnectArmed) {
      disconnectArmed = true;
      rtdbSdk.onDisconnect(forfeitRef).set(role).catch(() => {});
    } else if (!active && disconnectArmed) {
      disconnectArmed = false;
      rtdbSdk.onDisconnect(forfeitRef).cancel().catch(() => {});
    }
    if (role === 'A') {
      if (waitingPublic && !lobbyDisconnectArmed) {
        lobbyDisconnectArmed = true;
        rtdbSdk.onDisconnect(lobbyRef).remove().catch(() => {});
      } else if (!waitingPublic && lobbyDisconnectArmed) {
        lobbyDisconnectArmed = false;
        rtdbSdk.onDisconnect(lobbyRef).cancel().catch(() => {});
        removeLobbyEntry(code);
      }
    }
  };
  const unsubscribe = rtdbSdk.onValue(roomRef, snap => {
    const raw = snap.exists() ? snap.val() : null;
    const room = materializeDuelRoom(raw);
    const active = Boolean(room && ['waiting', 'countdown', 'playing'].includes(room.status));
    const waitingPublic = Boolean(room && room.status === 'waiting' && room.isPublic !== false);
    syncDisconnect(active, waitingPublic);
    onUpdate(room);
  }, error => {
    if (onError) onError(error);
  });
  return () => {
    syncDisconnect(false, false);
    unsubscribe();
  };
}
export async function beginDuelPlay(code, round) {
  requireRtdb();
  const roomRef = rtdbSdk.ref(rtdb, `fc_duels/${code}`);
  const snap = await rtdbSdk.get(roomRef);
  if (!snap.exists()) return;
  const data = snap.val();
  if (data.round !== round || data.status !== 'countdown') return;
  await rtdbSdk.update(roomRef, {
    status: 'playing',
    startedAt: Date.now(),
    updatedAt: rtdbSdk.serverTimestamp()
  });
}
export async function claimDuelCell({ code, round, step, cellIndex, role }) {
  requireRtdb();
  const claimRef = rtdbSdk.ref(rtdb, `fc_duels/${code}/claims/r${round}/${step}`);
  try {
    // Single write-once WebSocket message: first writer wins atomically via RTDB !data.exists() rule.
    await rtdbSdk.set(claimRef, {
      cell: cellIndex,
      by: role,
      at: rtdbSdk.serverTimestamp()
    });
    return { ok: true };
  } catch (error) {
    const msg = `${error?.code || ''} ${error?.message || ''}`;
    if (/PERMISSION_DENIED|permission_denied/i.test(msg)) {
      return { ok: false, reason: 'stale' };
    }
    throw error;
  }
}
export async function castDuelTactic({ code, round, role, tacticId, step, salt = '', targetCell = null }) {
  requireRtdb();
  if (!DUEL_TACTIC_IDS.includes(tacticId)) throw new Error('無效的錦囊類型。');
  if (role !== 'A' && role !== 'B') throw new Error('無效的玩家身分。');
  const safeStep = Math.max(1, Math.min(60, Math.floor(Number(step) || 1)));
  const tacticRef = rtdbSdk.ref(rtdb, `fc_duels/${code}/tactics/r${round}/${role}_${tacticId}`);
  const payload = {
    id: tacticId,
    by: role,
    step: safeStep,
    at: rtdbSdk.serverTimestamp()
  };
  if (typeof salt === 'string' && salt.length >= 1 && salt.length <= 32) payload.salt = salt;
  if (Number.isInteger(targetCell) && targetCell >= 0 && targetCell < 60) payload.targetCell = targetCell;
  try {
    await rtdbSdk.set(tacticRef, payload);
    return { ok: true };
  } catch (error) {
    const msg = `${error?.code || ''} ${error?.message || ''}`;
    if (/PERMISSION_DENIED|permission_denied/i.test(msg)) {
      return { ok: false, reason: 'used' };
    }
    throw error;
  }
}
export async function markDuelFinished(code, round = null) {
  if (!rtdb || !rtdbSdk || !code) return;
  try {
    const roomRef = rtdbSdk.ref(rtdb, `fc_duels/${code}`);
    if (round !== null) {
      const snap = await rtdbSdk.get(roomRef);
      if (!snap.exists()) return;
      const data = snap.val();
      if (data.round !== round || data.status !== 'playing') return;
    }
    await rtdbSdk.update(roomRef, {
      status: 'finished',
      updatedAt: rtdbSdk.serverTimestamp()
    });
  } catch { /* Best-effort status marker for room reuse. */ }
}
export async function requestDuelRematch(code, role) {
  requireRtdb();
  const roomRef = rtdbSdk.ref(rtdb, `fc_duels/${code}`);
  const snap = await rtdbSdk.get(roomRef);
  if (!snap.exists()) throw new Error('房間已不存在。');
  const data = snap.val();
  if (!data.guestUid || data.forfeitBy) return { reset: false };
  const opponentReady = role === 'A' ? Boolean(data.rematchB) : Boolean(data.rematchA);
  if (opponentReady) {
    const nextRound = (data.round || 1) + 1;
    await rtdbSdk.update(roomRef, {
      status: 'countdown',
      round: nextRound,
      seed: makeDuelSeed(code, nextRound),
      rematchA: false,
      rematchB: false,
      startedAt: null,
      forfeitBy: null,
      updatedAt: rtdbSdk.serverTimestamp()
    });
    return { reset: true, round: nextRound };
  }
  const field = role === 'A' ? 'rematchA' : 'rematchB';
  if (data[field]) return { reset: false };
  await rtdbSdk.update(roomRef, { [field]: true, updatedAt: rtdbSdk.serverTimestamp() });
  return { reset: false };
}
export async function leaveDuelRoom(code, role) {
  if (!rtdb || !rtdbSdk || !code) return;
  const roomRef = rtdbSdk.ref(rtdb, `fc_duels/${code}`);
  const lobbyRef = rtdbSdk.ref(rtdb, `fc_duel_lobby/${code}`);
  try {
    await rtdbSdk.onDisconnect(rtdbSdk.ref(rtdb, `fc_duels/${code}/forfeitBy`)).cancel();
    await rtdbSdk.onDisconnect(lobbyRef).cancel().catch(() => {});
    await removeLobbyEntry(code);
    const snap = await rtdbSdk.get(roomRef);
    if (!snap.exists()) return;
    const room = materializeDuelRoom(snap.val());
    if (!room || room.status === 'finished') return;
    await rtdbSdk.update(roomRef, {
      forfeitBy: role,
      status: 'finished',
      updatedAt: rtdbSdk.serverTimestamp()
    });
  } catch { /* Best-effort cleanup on room exit. */ }
}
export function cloudError(error) {
  const messages = {
    'auth/popup-closed-by-user': '登入視窗已關閉。請再次選擇登入，並完成視窗中的步驟。',
    'auth/popup-blocked': '瀏覽器擋住了登入視窗。請允許此網站開啟彈出式視窗，再嘗試登入。',
    'auth/network-request-failed': '登入連線失敗。請確認網路後再試一次。',
    'auth/too-many-requests': '嘗試次數過多，請稍候再試。',
    'failed-precondition': '排行榜尚未就緒，請稍後重新載入。你仍可繼續遊玩。',
    'resource-exhausted': '雲端服務已達使用上限，請稍後再試。你仍可繼續遊玩。',
    'auth/unauthorized-domain': '此網站尚未獲准使用帳號登入。請聯絡遊戲管理員新增授權網域，你仍可先以訪客遊玩。',
    'auth/invalid-credential': '電子郵件或密碼不正確，請檢查輸入內容，或使用「忘記密碼」。',
    'auth/email-already-in-use': '此電子郵件已註冊，請使用「使用電子郵件登入」，或選擇「忘記密碼」。',
    'auth/weak-password': '請使用至少 6 個字元的密碼。',
    'auth/invalid-email': '請輸入完整的電子郵件地址，例如 name@example.com。',
    'auth/operation-not-allowed': '此登入方式尚未啟用。可嘗試其他登入方式，或先以訪客遊玩。',
    'permission-denied': '雲端資料存取被拒絕。請稍後重試。若持續發生，請聯絡遊戲管理員。',
    'unavailable': '雲端暫時無法連線。請確認網路後重試，你仍可繼續遊玩。'
  };
  if (/dynamically imported|Failed to fetch|Load failed/i.test(error.message || '')) return '雲端服務無法連線。請確認網路後重新整理，你仍可先以訪客遊玩。';
  return messages[error.code] || (error.code ? '操作未完成，請稍後重試。若持續發生，請聯絡遊戲管理員。' : error.message) || '操作未完成，請稍後再試一次。';
}
