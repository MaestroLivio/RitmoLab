import { REPERTOIRE } from '../data/repertoire.js';
import { getMeter, toMidi } from '../engine/Transport.js';
import { barsOf, extractBars, phraseExercise } from '../gym/phrases.js';

export const pitches=['DO','RE','MI','FA','SOL','LA','SI','DO_HIGH'];
export const pitch=n=>n.isRest?'Pausa':n.pitch.replace('_HIGH',' alto')+(n.accidental===-1?'♭':'');
export const figures={1:'semicroma',2:'croma',3:'croma col punto',4:'semiminima',6:'semiminima col punto',8:'minima',12:'minima col punto',16:'semibreve'};
export const figure=n=>(n.isRest?'Pausa di ':'')+figures[n.duration];
const voiced=notes=>notes.filter(n=>!n.isRest);
const offset=n=>pitches.indexOf(n.pitch);
const pairIndex=notes=>notes.findIndex((n,i)=>!n.isRest&&n.midi===notes[i+1]?.midi&&!notes[i+1]?.isRest&&figures[n.duration*2]&&n.duration===notes[i+1].duration);
const longest=notes=>voiced(notes).filter(n=>figures[n.duration/2]).sort((a,b)=>b.duration-a.duration)[0];
const equal=(a,b)=>a.map(n=>pitch(n)+figure(n)).join()===b.map(n=>pitch(n)+figure(n)).join();

export function passages(game,id=game.song,level=1){
  const song=REPERTOIRE[id],k=game.kind;
  const {barSteps,pulseSteps}=getMeter(song.timeSignature);
  const count=['gap','inner'].includes(k)?3:['locate','order','mirror','repeat','barline'].includes(k)?2:
    ['fill','rest','vary','compose','join','tie','pickup','balance','split','repair','missing','symbol'].includes(k)?1:level;
  const list=[];
  for(let first=1;first<=barsOf(song);first++){
    const x=extractBars(song,first,count),a=x.notes,v=voiced(a);
    if(!v.length||x.totalSteps!==barSteps*count||a.some(n=>n.continuation||!figures[n.duration]))continue;
    if(song.notes.some(n=>n.step<(first+count-1)*barSteps&&n.step+n.duration>(first+count-1)*barSteps))continue;
    const left=a.filter(n=>n.step<barSteps),right=a.filter(n=>n.step>=barSteps);
    const valid={
      split:longest(a),balance:longest(a),join:pairIndex(a)>=0,tie:pairIndex(a)>=0,
      rest:a.some(n=>n.isRest),mime:a.some(n=>n.isRest),missing:a.some(n=>n.isRest),
      locate:left.some(n=>n.isRest)!==right.some(n=>n.isRest),
      pickup:first===1&&v[0].step>0&&v[0].step%pulseSteps===0,
      fill:a.length>1&&!a.at(-1).isRest,window:true,clef:v.some(n=>n.pitch==='SOL'),
      ledger:v.some(n=>n.pitch==='DO'),direction:v.length>1,interval:v.length>1,
      hole:v.length>2,ending:v.length>1,scale:v.length>=3&&v.slice(1,3).every((n,i)=>offset(n)===offset(v[i])+1),
      symbol:a.some(n=>n.accidental),repair:new Set(v.map(pitch)).size>1,
      order:!equal(left,right),repeat:!equal(left,right),swell:v.length>1,
      contrast:a.some(n=>n.duration!==pulseSteps||n.isRest),vary:new Set(v.map(pitch)).size>1,
      compose:new Set(v.map(pitch)).size>1,
    };
    if(Object.hasOwn(valid,k)&&!valid[k])continue;
    list.push({first,id,count,...x});
  }
  return list;
}

export function transform(x,kind){
  const a=x.notes.map(n=>({...n}));
  const t=longest(a),i=pairIndex(a);
  if(kind==='split'&&t){
    t.duration/=2;
    a.splice(a.indexOf(t)+1,0,{...t,step:t.step+t.duration});
  }
  if(['join','tie'].includes(kind)&&i>=0){
    a[i].duration*=2;
    a.splice(i+1,1);
  }
  if(kind==='missing'){
    const r=a.find(n=>n.isRest);
    if(r)Object.assign(r,voiced(a)[0],{step:r.step,duration:r.duration});
  }
  if(kind==='repair'){
    const v=voiced(a),n=v[0],other=v.find(b=>pitch(b)!==pitch(n));
    if(other)a[a.indexOf(n)]={...other,step:n.step,duration:n.duration};
  }
  return {...x,notes:a};
}

export function challenge(game,x,seed=0){
  const k=game.kind,a=x.notes,v=voiced(a),first=v[0],second=v[1];
  const {pulseSteps,barSteps}=getMeter(x.timeSignature);
  const left=a.filter(n=>n.step<barSteps),right=a.filter(n=>n.step>=barSteps);
  const mark=v[seed%v.length],rest=a.find(n=>n.isRest);
  const numbers=Array.from({length:Math.max(4,left.length+1)},(_,i)=>String(i+1));
  const notes=[...new Set([...v.map(pitch),'DO','MI','SOL'])];
  const binary=['A','B'];
  const one=(answer,choices,focus,hide=false)=>({answers:[String(answer)],choices,focus:a.indexOf(focus),hide});
  const sequence=(answers,choices)=>({answers,choices:[...new Set(choices)],hide:true});
  const pick=binary[seed%2];
  switch(k){
    case 'contrast':return one(seed%2?'Ritmo':'Battito',['Battito','Ritmo']);
    case 'balance':return one(figures[longest(a).duration/2],Object.values(figures),longest(a));
    case 'tiles':case 'rhythm':return sequence(a.map(figure),[...a.map(figure),'croma','semiminima','minima']);
    case 'locate':return one(left.some(n=>n.isRest)?1:2,['1','2'],null,true);
    case 'rest':return one(figures[rest.duration],Object.values(figures),rest,true);
    case 'missing':case 'touch':case 'dynamics':return one(pick,binary);
    case 'fill':return one(figure(a.at(-1)),Object.values(figures),a.at(-1),true);
    case 'barline':return one(left.length,numbers);
    case 'meter':return one(x.timeSignature,['2/4','3/4','4/4','6/8'],null,true);
    case 'pickup':return one(first.step/pulseSteps,numbers);
    case 'window':return one(offset(mark)%2?'Spazio':'Linea',['Linea','Spazio'],mark);
    case 'direction':return one(second.midi===first.midi?'Uguale':second.midi>first.midi?'Sale':'Scende',['Sale','Uguale','Scende'],null,true);
    case 'clef':return one(2,['1','2','3','4','5'],v.find(n=>n.pitch==='SOL'));
    case 'ledger':return one('DO',notes,v.find(n=>n.pitch==='DO'));
    case 'hole':case 'ending':{
      const n=k==='hole'?v[1]:v.at(-1);
      return one(pitch(n),notes,n,true);
    }
    case 'interval':{
      const names=['Unisono','Seconda','Terza','Quarta','Quinta','Sesta','Settima','Ottava'];
      return one(names[Math.abs(offset(first)-offset(second))],names);
    }
    case 'mirror':return one(equal(left,right)?'Ripete':'Cambia',['Ripete','Cambia'],null,true);
    case 'scale':return sequence([...v.slice(0,3),v[1],v[0]].map(pitch),notes);
    case 'symbol':return one('Bemolle',['Diesis','Bemolle','Bequadro'],a.find(n=>n.accidental));
    case 'repeat':return sequence(['A','A','B'],binary);
    case 'tie':return one(1,['1','2'],a[pairIndex(a)]);
    case 'repair':return one(pitch(first),notes,first);
    case 'bass':return one('FA',pitches.slice(0,7));
    case 'dictate':return sequence(v.map(pitch),notes);
    case 'order':return sequence(seed%2?['B','A']:binary,binary);
    default:return null;
  }
}

export function performance(x,kind,options){
  const activity=['staff','echo','fly'].includes(kind)?kind:['orchestra','concert'].includes(kind)?'final':'drum';
  const ex=phraseExercise(x,activity,options);
  if(['mime','layers'].includes(kind)){
    ex.events=x.notes.map(n=>({at:n.step/getMeter(x.timeSignature).pulseSteps,duration:n.duration/getMeter(x.timeSignature).pulseSteps,
      keys:['clap'],target:'clap',kind:'drum',rest:n.isRest,sound:'clap',gap:1}));
  }
  if(kind==='accent')ex.events=ex.events.filter(e=>e.at%ex.beats===0);
  if(['gap','inner'].includes(kind))ex.cues=ex.cues.filter(c=>c.at<ex.beats||c.at>=2*ex.beats);
  if(kind==='inner'){
    const melody=phraseExercise(x,'staff',options);
    melody.cues=ex.cues;
    melody.events=melody.events.filter(e=>e.at>=2*ex.beats);
    return melody;
  }
  return ex;
}

export function score(x,bpm,{kind,variant=false,voice='piano',volume=80,backing=false,click=false}={}){
  const {pulseSteps,barSteps}=getMeter(x.timeSignature);
  let notes=x.notes.map(n=>({...n,instrument:voice,velocity:volume}));
  const v=voiced(notes);
  if(kind==='swell')v.forEach((n,i)=>{n.velocity=Math.round(30+85*(variant?1-i/(v.length-1):i/(v.length-1)));});
  if(kind==='touch')v.forEach(n=>{n.duration*=variant?.3:1;});
  if(kind==='dynamics')v.forEach(n=>{n.velocity=variant?115:32;});
  if(kind==='contrast'&&variant)notes=notes.map(n=>({step:n.step,duration:n.duration,isRest:n.isRest,sound:'clap'}));
  if(kind==='contrast'&&!variant)notes=[];
  if(click||kind==='contrast'&&!variant||kind==='meter'){
    const unit=kind==='meter'&&x.timeSignature==='6/8'?2:pulseSteps;
    for(let i=0;i<x.totalSteps;i+=unit)notes.push({step:i,sound:i%barSteps===0?'kick':i%pulseSteps===0?'claves':'hat',velocity:68});
  }
  if(kind==='bass')notes=v.map(n=>({...n,pitch:['C3','D3','E3','F3','G3','A3','B3','C4'][offset(n)],instrument:'bass'}));
  return {timeSignature:x.timeSignature,totalSteps:x.totalSteps,bpm:bpm*pulseSteps/4,
    tracks:[{notes}],chords:backing?x.chords:[]};
}

export function changePitch(n,source){
  return {...n,pitch:source.pitch,rowId:source.pitch,accidental:source.accidental,
    midi:toMidi(source.pitch,source.accidental||0)};
}

export function explanation(game,x){
  const {pulseSteps,pulses}=getMeter(x.timeSignature);
  const a=x.notes,v=voiced(a),k=game.kind;
  const tip={
    pulse:'La pulsazione resta regolare anche se le note cambiano durata.',
    walk:'Nel 6/8 un passo vale una semiminima col punto. Prova a dire UNO-la-li, DUE-la-li.',
    contrast:'Il battito è regolare. Il ritmo segue gli attacchi, le durate e i silenzi.',
    gap:'Continua a muovere la mano anche quando non senti la melodia.',
    tempo:'Con più BPM la stessa figura dura meno secondi. Il rapporto tra le figure resta uguale.',
    split:'Due attacchi al posto di uno: tieni fermo il battito mentre ascolti.',
    balance:'Ogni figura scelta deve occupare metà dello spazio cerchiato.',
    join:'Le due note uguali diventano un solo suono. La seconda non riparte.',
    rest:'Una pausa si conta anche se non si suona. Il punto aggiunge metà del valore.',
    pickup:'L’anacrusi è un inizio in levare. Qui le pause iniziali mostrano quanto attendere.',
    clef:'La chiave di violino si avvolge sulla seconda linea, quella del Sol.',
    ledger:'Il Do centrale usa una breve linea aggiunta sotto il pentagramma.',
    window:'Dal basso: sulle linee MI, SOL, SI, RE, FA. Negli spazi FA, LA, DO, MI.',
    interval:'Conta anche il suono di partenza: DO, RE, MI formano una terza.',
    symbol:'Il bemolle abbassa di un semitono, il diesis alza di un semitono e il bequadro annulla l’alterazione.',
    tie:'La legatura di valore unisce altezze uguali in un attacco. Quella di espressione raccoglie più suoni in una frase.',
    repeat:'Questa è una variante: il ritornello racchiude A. Dopo la ripetizione passa a B.',
    bass:'I due punti della chiave di basso circondano la quarta linea: il Fa.',
    dynamics:'p significa piano e f forte. La velocità resta uguale.',
    touch:'Nello staccato il suono finisce prima. Il legato collega un suono al successivo.',
    swell:'Crescendo significa aumentare gradualmente l’intensità; diminuendo è il contrario.',
    meter:`Qui ogni battuta ha ${pulses} pulsazioni di ${figures[pulseSteps]}.`,
  };
  return tip[k]||`Riparti da ${pitch(v[0])}. Conta ${pulses} pulsazioni per battuta e prova prima con la voce.`;
}
