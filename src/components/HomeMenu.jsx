import React from 'react';
import Gym from '../gym/Gym';
import City from '../notation/City';
import { profile, readGym, selectProfile } from '../engine/Profile';
import './Piazza.css';
import { lastPhrase } from './PhrasePath';
import { REPERTOIRE } from '../data/repertoire';
import { activities } from '../gym/phrases';
import MusicWorld from './MusicWorld';
import {
  ArrowLeft, ArrowRight, BookOpen, Headphones, Home,
  Layers, Play, Settings2,
  Sparkles, Star, Trophy, Volume2,
} from 'lucide-react';
import { levelManager } from '../engine/LevelManager';
import { lessonActionLabel } from '../data/learningPaths';

function Piazza({simple,places}){
  return <nav className={`music-places ${simple?'place-list':'place-city'}`} aria-label="Destinazioni">
    {places.map(([title,Icon,action,color],i)=><button type="button" key={title} onClick={action} style={{'--place':color}}>
      {simple?<Icon aria-hidden="true"/>:<svg aria-hidden="true" viewBox="0 0 160 110">
        <ellipse cx="80" cy="99" rx="72" ry="9" fill="#125838" opacity=".23"/>
        <g stroke="#29234c" strokeWidth="3" strokeLinejoin="round">
          <path fill="#fff3c9" d="M22 96V42H138V96Z"/>
          <path fill={color} d={['M10 44L80 5L150 44Z','M12 44Q80 -30 148 44Z','M12 44L28 16H132L148 44Z','M10 44L45 11L80 36L115 11L150 44Z'][i%4]}/>
          {[32,110].map(x=><rect key={x} x={x} y="57" width="18" height="25" rx="6" fill="#a5e2ef"/>)}
          <path fill={color} d="M61 96V78A19 19 0 0 1 99 78V96Z"/>
          <circle cx="80" cy="40" r="23" fill="white"/>
        </g>
        <Icon x="66" y="26" width="28" height="28" color={color}/>
      </svg>}
      <span>{title}</span>
    </button>)}
  </nav>;
}

function MenuCard({ icon, eyebrow, title, description, meta, action, onClick, tone = 'default',world,stars }) {
  return (
    <button type="button" className={`home-card home-card-${tone}`} onClick={onClick}>
      <MusicWorld world={world} panorama stars={stars}/>
      <span className="home-card-copy">
        {eyebrow && <span className="home-card-eyebrow">{eyebrow}</span>}
        <strong>{title}</strong>
        <span className="home-card-description">{description}</span>
        {meta && <span className="home-card-meta">{meta}</span>}
      </span>
      <span className="home-card-action">
        {icon}{action}
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </span>
    </button>
  );
}

export default function HomeMenu({
  onPhrase, recordingBusy,onConcert,
  section = 'main',
  onSectionChange,
  currentLevelId,
  stats,
  showResume = false,
  onOpenLessons,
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
  const [view,setView]=React.useState(()=>readGym()[profile]?.options?.simple?'Menu semplice':'Schede');
  const places=[
    ['Palestra e lezioni',BookOpen,()=>onSectionChange('learn'),'#45318d'],
    ['Brani completi',Layers,onOpenPieces,'#076447'],
    ['Laboratorio',Sparkles,onOpenSandbox,'#a33161'],
    ['Studio audio',Headphones,onOpenStudio,'#304795'],
    ['Strumentario',Volume2,onOpenInstrumentarium,'#007587'],
    ['Progressi',Trophy,onOpenBadges,'#803b00'],
    ['Una frase',Play,()=>onPhrase(),'#6846b3'],
    ['Impostazioni',Settings2,onOpenSettings,'#38445e'],
  ];
  const saved=lastPhrase();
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
        <Gym {...{onOpenLessons,onOpenLesson,onMissionComplete,classMode,recordingBusy,onPhrase}} />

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
          <label>Profilo <select className="text-slate-800 bg-white rounded-lg p-2" value={profile} disabled={recordingBusy}
            onChange={e=>selectProfile(e.target.value)}>
            {Array.from({length:30},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
          <span><Trophy className="w-4 h-4" aria-hidden="true" /> {stats?.completedLevels || 0}/88 missioni</span>
          <span><Star className="w-4 h-4" aria-hidden="true" /> {stats?.totalStarsEarned || 0} stelle</span>
        </div>
      </header>
      <div className="place-switch" role="group" aria-label="Vista del menu">
        {['Schede','Piazza','Menu semplice'].map(name=><button type="button" key={name}
          aria-pressed={view===name} onClick={()=>setView(name)}>{name}</button>)}
      </div>
      {path}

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

      {view!=='Schede'?<Piazza places={places} simple={view==='Menu semplice'}/>:<>
      <section className="home-group" aria-labelledby="home-group-learn">
        <div className="home-group-heading">
          <h2 id="home-group-learn">Percorsi musicali</h2>
          <span>Impara passo dopo passo</span>
        </div>
        <div className="home-card-grid">
          <MenuCard
            world={0} stars={stats.totalStarsEarned}
            icon={<BookOpen className="w-6 h-6" />}
            eyebrow="Apprendimento guidato"
            title="Palestra musicale e lezioni"
            description="Esplora cinque mondi musicali. Scegli una lezione tra le 88 missioni di ritmo e melodia."
            meta={`${stats?.completedLevels || 0} missioni completate`}
            action="Ritmo o melodia"
            onClick={() => onSectionChange('learn')}
            tone="primary"
          />
          <MenuCard
            world={4}
            icon={<ListMusicIcon />}
            eyebrow="Repertorio"
            title="Brani completi"
            description="Prepara le parti e apri il concerto a schermo intero. Canta seguendo il testo e suona con la classe."
            action="Apri i brani"
            onClick={onOpenPieces}
          />
        </div>
      </section>

      <section className="home-group" aria-labelledby="home-group-create">
        <div className="home-group-heading">
          <h2 id="home-group-create">Crea e registra</h2>
          <span>Le tue idee musicali</span>
        </div>
        <div className="home-card-grid">
          <MenuCard
            world={3}
            icon={<Sparkles className="w-6 h-6" />}
            eyebrow="Laboratorio"
            title="Componi liberamente"
            description="Scrivi ritmi e melodie sul rigo o sulla tablatura, ascolta e salva i tuoi progetti."
            action="Apri il laboratorio"
            onClick={onOpenSandbox}
          />
          <MenuCard
            world={1}
            icon={<Headphones className="w-6 h-6" />}
            eyebrow="Studio audio · novità"
            title="Registra più tracce"
            description="Registra la voce o gli strumenti, monta i clip con dissolvenze, aggiungi effetti ed esporta il mix."
            action="Apri lo studio audio"
            onClick={onOpenStudio}
            tone="studio"
          />
        </div>
      </section>

      <section className="home-group" aria-labelledby="home-group-tools">
        <div className="home-group-heading">
          <h2 id="home-group-tools">Strumenti</h2>
          <span>Sempre a portata di mano</span>
        </div>
        <div className="home-tool-row">
          <button type="button" className="home-tool" onClick={onOpenInstrumentarium}>
            <Volume2 className="w-5 h-5" aria-hidden="true" />
            <span><strong>Strumentario</strong><small>Pad, xilofono, tastiera e metronomo</small></span>
          </button>
          <button type="button" className="home-tool" onClick={onOpenBadges}>
            <Trophy className="w-5 h-5" aria-hidden="true" />
            <span><strong>Progressi e distintivi</strong><small>Guarda stelle e traguardi conquistati</small></span>
          </button>
          <button type="button" className="home-tool" onClick={onOpenSettings}>
            <Settings2 className="w-5 h-5" aria-hidden="true" />
            <span><strong>Impostazioni</strong><small>Dispositivi, accessibilità e colori</small></span>
          </button>
        </div>
      </section>

      </>}
      <footer className="home-note">
        <Home className="w-4 h-4" aria-hidden="true" />
        Puoi tornare qui in ogni momento dal pulsante Menu in alto.
        <span className="home-note-sep" aria-hidden="true">·</span>
        Funziona anche senza connessione.
      </footer>
    </div>
  );
}

function ListMusicIcon() {
  return <Layers className="w-6 h-6" />;
}
