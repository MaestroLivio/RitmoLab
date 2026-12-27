import {generate,games} from './music.js';
import {bridgeChanges} from './bridgeScore.js';

const reference=generate(games.find(g=>g.id==='jump'),3,1,{});
export const studioPeriod=60/reference.bpm;

// Integrated LUFS of bars 2–4 decoded from each Studio MP3, without the player.
const excerptLevels={Pop:-18.7,Funk:-18.6,'R&B':-18.3,Rap:-18.6,Rock:-18.4,Blues:-18.3,Jazz:-18.3};
export function excerptVolume(style,volume){
  return volume*10**((-18.7-excerptLevels[style])/20);
}

// Match the actual score, not just the seed: teachers can replace the pattern.
export function studioCompatible(x,o){
  if(o.single||o.orchestra||o.quiet||o.demo||['Zen','Passo dopo passo','Solo visuale'].includes(o.mode))return false;
  const first=o.bridgeTrial?4:0;
  if(x.game.id!=='jump'||x.level!==3||x.meter!=='4/4'||x.root!==reference.root||
    x.end!==(o.bridgeTrial?12:reference.end))return false;
  const expected=reference.events.filter(e=>e.at>=first&&e.at<first+x.end);
  return x.events.length===expected.length&&x.events.every((e,i)=>
    e.at+first===expected[i].at&&e.duration===expected[i].duration&&e.rest===expected[i].rest);
}

export async function loadStudio(ctx,style){
  if(!Object.hasOwn(bridgeChanges,style))throw new Error('Stile sconosciuto');
  const file=`ponte-${style==='R&B'?'rnb':style.toLowerCase()}-live.mp3`;
  const response=await fetch(`${import.meta.env.BASE_URL}samples/${file}`);
  if(!response.ok)throw new Error('Mix non disponibile');
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
  if(Math.abs(buffer.duration-reference.end*studioPeriod)>.08)throw new Error('Durata del mix errata');
  return buffer;
}

// Play the complete ensemble as a single mix. The player's pad and click remain independent.
export function playStudio(audio,buffer,start,offset,beats,volume,period=studioPeriod){
  const source=audio.ctx.createBufferSource(),gain=audio.ctx.createGain();
  const duration=beats*period;
  source.buffer=buffer;
  gain.gain.setValueAtTime(.115*volume,start);
  gain.gain.setValueAtTime(.115*volume,start+Math.max(0,duration-.025));
  gain.gain.linearRampToValueAtTime(0,start+duration);
  source.connect(gain).connect(audio.master);
  audio.voices.add(source);
  source.onended=()=>{audio.voices.delete(source);source.disconnect();gain.disconnect();};
  source.start(start,offset*period,duration);
  return source;
}
