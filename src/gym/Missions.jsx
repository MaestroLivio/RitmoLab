import React, { useEffect, useRef, useState } from 'react';
import { audioEngine as audio } from '../engine/AudioEngine';
import { getMeter, toMidi } from '../engine/Transport';
import { checkWrittenExercise, writtenModel } from '../engine/WrittenExercise';
import { courses, keyFor, replaceTile, tile, values, voiceOf, workshopKeys } from './lessons';
import { label, nameOf, worlds } from './music';
import { sound } from './performance';
import { Friend, Landscape, ink } from './Scene';

const done=(levels,status)=>levels.filter(l=>status(l).completed).length;
const actions={tap:'Esegui',build:'Ricostruisci',compose:'Inventa',dictation:'Ascolta e trova'};
const short=l=>l.title.split(' · ').at(-1);
export function Trails({status,open}){
  return <div className="gym-trails">{courses.map(c=>{
    const world=c.areas[0].world;
    const n=done(c.levels,status);
    const next=c.levels.find(l=>!status(l).completed)??c.levels[0];
    return <button key={c.id} onClick={()=>open(next)} style={{background:worlds[world][3]}}>
      <Landscape world={world} lights={n}/><Friend world={world} happy={n>0}/>
      <span><strong>{c.shortTitle}</strong> · {n}/{c.levels.length} missioni
        <progress value={n} max={c.levels.length} aria-label={`Percorso ${c.shortTitle}`}/>
        {n===c.levels.length?'Rigioca':`${n?'Continua':'Parti'} da ${next.id}`} →</span>
    </button>;
  })}</div>;
}

export function MissionTrail({selected,status,open,classic,hide}){
  const {course,area,lesson}=selected;
  return <>
    <div className="gym-tools">
      <label>Viaggio · {course.shortTitle}
        <select value={area.areaNumber} onChange={event=>{
          const chapter=course.areas.find(a=>a.areaNumber===Number(event.target.value));
          open(chapter.levels.find(l=>!status(l).completed)??chapter.levels[0]);
        }}>
          {course.areas.map(a=><option value={a.areaNumber} key={a.areaNumber}>
            {a.areaNumber}. {a.name} · {done(a.levels,status)}/{a.levels.length}
          </option>)}
        </select>
      </label>
      <button onClick={()=>classic(lesson.id)}>Apri lezione completa</button>
    </div>
    <nav className="gym-stops" aria-label="Missioni del capitolo">
      {area.levels.map(l=>{
        const s=status(l);
        return <button key={l.id} onClick={()=>open(l)} aria-pressed={l===lesson} title={short(l)}
          aria-label={`${l.id} · ${short(l)}${s.completed?' · completata':''}`}>
          {l.id}<small>{!hide&&s.stars?'★'.repeat(s.stars):s.completed?'✓':actions[l.type]}</small>
        </button>;
      })}
    </nav>
    <p><b>{lesson.song?.title}</b> · {lesson.timeSignature}</p>
    <details className="gym-options"><summary>Consiglio di {worlds[area.world][1]}</summary>
      <p>{lesson.explanation?.howToCount}</p><p>{lesson.explanation?.hint}</p>
    </details>
  </>;
}

export function WorldTrails({world,open,status}){
  const areas=courses.flatMap(c=>c.areas).filter(a=>a.world===world);
  return <div className="gym-tools"><strong>Missioni di {worlds[world][1]}</strong>
    {areas.map(a=><button key={a.name} onClick={()=>open(a.levels.find(l=>!status(l).completed)??a.levels[0])}>
      {a.name} · {done(a.levels,status)}/{a.levels.length}
    </button>)}
  </div>;
}

const figureLabel={whole:'Intero',half:'Metà',quarter:'Quarto',eighth:'Ottavo',sixteenth:'Sedicesimo',
  rest_quarter:'Pausa ¼',rest_eighth:'Pausa ⅛'};
const endOf=notes=>notes.at(-1)?.step+notes.at(-1)?.duration||0;
const tileLabel=n=>`${n.isRest?'Pausa':nameOf(keyFor(n))} · ${figureLabel[Object.keys(values).find(k=>values[k]===n.duration&&!k.startsWith('rest'))]??`${n.duration}/16`}`;

function Ribbon({notes,total,step,barSteps,cursor=0}){
  const span=Math.min(total,barSteps);
  const start=Math.floor(Math.min(total-1,step>=0?step:cursor)/span)*span;
  return <div className="gym-ribbon" style={{'--measure':`${100/span*4}%`}}>
    {notes.filter(n=>n.step<start+span&&n.step+n.duration>start).map(n=>{
      const left=Math.max(n.step,start),right=Math.min(n.step+n.duration,start+span);
      const text=n.isRest?'Pausa':nameOf(keyFor(n));
      return <span key={n.id} title={`${text} · ${n.duration}/16`} style={{left:`${(left-start)/span*100}%`,width:`${(right-left)/span*100}%`,
        background:n.isRest?'#606578':ink(keyFor(n))}}>{n.isRest?'Ⅱ':text}</span>;
    })}
    {step>=0&&<i style={{left:`${(step-start)/span*100}%`}}/>}
  </div>;
}

export function Workshop({game,options,finish,saved,draft,remember}){
  const {lesson:l,world}=game;
  const compose=l.type==='compose', dictation=l.type==='dictation', second=l.id==='M32';
  const model=writtenModel(l);
  const target=second?model.filter(n=>voiceOf(n)===2):model;
  const [voice,setVoice]=useState(draft?.voice??(second?2:1));
  const [notes,setNotes]=useState(draft?.notes??(second?l.targetNotes:[]));
  const [selected,setSelected]=useState(null);
  const past=useRef(draft?.past??[]),future=useRef(draft?.future??[]);
  const [figure,setFigure]=useState(draft?.figure??'quarter');
  const [message,setMessage]=useState(draft?'Bozza ripresa. Rimane disponibile finché resti in palestra.':'');
  const [errors,setErrors]=useState(draft?.errors??0);
  const [step,setStep]=useState(-1);
  const [heard,setHeard]=useState(false);
  const frame=useRef(null);
  const token=useRef(0);
  const {barSteps}=getMeter(l.timeSignature);
  const line=notes.filter(n=>voiceOf(n)===voice);
  const at=selected?.step??(second?target[line.length]?.step??l.totalSteps:endOf(line));
  const bar=Math.floor(Math.min(at,l.totalSteps-1)/barSteps);
  const melodic=l.section==='melody';
  const pads=workshopKeys(l);
  const bpm=options.bpm?options.bpm*getMeter(l.timeSignature).pulseSteps/4:l.bpm;
  const stop=()=>{
    token.current++;
    cancelAnimationFrame(frame.current);
    audio.stopPlayback();
  };
  useEffect(()=>stop,[]);
  useEffect(()=>{
    if(!dictation&&(past.current.length||future.current.length||errors)){
      remember({notes,voice,figure,errors,past:past.current,future:future.current});
    }
  },[notes,voice,figure,errors]);
  useEffect(()=>{stop();setStep(-1);},[bpm]);
  async function play(sequence,example=false,measure=null){
    stop();
    const request=token.current;
    try{
      await audio.prepare();
      if(request!==token.current)return;
      const start=audio.ctx.currentTime+.12,unit=15/bpm;
      const from=measure==null?0:measure*barSteps;
      const until=measure==null?l.totalSteps:from+barSteps;
      for(const n of sequence)if(!n.isRest&&n.step<until&&n.step+n.duration>from){
        const onset=Math.max(n.step,from);
        sound(audio,keyFor(n),start+(onset-from)*unit,(Math.min(until,n.step+n.duration)-onset)*unit*.9,voiceOf(n)===2?'flute':options.instrument||'piano');
      }
      const animate=()=>{
        const pos=from+(audio.audibleTime()-start)/unit;
        if(pos>=until){
          setStep(-1);
          if(example)setHeard(true);
        }else{
          setStep(Math.max(from,pos));frame.current=requestAnimationFrame(animate);
        }
      };
      animate();
    }catch{setMessage('Audio non disponibile. Riprova.');}
  }
  function commit(next,text=''){
    stop();setStep(-1);
    if(!next){setMessage('La figura è troppo lunga. Scegli una durata più breve.');return;}
    past.current.push({notes,voice});
    if(past.current.length>256)past.current.shift();
    future.current=[];
    setNotes(next);setSelected(null);setMessage(text);
  }
  function restore(source,destination){
    const state=source.current.pop();
    if(!state)return;
    stop();setStep(-1);
    destination.current.push({notes,voice});
    setNotes(state.notes);setVoice(state.voice);setSelected(null);
    setMessage(`Voce ${state.voice} · modifica ${source===past?'annullata':'ripristinata'}.`);
  }
  function add(key){
    const n=tile(l,key,figure,at,voice);
    const next=selected?replaceTile(l,notes,selected,n):[...notes,n];
    commit(next,selected?`Battuta ${bar+1} · tessera sostituita.`:'');
    if(!next)return;
    const request=token.current;
    if(!n.isRest)audio.prepare().then(()=>{
      if(token.current===request)sound(audio,keyFor(n),audio.ctx.currentTime,.25,options.instrument||'piano');
    }).catch(()=>setMessage('Audio non disponibile.'));
  }
  const check=error=>{
    stop();setStep(-1);
    if(error){setMessage(error);setErrors(errors+1);return;}
    finish({stars:Math.max(1,3-errors),accuracy:100,hit:100,score:Math.max(30,100-errors*10),
      firstCorrect:errors===0,attempts:errors+1,best:0,skills:{},savedNotes:dictation?undefined:notes});
  };
  const busy=step>=0;
  return <div className="gym-workshop" data-midi-exercise="true">
    <div className="gym-stage" style={{background:worlds[world][3]}}>
      <Landscape world={world} beat={Math.max(0,step)/4} lights={line.length} still={options.still}/>
      <Friend world={world} singing={busy} happy={heard} bounce={busy&&!options.still?1-step%4/4:0}/>
      <div>
        <strong>{dictation?'Quale frase hai sentito?':compose?'Crea la tua musica':second?'Completa la seconda voce':'Ricostruisci la frase'}</strong>
        {l.totalSteps>barSteps&&<b> · Battuta {1+Math.floor(Math.min(l.totalSteps-1,busy?step:at)/barSteps)} di {Math.ceil(l.totalSteps/barSteps)}</b>}
        {!compose&&<Ribbon notes={dictation||l.id==='R45'?[]:target} total={l.totalSteps} step={step} barSteps={barSteps} cursor={at}/>}
        {!dictation&&<Ribbon notes={line} total={l.totalSteps} step={step} barSteps={barSteps} cursor={at}/>}
      </div>
    </div>
    <div className="gym-tools">
      <button onClick={()=>play(model,true)}>▶ {compose?'Esempio':'Ascolta la frase'}</button>
      {!dictation&&<button disabled={!line.length} onClick={()=>play(notes)}>▶ La mia musica</button>}
      {saved&&<button onClick={()=>play(saved)}>▶ Ultima prova salvata</button>}
      {compose&&saved&&notes.length===0&&<button onClick={()=>commit(saved)}>Riprendi la composizione</button>}
      {l.staffType==='dual'&&[1,2].map(n=><button key={n} onClick={()=>play(model.filter(note=>voiceOf(note)===n))}>Ascolta il modello · voce {n}</button>)}
      {l.staffType==='dual'&&<button disabled={!line.length} onClick={()=>play(line)}>Ascolta solo la mia voce {voice}</button>}
      {busy&&<button onClick={()=>{stop();setStep(-1);}}>Stop</button>}
    </div>
    {dictation?<div className="gym-tools">{l.options.map(item=><button disabled={!heard} key={item.id}
      onClick={()=>check(item.isCorrect?null:'Riascolta e prova un’altra frase.')}>{item.label}</button>)}</div>:<>
      <div className="gym-tools">
        {compose&&l.staffType==='dual'&&[1,2].map(n=><button key={n} aria-pressed={voice===n} onClick={()=>{stop();setStep(-1);setSelected(null);setMessage('');setVoice(n);}}>Voce {n}</button>)}
        <b>{at===l.totalSteps?'Parte piena':`Battuta ${Math.floor(at/barSteps)+1} · ${at%barSteps}/${barSteps}`}</b>
        <button disabled={!past.current.length} onClick={()=>restore(past,future)}>↶ Annulla</button>
        <button disabled={!future.current.length} onClick={()=>restore(future,past)}>↷ Ripristina</button>
      </div>
      {line.length>0&&<div className="gym-tools gym-correction">
        <label>Correggi una tessera
          <select value={selected?line.indexOf(selected):''} onChange={event=>{
            stop();setStep(-1);setMessage('');
            const n=line[event.target.value]??null;
            setSelected(n);
            if(n)setFigure(l.allowedFigures.find(f=>values[f]===n.duration&&f.startsWith('rest')===!!n.isRest)??'quarter');
          }}>
            <option value="">Continua in fondo</option>
            {line.map((n,i)=><option key={n.id} value={i}>{i+1} · Battuta {1+Math.floor(n.step/barSteps)} · {tileLabel(n)}</option>)}
          </select>
        </label>
        {selected&&<>
          <strong>Scegli la durata e il suono da inserire al posto della tessera.</strong>
          <button onClick={()=>play(line,false,bar)}>Ascolta battuta {bar+1}</button>
          {!second&&<button onClick={()=>commit(replaceTile(l,notes,selected,null),'Tessera rimossa.')}>Rimuovi tessera</button>}
          <button onClick={()=>{setSelected(null);setMessage('');}}>Termina correzione</button>
        </>}
      </div>}
      <div className="gym-tools">{l.allowedFigures.map(f=><button key={f} aria-pressed={figure===f}
        onClick={()=>setFigure(f)}>{figureLabel[f]}</button>)}</div>
      <div className="gym-tools">{(figure.startsWith('rest')?pads.slice(0,1):pads).map(k=><button key={k}
        disabled={at+values[figure]>(second?(target[(selected?line.indexOf(selected):line.length)+1]?.step??l.totalSteps):l.totalSteps)} onClick={()=>add(k)}>
        {figure.startsWith('rest')?'Inserisci pausa':melodic?label(toMidi(k)):nameOf(k)}</button>)}</div>
      <button className="gym-primary" onClick={()=>check(checkWrittenExercise(l,notes))}>Verifica la missione</button>
    </>}
    <p role="status">{message}</p>
  </div>;
}
