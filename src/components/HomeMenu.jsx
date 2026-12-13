import React from 'react';
import {
  Activity, ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Headphones, Home,
  Layers, Mic2, Music, Play, Settings2,
  Sparkles, Star, Trophy, Volume2,
} from 'lucide-react';
import { levelManager } from '../engine/LevelManager';
import {
  areaLabel, areaShortTitle, groupPathAreas, LEARNING_PATHS, lessonActionLabel,
} from '../data/learningPaths';

function PathIcon({ pathId, className = 'w-5 h-5' }) {
  return pathId === 'rhythm'
    ? <Activity className={className} aria-hidden="true" />
    : <Music className={className} aria-hidden="true" />;
}

function MenuCard({ icon, eyebrow, title, description, meta, action, onClick, tone = 'default' }) {
  return (
    <button type="button" className={`home-card home-card-${tone}`} onClick={onClick}>
      <span className="home-card-icon" aria-hidden="true">{icon}</span>
      <span className="home-card-copy">
        {eyebrow && <span className="home-card-eyebrow">{eyebrow}</span>}
        <strong>{title}</strong>
        <span className="home-card-description">{description}</span>
        {meta && <span className="home-card-meta">{meta}</span>}
      </span>
      <span className="home-card-action">
        {action}
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </span>
    </button>
  );
}

function PathCard({ path, onOpenLessons }) {
  const areas = groupPathAreas(path.levels);
  const completed = path.levels.filter(level => levelManager.getLevelStatus(level.id).completed).length;
  return (
    <section className={`home-path home-path-${path.accent}`} aria-labelledby={`path-${path.id}-title`}>
      <header>
        <span className="home-path-icon" aria-hidden="true">
          <PathIcon pathId={path.id} />
        </span>
        <div>
          <span className="home-card-eyebrow">{path.shortTitle}</span>
          <h2 id={`path-${path.id}-title`}>{path.title}</h2>
          <p>{path.description}</p>
        </div>
        <span className="home-path-count">{path.levels.length} missioni</span>
      </header>
      <progress max={path.levels.length} value={completed}
        aria-label={`Missioni completate nel percorso ${path.shortTitle}`} />
      <p className="home-path-progress">{completed} di {path.levels.length} completate</p>
      <div className="home-area-list">
        {areas.map(area => {
          const done = area.levels.filter(level => levelManager.getLevelStatus(level.id).completed).length;
          return (
            <button type="button" key={`${path.id}-${area.areaNumber}`} className="home-area-button"
              onClick={() => onOpenLessons(path.id, area.areaNumber)}>
              <span className="home-area-number">{areaLabel(area)}</span>
              <span className="home-area-name">{areaShortTitle(area.areaTitle)}</span>
              <span className="home-area-done">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {done}/{area.levels.length}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <button type="button" className="home-path-all" onClick={() => onOpenLessons(path.id)}>
        <Layers className="w-4 h-4" aria-hidden="true" />
        Apri tutte le lezioni di {path.shortTitle.toLowerCase()}
      </button>
    </section>
  );
}

export default function HomeMenu({
  section = 'main',
  onSectionChange,
  currentLevelId,
  stats,
  showResume = false,
  onOpenLessons,
  onResume,
  onOpenPieces,
  onOpenPerformance,
  onOpenSandbox,
  onOpenStudio,
  onOpenInstrumentarium,
  onOpenBadges,
  onOpenSettings,
}) {
  const currentLevel = currentLevelId ? levelManager.getLevelById(currentLevelId) : null;
  const currentStatus = currentLevel ? levelManager.getLevelStatus(currentLevel.id) : null;
  const complete = Math.max(0, Math.min(100, stats?.completionPercentage || 0));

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

        <header className="home-hero home-hero-learn">
          <div>
            <span className="home-kicker">Scegli la tipologia di lezione</span>
            <h1>Ritmo o melodia?</h1>
            <p>
              Scegli il percorso, poi l’area e la missione. Le lezioni avanzate sono
              sempre apribili: riceverai solo un avviso.
            </p>
          </div>
          <div className="home-hero-stats">
            <span><Trophy className="w-4 h-4" aria-hidden="true" /> {stats?.completedLevels || 0}/88 completate</span>
            <span><Star className="w-4 h-4" aria-hidden="true" /> {stats?.totalStarsEarned || 0} stelle</span>
          </div>
        </header>

        <div className="home-path-grid">
          {LEARNING_PATHS.map(path => (
            <PathCard key={path.id} path={path} onOpenLessons={onOpenLessons} />
          ))}
        </div>

        <aside className="home-skip-note">
          <Sparkles className="w-5 h-5" aria-hidden="true" />
          <p>
            <strong>Vuoi saltare avanti?</strong> Apri comunque una lezione bloccata:
            mostreremo un avviso, ma potrai svolgere l’attività e completarla.
          </p>
        </aside>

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
          <p>
            Scegli un percorso, un brano o uno strumento. Nessuna lezione parte
            da sola: decidi tu da dove iniziare.
          </p>
          <div className="home-hero-progress">
            <span>Percorso completato: {complete}%</span>
            <progress max="100" value={complete} aria-label="Percorso completato" />
          </div>
        </div>
        <div className="home-hero-stats" aria-label="I tuoi progressi">
          <span><Trophy className="w-4 h-4" aria-hidden="true" /> {stats?.completedLevels || 0}/88 missioni</span>
          <span><Star className="w-4 h-4" aria-hidden="true" /> {stats?.totalStarsEarned || 0} stelle</span>
          <span><CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {complete}% del percorso</span>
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

      <section className="home-group" aria-labelledby="home-group-learn">
        <div className="home-group-heading">
          <h2 id="home-group-learn">Percorsi musicali</h2>
          <span>Impara passo dopo passo</span>
        </div>
        <div className="home-card-grid">
          <MenuCard
            icon={<BookOpen className="w-6 h-6" />}
            eyebrow="Apprendimento guidato"
            title="Scegli una lezione"
            description="88 missioni divise tra ritmo, body percussion, melodia e dettato. Scegli tu il punto di partenza."
            meta={`${stats?.completedLevels || 0} missioni completate`}
            action="Ritmo o melodia"
            onClick={() => onSectionChange('learn')}
            tone="primary"
          />
          <MenuCard
            icon={<ListMusicIcon />}
            eyebrow="Repertorio"
            title="Brani completi"
            description="Suona e canta brani interi con partitura, basi e parti per la classe."
            action="Apri i brani"
            onClick={onOpenPieces}
          />
          <MenuCard
            icon={<Mic2 className="w-6 h-6" />}
            eyebrow="Performance"
            title="Karaoke e palcoscenico"
            description="Canta con il testo sincronizzato, i gesti e la base musicale."
            action="Apri il karaoke"
            onClick={onOpenPerformance}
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
            icon={<Sparkles className="w-6 h-6" />}
            eyebrow="Laboratorio"
            title="Componi liberamente"
            description="Scrivi ritmi e melodie sul rigo o sulla tablatura, ascolta e salva i tuoi progetti."
            action="Apri il laboratorio"
            onClick={onOpenSandbox}
          />
          <MenuCard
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
