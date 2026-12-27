import {games,generate} from './music.js';
import {courses,lessonGame,lessonExercise} from './lessons.js';
import {brazil,latinIds,triadIds} from './latin.js';

const pilots={
  M1:['do-mi',80],M2:['do-mi',80],R1:['battito',75],
  M3:['m3',80],M4:['m4',80],M5:['m5',80],M6:['m6',80],M7:['m7',80],
  M25:['bordone',85],drum:['tamburo',76],
};
export function pilotFor(game,level,second,style){
  if(!game?.lesson&&['fly','sing'].includes(game?.id)&&[1,2,3].includes(level)){
    const band=latinIds.includes(style)?style:style==='Pop'?'sing':style==='R&B'?'fly':game.id;
    return {id:game.id,bpm:level===1?72:76,mix:`${band}-${level}`,vocalGame:true};
  }
  const id=game?.lesson?.id??(game?.id==='drum'&&level===3?'drum':null);
  if(Object.hasOwn(brazil,id)){
    const [bpm,beats,bars,latin]=brazil[id];
    return {id,bpm,beats,bars,latin,mix:`${latin}-${id.toLowerCase()}`};
  }
  if(triadIds.includes(id)&&latinIds.includes(style))return {id,bpm:80,mix:`${style}-triade`};
  if(!Object.hasOwn(pilots,id))return null;
  const [mix,bpm]=pilots[id];
  return {id,bpm,mix:id==='M25'&&second?'duetto':mix};
}

const signature=x=>JSON.stringify([x.meter,x.beats,x.end,x.root,
  x.events.map(e=>[e.at,e.duration,e.target,e.rest,e.kind,e.vocal,e.to,e.breath]),x.cues.map(c=>[c.at,c.duration,c.key])]);
const references=new Map();
export function compatiblePilot(x,o,mic=false){
  if(mic||o.demo||o.single||o.quiet||o.stations||o.orchestra||o.teams||o.studioVolume===0||
    x.phrase||x.rehearsing||!['Avventura','Allenamento','Concerto'].includes(o.mode))return null;
  const p=pilotFor(x.game,x.level,o.second,o.vocalStyle);
  if(!p||x.bpm!==p.bpm)return null;
  const key=p.id+p.mix;
  if(!references.has(key)){
    const ref=p.id==='drum'||p.vocalGame?generate(games.find(g=>g.id===p.id),x.level,1,{}):
      lessonExercise(lessonGame(courses.flatMap(c=>c.levels).find(l=>l.id===p.id)),{second:p.mix==='duetto'});
    references.set(key,signature(ref));
  }
  return signature(x)===references.get(key)?p:null;
}

export async function loadPilot(ctx,pilot,beats){
  const response=await fetch(`${import.meta.env.BASE_URL}samples/piloti/${pilot.mix}.mp3`);
  if(!response.ok)throw Error('Base non disponibile');
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
  if(Math.abs(buffer.duration-beats*60/pilot.bpm)>.035)throw Error('Durata della base errata');
  return buffer;
}
