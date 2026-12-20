import React, { useEffect, useState } from 'react';
import {
  Star,
  Lock,
  CheckCircle,
  Trophy,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  Music,
  Activity
} from 'lucide-react';
import { levelManager } from '../engine/LevelManager';
import MusicWorld from './MusicWorld';
import { CONCERT_BREAKS } from '../data/concertLyrics';
import { areaLabel, areaShortTitle } from '../data/learningPaths';

export default function LevelSelector({
  currentLevelId,
  onSelectLevel,
  onClose = null,
  initialTab = null,
  initialArea = null,
}) {
  const [activeTab, setActiveTab] = useState(() =>
    initialTab || (currentLevelId?.startsWith('M') ? 'melody' : 'rhythm'));
  const [selectedArea, setSelectedArea] = useState(initialArea ?? null);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');

  // The main menu can deep-link to a pathway and area.
  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
    setSelectedArea(initialArea ?? null);
  }, [initialTab, initialArea]);

  const rhythmicLevels = levelManager.getRhythmicLevels();
  const melodicLevels = levelManager.getMelodicLevels();
  const stats = levelManager.getOverallStatistics();

  const currentList = activeTab === 'rhythm' ? rhythmicLevels : melodicLevels;

  // Group levels by areaNumber
  const groupedAreas = React.useMemo(() => {
    const map = new Map();
    currentList.forEach(lvl => {
      const key = `${lvl.areaNumber}_${lvl.areaTitle}`;
      if (!map.has(key)) {
        map.set(key, {
          areaNumber: lvl.areaNumber,
          areaTitle: lvl.areaTitle,
          levels: []
        });
      }
      map.get(key).levels.push(lvl);
    });
    return Array.from(map.values());
  }, [currentList]);
  const activeArea = groupedAreas.find(area => area.areaNumber === selectedArea)
    || groupedAreas.find(area => area.levels.some(level => level.id === currentLevelId))
    || groupedAreas[0];

  const handleExport = () => {
    const jsonStr = levelManager.exportDataAsJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ritmolab_progress_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!importJsonText.trim()) return;
    const preview = levelManager.previewBackup(importJsonText);
    if (!preview) {
      alert('Copia non valida. I dati attuali sono ancora disponibili.');
      return;
    }
    if (!confirm(`La copia contiene ${preview.levels} risultati e ${preview.projects} partiture. Vuoi sostituire i progressi e i progetti attuali?`)) return;
    const ok = levelManager.importDataFromJSON(importJsonText);
    if (ok) {
      alert('Progressi importati con successo!');
      setShowTeacherModal(false);
      setImportJsonText('');
    } else {
      alert('Impossibile salvare la copia. I dati attuali sono ancora disponibili.');
    }
  };

  return (
    <div className="studio-panel level-panel flex flex-col select-none">
      {/* Top Header & Global Stats */}
      <div className="level-panel-section bg-white border-b border-amber-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          {onClose && (
            <button type="button" className="home-back mb-1" onClick={onClose}>
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Menu principale
            </button>
          )}
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-800 tracking-tight"><MusicWorld world={activeTab==='melody'?1:2} stars={stats.totalStarsEarned}/> Apprendimento</h1>
            <span className="text-xs font-black bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
              88 Livelli Totali
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Scegli una missione, conquista stelle e scopri i concerti lungo il percorso.
          </p>
        </div>

        {/* Stats Pill */}
        <div className="flex flex-wrap items-center gap-2 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200">
          <div className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold text-slate-600">Completati:</span>
            <span className="text-sm font-black text-amber-900">{stats.completedLevels}/88</span>
          </div>

          <div className="h-4 w-[1px] bg-amber-200" />

          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span className="text-xs font-bold text-slate-600">Stelle:</span>
            <span className="text-sm font-black text-amber-900">{stats.totalStarsEarned}</span>
          </div>

          <div className="h-4 w-[1px] bg-amber-200" />

          <button
            onClick={() => setShowTeacherModal(true)}
            className="text-xs font-bold text-purple-700 hover:text-purple-900 underline"
          >
            Strumenti Docente
          </button>
        </div>
      </div>

      {/* Tabs: Ritmo (48) vs Melodia (40) */}
      <div className="level-panel-section flex flex-wrap items-center bg-white/70 border-b border-amber-200 gap-1">
        <button
          onClick={() => { setActiveTab('rhythm'); setSelectedArea(null); }}
          aria-pressed={activeTab === 'rhythm'}
          className={`pb-3 px-4 font-black text-sm flex items-center gap-2 border-b-4 transition-all ${
            activeTab === 'rhythm'
              ? 'border-sky-500 text-sky-900'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Parte A: Ritmo & Body Percussion</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">48</span>
        </button>

        <button
          onClick={() => { setActiveTab('melody'); setSelectedArea(null); }}
          aria-pressed={activeTab === 'melody'}
          className={`pb-3 px-4 font-black text-sm flex items-center gap-2 border-b-4 transition-all ${
            activeTab === 'melody'
              ? 'border-purple-500 text-purple-900'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Music className="w-4 h-4" />
          <span>Parte B: Melodia & Solmisazione</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">40</span>
        </button>
      </div>

      {/* Level List / Grouped Areas */}
      <div className="level-panel-section level-list flex-1">
        <label className="level-area-picker">
          <span>Area didattica</span>
          <select value={activeArea?.areaNumber ?? ''} onChange={event => setSelectedArea(
            groupedAreas.find(area => String(area.areaNumber) === event.target.value)?.areaNumber)}>
            {groupedAreas.map(area => <option key={area.areaNumber} value={area.areaNumber}>
              {areaLabel(area)} · {areaShortTitle(area.areaTitle)}
            </option>)}
          </select>
        </label>
        <p className="level-skip-note">
          Le lezioni con il lucchetto si possono aprire comunque: mostreremo solo
          un avviso e potrai svolgere e completare l’attività.
        </p>
        {(activeArea ? [activeArea] : []).map((group) => {
          const completed = group.levels.filter(level => levelManager.getLevelStatus(level.id).completed).length;
          return (
          <div key={group.areaNumber} className="space-y-3">
            <div className="level-area-progress">
              <h3>{areaLabel(group)} · {areaShortTitle(group.areaTitle)}</h3>
              <progress aria-label={`Missioni completate: ${group.areaTitle}`}
                max={group.levels.length} value={completed} />
              <p>{completed} di {group.levels.length} missioni completate</p>
            </div>

            {/* Grid of Level Cards */}
            <div className="level-card-grid">
              {group.levels.map((lvl) => {
                const status = levelManager.getLevelStatus(lvl.id);
                const isCurrent = currentLevelId === lvl.id;
                const isUnlocked = status.unlocked;

                return (
                  <button type="button"
                    key={lvl.id}
                    onClick={() => onSelectLevel(lvl.id)}
                    aria-current={isCurrent ? 'step' : undefined}
                    title={isUnlocked ? `Apri ${lvl.title}` : 'Lezione bloccata: puoi aprirla comunque'}
                    className={`card-playful level-card text-left flex flex-col justify-between cursor-pointer hover:border-amber-300 ${
                      isCurrent
                         ? 'ring-2 ring-amber-400 border-amber-400 bg-amber-50/50'
                        : !isUnlocked
                         ? 'bg-slate-50'
                        : ''
                    }`}
                  >
                    <div>
                      {/* Top row: ID badge & Stars */}
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`text-xs font-black px-2 py-0.5 rounded-lg ${
                            lvl.section === 'rhythm'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {lvl.id}
                        </span>

                        {isUnlocked ? (
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((starIdx) => (
                              <Star
                                key={starIdx}
                                className={`w-3.5 h-3.5 ${
                                  starIdx <= status.stars
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-200 fill-slate-100'
                                }`}
                              />
                            ))}
                          </div>
                        ) : (
                          <span className="level-lock-note">
                            <Lock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            apri comunque
                          </span>
                        )}
                      </div>

                      {/* Title & Description */}
                      <h4 className="text-sm font-black text-slate-800">{lvl.title}</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-snug">
                        {lvl.description}
                      </p>
                      {CONCERT_BREAKS[lvl.id] && <p className="text-xs font-bold text-violet-800 mt-2">Concerto</p>}
                    </div>

                    {/* Bottom Status */}
                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-400">
                        {!isUnlocked
                          ? '🔓 Saltabile con avviso'
                          : lvl.type === 'tap'
                            ? lvl.section === 'melody' ? 'Suona la melodia' : 'Esegui il ritmo'
                            : lvl.type === 'dictation'
                              ? '👂 Dettato'
                              : lvl.type === 'compose'
                                ? '✨ Composizione'
                                : '🧩 Costruzione'}
                      </span>

                      {status.completed && (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          <span>{status.stars}/3 stelle · {status.accuracy}%</span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          );
        })}
      </div>

      {/* Teacher / Administration Modal */}
      {showTeacherModal && (
        <div className="studio-overlay fixed inset-0 bg-black/40 backdrop-blur-sm z-50">
          <div className="studio-dialog bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-2 border-amber-200">
            <h3 className="text-lg font-black text-slate-800 mb-2">Strumenti Docente & Salvataggio</h3>
            <p className="text-xs text-slate-600 mb-4">
              La copia comprende i risultati del percorso e le partiture salvate nel laboratorio. Le parti di Brani, le registrazioni e le preferenze non sono incluse.
            </p>

            <div className="space-y-3 mb-6">
              <button
                onClick={() => {
                  levelManager.unlockAllLevelsForTesting();
                  alert('Tutti gli 88 livelli sono stati sbloccati!');
                  setShowTeacherModal(false);
                }}
                className="btn-playful w-full py-2.5 bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Sblocca Tutti i Livelli (Modalità Test)</span>
              </button>

              <button
                onClick={handleExport}
                className="btn-playful w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Esporta Progressi in JSON</span>
              </button>

              <div className="pt-2">
                <span className="text-xs font-bold text-slate-600 mb-1 block">Importa da JSON:</span>
                <textarea
                  value={importJsonText}
                  onChange={(e) => setImportJsonText(e.target.value)}
                  placeholder="Incolla qui il JSON dei progressi..."
                  rows={3}
                  className="w-full text-xs p-2 border border-slate-300 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
                <button
                  onClick={handleImport}
                  className="btn-playful mt-1.5 w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-2"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Carica Progressi</span>
                </button>
              </div>

              <button
                onClick={() => {
                  if (confirm('Sei sicuro di voler azzerare tutti i progressi?')) {
                    levelManager.resetProgress();
                    setShowTeacherModal(false);
                  }
                }}
                className="btn-playful w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center gap-2 border border-rose-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Azzera Tutti i Progressi</span>
              </button>
            </div>

            <button
              onClick={() => setShowTeacherModal(false)}
              className="w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Chiudi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
