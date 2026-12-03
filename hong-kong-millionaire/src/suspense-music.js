// Original quiz-show score. A short look-ahead keeps notes in time without
// queuing a long passage that could outlive the current question.
export function createSuspenseMusic(context,destination){
 const voices=new Set(),motif=[0,7,12,7,1,7,10,7];
 let nextAt=0,step=0,question=null,cutoff=Infinity;
 function note(frequency,time,length,gain,type='sine',endFrequency=frequency){
  const end=Math.min(time+length,cutoff);if(time>=end)return;
  const oscillator=context.createOscillator(),amp=context.createGain(),voice={oscillator,amp,end:Math.min(end+.015,cutoff)};
  oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,time);
  if(endFrequency!==frequency)oscillator.frequency.exponentialRampToValueAtTime(endFrequency,end);
  amp.gain.setValueAtTime(0,time);amp.gain.linearRampToValueAtTime(gain,time+Math.min(.008,(end-time)/4));amp.gain.exponentialRampToValueAtTime(.0001,end);
  oscillator.connect(amp);amp.connect(destination);voices.add(voice);
  oscillator.onended=()=>{oscillator.disconnect();amp.disconnect();voices.delete(voice);};
  oscillator.start(time);oscillator.stop(voice.end);
 }
 function stop(){
  for(const {oscillator,amp} of voices){oscillator.stop();oscillator.disconnect();amp.disconnect();}
  voices.clear();nextAt=0;step=0;question=null;
 }
 function tick(profile,key,audioDeadline=Infinity){
  if(!profile){stop();return;}
  const now=context.currentTime;
  cutoff=audioDeadline;
  if(question!==key){stop();question=key;nextAt=now+.02;}
  // A server clock correction can shorten an already scheduled passage.
  for(const voice of voices)if(voice.end>cutoff){
   const gain=voice.amp.gain,value=gain.value;gain.cancelScheduledValues(now);gain.setValueAtTime(value,now);gain.linearRampToValueAtTime(.0001,cutoff);
   voice.oscillator.stop(cutoff);voice.end=cutoff;
  }
  if(nextAt<now)nextAt=now+.01;
  const level={warm:0,tense:1,final:2}[profile.stage],spacing=30/profile.bpm;
  while(nextAt<now+.1&&nextAt<cutoff){
   const t=nextAt,frequency=130.8128*2**(motif[step%8]/12);
   note(frequency,t,Math.min(.25,spacing*.85),.045+level*.012,'triangle');
   if(step%2===0)note(100+level*8,t,.16,.1+level*.025,'sine',43);
   if(step%8===0){note(65.4064,t,spacing*7,.025);note(138.5913,t,spacing*7,.012+level*.003);}
   if(level===2&&step%2===1)note(frequency*2,t,spacing*.65,.016);
   if(profile.urgent)note(1046.5,t,.045,.015,'square');
   step++;nextAt+=spacing;
  }
 }
 return {tick,stop};
}
