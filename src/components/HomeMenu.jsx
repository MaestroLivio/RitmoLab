import React from 'react';
import Gym from '../gym/Gym';
import StudioListen from '../gym/StudioListen';
import City from '../notation/City';
import { profile, readGym, selectProfile } from '../engine/Profile';
import './Piazza.css';
import { lastPhrase } from './PhrasePath';
import { REPERTOIRE } from '../data/repertoire';
import { activities } from '../gym/phrases';
import {
  ArrowLeft, BookOpen, Headphones, Home, Music,
  Layers, Play, Settings2,
  Sparkles, Star, Trophy, Volume2,
} from 'lucide-react';
import { levelManager } from '../engine/LevelManager';
import { lessonActionLabel } from '../data/learningPaths';

function Piazza({simple,places}){
  const [help,setHelp]=React.useState(null);
  const trigger=React.useRef(null);
  const close=()=>{setHelp(null);trigger.current?.focus();};
  React.useEffect(()=>{
    if(!help)return;
    const outside=e=>{
      if(e.target.closest('.place-help,.place-info'))return;
      if(e.target.closest('.place-door')){e.preventDefault();e.stopPropagation();}
      setHelp(null);
    };
    const escape=e=>{if(e.key==='Escape')close();};
    document.addEventListener('click',outside,true);
    document.addEventListener('keydown',escape);
    return ()=>{
      document.removeEventListener('click',outside,true);
      document.removeEventListener('keydown',escape);
    };
  },[help]);
  return <nav className={`music-places place-city ${simple?'place-calm':''}`} aria-label="Piazza">
    {places.map(([id,title,Icon,action,color,roof,description,disabled,detail])=><div className="place" key={id} style={{'--place':color}}>
      <button type="button" className="place-door" onClick={action} disabled={disabled}>
      <svg aria-hidden="true" viewBox="0 0 160 110">
        <ellipse cx="80" cy="99" rx="72" ry="9" fill="#125838" opacity=".23"/>
        <g stroke="#29234c" strokeWidth="3" strokeLinejoin="round">
          <path fill="#fff3c9" d="M22 96V42H138V96Z"/>
          <path fill={color} d={['M10 44L80 5L150 44Z','M12 44Q80 -30 148 44Z','M12 44L28 16H132L148 44Z','M10 44L45 11L80 36L115 11L150 44Z'][roof]}/>
          {[32,110].map(x=><rect key={x} x={x} y="57" width="18" height="25" rx="6" fill="#a5e2ef"/>)}
          <path fill={color} d="M61 96V78A19 19 0 0 1 99 78V96Z"/>
          <circle cx="80" cy="40" r="23" fill="white"/>
        </g>
        <Icon x="66" y="26" width="28" height="28" color={color}/>
      </svg>
      <span>{title}{detail&&<small>{detail}</small>}</span>
      </button>
      <button type="button" className="place-help" aria-label={`A cosa serve ${title}?`}
        aria-expanded={help===id} aria-controls={help===id?`info-${id}`:undefined}
        onClick={e=>{trigger.current=e.currentTarget;setHelp(help===id?null:id);}}>?</button>
      {help===id&&<div className="place-info" id={`info-${id}`} role="region" aria-label={title}>
        <strong>{title}</strong><p role="status">{description}{disabled?' Termina la registrazione per entrare.':''}</p>
        <button type="button" onClick={close}>Chiudi</button>
      </div>}
    </div>)}
  </nav>;
}

export default function HomeMenu({
  onPhrase, recordingBusy,onConcert,
  section = 'main',
  onSectionChange,
  currentLevelId,
  stats,
  showResume = false,
  onOpenLesson,
  onMissionComplete,
  classMode,
  onResume,
  onOpenPieces,
  onOpenSandbox,
  onOpenStudio,
  onOpenInstrumentarium,
  onOpenBadges,
  onOpenSettings,
}) {
  const currentLevel = currentLevelId ? levelManager.getLevelById(currentLevelId) : null;
  const currentStatus = currentLevel ? levelManager.getLevelStatus(currentLevel.id) : null;
  const complete = Math.max(0, Math.min(100, stats?.completionPercentage || 0));
  const saved=lastPhrase();
  const places=[
    ['learn','Palestra e lezioni',BookOpen,()=>onSectionChange('learn'),'#45318d',0,'Esplora cinque mondi con 30 giochi e 88 lezioni. Per il ritmo scegli la Giungla!'],
    ['notation','Il segreto dello spartito',Music,()=>onSectionChange('notation'),'#9c3924',3,'Visita i quartieri della musica, impara a scrivere i suoni e raccogli le scoperte nel diario.',recordingBusy],
    ['phrase','Una frase',Play,()=>onPhrase(),'#6846b3',1,'Ascolta poche battute, ripetile e preparati al concerto.'+(saved?` Riprendi: ${activities[saved.activity]}${saved.variant?' · copia':''}.`:''),false,saved?`Riprendi · ${REPERTOIRE[saved.id].title} · battuta ${saved.first}`:'Inizia con Fra Martino'],
    ['pieces','Brani completi',Layers,onOpenPieces,'#076447',1,'Scegli un brano, prova la tua parte e suona con la classe seguendo il testo.'],
    ['lab','Laboratorio',Sparkles,onOpenSandbox,'#a33161',2,'Scrivi ritmi e melodie sul rigo o sulla tablatura, ascolta e salva i tuoi progetti.'],
    ['studio','Studio audio',Headphones,onOpenStudio,'#304795',3,'Registra voce e strumenti su più tracce, monta le clip, aggiungi effetti ed esporta il mix.'],
    ['instruments','Strumentario',Volume2,onOpenInstrumentarium,'#007587',3,'Prova i pad, lo xilofono e la tastiera. Il metronomo ti aiuta a tenere il tempo.'],
    ['progress','Progressi',Trophy,onOpenBadges,'#803b00',0,'Guarda le stelle, i distintivi e i traguardi che hai raggiunto.'],
    ['settings','Impostazioni',Settings2,onOpenSettings,'#38445e',2,'Scegli i dispositivi, i colori e gli aiuti per suonare più comodamente.'],
  ];
  const path=<div className="gym-tools">
    <button className="pieces-play" disabled={recordingBusy} onClick={()=>onSectionChange('notation')}>♫ Il segreto dello spartito</button>
    <button className="pieces-play" onClick={()=>onPhrase()}>{saved?
      `Riprendi · ${REPERTOIRE[saved.id].title} · battuta ${saved.first} · ${activities[saved.activity]}${saved.variant?' · copia':''}`:
      'Dal primo ascolto al concerto · Fra Martino'}</button>
  </div>;

  if(section==='notation')return <City close={()=>onSectionChange('main')} concert={onConcert}
    phrase={onPhrase} studio={onOpenStudio} openLesson={onOpenLesson} collective={classMode}/>;
  if (section === 'learn') {
    return (
      <div className="home-menu">
        <nav className="home-subnav" aria-label="Percorso di apprendimento">
          <button type="button" className="home-back" onClick={() => onSectionChange('main')}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Menu principale
          </button>
          <span className="home-subnav-label">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Apprendimento
          </span>
        </nav>

        {path}
        <Gym {...{onOpenLesson,onMissionComplete,classMode,recordingBusy,onPhrase}} />

        <div className="home-footer-actions">
          <button type="button" className="editor-icon" onClick={onOpenInstrumentarium}>
            <Volume2 className="w-4 h-4" aria-hidden="true" /> Strumentario
          </button>
          <button type="button" className="editor-icon" onClick={onOpenSettings}>
            <Settings2 className="w-4 h-4" aria-hidden="true" /> Impostazioni
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="home-menu">
      <header className="home-hero">
        <div>
          <span className="home-kicker">Benvenuto in RitmoLab</span>
          <h1>Cosa vuoi fare oggi?</h1>
          <div className="home-hero-progress">
            <span>Percorso completato: {complete}%</span>
            <progress max="100" value={complete} aria-label="Percorso completato" />
          </div>
        </div>
        <div className="home-hero-stats" aria-label="I tuoi progressi">
          <StudioListen key={profile} options={readGym()[profile]?.options} busy={recordingBusy}/>
          <label>Profilo <select className="text-slate-800 bg-white rounded-lg p-2" value={profile} disabled={recordingBusy}
            onChange={e=>selectProfile(e.target.value)}>
            {Array.from({length:30},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
          <span><Trophy className="w-4 h-4" aria-hidden="true" /> {stats?.completedLevels || 0}/88 missioni</span>
          <span><Star className="w-4 h-4" aria-hidden="true" /> {stats?.totalStarsEarned || 0} stelle</span>
        </div>
      </header>

      {currentLevel && showResume && (
        <section className="home-continue" aria-label="Riprendi la lezione">
          <div className="home-continue-copy">
            <span className="home-kicker">Riprendi da dove eri</span>
            <strong>{currentLevel.id} · {currentLevel.title}</strong>
            <span>
              {currentStatus?.completed
                ? 'Già completata · puoi rigiocarla per migliorare le stelle'
                : 'La tua prossima attività è pronta'}
            </span>
          </div>
          <button type="button" className="home-continue-button" onClick={onResume}>
            <Play className="w-4 h-4" aria-hidden="true" />
            {lessonActionLabel(currentLevel)}
          </button>
        </section>
      )}

      <Piazza key={profile} places={places} simple={readGym()[profile]?.options?.simple}/>
      <footer className="home-note">
        <Home className="w-4 h-4" aria-hidden="true" />
        Puoi tornare qui in ogni momento dal pulsante Menu in alto.
        <span className="home-note-sep" aria-hidden="true">·</span>
        Funziona anche senza connessione.
      </footer>
    </div>
  );
}
