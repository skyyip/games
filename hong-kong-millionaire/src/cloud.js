import {claimDailyRound,settleDailyRound,latestDailyRun} from './daily-cloud.js';
import {activeRunId,dailyRunId,bestDailyResults} from './daily-rounds.js';
import {nextNameChange} from './name-policy.js';
import {sessionClock} from './session-clock.js';
import {readServer} from './cloud-read.js';
export const sessionNow=()=>sessionClock.now(),sessionSafeNow=()=>sessionClock.lowerBound();
import {COLLECTIONS} from './schema.js';
import {NEW_CHECKPOINT_KINDS,CHECKPOINT_KINDS,checkpointPending} from './checkpoint-bonus.js';
import {answerWithCheckpoint,finishCheckpoint,checkpointClock as readCheckpointClock} from './checkpoint-cloud.js';
import {normalizeRun,transitionPatch} from './cloud-transition.js';
export {normalizeRun} from './cloud-transition.js';
import {FIREBASE_CONFIG} from './firebase-settings.js';
import {terminal,hkDay,seasonForDay,remaining} from './game.js';
import {prepareGooglePopup} from '../../beat-bad-luck/src/google-popup.js';
export const configured=!!FIREBASE_CONFIG?.projectId;
let authPromise,dbPromise,authSDK;
export function prepareAuth(){if(!configured)return Promise.reject(Error('not-configured'));return authPromise??=(async()=>{try{const [app,a]=await Promise.all([import('firebase/app'),import('firebase/auth')]);const instance=app.initializeApp(FIREBASE_CONFIG,'hk-millionaire'),auth=a.getAuth(instance);if(globalThis.HK_MILLIONAIRE_EMULATORS)a.connectAuthEmulator(auth,'http://127.0.0.1:9097',{disableWarnings:true});await a.setPersistence(auth,a.browserLocalPersistence);authSDK={...a,app:instance,auth,firebaseVersion:app.SDK_VERSION};return authSDK;}catch(e){authPromise=null;throw e;}})();}
async function database(){return dbPromise??=(async()=>{try{const a=await prepareAuth(),d=await import('firebase/firestore'),db=d.initializeFirestore(a.app,{experimentalAutoDetectLongPolling:true,useFetchStreams:false});if(globalThis.HK_MILLIONAIRE_EMULATORS)d.connectFirestoreEmulator(db,'127.0.0.1',8097);return {...a,...d,db};}catch(e){dbPromise=null;throw e;}})();}
export async function observeAuth(callback){const c=await prepareAuth();return c.onAuthStateChanged(c.auth,user=>{sessionClock.reset();callback(user);});}
export function googleLogin({onReady=()=>{}}={}){if(!authSDK)throw Error('auth-not-ready');const c=authSDK,provider=new c.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});const popup=prepareGooglePopup(c,provider,{onReady}),task=c.signInWithPopup(c.auth,provider,popup.resolver);return {popup,task:Promise.race([task,...(popup.aborted?[popup.aborted]:[])]).finally(()=>popup.dispose())};}
export function emailLogin(email,password,register=false){if(!authSDK)return Promise.reject(Error('auth-not-ready'));const c=authSDK;return (register?c.createUserWithEmailAndPassword:c.signInWithEmailAndPassword)(c.auth,email,password);}
export function logout(){return authSDK?authSDK.signOut(authSDK.auth):Promise.resolve();}
export function resetPassword(email){if(!authSDK)return Promise.reject(Error('auth-not-ready'));authSDK.auth.languageCode='zh-TW';return authSDK.sendPasswordResetEmail(authSDK.auth,email);}
const profileRef=(c,uid)=>c.doc(c.db,COLLECTIONS.players,uid),runRef=(c,uid,day)=>c.doc(c.db,COLLECTIONS.players,uid,'runs',String(day));
function uidOf(c){const uid=c.auth.currentUser?.uid;if(!uid||c.auth.currentUser.isAnonymous)throw Error('login-required');return uid;}
function snapshotData(s){return s.exists()?s.data():null;}
export async function account(){const c=await database(),uid=uidOf(c),ref=profileRef(c,uid),cached=snapshotData(await readServer(c,ref));if(cached&&!(cached.activeDay!==null&&cached.activeKind&&cached.activeKind!=='daily'))return cached;await c.runTransaction(c.db,async t=>{const old=await t.get(ref);if(!old.exists()){const stamp=c.serverTimestamp();t.set(ref,{uid,displayName:'香港街坊'+uid.slice(-4),total:0,bestPrize:0,games:0,titles:[],unlocked:[],wrong:[],favourites:[],activeDay:null,lastSettledDay:null,createdAt:stamp,updatedAt:stamp});}else{const p=old.data();if(p.activeDay!==null&&p.activeKind&&p.activeKind!=='daily'){const daily=await t.get(runRef(c,uid,p.activeDay));if(!daily.exists())t.update(ref,{activeDay:null,activeKind:'daily',lastSettledDay:p.activeDay,updatedAt:c.serverTimestamp()});}}});return snapshotData(await readServer(c,ref));}
export async function saveName(name){const c=await database(),uid=uidOf(c),displayName=String(name).trim().slice(0,20);if(displayName.length<2)throw Error('name-short');await c.runTransaction(c.db,async t=>{const ref=profileRef(c,uid),p=(await t.get(ref)).data();if(p.displayName===displayName)return;if(Date.now()<nextNameChange(p.nameChangedAt))throw Error('name-cooldown');const stamp=c.serverTimestamp();t.update(ref,{displayName,nameChangedAt:stamp,updatedAt:stamp});});return account();}
export async function currentRun(day=hkDay(),{server=false}={}){const c=await database(),uid=uidOf(c);return normalizeRun(snapshotData(await (server?readServer(c,runRef(c,uid,day)):c.getDoc(runRef(c,uid,day)))));}
export async function checkpointClock(day){const c=await database();return readCheckpointClock(c,uidOf(c),day);}
export async function claimDaily(){const c=await database(),uid=uidOf(c);await account();return claimDailyRound(c,uid);}
function syncFailure(error,stage,run=null){
 const failure=new Error(error?.message??'cloud-sync-failed');failure.code=error?.code??error?.message??'unknown';failure.stage=stage;if(run)failure.run=run;return failure;
}
export async function move(day,action,{expected=null}={}){
 const c=await database(),uid=uidOf(c),ref=runRef(c,uid,day),perf=()=>globalThis.performance?.now?.()??Date.now();
 let sent=null,wrote=false;
 try{const now=action.type==='bonus-start'?await readCheckpointClock(c,uid,day):sessionSafeNow();
 if(action.type==='bonus-finish'&&(NEW_CHECKPOINT_KINDS.includes(action.kind)||action.edition>=4&&CHECKPOINT_KINDS.includes(action.kind))){sent=perf();await finishCheckpoint(c,uid,day,action,expected);wrote=true;}
 else if(action.type==='answer'){sent=perf();await answerWithCheckpoint(c,uid,day,action,now,expected);wrote=true;}
 else await c.runTransaction(c.db,async t=>{
  wrote=false;sent=null;const snap=await t.get(ref);if(!snap.exists())throw Error('run-missing');
  const patch=transitionPatch(snap.data(),action,now,c.serverTimestamp,expected);if(patch){sent=perf();wrote=true;t.update(ref,patch);}
 });}catch(error){throw syncFailure(error,action.type==='answer'?'answer-write':'progress-write');}
 let run;try{run=await currentRun(day,{server:true});}catch(error){throw syncFailure(error,'progress-read');}
 if(wrote&&sent!==null&&run&&(!expected||run.phase!==expected.phase||run.index!==expected.index||action.type!=='answer'&&action.type!=='bonus-finish'||action.type==='bonus-finish'&&!checkpointPending(run)))sessionClock.observe(run.updatedAt,sent,perf());
 if(terminal(run)){try{return await settle(day);}catch(error){throw syncFailure(error,'settlement',run);}}
 return run;
}
export async function settle(id,reason=null){const c=await database(),uid=uidOf(c),completed=await settleDailyRound(c,uid,id,reason);millionaireCounts.delete(uid);return completed;}
export async function resumeAccount(){
 let profile=await account();
 if(profile.activeDay!==null){
  let old=await currentRun(activeRunId(profile),{server:true}),changed=false;
  if(checkpointPending(old))return {profile,run:old};
  if(old?.phase==='playing'&&remaining(old,sessionSafeNow())<=0){old=await move(dailyRunId(old),{type:'timeout'});changed=true;}
  if(old?.phase==='reveal'&&(terminal(old)||old.day!==hkDay())){old=await settle(dailyRunId(old));changed=true;}
  if(changed)profile=await account();
  if(old?.day===hkDay())return {profile,run:old};
 }
 const c=await database();return {profile,run:await latestDailyRun(c,uidOf(c))};
}
export async function favourite(id){const c=await database(),uid=uidOf(c),ref=profileRef(c,uid);await c.runTransaction(c.db,async t=>{const p=(await t.get(ref)).data();if(!p.unlocked.includes(id))throw Error('not-unlocked');const favourites=p.favourites.includes(id)?p.favourites.filter(v=>v!==id):[...p.favourites,id];t.update(ref,{favourites,updatedAt:c.serverTimestamp()});});return account();}
export async function history(){
 const c=await database(),uid=uidOf(c),parent=c.collection(c.db,COLLECTIONS.players,uid,'runs'),extras=c.collection(c.db,COLLECTIONS.players,uid,'sessions');
 const sets=await Promise.all([c.getDocs(c.query(parent,c.orderBy('day','desc'),c.limit(60))),c.getDocs(c.query(extras,c.orderBy('endedAt','desc'),c.limit(60)))]);
 return sets.flatMap(rows=>rows.docs.map(d=>normalizeRun(d.data()))).filter(r=>r.phase==='finished'&&(!r.kind||r.kind==='weekend')).sort((a,b)=>(b.endedAt??0)-(a.endedAt??0)).slice(0,60);
}
export async function leaderboard(type='daily'){
 const c=await database();
 if(type==='daily'){
  const filters=[c.where('day','==',hkDay()),c.orderBy('prize','desc'),c.orderBy('timeMs','asc'),c.orderBy('lifelinesLeft','desc'),c.orderBy('completedAt','asc'),c.limit(50)];
  let rows=[],cursor;
  // Two results per player can fill two pages before 50 distinct players appear.
  do{const page=await c.getDocs(c.query(c.collection(c.db,COLLECTIONS.results),...filters,...(cursor?[c.startAfter(cursor)]:[])));rows.push(...page.docs.map(d=>d.data()));cursor=page.size===50?page.docs.at(-1):null;}while(cursor&&bestDailyResults(rows).length<50);
  return bestDailyResults(rows).slice(0,50);
 }
 const q=type==='season'?c.query(c.collection(c.db,COLLECTIONS.seasons),c.where('season','==',seasonForDay(hkDay())),c.orderBy('total','desc'),c.orderBy('updatedAt','asc'),c.limit(50)):c.query(c.collection(c.db,COLLECTIONS.rankings),c.orderBy('total','desc'),c.orderBy('updatedAt','asc'),c.limit(50));
 return (await c.getDocs(q)).docs.map(d=>d.data());
}
export function errorText(error){const code=error?.code||error?.message||'';return ({'auth/popup-closed-by-user':'Google 登入已取消，可以再試一次。','auth/popup-blocked':'瀏覽器阻擋了登入視窗，請允許彈出視窗。','auth/invalid-credential':'電郵或密碼未能通過驗證。','auth/email-already-in-use':'這個電郵已有帳戶，請選擇登入。','auth/weak-password':'請使用至少6個字元的密碼。','auth/unauthorized-domain':'此網域尚未加入登入授權，請管理員在 Firebase Authentication 加入網站網域。','permission-denied':'雲端操作未獲允許（permission-denied）。請確認已發布本版 Firestore 規則；已儲存的本局進度仍保留。','legend-ticket-required':'隱藏典藏券已用完，繼續收藏或完成每日挑戰就可以再攞。','insufficient-balance':'可花用的獎金不足，先完成更多挑戰吧。','already-owned':'你已擁有這個收藏或通行資格。','not-owned':'請先解鎖這項收藏。','daily-used':'今日兩局已完成，可查看成績或參加不排名的額外模式。','weekend-limit':'這張週末通行券的5次挑戰已用完，下個週末再嚟。','retry-bought':'你今天已購買過再挑戰券，明天再嚟。','quote-expired':'今日折扣已更新，請重新確認價格。','retry-ticket-required':'請先購買今天的再挑戰券；每天最多使用一次。','run-missing':'找不到這場挑戰，請重新連接核對遊樂場。','image-unavailable':'題圖未能載入，原有進度保留；請連線後再試。','invalid-entry':'每人參加費須為1,000至1,000,000。','room-limit-reached':'你目前已有一間進行中或等候中的街坊房（同時最多開 1 間），請先完成或取消現有房間。','join-limit-reached':'你目前已參加了一間其他街坊建立的房間（同時最多參加 1 間），請先完成或等該房結算後再加入新房。','room-missing':'找不到這個房間，請核對8位房間代號。','invalid-code':'請輸入8位房間代號。','room-code-used':'房間代號已使用，請重新開房。','weekend-pass-required':'週末狂熱只在香港時間星期六、日開放，並需要有效入場券。','active-session':'你有一場未完成的額外挑戰，請先繼續或結束該局。','room-wait':'街坊仍可在期限內作答；全員交卷或期限到後可結算。','room-full':'房間已開始、已過期或已滿四人。','room-not-ready':'房間未準備好，請核對參加者和目前狀態。','room-not-playing':'這個房間已結束或尚未開始。','already-claimed':'這筆房間獎金已領取。','failed-precondition':'排行榜索引尚在準備，請稍後再試。','unavailable':'雲端暫時未能連接，今日機會與進度仍保留；請按重試核對。','unfinished-day':'上一局尚未結算，請重新連接帳戶。','auth-not-ready':'登入服務未準備好，請按重試。','login-required':'請先登入或建立帳戶，再開始挑戰。','not-configured':'登入服務暫時未能使用，請稍後重試。','name-short':'公開稱呼最少兩個字。','name-cooldown':'稱呼每三個月才可更改一次，請於顯示日期後再試。'}[code]??'操作未完成，請檢查連線後重試；今日進度不會重置。');}

function featureCall(name){return async(...args)=>{const c=await database(),uid=uidOf(c);if(['wallet','createRoom','joinRoom'].includes(name))await account();return (await import('./features-cloud.js'))[name](c,uid,...args);};}
export const learningHistory=featureCall('learningHistory'),claimAttendance=featureCall('claimAttendance'),wallet=featureCall('wallet'),shop=featureCall('shop'),purchaseStatus=featureCall('purchaseStatus'),activeSession=featureCall('activeSession'),getSession=featureCall('getSession'),syncSessionClock=featureCall('syncSessionClock'),resumeSession=featureCall('resumeSession'),watchSession=featureCall('watchSession'),startSession=featureCall('startSession'),moveSession=featureCall('moveSession'),settleSession=featureCall('settleSession'),createRoom=featureCall('createRoom'),getRoom=featureCall('getRoom'),joinRoom=featureCall('joinRoom'),startRoom=featureCall('startRoom'),cancelRoom=featureCall('cancelRoom'),watchRoom=featureCall('watchRoom'),finaliseRoom=featureCall('finaliseRoom'),claimRoom=featureCall('claimRoom'),myRooms=featureCall('myRooms'),openRooms=featureCall('openRooms');
export async function publicStyles(uids){return (await import('./features-cloud.js')).publicStyles(await database(),uids);}
const millionaireCounts=new Map();
export function millionaireWins(uid){
 const cached=millionaireCounts.get(uid);
 if(cached&&Date.now()-cached.at<10000)return cached.promise;
 const promise=(async()=>{
  const c=await database(),results=c.collection(c.db,COLLECTIONS.results);
  const filters=[c.where('uid','==',uid),c.where('prize','==',1000000),c.limit(50)];
  let total=0,cursor;
  for(;;){
   const page=await c.getDocs(c.query(results,...filters,...(cursor?[c.startAfter(cursor)]:[])));
   total+=page.size;
   if(page.size<50)return total;
   cursor=page.docs.at(-1);
  }
 })();
 millionaireCounts.set(uid,{at:Date.now(),promise});
 promise.catch(()=>{if(millionaireCounts.get(uid)?.promise===promise)millionaireCounts.delete(uid);});
 return promise;
}
export async function publicBestPrizes(uids){
 const c=await database(),ids=[...new Set(uids)],rankings=c.collection(c.db,COLLECTIONS.rankings);
 const pages=[];
 for(let i=0;i<ids.length;i+=30){
  pages.push(c.getDocs(c.query(rankings,c.where(c.documentId(),'in',ids.slice(i,i+30)),c.limit(30))));
 }
 const results=await Promise.allSettled(pages);
 return Object.fromEntries(results.flatMap(result=>result.status==='fulfilled'?result.value.docs.map(doc=>[doc.id,doc.data().bestPrize]):[]));
}

export const marketAction=featureCall('marketAction'),marketStatus=featureCall('marketStatus'),marketListings=featureCall('marketListings'),marketHistory=featureCall('marketHistory'),marketRemove=featureCall('marketRemove');
