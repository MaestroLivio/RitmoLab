import test from 'node:test';
import assert from 'node:assert/strict';
import { REPERTOIRE } from '../data/repertoire.js';
import { ALL_LEVELS } from '../data/curriculum.js';
import { barsOf, compoundPractice, extractBars, phraseExercise, activities, songFor, concertBar } from '../gym/phrases.js';
import { LESSONS,buildLessonScore,buildFullScore } from '../data/completePieces.js';
import { SONG_ORDER,SONG_PIECES,buildSongScore,buildSongFullScore } from '../data/songPieces.js';
import { courses, lessonExercise, lessonGame, missionTask, openingBar, practicePassage, replaceTile, repertoireLesson, reviewCandidates, tile } from '../gym/lessons.js';
import { writtenModel, checkWrittenExercise } from '../engine/WrittenExercise.js';
import { getMeter } from '../engine/Transport.js';
import { games, generate } from '../gym/music.js';
import { gameCard, guidedPair, souvenir } from '../gym/gameCards.js';
import { Clock, judge, judgeRelease, report, schedule, turnAt, voiceResult } from '../gym/performance.js';
import { breathAt, durationLabel, echoHidden, entrance, hiddenTarget, lastEcho, listeningPrompt, staffPlace } from '../gym/pilots.js';
import { nextSection, festivalCue, programme } from '../gym/festival.js';
import { scoreFromBar,stagePlan,fraCanon } from '../engine/Theatre.js';
import { buildConcert,originalForm } from '../data/concertForm.js';
import { concertWords } from '../data/concertLyrics.js';
import { activities as classActivities, classRound, durations, parsePlan, savePlan, template } from '../gym/classPlan.js';
import { evidence,observe } from '../gym/evidence.js';

test('guided introductions keep exactly two actions and a voluntary musical variation in 600 levels',()=>{
  for(const game of games)for(let l=1;l<=20;l++){
    const x=generate(game,l,77,{mode:'Passo dopo passo',help:true,bpm:80});
    const short=guidedPair(x);
    const actions=short.events.filter(e=>!e.rest);
    assert.equal(actions.length,2,game.id);
    assert.ok(short.cues.every(c=>c.at<short.end));
    assert.equal(souvenir(short),null);
    for(const e of actions)e.result={grade:3,key:e.target};
    assert.ok(souvenir(short).notes.every(n=>n.at>=0&&n.at<x.beats&&Number.isFinite(n.key)&&n.sound));
  }
});

test('six classroom plans and every activity work without microphone or individual options',()=>{
  assert.equal(Object.keys(durations).length,6);
  for(const minutes of Object.keys(durations)){
    const plan=template(minutes);
    assert.equal(plan.steps.reduce((n,s)=>n+s.minutes,0),+minutes);
    assert.deepEqual(parsePlan(JSON.stringify(plan)),plan);
  }
  const p=template(30);
  assert.equal(new Set(classActivities.map(a=>a.id)).size,153);
  for(const a of classActivities){
    p.steps[0].id=a.id;
    const r=classRound(p,{mode:'Adattiva',stations:true,teams:true});
    if(['invent','reflect'].includes(a.id)||a.notation){assert.equal(r,null);continue;}
    assert.ok(r.exercise.events.some(e=>!e.rest),a.id);
    assert.equal(r.options.mode,'Classe');
    assert.ok(!r.options.stations&&!r.options.teams);
    if(a.id==='ensemble')assert.deepEqual(new Set(r.exercise.events.map(e=>e.target)),new Set(p.groups));
  }
});

test('class plan backup, rollback, profile isolation, invalid and interrupted writes',()=>{
  const db=new Map();
  const storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
  const plan=template(5),long=template(60);
  savePlan(storage,'1',plan);savePlan(storage,'2',long);
  savePlan(storage,'1',long);
  assert.deepEqual(parsePlan(db.get('1.backup')),plan);
  savePlan(storage,'1',parsePlan(db.get('1.backup')));
  assert.deepEqual(parsePlan(db.get('1')),plan);
  assert.deepEqual(parsePlan(db.get('2')),long);
  assert.throws(()=>savePlan({...storage,setItem(){throw Error('quota');}},'1',long));
  assert.deepEqual(parsePlan(db.get('1')),plan);
  for(const bad of [{version:2},{index:90},{groups:['clap','clap','feet','hat']},{steps:[]},{steps:[{...plan.steps[0],id:'unknown'}]}])
    assert.throws(()=>parsePlan(JSON.stringify({...plan,...bad})));
});

test('suggestions require two comparable attempts, four answers, identical pair and aids',()=>{
  const sample={focus:[64,67],aids:[]};
  const exercise={game:{id:'echo'},seed:3,stage:2,bpm:80,events:Array.from({length:4},(_,at)=>({at,target:64,result:{key:67}}))};
  const check=(prev,x=exercise,data=sample)=>observe(prev,x,data,{mode:'Avventura'},false);
  const first=check(null);
  assert.equal(first.repeated,false);
  assert.ok(check(first).repeated);
  assert.ok(!check(first,{...exercise,bpm:85}).repeated);
  assert.ok(!check(first,exercise,{...sample,aids:['Ripetizione']}).repeated);
  assert.ok(!check(first,exercise,{...sample,focus:[67,64]}).repeated);
  const short={...exercise,events:exercise.events.slice(1)};
  assert.ok(!check(check(null,short),short).repeated);
  assert.equal(evidence({}).length,8);
  assert.ok(evidence({skills:{'Scelta sui tasti':[100]}}).every(([,value])=>!value));
});

test('113 song activities map every measure to its local section and support a final-bar restart',()=>{
  const scores=[...LESSONS.map(l=>buildLessonScore(l)),...SONG_ORDER.flatMap(id=>
    SONG_PIECES[id].lessons.map(l=>buildSongScore(id,l.play.layers,l.play.form)))];
  assert.equal(scores.length,113);
  let bars=0;
  for(const score of scores){
    const plan=stagePlan(score);
    const {barSteps}=getMeter(score.timeSignature);
    for(const cue of plan){
      const step=(cue.number-1)*barSteps;
      const span=score.spans.find(s=>s.first<=step&&s.last>step);
      assert.equal(cue.title,span.title);
      assert.equal((cue.local-1)*barSteps+span.first,step);
      bars++;
    }
    assert.equal(scoreFromBar(score,plan.length-1).totalSteps,barSteps);
  }
  assert.equal(bars,1693);
});

test('concert restart preserves residual MIDI duration, fractional timing and current chord',()=>{
  const score={timeSignature:'4/4',totalSteps:32,chords:[{step:0,midi:[60]},{step:24,midi:[62]}],
    tracks:[{notes:[{step:12,duration:8,midiTiming:{step:11.75,duration:8.5}},
      {step:20,duration:4,midiTiming:{step:20.25,duration:3.75}}]}]};
  const part=scoreFromBar(score,1);
  assert.deepEqual(part.tracks[0].notes.map(n=>n.midiTiming),[{step:0,duration:4.25},{step:4.25,duration:3.75}]);
  assert.deepEqual(part.chords,[{step:0,midi:[60]},{step:8,midi:[62]}]);
});

test('all concert bars keep section numbering, duration, mix and surviving notes on restart',()=>{
  let bars=0;
  for(const source of [buildFullScore(),...SONG_ORDER.map(id=>buildSongFullScore(id,{allVerses:true}))]){
    const score=buildConcert(source,originalForm(source),'original','base','base');
    score.mixer={muted:new Set(['voce2'])};
    const snapshot=JSON.stringify(score);
    const {barSteps}=getMeter(score.timeSignature);
    const plan=stagePlan(score);
    bars+=plan.length;
    for(const span of score.spans)assert.equal(plan[span.first/barSteps].local,1);
    for(const [index,cue] of plan.entries()){
      const start=index*barSteps;
      const part=scoreFromBar(score,index);
      assert.equal(part.totalSteps+start,score.totalSteps);
      assert.equal(part.mixer,score.mixer);
      assert.equal(cue.number,index+1);
      for(const [i,t] of score.tracks.entries()){
        const audible=t.notes.filter(n=>!n.isRest);
        assert.equal(cue.attacks.has(t.layerId),audible.some(n=>n.step>=start&&n.step<start+barSteps));
        assert.equal(cue.held.has(t.layerId),audible.some(n=>n.step<start&&n.step+n.duration>start));
        const kept=t.notes.filter(n=>n.step+n.duration>start);
        assert.equal(part.tracks[i].notes.length,kept.length);
        for(const [j,n] of part.tracks[i].notes.entries()){
          assert.equal(n.id,kept[j].id);
          assert.equal(n.step,Math.max(0,kept[j].step-start));
          assert.equal(n.step+n.duration+start,kept[j].step+kept[j].duration);
        }
      }
    }
    assert.throws(()=>scoreFromBar(score,plan.length),RangeError);
    assert.equal(JSON.stringify(score),snapshot);
  }
  assert.equal(bars,521);
});

test('Fra Martino: two full themes, second group and words delayed by two measures',()=>{
  const score=fraCanon(buildSongFullScore('fra'));
  const plan=stagePlan(score);
  assert.equal(plan.length,10);
  assert.deepEqual(plan.map(c=>[...c.attacks].join('+')),[
    'voce1','voce1',...Array(6).fill('voce1+voce2'),'voce2','voce2']);
  const delay=2*getMeter(score.timeSignature).barSteps;
  const events=t=>t.notes.map(n=>[n.step,n.pitch,n.duration]);
  assert.deepEqual(events(score.tracks[1]),events(score.tracks[0]).map(([s,p,d])=>[s+delay,p,d]));
  assert.deepEqual(concertWords(score,'voce2')[0].words,concertWords(score)[0].words.map(w=>({
    ...w,step:w.step+delay,end:w.end+delay})));
});

test('all 88 missions have guidance and each playable passage preserves authored attacks',()=>{
  const all=courses.flatMap(c=>c.levels);
  assert.equal(new Set(all.map(l=>l.id)).size,88);
  assert.equal(all.filter(l=>l.type==='tap').length,70);
  for(const l of all){
    assert.ok(missionTask(l)?.length,l.id);
    if(l.type!=='tap')continue;
    const snapshot=JSON.stringify(l);
    for(const second of l.targetNotesTrack2?.length?[false,true]:[false]){
      const {bars}=practicePassage(l,{second});
      const game=lessonGame(l);
      const full=lessonExercise(game,{second});
      const attacks=events=>events.filter(e=>!e.rest).map(e=>[e.at,e.target,e.duration]);
      const collected=[];
      for(const first of bars)for(const count of [1,2,4]){
        const p=practicePassage(l,{first,count,second,solo:true});
        const x=lessonExercise({...game,lesson:p.lesson},{second});
        assert.ok(x.events.some(e=>!e.rest),l.id);
        assert.ok(x.events.every(e=>e.at>=0&&e.at+e.duration<=x.end),l.id);
        assert.equal(x.cues.length,0);
        assert.equal(x.end,x.beats*(p.last-p.first+1));
        if(count===1)collected.push(...attacks(x.events).map(([at,k,d])=>[at+(first-1)*x.beats,k,d]));
      }
      assert.deepEqual(collected,attacks(full.events),l.id);
    }
    assert.equal(JSON.stringify(l),snapshot);
  }
});

test('canon practice starts on the true second entrance and preserves the other voice',()=>{
  for(const l of courses[1].levels.filter(l=>['M28','M29','M30'].includes(l.id))){
    const p=practicePassage(l,{second:true});
    assert.equal(p.first,3);
    const game=lessonGame(l);
    const x=lessonExercise({...game,lesson:p.lesson},{second:true});
    assert.equal(x.events.find(e=>!e.rest).at,0);
    assert.equal(lessonExercise(game,{second:true}).events.find(e=>!e.rest).at,2*x.beats);
    if(l.id!=='M28')assert.ok(x.cues.length);
  }
});

test('M32 fixes the second part without moving its entrances or overwriting the first part',()=>{
  const l=courses[1].levels.find(l=>l.id==='M32');
  const notes=writtenModel(l);
  const changed=replaceTile(l,notes,notes.at(-2),tile(l,'MI','quarter',24,2));
  assert.match(checkWrittenExercise(l,changed),/battuta 4/);
  assert.equal(changed.at(-1),notes.at(-1));
  assert.equal(replaceTile(l,notes,notes.at(-2),tile(l,'MI','half',24,2)),null);
  assert.equal(replaceTile(l,notes,notes[0],null),null);
  assert.equal(checkWrittenExercise(l,notes),null);
});

test('M40 duration changes preserve the other voice and reject overflow',()=>{
  const l=courses[1].levels.find(l=>l.id==='M40');
  const notes=writtenModel(l);
  assert.equal(replaceTile(l,notes,notes[0],tile(l,'MI','half',0,1)),null);
  const moved=replaceTile(l,notes,notes[0],tile(l,'MI','eighth',0,1));
  assert.equal(moved[1].step,2);
  assert.equal(moved.at(-1),notes.at(-1));
  const restored=replaceTile(l,moved,moved[0],tile(l,'DO','quarter',0,1));
  assert.equal(checkWrittenExercise(l,restored),null);
  assert.equal(new Set(restored.map(n=>n.id)).size,restored.length);
});

test('the two quest routes reuse the listening motif in voice and reading',()=>{
  const game=games.find(g=>g.id==='quest');
  for(let level=1;level<=20;level++)for(const voiceFirst of [true,false])for(const meter of ['2/4','3/4','4/4','6/8']){
    const x=generate(game,level,4,{voiceFirst,meter,pattern:meter==='2/4'?2:undefined});
    assert.equal(x.programme[2],voiceFirst?'fly':'staff');
    const pair=kind=>x.events.filter(e=>e.kind===kind&&!e.rest).slice(0,2).map(e=>e.midi??e.target);
    assert.deepEqual(pair('staff'),pair('high'));
    assert.deepEqual(pair('fly'),pair('high'));
  }
});

test('band alternates timbres without moving the notes or pulse',()=>{
  const game=games.find(g=>g.id==='band');
  const x=generate(game,6,2,{bandMode:'alternate',instrument:'piano'});
  const y=generate(game,6,2,{instrument:'piano'});
  const line=z=>z.events.map(e=>[e.at,e.target,e.duration]);
  assert.deepEqual(line(x),line(y));
  assert.deepEqual(x.roles.slice(0,4),['solo','solo','bass','bass']);
  assert.match(festivalCue(x,2*x.beats-1),/Tra poco: basso/);
  assert.equal(x.events.find(e=>e.at===2*x.beats).sound,'bass');
});

test('concert accepts only complete permutations, respects limits and ends without a backing chord',()=>{
  const game=games.find(g=>g.id==='final');
  const concertOrder=['sing','hunt','drum','band'];
  assert.deepEqual(programme('final',{concertOrder:['sing','sing','drum','band']}),programme('final'));
  assert.equal(programme('final',{concertOrder,orchestra:true}),null);
  const x=generate(game,4,2,{concertOrder,bpm:100,click:true});
  assert.deepEqual(x.events.filter(e=>e.transition).slice(0,4).map(e=>e.kind),concertOrder);
  assert.equal(festivalCue(x,x.end),'Tutti insieme · stop!');
  const clock=new Clock(x.bpm,0);
  const sounds=[];
  schedule({ctx:{currentTime:clock.at(x.end)},playPitch:()=>sounds.push(1),playSoundByName:()=>sounds.push(1)},x,
    {clock,tick:x.end,resume:0,waitAt:Infinity,guide:x.events.length,cue:x.cues.length},{click:true});
  assert.equal(sounds.length,0);
  const short=generate(game,4,2,{concertOrder,limit:1});
  assert.equal(nextSection(short,short.end-.1),null);
});

test('mixed games signal changes before the section, including listening bars',()=>{
  for(const game of games.filter(g=>['quest','master','final'].includes(g.id))){
    const x=generate(game,15,2);
    for(const e of x.events.filter(e=>e.transition&&e.at>=2*x.beats)){
      const start=Math.floor(e.at/(2*x.beats))*2*x.beats;
      const advance=game.id==='master'?x.beats:1;
      assert.equal(nextSection(x,start-advance-.1),null);
      assert.equal(nextSection(x,start-advance),e.kind);
      assert.equal(nextSection(x,start-1),e.kind);
      assert.equal(nextSection(x,start),null);
    }
    assert.equal(nextSection(x,x.end-.5),null);
  }
});

test('listening games conceal answers across mixed sections and retain explicit visual aids',()=>{
  for(const game of games)for(const level of [1,6,7,15,20]){
    const x=generate(game,level,2);
    for(const e of x.events){
      const hide=['high','hunt','bridge','detect','twins','echo'].includes(e.kind)||e.kind==='build'&&level>6;
      assert.equal(hiddenTarget(e,level,{}),hide);
      assert.equal(hiddenTarget(e,level,{mode:'Solo visuale'}),false);
      assert.equal(hiddenTarget(e,level,{mode:'Facilitata'}),false);
    }
  }
});

test('twin phrase signals follow the actual second cue group in all meters',()=>{
  for(const meter of ['2/4','3/4','4/4','6/8'])for(let level=1;level<=20;level++){
    const x=generate(games.find(g=>g.id==='twins'),level,1,{meter});
    const e=x.events[0],change=x.cues[e.pairSize].at;
    assert.match(listeningPrompt(e,change-.01,x.beats),/prima/);
    assert.match(listeningPrompt(e,change+.01,x.beats),/seconda/);
    assert.equal(listeningPrompt(e,e.at,x.beats),'');
  }
});

test('the rhythm train shows thirds and halves without decimal approximations',()=>{
  assert.deepEqual([0,.33,.5,2/3,1,1.33,1.5,2,2.67,4].map(durationLabel),
    ['0','⅓','½','⅔','1','1⅓','1½','2','2⅔','4']);
});

test('echo comparison keeps wrong keys and gaps without substituting model answers',()=>{
  const x=generate(games.find(g=>g.id==='echo'),1,1);
  assert.equal(lastEcho(x),null);
  x.events[0].result={key:64};
  assert.deepEqual(lastEcho(x).map(n=>[n.at,n.target,n.key]),[[0,60,64],[1,64,null]]);
  x.events[3].result={key:60};
  assert.deepEqual(lastEcho(x).map(n=>n.key),[null,60]);
});

test('echo is hidden from the first level; visual guidance is explicit',()=>{
  const game=games.find(g=>g.id==='echo');
  for(let level=1;level<=20;level++){
    const x=generate(game,level,1);
    assert.ok(echoHidden(x,{}));
    for(const o of [{demo:true},{mode:'Facilitata'},{mode:'Solo visuale'},{help:true}])
      assert.equal(echoHidden(x,o),false);
  }
});

test('voice rests and interrupted notes never count as sustained singing',()=>{
  const game=games.find(g=>g.id==='fly');
  const x=generate(game,5,1);
  const e=x.events.find(n=>n.breath);
  assert.ok(breathAt(x.events,e.at+e.duration+.1));
  assert.equal(breathAt(x.events,e.at),false);
  const frames=[.1,.2,.8,.9].map(progress=>({progress,goal:60,midi:60,afterSilence:progress===.8}));
  assert.equal(voiceResult(frames,50).grade,0);
  const key=judge(e,e.target,0,x.windows);
  const stats=report({}, {events:[{...e,samples:frames,result:key}]});
  assert.equal(stats.voiceCount,0);
  assert.equal(stats.choiceCount,1);
  assert.equal(stats.skills.Intonazione,undefined);
});

test('treble staff: bottom line is Mi and the first space is Fa',()=>{
  assert.deepEqual([60,62,64,65,67,69,71,72,74,76,77].map(staffPlace),
    ['Taglio sotto il rigo','Sotto la prima linea','Linea 1','Spazio 1','Linea 2','Spazio 2','Linea 3','Spazio 3','Linea 4','Spazio 4','Linea 5']);
});

test('the conductor prepares simultaneous entrances one pulse ahead and separates mistakes',()=>{
  const game=games.find(g=>g.id==='conduct');
  const x=generate(game,5,1,{orchestra:true});
  const chord=x.events.filter(e=>e.at===0);
  assert.ok(chord.length>1);
  assert.equal(entrance(x.events,-1.1),null);
  assert.deepEqual(entrance(x.events,-1),{lanes:chord.map(e=>e.keys.indexOf(e.target)),now:false});
  assert.equal(entrance(x.events,0).now,true);
  const e=chord[0];
  const results=[judge(e,e.keys[1],0,x.windows),judge(e,e.target,400,x.windows),{grade:0,correct:false}];
  const stats=report({}, {events:results.map(result=>({...e,result}))});
  assert.deepEqual(stats.groups,{total:3,right:1,onTime:1,missed:1,timed:true});
});

test('model and response use audio time, including the last beat and a resumed clock',()=>{
  const x=phraseExercise(extractBars(REPERTOIRE.fra,1,2),'echo',{bpm:80});
  assert.equal(turnAt(x,7.99),'listen');
  assert.equal(turnAt(x,8),'play');
  assert.equal(turnAt(x,16),'end');
  for(const fps of [30,60]){
    const clock=new Clock(80,32,4);
    for(let i=0;i<6*fps;i++){
      assert.equal(turnAt(x,clock.beat(32+i/fps)),i<3*fps?'listen':'play');
    }
  }
  const echo=generate(games.find(g=>g.id==='echo'),5,42);
  for(const e of echo.events)assert.equal(turnAt(echo,e.at),'play');
});

test('review suggestions exclude recent, undated and teacher-passed lessons',()=>{
  const today=Date.UTC(2026,11,21);
  const levels=[0,1,7,10,null].map(days=>({days}));
  const saved=l=>({completed:true,teacherPassed:l.days===10,
    completedAt:l.days===null?undefined:new Date(today-l.days*86400000).toISOString()});
  assert.deepEqual(reviewCandidates(levels,saved,today).map(r=>r.days),[7,1]);
});

test('opening bars are playable and do not replace the authored melody',()=>{
  const all=courses.flatMap(c=>c.levels);
  const m1=all.find(l=>l.id==='M1');
  assert.deepEqual(m1.targetNotes.slice(0,2).map(n=>n.midi),[60,64]);
  assert.deepEqual(repertoireLesson(m1).targetNotes.slice(0,2).map(n=>n.midi),[67,64]);
  for(const l of all.filter(l=>l.type==='tap')){
    const snapshot=JSON.stringify(l);
    const x=lessonExercise({...lessonGame(l),lesson:openingBar(l)});
    assert.equal(x.end,x.beats,l.id);
    assert.ok(x.events.some(e=>!e.rest),l.id);
    assert.ok(x.events.every(e=>e.at+e.duration<=x.end),l.id);
    assert.equal(JSON.stringify(l),snapshot,l.id);
  }
});

test('compound practice keeps two pulses per bar at both subdivision levels',()=>{
  for(const third of [false,true]){
    const x=compoundPractice(third,{bpm:60});
    assert.equal(x.beats,2);
    assert.equal(x.end,4);
    assert.equal(x.events.length,third?12:4);
    assert.deepEqual(x.events.filter(e=>e.accent).map(e=>e.at),[0,2]);
    assert.deepEqual(x.cues.filter(c=>c.key==='claves').map(c=>c.at),[0,1,2,3]);
    assert.ok(x.events.every(e=>e.kind==='drum'&&e.target==='clap'));
  }
});

test('release and help are independent of pitch, attack and notation',()=>{
  const event={at:1,duration:2,target:60};
  const result=judge(event,60,0,[50,100,150]);
  const hold={event,result,start:1};
  event.result=judgeRelease(hold,1.3);
  const stats=report({aids:new Set(['Attesa'])},{stage:8,events:[event]});
  assert.equal(stats.accuracy,100);
  assert.equal(stats.timing,100);
  assert.equal(stats.skills.Tenuta,0);
  assert.equal(stats.skills.Rilascio,0);
  assert.equal(stats.skills.Autonomia,undefined);
  assert.deepEqual(stats.aids,['Attesa']);
  assert.equal(judgeRelease(hold,3).released,true);
  assert.equal(judgeRelease(hold,3.4,true).releaseOffset,null);
  assert.equal(judgeRelease(hold,3.4,true).released,false);
});

test('Hei: one final attack across bars 8 and 9; no new attack in the tail',()=>{
  const song=REPERTOIRE.hei;
  const both=phraseExercise(extractBars(song,8,2),'staff',{bpm:80});
  assert.equal(both.events.at(-1).duration,1.5);
  assert.equal(both.events.at(-1).at,3.5);
  const tail=extractBars(song,9,1);
  assert.equal(tail.notes[0].continuation,true);
  assert.equal(phraseExercise(tail,'echo',{bpm:80}).cues.length,0);
});

test('concert practice keeps simultaneous xylophone attacks playable across all parts',()=>{
  let chords=0;
  for(const score of [buildFullScore(),...SONG_ORDER.map(id=>buildSongFullScore(id))]){
    for(let i=1;i<=barsOf(score);i++)for(const g of concertBar(score,i)){
      const x=lessonExercise(g,{bpm:80});
      assert.equal(x.end,x.beats);
      for(const e of x.events){
        if(x.events.some(m=>m!==e&&m.at===e.at))chords++;
        assert.ok(e.gap>0&&e.keys.includes(e.target)&&e.target!=null);
      }
    }
  }
  assert.ok(chords>0);
});

test('all lessons link to a score; five activities respect written attacks and ties',()=>{
  assert.equal(ALL_LEVELS.length,88);
  for(const l of ALL_LEVELS)assert.ok(songFor(l),l.id);
  for(const song of Object.values(REPERTOIRE)){
    const snapshot=JSON.stringify(song);
    for(let i=1;i<=barsOf(song);i++){
      const part=extractBars(song,i,2);
      assert.equal(part.chords[0].step,0);
      assert.ok(part.notes.every(n=>n.step>=0&&n.duration>0&&n.step+n.duration<=part.totalSteps));
      for(const id of Object.keys(activities)){
        const x=phraseExercise(part,id,{bpm:60});
        assert.equal(x.end,part.totalSteps/getMeter(song.timeSignature).pulseSteps*(id==='echo'?2:1));
        const targets=x.events.filter(e=>!e.rest);
        if(song===REPERTOIRE.hei&&i===9&&id!=='drum'){
          assert.equal(targets.length,0);
          continue;
        }
        assert.ok(targets.length);
        for(const e of targets){
          assert.ok(e.keys.includes(e.target)&&e.target!=null&&e.at+e.duration<=x.end+.001);
          e.result=judge(e,e.target,0,x.windows);
        }
        assert.equal(report({score:10,best:1},x).hit,100);
      }
    }
    assert.equal(JSON.stringify(song),snapshot);
  }
});

test('Fra Martino: listen before responding, no unintended repetition or double tempo',()=>{
  const phrase=extractBars(REPERTOIRE.fra,1,2);
  const x=phraseExercise(phrase,'echo',{bpm:76});
  assert.deepEqual(x.cues.map(c=>c.key),[60,62,64,60,60,62,64,60]);
  assert.deepEqual(x.events.map(e=>e.at),[8,9,10,11,12,13,14,15]);
  assert.equal(phraseExercise(extractBars(REPERTOIRE.row,1,1),'staff',{bpm:60}).end,2);
});

test('600 configurations × 10 seeds: playable events, complete bars and stable generator',()=>{
  for(const g of games)for(let level=1;level<=20;level++)for(let seed=1;seed<=10;seed++){
    const x=generate(g,level,seed);
    const key=`${g.id} ${level}/${seed}`;
    assert.equal(x.end%x.beats,0,key);
    assert.ok(x.events.some(e=>!e.rest),key);
    assert.ok(x.events.every(e=>e.duration>0&&e.at>=0&&e.at+e.duration<=x.end+.001&&
      (e.rest||e.keys.includes(e.target))),key);
    assert.ok(x.cues.every(c=>Number.isFinite(c.at)&&c.duration>0&&c.key!=null),key);
    assert.equal(JSON.stringify(x.events),JSON.stringify(generate(g,level,seed).events),key);
  }
});

test('four minutes of absolute timing tolerate dropped frames and independent offsets',()=>{
  for(const fps of [30,60]){
    const clock=new Clock(97,5);
    for(let frame=0;frame<=240*fps;frame++){
      if(frame%19===1)continue;
      const now=5+frame/fps;
      for(const delay of [-55,0,180]){
        assert.ok(Math.abs(clock.at(clock.beat(now+delay/1000,delay))-now)<1e-9);
      }
    }
  }
});
test('all 600 game cards describe the exact sequence and link to a practice activity',()=>{
  const ids=new Set();
  for(const game of games)for(let level=1;level<=20;level++){
    const card=gameCard(game,level,15,{bpm:80});
    const x=generate(game,level,15,{bpm:80});
    assert.ok(activities[card.activity]&&card.strategy&&card.keys.length);
    assert.equal(card.actions,x.events.filter(e=>!e.rest).length);
    assert.equal(card.bars,x.end/x.beats);
    assert.ok(card.seconds>0&&Number.isFinite(card.seconds));
    assert.ok(x.events.every(e=>turnAt(x,e.at)!=='listen'));
    ids.add(card.id);
  }
  assert.equal(ids.size,600);
});
