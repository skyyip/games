import {dailyRunId} from './daily-rounds.js';
import {createSuspenseMusic} from './suspense-music.js';
import {hostPrompt,resultBadges,stageFor,musicProfile} from './showtime-model.js';
const KEY='sky.hkm.show.settings.v1';
export function installShowtime(){
 let prefs={sound:false,music:true,volume:.35,gentle:false},audio=null,master=null,active=null,paused=false,score=null,deadline=Infinity,lastTouch=0;const effects=new Set();
 try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved){prefs.sound=saved.sound===true;prefs.music=saved.music!==false;prefs.volume=Math.max(.05,Math.min(.8,Number(saved.volume)||.35));prefs.gentle=saved.gentle===true;}}catch{}
 const panel=document.createElement('details');panel.className='show-settings';panel.id='show-settings';
 panel.innerHTML='<summary>節目音效設定</summary><div class="show-audio-settings"><label class="checkbox-label"><input id="show-sound" type="checkbox">開啟節目音效</label><label class="checkbox-label"><input id="show-music" type="checkbox">緊張配樂・隨關卡與倒數加速</label><label class="checkbox-label"><input id="show-gentle" type="checkbox">柔和燈光・減少動態</label><label for="show-volume">音量<input id="show-volume" type="range" min="5" max="80" step="5"></label><span id="show-sound-status" role="status"></span></div>';
 document.querySelector('#main').append(panel);
 const sound=panel.querySelector('#show-sound'),music=panel.querySelector('#show-music'),gentle=panel.querySelector('#show-gentle'),volume=panel.querySelector('#show-volume'),notice=panel.querySelector('#show-sound-status');sound.checked=prefs.sound;music.checked=prefs.music;gentle.checked=prefs.gentle;volume.value=Math.round(prefs.volume*100);
 const quick=document.createElement('button');quick.type='button';quick.id='show-sound-toggle';quick.className='show-sound-toggle outline';document.querySelector('.round-heading').append(quick);
 function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch{}sound.checked=prefs.sound;music.checked=prefs.music;gentle.checked=prefs.gentle;quick.textContent=prefs.sound?'♪ 音效開啟':'♪ 音效關閉';quick.setAttribute('aria-label',quick.textContent);quick.title=quick.textContent;quick.setAttribute('aria-pressed',String(prefs.sound));if(master)master.gain.value=prefs.volume;document.body.classList.toggle('show-gentle',prefs.gentle||matchMedia('(prefers-reduced-motion: reduce)').matches);if(!prefs.sound)stop();}
 async function unlock(){if(!prefs.sound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error();if(!audio){audio=new Audio();master=audio.createGain();master.gain.value=prefs.volume;master.connect(audio.destination);score=createSuspenseMusic(audio,master);}if(audio.state==='suspended')await audio.resume();notice.textContent='';}catch{notice.textContent='此瀏覽器暫未能播放節目音效，仍可正常答題。';}}
 sound.onchange=()=>{prefs.sound=sound.checked;save();unlock();};music.onchange=()=>{prefs.music=music.checked;save();if(!prefs.music)score?.stop();};gentle.onchange=()=>{prefs.gentle=gentle.checked;save();};volume.oninput=()=>{prefs.volume=Number(volume.value)/100;save();};quick.onclick=()=>{prefs.sound=!prefs.sound;save();unlock();};
 function tone(frequency,time,length,gain=.1,type='sine'){if(!prefs.sound||paused||document.hidden||!audio||audio.state!=='running'||!master)return;const oscillator=audio.createOscillator(),amp=audio.createGain();oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,time);amp.gain.setValueAtTime(0,time);amp.gain.linearRampToValueAtTime(gain,time+.015);amp.gain.exponentialRampToValueAtTime(.0001,time+length);oscillator.connect(amp);amp.connect(master);const voice={oscillator,amp};effects.add(voice);oscillator.start(time);oscillator.stop(time+length+.02);oscillator.onended=()=>{oscillator.disconnect();amp.disconnect();effects.delete(voice);};}
 function stop(){score?.stop();for(const {oscillator,amp} of effects){oscillator.stop();oscillator.disconnect();amp.disconnect();}effects.clear();if(audio?.state==='running')audio.suspend().catch(()=>{});}
 document.addEventListener('pointerdown',event=>{if(!event.target.closest('button,input,summary'))return;if(prefs.sound)unlock();if(active&&!paused&&performance.now()-lastTouch>180&&event.target.closest('.option,.arcade-options button')){lastTouch=performance.now();tone(640,audio?.currentTime??0,.05,.025,'triangle');}});
 document.addEventListener('pointerover',event=>{if(event.pointerType!=='mouse'||!active||paused||!prefs.sound||!event.target.closest('.option,.arcade-options button')||performance.now()-lastTouch<450)return;lastTouch=performance.now();tone(510,audio?.currentTime??0,.035,.012,'triangle');});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 // Mirror the supplied countdown on a monotonic clock between UI updates.
 function playMusic(){
  const left=deadline-performance.now(),profile=musicProfile(active,left);
  if(!profile||paused||document.hidden||!prefs.sound||!prefs.music||audio?.state!=='running'){score?.stop();return;}
  score.tick(profile,[active.uid,active.kind??'daily',active.id??active.day,active.index,active.questionAt].join(':'),audio.currentTime+left/1000);
 }
 const heartbeat=setInterval(playMusic,50);
 function update(run,on,leftMs){
  active=on&&run&&run.phase!=='finished'?run:null;deadline=Number.isFinite(leftMs)?performance.now()+leftMs:Infinity;
  const stage=active?stageFor(run.index,run.count??15):'idle';if(document.body.dataset.showStage!==stage)document.body.dataset.showStage=stage;
  if(paused||document.hidden){stop();return;}
  if(!musicProfile(active,leftMs)){score?.stop();return;}
  if(prefs.sound&&audio?.state==='suspended')audio.resume().catch(()=>{});
  playMusic();
 }

 function renderBadges(run){let box=document.querySelector('#result-badges');if(!box){box=document.createElement('section');box.id='result-badges';box.className='result-badges';box.setAttribute('aria-label','今場趣味徽章');document.querySelector('#title-note').after(box);}box.replaceChildren();for(const b of resultBadges(run)){const card=document.createElement('article'),name=document.createElement('b'),line=document.createElement('span');name.textContent='【'+b.name+'】';line.textContent=b.line;card.append(name,line);box.append(card);}box.hidden=!box.children.length;let share=document.querySelector('#share-badge-label');if(!share){share=document.createElement('label');share.id='share-badge-label';share.className='checkbox-label share-badge';share.innerHTML='<input type="checkbox" id="share-badge">分享時附上今場趣味徽章';document.querySelector('#result-screen .result-actions').before(share);}const key=run.uid+':'+(run.id??dailyRunId(run));if(share.dataset.run!==key){share.querySelector('input').checked=false;share.dataset.run=key;}share.hidden=box.hidden;}
 function shareBadge(run){return document.querySelector('#share-badge')?.checked?resultBadges(run)[0]?.name??'':'';}
 function feedback(run){if(!prefs.sound||paused||document.hidden)return;unlock().then(()=>{const time=audio?.currentTime??0;if(run.outcome==='correct'){tone(523,time,.16,.08);tone(784,time+.13,.23,.08);}else if(run.outcome==='wrong')tone(170,time,.25,.06,'triangle');});}
 function checkpointCue(kind){
  const at=audio?.currentTime??0;
  if(kind==='success'){tone(523,at,.1,.06,'triangle');tone(784,at+.11,.16,.06,'triangle');return;}
  const frequency={ready:415,go:880,beat:660,hit:523}[kind];
  if(frequency)tone(frequency,at,.075,.045,'triangle');
 }
 save();return {update,unlock,checkpointCue,prompt:hostPrompt,renderBadges,shareBadge,feedback,pause(value){paused=value;if(value)stop();},get volume(){return prefs.volume;},destroy(){clearInterval(heartbeat);stop();}};
}
