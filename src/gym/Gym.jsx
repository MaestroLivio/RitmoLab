import React, { useEffect, useRef, useState } from 'react';
import { audioEngine as audio } from '../engine/AudioEngine';
import { adaptation, clamp, collection, games, generate, guideOctave, instruments, label, mission, modes, pitchLabel, tonalPath, toneSet, worlds } from './music';
import { useMicrophoneCalibration } from '../hooks/useMicrophoneCalibration';
import MicrophonePanel from '../components/MicrophonePanel';
import PercussionMidiPanel from '../components/PercussionMidiPanel';
import { pitchOf, sound } from './performance';
import { Friend, Landscape } from './Scene';
import { GameIcon } from './GameArt';
import Session from './Session';
import BridgeMusic from './BridgeMusic';
import StudioListen from './StudioListen';
import {pilotFor,compatiblePilot} from './pilotStudio';
import {latinStyles,latinPrompts,triadIds} from './latin';
import {accompanimentStyle} from './accompaniment';
import {bridgeTrial,trialReport} from './bridgeBand';
import { levelManager } from '../engine/LevelManager';
import { courses, lessonExercise, lessonGame, missionTask, notationStages as stages, practicePassage, repertoireLesson, reviewCandidates } from './lessons';
import { MissionTrail, WorldTrails, Workshop } from './Missions';
import { lessonWorld } from './lessons';
import PadSettings from '../components/PadSettings';
import {adventure,collected} from './adventure';
import './gym.css';
import { suggestedBpm } from './music';
import TempoControl from '../components/TempoControl';
import { ALL_LEVELS } from '../data/curriculum';
import { activities, songFor } from './phrases';
import { gameCard, guidedPair, souvenir } from './gameCards';
import { lastEcho } from './pilots';
import { rehearsal } from './rehearsal';
import ClassPlan from '../components/ClassPlan';
import { evidence, observe } from './evidence';
import { parts, programme } from './festival';

import { gymKey as storage, profile, readGym as read, selectProfile } from '../engine/Profile';
const levels=Array.from({length:20},(_,i)=>i+1);
const notes=[60,62,64,65,67,69,71,72,74,76,77];
const flags={
  still:'Movimento ridotto',plain:'Sfondo uniforme',noParticles:'Senza particelle',light:'Grafica 30 fps',
  simple:'Interfaccia essenziale',big:'Comandi grandi',upper:'Maiuscolo',contrast:'Alto contrasto',hide:'Nascondi punti',
  noCombo:'Nascondi combo',quiet:'Solo suoni necessari',click:'Metronomo',single:'Un pulsante · spazio a scansione',
  spoken:'Leggi le istruzioni',noRef:'Caccia senza Do di riferimento',
  noReview:'Nascondi proposte di ripasso',
};
const defaults={mode:'Avventura',still:window.matchMedia('(prefers-reduced-motion: reduce)').matches};
function Select({title,items,value,change}){
  return <label>{title}<select value={value??''} onChange={e=>change(e.target.value)}>
    {items.map(item=>{
      const [key,name]=Array.isArray(item)?item:[item,item];
      return <option key={key} value={key}>{name}</option>;
    })}
  </select></label>;
}
const classFields=['className','age','seconds','limit','meter','interval','bassClef','pattern','window','cents','goal','seed','notes','teams','stations','orchestra','groups','bpm','stage','instrument'];
function Controls({o,edit,teacher,presets=[],savePresets}){
  const [name,setName]=useState('');
  const [offsets,setOffsets]=useState([]);
  const [unlocked,unlock]=useState(false);
  const ticks=useRef([]);
  const field=(title,key,items,number=false)=><Select title={title} value={o[key]} items={[['','Automatico'],...items]}
    change={v=>edit({[key]:v&&number?Number(v):v||undefined})}/>;
  const number=(title,key,min,max)=><label>{title}<input type="number" min={min} max={max} placeholder="Auto"
    key={`${key}-${o[key]}`} defaultValue={o[key]} onBlur={e=>edit({[key]:e.target.value?clamp(Math.round(+e.target.value),min,max):undefined})}/></label>;
  return <details className="gym-options">
    <summary>{teacher?'Insegnante · Classe e LIM':'Accessibilità e calibrazione'}</summary>
    {teacher&&!unlocked?<div className="gym-tools">
      <label>Area adulti · quanto fa 13 × 7?
        <input type="number" placeholder="Risposta" onChange={event=>{if(+event.target.value===91)unlock(true);}}/>
      </label>
    </div>:<div className="gym-tools">
      {teacher?<><fieldset><legend>Configurazioni della classe · profilo {profile}</legend>
        <label>Nome <input value={name} maxLength={48} onChange={e=>setName(e.target.value)} placeholder="Es. Terza · ritmo"/></label>
        <button disabled={!name.trim()} onClick={()=>{
          const config=Object.fromEntries(classFields.map(k=>[k,o[k]]));
          if(savePresets([...presets,{name:name.trim(),config}]))setName('');
        }}>Salva configurazione</button>
        {presets.map(({name,config},i)=><div key={i}>
          <button onClick={()=>edit({...Object.fromEntries(classFields.map(k=>[k,config[k]])),mode:'Classe'})}>Usa · {name}</button>
          <button aria-label={`Elimina ${name}`} onClick={()=>{if(window.confirm(`Eliminare ${name}?`))savePresets(presets.filter((_,j)=>i!==j));}}>Elimina</button>
        </div>)}
      </fieldset>{field('Classe','className',[1,2,3,4,5],true)}
        {number('Età','age',6,11)}{number('Secondi','seconds',10,240)}{number('Eventi massimi','limit',1,250)}
        {field('Metro','meter',['2/4','3/4','4/4','6/8'])}
        {number('Salto massimo (semitoni)','interval',1,12)}
        <label><input type="checkbox" checked={!!o.bassClef} onChange={()=>edit({bassClef:!o.bassClef})}/> Chiave di basso · Pentagramma e Pianista</label>
        {field('Ritmo','pattern',['Pulsazione','Pausa','Minime','Crome','Punto','Sincope','Semicrome','Terzine','Quattro tempi','Punto breve'].map((n,i)=>[i,n]),true)}
        {field('Precisione','window',['Facilitata','Base','Intermedia','Avanzata','Esperto'].map((n,i)=>[i,n]),true)}
        {number('Tolleranza (cent)','cents',30,150)}{number('Obiettivo %','goal',40,100)}{number('Seed','seed',1,999999)}
        <fieldset><legend>Note personalizzate · gioco, ascolto e canto</legend>
          <button onClick={()=>edit({notes:undefined})} aria-pressed={!o.notes?.length}>Progressione automatica</button>
          {notes.map(m=><button key={m} aria-pressed={o.notes?.includes(m)||false} onClick={()=>{
            const list=o.notes||[];
            edit({notes:list.includes(m)?list.filter(n=>n!==m):[...list,m].sort((a,b)=>a-b)});
          }}>{label(m)}</button>)}
        </fieldset>
        <label><input type="checkbox" checked={!!o.teams} onChange={()=>edit({teams:!o.teams,mode:'Classe',orchestra:false,stations:false})}/> Due squadre a turni</label>
        <label><input type="checkbox" checked={!!o.stations} onChange={()=>edit({stations:!o.stations,mode:'Classe',orchestra:false,teams:false,single:false})}/> Due postazioni cooperative · LIM multitocco</label>
        {o.stations&&<p>Il secondo gruppo usa Maiusc con il tasto della risposta. Con un solo puntatore scegli Pausa → Un puntatore · a turni.</p>}
        <label><input type="checkbox" checked={!!o.orchestra} onChange={()=>edit({orchestra:!o.orchestra,mode:'Classe',teams:false,stations:false})}/> Orchestra · quattro gruppi</label>
        {o.orchestra&&<>
          <p>Suonate con strumenti reali. Tocca una corsia per isolarla e aggiungi altri gruppi. Senza selezione suonano tutti.</p>
          {(o.groups||['clap','tambourine','claves','triangle']).map((k,i,groups)=>
            <Select key={i} title={`Gruppo ${i+1}`} value={k}
              items={Object.entries(instruments).slice(13).filter(([id])=>id===k||!groups.includes(id))}
              change={v=>edit({groups:groups.map((s,j)=>i===j?v:s)})}/>)}
        </>}
      </>:<>
        <fieldset><legend>Grafica · conserva il tempo musicale</legend>
          {[
            ['Completa',false,false,false,false],
            ['Leggera · 30 fps',true,false,false,true],
            ['Movimento ridotto',true,true,false,true],
            ['Essenziale',true,true,true,true],
          ].map(([label,light,still,plain,noParticles])=><button key={label}
            aria-pressed={!!o.light===light&&!!o.still===still&&!!o.plain===plain&&!!o.noParticles===noParticles}
            onClick={()=>edit({light,still,plain,noParticles})}>{label}</button>)}
        </fieldset>
        <button onClick={()=>edit({still:true,plain:true,noParticles:true,quiet:true,hide:true,simple:true,mode:'Passo dopo passo'})}>Bassa stimolazione</button>
        {Object.entries(flags).map(([k,text])=><label key={k}><input type="checkbox" checked={!!o[k]} onChange={()=>edit({[k]:!o[k]})}/>{text}</label>)}
        <label>Tasti in ordine<input maxLength={15} defaultValue={o.keys||'asdfghjklqwerty'} onBlur={e=>{
          const value=[...new Set((e.target.value.toLowerCase()+'asdfghjklqwerty').replace(/\s/g,''))].join('').slice(0,15);
          e.target.value=value;edit({keys:value});
        }}/></label>
        {number('Schermo ms','visual',-400,400)}{number('Tocco ms','touch',-400,400)}
        {number('Tastiera ms','keyboard',-400,400)}{number('MIDI ms','midi',-400,400)}{number('Microfono ms','mic',-400,400)}
        <button onClick={async()=>{
          await audio.prepare();audio.stopPlayback();setOffsets([]);
          const t=audio.ctx.currentTime+.4;
          ticks.current=levels.slice(0,10).map(i=>t+(i-1)*.7);
          ticks.current.forEach(t=>sound(audio,'claves',t));
        }}>Avvia 10 battiti</button>
        <button onClick={e=>{
          const now=audio.audibleTime(e.timeStamp);
          const nearest=ticks.current.reduce((a,t)=>Math.abs(t-now)<Math.abs(a-now)?t:a,Infinity);
          if(Math.abs(now-nearest)>.34)return;
          ticks.current=ticks.current.filter(t=>t!==nearest);
          const values=[...offsets,Math.round((now-nearest)*1000)].sort((a,b)=>a-b);
          setOffsets(values);
          if(values.length>=4)edit({[e.detail?'touch':'keyboard']:values[Math.floor(values.length/2)]});
        }}>Batti qui a tempo · {offsets.length}/10</button>
        <p>Usa il tocco o Invio. Dopo quattro colpi si salva il ritardo mediano. Regola schermo e microfono separatamente.</p>
      </>}
    </div>}
  </details>;
}

function ListenBack({tracks,bpm,title}){
  const request=useRef(0);
  const [error,setError]=useState(false);
  function stop(){
    request.current++;
    audio.stopPlayback();
  }
  useEffect(()=>()=>{request.current++;},[]);
  async function listen(notes){
    stop();
    const id=request.current;
    try{
      await audio.prepare();
      if(id!==request.current)return;
      setError(false);
      const start=audio.ctx.currentTime+.12,period=60/bpm;
      for(const note of notes)if(note.key!=null)
        sound(audio,note.key,start+note.at*period,note.duration*period,note.sound,note.volume);
    }catch{if(id===request.current)setError(true);}
  }
  return <div className="gym-tools" role="group" aria-label={title||'Confronto sonoro'}>
    {title&&<strong>{title}</strong>}
    {tracks.map(t=><button key={t.title} onClick={()=>listen(t.notes)}>{t.title}</button>)}
    <button onClick={stop}>Ferma</button>
    {error&&<span role="alert">Audio non disponibile.</span>}
  </div>;
}

function EchoReview({phrase,bpm}){
  const notes=field=>phrase.map(n=>({...n,key:n[field],duration:n.duration*.85,sound:'glockenspiel'}));
  return <ListenBack title="Ultima risposta · tasti al ritmo del modello" bpm={bpm}
    tracks={[{title:'Ascolta il modello',notes:notes('target')},{title:'Ascolta i miei tasti',notes:notes('key')}]}/>;
}

function Studio({song,save}){
  const [line,setLine]=useState(song);
  const [open,setOpen]=useState(false);
  const [saved,setSaved]=useState(false);
  const update=(i,patch)=>{
    setLine(line.map((n,j)=>i===j?{...n,...patch}:n));setSaved(false);
  };
  function play(original){
    audio.prepare().then(()=>{
      audio.stopPlayback();
      const start=audio.ctx.currentTime+.15;
      const period=60/(line[0]?.bpm||100);
      let at=start;
      line.forEach(e=>{
        const duration=original?e.originalDuration:e.duration;
        if(original||!e.rest)sound(audio,original?e.target:e.key,at,duration*.87*period,original?e.originalSound:e.sound);
        at+=duration*period;
      });
    });
  }
  return <details className="gym-options" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Il mio studio · {line.length} suoni</summary>
    <div className="gym-tools">
      <button onClick={()=>play(false)}>Ascolta</button><button onClick={()=>play(true)}>Confronta con il modello</button>
      <button disabled={saved} onClick={()=>setSaved(save(line))}>{saved?'Salvato':'Salva nel profilo'}</button>
      <button onClick={()=>audio.stopPlayback()}>Stop</button>
    </div>
    {open&&line.map((e,i)=><div className="gym-tools" key={i}><Select title={i+1} value={e.key}
      items={[...new Set([...notes,e.key,e.target])].sort((a,b)=>a-b).map(m=>[m,label(m)])}
      change={v=>update(i,{key:+v})}/>
      <Select title="Strumento" items={Object.entries(instruments).slice(0,13)} value={e.sound} change={sound=>update(i,{sound})}/>
      <Select title="Pulsazioni" items={[...new Set([.25,.5,1,1.5,2,4,e.originalDuration])]} value={e.duration} change={duration=>update(i,{duration:+duration})}/>
      <label><input type="checkbox" checked={!!e.rest} onChange={()=>update(i,{rest:!e.rest})}/>Pausa</label>
    </div>)}
  </details>;
}

function NotePractice({game,level,options:o,cal}){
  const request=useRef(0);
  const bass=o.bassClef&&['staff','run'].includes(game.id);
  const keys=game.lesson?[...new Set(game.lesson.targetNotes.filter(n=>!n.isRest).map(n=>n.midi))].sort((a,b)=>a-b):toneSet(level,o,bass);
  const custom=!game.lesson&&o.notes?.length;
  const title=game.lesson?'Note della missione':custom?'Note personalizzate':tonalPath(level).title;
  const shift=game.world===1?guideOctave(keys,{center:cal[0],high:cal[1],low:cal[2]}):0;
  useEffect(()=>()=>{request.current++;audio.stopPlayback();},[game,level,keys.join(),shift,o.bpm]);
  async function listen(sequence){
    const id=++request.current;
    audio.stopPlayback();
    try{
      await audio.prepare();
      if(id!==request.current)return;
      const start=audio.ctx.currentTime+.05;
      const beat=60/o.bpm;
      sequence.forEach((m,i)=>sound(audio,m+shift,start+i*beat,beat*.85,o.instrument||'piano'));
    }catch{ /* The visual note names remain available without an audio device. */ }
  }
  return <div className="gym-tools">
    <b>{title}</b>
    {keys.map(m=><button key={m} disabled={o.mode==='Solo visuale'} onClick={()=>listen([m])}>{label(m)}</button>)}
    {o.mode!=='Solo visuale'&&<button onClick={()=>listen([...keys,keys[0]])}>▶ Ascolta e ripeti</button>}
  </div>;
}

function FestivalSetup({id,plan,setPlan,bars}){
  const order=programme(id,plan);
  if(!order&&id!=='band')return null;
  const swap=(i,j)=>{
    const concertOrder=[...order];
    [concertOrder[i],concertOrder[j]]=[concertOrder[j],concertOrder[i]];
    setPlan({concertOrder});
  };
  return <section className="gym-festival" aria-label="Programma del festival">
    {id==='band'?<>
      <Select title="La mia parte nella band" value={plan.bandMode||'solo'}
        items={[['solo','Solista'],['bass','Basso'],['alternate','Cambio ogni due battute']]}
        change={bandMode=>setPlan({bandMode})}/>
      <small>Usa gli stessi tasti. Cambiano il timbro e l’accompagnamento.</small>
    </>:<>
      {id==='quest'&&<>
        <strong>Quale porta apri dopo l’ascolto?</strong>
        <div className="gym-tools">{[false,true].map(voiceFirst=>
          <button key={String(voiceFirst)} aria-pressed={!!plan.voiceFirst===voiceFirst}
            onClick={()=>setPlan({voiceFirst})}>{voiceFirst?'Prima canto':'Prima leggo'}</button>)}</div>
      </>}
      {id==='final'&&<>
        <strong>Decidete l’ordine dei gruppi</strong>
        <ol>{order.map((kind,i)=><li key={kind}>
          <span>{i+1} · {parts[kind]}</span>
          <button disabled={!i} aria-label={`Anticipa ${parts[kind]}`} onClick={()=>swap(i,i-1)}>↑</button>
          <button disabled={i===3} aria-label={`Posticipa ${parts[kind]}`} onClick={()=>swap(i,i+1)}>↓</button>
        </li>)}</ol>
        <button onClick={()=>setPlan({})}>Ordine iniziale</button>
      </>}
      <p role="status">{order.map(k=>parts[k]).join(' → ')}</p>
      <small>Due battute per gruppo. {bars<8?'Prova breve: la scaletta si interrompe prima della fine.':bars>8?'Poi si ricomincia dal primo gruppo.':''}
        {id==='master'?' Leo avvisa una battuta prima.':id==='final'?' Al segnale di stop chiudete tutti le mani.':''}</small>
    </>}
  </section>;
}

export default function Gym({onOpenLesson,onMissionComplete,classMode,recordingBusy,onPhrase}){
  const [db,setDb]=useState(read);
  const [error,setError]=useState('');
  const [world,setWorld]=useState(null);
  const [game,setGame]=useState(null);
  const [plan,setPlan]=useState({});
  const [directing,setDirecting]=useState(false);
  const observations=useRef(new Map());
  const [level,setLevel]=useState(1);
  const [example,setExample]=useState(()=>Math.floor(Math.random()*999999)+1);
  const [round,setRound]=useState(null);
  const [result,setResult]=useState(null);
  const [cal,setCal]=useState([]);
  const history=useRef([]);
  const player=db[profile]||{};
  const o=React.useMemo(()=>({...defaults,...player.options}),[player.options]);
  const stats=player.stats||{};
  const lesson=game?.lesson;
  const transfer=lesson&&repertoireLesson(lesson);
  const [practiceResult,setPracticeResult]=useState(null);
  const [comparisons,setComparisons]=useState({});
  const [listening,setListening]=useState({pair:['Pop','Funk'],blind:false,reverse:false});
  const drafts=useRef(new Map());
  const draftKey=`${profile}:${lesson?.id}`;
  const micMode=(lesson?lesson.section==='rhythm':world===2)?'percussion':'pitch';
  const mic=useMicrophoneCalibration({
    mode: micMode,
    onPitch: p => {
      const m=pitchOf(p);
      if(m!=null)history.current=[...history.current.slice(-7),m];
    },
  });
  const midi=pitchOf(mic.livePitch);
  const [origin,setOrigin]=useState(null);
  const [second,setSecond]=useState(false);
  const [range,setRange]=useState({});
  const passage=lesson?.type==='tap'?practicePassage(lesson,{...range,second}):null;
  const changeRange=patch=>{setRange({...range,...patch});setPracticeResult(null);};
  const status=l=>levelManager.getLevelStatus(l.id);
  const [reviewIndex,setReviewIndex]=useState(0);
  const reviews=world==null&&!classMode&&!o.noReview&&!['Classe','Zen'].includes(o.mode)
    ?reviewCandidates(courses.flatMap(c=>c.levels),status):[];
  const review=reviews[reviewIndex];
  const openMission=(l,from=origin)=>{
    const g=lessonGame(l);
    setOrigin(from);setWorld(g.world);setSecond(false);setRange({});go(g);
  };
  const nextMission=lesson&&game.course.levels[game.course.levels.indexOf(lesson)+1];
  const record=stats[game?.id]||{};
  const route=game&&!lesson&&!o.orchestra&&adventure(game.id,level);
  const adaptive=adaptation(record.recent);
  const suggested=suggestedBpm(level,{...o,help:o.mode==='Adattiva'&&['aiuta','semplifica'].includes(adaptive)},lesson);
  const tempo=o.bpm||suggested;
  const seed=o.seed||example;
  const [vocalStyle,setVocalStyle]=useState('');
  const pilot=pilotFor(game,level,second,vocalStyle);
  const triad=triadIds.includes(lesson?.id);
  const bandStyle=pilot?.latin||vocalStyle||(triad?'original':game?.id==='fly'?'R&B':'Pop');
  const card=React.useMemo(()=>game&&!lesson?gameCard(game,level,seed,{
    ...o,...plan,bpm:tempo,single:o.single&&!o.stations,focus:o.mode==='Adattiva'?record.focus:[],
    help:o.mode==='Adattiva'&&['aiuta','semplifica'].includes(adaptive),
  }):null,[game,lesson,level,seed,o,tempo,record.focus,adaptive,plan]);
  const store=patch=>{
    const latest=read();
    const data={...db,...latest,[profile]:{...player,...latest[profile],...patch}};
    setDb(data);
    try{localStorage.setItem(storage,JSON.stringify(data));return true;}catch{setError('Spazio esaurito: progressi temporanei.');return false;}
  };
  const edit=patch=>store({options:{...o,...patch}});
  const stop=()=>{audio.stopPlayback();mic.stop();setCal([]);history.current=[];};
  useEffect(()=>()=>{audio.stopPlayback();},[]);
  const go=g=>{
    setVocalStyle('');
    setComparisons({});
    setListening({pair:['Pop','Funk'],blind:false,reverse:false});
    stop();setGame(g);setPlan({});setResult(null);setPracticeResult(null);setLevel(stats[g?.id]?.next||1);
    if(o.spoken&&g&&window.speechSynthesis){
      const msg=new SpeechSynthesisUtterance(g.hint);msg.lang='it-IT';window.speechSynthesis.speak(msg);
    }
  };
  const start=(demo=false,l=level,roundSeed=seed,replay=null,practice=null,guided=false,studio=null)=>{
    const options={...o,...plan,demo,center:cal[0],high:cal[1],low:cal[2],focus:o.mode==='Adattiva'?record.focus:[],
      help:o.mode==='Adattiva'&&['aiuta','semplifica'].includes(adaptive)};
    if(options.mode==='Classe'){
      const age=o.age||((o.className||3)+5);
      options.bpm??=suggested;
      options.window??=age<8?0:age<10?1:2;
    }
    if(demo)Object.assign(options,{mode:'Allenamento',limit:4,single:false,stations:false});
    if(options.stations)options.single=false;
    if(lesson)Object.assign(options,{orchestra:false,second});
    if(replay)Object.assign(options,replay);
    if(replay?.pilot&&(mic.micActive||recordingBusy)){
      setError('Spegni il microfono e termina la registrazione prima di ripetere la prova Studio.');
      return;
    }
    if(guided)Object.assign(options,{mode:'Passo dopo passo',help:true,hide:true,limit:undefined,
      bpm:Math.min(80,tempo),orchestra:false,stations:false,teams:false});
    const base=lesson?lessonExercise(practice?{...game,lesson:practice.lesson,name:practice.name}:game,options):generate(game,l,roundSeed,options);
    const exercise=guided?guidedPair(base):base;
    if(studio){
      if(pilot?.vocalGame||triad)options.vocalStyle=vocalStyle;
      if(recordingBusy||mic.micActive||!compatiblePilot(exercise,options,mic.micActive)){
        setError('La base richiede la partitura originale. Controlla tempo, note, registro e durata oppure usa Gioca.');
        return;
      }
      options.pilot=true;
      options.freeVoice=studio==='voice';
      options.ensemble=false;
      if(options.freeVoice)options.hide=true;
      setError('');
    }
    exercise.micMode=micMode;
    audio.stopPlayback();
    audio.init();
    audio.ctx.resume().catch(()=>setError('Tocca di nuovo per attivare l’audio.'));
    setResult(null);setRound({exercise,options,practice,guided,micUsed:mic.micActive&&!options.stations});
  };
  function compareBridge(style){
    const exercise=bridgeTrial(style);
    const options={...o,bridgeTrial:true,bridgeStyle:style,mode:'Avventura',click:false,harp:false,
      teams:false,stations:false,orchestra:false,hide:true,help:false,stage:exercise.stage};
    audio.stopPlayback();
    audio.init();
    setRound({exercise,options,comparison:style});
  }
  function finishMission(data){
    const passed=data.hit>=(o.goal||80);
    const save=passed&&!classMode&&!o.stations&&!o.teams&&!o.orchestra&&!['Allenamento','Zen','Classe'].includes(o.mode);
    setResult({...data,passed,save});
    if(save){
      const progress={stars:Math.max(data.stars,status(lesson).stars||0,1),accuracy:data.hit,completed:true};
      const patch={};
      if(data.savedNotes)patch.scores={...player.scores,[lesson.id]:data.savedNotes};
      onMissionComplete({levelId:lesson.id,...progress,savedNotes:null,
        autoAdvance:false,perfect:data.hit===100&&data.firstCorrect!==false});
      if(Object.keys(patch).length)store(patch);
    }
  }
  function complete(data,x){
    setRound(null);
    if(round.retry){
      stop();
      setResult(previous=>({...previous,retryScore:data.accuracy}));
      return;
    }
    if(round.options.demo||round.options.freeVoice)return;
    stop();
    if(round.comparison){
      setComparisons(prev=>({...prev,[round.comparison]:{...trialReport(x),bpm:x.bpm}}));
      return;
    }
    if(round.guided){
      setPracticeResult({guided:true,level,seed:x.seed});
      return;
    }
    if(round.practice){
      const {name}=round.practice;
      const key=JSON.stringify([lesson.id,name,second,range.solo,x.bpm,x.stage,round.options.mode,round.micUsed]);
      setPracticeResult(prev=>({...data,name,key,bpm:x.bpm,previous:prev?.key===key?prev.accuracy:null}));
      return;
    }
    if(lesson){finishMission(data);return;}
    const recent=[...(record.recent||[]),data.hit].slice(-4);
    const action=adaptation(recent);
    const goal=o.goal||80;
    const next=o.mode==='Adattiva'?clamp(level+(action==='avanza'?1:action==='semplifica'?-1:0),1,20):
      clamp(level+(data.hit>=goal?1:0),1,20);
    const song=['compose','build'].includes(game.id)?x.events.filter(e=>typeof e.target==='number')
      .map(e=>({key:typeof e.result?.key==='number'?e.result.key:e.target,target:e.target,bpm:x.bpm,rest:e.rest||!e.result?.grade,
        duration:e.duration,originalDuration:e.duration,originalSound:e.sound,sound:e.sound})):null;
    const collective=classMode||o.orchestra||o.stations||o.teams||o.mode==='Classe';
    const review=collective?null:rehearsal(x);
    let suggestion;
    if(!collective&&!o.noReview&&!o.hide&&!['Zen','Solo visuale'].includes(o.mode)){
      const sample=observe(observations.current.get(game.id),x,data,round.options,round.micUsed);
      observations.current.set(game.id,sample);
      if(sample.repeated)suggestion=sample.pair;
    }
    const loot=collected(x.events);
    setResult({...data,loot,seed:x.seed,next,song,action,replay:round.options,echo:lastEcho(x),bpm:x.bpm,review,suggestion,
      gift:collective||o.quiet||o.mode==='Solo visuale'?null:souvenir(x)});
    if(!collective&&!['Allenamento','Zen'].includes(o.mode)){
      const stars={...record.stars,[level]:Math.max(record.stars?.[level]||0,data.stars)};
      const skills={...player.skills};
      for(const [name,n] of Object.entries(data.skills))skills[name]=[...(skills[name]||[]),n].slice(-5);
      const tokens=route?{...record.tokens,[level]:Math.max(loot,record.tokens?.[level]||0)}:record.tokens;
      store({skills,stats:{...stats,[game.id]:{stars,tokens,next,recent,focus:data.focus,attempts:(record.attempts||0)+1,
        best:Math.max(record.best||0,data.best),last:{...data,stage:x.stage}}}});
    }
  }
  const total=w=>games.filter(g=>w==null||g.world===w).reduce((n,g)=>n+Object.values(stats[g.id]?.stars||{}).reduce((a,b)=>a+b,0),0);
  const count=total()+courses.flatMap(c=>c.levels).reduce((sum,l)=>sum+(status(l).stars||0),0);
  const midiPercussion=!o.orchestra&&(lesson?lesson.section==='rhythm'&&lesson.type==='tap':
    !!game&&world===2&&['body','drum','duel','crazy'].includes(game.id));
  const activePercussion=!game?[]:lesson?[...new Set(lesson.targetNotes.filter(n=>!n.rest).map(n=>n.sound).filter(Boolean))]:
    game.id==='drum'?['kick']:game.id==='duel'?['clap']:game.id==='body'?['clap','feet','thighs','snap']:
      ['kick','snare','hat','tambourine','conga','triangle'];
  const classes=`gym ${o.upper?'gym-upper':''} ${o.big?'gym-big':''} ${o.contrast?'gym-contrast':''} ${o.still?'gym-still':''}`;
  if(directing)return <section className={classes}><ClassPlan prefs={o} close={()=>setDirecting(false)}/></section>;
  if(round)return <div className={classes}><Session {...round} mic={mic.micActive&&!round.options.demo&&!round.options.stations&&!round.options.pilot} onEnd={complete} onExit={()=>{stop();setRound(null);}}/></div>;
  const versions=player.versions || (player.song?[player.song]:[]);
  const save=song=>store({versions:[...versions,song],song:undefined});
  return <section className={classes} style={{'--tone':worlds[world]?.[2]||'#453588'}}>
    <div className="gym-tools">
      {world==null?<Friend/>:<button onClick={()=>{
        if(lesson){go(null);setWorld(origin);}
        else if(game)go(null);else setWorld(null);
      }}>← {lesson?origin==null?'Mappa':'Mondo':game?'Giochi':'Mappa'}</button>}
      <h2>{game?.name||worlds[world]?.[0]||'Palestra musicale'}</h2>
      {world!=null&&!result&&<StudioListen game={game} level={level} world={world} options={o} busy={recordingBusy||mic.micActive}/>}
      {!o.hide&&<strong>★ {count}</strong>}
      <Select title="Profilo" value={profile} items={Array.from({length:30},(_,i)=>String(i+1))}
        change={id=>{if(recordingBusy)return setError('Termina la registrazione prima di cambiare profilo.');stop();selectProfile(id);}}/>
    </div>
    {error&&<p role="alert">{error}</p>}
    {world==null?<><div className="gym-tools">
      <button onClick={()=>{stop();setDirecting(true);}}>Regia docente</button>
      <label>Volume temi Studio <input type="range" min="0" max="100" step="5" value={Math.round(100*(o.studioVolume??.75))}
        onChange={e=>edit({studioVolume:Number(e.target.value)/100})}/> {Math.round(100*(o.studioVolume??.75))}%</label>
      <button aria-pressed={!!o.hide} onClick={()=>edit({hide:!o.hide})}>{o.hide?'Mostra punti':'Nascondi punti'}</button>
    </div>
      {review&&<div className="gym-tools">
        <strong>{review.days>=7?'Ripasso dopo una settimana':'Ripasso del giorno'} · {review.lesson.id} · {review.lesson.title}</strong>
        <span>Ultima conclusione: {review.days===1?'ieri':`${review.days} giorni fa`}.</span>
        <button onClick={()=>openMission(review.lesson,null)}>Riprova</button>
        {reviews.length>1&&<button onClick={()=>setReviewIndex((reviewIndex+1)%reviews.length)}>Cambia</button>}
        <button onClick={()=>setReviewIndex(-1)}>Ignora</button>
        <button onClick={()=>edit({noReview:true})}>Disattiva ripasso</button>
      </div>}
      <div className="gym-tools"><button onClick={()=>onPhrase('row',90,2,'drum')}>Prova il 6/8 · Row, Row, Row Your Boat</button></div>
      <div className="gym-map">
      <svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path d="M92 152 Q240 492 495 143 T900 147" fill="none" stroke="#fff9cd" strokeWidth="9" strokeDasharray="12 12"/></svg>
      {worlds.map(([name,friend,tint,sky],i)=><button key={name} onClick={()=>setWorld(i)} style={{background:sky,'--tone':tint}}>
        <Landscape world={i} lights={total(i)}/><Friend world={i} happy={total(i)>0}/>
        <strong>{name}</strong><span>{friend}{!o.hide&&` · ★ ${total(i)}/360`}</span>
      </button>)}
    </div>
      {versions.map((song,i)=><div key={i}>Creazione {i+1}<Studio song={song} save={save}/></div>)}
      <details className="gym-options"><summary>Il mio album musicale · profilo {profile}</summary>
        <p>Le prove indicano cosa hai fatto con gli aiuti disponibili. Prova la stessa idea in un canto nuovo.</p>
        <dl className="gym-evidence">{evidence(player).map(([name,value])=><div key={name}>
          <dt>{name}</dt><dd>{value?(o.hide?'Prova disponibile':value):'Da osservare'}</dd>
        </div>)}</dl>
        {games.filter(g=>stats[g.id]?.last).map(g=>{
          const last=stats[g.id].last;
          return <p key={g.id}>{g.name} · {last.aids?`Aiuti: ${last.aids.join(', ')||'nessuno rilevato'}`:'Risultato precedente · aiuti non registrati'}</p>;
        })}
      </details>
      <details className="gym-options"><summary>Medagliere e progressi</summary>
        <div className="gym-tools">{collection.map(([threshold,title,k])=><button key={k} disabled={count<threshold}
          aria-pressed={!!o[k]} onClick={()=>edit({[k]:!o[k]})}>{title} · ★ {threshold}</button>)}</div>
        <p>Media delle ultime prove disponibili per ogni abilità (fino a cinque).</p>
        {Object.entries(player.skills||{}).map(([skill,values])=><p key={skill}>{skill==='Autonomia'?'Correttezza con notazione avanzata (storico)':skill} · {Math.round(values.reduce((a,b)=>a+b)/values.length)}% · {values.length} prove</p>)}
        {games.filter(g=>stats[g.id]).map(g=>{
          const s=stats[g.id];
          return <p key={g.id}>{g.name} · {s.attempts} partite · {s.last.accuracy}% corrette · {s.last.timing??'–'}% a tempo · {s.last.early} anticipi / {s.last.late} ritardi · {s.best} di fila {s.best>=10?'◆ Medaglia':''} {s.stars[20]?'★ Trofeo':''}</p>;
        })}
        {!count&&<p>Gioca in Avventura per raccogliere le prime stelle.</p>}
      </details>
    </>:!game?<><WorldTrails world={world} open={l=>openMission(l,world)} status={status}/>
    <div className="gym-road" style={{background:worlds[world][3]}}>
      <Landscape world={world} lights={total(world)}/><Friend world={world}/>
      {games.filter(g=>g.world===world).map((g,i)=><button key={g.id} onClick={()=>go(g)}>
        {!o.simple&&<GameIcon id={g.id}/>}
        <span>{i+1} · {g.name}</span> {!o.hide&&<small>★ {Object.values(stats[g.id]?.stars||{}).reduce((a,b)=>a+b,0)}</small>}
      </button>)}
    </div></>:result?<div className="gym-results">
      <Friend world={world} happy/>
      <StudioListen game={game} level={level} world={world} result={result} options={o} busy={recordingBusy||mic.micActive}/>
      {route&&!o.hide&&o.mode!=='Zen'&&<p>{route.title} · Raccolta: {route.token} × {result.loot}</p>}
      {lesson&&<h3>{result.save?'Missione completata!':result.passed?'Prova riuscita · senza salvataggio':'Riproviamo insieme'}</h3>}
      {!lesson&&o.orchestra?<h3>Insieme fino alla fine!</h3>:o.mode==='Zen'||o.hide?<h3>Fine della prova</h3>:lesson&&lesson.type!=='tap'?
        <p>{'★'.repeat(result.stars)} · {result.score} punti · {result.firstCorrect?'Al primo tentativo':`Riuscita dopo ${result.attempts} tentativi`}</p>:<>
        <h3>{'★'.repeat(result.stars)||'Ancora un giro?'} · {result.score} punti</h3>
        <p>Corrette al primo tentativo {result.accuracy}% · A tempo {result.timing==null?'–':result.timing+'%'} · Serie migliore {result.best}</p>
        {result.silence!=null&&<p>Pause rispettate: {result.silence}%</p>}
        {o.teams&&<p>Squadre · {result.team.join(' : ')}</p>}
        {o.stations&&<p>Prova insieme · risultato del gruppo</p>}
        {result.stable!=null&&<p>Suoni stabili: {result.stable}%</p>}
        {result.voiceCount>0&&<p>Intonazione: {result.skills.Intonazione}% · Note vocali misurate: {result.voiceCount}</p>}
        {result.choiceCount>0&&<p>Scelta sui tasti: {result.skills['Scelta sui tasti']}% · Risposte: {result.choiceCount}. I tasti non misurano il canto.</p>}
        {result.groups&&<p>Gruppi giusti: {result.groups.right}/{result.groups.total}
          {result.groups.timed&&` · Ingressi a tempo: ${result.groups.onTime}/${result.groups.total}`}
          {' · '}Ingressi mancanti: {result.groups.missed}</p>}
        {result.holdCount>0&&<p>Tenuta: {result.skills.Tenuta}% · Rilascio a tempo: {result.skills.Rilascio}% · Gesti osservati: {result.holdCount}</p>}
        {result.aids?.length>0&&<p>Aiuti utilizzati: {result.aids.join(' · ')}</p>}
      </>}
      {lesson?<div className="gym-tools">
        <button onClick={()=>setResult(null)}>Rigioca</button>
        {nextMission&&<button className="gym-primary" onClick={()=>openMission(nextMission,lessonWorld(nextMission.id))}>Prossima missione · {nextMission.id} · {worlds[lessonWorld(nextMission.id)][0]}</button>}
        <button onClick={()=>{go(null);setWorld(world);}}>Gioca con {worlds[world][1]}</button>
      </div>:<div className="gym-tools"><button onClick={()=>start(false,level,result.seed,result.replay)}>Rigioca</button>
        {!o.seed&&<button onClick={()=>{stop();setExample(example%999999+1);setResult(null);}}>Varia la sequenza</button>}
        <button onClick={()=>{stop();setLevel(result.next);setResult(null);}}>Livello consigliato · {result.next}</button>
        <span>Seed {result.seed}</span></div>}
      {result.suggestion&&!o.noReview&&<div className="gym-tools">
        <p>In due prove hai scelto {label(result.suggestion[1])} al posto di {label(result.suggestion[0])}. Riascolta prima il modello e poi la tua scelta.</p>
        <button onClick={async()=>{
          await audio.prepare();
          result.suggestion.forEach((key,i)=>sound(audio,key,audio.ctx.currentTime+i*.8,.6));
        }}>Confronta le note</button>
        <button onClick={()=>setResult({...result,suggestion:null})}>Ignora</button>
        <button onClick={()=>{observations.current.clear();edit({noReview:true});}}>Disattiva ripasso</button>
      </div>}
      {result.review&&<section className="gym-rehearsal" aria-label="Ripasso della battuta">
        <h3>Battuta {result.review.bar} · {result.review.prompt}</h3>
        {o.mode!=='Solo visuale'&&result.review.tracks.length>0&&<ListenBack tracks={result.review.tracks} bpm={result.bpm}/>}
        {result.review.exercise.events.some(e=>e.vocal)&&<div className="gym-tools">
          <button aria-pressed={mic.micActive} onClick={()=>{audio.stopPlayback();mic.toggle();}}>
            {mic.micActive?'Spegni microfono':'Attiva microfono per il ripasso'}
          </button>
          {mic.error&&<span role="alert">{mic.error}</span>}
        </div>}
        <button onClick={()=>{
          audio.stopPlayback();
          const x=result.review.exercise;
          setRound({retry:true,exercise:{...x,events:x.events.map(e=>({...e}))},options:result.replay});
        }}>Riprova la battuta</button>
        <p>Senza stelle o salvataggi. Puoi usare i tasti.</p>
        {result.retryScore!=null&&<p role="status">Ripasso concluso{!o.hide&&o.mode!=='Zen'?` · Risposte corrette ${result.retryScore}%`:''}</p>}
      </section>}
      {result.song?.length>0&&<Studio song={result.song} save={save}/>}
      {result.gift&&<ListenBack title="Ultimi gesti riusciti · trasformati in musica" tracks={[result.gift]} bpm={result.bpm}/>}
      {result.echo&&o.mode!=='Solo visuale'&&<EchoReview phrase={result.echo} bpm={result.bpm}/>}
      {card&&<p>{card.strategy}</p>}
      <button onClick={()=>onPhrase(lesson?songFor(ALL_LEVELS.find(l=>l.id===lesson.id)):undefined,
        lesson?.bpm,world,card?.activity)}>Applica al repertorio{card?` · ${activities[card.activity]}`:''}</button>
    </div>:<>
      {lesson&&<MissionTrail selected={game} status={status} hide={o.hide} open={openMission} classic={onOpenLesson}/>}
      {lesson?.id==='R1'&&<p>Batti solo sull’uno. Tieni le mani unite fino al quattro. Il gioco misura l’attacco; un compagno osserva la durata del gesto.</p>}
      {transfer&&<p><b>{lesson.id==='M1'?'Preparazione: Do–Mi sale. In Rain, Sol–Mi scende.':'Studio preparatorio.'}</b> Lezione completa: {transfer.song.title}.</p>}
      {passage&&<section className="gym-passage" aria-label="Prova per battute">
        <strong>{missionTask(lesson)}</strong>
        <div className="gym-tools">
        {lesson.targetNotesTrack2?.length>0&&<>
          <Select title="La mia parte" value={second?2:1} items={[[1,'Voce 1'],[2,'Voce 2']]} change={v=>{setSecond(v==='2');changeRange({first:1});}}/>
          <label><input type="checkbox" checked={!!range.solo} onChange={e=>changeRange({solo:e.target.checked})}/>Prova senza l’altra voce</label>
        </>}
        <Select title="Inizia dalla battuta" value={passage.first} items={passage.bars} change={v=>changeRange({first:+v})}/>
        <Select title="Quante battute" value={range.count??1} items={[1,2,4]} change={v=>changeRange({count:+v})}/>
        </div>
        {passage.bars[0]>1&&<p>La tua parte entra alla battuta {passage.bars[0]}. Nella missione completa aspetta l’ingresso.</p>}
        <div className="gym-tools">
        <button onClick={()=>start(true,level,seed,null,passage)}>Ascolta il passaggio</button>
        <button onClick={()=>start(false,level,seed,null,passage)}>{passage.name==='Prima battuta'?'Prova la prima battuta':`Prova · ${passage.name}`}</button>
        {transfer&&<button onClick={()=>start(false,level,seed,null,{lesson:transfer,name:transfer.song.title})}>
          Prova il canto · {lesson.id==='M1'?'Sol–Mi':transfer.song.title}
        </button>}
        </div>
        <small>Prove senza stelle. Gioca per completare la missione.</small>
        {practiceResult&&<p role="status">{practiceResult.name} · {o.hide||o.mode==='Zen'?'Prova conclusa':
          `${practiceResult.bpm} BPM · Risposte corrette ${practiceResult.accuracy}% · A tempo ${practiceResult.timing==null?'–':practiceResult.timing+'%'}${practiceResult.previous!=null?` · Prova precedente: ${practiceResult.previous}% corrette`:''}`}</p>}
      </section>}
      <div className="gym-tools"><Friend world={world} costume={o}/><strong>{lesson&&lesson.type!=='tap'?missionTask(lesson):!lesson&&o.orchestra?'Ogni gruppo segue una corsia. Suonate sulla linea.':game.hint}</strong></div>
      {route&&<div className="gym-tools"><strong>Capitolo {route.chapter} · {route.place} — {route.title}</strong>
        {!o.hide&&o.mode!=='Zen'&&<span>Raccolta: {route.token} · Record {record.tokens?.[level]||0}</span>}
        {route.bridge&&<p>Porta la lucciola al villaggio. Tieni premuto sulle assi lunghe e lascia dormire il geco nelle pause.</p>}
      </div>}
      {!lesson&&<div className="gym-levels">{levels.map(l=><button key={l} title={adventure(game.id,l)?.title} aria-pressed={l===level} onClick={()=>setLevel(l)}>
        {l}{!o.hide&&<small>{'★'.repeat(record.stars?.[l]||0)|| (l%5===0?'◆':'·')}</small>}
      </button>)}</div>}
      {card&&<p><strong>Livello {level} · {card.phase}</strong> · {o.single||['Passo dopo passo','Zen'].includes(o.mode)?'Al tuo ritmo':`Circa ${card.seconds} s`} · {card.strategy}</p>}
      {card&&!o.orchestra&&<FestivalSetup id={game.id} plan={plan} setPlan={setPlan} bars={card.bars}/>}
      {accompanimentStyle(game,level)&&!o.quiet&&!o.orchestra&&!o.single&&!mic.micActive&&
        !['Solo visuale','Solo ascolto','Passo dopo passo','Zen'].includes(o.mode)&&
        <label className="gym-tools"><input type="checkbox" checked={!!o.ensemble} onChange={e=>edit({ensemble:e.target.checked})}/>
          Band adattiva · {accompanimentStyle(game,level)} · sintesi locale durante la prova
        </label>}
      {route?.bridge&&<BridgeMusic options={o} edit={edit} seed={seed} meter={card.meter} useExample={()=>setExample(1)}
        listening={listening} setListening={setListening}
        compare={compareBridge} results={comparisons} clear={()=>setComparisons({})}/>}
      {card&&!o.simple&&<details className="gym-options">
        <summary>{card.phase} · {card.bars} battute in {card.meter} · {card.actions} azioni</summary>
        <p>Comandi: {card.keys.join(' · ')}. {card.vocal?'Puoi usare la voce o i tasti.':''}
          {card.simultaneous?' Per suonare a turno attiva Un pulsante in Accessibilità.':''}</p>
        <p>Notazione {card.stage} · {card.rests} pause scritte · Sequenza {card.seed}</p>
        {!o.seed&&<button onClick={()=>setExample(example%999999+1)}>Varia la sequenza</button>}
      </details>}
      <div className="gym-tools">
        <TempoControl tempo={tempo} baseBpm={suggested} min={40} max={160}
          onChange={bpm=>edit({bpm:bpm===suggested?undefined:bpm})}/>
        <small>{o.bpm?'Tempo fisso del profilo':'Tempo automatico'} · in 6/8 conta due pulsazioni per battuta</small>
        {o.bpm===suggested&&<button onClick={()=>edit({bpm:undefined})}>Torna ad automatico</button>}
      </div>
      {(lesson?lesson.section==='melody'&&lesson.type==='tap':world!==2&&!['detect','conduct'].includes(game.id)&&!o.orchestra)&&
        <NotePractice game={game} level={level} options={{...o,bpm:tempo}} cal={cal}/>}
      <div className="gym-tools">
        <b>{lesson?worlds[world][0]:`${mission(level)} · ${level}`} · Do maggiore</b>
        <Select title="Modalità" value={o.mode} items={modes} change={mode=>edit({mode,teams:false,orchestra:false,stations:false})}/>
        {(!lesson||lesson.type==='tap')&&<Select title="Notazione" value={o.stage} items={[['','Progressiva'],...stages.map((s,i)=>[i+1,s])]} change={stage=>edit({stage:+stage||undefined})}/>}
        <Select title="Strumento" value={o.instrument} items={[['','Del mondo'],...Object.entries(instruments).slice(0,13)]} change={instrument=>edit({instrument})}/>
      </div>
      {lesson&&lesson.type!=='tap'?<Workshop key={draftKey} game={game} options={{...o,bpm:tempo}} saved={player.scores?.[lesson.id]}
        draft={drafts.current.get(draftKey)} remember={draft=>drafts.current.set(draftKey,draft)}
        finish={data=>{drafts.current.delete(draftKey);finishMission(data);}}/>:<>
      <div className="gym-tools">
        <button className="gym-primary" onClick={()=>start()}>▶ Gioca</button>
        <button onClick={()=>start(true)}>Mostrami come</button>
        {!lesson&&!classMode&&!o.orchestra&&!o.stations&&!o.teams&&!['Classe','Solo visuale','Solo ascolto'].includes(o.mode)&&
          <button onClick={()=>start(false,level,seed,null,null,true)}>Due azioni guidate · senza stelle</button>}
      </div>
      {pilot&&!o.quiet&&o.studioVolume!==0&&!o.single&&!o.orchestra&&!o.teams&&!o.stations&&
        ['Avventura','Allenamento','Concerto'].includes(o.mode)&&
        <section className="gym-passage" aria-label="Suona e canta con la base Studio">
          <strong>Base Studio · {pilot.bpm} BPM · {pilot.id==='drum'?'Sequenza 1 · 12 battute senza cassa':
            pilot.latin?`${latinStyles[pilot.latin]} · ${pilot.bars} battute in ${pilot.beats}/4`:
            pilot.vocalGame?'12 battute · respira ogni 4':
            pilot.id==='R1'?'4 battute senza battito di mani':pilot.id==='M25'?`Tu: voce ${second?2:1} · ascolta la voce ${second?1:2}`:
            ['M1','M2'].includes(pilot.id)?'4 battute · Do e Mi':'4 battute · Do, Mi e Sol'}</strong>
          {(pilot.vocalGame||triad||pilot.latin)&&<div className="gym-tools">
            {!pilot.latin&&<Select title="Stile della base" value={bandStyle}
              items={[...(triad?[['original','Base originale']]:['Pop','R&B']),...Object.entries(latinStyles)]} change={setVocalStyle}/>}
            {!o.simple&&<small>{latinPrompts[bandStyle]||'Cambia stile e ascolta il basso. Quale ritmo ti aiuta a rientrare?'}</small>}
          </div>}
          {mic.micActive||recordingBusy?<p>Termina la registrazione e spegni il microfono per usare la base.</p>:
            tempo!==pilot.bpm?<p>Imposta il tempo a {pilot.bpm} BPM per suonare con la base.</p>:
            pilot.id==='drum'&&(o.pattern!=null||o.seed&&o.seed!==1||o.meter&&o.meter!=='4/4'||o.limit||o.seconds)?
              <p>Per questa base scegli ritmo automatico, sequenza 1, 4/4 e durata standard.</p>:
            <div className="gym-tools">
              <button onClick={()=>start(false,level,pilot.id==='drum'?1:seed,null,null,false,'play')}>Suona con la base MP3</button>
              {(pilot.vocalGame||lesson?.section==='melody')&&<button onClick={()=>start(false,level,seed,null,null,false,'voice')}>Canta senza punteggio</button>}
            </div>}
        </section>}
      {practiceResult?.guided&&practiceResult.level===level&&practiceResult.seed===seed&&
        <p role="status">Prova guidata conclusa. Ora prova il livello con le tue impostazioni.</p>}
      {(lesson?lesson.type==='tap':world===1||['quest','final','body','drum','duel'].includes(game.id))&&
        <MicrophonePanel
          mode={micMode}
          title={micMode==='percussion'?'Microfono per la percussione':'Microfono per il canto'}
          description={micMode==='percussion'
            ? 'Il microfono rileva quando arriva il colpo. Per distinguere i gesti usa i pulsanti o la tastiera MIDI.'
            : 'Prima di giocare regola gain e soglia del rumore. Misura il silenzio, prova una nota e attiva il microfono: l’ottava resta libera.'}
          micActive={mic.micActive}
          onToggle={mic.toggle}
          threshold={mic.threshold}
          onThresholdChange={mic.changeThreshold}
          gain={mic.gain}
          onGainChange={mic.changeGain}
          level={mic.level}
          lastHit={mic.lastHit}
          onCalibrate={mic.calibrate}
          calibrating={mic.calibrating}
          calibrationMessage={mic.message}
          error={mic.error}
        >
          {micMode==='pitch'&&mic.micActive&&<div className="gym-tools"><span>Ottava libera · {midi==null?'Canta piano':pitchLabel(midi)}</span></div>}
        </MicrophonePanel>}
      {mic.micActive&&micMode==='pitch'&&<div className="gym-tools">
        {cal.length<3?<button disabled={midi==null} onClick={()=>{
          const pitches=[...history.current].sort((a,b)=>a-b);
          if(!pitches.length)return;
          setCal([...cal,clamp(Math.round(pitches[Math.floor(pitches.length/2)]),55,72)]);
          history.current=[];
        }}>{['Nota comoda','Sali un poco','Scendi un poco'][cal.length]}</button>:<span>Centro: {label(cal[0])}</span>}
      </div>}
      {midiPercussion&&<PercussionMidiPanel activeSounds={activePercussion}/>}
      <div className="gym-tools">
        <button onClick={()=>edit(defaultsReset(o))}>Impostazioni iniziali</button>
      </div>
      <Controls o={o} edit={edit} teacher presets={player.presets} savePresets={presets=>store({presets})}/>
      </>}
    </>}
    {!result&&<><details className="gym-options"><summary>Effetti dei tasti e vibrazione</summary>
      <PadSettings/>
      <label><input type="checkbox" checked={!!o.safe} onChange={e=>edit({safe:e.target.checked})}/> Senza pericoli</label>
    </details><Controls o={o} edit={edit}/></>}
  </section>;
}
function defaultsReset(o){return {...Object.fromEntries(Object.keys(o).map(k=>[k,undefined])),...defaults};}
