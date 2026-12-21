import { LEARNING_PATHS, groupPathAreas } from '../data/learningPaths.js';
import { getMeter, toMidi } from '../engine/Transport.js';
import { windows } from './music.js';

// Each chapter belongs to the world that teaches its main skill.
const chapters={
  rhythm:[
    [2,'Il battito del cuore'],[2,'Al trotto con gli ottavi'],[2,'La corsa dei sedicesimi'],
    [2,'Il corpo suona'],[2,'Il ballo dei gesti'],[2,'Il gioco del silenzio'],
    [0,'Detective del ritmo'],[4,'La mia orchestra'],
  ],
  melody:[
    [1,'Da Do e Mi alla triade'],[1,'Cinque note in volo'],[3,'La scala sul rigo'],
    [1,'Due voci in viaggio'],[4,'Il concerto delle voci'],
  ],
};
// New arcade studies retain the original rhythms and IDs. The full editor
// continues to open the unmodified repertoire and its saved projects.
const studies={
  M1:['L’eco di Do e Mi','DO MI DO MI MI DO MI DO','Canta Do, sali a Mi e torna a Do.'],
  M2:['Il Do lungo','DO MI DO','Tieni Do per due battiti, poi canta Mi e Do.'],
  M3:['Arriva il Sol','DO MI SOL DO','Sali da Do a Mi e a Sol. Ritrova il Do di partenza.'],
  M4:['La risposta del Sol','DO SOL MI SOL MI DO','Salta da Do a Sol, poi scendi passando da Mi.'],
  M5:['Domanda e risposta','DO MI SOL SOL MI DO','Prima sali con la triade, poi rispondi scendendo.'],
  M6:['La triade in ottavi','DO MI SOL SOL MI DO','Due suoni brevi e uno lungo. Ripeti al contrario.'],
  M7:['La triade con le mani','DO MI SOL MI SOL MI DO DO','Indica con la mano tre altezze per Do, Mi e Sol.'],
  M8:['Costruisci la triade','DO MI SOL DO','Scrivi quattro quarti: Do, Mi, Sol e di nuovo Do.'],
  M9:['Da Do a Sol','DO DO SOL SOL SOL MI DO DO','Riconosci il salto Do–Sol. Torna a Do passando da Mi.'],
};
function arcadeLesson(l){
  if(!studies[l.id])return l;
  const [title,pattern,description]=studies[l.id];
  const names=pattern.split(' ');
  const targetNotes=l.targetNotes.map((n,i)=>{
    const pitch=names[i%names.length];
    return {...n,pitch,rowId:pitch,midi:toMidi(pitch),lyric:pitch};
  });
  return {...l,title,description,targetNotes,song:{title:'Studio in Do maggiore'},
    chords:[{step:0,symbol:'C',midi:l.id==='M1'||l.id==='M2'?[60,64]:[60,64,67]}],
    guide:[],allowedPitches:[...new Set(names)],explanation:{goal:description,
      howToCount:'Segui la pulsazione e pronuncia il nome di ogni nota.',
      hint:'Ascolta il Do di partenza. Prova a ritrovarlo prima di riascoltare.'}};
}
export const courses=LEARNING_PATHS.map(path=>({...path,levels:path.levels.map(arcadeLesson)})).map(path=>({
  ...path,
  areas:groupPathAreas(path.levels).map((area,i)=>{
    const [world,name]=chapters[path.id][i];
    return {...area,name,world};
  }),
}));

export function lessonGame(lesson){
  const course=courses.find(c=>c.id===lesson.section);
  const area=course.areas.find(a=>a.levels.includes(lesson));
  const melody=course.id==='melody';
  const gestures=new Set(lesson.targetNotes.filter(n=>!n.isRest).map(n=>n.sound));
  const kind=melody?(area.world===3?'staff':'sing'):gestures.size>1?'body':'drum';
  return {id:kind,kind,course,area,lesson,world:area.world,flow:kind==='body'?'fall':'right',
    name:`${lesson.id} · ${lesson.title.split(' · ').at(-1)}`,hint:lesson.description};
}

export const keyFor=n=>n.sound??n.midi??toMidi(n.pitch,n.accidental);

// Keep the authored score in sixteenths; only the arcade transport uses pulses.
export function lessonExercise(game,options={}){
  const {lesson:l,kind}=game;
  const {pulseSteps:unit,pulses:beats}=getMeter(l.timeSignature);
  const vocal=l.section==='melody';
  const second=options.second&&l.targetNotesTrack2?.length;
  const part=second?l.targetNotesTrack2:l.targetNotes;
  const backing=second?l.targetNotes:l.targetNotesTrack2||l.guide||[];
  const keys=[...new Set(part.filter(n=>!n.isRest).map(keyFor))];
  if(vocal)keys.sort((a,b)=>a-b);
  const instrument=options.instrument||'piano';
  const steps=[...new Set(part.map(n=>n.step))].sort((a,b)=>a-b);
  const gaps=new Map(steps.map((step,i)=>[step,
    Math.min(step-(steps[i-1]??-Infinity),(steps[i+1]??Infinity)-step)/unit]));
  const events=[...part].sort((a,b)=>a.step-b.step).map(n=>({
    at:n.step/unit,duration:n.duration/unit,target:n.isRest?keys[0]:keyFor(n),keys,
    vocal,kind,rest:!!n.isRest,sound:instrument,syllable:n.lyric,
    accent:n.velocity>=95||n.step%(unit*beats)===0,
    gap:gaps.get(n.step),
  }));
  const cues=backing.filter(n=>!n.isRest).map(n=>({
    at:n.step/unit,key:keyFor(n),duration:n.duration/unit,sound:vocal?'flute':'piano',volume:.26,
  })).sort((a,b)=>a.at-b.at);
  const easy=options.mode==='Facilitata'||options.help;
  const tier=Math.min(3,Math.floor((l.areaNumber-1)/2));
  return {game,events,cues,beats,instrument,meter:l.timeSignature,root:60,end:l.totalSteps/unit,
    bpm:options.bpm||Math.round(l.bpm*4/unit*(easy?.8:1)),
    stage:options.stage||(vocal?[2,3,5,6,8][l.areaNumber-1]:kind==='body'?2:l.areaNumber===1?2:5),
    windows:windows[options.window??(easy?0:tier)],anticipation:easy?6:5-tier*.5,
    cents:options.cents||(easy?100:[90,75,60,50][tier])};
}

export const values={whole:16,half:8,quarter:4,eighth:2,sixteenth:1,rest_quarter:4,rest_eighth:2};
export const writtenPitches=['DO','RE','MI','FA','SOL','LA','SI','DO_HIGH'];
export function workshopKeys(lesson){
  if(lesson.section==='rhythm')return lesson.allowedSounds;
  if(lesson.id==='M8')return lesson.allowedPitches;
  if(lesson.id==='M16')return ['DO','RE','MI','SOL','LA'];
  return writtenPitches;
}
export function tile(lesson,key,figure,step,voice){
  const melodic=lesson.section==='melody';
  const prefix=voice===2?'v2:':'';
  const isRest=figure.startsWith('rest');
  return {step,duration:values[figure],isRest,id:`${prefix}tile-${step}`,rowId:prefix+key,
    ...(melodic?{pitch:key,midi:toMidi(key)}:{sound:key})};
}
