import { firebaseConfig, firebaseReady } from './config.js';
import { MODES, compareRecords, validNickname, nicknameKey, boardKey, isCurrentRun } from './game.js';
export { firebaseReady };
let auth, db, fs, sdk;
export let user = null;
export let profile = null;
export async function initCloud(onChange) {
  if (!firebaseReady) return;
  const base = 'https://www.gstatic.com/firebasejs/12.5.0';
  const [appSdk, authSdk, firestore] = await Promise.all([
    import(`${base}/firebase-app.js`), import(`${base}/firebase-auth.js`), import(`${base}/firebase-firestore.js`)
  ]);
  sdk = authSdk;
  fs = firestore;
  const app = appSdk.initializeApp(firebaseConfig, 'focus-cells');
  auth = sdk.getAuth(app);
  db = fs.getFirestore(app);
  let authVersion = 0;
  sdk.onAuthStateChanged(auth, async current => {
    const version = ++authVersion;
    user = current;
    profile = null;
    try {
      const loaded = current ? (await fs.getDoc(fs.doc(db, 'fc_profiles', current.uid))).data() || null : null;
      if (version !== authVersion) return;
      profile = loaded;
      await onChange(current, profile);
    } catch (error) { if (version === authVersion) onChange(current, null, error); }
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
  await fs.runTransaction(db, async transaction => {
    const [player, claim] = await Promise.all([transaction.get(playerRef), transaction.get(claimRef)]);
    if (claim.exists() && claim.data().uid !== uid) throw new Error('此暱稱已有人使用，請選擇其他暱稱。');
    const current = player.data() || {};
    let previousRef = null;
    let previous = null;
    if (current.nicknameKey && current.nicknameKey !== key) {
      previousRef = fs.doc(db, 'fc_names', current.nicknameKey);
      previous = await transaction.get(previousRef);
    }
    const refs = [...new Set(current.boards || [])].map(board => fs.doc(db, 'fc_boards', board, 'records', uid));
    const records = await Promise.all(refs.map(ref => transaction.get(ref)));
    transaction.set(claimRef, { uid, nickname });
    transaction.set(playerRef, { nickname, nicknameKey: key }, { merge: true });
    if (previous?.exists() && previous.data().uid === uid) transaction.delete(previousRef);
    records.forEach((record, index) => {
      if (record.exists()) transaction.update(refs[index], { nickname, updatedAt: fs.serverTimestamp() });
    });
  });
  if (user?.uid === uid) profile = (await fs.getDoc(playerRef)).data();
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
