import React,{useEffect,useMemo,useRef,useState} from 'react';
import {audioEngine as audio} from '../engine/AudioEngine';
import {arrangeBridge,bridgeFocus,bridgeParts,playBridgeNote,prepareBand} from './bridgeBand';
import {generate,games} from './music';
import {excerptVolume,loadStudio,playStudio} from './bridgeStudio';
import {bridgeChanges} from './bridgeScore';

const genres=Object.keys(bridgeChanges);
const prompts={
  Pop:'Senti quando si aggiungono i fiati?',
  Funk:'Come si alternano chitarra e basso?',
  'R&B':'Segui il suono del piano elettrico. Quali accordi durano di più?',
  Rap:'In quale punto la band lascia più spazio alla voce?',
  Rock:'Quante volte senti i tom rispondere alla chitarra?',
  Blues:'Chi risponde alla frase dei fiati?',
  Jazz:'Riesci a seguire i passi del basso sotto il piatto?',
};

export default function BridgeMusic({options:o,edit,seed,useExample,meter,compare,results,clear,listening,setListening}){
  const [playing,setPlaying]=useState('');
  const [error,setError]=useState('');
  const [part,setPart]=useState('bass');
  const [section,setSection]=useState(null);
  const [cursor,setCursor]=useState(-1);
  const still=o.simple||o.still||o.light;
  const focusStyle=genres.includes(o.bridgeStyle)?o.bridgeStyle:'Pop';
  const phrase=useMemo(()=>bridgeFocus(focusStyle,part,section),[focusStyle,part,section]);
  const {pair,blind,reverse}=listening;
  const update=patch=>setListening({...listening,...patch});
  const active=useRef(null);
  const volume=o.bridgeVolume??1;
  const muted=o.quiet||o.mode==='Solo visuale';
  function stop(){
    const round=active.current;
    active.current=null;
    if(!round)return;
    clearTimeout(round.timer);
    cancelAnimationFrame(round.frame);
    setCursor(-1);
    for(const source of round.sources)source.stop();
  }
  function choosePhrase(nextPart,nextSection){
    if(part===nextPart&&section===nextSection)return;
    stop();
    setPlaying('');
    setPart(nextPart);
    setSection(nextSection);
  }
  useEffect(()=>{
    setPlaying('');
    const cancel=()=>{stop();setPlaying('');};
    window.addEventListener('blur',cancel);
    return ()=>{window.removeEventListener('blur',cancel);stop();};
  },[muted,volume,blind,reverse,pair,part,focusStyle,section,still]);
  async function listen(style,mode){
    stop();
    const id=style+mode;
    if(playing===id){setPlaying('');return;}
    setError('');
    setPlaying(id);
    const round={sources:[]};
    active.current=round;
    try{
      audio.init();
      await audio.ctx.resume();
      if(active.current!==round)return;
      const x=generate(games.find(g=>g.id==='jump'),3,1,{});
      const focused=['solo','without','all','reference'].includes(mode);
      const period=60/x.bpm,beats=mode==='studio'?48:focused?16:12;
      const from=focused?phrase.start:mode==='studio'?0:4;
      let start;
      if(mode==='studio'||mode==='band'||mode==='reference'){
        const buffer=await loadStudio(audio.ctx,style);
        if(active.current!==round)return;
        start=audio.ctx.currentTime+.12;
        round.sources.push(playStudio(audio,buffer,start,from,beats,
          mode==='band'?excerptVolume(style,volume):volume));
      }else{
        const notes=focused?phrase[mode]:arrangeBridge(x,style,mode).filter(n=>n.at>=4&&n.at<16);
        prepareBand(audio.ctx,notes);
        start=audio.ctx.currentTime+.12;
        for(const n of notes)round.sources.push(playBridgeNote(audio,n,start+(n.at-from)*period,period,volume));
      }
      const follow=()=>{
        if(active.current!==round)return;
        const beat=Math.floor((audio.ctx.currentTime-start)/period);
        if(beat>=beats){active.current=null;setPlaying('');setCursor(-1);return;}
        if(focused&&!still&&beat!==round.beat){
          round.beat=beat;
          setCursor(beat);
        }
        if(focused&&!still)round.frame=requestAnimationFrame(follow);
        else round.timer=setTimeout(follow,Math.max(50,1000*(start+beats*period-audio.ctx.currentTime)));
      };
      follow();
    }catch{
      if(active.current!==round)return;
      stop();setPlaying('');setError('Audio non disponibile. Riprova ad attivare l’ascolto.');
    }
  }
  const styles=reverse?[pair[1],pair[0]]:pair;
  const bassExamples=reverse?['Funk','Pop']:['Pop','Funk'];
  return <section className="bridge-music" aria-label="Musica del ponte">
    <h3>Suona con la band</h3>
    <div className="gym-tools bridge-choices">
      {['Classica',...genres].map(style=><button key={style}
        aria-pressed={(o.bridgeStyle||'Classica')===style}
        disabled={style!=='Classica'&&(muted||meter!=='4/4')}
        onClick={()=>{stop();setPlaying('');edit({bridgeStyle:style});}}>
        {style==='Classica'?'Base originale':style}</button>)}
      {!muted&&<label>Volume band
        <input aria-label="Volume band" type="range" min="0" max="100" step="5"
          value={Math.round(volume*100)} onChange={e=>edit({bridgeVolume:Number(e.target.value)/100})}/>
        {Math.round(volume*100)}%
      </label>}
    </div>
    {muted?<p>La band è spenta con «Solo visuale» o «Solo suoni necessari».</p>:<>
      <p>{meter!=='4/4'?'Per suonare con la band scegli il metro 4/4.':!genres.includes(o.bridgeStyle)?
        'Scegli uno stile per tenere la cassa tutta per te.':`La cassa è tua. ${prompts[o.bridgeStyle]}`}</p>
      <div className="gym-tools">
        <strong>Mix Studio · Ableton Live + Komplete</strong>
        {genres.map(style=><button key={style} disabled={!volume} aria-pressed={playing===style+'studio'}
          onClick={()=>listen(style,'studio')}>{playing===style+'studio'?'■ Ferma':'▶ Ascolta'} {style} · 38 s</button>)}
      </div>
      <p>Per il mix Studio scegli uno stile, Avventura, sequenza 1 e 76 BPM. Se cambia la partitura o il tempo, suona la band adattiva.</p>
      {!o.seed&&seed!==1&&<button onClick={useExample}>Usa la sequenza 1</button>}
      {error&&<p role="alert">{error}</p>}
      <details onToggle={e=>{if(!e.currentTarget.open){stop();setPlaying('');}}}>
        <summary>Confronta due versioni a orecchio</summary>
        <p>Battute 2–4 · 76 BPM · sequenza 1. Scegli due stili per gli accordi e la band.</p>
        <div className="gym-tools">
          {!blind&&styles.map((style,i)=><label key={i}>Stile {'AB'[i]}{' '}
            <select value={style} onChange={e=>update({pair:styles.map((s,k)=>k===i?e.target.value:s),reverse:false})}>
              {genres.map(s=><option key={s} disabled={s===styles[1-i]}>{s}</option>)}
            </select>
          </label>)}
          <label><input type="checkbox" checked={blind} onChange={e=>update({blind:e.target.checked})}/>Nascondi i generi nell’ascolto e nella prova</label>
          <button onClick={()=>update({reverse:!reverse})}>Inverti l’ordine</button>
        </div>
        <p>Prima ascolta lo stesso basso suonato in due modi. Quale suono si ferma prima?</p>
        {['bass','harmony','band'].map(mode=><div key={mode} className="gym-tools">
          <strong>{{bass:'Solo basso',harmony:'Stesso ritmo, accordi diversi',band:'Band senza cassa'}[mode]}</strong>
          {(mode==='bass'?bassExamples:styles).map((style,i)=>{
            const current=playing===style+mode;
            const label=mode==='bass'?(blind?'XY'[i]:style==='Pop'?'Lungo':'Corto'):blind?'AB'[i]:style;
            return <button key={style} disabled={!volume} aria-pressed={current}
              aria-label={`${current?'Ferma':'Ascolta'} ${{bass:'basso',harmony:'accordi',band:'band'}[mode]} ${label}`}
              onClick={()=>listen(style,mode)}>{current?'■ Ferma':'▶'} {label}</button>;
          })}
        </div>)}
        <p>Segui il basso negli accordi: sale, scende o resta fermo? Con tutta la band, quando senti il silenzio?</p>
        {!blind&&styles.map(style=><p key={style}><b>{style} · </b>{bridgeChanges[style].slice(1,4).join(' → ')}</p>)}
        <p>Sequenza di gioco: {seed}. {o.seed?'Il docente ha fissato la sequenza.':''}</p>
        <small>Per ripetere l’esempio in gioco: Avventura, 4/4, 76 BPM e ritmo automatico.</small>
      </details>
      <details onToggle={e=>{if(!e.currentTarget.open){stop();setPlaying('');}}}>
        <summary>Scopri uno strumento nella band</summary>
        <p>Esplora una frase di quattro battute. Per cambiare stile usa i pulsanti in alto. Con la base originale esplori il Pop.</p>
        <div className="gym-tools bridge-choices">
          {Object.entries(bridgeParts).map(([id,[name]])=><button key={id} aria-pressed={id===part}
              onClick={()=>choosePhrase(id,section)}>{name}</button>)}
        </div>
        <div className="gym-tools bridge-choices" role="group" aria-label="Battute da ascoltare">
          {[null,0,16,32].map(start=><button key={start??'auto'} aria-pressed={section===start}
            onClick={()=>choosePhrase(part,start)}>{start===null?'Più attacchi':`${start/4+1}–${start/4+4}`}</button>)}
        </div>
        <p aria-live="polite"><b>{focusStyle} · {bridgeParts[part][0]} · battute {phrase.start/4+1}–{phrase.start/4+4}</b>
          {' · '}{phrase.solo.length?bridgeParts[part][1]:'Qui lo strumento tace. Scegli «Più attacchi» per sentirlo.'}</p>
        <div className="gym-tools">
          {Object.entries({solo:'Solo strumento',without:'Band senza strumento',all:'Tutti insieme',reference:'Mix Studio'}).map(([mode,label])=>{
            const current=playing===focusStyle+mode;
            return <button key={mode} disabled={!volume||(!phrase.solo.length&&['solo','without'].includes(mode))} aria-pressed={current}
              onClick={()=>listen(focusStyle,mode)}>{current?'■ Ferma':'▶'} {label}</button>;
          })}
        </div>
        <div className="bridge-chords">
          {bridgeChanges[focusStyle].slice(phrase.start/4,phrase.start/4+4).map((chord,i)=>
            <span key={i} className={Math.floor(cursor/4)===i?'current':''}>{chord}</span>)}
        </div>
        <div className="bridge-attacks" role="img" aria-label={Array.from({length:4},(_,i)=>{
          const first=phrase.start+4*i;
          const beats=[1,2,3,4].filter(t=>phrase.attacks.some(at=>Math.floor(at)===first+t-1));
          return `Battuta ${first/4+1}: ${beats.length?'attacchi sui tempi '+beats.join(', '):'nessun attacco'}`;
        }).join('. ')}>
          {Array.from({length:16},(_,i)=><span key={i} className={cursor===i?'current':''}>
            {phrase.attacks.some(at=>Math.floor(at)===phrase.start+i)?'●':'–'}
          </span>)}
        </div>
        <small>Ogni gruppo è una battuta. Il pallino indica almeno un nuovo attacco dello strumento in quel tempo.
          Il trattino indica una tenuta o una pausa. I primi tre ascolti usano la sintesi locale. «Mix Studio» riproduce la stessa frase da Ableton, a 76 BPM.</small>
      </details>
      {!o.single&&<details open={Object.keys(results).length>0}>
        <summary>Prova in classe · tre battute senza stelle</summary>
        <p>Sequenza 1 · 76 BPM · 4/4. Suona nove volte, tieni il primo colpo e rispetta due pause. Stessa scena per tutti. I risultati restano qui fino all’uscita dal gioco.</p>
        {blind&&<p>Per vedere i nomi riapri «Confronta due versioni a orecchio» e togli la spunta.</p>}
        {['Classica',...(blind?styles:genres)].map(style=>{
          const result=results[style];
          return <div key={style} className="gym-tools">
            <button disabled={!volume&&style!=='Classica'} onClick={()=>compare(style)}>
              Prova {style==='Classica'?'base originale':blind?'AB'[styles.indexOf(style)]:style}
            </button>
            {result&&<span>{result.bpm} BPM · A tempo {result.attacks}/9 · Tenuta e rilascio {result.held?'sì':'da riprovare'} · Pause {result.pauses}/2</span>}
          </div>;
        })}
        {Object.keys(results).length>0&&<button onClick={clear}>Cancella i risultati della prova</button>}
      </details>}
      <small>Musica originale RitmoLab · Studio: Live 12 Lite, FM8 e Supercharger di Native Instruments · Band adattiva: sintesi locale.</small>
    </>}
  </section>;
}
