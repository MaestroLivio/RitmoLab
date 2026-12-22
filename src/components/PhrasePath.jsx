import { useState, useEffect, useCallback } from 'react';
import { REPERTOIRE, studyChords } from '../data/repertoire';
import { audioEngine as audio } from '../engine/AudioEngine';
import { personal, profile, readGym, readPersonal } from '../engine/Profile';
import { getMeter, toMidi } from '../engine/Transport';
import { useMicrophoneCalibration } from '../hooks/useMicrophoneCalibration';
import { activities, barsOf, compoundPractice, extractBars, phraseExercise } from '../gym/phrases';
import { notationStages as stages } from '../gym/lessons';
import { games, label, worlds } from '../gym/music';
import Session from '../gym/Session';
import GridEditor from './GridEditor';
import MusicWorld from './MusicWorld';
import MicrophonePanel from './MicrophonePanel';
import TempoControl from './TempoControl';

const key='ritmolab.phrase.1';
const sandbox={id:'SANDBOX',isSandbox:true,accidentalsEnabled:true};
const modes=['Avventura','Allenamento','Facilitata','Passo dopo passo','Zen','Classe'];
export function lastPhrase(){
  const saved=readPersonal(key);
  return saved && Object.hasOwn(REPERTOIRE,saved.id) && Object.hasOwn(activities,saved.activity)
    ? saved : null;
}

export default function PhrasePath({initial,concert,studio,classMode,instruments}){
  const [prefs]=useState(()=>readGym()[profile]?.options||{});
  const [path,setPath]=useState(()=>{
    const id=initial?.id||'fra';
    const unit=getMeter(REPERTOIRE[id].timeSignature).pulseSteps;
    return {first:1,count:2,activity:'echo',stage:prefs.stage||0,
      bpm:initial?.tempo?Math.round(initial.tempo*4/unit):prefs.bpm||76,...initial,id};
  });
  const {id,first,count,activity,bpm,stage}=path;
  const song=REPERTOIRE[id];
  const {barSteps,pulseSteps}=getMeter(song.timeSignature);
  const original=extractBars(song,first,count);
  const tiedStart=original.notes.some(n=>n.continuation);
  const last=first+barsOf(original)-1;
  const game=games.find(g=>g.id===activity);
  const draftKey=`${key}.${id}.${first}.${count}`;
  const [draft,setDraft]=useState(()=>readPersonal(draftKey));
  const [editing,setEditing]=useState(false);
  const [round,setRound]=useState(null);
  const [result,setResult]=useState(null);
  const [error,setError]=useState('');
  const [mode,setMode]=useState(classMode?'Classe':modes.includes(prefs.mode)?prefs.mode:'Avventura');
  const updateConfig=useCallback(config=>setDraft(d=>({...d,config})),[]);
  const collective=mode==='Classe'||classMode;
  const mic=useMicrophoneCalibration({mode:'pitch'});
  const unitTempo=Math.round(bpm*pulseSteps/4);
  const warmup=id==='fra'&&first===1&&count<=2&&activity==='echo';
  const selected=path.variant&&draft?{...draft,chords:studyChords(draft.notes.map(n=>({
    ...n,midi:toMidi(n.pitch,n.accidental||0),
  })),pulseSteps,draft.totalSteps)}:warmup&&path.prep?{...original,notes:original.notes.map(n=>
    n.pitch==='RE'?{...n,pitch:'DO',midi:60,rowId:'DO',lyric:'Do'}:n)}:original;
  const classes=`gym ${prefs.big?'gym-big':''} ${prefs.still?'gym-still':''} ${prefs.contrast?'gym-contrast':''} ${prefs.upper?'gym-upper':''}`;
  const stop=()=>{audio.stopPlayback();mic.stop();};
  function persist(k,value){
    try {localStorage.setItem(personal(k),JSON.stringify(value));}
    catch {setError('Spazio insufficiente. La modifica resta temporanea: esporta una copia.');}
  }
  useEffect(()=>{
    if(!collective)persist(key,path);
    return ()=>audio.stopPlayback();
  },[path,collective]);
  useEffect(()=>{
    if(editing&&draft)persist(draftKey,draft);
  },[draft,editing,draftKey]);
  function change(patch){
    stop();setResult(null);
    const next={...path,...patch};
    if('id' in patch||'first' in patch||'count' in patch){
      next.variant=false;
      next.prep=false;
      setDraft(readPersonal(`${key}.${next.id}.${next.first}.${next.count}`));
    }
    setPath(next);
  }
  function create(){
    change({variant:false,prep:false});
    setDraft(draft||{...original,notes:original.notes.map(({midi,...n})=>n),
      config:{sandboxMode:'melody',sandboxStaff:'pentagram',sandboxBars:count,
        viewMode:'conventional',timeSignature:song.timeSignature,bpm:unitTempo}});
    setEditing(true);
  }
  function play(phrase,canon=false){
    const tracks=[{notes:phrase.notes}];
    const delay=canon?barSteps*2:0;
    if(canon)tracks.push({notes:phrase.notes.map(n=>({...n,step:n.step+delay,instrument:'flute'}))});
    audio.startScorePlayback({tracks,totalSteps:phrase.totalSteps+delay,bpm:unitTempo,
      timeSignature:phrase.timeSignature},null,undefined,()=>setError('Audio non disponibile.'));
  }
  function start(demo,practice=null){
    audio.stopPlayback();
    const options={...prefs,mode:demo?'Allenamento':mode,bpm,stage,click:true,demo,
      orchestra:false,stations:false,teams:false,single:!demo&&prefs.single};
    if(practice)mic.stop();
    const exercise=practice?compoundPractice(practice==='thirds',options):phraseExercise(selected,activity,options);
    setResult(null);
    setRound({exercise,options,practice,mic:!practice&&activity==='fly'&&mic.micActive&&!demo});
  }
  function finish(data,x){
    stop();setRound(null);
    if(round.options.demo)return;
    if(round.practice){
      setResult({...data,practice:round.practice});
      return;
    }
    const missed=x.events.find(e=>!e.rest&&(!e.result?.grade||e.result?.timing===1));
    const bar=missed?first+Math.floor((missed.at%(selected.totalSteps/pulseSteps))/x.beats):null;
    const r=missed?.result;
    const hint=r?.correct&&r.timing!=null?`${typeof missed.target==='number'?label(missed.target)+' giusto. ':''}Prova a entrare un po’ ${r.delta>0?'prima':'dopo'}.`:r?.hint;
    setResult({...data,bar,hint});
    if(!collective&&!(warmup&&path.prep)&&!['Zen','Allenamento'].includes(mode)){
      const progressKey=`${draftKey}.${path.variant?'copy':'original'}.stars`;
      const best=readPersonal(progressKey)||{};
      persist(progressKey,{...best,[activity]:Math.max(best[activity]||0,data.stars)});
    }
  }
  if(round)return <section className={classes}><Session {...round} onEnd={finish}
    onExit={()=>{stop();setRound(null);}}/></section>;
  if(editing)return <>
    <div className="gym-tools">
      <button className="pieces-back" onClick={()=>setEditing(false)}>← Torna alla frase</button>
      <strong>{song.title} · copia · battute {first}–{last}</strong>
      <button className="pieces-play" disabled={tiedStart} onClick={()=>play(original)}>Ascolta originale</button>
      {error&&<p role="alert">{error}</p>}
    </div>
    <GridEditor levelConfig={sandbox} initialNotes={draft.notes} sandboxConfig={draft.config}
      onNotesChange={notes=>setDraft(d=>({...d,notes}))}
      onSandboxConfigChange={updateConfig}/>
  </>;
  const copyOK=draft&&draft.config.sandboxMode==='melody'&&draft.config.timeSignature===song.timeSignature&&
    draft.config.sandboxBars===count&&draft.notes.some(n=>!n.isRest)&&
    draft.notes.every((n,i,arr)=>n.step+n.duration<=original.totalSteps&&(n.isRest||n.pitch)&&
      !arr.some((m,j)=>j!==i&&m.step<n.step+n.duration&&n.step<m.step+m.duration));
  const stars=readPersonal(`${draftKey}.${path.variant?'copy':'original'}.stars`)||{};
  const next=Object.keys(activities)[Object.keys(activities).indexOf(activity)+1];
  return <section className={`${classes} phrase-path`} style={{'--tone':worlds[game.world][2]}}>
    <div className="gym-tools"><MusicWorld world={game.world} stars={stars[activity]}/>
      <h2>Dal primo ascolto al concerto</h2><span>Profilo {profile}</span></div>
    <div className="gym-tools">
      <label>Brano <select value={id} onChange={e=>change({id:e.target.value,first:1})}>
        {Object.entries(REPERTOIRE).map(([v,s])=><option key={v} value={v}>{s.title}</option>)}
      </select></label>
      <label>Dalla battuta <select value={first} onChange={e=>change({first:+e.target.value})}>
        {Array.from({length:barsOf(song)},(_,i)=><option key={i}>{i+1}</option>)}
      </select></label>
      <label>Battute <select value={count} onChange={e=>change({count:+e.target.value})}>
        {[1,2,3,4,8].map(n=><option key={n}>{n}</option>)}
      </select></label>
      <strong>{song.timeSignature} · {first}–{last}</strong>
    </div>
    <div className="gym-tools">
      <button disabled={tiedStart} onClick={()=>play(original)}>Ascolta originale</button>
      {id==='fra'&&<button onClick={()=>play(song,true)}>Canone · entrata alla 3ª battuta</button>}
      <button onClick={()=>audio.stopPlayback()}>Ferma</button>
      <button onClick={()=>{stop();instruments({bpm,meter:song.timeSignature});}}>Strumentario</button>
      <button disabled={tiedStart&&!draft} onClick={create}>{draft?'Modifica la copia':'Crea una risposta'}</button>
      {draft&&<button disabled={!copyOK&&!path.variant} aria-pressed={!!path.variant}
        onClick={()=>change({variant:!path.variant})}>{path.variant?'Torna all’originale':'Prova la mia copia'}</button>}
    </div>
    {tiedStart&&!path.variant&&<div className="gym-tools" role="status">
      <strong>⌒ La prima nota continua dalla battuta {first-1}. Tienila senza ripeterla.</strong>
      <button onClick={()=>change({first:first-1,count:[2,4,8].find(n=>n>=last-first+2)||8})}>
        Riparti dall’attacco · battuta {first-1}
      </button>
    </div>}
    {draft&&!copyOK&&<p>Per giocare usa una sola melodia, con il metro e la lunghezza della frase.</p>}
    <nav className="phrase-trail" aria-label="Tappe musicali">{Object.entries(activities).map(([v,name])=>{
      const world=games.find(g=>g.id===v).world;
      return <button key={v} aria-pressed={activity===v} onClick={()=>change({activity:v,prep:false})}>
        {!prefs.simple&&<MusicWorld world={world} panorama={!prefs.plain} stars={stars[v]}/>}
        {name} {!prefs.hide&&'★'.repeat(stars[v]||0)}</button>;
    })}</nav>
    {warmup&&!path.variant&&<button aria-pressed={!!path.prep} onClick={()=>change({prep:!path.prep})}>
      {path.prep?'Studio Do–Mi attivo · torna alla frase originale':'Preparati con Do e Mi'}</button>}
    <div className="gym-tools">
      <TempoControl tempo={bpm} baseBpm={76} min={40} max={160} onChange={bpm=>change({bpm})}/>
      {pulseSteps===6&&<span>Due pulsazioni per battuta · {unitTempo} semiminime/min</span>}
      <label>Notazione <select value={stage} onChange={e=>change({stage:+e.target.value})}>
        <option value="0">Del gioco</option>{stages.map((s,i)=><option key={s} value={i+1}>{s}</option>)}
      </select></label>
      <label>Modalità <select value={mode} onChange={e=>{stop();setMode(e.target.value);setResult(null);}}>
        {modes.map(m=><option key={m}>{m}</option>)}
      </select></label>
    </div>
    {pulseSteps===6&&<div className="gym-tools">
      <strong>Prima del canto · UNO-la-li, DUE-la-li</strong>
      <button onClick={()=>start(false,'beats')}>1. Batti su UNO e DUE</button>
      <button onClick={()=>start(false,'thirds')}>2. Batti tutte le sei sillabe</button>
      <span>Due battute di pratica senza stelle. Poi prova il brano.</span>
    </div>}
    <p>{activity==='echo'?'Ascolta la frase, poi ripetila a memoria.':activity==='drum'?'Batti la pulsazione mentre ascolti la melodia.':activity==='final'?'Suona la melodia con le percussioni e il basso.':game.hint}</p>
    {activity==='fly'&&<MicrophonePanel mode="pitch" title="Canta oppure usa i tasti"
      description="Calibra il rumore prima di cantare. Puoi suonare senza microfono."
      micActive={mic.micActive} onToggle={mic.toggle} threshold={mic.threshold}
      onThresholdChange={mic.changeThreshold} gain={mic.gain} onGainChange={mic.changeGain}
      level={mic.level} onCalibrate={mic.calibrate} calibrating={mic.calibrating}
      calibrationMessage={mic.message} error={mic.error}/>}
    {result&&<div role="status">{result.practice&&<strong>Pratica · {result.practice==='beats'?'Due pulsazioni':'Sei sillabe'}</strong>}
      {!prefs.hide&&mode!=='Zen'&&<p>Risposte corrette {result.accuracy}% · A tempo {result.timing==null?'–':result.timing+'%'}</p>}
      {result.aids?.length>0&&<p>Aiuti utilizzati: {result.aids.join(' · ')}</p>}
      {result.bar&&!path.variant&&!path.prep&&<button onClick={()=>change({first:result.bar,count:1})}>Riprova battuta {result.bar} · {result.hint}</button>}
      {!result.practice&&next&&<button onClick={()=>change({activity:next})}>Continua · {activities[next]}</button>}</div>}
    <div className="gym-tools">
      <button disabled={tiedStart&&!path.variant} onClick={()=>start(true)}>Mostrami come</button>
      <button disabled={tiedStart&&!path.variant} className="gym-primary" onClick={()=>start(false)}>{result?.practice?'Prova il brano':result?'Rigioca':'Gioca'}</button>
      <button onClick={()=>concert(id)}>Apri concerto originale</button>
      <button onClick={()=>{stop();studio();}}>Studio audio</button>
    </div>
    {error&&<p role="alert">{error}</p>}
  </section>;
}
