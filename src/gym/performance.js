import { clamp, instruments } from './music.js';
import { scheduleBridge } from './bridgeBand.js';

// Physical output time, display offset and response offsets are independent.
export class Clock {
  constructor(bpm, time, beat=0) {
    this.period=60/bpm;
    this.origin=time-beat*this.period;
  }
  at(beat){return this.origin+beat*this.period;}
  beat(time,offsetMs=0){return (time-this.origin-offsetMs/1000)/this.period;}
}
export function turnAt(exercise,beat){
  if(beat<0)return 'count';
  if(beat>=exercise.end)return 'end';
  return exercise.listenTurns?.some(([start,end])=>beat>=start&&beat<end)?'listen':'play';
}
export function nearest(events,beat,period,key) {
  let best, distance=Infinity;
  for(const e of events){
    if(e.at>beat+.5/period)break;
    if(e.result||e.skip||e.rest||e.at<beat-.5/period)continue;
    const gap=Math.abs(e.at-beat);
    if(gap<distance || gap===distance && e.target===key){distance=gap;best=e;}
  }
  return best;
}
export function responseWindows(event,period,limits) {
  const max=(event.gap??Infinity)*period*500;
  return limits.map(limit=>Math.min(limit,max));
}
export function judge(e,key,delta,windows,relaxed=false) {
  const correct=e.free||e.target===key;
  const ms=Math.abs(delta);
  const timing=ms<=windows[0]?3:ms<=windows[1]?2:ms<=windows[2]?1:0;
  const grade=correct?(relaxed?3:timing):0;
  return {correct,timing:relaxed?null:timing,delta,grade,key,hint:!correct?'Riprova!':relaxed?'Bene!':
    ['Quasi!', 'Bene!', 'Super!', 'Perfetto!'][grade]+(grade<2?(delta<0?' · anticipi':' · ritardi'):'')};
}
// Duration starts at the physical attack; release is relative to the written end.
// A timeout is a lower bound on duration, never a measured release.
export function judgeRelease({event,result,start},beat,timeout=false){
  const heldBeats=Math.max(0,beat-start);
  const sustained=heldBeats>=event.duration*.66;
  const offset=beat-(event.at+event.duration);
  const released=!timeout&&Math.abs(offset)<=Math.min(.3,event.duration/4)+1e-8;
  const hint=!sustained?'Tieni più a lungo':timeout?'Ricorda di lasciare il tasto':
    !released?(offset<0?'Lascia più tardi':'Lascia prima'):result.hint;
  return {...result,grade:sustained?result.grade:0,sustained,released,
    heldBeats:timeout?null:heldBeats,releaseOffset:timeout?null:offset,hint};
}
export function pitchOf(pitch) {
  const hz=pitch?.exactFrequency??pitch?.frequency;
  return pitch?.isConfident && !pitch.isSilent && Number.isFinite(hz)&&hz>0?69+12*Math.log2(hz/440):null;
}
// Compare pitch classes while preserving fractional semitones and glissandi.
export function inTargetOctave(midi,goal){
  return midi-12*Math.round((midi-goal)/12);
}
export function smoothVoice(previous,midi){
  if(midi==null||previous==null)return midi;
  // Never interpolate through unrelated notes when the singer changes octave.
  return .65*midi+.35*inTargetOctave(previous,midi);
}
export function voiceResult(samples,cents) {
  if(samples.length<3)return {correct:false,grade:0,hint:'Nessuna voce · prova i tasti'};
  const errors=samples.map(s=>(inTargetOctave(s.midi,s.goal)-s.goal)*100);
  const mean=errors.reduce((a,b)=>a+b)/errors.length;
  const stability=Math.sqrt(errors.reduce((a,b)=>a+(b-mean)**2,0)/errors.length);
  const inTune=errors.filter(x=>Math.abs(x)<=(cents||180)).length/errors.length;
  // Silent frames split a gesture. Do not count the gap as sung time.
  let start=samples[0].progress,duration=0;
  for(const sample of samples){
    if(sample.afterSilence)start=sample.progress;
    duration=Math.max(duration,sample.progress-start);
  }
  const correct=duration>=.3 && inTune>=.55;
  return {correct,grade:correct?(inTune>.84?3:2):0,stability,mean,duration,
    hint:correct?'Super!':duration<.3?'Tieni ancora':mean>0?'Scendi ↓':'Sali ↑'};
}
export function award(run,event,result,beats) {
  if(event.result)return;
  event.result=result;
  run.flash=result.hint;
  run.flashAt=event.at;
  if(!result.grade){run.combo=0;return;}
  run.combo++;
  run.best=Math.max(run.best,run.combo);
  run.score+=result.grade*10*(run.combo>=5?2:1)*(event.at>=run.superAt&&event.at<run.superAt+4*beats?2:1);
  if(++run.energy>=20){
    run.superAt=(Math.floor(event.at/beats)+1)*beats;
    run.energy=0;
  }
}
export function report(run,exercise) {
  const notes=exercise.events.filter(e=>!e.rest && !e.skip);
  const percent=(items,test)=>items.length?Math.round(items.filter(test).length*100/items.length):null;
  const timed=notes.filter(e=>e.result?.timing!=null);
  const accuracy=percent(notes,e=>e.result?.correct)??0;
  const timing=percent(timed,e=>e.result.timing>0);
  const pauses=exercise.events.filter(e=>e.rest);
  const hit=Math.round(100*notes.filter(e=>e.result?.grade>0).length/
    Math.max(1,notes.length+pauses.filter(e=>e.played).length));
  const mistakes=notes.filter(e=>!e.result?.correct&&typeof e.result?.key==='number'&&typeof e.target==='number');
  const pair=mistakes.sort((a,b)=>mistakes.filter(e=>e.target===b.target).length-mistakes.filter(e=>e.target===a.target).length)[0];
  const skills={};
  if(timing!=null)skills['Precisione ritmica']=timing;
  if(timed.length){
    skills['Ingressi senza anticipo']=percent(timed,e=>e.result.delta>=-40);
    skills['Ingressi senza ritardo']=percent(timed,e=>e.result.delta<=40);
  }
  for(const [name,kinds] of Object.entries({
    'Lettura':['staff','post','drop','rock','run','band'],
    'Altezze':['high','hunt','twins'],'Memoria':['echo','bridge','build','duel'],
    'Timbro':['detect'],'Coordinazione':['body','crazy','conduct','jump'],
    'Pulsazione':['drum','train','duel'],'Note':['drop','hunt','build','run'],
  })){
    const subset=notes.filter(e=>kinds.includes(e.kind)&&!e.result?.pulseOnly);
    if(subset.length)skills[name]=percent(subset,e=>e.result?.correct);
  }
  const sung=notes.filter(e=>e.result?.stability!=null);
  const choices=notes.filter(e=>e.vocal&&e.result?.key!=null);
  const entries=notes.filter(e=>e.kind==='conduct');
  const groups=entries.length?{
    total:entries.length,
    right:entries.filter(e=>e.result?.correct).length,
    onTime:entries.filter(e=>e.result?.timing>0).length,
    missed:entries.filter(e=>e.result?.key==null).length,
    timed:entries.some(e=>e.result?.timing!=null),
  }:null;
  if(choices.length)skills['Scelta sui tasti']=percent(choices,e=>e.result.correct);
  if(sung.length){
    skills.Intonazione=percent(sung,e=>e.result.correct);
    skills['Stabilità vocale']=percent(sung,e=>e.result.stability<55);
  }
  const holds=notes.filter(e=>e.result?.sustained!=null);
  if(holds.length){
    skills.Tenuta=percent(holds,e=>e.result.sustained);
    skills.Rilascio=percent(holds,e=>e.result.released);
  }
  return {accuracy,timing,hit,skills,aids:[...(run.aids||[])],holdCount:holds.length,
    groups,voiceCount:sung.length,choiceCount:choices.length,
    silence:percent(pauses,e=>!e.played),score:run.score,best:run.best,early:timed.filter(e=>e.result.delta<-40).length,
    late:timed.filter(e=>e.result.delta>40).length,focus:pair?[pair.target,pair.result.key]:[],
    stable:percent(notes.filter(e=>e.result?.stability!=null),e=>e.result.stability<55),
    stars:hit>=95?3:hit>=80?2:hit>=50?1:0};
}

// Extra colours for ear training: partials, attack, decay. Syntheses, not samples.
const colours={
  guitar:[[1,.6,.35,.08],.006,.25],violin:[[1,.8,.55,.42,.3,.2],.085,.8],
  trumpet:[[.5,1,.86,.55,.3],.025,.6],clarinet:[[1,0,.7,0,.35],.045,.8],
  sax:[[1,.28,.8,.6,.1],.055,.5],harp:[[1,.3,.1,.05,.22],.005,.15],
  marimba:[[1,0,0,.45],.008,.07],snare:[[1,.8,.6,.6,.4,.4],.002,.01],
  conga:[[1,.25,.5],.004,.04],djembe:[[1,.75,.22,.35],.004,.02],
};
export function sound(audio,key,t,duration=.32,voice='piano',volume=.52) {
  const name=instruments[key]?key:voice;
  const midi=typeof key==='number'?key:({conga:48,djembe:42,snare:52}[name]??64);
  if(colours[name]){
    const [partials,attack,decay]=colours[name];
    partials.forEach((value,i)=>{
      if(!value)return;
      const osc=audio.ctx.createOscillator(), gain=audio.ctx.createGain();
      osc.frequency.value=440*2**((midi-69)/12)*(i+1);
      gain.gain.setValueAtTime(0,t);
      const peak=volume*value*.19;
      gain.gain.linearRampToValueAtTime(peak,t+Math.min(attack,duration*.5));
      gain.gain.exponentialRampToValueAtTime(peak*decay,t+duration);
      gain.gain.linearRampToValueAtTime(0,t+duration+.04);
      osc.connect(gain).connect(audio.performanceMixer.buses.get('piano')??audio.master);
      audio.voices.add(osc);
      osc.onended=()=>{audio.voices.delete(osc);osc.disconnect();gain.disconnect();};
      osc.start(t);osc.stop(t+duration+.05);
    });
  } else if(['choir','flute','piano','bass','xylophone','glockenspiel'].includes(name)){
    audio.playPitch(midi,duration,t,volume,name);
  } else audio.playSoundByName(name,t,volume);
}

export function schedule(audio,exercise,run,options) {
  const {clock}=run;
  const {beats,root,game,events,cues,end}=exercise;
  const now=audio.ctx.currentTime;
  const horizon=Math.min(end+1,clock.beat(now+.16),run.waitAt,run.loopBar==null?Infinity:run.loopBar+beats);
  const play=(key,beat,length,voice,volume)=>{
    if(options.mode==='Solo visuale'||clock.at(beat)<now-.05)return;
    sound(audio,key,clock.at(beat),length*clock.period,voice,volume);
  };
  if(run.band&&!run.studio&&options.mode!=='Solo visuale'&&!options.quiet)
    scheduleBridge(audio,run,horizon,game.id==='jump'&&exercise.level===3?options.bridgeVolume??1:options.studioVolume??.75);
  while(run.tick<horizon){
    const t=run.tick++;
    const down=t%beats===0;
    if(t===end&&game.id==='final'&&exercise.programme)continue;
    if(t<run.resume||t<0||options.click)play(down?'accent':'tick',t,.2,null,.38);
    if(options.freeVoice&&t===run.resume-2){
      const first=events.find(e=>!e.rest&&e.at>=run.resume);
      if(first)play(first.target,t,.7,'piano',.32);
    }
    if(t<run.resume||t<0)continue;
    if(t===end){
      if(exercise.phrase)continue;
      const opening=exercise.level<3||['M1','M2'].includes(game.lesson?.id);
      for(const n of opening?[0,4,12]:[0,4,7,12])play(root+n,t,1,'piano',.26);
      continue;
    }
    if(run.band||run.studio)continue;
    const [bass,harmony=bass]=exercise.backing?.[t]||[];
    const section=exercise.programme?.[Math.floor(t/(2*beats))%4];
    if(['high','hunt','detect','echo','fly','sing'].includes(section))continue;
    const playingBass=exercise.roles?.[Math.floor(t/beats)]==='bass';
    const star=t>=run.superAt && t<run.superAt+beats*4;
    if(!options.quiet&&!game.lesson&&game.world!==0&&!['fly','answer','choir','duel'].includes(game.id)){
      if(down&&bass!=null&&!playingBass)play(bass-12,t,.85,'bass',.24);
      if(options.harp&&bass!=null)play(down?bass:harmony,t,.7,'harp',.21);
      const groove=['claves','triangle','kick','hat','tambourine'][game.world];
      play(down?'kick':groove,t,.3,null,game.world===0?.08:.2);
      if(harmony!=null&&(game.world>=2||run.best>=10||star))play(harmony,t+.5,.25,exercise.instrument,playingBass?.24:.13);
      if(bass!=null&&(star||run.combo>=30))play(bass+12,t,.4,'glockenspiel',.21);
    }
  }
  while(run.cue<cues.length&&cues[run.cue].at<horizon){
    const c=cues[run.cue++];
    // Keep the partner in a duet, but leave the singer's melody out of Studio.
    if(run.pilot?.vocalGame)continue;
    play(c.key,c.at,c.duration,c.sound,c.volume);
  }
  while(run.guide<events.length&&events[run.guide].at<horizon){
    const e=events[run.guide++];
    if(e.rest||options.orchestra&&run.enabled.size&&!run.enabled.has(e.target))continue;
    if(options.orchestra||options.demo||options.mode==='Solo ascolto'&&!['hunt','high','detect','twins'].includes(e.kind))
      play(run.band&&e.target==='Salta'?'kick':e.target,e.at,e.duration*.8,e.sound,e.accent?.55:.39);
  }
}

export function position(flow,remaining,lane,height) {
  const x=140+remaining*595, y=height;
  if(flow==='fall')return [90+lane*560,235-remaining*215,1];
  if(flow==='up')return [90+lane*560,65+remaining*220,1];
  if(flow==='depth')return [360+(lane-.5)*510*(1-remaining),240-remaining*188,clamp(1.15-remaining*.76,.39,1.3)];
  if(flow==='circle')return [360-111*Math.sin(remaining*5.25),148+111*Math.cos(remaining*5.25),1];
  return [x,y,1];
}
