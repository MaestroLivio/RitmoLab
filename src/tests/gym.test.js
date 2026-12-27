import test from 'node:test';
import assert from 'node:assert/strict';
import { games, generate, adaptation, windows, degree, voiceHeight, vocalY, pitchLabel } from '../gym/music.js';
import { PitchDetector } from '../engine/PitchDetector.js';
import { courses, lessonGame, lessonExercise, keyFor, tile, values, workshopKeys } from '../gym/lessons.js';
import { writtenModel, checkWrittenExercise } from '../engine/WrittenExercise.js';
import { getMeter } from '../engine/Transport.js';
import { suggestedBpm } from '../gym/music.js';
import { adventure, bridgeState, collected } from '../gym/adventure.js';
import { createFeedback } from '../gym/feedback.js';
import { worldAreas, lessonWorld } from '../gym/lessons.js';
import {arrangeBridge,bridgeStyle,scheduleBridge,bridgeTrial,trialReport,bridgeFocus,bridgeParts} from '../gym/bridgeBand.js';
import {excerptVolume,studioCompatible,playStudio,studioPeriod} from '../gym/bridgeStudio.js';
import {bridgeChanges} from '../gym/bridgeScore.js';

test('studio and adaptive ensembles share harmony, register and six playable parts',()=>{
  const x=generate(games[13],3,1,{});
  for(const [style,count] of [['Pop',311],['Funk',448],['R&B',307],['Rap',242],['Rock',415],['Blues',346],['Jazz',295]]){
    const notes=arrangeBridge(x,style);
    assert.equal(notes.length,count);
    assert.equal(new Set(notes.map(n=>`${n.part}/${n.at}/${n.pitch}`)).size,count);
    assert.deepEqual([...new Set(notes.map(n=>['hat','rim','tom'].includes(n.part)?'kit':n.part))].sort(),['bass','fm','horn','keys','kit','pluck']);
    assert.equal(bridgeStyle(x,{bridgeStyle:style}),style);
    assert.deepEqual(bridgeTrial(style).trialBand,notes.filter(n=>n.at>=4&&n.at<16).map(n=>({...n,at:n.at-4})));
    assert.deepEqual(notes.filter(n=>n.part==='bass'&&n.at%4===0).map(n=>n.chord),bridgeChanges[style]);
    assert.ok(notes.every(n=>n.velocity>0&&n.velocity<=127&&n.pitch>=0&&n.pitch<=127&&n.level>0));
  }
  const [pop,funk]=['Pop','Funk'].map(style=>arrangeBridge(x,style,'harmony'));
  const rhythm=notes=>notes.map(({part,at,duration,velocity})=>[part,at,duration,velocity]);
  assert.deepEqual(rhythm(pop),rhythm(funk));
  assert.notDeepEqual(pop.map(n=>n.pitch),funk.map(n=>n.pitch));
});

test('all 21 pairs change only pitches in the harmony comparison and keep the player volume bounded',()=>{
  const x=generate(games[13],3,1,{});
  const pairs=Object.keys(bridgeChanges).map(style=>{
    assert.equal(excerptVolume(style,0),0);
    assert.ok(excerptVolume(style,.8)>.7&&excerptVolume(style,.8)<=.8);
    return arrangeBridge(x,style,'harmony').filter(n=>n.at>=4&&n.at<16);
  });
  assert.equal(pairs.length,7);
  const attacks=ns=>ns.map(({part,at,duration,velocity,level})=>[part,at,duration,velocity,level]);
  for(const [i,a] of pairs.entries())for(const b of pairs.slice(i+1)){
    assert.deepEqual(attacks(a),attacks(b));
    assert.notDeepEqual(a.map(n=>n.pitch),b.map(n=>n.pitch));
  }
});

test('studio playback requires the matching score and offsets a class reprise without drift',()=>{
  const x=generate(games[13],3,1,{});
  assert.ok(studioCompatible(x,{}));
  assert.ok(studioCompatible(bridgeTrial('Funk'),{bridgeTrial:true}));
  for(const o of [{single:true},{mode:'Passo dopo passo'},{quiet:true},{demo:true}])
    assert.equal(studioCompatible(x,o),false);
  x.events[2].rest=true;
  assert.equal(studioCompatible(x,{}),false);
  let start;
  const source={connect(){return this;},start(...args){start=args;},disconnect(){}};
  const ctx={createBufferSource:()=>source,createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){}},disconnect(){}})};
  const audio={ctx,voices:new Set()};
  playStudio(audio,{},7,8,8,1);
  assert.deepEqual(start,[7,8*studioPeriod,8*studioPeriod]);
  assert.ok(audio.voices.has(source));
  source.onended();
  assert.equal(audio.voices.size,0);
});

test('class comparison retains the same nine attacks, one hold and two rests across all three mixes',()=>{
  const ref=bridgeTrial('Classica');
  assert.equal(ref.trialBand,null);
  for(const style of ['Pop','Funk']){
    const x=bridgeTrial(style);
    assert.deepEqual(x.events,ref.events);
    assert.equal(x.end,12);
    assert.equal(x.bpm,76);
    const full=arrangeBridge(generate(games[13],3,1,{}),style);
    assert.deepEqual(x.trialBand,full.filter(n=>n.at>=4&&n.at<16).map(n=>({...n,at:n.at-4})));
    for(const e of x.events)if(!e.rest)e.result={timing:3,sustained:true,released:true};
    assert.deepEqual(trialReport(x),{attacks:9,held:true,pauses:2});
    x.events[0].result.released=false;
    x.events.find(e=>e.rest).played=true;
    assert.deepEqual(trialReport(x),{attacks:9,held:false,pauses:1});
  }
});

test('bridge band is opt-in and limited to the approved pilot and meter',()=>{
  const o={bridgeStyle:'Funk'};
  for(const g of games)for(let l=1;l<=20;l++){
    const x=generate(g,l,1,o);
    assert.equal(bridgeStyle(x,o),g.id==='jump'&&l===3?'Funk':null);
  }
  const x=generate(games[13],3,1,{});
  for(const opt of [{},{...o,quiet:true},{...o,orchestra:true},{...o,mode:'Solo visuale'}])
    assert.equal(bridgeStyle(x,opt),null);
  assert.equal(bridgeStyle({...x,meter:'6/8'},o),null);
});

test('bridge arrangements reserve kick for the player and protect generated rests',()=>{
  for(const seed of [1,103071,568,99])for(const style of Object.keys(bridgeChanges)){
    const x=generate(games[13],3,seed,{});
    const original=structuredClone(x);
    const notes=arrangeBridge(x,style);
    assert.deepEqual(x,original);
    assert.ok(notes.length>0);
    for(const [i,n] of notes.entries()){
      assert.ok(n.part!=='kick'&&n.duration>0&&n.at>=0&&n.at+n.duration<=x.end);
      if(i)assert.ok(notes[i-1].at<=n.at);
    }
    x.events.filter(e=>e.rest).forEach((e,i)=>{
      const overlap=notes.filter(n=>n.at<e.at+e.duration&&n.at+n.duration>e.at);
      if(i%2===0)assert.equal(overlap.length,0);
      else assert.ok(overlap.every(n=>n.part==='hat'&&n.at===e.at));
      if(seed===1&&e.at===14)assert.equal(overlap.length,1);
    });
  }
});

test('all 42 instrument studies isolate a sounding part and restore the exact ensemble',()=>{
  for(const style of Object.keys(bridgeChanges))for(const part of Object.keys(bridgeParts)){
    const {start,solo,without,all,attacks}=bridgeFocus(style,part);
    assert.ok([0,16,32].includes(start)&&solo.length&&without.length&&attacks.length);
    assert.ok(all.every(n=>n.at>=start&&n.at+n.duration<=start+16));
    assert.equal(new Set([...solo,...without]).size,all.length);
    assert.equal(solo.length+without.length,all.length);
    const belongs=n=>part==='kit'?['hat','rim','tom'].includes(n.part):n.part===part;
    assert.deepEqual(solo,all.filter(belongs));
    assert.deepEqual(without,all.filter(n=>!belongs(n)));
  }
});

test('the three selectable phrases cover each score including silent instrument sections',()=>{
  const x=generate(games[13],3,1,{});
  for(const style of Object.keys(bridgeChanges))for(const part of Object.keys(bridgeParts)){
    const phrases=[0,16,32].map(start=>bridgeFocus(style,part,start));
    assert.deepEqual(phrases.map(p=>p.start),[0,16,32]);
    assert.deepEqual(phrases.flatMap(p=>p.all),arrangeBridge(x,style));
    assert.equal(bridgeFocus(style,part).attacks.length,Math.max(...phrases.map(p=>p.attacks.length)));
  }
  assert.equal(bridgeFocus('Pop','horn',0).solo.length,0);
  assert.equal(bridgeFocus('Pop','horn').start,32);
});

test('bass comparison preserves attacks and pitches and changes sustain',()=>{
  const x=generate(games[13],3,1,{});
  const [a,b]=['Pop','Funk'].map(style=>arrangeBridge(x,style,true).filter(n=>n.at>=4&&n.at<16));
  const attacks=notes=>notes.map(({at,pitch})=>[at,pitch]);
  assert.deepEqual(attacks(a),attacks(b));
  assert.ok(a.every((n,i)=>n.part==='bass'&&n.duration>b[i].duration));
});

test('fractional band events schedule once, truncate at waits and resume on the new clock',()=>{
  const starts=[];
  const ctx={currentTime:0,sampleRate:8000,createBuffer:(c,l,r)=>({duration:l/r,getChannelData:()=>new Float32Array(l)}),
    createBufferSource:()=>({connect(){return this;},start:(at,_,duration)=>starts.push([at,duration])}),
    createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){}}})};
  const audio={ctx,voices:new Set(),performanceMixer:{buses:new Map()}};
  const band=[0,.5,1].map(at=>({at,part:'bass',pitch:36,duration:1,level:.1}));
  const run={clock:new Clock(60,0),band,bandIndex:0,waitAt:1};
  for(const horizon of [.16,.16,.51,.7,1])scheduleBridge(audio,run,horizon,1);
  assert.deepEqual(starts,[[0,1],[.5,.5]]);
  run.clock=new Clock(120,5,1);run.waitAt=Infinity;
  scheduleBridge(audio,run,1.1,1);
  assert.deepEqual(starts.at(-1),[5,.5]);
});

test('the five worlds share 88 unique lessons and preserve curriculum order',()=>{
  const all=worldAreas.flatMap(a=>a.levels);
  assert.equal(new Set(all.map(l=>l.id)).size,88);
  assert.equal(all.length,88);
  assert.deepEqual([0,1,2,3,4].map(w=>all.filter(l=>lessonWorld(l.id)===w).length),[8,14,48,11,7]);
  assert.deepEqual(all.filter(l=>lessonWorld(l.id)===2),courses[0].levels);
  for(const a of worldAreas)for(const l of a.levels){
    const game=lessonGame(l);
    assert.equal(game.area,a);
    assert.equal(game.world,a.world);
    assert.equal(game.course.levels[Number(l.id.slice(1))-1],l);
  }
  assert.deepEqual(['R42','R43','R45','R46','M7','M8','M9','M38','M40'].map(lessonWorld),[2,2,2,2,1,3,1,0,4]);
});

test('all 600 stages have a chapter, place and token',()=>{
  for(const game of games){
    const routes=Array.from({length:20},(_,i)=>adventure(game.id,i+1));
    assert.equal(new Set(routes.map(a=>a.place)).size,4);
    assert.equal(new Set(routes.map(a=>a.title)).size,20);
    assert.ok(routes.every((a,i)=>a.token&&a.chapter===Math.ceil((i+1)/5)));
  }
});

test('bridge lights follow real rests, while loot follows graded attacks only',()=>{
  const x=generate(games.find(g=>g.id==='jump'),3,1,{});
  const read=t=>bridgeState(x.events,t,x.end);
  assert.equal(read(6).rest,undefined);
  assert.equal(read(10).lit,0);
  assert.equal(read(11).lit,1);
  read(10).rest.played=true;
  assert.equal(read(11).lit,0);
  x.events[0].result={grade:3};
  x.events[1].result={grade:0};
  assert.equal(collected(x.events),1);
  delete x.events[0].result;
  assert.equal(collected(x.events),0);
});

test('vibration is optional, merges simultaneous gestures and stops on pause',()=>{
  const pulses=[];
  const emit=p=>pulses.push(p);
  createFeedback({press:true},emit)('press',0);
  const buzz=createFeedback({vibration:true,press:true,correct:true},emit);
  buzz('press',0);buzz('correct',5);buzz('press',10);buzz('error',100);
  buzz('correct',200);buzz('stop',210);
  assert.deepEqual(pulses,[14,22,0]);
});

test('tempo follows the pulse in 6/8 and manual tempo works in every mode',()=>{
  assert.equal(suggestedBpm(1,{}, {timeSignature:'6/8',bpm:90}),60);
  assert.equal(suggestedBpm(1,{mode:'Facilitata'}),60);
  for(const l of courses.flatMap(c=>c.levels).filter(l=>l.type==='tap')){
    assert.equal(lessonExercise(lessonGame(l),{bpm:63}).bpm,63);
  }
  for(const game of games)assert.equal(generate(game,1,1,{bpm:63}).bpm,63);
});

test('600 arrangements avoid semitone, second and tritone clashes with targets and guides',()=>{
  for(const game of games)for(let level=1;level<=20;level++){
    const x=generate(game,level,19);
    for(const n of [...x.events,...x.cues]){
      const pitch=n.key??n.target;
      if(n.rest||!Number.isFinite(pitch))continue;
      for(let t=Math.max(0,Math.floor(n.at));t<Math.min(x.end,n.at+n.duration);t++){
        for(const m of x.backing[t])assert.ok(![1,2,6,10,11].includes(Math.abs(pitch-m)%12),`${game.id} ${level}: ${t}`);
      }
    }
  }
});

test('all 88 missions belong to a world and both playable parts retain the original music',()=>{
  assert.deepEqual(courses.map(c=>c.areas.length),[8,5]);
  const lessons=courses.flatMap(c=>c.areas.flatMap(a=>a.levels));
  assert.equal(new Set(lessons.map(l=>l.id)).size,88);
  assert.deepEqual(lessons,courses.flatMap(c=>c.levels));
  for(const l of lessons){
    const game=lessonGame(l);
    assert.ok(game.world>=0&&game.world<5);
    if(l.type!=='tap')continue;
    for(const second of l.targetNotesTrack2?.length?[false,true]:[false]){
      const x=lessonExercise(game,{second});
      const part=second?l.targetNotesTrack2:l.targetNotes;
      const unit=getMeter(l.timeSignature).pulseSteps;
      assert.equal(x.end*unit,l.totalSteps);
      assert.ok(x.windows?.length&&x.events.some(e=>!e.rest));
      assert.equal(x.events.length,part.length);
      for(const [i,n] of [...part].sort((a,b)=>a.step-b.step).entries()){
        const e=x.events[i];
        assert.ok(e.gap>0&&e.at+e.duration<=x.end,l.id);
        assert.equal(e.at*unit,n.step);
        assert.equal(e.duration*unit,n.duration);
        assert.equal(e.rest,!!n.isRest);
        if(!e.rest){
          assert.equal(e.target,keyFor(n));
          assert.ok(e.keys.includes(e.target));
        }
      }
      for(const k of [...x.events[0].keys,...x.cues.map(c=>c.key)]){
        if(typeof k==='number')assert.ok([0,2,4,5,7,9,11].includes(k%12));
        else assert.ok(k);
      }
    }
  }
});

test('workshop buttons can solve the written missions and dictations have a single answer',()=>{
  for(const l of courses.flatMap(c=>c.levels)){
    if(l.type==='tap')continue;
    if(l.type==='dictation'){
      assert.equal(l.options.filter(o=>o.isCorrect).length,1);
      continue;
    }
    const notes=l.id==='M32'?[...l.targetNotes]:[];
    const pads=workshopKeys(l);
    const ends=[0,0,0];
    for(const n of writtenModel(l)){
      const voice=n.rowId?.startsWith('v2:')?2:1;
      if(l.id==='M32'&&voice===1)continue;
      const key=n.isRest?pads[0]:n.pitch||n.sound;
      assert.ok(pads.includes(key),`${l.id}: ${key}`);
      const f=l.allowedFigures.find(f=>values[f]===n.duration&&f.startsWith('rest')===!!n.isRest);
      assert.ok(f,`${l.id}: ${n.duration}`);
      const step=l.id==='M32'?n.step:ends[voice];
      notes.push(tile(l,key,f,step,voice));
      ends[voice]=step+n.duration;
    }
    assert.equal(checkWrittenExercise(l,notes),null,l.id);
  }
});
import { Clock, judge, award, report, position, nearest, pitchOf, voiceResult, schedule, responseWindows, smoothVoice, inTargetOctave } from '../gym/performance.js';
import { detectPitch } from '../engine/PitchMath.js';

test('five worlds, thirty games, twenty reproducible levels with reachable answers',()=>{
  assert.equal(new Set(games.map(g=>g.id)).size,30);
  for(let i=0;i<5;i++)assert.equal(games.filter(g=>g.world===i).length,6);
  for(const game of games){
    const sequences=new Set();
    for(let level=1;level<=20;level++){
      const x=generate(game,level,1);
      assert.deepEqual(x,generate(game,level,1));
      const notes=x.events.filter(e=>!e.rest);
      assert.ok(notes.length);
      const fingerprint=JSON.stringify(notes.map(e=>[e.at,e.target,e.duration,e.keys,e.to]));
      assert.ok(!sequences.has(fingerprint),`${game.id}: ${level}`);
      sequences.add(fingerprint);
      assert.ok(x.end*60/x.bpm>=30 && x.end*60/x.bpm<150);
      for(const [i,e] of notes.entries()){
        assert.ok(e.duration>0&&e.at>=0&&e.at+e.duration<=x.end+.0001,`${game.id} ${level}: ${e.at}`);
        assert.ok(e.target!=null&&e.keys.includes(e.target)&&e.keys.length<=15);
        assert.equal(nearest(notes,e.at,60/x.bpm,e.target),e);
        assert.ok(i===0||notes[i-1].at<=e.at);
        e.result=judge(e,e.target,0,x.windows);
      }
      assert.equal(report({score:10,best:1},x).hit,100);
      for(const c of x.cues)assert.ok(Number.isFinite(c.at)&&c.duration>0&&c.key!=null);
    }
  }
});

test('all games stay in C major including calibrated voices, cues and legacy keys',()=>{
  const check=m=>{
    if(typeof m==='number')assert.ok([0,2,4,5,7,9,11].includes(m%12),`unexpected MIDI note ${m}`);
  };
  for(const g of games)for(let level=1;level<=20;level++){
    const x=generate(g,level,51,{key:5,center:55+level%18,bassClef:level%2===0});
    assert.equal(x.root%12,0);
    for(const e of x.events){
      e.keys.forEach(check);
      [e.target,e.to,e.midi].forEach(check);
    }
    x.cues.forEach(c=>check(c.key));
  }
});

test('tonal memory grows from Do–Mi to the triad, pentatonic and full scale',()=>{
  for(let level=1;level<=20;level++){
    const allowed=[0,4];
    if(level>=3)allowed.push(7);
    if(level>=6)allowed.push(2);
    if(level>=8)allowed.push(9);
    if(level>=11)allowed.push(5);
    if(level>=13)allowed.push(11);
    for(const g of games){
      const x=generate(g,level,23,{center:56,high:58,low:55,focus:[62,65]});
      const pitches=x.events.flatMap(e=>[...e.keys,e.target,e.midi,e.to]).concat(x.cues.map(c=>c.key));
      for(const m of pitches)if(typeof m==='number')assert.ok(allowed.includes(m%12),`${g.id} ${level}: ${m}`);
      if(['sing','staff','fly','answer','run','band','echo'].includes(g.id)){
        const targets=x.events.filter(e=>!e.rest).map(e=>e.target);
        assert.deepEqual(new Set(targets.map(m=>m%12)),new Set(allowed),`${g.id} ${level}`);
        if(level<=3)assert.deepEqual(targets.slice(0,level===3?3:2),level===3?[60,64,67]:[60,64]);
      }
    }
  }
  for(const l of courses[1].levels.slice(0,9)){
    const keys=l.targetNotes.map(keyFor);
    assert.equal(keys[0],60);
    assert.deepEqual(new Set(keys),new Set(['M1','M2'].includes(l.id)?[60,64]:[60,64,67]));
  }
});

test('accompaniment and final chord respect the opening sound palette',()=>{
  for(const level of [1,2,3,6,11]){
    const x=generate(games.find(g=>g.id==='staff'),level,7,{instrument:'piano'});
    const clock=new Clock(x.bpm,1);
    const run={clock,tick:0,guide:0,cue:0,resume:0,waitAt:Infinity,superAt:0,best:12};
    const pitches=[];
    const audio={ctx:{},playSoundByName(){},playPitch:m=>pitches.push(m%12)};
    for(let i=0;i<clock.at(x.end+1)*20;i++){
      audio.ctx.currentTime=i/20;
      schedule(audio,x,run,{});
    }
    assert.deepEqual(new Set(pitches),new Set(level<3?[0,4]:level<6?[0,4,7]:level<11?[0,2,4,7]:[0,2,4,5,7]));
  }
});

test('all games accept teacher meters and respect duration boundaries',()=>{
  for(const meter of ['2/4','3/4','4/4','6/8'])for(const g of games)for(const l of [1,2,6,12,17,20]){
    const x=generate(g,l,59,{meter,seconds:20,notes:[60,64],center:62});
    assert.equal(x.beats,meter==='6/8'?2:+meter[0]);
    assert.ok(x.events.every(e=>e.keys.includes(e.target)&&e.duration>0&&e.at+e.duration<=x.end+.001));
  }
});

test('absolute time, delayed inputs and screen positions remain aligned after four minutes',()=>{
  const c=new Clock(109,2);
  for(const fps of [15,30,60,90])for(let i=0;i<fps*240;i+=11){
    const now=i/fps;
    assert.ok(Math.abs(c.at(c.beat(now+.184,184))-now)<1e-10);
  }
  for(const flow of ['fall','up','side','right','circle','depth']){
    assert.notDeepEqual(position(flow,1,.25,60),position(flow,0,.25,60));
    assert.deepEqual(position(flow,c.beat(c.at(10))-10,.25,60),position(flow,0,.25,60));
  }
  assert.deepEqual([60,62,64,65,67,69,71,72].map(degree),[0,1,2,3,4,5,6,7]);
});

test('scheduler books each beat only once across frame rates including compound meter',()=>{
  const x=generate(games[12],7,7,{meter:'6/8',seconds:120});
  for(const fps of [15,30,60]){
    const clock=new Clock(x.bpm,1);
    const run={clock,tick:0,guide:0,cue:0,resume:0,waitAt:Infinity,superAt:Infinity};
    const ticks=[];
    const audio={ctx:{},playSoundByName:(name,time)=>ticks.push(time),playPitch:()=>{}};
    for(let i=0;i<clock.at(x.end+1)*fps;i++){
      audio.ctx.currentTime=i/fps;
      schedule(audio,x,run,{click:true,quiet:true});
    }
    assert.deepEqual(ticks,Array.from({length:x.end+1},(_,i)=>clock.at(i)));
  }
});

test('separate accuracy from timing; a single event scores once, star mode starts at a bar',()=>{
  assert.deepEqual(responseWindows({gap:.25},.48,windows[3]),[40,60,60]);
  assert.equal(judge({target:60},60,0,windows[1],true).timing,null);
  const r={score:0,combo:0,best:0,energy:0,superAt:Infinity};
  for(let at=0;at<20;at++){
    const e={at,target:60};
    const result=judge(e,60,15,windows[3]);
    award(r,e,result,4);award(r,e,result,4);
  }
  assert.equal(r.best,20);assert.equal(r.superAt,20);
  const late=judge({target:60},60,180,windows[3]);
  assert.equal(late.correct,true);assert.equal(late.timing,0);
  award(r,{at:20},late,4);
  assert.ok(r.score>0&&r.best===20&&r.combo===0);
  assert.deepEqual([95,85,70,50,45].map(n=>adaptation([n,n,n])),['avanza','varia','ripeti','aiuta','semplifica']);
});

test('singing accepts the same note in different octaves, rejecting silence and wrong notes',()=>{
  const input=new Float32Array(4096);
  assert.equal(detectPitch(input,48000),null);
  assert.equal(pitchOf({isSilent:true}),null);
  assert.equal(voiceResult([],50).grade,0);
  for(const frequency of [110,220,330,440,880]){
    for(let i=0;i<input.length;i++)input[i]=Math.sin(i*2*Math.PI*frequency/48000)*.3;
    const midi=pitchOf({...detectPitch(input,48000),isConfident:true});
    assert.ok(Math.abs(midi-(69+12*Math.log2(frequency/440)))<.1);
    const samples=[.15,.35,.55,.75,.9].map(progress=>({progress,midi,goal:69}));
    assert.equal(voiceResult(samples,50).correct,frequency!==330);
  }
});

test('octave changes preserve live guidance, glissando scores and intonation errors',()=>{
  assert.equal(smoothVoice(69,57),57);
  assert.equal(smoothVoice(57,81),81);
  assert.equal(inTargetOctave(59.75,72),71.75);
  assert.equal(inTargetOctave(84.25,72),72.25);
  const phrase=[0,-12,12,-24,0].map((shift,i)=>{
    const goal=64+i*.5;
    return {goal,midi:goal+shift,progress:.15+i*.18};
  });
  const result=voiceResult(phrase,30);
  assert.equal(result.grade,3);
  assert.equal(result.stability,0);
  for(const shift of [-1,1]){
    const off=voiceResult(phrase.map(s=>({...s,midi:s.midi+shift})),30);
    assert.equal(off.correct,false);
    assert.equal(off.hint,shift>0?'Scendi ↓':'Sali ↑');
  }
});

test('microphone pitch follows frequency across phases and gains, including low notes',()=>{
  const detector=new PitchDetector();
  detector.buffer=new Float32Array(2048);
  detector.audioCtx={sampleRate:48000};
  detector.analyser={getFloatTimeDomainData(){}};
  assert.equal(pitchOf(detector._analyzeFrame().pitch),null);
  for(const hz of [110,146.83,220,261.63,277.18,440]){
    const expected=69+12*Math.log2(hz/440);
    for(const phase of [0,1.3,3.8,5.1])for(const gain of [.03,.12,.6]){
      for(let i=0;i<2048;i++)detector.buffer[i]=gain*Math.sin(i*2*Math.PI*hz/48000+phase);
      const pitch=detector._analyzeFrame().pitch;
      const midi=pitchOf(pitch);
      assert.ok(Math.abs(midi-expected)<.025,`${hz} Hz, phase ${phase}, gain ${gain}: ${midi}`);
      assert.ok(Math.abs(vocalY(midi,64)-vocalY(expected,64))<.45);
    }
  }
  for(let m=40;m<88;m+=.25){
    assert.ok(voiceHeight(m+.25)>voiceHeight(m));
    assert.ok(vocalY(m+.25,64)<vocalY(m,64));
  }
  assert.equal(pitchLabel(69),'LA4 · 440 Hz');
});
