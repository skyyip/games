import { firebaseConfig, firebaseReady } from './config.js';
import { compareRecords, validNickname } from './game.js';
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
  sdk.onAuthStateChanged(auth, async current => {
    user = current;
    profile = null;
    try {
      if (user) profile = (await fs.getDoc(fs.doc(db, 'fc_profiles', user.uid))).data() || null;
      await onChange(user, profile);
    } catch (error) { onChange(user, null, error); }
  });
}
function requireCloud() { if (!auth || !db) throw new Error('Firebase 尚未連線，請確認專案設定及網路。'); }
export async function googleLogin() { requireCloud(); await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider()); }
export async function emailLogin(email, password, signup) {
  requireCloud();
  if (signup) await sdk.createUserWithEmailAndPassword(auth, email, password);
  else await sdk.signInWithEmailAndPassword(auth, email, password);
}
export async function logout() { requireCloud(); await sdk.signOut(auth); }
export async function resetPassword(email) { requireCloud(); await sdk.sendPasswordResetEmail(auth, email); }
export async function setNickname(nickname) {
  requireCloud();
  if (!validNickname(nickname)) throw new Error('暱稱需為 3–16 個中英文字、數字或底線，並避免不雅用語。');
  if (!user) throw new Error('請先登入。');
  const batch = fs.writeBatch(db);
  const ref = fs.doc(db, 'fc_profiles', user.uid);
  batch.set(ref, { nickname }, { merge: true });
  // The board stores each UID once. Renaming updates its existing public records.
  const boards = profile?.boards || [];
  for (const board of boards) batch.update(fs.doc(db, 'fc_boards', board, 'records', user.uid), { nickname, updatedAt: fs.serverTimestamp() });
  await batch.commit();
  profile = { ...profile, nickname };
}
export async function submitRun(run) {
  requireCloud();
  if (!user || !profile?.nickname) throw new Error('請先登入並設定暱稱。');
  const minimum = { order: 3000, extreme: 2000, pair: 500 }[run.mode];
  if (run.rawMs < minimum) throw new Error('此局耗時低於合理範圍，已保留本機紀錄，無法提交世界榜。');
  const board = run.daily ? `daily_${run.daily}_${run.mode}` : run.mode;
  const playerRef = fs.doc(db, 'fc_profiles', user.uid);
  const bestRef = fs.doc(db, 'fc_boards', board, 'records', user.uid);
  await fs.runTransaction(db, async transaction => {
    const [player, best] = await Promise.all([transaction.get(playerRef), transaction.get(bestRef)]);
    const current = player.data() || {};
    const history = [...(current.history || []).filter(item => item.id !== run.id), run].sort((a, b) => a.achievedAt - b.achievedAt).slice(-30);
    const bestRuns = { ...(current.best || {}) };
    if (!best.exists() || compareRecords(run, best.data()) < 0) {
      transaction.set(bestRef, { ...run, nickname: current.nickname, uid: user.uid, updatedAt: fs.serverTimestamp() });
      bestRuns[board] = run;
    }
    const dailyKeys = Object.keys(bestRuns).filter(key => key.startsWith('daily_')).sort();
    for (const key of dailyKeys.slice(0, -197)) delete bestRuns[key];
    const boards = Object.keys(bestRuns);

    transaction.set(playerRef, { history, best: bestRuns, boards }, { merge: true });
  });
  profile = (await fs.getDoc(playerRef)).data();
}
export async function leaderboard(mode, daily = null) {
  if (!db) { if (firebaseReady) throw new Error('Firebase 尚未連線，請確認網路及專案設定後重新整理。'); return null; }
  const board = daily ? `daily_${daily}_${mode}` : mode;
  const query = fs.query(fs.collection(db, 'fc_boards', board, 'records'), fs.orderBy('totalCs'), fs.orderBy('mistakes'), fs.orderBy('achievedAt'), fs.limit(50));
  const snapshot = await fs.getDocs(query);
  return snapshot.docs.map(doc => doc.data());
}
export async function rankFor(run) {
  requireCloud();
  const board = run.daily ? `daily_${run.daily}_${run.mode}` : run.mode;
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
    'auth/popup-closed-by-user': '登入視窗已關閉，可再次嘗試。',
    'auth/unauthorized-domain': '此網域尚未加入 Firebase Authentication 的授權網域。',
    'auth/invalid-credential': '電郵或密碼不正確。',
    'auth/email-already-in-use': '此電郵已註冊，請選擇登入。',
    'auth/weak-password': '請使用至少 6 個字元的密碼。',
    'auth/invalid-email': '請輸入有效電郵。',
    'auth/operation-not-allowed': '請在 Firebase Console 啟用這個登入方式。',
    'permission-denied': '雲端存取被拒絕，請確認 FocusCells Firestore Rules 已部署。',
    'unavailable': '雲端暫時無法連線，本機遊戲仍可使用。'
  };
  if (/dynamically imported|Failed to fetch|Load failed/i.test(error.message || '')) return 'Firebase 無法連線，請確認網路後重新整理。遊戲與本機紀錄仍可使用。';
  return messages[error.code] || error.message || '連線暫時失敗，請稍後重試。';
}
