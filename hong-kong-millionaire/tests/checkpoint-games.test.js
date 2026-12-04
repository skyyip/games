import test from 'node:test';
import assert from 'node:assert/strict';
import {checkpointEvaluation as evaluate, checkpointDuration, checkpointEventsValid} from '../src/checkpoint-games.js';

const seed = 42;
function bunWin() {
  const events = [];
  for (let t = 0; t < 9000; t += 100) {
    const obstacle = evaluate('bun',seed,events,t).obstacles.find(o => o.at > t && o.at - t <= 100);
    if (obstacle) events.push({t,type:'lane',lane:(obstacle.lane+1)%3});
    events.push({t,type:'climb'});
  }
  return events;
}
test('durations remain bounded and schedules replay identically', () => {
  for (const kind of ['bun','tram','fish']) assert.equal(checkpointDuration(kind),10000);
  assert.equal(checkpointDuration('scale'),6000);
  for (const kind of ['bun','tram','fish','scale']) assert.deepEqual(evaluate(kind,seed,[],1234),evaluate(kind,seed,[],1234));
});
test('bun earns tiers 1/3/9 three times, caps at39 and throttles climbs', () => {
  assert.equal(evaluate('bun',seed,bunWin(),10000).score,39);
  const spam = Array.from({length:100},()=>({t:0,type:'climb'}));
  assert.equal(evaluate('bun',seed,spam,1000).height,1);
  const ten = Array.from({length:10},(_,i)=>({t:i*100,type:'climb'}));
  assert.equal(evaluate('bun',seed,ten,1000).score,1);
  assert.equal(evaluate('bun',seed,ten.slice(0,9),1000).score,0);
});
test('bun collision loses4 height and blocks input for one second without pausing', () => {
  const obstacle = evaluate('bun',seed,[],0).obstacles[0];
  const events=[{t:0,type:'lane',lane:obstacle.lane},...Array.from({length:20},(_,i)=>({t:i*100,type:'climb'})),{t:obstacle.at+100,type:'climb'}];
  const state=evaluate('bun',seed,events,obstacle.at+900);
  assert.equal(state.height,16);
  assert.equal(state.locked,true);
  assert.equal(evaluate('bun',seed,events,10000).done,true);
});
test('tram requires all three correct departures; every target has three seconds warning', () => {
  const departures=evaluate('tram',seed,[],0).departures;
  assert.deepEqual(departures.map(d=>d.at),[3000,6000,9000]);
  const events=departures.map((d,i)=>({t:i*3000+100,type:'switch',lane:d.lane}));
  assert.equal(evaluate('tram',seed,events,10000).score,3);
  assert.ok(evaluate('tram',seed,[],10000).score<3);
  assert.equal(evaluate('tram',seed,events,2999).score,0);
});
test('fish has16 valid opportunities and requires12 distinct surfaced catches', () => {
  const fish=evaluate('fish',seed,[],0).opportunities.filter(f=>!f.hazard);
  assert.equal(fish.length,16);
  const events=fish.slice(0,12).map(f=>({t:f.start+100,type:'pick',id:f.id}));
  assert.equal(evaluate('fish',seed,events,10000).score,12);
  assert.equal(evaluate('fish',seed,events.slice(0,11),10000).score,11);
  assert.equal(evaluate('fish',seed,[events[0],events[0]],10000).score,1);
  assert.equal(evaluate('fish',seed,[{t:0,type:'pick',id:19}],10000).score,0);
});
test('fish hazard blocks one second; all rendered opportunities use distinct slots', () => {
  const schedule=evaluate('fish',seed,[],0).opportunities;
  const hazard=schedule.find(f=>f.hazard);
  const next=schedule.find(f=>!f.hazard&&f.start>=hazard.start&&f.start<hazard.start+1000);
  assert.equal(evaluate('fish',seed,[{t:hazard.start+10,type:'pick',id:hazard.id},{t:next.start+20,type:'pick',id:next.id}],10000).score,0);
  for(let t=0;t<10000;t+=100){ const visible=evaluate('fish',seed,[],t).visible;assert.equal(new Set(visible.map(f=>f.slot)).size,visible.length); }
});
test('scale accepts inclusive12 degree sector and only first stop', () => {
  const state=evaluate('scale',seed,[],0);
  const targetTime=(state.targetAngle+90)/0.06;
  assert.equal(evaluate('scale',seed,[{t:Math.round(targetTime),type:'stop'}],6000).score,1);
  const boundary=Math.floor((state.targetAngle+12+90)/0.06);
  assert.equal(evaluate('scale',seed,[{t:boundary,type:'stop'}],6000).score,1);
  assert.equal(evaluate('scale',seed,[{t:boundary+2,type:'stop'}],6000).score,0);
  assert.equal(evaluate('scale',seed,[{t:0,type:'stop'},{t:Math.round(targetTime),type:'stop'}],6000).score,0);
  assert.equal(evaluate('scale',seed,[],6000).score,0);
});
test('invalid or oversized event receipts fail closed; future input cannot affect score', () => {
  for (const events of [[{t:-1,type:'climb'}],[{t:10000,type:'climb'}],[{t:2,type:'climb'},{t:1,type:'climb'}],[{t:0,type:'lane',lane:3}],Array.from({length:257},()=>({t:0,type:'climb'}))]) {
    assert.equal(checkpointEventsValid('bun',events),false);
    assert.equal(evaluate('bun',seed,events,10000).valid,false);
    assert.equal(evaluate('bun',seed,events,10000).score,0);
  }
  assert.equal(evaluate('bun',seed,[{t:500,type:'climb'}],400).height,0);
});
