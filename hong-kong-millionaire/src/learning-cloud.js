import {readServer} from './cloud-read.js';
import {normalizeRun} from './cloud-transition.js';
// Read verified private records; derived weaknesses never become client-authored scores.
export async function learningHistory(c,uid){
 const parent=c.collection(c.db,'hkm_players',uid,'runs'),extras=c.collection(c.db,'hkm_players',uid,'sessions');
 const basic=await Promise.all([c.getDocs(c.query(parent,c.orderBy('day','desc'),c.limit(60))),c.getDocs(c.query(extras,c.orderBy('endedAt','desc'),c.limit(60)))]);
 let partial=false,rooms=[];try{const rows=await c.getDocs(c.query(c.collection(c.db,'hkm_rooms'),c.where('players','array-contains',uid),c.orderBy('createdAt','desc'),c.limit(20)));rooms=rows.docs.map(d=>d.data());}catch{partial=true;}
 const ready=rooms.filter(r=>/^[A-HJ-NP-Z2-9]{8}$/.test(r.id)&&r.scores?.[uid]?.finished&&(r.status==='finished'||r.status==='cancelled'||r.players.every(player=>r.scores[player]?.finished)));
 const roomRuns=await Promise.allSettled(ready.map(r=>readServer(c,c.doc(c.db,'hkm_rooms',r.id,'sessions',uid))));
 const snapshots=basic.flatMap(rows=>rows.docs);for(const result of roomRuns){if(result.status==='fulfilled'&&result.value.exists())snapshots.push(result.value);else if(result.status==='rejected')partial=true;}
 return {runs:snapshots.map(d=>normalizeRun(d.data())).filter(r=>r?.phase==='finished'&&r.uid===uid).sort((a,b)=>(b.endedAt??0)-(a.endedAt??0)).slice(0,120),partial};
}
