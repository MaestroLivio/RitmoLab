import React,{useState} from 'react';
import {activities,activity,classRound,durations,parsePlan,percussion,planKey,savePlan,template} from '../gym/classPlan';
import {instruments} from '../gym/music';
import {profile} from '../engine/Profile';
import {downloadBlob} from '../engine/audio/audioFormat';
import Session from '../gym/Session';
import City from '../notation/City';

function readPlan(){
  try{
    const data=localStorage.getItem(planKey);
    return {plan:data===null?template(30):parsePlan(data),saved:data!==null};
  }catch{return {plan:template(30),warning:'Scaletta non leggibile. Ripristina la copia o importa un file.'};}
}

export default function ClassPlan({prefs,close}){
  const [initial]=useState(readPlan);
  const [plan,setPlan]=useState(initial.plan);
  const [message,setMessage]=useState(initial.warning||'');
  const [saved,setSaved]=useState(initial.saved);
  const [round,setRound]=useState(null);
  const [minutes,setMinutes]=useState(30);
  const {index,steps,groups}=plan;
  const current=steps[index],task=activity(current.id);
  const live=!['invent','reflect'].includes(current.id);
  function update(next,persist=false){
    setPlan(next);setSaved(false);setMessage('');
    if(!persist)return;
    try{
      savePlan(localStorage,planKey,next);
      setSaved(true);setMessage(`Scaletta salvata · passo ${next.index+1}.`);
    }catch{setMessage('Salvataggio non riuscito. Esporta la scaletta prima di uscire.');}
  }
  const change=patch=>update({...plan,steps:steps.map((s,i)=>i===index?{...s,...patch}:s)});
  const select=i=>update({...plan,index:i},saved);
  function move(delta){
    const reordered=[...steps];
    reordered.splice(index,1);
    reordered.splice(index+delta,0,current);
    update({...plan,steps:reordered,index:index+delta});
  }
  function restore(raw){
    const copy=parsePlan(raw);
    if(window.confirm('Aprire la copia al posto della scaletta a schermo? Premi Salva per conservarla.'))update(copy);
  }
  if(round?.notation)return <City initial={round} collective close={()=>setRound(null)}/>;
  if(round)return <Session {...round} mic={false} onExit={()=>setRound(null)}
    onEnd={result=>{
      setRound(null);
      setMessage(round.options.orchestra?'Ascoltatevi: i quattro gruppi si sono fermati insieme?':
        `Prova collettiva · anticipi: ${result.early} · ritardi: ${result.late} · aiuti: ${result.aids.join(', ')||'nessuno rilevato'}.`);
    }}/>;
  return <section className="class-plan" aria-label="Regia docente">
    <div className="gym-tools">
      <button onClick={()=>{if(saved||window.confirm('Uscire senza salvare le modifiche della scaletta?'))close();}}>← Palestra</button>
      <h2>Regia docente · {steps.reduce((n,s)=>n+s.minutes,0)} min</h2>
    </div>
    <p>Profilo {profile} · Tempi indicativi. Passaggio manuale, senza microfono né stelle individuali.</p>
    <div className="gym-tools">
      <label>Modello<select value={minutes} onChange={e=>setMinutes(+e.target.value)}>
        {Object.keys(durations).map(n=><option key={n} value={n}>{n} min</option>)}
      </select></label>
      <button onClick={()=>update(template(minutes))}>Usa modello</button>
      <button className="gym-primary" onClick={()=>update(plan,true)}>Salva scaletta</button>
      <button onClick={()=>downloadBlob(new Blob([JSON.stringify(plan)],{type:'application/json'}),'ritmolab-scaletta.json')}>Esporta scaletta</button>
      <button onClick={()=>{try{restore(localStorage.getItem(planKey+'.backup'));}catch{setMessage('Nessuna copia valida disponibile.');}}}>Ripristina copia precedente</button>
      <button onClick={()=>window.print()}>Stampa consegne</button>
      <label>Importa scaletta<input type="file" accept=".json,application/json" onChange={async e=>{
        const file=e.target.files[0];e.target.value='';
        if(!file)return;
        try{if(file.size>32000)throw new Error();restore(await file.text());}catch{setMessage('File non valido. Scaletta invariata.');}
      }}/></label>
    </div>
    <p role="status">{message|| (saved?'Scaletta salvata · ripresa automatica.':'Modifiche temporanee. Salva per riprendere da questo passo.')}</p>
    <ol>{steps.map((s,i)=><li key={i}>
      <button aria-current={index===i?'step':undefined} className={index===i?'chosen':''} onClick={()=>select(i)}>
        {i+1}. {activity(s.id).name} · {s.minutes} min
      </button>
      <span>{activity(s.id).hint} {['invent','reflect'].includes(s.id)?'':`${s.bpm} BPM`}</span>
    </li>)}</ol>
    <div className="gym-tools">
      <button disabled={!index} onClick={()=>move(-1)}>↑ Su</button>
      <button disabled={index===steps.length-1} onClick={()=>move(1)}>↓ Giù</button>
      <button disabled={steps.length>=24} onClick={()=>update({...plan,index:index+1,steps:[...steps.slice(0,index+1),{...current},...steps.slice(index+1)]})}>Duplica passo</button>
      <button disabled={steps.length===1} onClick={()=>update({...plan,index:Math.min(index,steps.length-2),steps:steps.filter((_,i)=>i!==index)})}>Rimuovi passo</button>
    </div>
    <h3>Passo {index+1} · {task.name}</h3>
    <p>{task.hint}</p>
    <div className="gym-tools">
      <label>Attività<select value={current.id} onChange={e=>change({id:e.target.value})}>
          {activities.map(a=><option key={a.id} value={a.id}>{a.lesson||a.notation?`${a.id} · `:''}{a.name}</option>)}
      </select></label>
      <label>Minuti<select value={current.minutes} onChange={e=>change({minutes:+e.target.value})}>
        {Array.from({length:60},(_,i)=><option key={i}>{i+1}</option>)}
      </select></label>
      {live&&<>
        <label>Tempo · {current.bpm} BPM<input type="range" min="40" max="160" value={current.bpm} onChange={e=>change({bpm:+e.target.value})}/></label>
        {!task.lesson&&!task.notation&&<label>Livello<select value={current.level} onChange={e=>change({level:+e.target.value})}>
          {Array.from({length:20},(_,i)=><option key={i}>{i+1}</option>)}
        </select></label>}
        <label><input type="checkbox" checked={current.click} onChange={()=>change({click:!current.click})}/>Metronomo</label>
      </>}
    </div>
    <fieldset className="gym-tools"><legend>Orchestra · quattro gruppi</legend>
      {groups.map((id,i)=><label key={i}>Gruppo {i+1}
        <select value={id} onChange={e=>update({...plan,groups:groups.map((g,j)=>j===i?e.target.value:g)})}>
          {percussion.filter(k=>k===id||!groups.includes(k)).map(k=><option key={k} value={k}>{instruments[k]}</option>)}
        </select>
      </label>)}
    </fieldset>
    <div className="gym-tools">
      <button disabled={!index} onClick={()=>select(index-1)}>Passo precedente</button>
      {live&&<button className="gym-primary" onClick={()=>{setMessage('');setRound(task.notation?{...task,bpm:current.bpm,click:current.click}:classRound(plan,prefs));}}>Avvia passo</button>}
      <button onClick={()=>select((index+1)%steps.length)}>{index===steps.length-1?'Concludi':'Passo successivo'}</button>
    </div>
  </section>;
}
