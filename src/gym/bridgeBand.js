import {games,generate} from './music.js';
import {scoreBridge,bridgeChanges} from './bridgeScore.js';

// Keep the full phrase for arrangement decisions, then crop all parts together.
export function bridgeTrial(style){
  const x=generate(games.find(g=>g.id==='jump'),3,1,{});
  const crop=events=>events.filter(e=>e.at>=4&&e.at<16).map(e=>({...e,at:e.at-4}));
  return {...x,events:crop(x.events),cues:crop(x.cues),backing:x.backing.slice(4,16),end:12,
    trialBand:Object.hasOwn(bridgeChanges,style)?crop(arrangeBridge(x,style)):null};
}

export function trialReport(x){
  const holds=x.events.filter(e=>e.hold);
  return {
    attacks:x.events.filter(e=>!e.rest&&e.result?.timing>0).length,
    held:holds.every(e=>e.result?.sustained&&e.result?.released),
    pauses:x.events.filter(e=>e.rest&&!e.played).length,
  };
}

// Original parts for the bridge. Times stay in exercise beats until playback.
export function bridgeStyle(x,o){
  return x.game.id==='jump'&&!x.game.lesson&&x.level===3&&x.meter==='4/4'&&
    !o.orchestra&&!o.quiet&&o.mode!=='Solo visuale'&&Object.hasOwn(bridgeChanges,o.bridgeStyle)
    ?o.bridgeStyle:null;
}

export function arrangeBridge(x,style,bassOnly=false){
  const mode=bassOnly===true?'bass':bassOnly||'band';
  const levels={bass:.025,keys:.005,pluck:.009,horn:.0048,fm:.006,hat:.009,rim:.023,tom:.014};
  const trim=mode==='harmony'||style==='Pop'?1:mode==='bass'?1.06:1.13;
  return scoreBridge(x,style,mode).map(n=>({...n,level:levels[n.part]*trim*n.velocity/80}));
}

export const bridgeParts={
  kit:['Batteria','Quali colpi ti aiutano a tenere il tempo?'],
  bass:['Basso','Canta la nota più bassa. Riesci a seguirla quando torna la band?'],
  keys:['Piano elettrico','Quando cambia il colore degli accordi?'],
  pluck:['Chitarra','La chitarra suona insieme al basso o negli spazi che lascia?'],
  horn:['Fiati','Quale strumento risponde ai fiati?'],
  fm:['Sintetizzatore','Prova a ricantare la frase breve del sintetizzatore.'],
};

// Use one complete four-bar phrase for all three passes. Count attacks, not
// chord voices, so that one big chord does not outweigh a melodic phrase.
export function bridgeFocus(style,part,selectedStart=null){
  const score=arrangeBridge(generate(games.find(g=>g.id==='jump'),3,1,{}),style);
  const matches=n=>part==='kit'?['hat','rim','tom'].includes(n.part):n.part===part;
  const phrases=[0,16,32].map(start=>{
    const all=score.filter(n=>n.at>=start&&n.at<start+16);
    const solo=all.filter(matches);
    const attacks=[...new Set(solo.map(n=>n.at))];
    return {start,all,solo,without:all.filter(n=>!matches(n)),attacks};
  });
  return phrases.find(p=>p.start===selectedStart)??phrases.sort((a,b)=>b.attacks.length-a.attacks.length)[0];
}

// Generate one reusable mono attack per timbre/pitch. No sampled instruments.
const waves=new WeakMap();
function wave(ctx,part,pitch){
  if(!waves.has(ctx))waves.set(ctx,new Map());
  const bank=waves.get(ctx),id=`${part}:${pitch}`;
  if(bank.has(id))return bank.get(id);
  const seconds={hat:.14,rim:.16,tom:.3,pluck:.56,bass:3,keys:3,horn:2.4,fm:1.4}[part];
  const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate);
  const data=buffer.getChannelData(0);
  const omega=2*Math.PI*440*2**((pitch-69)/12);
  let seed=812,prev=0;
  for(let i=0;i<data.length;i++){
    const t=i/ctx.sampleRate,p=omega*t;
    const noise=(seed=seed*16807%2147483647)/1073741824-1;
    const edge=noise-prev;
    prev=noise;
    const {sin,exp}=Math;
    let value;
    if(part==='hat')value=edge*exp(-54*t);
    if(part==='rim')value=(.72*sin(2750*t)+.43*sin(5360*t)+(pitch===38?1.3:.55)*edge)*exp(-32*t);
    if(part==='tom')value=sin(p+2*(1-exp(-60*t)))*exp(-14*t);
    if(part==='fm')value=sin(p+1.4*exp(-7*t)*sin(3.01*p))*exp(-3*t);
    if(part==='horn')value=(sin(p)+.52*sin(2*p)+.31*sin(3*p)+.17*sin(4*p))*(1-exp(-48*t))*exp(-.65*t);
    if(part==='bass')value=(sin(p)+.53*sin(2*p)+.29*sin(3*p)*exp(-5*t)+.14*edge*exp(-110*t))*exp(-1.25*t);
    if(part==='keys')value=(sin(p+.85*exp(-6*t)*sin(2*p))+.28*sin(p*2.004))*exp(-1.6*t);
    if(part==='pluck')value=(sin(p)+.68*sin(2*p)+.48*sin(3*p)+.28*sin(5*p)+.17*edge)*exp(-19*t);
    data[i]=value*Math.min(1,t*(part==='keys'?100:900),(seconds-t)*200);
  }
  bank.set(id,buffer);
  return buffer;
}

export function prepareBand(ctx,notes){
  for(const n of notes)wave(ctx,n.part,n.pitch);
}

export function playBridgeNote(audio,n,start,period,volume=1){
  const {ctx}=audio;
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=wave(ctx,n.part,n.pitch);
  const length=Math.min(source.buffer.duration,period*n.duration);
  const bus={keys:'piano',pluck:'piano',horn:'flute',fm:'glockenspiel',bass:'bass',hat:'hat',rim:'claves',tom:'feet'}[n.part];
  gain.gain.setValueAtTime(n.level*volume,start);
  gain.gain.setValueAtTime(n.level*volume,start+length-Math.min(.045,length/3));
  gain.gain.linearRampToValueAtTime(0,start+length);
  source.connect(gain).connect(audio.performanceMixer.buses.get(bus)??audio.master);
  audio.voices.add(source);
  source.onended=()=>{audio.voices.delete(source);source.disconnect();gain.disconnect();};
  source.start(start,0,length);
  return source;
}

export function scheduleBridge(audio,run,horizon,volume){
  const {clock,band}=run;
  while(run.bandIndex<band.length&&band[run.bandIndex].at<horizon){
    const n=band[run.bandIndex++];
    const start=clock.at(n.at);
    if(start<audio.ctx.currentTime-.05)continue;
    const duration=Math.min(n.duration,run.waitAt-n.at);
    if(duration>0)playBridgeNote(audio,{...n,duration},start,clock.period,volume);
  }
}
