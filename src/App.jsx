import React, { useState, useEffect, useMemo } from 'react';
import {
  Music,
  Activity,
  Layers,
  Award,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Mic,
  Volume2,
  Sparkles,
  HelpCircle,
  Menu,
  CheckCircle2,
  Play,
  Settings as SettingsIcon,
  ArrowRight,
  ListMusic,
  Printer,
  Trophy,
  Home
} from 'lucide-react';
import GridEditor from './components/GridEditor';
import RhythmTapGame from './components/RhythmTapGame';
import DictationGame from './components/DictationGame';
import LevelSelector from './components/LevelSelector';
import PiecesHub from './components/PiecesHub';
import PhrasePath, { lastPhrase } from './components/PhrasePath';
import { songFor } from './gym/phrases';
import { personal, readPersonal } from './engine/Profile';
import InstrumentariumModal from './components/InstrumentariumModal';
import OfflineBadge from './components/OfflineBadge';
import SettingsModal from './components/SettingsModal';
import BadgesModal from './components/BadgesModal';
import AudioStudio from './components/AudioStudio';
import FloatingMixer from './components/FloatingMixer';
import HomeMenu from './components/HomeMenu';
import LessonSkipWarning from './components/LessonSkipWarning';
import { badgesManager } from './engine/Badges';
import UpdateModal from './components/UpdateModal';
import { levelManager } from './engine/LevelManager';
import { settingsManager } from './engine/SettingsManager';
import { audioEngine } from './engine/AudioEngine';
import { midiManager } from './engine/MidiManager';
import { isMidiCaptureActive } from './engine/PercussionMidi';
import MusicWorld from './components/MusicWorld';
import { ALL_LEVELS } from './data/curriculum';
import { arrangementNotes, levelArrangement } from './data/repertoireLessons';
import { CONCERT_BREAKS } from './data/concertLyrics';

const SANDBOX = { id: 'SANDBOX', isSandbox: true, bpm: 90, accidentalsEnabled: true };

export default function App() {
  const [currentLevelId, setCurrentLevelId] = useState(() => {
    // The menu resumes from the first unlocked mission still to do, not from
    // an exercise that would look as if it had started by itself.
    const next = ALL_LEVELS.find(level => {
      const status = levelManager.getLevelStatus(level.id);
      return status.unlocked && !status.completed;
    });
    return next?.id || 'R1';
  });
  const [appMode, setAppMode] = useState('home');
  const [homeSection, setHomeSection] = useState('main');
  const [hasChosenLevel, setHasChosenLevel] = useState(false);
  const [concertId, setConcertId] = useState(null);
  const [subMode, setSubMode] = useState('editor'); // 'editor' | 'tap' | 'dictation'
  const [showLevelSelector, setShowLevelSelector] = useState(false);
  const [showInstrumentarium, setShowInstrumentarium] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showBadgesModal, setShowBadgesModal] = useState(false);
  const [showRecordingPanel, setShowRecordingPanel] = useState(false);
  const [recordingBusy, setRecordingBusy] = useState(false);
  const openStudio = () => {
    if (recordingBusy) {
      window.alert('Termina e salva la registrazione dal mixer prima di aprire lo Studio audio.');
      return;
    }
    setShowRecordingPanel(true);
  };
  const [levelSelectorTab, setLevelSelectorTab] = useState(null);
  const [levelSelectorArea, setLevelSelectorArea] = useState(null);
  const [skipWarning, setSkipWarning] = useState(null);
  const [updateMode, setUpdateMode] = useState(() => window.ritmoLabAPI?.updates ? 'auto' : null);
  const closeUpdate = React.useCallback(() => setUpdateMode(null), []);
  const [userScoreNotes, setUserScoreNotes] = useState([]);
  const [phrase,setPhrase]=useState(null);
  const [sandboxNotes, setSandboxNotes] = useState(()=>readPersonal('ritmolab.draft')?.notes||[]);
  const [sandboxConfig, setSandboxConfig] = useState(()=>readPersonal('ritmolab.draft')?.config||null);
  const [draftError,setDraftError]=useState(false);
  useEffect(()=>{
    if(!sandboxConfig)return;
    try {
      localStorage.setItem(personal('ritmolab.draft'),JSON.stringify({notes:sandboxNotes,config:sandboxConfig}));
      setDraftError(false);
    }catch{setDraftError(true);}
  },[sandboxNotes,sandboxConfig]);
  function openPhrase(id,tempo,world,activity,passage){
    audioEngine.stopPlayback();
    const saved=lastPhrase();
    const source=id?{id,tempo,...passage}:saved;
    setPhrase(world!=null?{...source,activity:activity||['echo','fly','drum','staff','final'][world]}:source);
    setShowLevelSelector(false);
    setAppMode('phrase');
  }
  const [classMode, setClassMode] = useState(false);
  const [rhythmMode, setRhythmMode] = useState('body');
  const [teacherMessage, setTeacherMessage] = useState('');
  const [stats, setStats] = useState(levelManager.getOverallStatistics());
  const [midiDevices, setMidiDevices] = useState(midiManager.getConnectedDevices());

  useEffect(() => {
    const unsubMidiStatus = midiManager.onStatusChange((devices) => setMidiDevices(devices));
    const unsubscribe = midiManager.onEvent(event => {
      if (event.type === 'off') return audioEngine.playMidiKey(event);
      if (isMidiCaptureActive() || document.querySelector('.gym-play, [data-midi-percussion="true"]')) return;
      if (settingsManager.get('midiLiveOutside') || document.querySelector('.exercise-running, [data-midi-exercise="true"]'))
        audioEngine.playMidiKey(event);
    });
    const unlockAudio = () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      audioEngine.prepare().catch(console.warn);
    };
    window.addEventListener('click', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    window.addEventListener('blur', releaseKeys);
    function releaseKeys() { audioEngine.releaseMidiKeys(); }
    return () => {
      unsubMidiStatus();
      unsubscribe();
      releaseKeys();
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('blur', releaseKeys);
    };
  }, []);

  useEffect(() => () => audioEngine.releaseMidiKeys(), [appMode, homeSection, currentLevelId, subMode, showLevelSelector]);

  // Listen to settings updates
  useEffect(() => {
    const unsub = settingsManager.subscribe(() => {
      setStats(levelManager.getOverallStatistics());
    });
    return unsub;
  }, []);

  // Current level data
  const baseLevel = levelManager.getLevelById(currentLevelId);
  const currentLevel = useMemo(() => levelArrangement(baseLevel, rhythmMode), [baseLevel, rhythmMode]);
  const editorNotes = useMemo(() => currentLevel.section === 'rhythm'
    ? arrangementNotes(userScoreNotes, rhythmMode) : userScoreNotes, [currentLevel.section, userScoreNotes, rhythmMode]);

  // Sync level initial state
  useEffect(() => {
    if (currentLevel) {
      const written = baseLevel.type === 'build' || baseLevel.type === 'compose';
      const writtenStart = baseLevel.id === 'M32' ? baseLevel.targetNotes : [];
      setUserScoreNotes(written
        ? levelManager.progress.scores[baseLevel.id]?.savedNotes || writtenStart
        : baseLevel.targetNotes || []);
      setTeacherMessage('');
      if (currentLevel.type === 'dictation') {
        setSubMode('dictation');
      } else if (currentLevel.type === 'tap') {
        setSubMode('tap');
      } else {
        setSubMode('editor');
      }
    }
  }, [currentLevelId]);

  const openHome = () => {
    audioEngine.stopPlayback();
    setAppMode('home');
    setHomeSection('main');
    setShowLevelSelector(false);
  };

  const openLearningMenu = () => {
    audioEngine.stopPlayback();
    setAppMode('home');
    setHomeSection('learn');
    setShowLevelSelector(false);
    setLevelSelectorTab(null);
    setLevelSelectorArea(null);
  };

  const openLessons = (tab = null, area = null) => {
    setLevelSelectorTab(tab);
    setLevelSelectorArea(area);
    setShowLevelSelector(true);
  };

  const openLevel = id => {
    audioEngine.stopPlayback();
    setHasChosenLevel(true);
    setCurrentLevelId(id);
    setAppMode('curriculum');
    setHomeSection('main');
    setShowLevelSelector(false);
    setLevelSelectorTab(null);
    setLevelSelectorArea(null);
    setSkipWarning(null);
  };

  const requestLevelOpen = id => {
    if (!id) return;
    if (!levelManager.getLevelStatus(id).unlocked) {
      setSkipWarning({ id });
      return;
    }
    openLevel(id);
  };

  const handleNextLevel = () => {
    const index = ALL_LEVELS.findIndex(l => l.id === currentLevelId);
    const next = ALL_LEVELS[index + 1];
    if (next) requestLevelOpen(next.id);
  };

  const handlePrevLevel = () => {
    const index = ALL_LEVELS.findIndex(l => l.id === currentLevelId);
    const previous = ALL_LEVELS[index - 1];
    if (previous) requestLevelOpen(previous.id);
  };

  const handleLevelComplete = ({ levelId, stars, accuracy, perfect = false, autoAdvance = true, savedNotes = userScoreNotes }) => {
    if (classMode) return;
    levelManager.recordLevelCompletion(levelId, { stars, accuracy, savedNotes });
    setStats(levelManager.getOverallStatistics());
    try {
      badgesManager.evaluate({
        completedLevels: levelManager.getOverallStatistics().completedLevels,
        maxStarsInLevel: stars,
        perfect,
      });
    } catch (e) { console.warn('badge eval failed', e); }
    if (autoAdvance) {
      const next = ALL_LEVELS[ALL_LEVELS.findIndex(l => l.id === levelId) + 1];
      if (next && levelManager.getLevelStatus(next.id).unlocked) openLevel(next.id);
    }
  };

  const handleTeacherPass = () => {
    levelManager.recordTeacherPass(currentLevelId);
    setStats(levelManager.getOverallStatistics());
    if (hasNext) handleNextLevel();
    else setTeacherMessage('Ultimo livello superato con la valutazione del maestro.');
  };

  const currentIdx = ALL_LEVELS.findIndex(l => l.id === currentLevelId);
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx < ALL_LEVELS.length - 1;
  const nextUnlocked = hasNext && levelManager.getLevelStatus(ALL_LEVELS[currentIdx + 1].id).unlocked;
  const levelStatus = levelManager.getLevelStatus(currentLevelId);
  const suggestedConcert = CONCERT_BREAKS[currentLevelId];
  const openPieces = (id = null) => {
    setConcertId(id);
    setHomeSection('main');
    setShowLevelSelector(false);
    setAppMode('pieces');
  };

  return (
    <div className="studio-shell select-none">
      {/* ----------------- TOP GLOBAL NAVBAR ----------------- */}
      <header className="studio-header">
        {/* Brand Logo & Name */}
        <div className="studio-identity flex items-center gap-2">
          <div className="studio-logo rounded-xl bg-gradient-to-tr from-amber-400 to-rose-400 grid place-items-center text-white text-xl font-black">
            <MusicWorld world={appMode==='pieces'?4:appMode==='sandbox'?3:appMode==='curriculum'?currentLevel.section==='melody'?1:2:0}
              stars={stats.totalStarsEarned}/>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="studio-brand text-xl font-black tracking-tight">
                Ritmo<span className="text-violet-300">Lab</span>
              </span>
              <span className="studio-edition bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                Scuola Primaria
              </span>
              <span className="studio-version" title="Versione installata">
                v{typeof __APP_VERSION__ === 'undefined' ? '' : __APP_VERSION__}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Navigation between Curriculum & Free Sandbox */}
        <nav aria-label="Modalità" className="studio-nav bg-indigo-50 p-1 rounded-2xl border border-indigo-200">
          <button
            onClick={openHome}
            aria-pressed={appMode === 'home' && homeSection === 'main'}
            className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
              appMode === 'home' && homeSection === 'main'
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="nav-long">Menu principale</span><span className="nav-short">Menu</span>
          </button>

          <button
            onClick={openLearningMenu}
            aria-pressed={appMode === 'curriculum' || (appMode === 'home' && homeSection === 'learn')}
            className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
              appMode === 'curriculum' || (appMode === 'home' && homeSection === 'learn')
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span className="nav-long">Apprendimento</span><span className="nav-short">Impara</span>
          </button>

          <button
            onClick={() => openPieces()}
            aria-pressed={appMode === 'pieces'}
            className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
              appMode === 'pieces'
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ListMusic className="w-4 h-4" />
            <span className="nav-long">Brani completi</span><span className="nav-short">Brani</span>
          </button>

          <button
            onClick={() => {
              setAppMode('sandbox');
              setHomeSection('main');
              setShowLevelSelector(false);
            }}
            aria-pressed={appMode === 'sandbox'}
            className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
              appMode === 'sandbox'
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="nav-long">Laboratorio Libero</span><span className="nav-short">Laboratorio</span>
          </button>
        </nav>

        {/* Right Tools: Settings, Instrumentarium modal & Progress summary */}
        <div className="studio-actions">
          <button
            onClick={() => setShowSettingsModal(true)}
            aria-label="Impostazioni"
            className="btn-playful px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black flex items-center gap-1.5 border border-amber-300"
            title="Impostazioni, Accessibilità (Caratteri LIM, Tolleranza, MIDI)"
          >
            <SettingsIcon className="w-4 h-4 text-amber-800" />
            <span className="studio-action-label">Impostazioni</span>
          </button>

          <button
            onClick={() => setShowInstrumentarium(true)}
            aria-label="Area strumentario: pad, xilofono o tastiera e metronomo"
            title="Area strumentario: pad, xilofono o tastiera e metronomo (2/4, 3/4, 4/4, 6/8)"
            className="btn-playful px-3 py-1.5 bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs font-black flex items-center gap-1.5 border border-sky-300"
          >
            <Volume2 className="w-4 h-4 text-sky-700" />
            <span className="studio-action-label">Strumentario</span>
          </button>

          <button
            onClick={() => window.print()}
            aria-label="Stampa la partitura"
            title="Stampa la partitura corrente"
            className="btn-playful px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-black flex items-center gap-1.5 border border-slate-300"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            <span className="studio-action-label">Stampa</span>
          </button>

          {midiDevices.length > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300"
              title={`Tastiera MIDI collegata: ${midiDevices[0].name}`}>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              MIDI: {midiDevices[0].name}
            </span>
          )}

          <button
            onClick={() => openLessons()}
            aria-label={`Elenco livelli, ${stats.completedLevels} di 88 completati`}
            title="Elenco livelli"
            className="btn-playful px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black flex items-center gap-1.5 border border-amber-300"
          >
            <Award className="w-4 h-4 text-amber-600" />
            <span className="studio-action-label">{stats.completedLevels}/88</span>
          </button>

          <button
            onClick={() => setShowBadgesModal(true)}
            aria-label="Distintivi"
            title="Distintivi guadagnati"
            className="btn-playful px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black flex items-center gap-1.5 border border-amber-300"
          >
            <Trophy className="w-4 h-4 text-amber-600" />
            <span className="studio-action-label">Distintivi · ★ {stats.totalStarsEarned}</span>
          </button>

          <button
            onClick={openStudio}
            aria-label="Studio audio"
            title="Registra più tracce, modifica i clip ed esporta il mix"
            className="btn-playful px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-900 text-xs font-black flex items-center gap-1.5 border border-rose-300"
          >
            <Mic className="w-4 h-4 text-rose-700" />
            <span className="studio-action-label">Studio</span>
          </button>
        </div>
      </header>

      {/* ----------------- SUB-NAVBAR FOR CURRICULUM LEVEL CONTROLS ----------------- */}
      {appMode === 'curriculum' && (
        <div className="studio-lesson-nav bg-amber-50/90 border-b border-amber-200">
          {/* Level Switcher (Prev / Level Title / Next) */}
          <div className="studio-level-switch">
            <button
              onClick={handlePrevLevel}
              disabled={!hasPrev}
              className={`p-1.5 rounded-xl border transition-all ${
                hasPrev
                  ? 'bg-white hover:bg-amber-100 text-slate-700 border-amber-200'
                  : 'opacity-40 cursor-not-allowed text-slate-300 border-transparent'
              }`}
              title="Livello precedente"
              aria-label="Livello precedente"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => openLessons()}
              className="studio-level-picker flex items-center gap-2 bg-white hover:bg-amber-100 rounded-xl border border-amber-200 text-xs font-black transition-colors"
            >
              <span
                className={`px-1.5 py-0.5 rounded text-[11px] ${
                  currentLevel.section === 'rhythm'
                    ? 'bg-sky-100 text-sky-800'
                    : 'bg-purple-100 text-purple-800'
                }`}
              >
                {currentLevel.id}
              </span>
              <span className="text-slate-800">{currentLevel.title}</span>
              <span className="text-slate-400">▾</span>
            </button>

            <button
              onClick={handleNextLevel}
              disabled={!hasNext}
              className={`px-3 py-1 rounded-xl border transition-all flex items-center gap-1.5 font-black text-xs ${
                hasNext
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'opacity-40 cursor-not-allowed text-slate-300 border-transparent bg-slate-100'
              }`}
              title={nextUnlocked ? 'Passa al prossimo livello' : 'Salta al prossimo livello: riceverai un avviso'}
              aria-label="Prossimo livello"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Level Sub-Mode Tabs (Editor vs Rhythm Tap vs Dictation) */}
          <nav className="studio-activities" aria-label="Attività del livello">
            {currentLevel.type !== 'dictation' && <button
              onClick={() => setSubMode('editor')}
              aria-pressed={subMode === 'editor'}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                subMode === 'editor'
                  ? 'bg-white text-amber-900 border border-amber-300 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Partitura</span>
            </button>}

            {currentLevel.type === 'tap' && <button
              onClick={() => setSubMode('tap')}
              aria-pressed={subMode === 'tap'}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                subMode === 'tap'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span className="nav-long">{currentLevel.section === 'melody' ? 'Esegui la Melodia' : 'Esegui il Ritmo'}</span><span className="nav-short">Esegui</span>
            </button>}

            {currentLevel.type === 'dictation' && (
              <button
                onClick={() => setSubMode('dictation')}
                aria-pressed={subMode === 'dictation'}
                className={`px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  subMode === 'dictation'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span>Dettato</span>
              </button>
            )}
          </nav>
        </div>
        )}

        {appMode === 'curriculum' && !showLevelSelector && (
          <div className="lesson-toolbar" aria-label="Modalità di lavoro">
            <span className="lesson-source-kind">{currentLevel.sourceKind}</span>
            <button type="button" className="lesson-performance" onClick={()=>openPhrase(songFor(baseLevel),baseLevel.bpm)}>Prova il brano</button>
            {suggestedConcert && <button type="button" className="lesson-performance"
              onClick={() => openPieces(suggestedConcert)}>
              Concerto · Canta il brano intero
            </button>}
            {currentLevel.section === 'rhythm' && <label>
              Esecuzione
              <select value={rhythmMode} onChange={event => {
                audioEngine.stopPlayback();
                setRhythmMode(event.target.value);
              }}>
                <option value="body">Body Percussion</option>
                <option value="orff">Strumentario Orff</option>
              </select>
            </label>}
            <label>
              <input type="checkbox" checked={classMode} onChange={event => {
                audioEngine.stopPlayback();
                setClassMode(event.target.checked);
              }} />
              Tutta la Classe
            </label>
            {classMode && <button type="button" className="lesson-teacher" onClick={handleTeacherPass}>
              Segna come svolto con la classe
            </button>}
            {hasNext && <button type="button" className="lesson-skip" onClick={handleNextLevel}
              title={nextUnlocked ? 'Vai alla prossima lezione' : 'Salta la lezione: riceverai un avviso, poi potrai svolgerla'}>
              Salta lezione <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>}
            {teacherMessage && <span role="status">{teacherMessage}</span>}
          </div>
        )}
      {/* ----------------- MAIN VIEWPORT ----------------- */}
      <main className="studio-main" key={`${appMode}:${homeSection}:${showLevelSelector}:${levelSelectorTab}:${levelSelectorArea}:${currentLevelId}:${subMode}`}>
        {showLevelSelector ? (
          <LevelSelector
            key={`selector-${levelSelectorTab || 'current'}-${levelSelectorArea ?? 'all'}`}
            currentLevelId={currentLevelId}
            initialTab={levelSelectorTab}
            initialArea={levelSelectorArea}
            onSelectLevel={requestLevelOpen}
            onClose={() => {
              setShowLevelSelector(false);
              setLevelSelectorTab(null);
              setLevelSelectorArea(null);
            }}
          />
        ) : appMode === 'phrase' ? (
          <PhrasePath initial={phrase} concert={openPieces} studio={openStudio} classMode={classMode} instruments={setShowInstrumentarium}/>
        ) : appMode === 'home' ? (
          <HomeMenu
            onPhrase={openPhrase} recordingBusy={recordingBusy}
            section={homeSection}
            onSectionChange={setHomeSection}
            currentLevelId={currentLevelId}
            stats={stats}
            showResume={hasChosenLevel || (stats.completedLevels || 0) > 0}
            onOpenLessons={openLessons}
            onOpenLesson={requestLevelOpen}
            onMissionComplete={handleLevelComplete}
            classMode={classMode}
            onResume={() => openLevel(currentLevelId)}
            onOpenPieces={() => openPieces()} onConcert={openPieces}
            onOpenSandbox={() => { setAppMode('sandbox'); setHomeSection('main'); }}
            onOpenStudio={openStudio}
            onOpenInstrumentarium={() => setShowInstrumentarium(true)}
            onOpenBadges={() => setShowBadgesModal(true)}
            onOpenSettings={() => setShowSettingsModal(true)}
          />
        ) : appMode === 'pieces' ? (
          <PiecesHub key={concertId} initialConcert={concertId} onPhrase={openPhrase}/>
        ) : appMode === 'sandbox' ? (
          // Free sandbox DAW mode (supports both Rhythmic Tablature and Melodic notation)
          <>{draftError&&<p role="alert">Bozza temporanea: spazio insufficiente. Esporta una copia.</p>}<GridEditor
            key="sandbox"
            initialNotes={sandboxNotes}
            levelConfig={SANDBOX}
            onNotesChange={setSandboxNotes}
            sandboxConfig={sandboxConfig}
            onSandboxConfigChange={setSandboxConfig}
          /></>
        ) : subMode === 'tap' ? (
          // Rhythm Tap Game mode
          <RhythmTapGame
            key={`${currentLevel.id}-${rhythmMode}-${classMode}`}
            level={currentLevel}
            classMode={classMode}
            onComplete={(res) => {
              handleLevelComplete({ ...res, autoAdvance: false });
            }}
            onNextLevel={hasNext ? handleNextLevel : null}
          />
        ) : subMode === 'dictation' ? (
          // Ear training Dictation game mode
          <DictationGame
            key={`${currentLevel.id}-${rhythmMode}-${classMode}`}
            level={currentLevel}
            classMode={classMode}
            onComplete={(res) => {
              handleLevelComplete({ ...res, autoAdvance: false });
            }}
            onNextLevel={hasNext ? handleNextLevel : null}
            onBack={() => setSubMode('editor')}
          />
        ) : (
          // Default Workspace Editor mode
          <GridEditor
            key={`${currentLevel.id}-${rhythmMode}-${classMode}`}
            initialNotes={editorNotes}
            levelConfig={currentLevel}
            classMode={classMode}
            onNotesChange={(newNotes) => setUserScoreNotes(newNotes)}
            onWrittenComplete={notes => {
              if (classMode) return;
              levelManager.recordLevelCompletion(currentLevel.id, { stars: 0, accuracy: 0, savedNotes: notes });
              setStats(levelManager.getOverallStatistics());
            }}
            onNextLevel={hasNext ? handleNextLevel : null}
          />
        )}
      </main>

      {/* Orff & Body Percussion Modal */}
      <InstrumentariumModal
        isOpen={!!showInstrumentarium}
        practice={typeof showInstrumentarium==='object'?showInstrumentarium:null}
        onClose={() => setShowInstrumentarium(false)}
      />

      {/* Settings & Accessibility Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        onCheckUpdates={() => {
          setShowSettingsModal(false);
          setUpdateMode('manual');
        }}
      />

      {/* Aggiornamento automatico (solo versione impacchettata) */}
      {updateMode && (
        <UpdateModal manual={updateMode === 'manual'} onClose={closeUpdate} />
      )}

      <BadgesModal isOpen={showBadgesModal} onClose={() => setShowBadgesModal(false)} earned={badgesManager.state.earned} />
      {!showRecordingPanel && <FloatingMixer onBusy={setRecordingBusy} openStudio={openStudio} />}
      <AudioStudio isOpen={showRecordingPanel} onClose={() => setShowRecordingPanel(false)} />
      {skipWarning && (
        <LessonSkipWarning
          level={levelManager.getLevelById(skipWarning.id)}
          onConfirm={() => openLevel(skipWarning.id)}
          onCancel={() => setSkipWarning(null)}
        />
      )}
      <OfflineBadge />
    </div>
  );
}
