import { LEARNING_PATHS, groupPathAreas } from '../data/learningPaths.js';
import { getMeter, toMidi } from '../engine/Transport.js';
import { windows } from './music.js';

// Each chapter belongs to the world that teaches its main skill.
const chapters={
  rhythm:[
    [2,'Il battito del cuore'],[2,'Al trotto con gli ottavi'],[2,'La corsa dei sedicesimi'],
    [2,'Il corpo suona'],[2,'Il ballo dei gesti'],[2,'Il gioco del silenzio'],
    [2,'Detective del ritmo'],[2,'La mia orchestra'],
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
export const notationStages=['Simboli','Altezze','Linee guida','Simboli sul rigo','Note e nomi','Note colorate','Bianco e nero','Partitura'];

// Keep the full lesson separate from the preparatory study and its saved score.
export function repertoireLesson(study){
  if(!studies[study.id])return null;
  return LEARNING_PATHS.find(p=>p.id==='melody').levels.find(l=>l.id===study.id);
}

export function openingBar(lesson){
  return practicePassage(lesson).lesson;
}

export function practicePassage(lesson,{second=false,first=1,count=1,solo=false}={}){
  const {barSteps}=getMeter(lesson.timeSignature);
  const part=second?lesson.targetNotesTrack2:lesson.targetNotes;
  const attacks=part?.filter(n=>!n.isRest)??[];
  const bars=[...new Set(attacks.map(n=>1+Math.floor(n.step/barSteps)))].sort((a,b)=>a-b);
  if(!bars.length)return null;
  const startBar=bars.includes(first)?first:bars[0];
  const start=(startBar-1)*barSteps;
  const end=Math.min(lesson.totalSteps,start+count*barSteps);
  const last=Math.ceil(end/barSteps);
  const crop=notes=>notes?.filter(n=>n.step>=start&&n.step<end)
    .map(n=>({...n,step:n.step-start,duration:Math.min(n.duration,end-n.step)}));
  const name=last!==startBar?`Battute ${startBar}–${last}`:startBar===1?'Prima battuta':`Battuta ${startBar}`;
  return {bars,first:startBar,last,name,lesson:{...lesson,totalSteps:end-start,bars:last-startBar+1,
    targetNotes:solo&&second?[]:crop(lesson.targetNotes),
    targetNotesTrack2:solo&&!second?[]:crop(lesson.targetNotesTrack2),
    guide:solo?[]:crop(lesson.guide)}};
}

const chapterTasks={
  rhythm:[
    'Conta anche mentre il suono si spegne. Ripeti senza contare a voce alta.',
    'Cammina sul battito. Con le mani dividi ogni passo in due.',
    'Pronuncia quattro sillabe uguali per battito. Poi batti solo le figure scritte.',
    'Prova i gesti senza suono. Poi alternali sul battito.',
    'Indica la parte del corpo che suonerà dopo. Ripeti senza fermarti.',
    'Apri le mani nelle pause. Rientra al battito giusto.',
    'Ascolta la frase intera. Ripetila con il corpo prima di scegliere.',
    'Inventa una battuta, riascoltala e spiega una scelta.',
  ],
  melody:[
    'Indica con la mano dove il suono sale o scende. Poi canta o usa i tasti.',
    'Cerca i suoni che ritornano. Ripeti la frase senza dire i nomi.',
    'Segui le note sul rigo. Prima di suonare, indica la nota di arrivo.',
    'Ascolta una voce alla volta. Mantieni la tua parte quando entra l’altra.',
    'Scegli dove respirare. Unisci due frasi senza cambiare pulsazione.',
  ],
};

const writtenTasks={
  R8:'Inserisci una metà e due quarti. Conta quattro battiti in tutto.',
  R16:'Dividi il secondo battito in due ottavi. Gli altri tre restano interi.',
  R24:'Al terzo battito inserisci quattro sedicesimi. Mantieni il quarto battito libero per l’ultimo suono.',
  R36:'Ricostruisci i quattro gesti in ordine, uno per battito.',
  R42:'Inserisci la pausa di un quarto nel punto in cui le mani si fermano.',
  R43:'Ascolta dove un solo battito contiene due suoni. Poi scegli la frase.',
  R44:'Conta anche il battito che non senti. Poi scegli la frase.',
  R45:'Ascolta prima i piedi, poi le mani. Ricostruisci una battuta a orecchio.',
  R46:'Riempi quattro battiti con suoni o pause. Inserisci almeno un suono.',
  R47:'Inventa una domanda nella prima battuta. Nella seconda cambia almeno un suono, una durata o una pausa.',
  R48:'Completa due battute con almeno due timbri diversi.',
  M8:'Scrivi quattro quarti: Do, Mi, Sol e Do. Poi confronta la tua frase con il modello.',
  M16:'Ricostruisci la risposta di quattro note con le tessere. Cerca la nota che ritorna.',
  M24:'Inserisci Do, Re, Mi e Do. Scegli un quarto per ogni nota.',
  M32:'Ascolta la seconda voce da sola. Inserisci i tre attacchi nelle battute 1 e 4. La prima voce è già scritta.',
  M37:'Ascolta dove il Fa scende al Mi. Ricostruisci i quattro suoni.',
  M38:'Ascolta fino alla fine della seconda battuta. Qual è la nota di arrivo?',
  M40:'Completa otto battute per voce. Usa almeno un suono in ciascuna parte e ascoltale insieme.',
};

export function missionTask(l){
  return writtenTasks[l.id]??chapterTasks[l.section][l.areaNumber-1];
}

export function reviewCandidates(levels,status,now=Date.now()){
  return levels.flatMap(lesson=>{
    const saved=status(lesson);
    if(!saved.completed||saved.teacherPassed||!saved.completedAt)return [];
    const days=Math.floor((now-Date.parse(saved.completedAt))/86400000);
    return days>=1?[{lesson,days}]:[];
  }).sort((a,b)=>b.days-a.days);
}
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

// Navigation groups share lesson objects with the original progression.
const melodicGroups=[
  [0,'Eco e riconoscimento',[1,5,6,13,14]],
  [0,'Incisi, parti e cadenze',[23,31,38]],
  [1,'Durate e salti',[2,3,4,7]],
  [1,'Canto pentatonico',[9,10,11,12,15]],
  [1,'Intonazione e fraseggio',[25,33,34,35,36]],
  [3,'Scrivo le prime frasi',[8,16]],
  [3,'Leggo sul pentagramma',[17,18,19,20,21,22]],
  [3,'Costruisco le voci',[24,32,37]],
  [4,'Bordone, ostinato e canone',[26,27,28,29,30]],
  [4,'Canto e composizione insieme',[39,40]],
];
export const worldAreas=[
  ...courses[0].areas,
  ...melodicGroups.map(([world,name,ids],i)=>({
    world,name,areaNumber:1+melodicGroups.slice(0,i).filter(([w])=>w===world).length,
    levels:ids.map(n=>courses[1].levels.find(l=>l.id===`M${n}`)),
  })),
];
const areaByLesson=new Map(worldAreas.flatMap(a=>a.levels.map(l=>[l.id,a])));
export const lessonWorld=id=>areaByLesson.get(id)?.world;

export function lessonGame(lesson){
  const course=courses.find(c=>c.id===lesson.section);
  const area=areaByLesson.get(lesson.id);
  const melody=course.id==='melody';
  const gestures=new Set(lesson.targetNotes.filter(n=>!n.isRest).map(n=>n.sound));
  const kind=melody?(lesson.areaNumber===3?'staff':'sing'):gestures.size>1?'body':'drum';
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

export const voiceOf=n=>n.rowId?.startsWith('v2:')?2:1;

// Keep M32's authored entrances fixed. In the other exercises the ribbon
// is contiguous, so changing a duration moves later tiles of this voice only.
export function replaceTile(lesson,notes,selected,replacement){
  if(!notes.includes(selected))return null;
  const voice=voiceOf(selected);
  const fixed=lesson.id==='M32';
  if(fixed&&(voice!==2||!replacement))return null;
  if(replacement&&(voiceOf(replacement)!==voice||replacement.step!==selected.step))return null;
  const delta=(replacement?.duration??0)-selected.duration;
  const changed=notes.flatMap(n=>{
    if(n===selected)return replacement?[replacement]:[];
    if(fixed||!delta||voiceOf(n)!==voice||n.step<=selected.step)return [n];
    const step=n.step+delta;
    return [{...n,step,id:`${voice===2?'v2:':''}tile-${step}`}];
  });
  let end=0;
  for(const n of changed.filter(n=>voiceOf(n)===voice).sort((a,b)=>a.step-b.step)){
    if(n.step<end||n.step+n.duration>lesson.totalSteps)return null;
    end=n.step+n.duration;
  }
  return changed;
}
