import React, { useState, useEffect, useMemo } from 'react';
import {
  Music,
  Activity,
  Layers,
  Award,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Mic2,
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
  Trophy
} from 'lucide-react';
import GridEditor from './components/GridEditor';
import RhythmTapGame from './components/RhythmTapGame';
import DictationGame from './components/DictationGame';
import LevelSelector from './components/LevelSelector';
import KaraokePerformance from './components/KaraokePerformance';
import PiecesHub from './components/PiecesHub';
import InstrumentariumModal from './components/InstrumentariumModal';
import OfflineBadge from './components/OfflineBadge';
import SettingsModal from './components/SettingsModal';
import BadgesModal from './components/BadgesModal';
import RecordingPanel from './components/RecordingPanel';
import { badgesManager } from './engine/Badges';
import UpdateModal from './components/UpdateModal';
import { levelManager } from './engine/LevelManager';
import { settingsManager } from './engine/SettingsManager';
import { audioEngine } from './engine/AudioEngine';
import { midiManager } from './engine/MidiManager';
import { ALL_LEVELS } from './data/curriculum';
import { arrangementNotes, levelArrangement } from './data/repertoireLessons';
import { PERFORMANCE_BREAKS } from './data/performances';

const SANDBOX = { id: 'SANDBOX', isSandbox: true, bpm: 90, accidentalsEnabled: true };

export default function App() {
  const [currentLevelId, setCurrentLevelId] = useState('R1');
  const [appMode, setAppMode] = useState('curriculum');
  const [performanceId, setPerformanceId] = useState('twinkle');
  const [subMode, setSubMode] = useState('editor'); // 'editor' | 'tap' | 'dictation'
  const [showLevelSelector, setShowLevelSelector] = useState(false);
  const [showInstrumentarium, setShowInstrumentarium] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showBadgesModal, setShowBadgesModal] = useState(false);
  const [showRecordingPanel, setShowRecordingPanel] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [userScoreNotes, setUserScoreNotes] = useState([]);
  const [sandboxNotes, setSandboxNotes] = useState([]);
  const [sandboxConfig, setSandboxConfig] = useState(null);
  const [classMode, setClassMode] = useState(false);
  const [rhythmMode, setRhythmMode] = useState('body');
  const [teacherMessage, setTeacherMessage] = useState('');
  const [stats, setStats] = useState(levelManager.getOverallStatistics());
  const [midiDevices, setMidiDevices] = useState(midiManager.getConnectedDevices());

  useEffect(() => {
    const unsubMidiStatus = midiManager.onStatusChange((devices) => setMidiDevices(devices));
    const unsubscribe = midiManager.onEvent(event => audioEngine.playMidiKey(event));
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

  // Listen to settings updates
  useEffect(() => {
    const unsub = settingsManager.subscribe(() => {
      setStats(levelManager.getOverallStatistics());
    });
    return unsub;
  }, []);

  // Avvia il controllo aggiornamenti (solo nella versione impacchettata).
  useEffect(() => {
    const api = window.ritmoLabAPI;
    if (api && api.updates) {
      setShowUpdateModal(true);
    }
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

  const handleNextLevel = () => {
    audioEngine.stopPlayback();
    const currentIdx = ALL_LEVELS.findIndex(l => l.id === currentLevelId);
    if (currentIdx < ALL_LEVELS.length - 1) {
      const nextId = ALL_LEVELS[currentIdx + 1].id;
      if (levelManager.getLevelStatus(nextId).unlocked) setCurrentLevelId(nextId);
    }
  };

  const handlePrevLevel = () => {
    audioEngine.stopPlayback();
    const currentIdx = ALL_LEVELS.findIndex(l => l.id === currentLevelId);
    if (currentIdx > 0) {
      const prevId = ALL_LEVELS[currentIdx - 1].id;
      setCurrentLevelId(prevId);
    }
  };

  const handleLevelComplete = ({ levelId, stars, accuracy, perfect = false, autoAdvance = true }) => {
    if (classMode) return;
    levelManager.recordLevelCompletion(levelId, { stars, accuracy, savedNotes: userScoreNotes });
    setStats(levelManager.getOverallStatistics());
    try {
      badgesManager.evaluate({
        completedLevels: levelManager.getOverallStatistics().completedLevels,
        maxStarsInLevel: stars,
        perfect,
      });
    } catch (e) { console.warn('badge eval failed', e); }
    if (autoAdvance) {
      handleNextLevel();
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
  const suggestedPerformance = PERFORMANCE_BREAKS[currentLevelId];
  const openPerformance = (id = performanceId) => {
    setPerformanceId(id);
    setShowLevelSelector(false);
    setAppMode('performance');
  };

  return (
    <div className="studio-shell select-none">
      {/* ----------------- TOP GLOBAL NAVBAR ----------------- */}
      <header className="studio-header">
        {/* Brand Logo & Name */}
        <div className="studio-identity flex items-center gap-2">
          <div className="studio-logo rounded-xl bg-gradient-to-tr from-amber-400 to-rose-400 grid place-items-center text-white text-xl font-black">
            𝄢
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
            onClick={() => {
              setAppMode('curriculum');
              setShowLevelSelector(false);
            }}
            aria-pressed={appMode === 'curriculum'}
            className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
              appMode === 'curriculum'
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span className="nav-long">Apprendimento</span><span className="nav-short">Impara</span>
          </button>

          <button
            onClick={() => {
              setAppMode('pieces');
              setShowLevelSelector(false);
            }}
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
            onClick={() => openPerformance()}
            aria-pressed={appMode === 'performance'}
            className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
              appMode === 'performance'
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Mic2 className="w-4 h-4" />
            <span className="nav-long">Performance · Karaoke</span><span className="nav-short">Karaoke</span>
          </button>

          <button
            onClick={() => {
              setAppMode('sandbox');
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
            onClick={() => setShowLevelSelector(true)}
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
            <span className="studio-action-label">Distintivi</span>
          </button>

          <button
            onClick={() => setShowRecordingPanel(true)}
            aria-label="Registrazioni"
            title="Registra e ascolta le tue esecuzioni"
            className="btn-playful px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-900 text-xs font-black flex items-center gap-1.5 border border-rose-300"
          >
            <Mic className="w-4 h-4 text-rose-700" />
            <span className="studio-action-label">Registra</span>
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
              onClick={() => setShowLevelSelector(true)}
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
              disabled={!nextUnlocked || classMode}
              className={`px-3 py-1 rounded-xl border transition-all flex items-center gap-1.5 font-black text-xs ${
                nextUnlocked && !classMode
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'opacity-40 cursor-not-allowed text-slate-300 border-transparent bg-slate-100'
              }`}
              title="Passa al prossimo livello"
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
            {suggestedPerformance && <button type="button" className="lesson-performance"
              onClick={() => openPerformance(suggestedPerformance)}>
              Pausa karaoke · Canta il brano intero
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
            {teacherMessage && <span role="status">{teacherMessage}</span>}
          </div>
        )}
      {/* ----------------- MAIN VIEWPORT ----------------- */}
      <main className="studio-main" key={`${appMode}:${showLevelSelector}:${currentLevelId}:${subMode}`}>
        {showLevelSelector ? (
          <LevelSelector
            currentLevelId={currentLevelId}
             onSelectLevel={(id) => {
               setCurrentLevelId(id);
               setAppMode('curriculum');
               setShowLevelSelector(false);
            }}
            onClose={() => setShowLevelSelector(false)}
          />
        ) : appMode === 'pieces' ? (
          <PiecesHub />
        ) : appMode === 'performance' ? (
          <KaraokePerformance key={performanceId} songId={performanceId} onSongChange={setPerformanceId} />
        ) : appMode === 'sandbox' ? (
          // Free sandbox DAW mode (supports both Rhythmic Tablature and Melodic notation)
          <GridEditor
            key="sandbox"
            initialNotes={sandboxNotes}
            levelConfig={SANDBOX}
            onNotesChange={setSandboxNotes}
            sandboxConfig={sandboxConfig}
            onSandboxConfigChange={setSandboxConfig}
          />
        ) : subMode === 'tap' ? (
          // Rhythm Tap Game mode
          <RhythmTapGame
            key={`${currentLevel.id}-${rhythmMode}-${classMode}`}
            level={currentLevel}
            classMode={classMode}
            onComplete={(res) => {
              handleLevelComplete({ ...res, autoAdvance: false });
            }}
            onNextLevel={hasNext && !classMode ? handleNextLevel : null}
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
            onNextLevel={hasNext && !classMode ? handleNextLevel : null}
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
            onNextLevel={nextUnlocked && !classMode ? handleNextLevel : null}
          />
        )}
      </main>

      {/* Orff & Body Percussion Modal */}
      <InstrumentariumModal
        isOpen={showInstrumentarium}
        onClose={() => setShowInstrumentarium(false)}
      />

      {/* Settings & Accessibility Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      {/* Aggiornamento automatico (solo versione impacchettata) */}
      {showUpdateModal && (
        <UpdateModal onClose={() => setShowUpdateModal(false)} />
      )}

      <BadgesModal isOpen={showBadgesModal} onClose={() => setShowBadgesModal(false)} earned={badgesManager.state.earned} />
      <RecordingPanel isOpen={showRecordingPanel} onClose={() => setShowRecordingPanel(false)} />
      <OfflineBadge />
    </div>
  );
}
