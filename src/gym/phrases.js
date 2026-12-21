import { REPERTOIRE } from '../data/repertoire.js';
import { getMeter, toMidi } from '../engine/Transport.js';
import { games } from './music.js';
import { lessonExercise } from './lessons.js';
import { concertParts } from '../engine/ScoreLayout.js';

export const activities = {echo:'Imita', drum:'Batti', fly:'Canta', staff:'Leggi', final:'Suona insieme'};
export const songFor = lesson => Object.keys(REPERTOIRE).find(id=>REPERTOIRE[id]===lesson.song);
export const barsOf = song => Math.ceil(song.totalSteps/getMeter(song.timeSignature).barSteps);

export function concertBar(score,first){
  return concertParts(score).flatMap(part=>{
    const phrase=extractBars({...score,notes:part.targetNotes,chords:score.chords||[]},first,1);
    if(!phrase.notes.length)return [];
    const rhythm=part.section==='rhythm';
    const kind=rhythm?'body':'staff';
    const lesson={section:part.section,areaNumber:1,timeSignature:score.timeSignature,
      targetNotes:phrase.notes.map(n=>n.referencePitch?{...n,pitch:n.referencePitch,midi:toMidi(n.referencePitch,n.accidental||0)}:n),
      totalSteps:phrase.totalSteps};
    return [{...games.find(g=>g.id===kind),kind,lesson,part:part.id}];
  });
}

export function extractBars(song, first, count) {
  const {barSteps} = getMeter(song.timeSignature);
  const start = (first-1)*barSteps;
  const end = Math.min(start+barSteps*count,song.totalSteps);
  const notes = song.notes.filter(n=>n.step<end && n.step+n.duration>start).map(n=>({
    ...n, step:Math.max(n.step,start)-start,
    duration:Math.min(end,n.step+n.duration)-Math.max(n.step,start),
  }));
  const chords = song.chords.filter((c,i)=>c.step<end && (song.chords[i+1]?.step??Infinity)>start)
    .map(c=>({...c,step:Math.max(0,c.step-start)}));
  return {notes,chords,totalSteps:end-start,timeSignature:song.timeSignature};
}

export function phraseExercise(phrase,activity,options) {
  const {notes,totalSteps,timeSignature}=phrase;
  const {pulseSteps:unit}=getMeter(timeSignature);
  const rhythm=activity==='drum';
  const melody=notes.map(n=>({...n,midi:n.isRest?undefined:toMidi(n.pitch,n.accidental||0)}));
  const targetNotes=rhythm?Array.from({length:totalSteps/unit},(_,i)=>({
    step:i*unit,duration:unit,sound:'clap',
  })):melody;
  const lesson={section:rhythm?'rhythm':'melody',areaNumber:1,timeSignature,totalSteps,targetNotes,
    guide:rhythm?melody:[]};
  const game={...games.find(g=>g.id===activity),kind:activity,lesson};
  const x=lessonExercise(game,{...options,second:false,stage:options.stage||({staff:6,fly:2,final:5}[activity]||2)});
  x.events.forEach(e=>{e.vocal=activity==='fly';});
  x.phrase=true;
  if(activity==='echo'&&!options.demo){
    x.level=7;
    x.cues=x.events.filter(e=>!e.rest).map(e=>({at:e.at,key:e.target,sound:e.sound,duration:e.duration*.9,volume:.45}));
    x.events.forEach(e=>{e.at+=x.end;});
    x.end*=2;
  }
  if(activity==='final'){
    for(let i=0;i<totalSteps;i+=unit){
      const chord=phrase.chords.filter(c=>c.step<=i).at(-1);
      if(chord)x.cues.push({at:i/unit,key:chord.midi[0]-12,duration:.72,sound:'bass',volume:.23});
      x.cues.push({at:i/unit,key:i%(x.beats*unit)?'claves':'kick',duration:.3,volume:.18});
    }
  }
  return x;
}
