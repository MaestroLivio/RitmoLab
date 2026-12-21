import {degree} from './music.js';

export const sections=['●','▲','■','◆'];
export const pilots=['echo','fly','jump','post','conduct'];

export function staffPlace(midi){
  const d=degree(midi);
  if(d===0)return 'Taglio sotto il rigo';
  if(d===1)return 'Sotto la prima linea';
  if(d===11)return 'Sopra la quinta linea';
  if(d>11)return d%2?'Spazio sopra il taglio':'Taglio sopra il rigo';
  return d%2?`Spazio ${(d-1)/2}`:`Linea ${d/2}`;
}

export function entrance(events,beat){
  // Group simultaneous entries, including the first chord during the count-in.
  const first=events.find(e=>e.kind==='conduct'&&!e.rest&&e.at>=beat-.14);
  if(!first||first.at-beat>1)return null;
  const lanes=events.filter(e=>e.at===first.at&&!e.rest&&e.kind==='conduct')
    .map(e=>e.keys.indexOf(e.target));
  return {lanes,now:first.at<=beat+.04};
}

export function echoHidden(x,o){
  return x.game.id==='echo'&&hiddenTarget({kind:'echo'},x.level,o);
}

export function hiddenTarget(event,level,o){
  if(o.demo||o.help||o.mode==='Facilitata'||o.mode==='Solo visuale')return false;
  return ['hunt','high','twins','detect','bridge','echo'].includes(event.kind)||
    (event.kind==='build'&&level>6);
}

export function durationLabel(value){
  const n=Number(value);
  const fraction=Math.round((n%1)*6);
  return `${Math.floor(n)||''}${({2:'⅓',3:'½',4:'⅔'})[fraction]||''}`||'0';
}

export function listeningPrompt(e,beat,beats){
  const start=Math.floor(e.at/beats)*beats;
  if(beat<start||beat>=e.at-.25)return '';
  if(e.kind==='twins')return beat<start+(beats-.6)*(e.pairSize+1)/(2*e.pairSize+1)?
    'Ascolta la prima frase':'Confronta la seconda frase';
  if(e.kind==='detect')return 'Ascolta il timbro';
  if(e.kind==='hunt'&&e.noRef)return 'Ascolta la bolla';
  if(e.kind==='high'||e.kind==='hunt')return beat<start+(beats-.5)*.5?
    (e.kind==='hunt'?'Cerca il Do di riferimento':'Primo suono'):'Secondo suono';
  return '';
}

export function breathAt(events,beat){
  return events.some(e=>e.breath&&beat>=e.at+e.duration&&beat<e.at+e.duration+e.breath);
}

// Keep only the written pulse and key choices for the last answered echo.
// No microphone data or timing reconstruction is stored.
export function lastEcho(x){
  if(x.game.id!=='echo')return null;
  const keyed=e=>typeof e.result?.key==='number';
  const last=x.events.findLast(keyed);
  if(!last)return null;
  const start=Math.floor(last.at/x.beats)*x.beats;
  return x.events.filter(e=>!e.rest&&e.at>=start&&e.at<start+x.beats)
    .map(e=>({at:e.at-start,duration:e.duration,target:e.target,key:keyed(e)?e.result.key:null}));
}
