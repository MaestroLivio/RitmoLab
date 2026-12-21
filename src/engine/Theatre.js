import { getMeter } from './Transport.js';

// The scheduler starts at zero; the sheet and the lyric lane keep concert time.
export function scoreFromBar(score,index=0){
  if(!index)return score;
  const {barSteps}=getMeter(score.timeSignature);
  const origin=index*barSteps;
  if(!Number.isInteger(index)||index<0||origin>=score.totalSteps)throw new RangeError('Battuta fuori partitura');
  const tracks=score.tracks.map(track=>({...track,notes:track.notes.flatMap(note=>{
    const start=note.midiTiming?.step??note.step;
    const end=start+(note.midiTiming?.duration??note.duration);
    if(end<=origin)return [];
    const step=Math.max(0,start-origin);
    const duration=end-origin-step;
    const shifted={...note,step,duration};
    if(note.midiTiming)shifted.midiTiming={...note.midiTiming,step,duration};
    return [shifted];
  })}));
  const chords=(score.chords??[]).filter((c,i,list)=>(list[i+1]?.step??Infinity)>origin)
    .map(c=>({...c,step:Math.max(0,c.step-origin)}));
  return {...score,concertOffset:origin,tracks,chords,totalSteps:score.totalSteps-origin};
}

export function stagePlan(score){
  const {barSteps}=getMeter(score.timeSignature);
  const bars=Array.from({length:Math.ceil(score.totalSteps/barSteps)},(_,i)=>{
    const step=i*barSteps;
    const span=score.spans.find(s=>s.first<=step&&step<s.last);
    return {title:span?.title??score.title,local:1+Math.floor((step-(span?.first??0))/barSteps),
      number:i+1,attacks:new Set(),held:new Set()};
  });
  for(const {layerId,notes} of score.tracks)for(const note of notes){
    if(note.isRest)continue;
    const first=Math.floor(note.step/barSteps);
    bars[first]?.attacks.add(layerId);
    for(let i=first+1;i<bars.length&&i*barSteps<note.step+note.duration;i++)bars[i].held.add(layerId);
  }
  return bars;
}

export function fraCanon(score){
  const {barSteps}=getMeter(score.timeSignature);
  const verse=score.spans[0];
  const notes=score.tracks.filter(t=>t.layerId==='voce1').flatMap(t=>t.notes)
    .filter(n=>n.step<verse.last);
  const delay=2*barSteps;
  const second=notes.map(n=>({...n,id:`eco-${n.id}`,step:n.step+delay,instrument:'flute'}));
  const totalSteps=verse.last+delay;
  return {...score,notes,totalSteps,chords:[],tracks:[
    {id:'voce1',layerId:'voce1',notes},{id:'voce2',layerId:'voce2',notes:second}
  ],spans:[{id:'canon',title:'Canone · voce 2 dalla battuta 3',first:0,last:totalSteps,layers:['voce1','voce2']}]};
}
