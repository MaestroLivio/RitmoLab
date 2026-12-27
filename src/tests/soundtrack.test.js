import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {games,generate} from '../gym/music.js';
import {courses,lessonGame,lessonExercise} from '../gym/lessons.js';
import {cues,gameStyles,lessonStyle,lessonCue} from '../gym/soundtrack.js';
import {accompaniment,accompanimentStyle} from '../gym/accompaniment.js';
import {compatiblePilot} from '../gym/pilotStudio.js';
import {playStudio} from '../gym/bridgeStudio.js';
import {practicePassage} from '../gym/lessons.js';
import {Clock,schedule} from '../gym/performance.js';
import {brazil,latinIds,latinMixes,triadIds} from '../gym/latin.js';

test('Ensemble covers every mix and leaves all rests and comparison excerpts free',()=>{
  const score=JSON.parse(execFileSync(process.execPath,['scripts/studio-ensemble.mjs'],{maxBuffer:2e6}));
  assert.equal(new Set(score.cues.map(c=>c.file)).size,94);
  const notes=Object.values(score.tracks).flat();
  for(const cue of score.cues){
    const time=t=>cue.offset+t*76/cue.bpm;
    const layer=notes.filter(n=>n.start_time>=cue.offset&&n.start_time<time(cue.end));
    assert.ok(layer.length>0,cue.file);
    for(const [a,z] of cue.stops)
      assert.ok(layer.every(n=>n.start_time>=time(z)-1e-6||n.start_time+n.duration<=time(a)),cue.file);
    if(cue.file.startsWith('ponte-'))assert.ok(cue.stops.some(([a,z])=>a===4&&z===16));
    assert.ok(statSync(new URL(`../../public/samples/${cue.file}.mp3`,import.meta.url)).size>30000);
  }
});

test('Latin arrangements fit both voice games, the triad studies and Brazilian lessons',()=>{
  const used=new Set();
  function verify(x,style,mix){
    const o={mode:'Avventura',vocalStyle:style};
    assert.equal(compatiblePilot(x,o)?.mix,mix);
    assert.equal(compatiblePilot(x,o,true),null);
    assert.equal(compatiblePilot({...x,end:x.end-1},o),null);
    assert.equal(compatiblePilot(x,{...o,quiet:true}),null);
    used.add(mix);
  }
  for(const style of latinIds){
    for(const g of games.filter(g=>['fly','sing'].includes(g.id)))
      for(const level of [1,2,3])verify(generate(g,level,568,{}),style,`${style}-${level}`);
    for(const l of courses[1].levels.filter(l=>triadIds.includes(l.id)))
      verify(lessonExercise(lessonGame(l)),style,`${style}-triade`);
  }
  for(const l of courses.flatMap(c=>c.levels).filter(l=>Object.hasOwn(brazil,l.id))){
    const [bpm,beats,bars,style]=brazil[l.id];
    const x=lessonExercise(lessonGame(l));
    assert.deepEqual([x.bpm,x.beats,x.end],[bpm,beats,bars*beats]);
    verify(x,undefined,`${style}-${l.id.toLowerCase()}`);
  }
  assert.deepEqual(used,new Set(latinMixes));
  assert.equal(used.size,26);
  for(const mix of used)assert.ok(statSync(new URL(`../../public/samples/piloti/${mix}.mp3`,import.meta.url)).size>100000);
});

test('Pop and R&B leave the entire vocal response free, including breaths',()=>{
  const worker=readFileSync(new URL('../../public/sw.js',import.meta.url),'utf8');
  for(const id of ['fly','sing'])for(const level of [1,2,3])for(const vocalStyle of ['Pop','R&B']){
    const game=games.find(g=>g.id===id);
    const o={mode:'Avventura',vocalStyle,freeVoice:true};
    const x=generate(game,level,99,o);
    const pilot=compatiblePilot(x,o);
    const mix=`${vocalStyle==='Pop'?'sing':'fly'}-${level}`;
    assert.equal(pilot.mix,mix);
    assert.ok(worker.includes(`'${mix}'`));
    assert.ok(statSync(new URL(`../../public/samples/piloti/${mix}.mp3`,import.meta.url)).size>900000);
    assert.equal(compatiblePilot(x,o,true),null);
    assert.equal(compatiblePilot(generate(game,level,99,{seconds:20}),o),null);
    const breaths=x.events.filter(e=>e.breath);
    assert.equal(breaths.length,3);
    const run={pilot,studio:true,clock:new Clock(x.bpm,0),tick:0,resume:0,cue:0,guide:0,waitAt:Infinity};
    // No synth calls allowed between count-in and ending, even at cue boundaries.
    const audio={ctx:{currentTime:0},playNote(){assert.fail('doubled vocal cue');}};
    for(let beat=0;beat<x.end-.25;beat+=.1){
      audio.ctx.currentTime=run.clock.at(beat);
      schedule(audio,x,run,o);
    }
    assert.equal(run.cue,x.cues.length);
    breaths[0].breath=0;
    assert.equal(compatiblePilot(x,o),null);
  }
});

test('Studio pilots require the exact exercise, part, clock and compatible input',()=>{
  const worker=readFileSync(new URL('../../public/sw.js',import.meta.url),'utf8');
  for(const [id,mix,bpm,second=false] of [['M1','do-mi',80],['M2','do-mi',80],['R1','battito',75],
    ...[3,4,5,6,7].map(i=>[`M${i}`,`m${i}`,80]),
    ['M25','bordone',85],['M25','duetto',85,true],['drum','tamburo',76]]){
    const o={mode:'Avventura',second};
    const l=courses.flatMap(c=>c.levels).find(v=>v.id===id);
    const x=l?lessonExercise(lessonGame(l),o):generate(games.find(g=>g.id===id),3,1,o);
    assert.deepEqual(compatiblePilot(x,o),{id,mix,bpm});
    assert.ok(worker.includes(`'${mix}'`));
    assert.ok(statSync(new URL(`../../public/samples/piloti/${mix}.mp3`,import.meta.url)).size>200000);
    assert.equal(compatiblePilot(x,o,true),null);
    assert.equal(compatiblePilot({...x,bpm:bpm+1},o),null);
    if(l)assert.equal(compatiblePilot(lessonExercise(lessonGame(practicePassage(l).lesson),o),o),null);
    if(id==='M25')assert.equal(compatiblePilot(x,{...o,second:!second}),null);
    for(const override of [{mode:'Solo visuale'},{mode:'Zen'},{quiet:true},{demo:true},{single:true},{studioVolume:0},{orchestra:true}])
      assert.equal(compatiblePilot(x,{...o,...override}),null);
    const altered=structuredClone(x);
    altered.events[0].duration/=2;
    assert.equal(compatiblePilot(altered,o),null);
  }
});

test('resuming a Studio lesson uses the lesson tempo for offset and remaining time',()=>{
  const gain={connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}};
  let start;
  const source={connect:()=>gain,start:(...args)=>{start=args;}};
  const audio={voices:new Set(),ctx:{createGain:()=>gain,createBufferSource:()=>source}};
  playStudio(audio,{},12,4,12,.75,60/80);
  assert.deepEqual(start,[12,3,9]);
});

test('45 Studio mixes cover all worlds, games and lesson IDs offline',()=>{
  const ids=new Set(cues.map(([id])=>id));
  assert.equal(ids.size,45);
  const worker=readFileSync(new URL('../../public/sw.js',import.meta.url),'utf8');
  for(const id of ids){
    assert.ok(statSync(new URL(`../../public/samples/studio/${id}.mp3`,import.meta.url)).size>30000);
    assert.ok(worker.includes(id));
  }
  assert.deepEqual(Object.keys(gameStyles),games.map(g=>g.id));
  for(const g of games)assert.ok(ids.has(g.id));
  const lessons=courses.flatMap(c=>c.levels);
  assert.equal(lessons.length,88);
  for(const l of lessons)assert.ok(ids.has(lessonCue(lessonStyle(l.id))));
});

test('adaptive ensemble respects written silences and keeps assessments independent',()=>{
  const opt={ensemble:true};
  function verify(x){
    const original=structuredClone(x);
    const notes=accompaniment(x,opt);
    assert.deepEqual(x,original);
    assert.equal(accompaniment(x,{}),null);
    assert.equal(accompaniment(x,opt,true),null);
    for(const override of [{mode:'Solo visuale'},{quiet:true},{orchestra:true},{single:true},{demo:true}])
      assert.equal(accompaniment(x,{...opt,...override}),null);
    if(!accompanimentStyle(x.game,x.level)){
      assert.equal(notes,null);
      return 0;
    }
    assert.ok(notes?.length,x.game.lesson?.id??x.game.id);
    const rests=x.events.filter(e=>e.rest);
    for(const [i,n] of notes.entries()){
      assert.ok(n.pitch>=0&&n.pitch<128&&n.duration>0&&n.at>=0&&n.at+n.duration<=x.end);
      if(i)assert.ok(n.at>=notes[i-1].at);
      assert.ok(!rests.some(e=>n.at<e.at+e.duration&&n.at+n.duration>e.at+1e-8));
      if(x.game.lesson)assert.ok(x.cues.some(c=>c.at<=n.at&&c.at+c.duration>=n.at+n.duration));
    }
    return 1;
  }
  let levels=0,lessons=0;
  for(const game of games)for(let l=1;l<=20;l++)levels+=verify(generate(game,l,1,{}));
  for(const l of courses.flatMap(c=>c.levels)){
    if(l.type==='tap')lessons+=verify(lessonExercise(lessonGame(l)));
    else assert.equal(accompanimentStyle(lessonGame(l)),null);
  }
  assert.equal(levels,179);
  assert.equal(lessons,37);
});
