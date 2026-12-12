// Run with Application Default Credentials for the dedicated Firebase project.
// Audits by default. --apply reserves names without deleting scores or profiles.
import {applicationDefault, initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {validNickname, nicknameKey} from '../src/game.js';
const projectId='foucs-cells';
initializeApp({credential:applicationDefault(),projectId});
const db=getFirestore();
const players=await db.collection('fc_profiles').get();
const names=new Map(), conflicts=[];
for(const player of players.docs){
  const {nickname}=player.data();
  if(typeof nickname!=='string' || !validNickname(nickname)){
    conflicts.push({uid:player.id,reason:'invalid nickname'});continue;
  }
  const key=nicknameKey(nickname);
  if(names.has(key)) conflicts.push({nickname,owners:[names.get(key).id,player.id]});
  else names.set(key,player);
}
if(conflicts.length){
  console.error(JSON.stringify({projectId,conflicts},null,2));
  throw new Error('Resolve existing nickname conflicts in Firebase Console, then rerun. No writes made.');
}
console.log(`${projectId}: ${players.size} profiles, ${names.size} unique names.`);
if(!process.argv.includes('--apply')){
  console.log('Audit only. Deploy the new Firestore rules first, then rerun with --apply.');
}else{
  for(const [key,player] of names){
    await db.runTransaction(async transaction=>{
      const target=db.doc(`fc_names/${key}`);
      const [current,claim]=await Promise.all([transaction.get(player.ref),transaction.get(target)]);
      if(!current.exists || nicknameKey(current.data().nickname)!==key) throw new Error('Profile changed; rerun the audit.');
      if(claim.exists && claim.data().uid!==player.id) throw new Error(`Name already reserved: ${key}`);
      transaction.set(target,{uid:player.id,nickname:current.data().nickname});
      transaction.update(player.ref,{nicknameKey:key});
    });
  }
  await db.doc('fc_settings/nicknames').set({ready:true});
  console.log('Nickname reservation complete; new claims enabled. Safe to publish the matching frontend.');
}
