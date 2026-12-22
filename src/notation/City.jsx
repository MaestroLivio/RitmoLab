import React,{useEffect,useState} from 'react';
import { games,districts } from './catalog';
import { REPERTOIRE } from '../data/repertoire';
import { getMeter } from '../engine/Transport';
import { audioEngine as audio } from '../engine/AudioEngine';
import { readGym,profile,personal } from '../engine/Profile';
import { levelManager } from '../engine/LevelManager';
import { journal,writeJournal } from './journal';
import { extractBars } from '../gym/phrases';
import Session from '../gym/Session';
import { Friend } from '../gym/Scene';
import Staff,{views} from './Staff';
import District from './District';
import { ALL_LEVELS } from '../data/curriculum';
import { challenge,changePitch,explanation,figure,passages,performance,pitch,score,transform } from './journey';
import './city.css';

const colors=['#80412b','#6941a4','#126653','#294c93','#993759','#166373','#584c87','#853c23','#375739','#353579'];
const compare=['dynamics','touch','missing'];
const live=['pulse','walk','gap','mime','layers','accent','inner','echo','staff','fly','transfer','orchestra','concert'];
const creative=['vary','compose'];
const mutate=['split','join'];
const band=['conduct','orchestra','concert'];
const prefs=()=>readGym()[profile]?.options||{};
const key=personal('ritmolab.notazione.v1');

export default function City({close,concert,phrase,studio,openLesson,initial,collective=false}){
  const [world,setWorld]=useState(initial?.world??null);
  const [game,setGame]=useState(initial);
  const [simple,setSimple]=useState(!!prefs().simple);
  const [stage,setStage]=useState(1);
  const [group,setGroup]=useState(collective);
  const [bpm,setBpm]=useState(initial?.bpm||76);
  const [view,setView]=useState(7);
  const [history,setHistory]=useState(()=>journal(key));
  const [error,setError]=useState('');
  const exit=()=>{audio.stopPlayback();if(initial||world===null)close();else if(game)setGame(null);else setWorld(null);};
  useEffect(()=>()=>audio.stopPlayback(),[]);
  function persist(next){
    setHistory(next);
    try{writeJournal(localStorage,key,next);setError('');}
    catch{setError('Diario temporaneo: scrittura non riuscita. Controlla lo spazio disponibile.');}
  }
  function save(entry){
    if(group)return;
    persist([...history,entry].slice(-150));
  }
  return <section className={`gym nj ${prefs().still?'gym-still':''} ${prefs().contrast?'gym-contrast':''} ${prefs().big?'gym-big':''}`} style={{'--tone':colors[world]||'#39347a'}}>
    <div className="gym-tools"><button onClick={exit}>← {initial?'Regia docente':game?'Giochi':world===null?'Menu principale':'Città'}</button>
      <h2>{game?.name||districts[world]||'Il segreto dello spartito'}</h2>
      {!game&&<button aria-pressed={simple} onClick={()=>setSimple(!simple)}>Elenco semplice</button>}
    </div>
    {error&&<p role="alert">{error}</p>}
    {!game&&<>
      <p>Ascolta, scopri, leggi e crea la musica. Scegli da dove partire.</p>
      <div className="gym-tools">
        <label>Percorso<select value={stage} onChange={e=>setStage(+e.target.value)}>
          <option value="1">Scoperta · 6–7</option><option value="2">Comprensione · 8–9</option><option value="3">Autonomia · 10–11</option>
        </select></label>
        <label><input type="checkbox" checked={group} disabled={collective} onChange={()=>setGroup(!group)}/>Insieme · senza risultati personali</label>
      </div>
      <div className={simple?'nj-list':'nj-city'}>
        {world===null?districts.map((title,i)=><button key={title} style={{'--tone':colors[i]}} onClick={()=>setWorld(i)}>
          {!simple&&<District world={i} color={colors[i]}/>}
          <strong>{i+1}. {title}</strong></button>):
          games.filter(g=>g.world===world).map(g=><button key={g.id} onClick={()=>setGame(g)}>
            <strong>{g.id} · {g.name}</strong><span>{REPERTOIRE[g.song].title}</span>
            {!simple&&<span>{g.hint}</span>}
            {!group&&history.some(h=>h.game===g.id)&&<small>✓ Già esplorato</small>}
          </button>)}
      </div>
      {!group&&<details><summary>Diario musicale · profilo {profile} · {history.length} prove</summary>
        <p>Le prove documentano ciò che hai fatto. Per verificare l’autonomia, prova una frase nuova.</p>
        <button onClick={()=>{
          const previous=journal(key+'.backup');
          if(!previous.length)setError('Nessuna copia valida disponibile.');
          else if(window.confirm('Ripristinare la copia precedente del diario?'))persist(previous);
        }}>Ripristina diario precedente</button>
        {[...history].reverse().map((h,i)=><p key={i}>{h.game} · {REPERTOIRE[h.id].title} · battuta {h.first} · {h.bpm} BPM · {h.mode} · {h.help?'Con aiuto · ':''}{h.value}</p>)}
      </details>}
    </>}
    {game&&<Activity key={game.id} {...{game,stage,view,setView,bpm,setBpm,group,concert,phrase,studio,save,openLesson}}
      advance={initial?null:()=>{const next=games[games.indexOf(game)+1];setGame(next);setWorld(next?.world??null);}}/>}
  </section>;
}

function Activity({game,stage,view,setView,bpm,setBpm,group,concert,phrase,studio,save,advance,openLesson}){
  const k=game.kind;
  const [level,setLevel]=useState(stage);
  const available=React.useMemo(()=>Object.entries(REPERTOIRE).map(([id,s])=>{
    let list=passages(game,id,level);
    if(!list.length)list=passages(game,id,1);
    return {id,title:s.title,list};
  }).filter(s=>s.list.length),[level,game]);
  const [id,setId]=useState(game.song);
  const [first,setFirst]=useState(game.first);
  const source=available.find(s=>s.id===id);
  const x=source.list.find(p=>p.first===first)||source.list[0];
  const [seed,setSeed]=useState(()=>Math.floor(Math.random()*2));
  const task=challenge(game,x,seed);
  const [answers,setAnswers]=useState([]);
  const [message,setMessage]=useState('');
  const [done,setDone]=useState(false);
  const [help,setHelp]=useState(false);
  const [step,setStep]=useState(-1);
  const [edit,setEdit]=useState(null);
  const [index,setIndex]=useState(0);
  const [round,setRound]=useState(null);
  const [click,setClick]=useState(game.click??!['gap','inner','transfer'].includes(k));
  const [backing,setBacking]=useState(band.includes(k));
  const [voice,setVoice]=useState('piano');
  const [volume,setVolume]=useState(80);
  const [slow,setSlow]=useState(false);
  const [listened,setListened]=useState([]);
  const [wait,setWait]=useState(false);
  const [selection,setSelection]=useState('');
  const target=edit||x;
  const related=ALL_LEVELS.filter(l=>l.song===REPERTOIRE[id]);
  const hidden=task?.hide&&!done&&!help;
  const masked=hidden&&task.focus>=0;
  const paper=k==='repair'&&!done&&!help?transform(x,k):target;
  const {pulseSteps,barSteps}=getMeter(x.timeSignature);
  const stop=()=>{audio.stopPlayback();setStep(-1);};
  useEffect(()=>()=>audio.stopPlayback(),[]);
  function reset(){
    stop();setEdit(null);setDone(false);setHelp(false);setAnswers([]);setMessage('');setIndex(0);
    setListened([]);setSelection('');setSeed(s=>s+1);
  }
  function complete(text){
    setDone(true);setMessage(text);
    if(!done||round)save({game:game.id,id,first:x.first,bpm,help:help||view<7||wait||!!round?.options.single,
      mode:task?'Scelta':round?'Esecuzione':'Esplorazione',value:text,at:Date.now()});
  }
  function play(material=x,kind='',variant=false,follow=true,label=''){
    stop();
    const config=score(material,slow?Math.max(40,Math.round(bpm*.75)):bpm,
      {kind,variant,voice,volume,backing:kind?false:backing,click:kind==='meter'});
    audio.startScorePlayback(config,follow?({step})=>setStep(step):null,()=>{
      setStep(-1);
      if(label)setListened(old=>[...new Set([...old,label])]);
    },()=>setMessage('Audio non disponibile. Riprova o usa lo spartito.'));
  }
  function listen(){
    if(k==='repeat'){
      const a=extractBars(x,1,1);
      play({...x,totalSteps:x.totalSteps+barSteps,notes:[...a.notes,...x.notes.map(n=>({...n,step:n.step+barSteps}))]},'',false,false);
    }else if(k==='scale'){
      const notes=x.notes.filter(n=>!n.isRest);
      play({...x,totalSteps:5*pulseSteps,chords:[],notes:[0,1,2,1,0].map((j,i)=>({...notes[j],step:i*pulseSteps,duration:pulseSteps}))},'',false,false);
    }else if(['gap','inner'].includes(k)){
      play({...x,notes:x.notes.filter(n=>n.step<barSteps||n.step>=2*barSteps)},'',false,false);
    }else if(k==='tie')play(transform(x,k),'',false,false);
    else play(x,['contrast','meter','bass'].includes(k)?k:'',!!(seed%2),!hidden&&k!=='contrast','original');
  }
  function ab(i){
    const match=i===seed%2;
    if(k==='missing')play(match?transform(x,k):x,'',false,false,i+1);
    else play(x,k,match,false,i+1);
  }
  function check(){
    stop();
    const miss=task.answers.findIndex((a,i)=>answers[i]!==a);
    if(miss<0)complete('Sequenza riconosciuta. Provala in un’altra frase.');
    else{
      setMessage(`Riascolta il punto ${miss+1}. Puoi rallentare o chiedere un indizio.`);
      setAnswers(answers.slice(0,miss));setHelp(true);
    }
  }
  function select(i){
    if(masked&&i===task.focus)return;
    setIndex(i);
    const n=paper.notes[i];
    setSelection(`${i+1} · ${pitch(n)} · ${figure(n)}`);
    if(!n.isRest)play({...x,totalSteps:n.duration,chords:[],notes:[{...n,step:0}]},k==='bass'?'bass':'',false,false);
    if(task&&!done)setHelp(true);
  }
  function start(kind){
    stop();
    const o={...prefs(),mode:wait?'Passo dopo passo':group?'Classe':'Allenamento',stage:[1,2,4,5,3,3,5,8][view],
      click,bpm,teams:false,stations:false,orchestra:false,hide:group,limit:undefined,focus:[],instrument:voice};
    setRound({options:o,exercise:performance(target,kind,o)});
  }
  if(round)return <Session {...round} mic={false} onExit={()=>setRound(null)} onEnd={result=>{
    setRound(null);
    complete(group?'Prova collettiva conclusa. Confrontate gli ingressi.':
      `Risposte sui tasti ${result.accuracy}% · A tempo ${result.timing==null?'da osservare':result.timing+'%'}${result.silence!=null?` · Pause rispettate ${result.silence}%`:''} · Aiuti: ${result.aids.join(', ')||'nessuno rilevato'}`);
  }}/>;
  const visible=!hidden||masked;
  return <>
    <div className="nj-cue"><Friend world={game.world%5} happy={done}/><div>
      <strong>{game.hint}</strong>
      <p>{source.title} · {x.count===1?`Battuta ${x.first}`:`Battute ${x.first}–${x.first+x.count-1}`}</p>
    </div></div>
    <div className="gym-tools">
      {compare.includes(k)?['A','B'].map((l,i)=><button key={l} className="gym-primary" onClick={()=>ab(i)}>Ascolta {l} {listened.includes(i+1)?'✓':''}</button>):
      <button className="gym-primary" onClick={listen}>{k==='contrast'?'Ascolta le mani':k==='repair'?'Ascolta l’originale':'Ascolta'}</button>}
      <button onClick={stop}>Ferma</button>
      <button aria-pressed={slow} onClick={()=>{stop();setSlow(!slow);}}>Rallenta l’ascolto</button>
      <button onClick={()=>{
        const from=Math.max(1,x.first-1);
        const context=extractBars(REPERTOIRE[id],from,x.first-from+x.count+1);
        play(context,'',false,false);setMessage(`Partenza dalla battuta ${from}. Cerca la battuta ${x.first}.`);
      }}>Dove si trova questa musica?</button>
    </div>
    {visible?<Staff x={paper} kind={k} view={k==='bass'?7:view} step={step} focus={task?.focus??(creative.includes(k)?index:-1)} mask={masked?task.focus:-1} select={select}/>:
      <p className="nj-cover">Prima ascolta e imita. Lo spartito si apre dopo la prova.</p>}
    {selection&&<p>{selection}</p>}
    {k==='order'&&<div className="gym-tools">{['A','B'].map((l,i)=><button key={l} onClick={()=>play(extractBars(x,1+(i+seed)%2,1),'',false,false)}>Ascolta battuta {l}</button>)}</div>}
    {task&&!done&&<>
      {['tiles','rhythm','dictate','scale','order','repeat'].includes(k)&&<div className="nj-answer">
        {task.answers.map((_,i)=><span key={i}>{answers[i]||'⋯'}</span>)}
      </div>}
      <div className="gym-tools">{task.choices.map(c=><button key={c} aria-pressed={answers.at(-1)===c}
        onClick={()=>{setMessage('');setAnswers(answers.length===task.answers.length?[...answers.slice(0,-1),c]:[...answers,c]);}}>{c}</button>)}</div>
      <p aria-live="polite">{answers.length}/{task.answers.length} · {answers.join(' → ')||'Scegli una risposta'}</p>
      <div className="gym-tools">
        <button disabled={!answers.length} onClick={()=>setAnswers(answers.slice(0,-1))}>Annulla</button>
        <button className="gym-primary" disabled={answers.length!==task.answers.length} onClick={check}>Controlla</button>
        {answers.length>0&&['tiles','rhythm','dictate','scale','order','repeat'].includes(k)&&
          <button onClick={()=>{
            let t=0;
            const notes=answers.flatMap((answer,i)=>{
              if(['order','repeat'].includes(k)){
                const bar=((answer==='A'?0:1)+(k==='order'?seed:0))%2;
                const fragment=extractBars(x,bar+1,1);
                const part=fragment.notes.map(n=>({...n,step:t+n.step}));
                t+=barSteps;return part;
              }
              if(['tiles','rhythm'].includes(k)){
                const duration=x.notes.find(n=>figure(n)===answer)?.duration??({croma:2,semiminima:4,minima:8})[answer];
                const event={step:t,duration,isRest:answer.startsWith('Pausa'),sound:'clap'};
                t+=duration;return event;
              }
              const v=x.notes.filter(n=>!n.isRest);
              const duration=k==='scale'?pulseSteps:v[i].duration;
              const note=v.find(n=>pitch(n)===answer)||{pitch:answer};
              const event={...note,duration,step:k==='scale'?t:v[i].step};
              t=event.step+duration;return event;
            });
            play({...x,totalSteps:t,notes,chords:[]},'',false,false);
          }}>Ascolta la mia risposta</button>}
        <button onClick={()=>{setHelp(true);setMessage(`Prova con ${task.answers[Math.min(answers.length,task.answers.length-1)]}. Poi riascolta.`);}}>Indizio</button>
      </div>
    </>}
    {mutate.includes(k)&&<div className="gym-tools">
      <button className="gym-primary" onClick={()=>{
        const next=transform(x,k);setEdit(next);play(next);complete('Stessa durata totale. Conta gli attacchi e confronta le versioni.');
      }}>{k==='split'?'Dividi in due':'Unisci i suoni'}</button>
      {edit&&<button onClick={()=>{setEdit(null);play(x);}}>Torna all’originale</button>}
    </div>}
    {creative.includes(k)&&<div className="gym-tools">
      <strong>Seleziona un numero, poi scegli la nuova nota.</strong>
      {[...new Map(x.notes.filter(n=>!n.isRest).map(n=>[pitch(n),n])).values()].map(n=><button key={pitch(n)} disabled={target.notes[index].isRest} onClick={()=>{
        const next={...target,notes:target.notes.map((a,i)=>i===index?changePitch(a,n):a)};
        setEdit(next);play(next);setSelection('');complete('Variante libera. Il metro è rimasto uguale.');
      }}>{pitch(n)}</button>)}
      <button onClick={()=>{setEdit(null);play(x);}}>Ripristina originale</button>
    </div>}
    {k==='swell'&&<div className="gym-tools">{['Crescendo','Diminuendo'].map((l,i)=><button key={l} onClick={()=>{play(x,k,!!i);complete('Confronta la direzione del suono.');}}>{l}</button>)}</div>}
    {['tempo','mood','conduct'].includes(k)&&<div className="gym-tools">
      <button onClick={()=>{setBpm(Math.max(40,bpm-10));stop();}}>−10 BPM</button>
      <button onClick={()=>{setBpm(Math.min(160,bpm+10));stop();}}>+10 BPM</button>
      <label>Intensità<input type="range" min="20" max="120" value={volume} onChange={e=>setVolume(+e.target.value)}/></label>
      <button onClick={()=>{play(x);complete('Ascolto libero. Quale versione preferisci?');}}>Dirigi · {bpm} BPM</button>
    </div>}
    {live.includes(k)&&<div className="gym-tools">
      <button className="gym-primary" onClick={()=>start(k==='transfer'?'staff':k)}>Suona la prova</button>
      {band.includes(k)&&<><button onClick={()=>start('pulse')}>Pulsazione</button><button onClick={()=>start('staff')}>Melodia</button></>}
      <label><input type="checkbox" checked={click} onChange={()=>setClick(!click)}/>Metronomo</label>
      <label><input type="checkbox" checked={wait} onChange={()=>setWait(!wait)}/>Passo dopo passo</label>
    </div>}
    <p role="status">{message}</p>
    {(done||help)&&<p className="nj-cover">{explanation(game,x)}</p>}
    <div className="gym-tools">
      {done&&<button onClick={()=>play(target)}>Riascolta la frase</button>}
      <button onClick={reset}>Riprova</button>
      {available.length>1&&<button onClick={()=>{
        const next=available[(available.indexOf(source)+1)%available.length];
        reset();setId(next.id);setFirst(next.list[0].first);
      }}>Prova in un altro brano</button>}
      {advance&&<button onClick={()=>{stop();advance();}}>Prossimo gioco →</button>}
    </div>
    <details open={['conduct','mood','tempo'].includes(k)}>
      <summary>Trasforma lo spartito · brano, tempo e strumenti</summary>
      <div className="gym-tools">
        <label>Brano<select value={id} onChange={e=>{reset();setId(e.target.value);setFirst(1);}}>
          {available.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
        <label>Battuta<select value={x.first} onChange={e=>{reset();setFirst(+e.target.value);}}>
          {source.list.map(p=><option key={p.first}>{p.first}</option>)}</select></label>
        <label>Livello<select value={level} onChange={e=>{reset();setLevel(+e.target.value);}}>
          {[1,2,3].map(n=><option key={n}>{n}</option>)}</select></label>
        <label>Vista<select value={view} onChange={e=>setView(+e.target.value)}>
          {views.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></label>
        <label>Tempo · {bpm} BPM<input type="range" min="40" max="160" value={bpm} onChange={e=>{stop();setBpm(+e.target.value);}}/></label>
        <label>Strumento<select value={voice} onChange={e=>setVoice(e.target.value)}>
          <option value="piano">Pianoforte</option><option value="flute">Flauto</option><option value="xylophone">Xilofono</option>
        </select></label>
        <label><input type="checkbox" checked={backing} onChange={()=>setBacking(!backing)}/>Accordi nell’ascolto</label>
        {!hidden&&<span>{pulseSteps===6?'Due passi di tre crome':'Una semiminima per passo'} · {target.notes.map(figure).join(' · ')}</span>}
      </div>
    </details>
    {!group&&related.length>0&&<details><summary>Ritmi e lezioni di questo brano</summary>
      {related.map(l=><div key={l.id} className="gym-tools">
        <strong>{l.id} · {l.title.split(' · ').at(-1)}</strong>
        <button onClick={()=>play({...l,notes:l.targetNotes,chords:[]},'',false,false)}>Ascolta {l.id}</button>
        <button onClick={()=>{stop();openLesson(l.id);}}>Apri {l.id}</button>
      </div>)}
    </details>}
    {!group&&<div className="gym-tools">
      {edit&&<button onClick={()=>{
        const saved=levelManager.saveProject({title:`${source.title} · variante ${x.first}`,
          notes:target.notes.map(({midi,...n},i)=>({...n,id:`var-${i}`})),
          timeSignature:x.timeSignature,bpm:bpm*pulseSteps/4,sandboxMode:'melody',sandboxBars:x.count,viewMode:'conventional'});
        setMessage(saved?'Copia salvata nei progetti del Laboratorio.':'Salvataggio non riuscito. Riprova prima di uscire.');
      }}>Salva variante nel Laboratorio</button>}
      <button onClick={()=>phrase(id,bpm*pulseSteps/4,game.world%5,k==='fly'?'fly':'staff',{first:x.first,count:x.count,stage:[1,2,4,5,3,3,5,8][view]})}>Esercita la frase · voce e Laboratorio</button>
      <button onClick={()=>concert(id)}>Suoniamola nel concerto!</button>
      <button onClick={()=>{stop();studio();}}>Studio audio</button>
    </div>}
  </>;
}
