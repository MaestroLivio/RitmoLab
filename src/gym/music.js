import {bandRole,programme} from './festival.js';

export const worlds = [
  ['L’isola dei suoni','Pip','#007587','#78e8ed','glockenspiel'],
  ['La valle delle voci','Luna','#6846b3','#e5ceff','choir'],
  ['La giungla del ritmo','Bongo','#116345','#95e3ae','xylophone'],
  ['La città delle note','Sol','#304795','#94c7ff','piano'],
  ['Il festival della musica','Maestro Leo','#a33161','#ffbf86','flute'],
];

export const games = [
  ['hunt','Caccia alle note','Ascolta il Do, poi trova il suono della bolla.','fall'],
  ['high','Alto o basso?','Il secondo suono sale, scende o resta uguale?','side'],
  ['echo','L’eco musicale','Ascolta la frase e rispondi con gli stessi tasti.','right'],
  ['detect','Il detective degli strumenti','Chi sta suonando? Riconosci il timbro.','fall'],
  ['bridge','Il ponte delle melodie','Ascolta il ponte. Rimetti i suoni mancanti.','depth'],
  ['twins','Gemelli sonori','Confronta le frasi. Quale suono cambia?','circle'],
  ['fly','Vola con la voce','Guida Luna negli anelli. Respira negli spazi.','right'],
  ['sing','Il karaoke delle stelle','Segui le sillabe e tieni il suono fino alla fine della barra.','right'],
  ['answer','Ripeti dopo di me','Prima canta Luna, poi tocca a te.','right'],
  ['lift','L’ascensore musicale','Porta la cabina alla nota e resta sul piano.','up'],
  ['slide','Le montagne russe della voce','Fai scivolare la voce lungo la curva.','right'],
  ['choir','Il coro incantato','Tieni la tua parte mentre il coro cambia.','right'],
  ['drum','Il tamburo magico','Batti sul bersaglio. Fermati con le pause.','circle'],
  ['jump','Salta a tempo','Salta sulle pedane. Tieni premuto sulle lunghe.','side'],
  ['body','Body Percussion Party','Imita il gesto o tocca il simbolo.','fall'],
  ['crazy','L’orchestra impazzita','Suona ogni corsia. Due bersagli insieme? Usa due dita.','fall'],
  ['train','Il treno del ritmo','Quale durata riempie il vagone? Ascolta il risultato.','side'],
  ['duel','Il duello dei tamburi','Ascolta una battuta e rispondi nella successiva.','circle'],
  ['drop','Note in caduta','Suona il tasto quando la nota atterra.','fall'],
  ['staff','Il pentagramma infinito','Leggi le note sulla linea di arrivo.','right'],
  ['post','Il postino delle note','Consegna il nome alla casa giusta sul rigo.','side'],
  ['rock','Distruggi gli asteroidi musicali','Leggi la nota e trasformala in stelle.','depth'],
  ['build','Costruisci la melodia','Ascolta e ricostruisci la frase sul rigo.','right'],
  ['run','Il pianista in corsa','Segui il percorso al piano, anche via MIDI.','side'],
  ['conduct','La grande orchestra','Fai entrare le sezioni seguendo i segnali.','fall'],
  ['band','La band musicale','Scegli il tuo strumento e suona con la band.','right'],
  ['quest','L’avventura musicale','Supera le porte: ritmo, ascolto, lettura e canto.','depth'],
  ['compose','Il compositore fantastico','Scegli i suoni sul tempo. Modifica il brano alla fine.','up'],
  ['master','La sfida del maestro','Segui Leo: a ogni cambio di stile cambia la prova.','circle'],
  ['final','Il grande concerto finale','Alterna le parti e fai cantare il pubblico.','right'],
].map(([id,name,hint,flow],i)=>({id,name,hint,flow,world:Math.floor(i/6)}));

export const modes = ['Avventura','Adattiva','Allenamento','Facilitata','Zen','Passo dopo passo','Solo ascolto','Solo visuale','Concerto','Classe'];
export const instruments = {
  piano:'Piano',flute:'Flauto',xylophone:'Xilofono',choir:'Coro',bass:'Basso',glockenspiel:'Campane',
  guitar:'Chitarra',violin:'Violino',trumpet:'Tromba',clarinet:'Clarinetto',sax:'Sax',harp:'Arpa',marimba:'Marimba',
  kick:'Cassa',clap:'Mani',hat:'Hi-hat',tambourine:'Tamburello',triangle:'Triangolo',claves:'Legnetti',
  feet:'Piedi',thighs:'Cosce',snap:'Dita',snare:'Rullante',conga:'Conga',djembe:'Djembe',
  chest:'Petto',cymbals:'Piatti',shh:'Shh',
};
export const noteNames = ['DO','DO♯','RE','MI♭','MI','FA','FA♯','SOL','LA♭','LA','SI♭','SI'];
export const shapes = ['●','▲','★','■','◒','◆','♥'];
export const degree = m => [0,0,1,2,2,3,3,4,5,5,6,6][Math.floor(m)%12]+7*(Math.floor(m/12)-5);
// Interpolate between natural notes: adjacent semitones must never collapse
// onto the same line, even when the written note uses an accidental.
export function voiceHeight(midi){
  const octave=Math.floor(midi/12);
  const semitone=midi-octave*12;
  const naturals=[0,2,4,5,7,9,11,12];
  const index=naturals.findIndex(n=>n>semitone)-1;
  return 7*(octave-5)+index+(semitone-naturals[index])/(naturals[index+1]-naturals[index]);
}

// Keep the comfortable register in the middle, compress distant octaves
// without pinning a whole register to the lower or upper edge.
export function vocalY(midi,center){
  const distance=midi-center;
  const beyond=Math.max(0,Math.abs(distance)-5);
  return 150-Math.sign(distance)*(Math.min(5,Math.abs(distance))*17+48*beyond/(beyond+5));
}
export function pitchLabel(midi){
  const rounded=Math.round(midi);
  return `${noteNames[rounded%12]}${Math.floor(rounded/12)-1} · ${Math.round(440*2**((midi-69)/12))} Hz`;
}
export const label = m => noteNames[m%12]+(m>=72?'²':m<60?'₋':'');
export const nameOf = key => typeof key==='number'?label(key):instruments[key]||key;
export const clamp = (x,a,b)=>Math.max(a,Math.min(x,b));
const range = n => Array.from({length:n},(_,i)=>i);
const drumKeys = ['kick','snare','hat','tambourine','conga','triangle'];
const timbres = [...Object.keys(instruments).slice(0,13),'kick','djembe','triangle','claves','conga'];
const families={
  Corde:['piano','guitar','violin','harp'],Fiati:['flute','trumpet','clarinet','sax'],
  Percussioni:['marimba','xylophone','glockenspiel','djembe','conga','claves','triangle'],
};
const patterns = [
  [1],[1,1,-1,1],[2,1,1],[1,.5,.5,1,1],[1.5,.5,1,1],[.5,1,.5,-1,1],
  [1,.25,.25,.5,1,1],[1/3,1/3,1/3,1,1,1],[4],[.75,.25,1,2],
];
export const windows = [[100,180,260],[80,140,200],[60,105,150],[40,75,110],[30,55,85]];
export const tolerances = [null,150,100,80,65,50,40,30];
export const collection=[
  [1,'Spilla di Nota','badge'],[3,'Cappello del direttore','hat'],[6,'Stella marina','star'],
  [9,'Occhiali da concerto','glasses'],[12,'Cielo del tramonto','sky'],[15,'Arpa in sottofondo','harp'],
  [21,'Compagno di viaggio','friend'],[30,'Coriandoli','confetti'],
];
export function mission(level) {
  return level===20?'Finale':level%5===0?'Missione speciale':level%4===0?'Consolidamento':'Percorso';
}
export function adaptation(history=[]) {
  const recent=history.slice(-4);
  const mean=recent.reduce((s,n)=>s+n,0)/recent.length;
  return recent.length<2?'ancora':mean>=95?'avanza':mean>=85?'varia':mean>=70?'ripeti':mean>=50?'aiuta':'semplifica';
}

const major=[0,2,4,5,7,9,11];
const natural=m=>Number.isInteger(m)&&major.includes(m%12);
function scaleStep(m,steps){
  const index=major.indexOf(m%12)+steps;
  return 12*(Math.floor(m/12)+Math.floor(index/7))+major[(index+7)%7];
}
// The first phrase models each new sound in relation to the tonic.
const paths=[
  [1,'Do e Mi',[0,4,0,0,4,4,0,0]],
  [2,'Torna al Do',[0,4,4,0,4,0,4,0]],
  [3,'La triade di Do',[0,4,7,4,0,4,7,0]],
  [4,'Salti nella triade',[0,7,4,0,4,7,4,0]],
  [6,'Il Re tra Do e Mi',[0,2,4,2,0,4,7,0]],
  [8,'Cinque note con il La',[0,4,7,9,7,4,2,0]],
  [11,'Il Fa tra Mi e Sol',[0,2,4,5,7,9,7,5,4,2,0]],
  [13,'Il Si porta al Do alto',[0,4,7,9,11,12,11,9,7,5,4,2,0]],
  [15,'La scala in entrambe le direzioni',[0,2,4,5,7,9,11,12,11,9,7,5,4,2,0]],
  [17,'Gradi vicini e salti',[0,4,2,5,4,7,9,5,7,11,12,0]],
  [19,'Oltre l’ottava',[0,4,7,12,14,16,14,12,11,9,7,5,4,2,0]],
];
export function tonalPath(level){
  const [,title,phrase]=paths.filter(([from])=>level>=from).at(-1);
  return {title,phrase,steps:[...new Set(phrase)].sort((a,b)=>a-b)};
}
export function toneSet(level,options={},bass=false){
  const selected=options.notes?.filter(natural);
  const root=bass?48:60;
  return selected?.length?selected.map(m=>bass?m-12:m):tonalPath(level).steps.map(n=>root+n);
}

// Keep intervals intact. Calibration may move the entire example by octaves.
export function guideOctave(keys,options){
  if(!options.center)return 0;
  const center=(2*options.center+(options.low??options.center)+(options.high??options.center))/4;
  const middle=(keys[0]+keys.at(-1))/2;
  return 12*Math.round((center-middle)/12);
}

export function suggestedBpm(level,options,lesson){
  if(options.mode==='Classe')return Math.min(110,48+(options.age||((options.className||3)+5))*4);
  const easy=options.mode==='Facilitata'||options.help;
  if(lesson)return Math.round(lesson.bpm*(lesson.timeSignature==='6/8'?2/3:1)*(easy?.8:1));
  return [72,76,76,80,80,84,84,88,88,92,92,96,96,100,100,96,104,104,108,108][level-1]-(easy?12:0);
}

// Beats are dotted quarters in 6/8. All offsets, including cues, use this unit.
export function generate(game, level, seed=1, options={}) {
  const {world,id}=game;
  let state=(seed+level*997+games.findIndex(g=>g.id===id)*37)>>>0;
  const pick = list=>list[Math.floor((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296*list.length)];
  const easy=options.mode==='Facilitata'||options.help;
  const meter=options.meter|| (level>=16 && level%3===1?'6/8':level%6===0?'3/4':level===8?'2/4':'4/4');
  const beats=meter==='6/8'?2:Number(meter[0]);
  const bpm=options.bpm||suggestedBpm(level,options);
  const seconds=options.seconds||(level%5===0?122:level<7?38:level<14?68:98);
  const order=programme(id,options);
  const mixed=['quest','master','final'].includes(id);
  const bars=Math.max(mixed&&!options.seconds?8:2,Math.round(seconds*bpm/120/beats)*2);
  const bass=options.bassClef&&['staff','run'].includes(id);
  // Ignore any transposition stored by older teacher profiles.
  const root=bass?48:60;
  const voice=world===1;
  const path=tonalPath(level);
  const selected=options.notes?.filter(natural);
  const pool=toneSet(level,options,bass);
  const shift=voice?guideOctave(pool,options):0;
  const model=selected?.length?pool:path.phrase.map(n=>root+n);
  const tier=clamp(Math.floor((level-1)/4)-(easy?1:0),0,4);
  const stage=options.stage||clamp(Math.ceil(level*.4)-(easy?2:0),1,8);
  const instrument=options.instrument||worlds[world][4];
  const events=[], cues=[],listenTurns=[];
  const cue=(at,key,duration=.5,sound=instrument,volume=.49)=>cues.push({at,key:typeof key==='number'?key+shift:key,duration,sound,volume});
  const add=(at,duration,keys,target,kind,extra={})=>{
    events.push({at,duration,keys,target,kind,sound:instrument,...extra});
  };
  let cursor=0,lastPitch=pool[0];
  const note=(bar,i)=>{
    const index=cursor++, pos=index%model.length;
    const limit=options.interval||Infinity;
    let pitch=model[pos];
    if(index>=model.length){
      const focus=options.focus?.[i%2];
      if(bar%4===1&&pool.includes(focus))pitch=focus;
      else if(level>=4&&pos>0&&pos<model.length-1){
        const reach=level<8?4:level<13?5:level<17?7:level<19?12:16;
        const choices=pool.filter(m=>m!==lastPitch&&Math.abs(m-lastPitch)<=Math.min(limit,reach));
        if(choices.length&&(level>=15||index%3===1))pitch=pick(choices);
      }
    }
    if(Math.abs(pitch-lastPitch)>limit){
      const near=pool.filter(m=>m!==lastPitch&&Math.abs(m-lastPitch)<=limit);
      pitch=near.length?pick(near):lastPitch;
    }
    lastPitch=pitch;
    return pitch;
  };
  const lanes=options.groups||['clap','tambourine','claves','triangle'];
  const roles=id==='band'&&!options.orchestra?[]:null;
  const motif=[];
  let motifIndex=0;
  for(let b=0;b<bars;b++){
    const start=b*beats;
    const kind=options.orchestra?'conduct':order?.[Math.floor(b/2)%order.length]||id;
    if(roles)roles.push(bandRole(b,options.bandMode));
    if(b%8===0)motif.length=0;
    // A long note can occupy a whole bar in 2/4. Carry the motif across both bars.
    if(b%2===0)motifIndex=0;
    const melody=i=>{
      if(id==='quest'&&motifIndex<motif.length&&
        Math.abs(motif[motifIndex]-lastPitch)<=(options.interval||Infinity)){
        lastPitch=motif[motifIndex++];
        return lastPitch;
      }
      return note(b,i);
    };
    const vocal=voice||kind==='fly'||kind==='sing';
    const pair=b%2===0;
    const count=Math.min(beats,2+Math.floor(level/6)+(level===3&&b%4===2?1:0));
    if(options.orchestra){
      for(let j=0;j<beats;j++)lanes.forEach((lane,i)=>{
        if((j+i+b)% (i%2+2)===0 || j===0&&i===0)add(start+j,1,lanes,lane,'conduct');
      });
    } else if(['hunt','high','detect','twins'].includes(kind)){
      const end=start+beats-.5;
      const a=kind==='high'&&b>0?pick(pool):pool[0];
        const target=kind==='hunt'||kind==='high'?note(b,0):null;
        if(id==='quest'&&kind==='high')motif.push(target);
      const first=options.interval&&Math.abs(target-a)>options.interval?target:a;
      if(kind==='detect'){
        const n=Math.min(6,2+tier);
        const family=level>=10&&b%3===2;
        const keys=family?Object.keys(families):range(n).map(i=>timbres[((level-1)+i)%timbres.length]);
        const key=pick(keys);
        const sound=family?pick(families[key]):key;
        cue(start,pool[0],1,sound);
        add(end,.5,keys,key,kind,{midi:pool[0],sound,family,
          alternative:family?families[keys.find(k=>k!==key)][0]:undefined});
      } else if(kind==='twins'){
        const n=2+Math.floor(level/7), step=(beats-.6)/(2*n+1);
        const diff=pool.length===1&&[0,1].includes(level%5)?-1:pick([-1,...range(n)]);
        for(let i=0;i<n;i++){
          const m=note(b,i);
          cue(start+i*step,m,step*.8);
          const change=i===diff;
          const variant=level%5;
          cue(start+(i+n+1)*step,change&&[0,1].includes(variant)?pick(pool.filter(x=>x!==m)):m,
            step*(change&&variant===2?.32:.8),change&&variant===3?(instrument==='flute'?'piano':'flute'):instrument,
            change&&variant===4?.15:.49);
        }
        const keys=['Uguali',...(level<8?['Diverse']:range(n).map(i=>`N°${i+1}`))];
        add(end,.5,keys,keys[diff<0?0:level<8?1:diff+1],kind,{pairSize:n,difference:diff,
          feature:['altezza','altezza','durata','timbro','volume'][level%5]});
      } else {
        if(!options.noRef||kind==='high')cue(start,kind==='hunt'?root:first,.45);
        cue(start+(beats-.5)*.5,target,.55,level>=16?'flute':instrument);
        if(kind==='hunt')add(end,.5,pool,target,kind,{noRef:!!options.noRef});
        else add(end,.5,['↓','＝','↑'],['↓','＝','↑'][Math.sign(target-first)+1],kind,{midi:target});
      }
    } else if(['echo','answer','bridge','build','duel'].includes(kind)){
      if(!pair)continue;
      listenTurns.push([start,start+beats]);
      const taps=kind==='duel'&&level>8?beats:count;
      for(let j=0;j<taps;j++){
        if(kind==='duel'&&level>2&&j!==0&&pick([0,1,2,3])===0)continue;
        const missing=kind==='bridge'&&level<10&&j===b/2%count;
        const key=kind==='duel'?'clap':missing&&!options.interval?pool[(b/2)%pool.length]:note(b,j);
        const offset=j+(level===2&&j===1&&beats>2&&b%4===2?1:level>5 && (j+b/2)%2 ? (meter==='6/8'?1/3:.5):0);
        const transpose=kind==='bridge'&&level>=15&&b%4===2&&pool.includes(scaleStep(key,-1));
        cue(start+offset,transpose?scaleStep(key,-1):key,.45,kind==='duel'&&level>10?'kick':instrument);
        if(transpose&&j===0)cue(start+beats-.45,key,.32,'piano');
        const at=start+beats+offset;
        if(kind==='bridge'&&!missing&&level<10)cue(at,key);
        else add(at,Math.min(.82,beats-offset,level>5?.48:1),kind==='duel'?['clap']:pool,key,kind,{vocal,
          transpose,free:kind==='duel'&&level>14&&b%8===6});
        if(kind==='duel'&&level>10&&offset===j&&pick([0,1])){
          cue(start+offset+.5,'clap',.3);
          add(at+.5,.45,['clap'],key,kind);
        }
      }
    } else if(kind==='train'){
      const unit=meter==='6/8'?1/3:.5;
      const values=level<5?[1,2]:[unit,1,1+unit,2,beats];
      const choices=[...new Set(values)].map(v=>`${+v.toFixed(2)}`);
      const missing=pick([...new Set(values)]);
      add(start+beats*.65,beats*.35,choices,`${+missing.toFixed(2)}`,kind,{missing,beats});
      for(let j=0;j<beats-missing-.01;j++)cue(start+j,'claves');
    } else if(vocal){
      const stride=kind==='lift'||level<5&&level!==3&&id!=='quest'?2:1;
      for(let j=0;j<beats;j+=stride){
        if(b%4===3 && j+stride>=beats && j>0)break;
        const key=melody(j);
        const duration=Math.min(stride,beats-j)*.83;
        const verse=[['Vó','la','con','me'],['su','nel','blu','ah'],['Can','ta','con','me'],['lu','ce','sei','tu']];
        const syllable=level<13?label(key):verse[b%4][j];
        const slides=pool.filter(m=>m!==key&&Math.abs(m-key)<=(options.interval||Math.min(7,level+3)));
        const breath=b%4===3&&j+stride<beats&&j+2*stride>=beats?beats-j-duration:0;
        add(start+j,duration,pool,key,kind,{vocal,syllable,breath,to:kind==='slide'&&b%5!==4&&slides.length?pick(slides):key});
        if(kind==='choir'){
          const partners=pool.filter(n=>[3,4,5,7,8,9].includes(Math.abs(n-key)%12));
          const guide=level>10&&b%2?partners[0]??key:key;
          cue(start+j,guide,duration,'choir',Math.max(.09,.42-level*.018));
          const previous=events.at(-2)?.target;
          if(level>=15&&b>0&&partners.includes(previous)&&[3,4,5,7,8,9].includes(Math.abs(previous-guide)%12))
            cue(start+j,previous,duration,'flute',.16);
        }
        else cue(start+j-.55,key,.33,'choir',.27);
      }
    } else {
      const keys=kind==='body'?['clap','feet','thighs','snap'].slice(0,2+tier):
        kind==='crazy'?drumKeys.slice(0,1+Math.floor(level/3)):
        kind==='drum'?['kick']:kind==='jump'?['Salta']:kind==='conduct'?lanes:pool;
      const rhythm=['body','crazy','drum','jump'].includes(kind);
      const max=Math.min(patterns.length-1,level===3?2:Math.floor(level/2));
      const pattern=options.pattern==null&&meter==='6/8'&&level>6?[2/3,1/3,1]:
        patterns[options.pattern??(rhythm||kind==='conduct'?(b===0?0:b%3===1?max:pick(range(max+1))):level>10?pick([0,2,3,4]):0)];
      for(let j=0,i=0;j<beats-.001;i++){
        const value=pattern[i%pattern.length];
        const duration=Math.min(Math.abs(value),beats-j);
        const key=rhythm||kind==='conduct'?keys[(i+b+Math.floor(b/4)+(level>2&&b>1?pick([0,1]):0))%keys.length]:value<0?pool[0]:melody(i);
        add(start+j,duration,keys,key,kind,{rest:value<0,free:kind==='compose',hold:kind==='jump'&&duration>1,
          hand:kind==='body'&&level>8&&key!=='clap'?(i%2?'Sx':'Dx'):null});
        if(roles&&roles[b]==='bass')events.at(-1).sound='bass';
        if(kind==='crazy'&&level>12&&j===0&&b%2&&!options.single)add(start+j,duration,keys,keys[(keys.indexOf(key)+1)%keys.length],kind);
        j+=duration;
      }
    }
    if(options.limit && events.length>=options.limit)break;
  }
  if(options.limit)events.splice(options.limit);
  const last=events.at(-1);
  for(let i=0;i<events.length;i++){
    const e=events[i];
    let before=i-1,after=i+1;
    while(before>=0&&events[before].at===e.at)before--;
    while(after<events.length&&events[after].at===e.at)after++;
    e.gap=Math.min(e.at-(events[before]?.at??-Infinity),(events[after]?.at??Infinity)-e.at);
    e.accent=e.at%beats===0 || level>8&&i%(2+level%4)===1;
    if(!i||events[i-1].kind!==e.kind){
      e.transition=true;
      if(i&&!['high','detect','hunt','echo'].includes(events[i-1].kind)){
        const change=mixed?Math.floor(e.at/(2*beats))*2*beats:e.at;
        cue(change-.75,root+12,.2,'glockenspiel',.29);
        cues.at(-1).transition=true;
      }
    }
    if(e.kind==='compose'){
      e.sound=[instrument,'xylophone','flute','piano'][Math.floor(e.at/beats)%4];
    }
  }
  const end=Math.ceil((last.at+last.duration-.001)/beats)*beats;
  const sounding=Array.from({length:end},()=>[]);
  for(const entry of [...events,...cues]){
    const pitch=entry.key??entry.target;
    if(entry.rest||!Number.isFinite(pitch))continue;
    for(let i=Math.max(0,Math.floor(entry.at));i<Math.min(end,entry.at+entry.duration);i++)sounding[i].push(pitch);
  }
  const backing=sounding.map((pitches,t)=>{
    const fits=n=>pitches.every(m=>![1,2,6,10,11].includes(Math.abs(n-m)%12));
    const bar=Math.floor(t/beats);
    const preferred=level<6?0:(level<11?[0,0,7,0]:[0,5,7,0])[bar%4];
    const choices=[preferred,0,...(level>=6?[7]:[]),...(level>=11?[5]:[])];
    const pair=choices.map(n=>[root+n,root+n+(level<3?4:7)]);
    return pair.find(notes=>notes.every(fits))??pair.flat().filter(fits).slice(0,1);
  });
  return {game,level,seed,beats,bpm,meter,root,stage,bass,instrument,programme:order,roles,guideShift:shift,events,backing,cues:cues.filter(c=>c.at<end).sort((a,b)=>a.at-b.at),
    end,listenTurns:listenTurns.filter(([start])=>start<end),anticipation:easy?6:5-tier*.5,windows:windows[options.window??tier],
    cents:options.cents||Math.min(level>=11?65:level>=6?90:140,tolerances[Math.min(7,Math.ceil((level-1)*.4))]??140)};
}
