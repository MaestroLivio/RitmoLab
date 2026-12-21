import {label,nameOf} from './music.js';
import {durationLabel,staffPlace} from './pilots.js';

const direction={'↑':'Sale','↓':'Scende','＝':'Resta uguale'};

export function comparisonOpen(e,beat,beats){
  if(!['twins','hunt','high','detect'].includes(e.kind))return true;
  const start=Math.floor(e.at/beats)*beats;
  if(e.kind==='detect')return beat>=start+1;
  if(e.kind==='twins'){
    const step=(beats-.6)/(2*e.pairSize+1);
    return beat>=start+(2*e.pairSize+.8)*step;
  }
  return beat>=start+(beats-.5)*.5+.55;
}

export function attackGroup(events,e){
  if(e.kind!=='crazy'||e.rest)return [];
  return events.filter(n=>n.kind==='crazy'&&n.at===e.at&&!n.rest);
}

export function clue(e){
  switch(e.kind){
    case 'twins':return e.difference<0?'Le frasi sono uguali':`Suono ${e.difference+1} · cambia ${e.feature}`;
    case 'detect':return e.family?`${nameOf(e.sound)} · ${e.target}`:`Suona ${nameOf(e.sound)}`;
    case 'high':return direction[e.target];
    case 'hunt':return `La bolla era ${nameOf(e.target)}`;
    case 'train':return `Mancava ${durationLabel(e.missing)} · totale ${e.beats}`;
    case 'body':return `${nameOf(e.target)}${e.hand?' · '+e.hand:''}`;
    case 'conduct':return `Gruppo ${e.keys.indexOf(e.target)+1} · ${nameOf(e.target)}`;
    case 'post':return `${nameOf(e.target)} · ${staffPlace(e.target)}`;
    case 'slide':return e.to===e.target?`Tieni ${label(e.target)}`:`${label(e.target)} ${e.to>e.target?'↗':'↘'} ${label(e.to)}`;
    default:return e.free?'Scegli a tempo':`Prova ${nameOf(e.target)}`;
  }
}

// Keep only the written material. A new copy is made for every performance.
export function rehearsal(x){
  const notes=x.events.filter(e=>!e.rest&&!e.skip);
  if(!notes.length)return null;
  const focus=x.events.find(e=>e.rest?e.played:!e.skip&&(!e.result?.grade||e.attempted||e.result.released===false))??notes.at(-1);
  const bar=Math.floor(focus.at/x.beats);
  const start=bar*x.beats,end=start+x.beats;
  const turn=x.listenTurns.find(([,until])=>until===start);
  const from=turn?.[0]??start;
  const events=x.events.filter(e=>e.at>=start&&e.at<end).map(e=>{
    const {result,skip,samples,stations,played,attempted,interrupted,...written}=e;
    return {...written,at:e.at-from};
  });
  if(!events.some(e=>!e.rest))return null;
  const lead=focus.vocal&&!turn&&focus.kind!=='choir' ? .55 : 0;
  const cues=x.cues.filter(c=>!c.transition&&c.at>=from-lead&&c.at<end-lead)
    .map(c=>({...c,at:c.at-from}));
  const exercise={...x,events,cues,end:end-from,rehearsing:true,programme:x.programme?[focus.kind]:null,
    roles:x.roles?.slice(bar,bar+1),backing:x.backing.slice(from,end),
    listenTurns:turn?[[0,start-from]]:[]};
  const prompt=focus.rest?'Qui le mani restano ferme':focus.result?.released===false||focus.result?.sustained===false?focus.result.hint:
    focus.result?.correct&&!focus.result.grade?focus.result.hint:clue(focus);
  return {bar:bar+1,prompt,exercise,tracks:tracksFor(exercise,focus,start-from)};
}

function tracksFor(x,focus,offset){
  const {events,cues}=x;
  const track=(title,notes)=>({title,notes});
  const model=events.filter(e=>!e.rest).map(e=>({
    at:e.at-offset,duration:e.duration*.85,key:e.vocal?e.target+x.guideShift:e.target==='Salta'?'kick':e.target,sound:e.sound,
  }));
  const local=cues.filter(c=>c.at>=offset).map(c=>({...c,at:c.at-offset}));
  if(focus.kind==='twins'){
    const n=focus.pairSize;
    const second=local.slice(n);
    return [track('Prima frase',local.slice(0,n)),track('Seconda frase',second.map(c=>({...c,at:c.at-second[0].at})))];
  }
  if(focus.kind==='detect'){
    const alternatives=focus.keys.filter(k=>k!==focus.target);
    const other=focus.family?focus.alternative:alternatives[0];
    const sample=sound=>[{key:focus.midi,at:0,duration:1,sound,volume:.49}];
    return [track(nameOf(focus.sound),sample(focus.sound)),track(nameOf(other),sample(other))];
  }
  if(['hunt','high'].includes(focus.kind))return [track('Riascolta i suoni',local)];
  if(focus.kind==='choir')return [track('La mia parte',model),track('Il coro',local),track('Tutti insieme',[...model,...local])];
  if(focus.kind==='bridge')return [track('Ponte completo',[...local,...model])];
  if(focus.kind==='train'){
    const filled=x.beats-focus.missing;
    const notes=Array.from({length:Math.ceil(filled)},(_,at)=>({key:'claves',at,duration:Math.min(1,filled-at)}));
    notes.push({key:'triangle',at:filled,duration:focus.missing});
    return [track('Ascolta la battuta completa',notes)];
  }
  if(focus.kind==='slide')return [track('Partenza e arrivo',[focus.target,focus.to].map((key,at)=>({key:key+x.guideShift,at,duration:.8,sound:'choir'})))];
  if(focus.kind==='compose'||focus.kind==='echo')return [];
  return [track(focus.kind==='body'?'Ascolta i gesti':'Ascolta la battuta',model)];
}
