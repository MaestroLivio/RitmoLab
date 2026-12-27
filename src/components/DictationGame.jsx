import React, { useEffect, useState } from 'react';
import { Volume2, Play, CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioEngine } from '../engine/AudioEngine';
import RepertoireCard from './RepertoireCard';
import TempoControl from './TempoControl';
import MusicWorld from './MusicWorld';
import { usePadSettings } from './PadSettings';
import { createFeedback } from '../gym/feedback';

export default function DictationGame({
  level,
  onComplete = null,
  onNextLevel = null,
  onBack = null,
  classMode = false,
}) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const padOptions=usePadSettings();
  const pulse=React.useMemo(()=>createFeedback(padOptions),[padOptions]);
  const [tempo,setTempo]=useState(level.bpm||80);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [evaluated, setEvaluated] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [progress, setProgress] = useState(0);
  const [audioError, setAudioError] = useState(false);
  const options = level.options || [];
  const [offset, setOffset] = useState(() => Math.floor(Math.random() * options.length));
  const orderedOptions = [...options.slice(offset), ...options.slice(0, offset)];
  useEffect(() => () => audioEngine.stopPlayback(), [level.id]);

  const handleListen = () => {
    if (isPlayingAudio) {
      audioEngine.stopPlayback();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    setAudioError(false);
    setProgress(0);
    audioEngine.setBpm(tempo);
    const score = {
      bpm: tempo,
      totalSteps: level.totalSteps || 16,
      timeSignature: level.timeSignature,
      countIn: true,
      playMetronome: true,
      tracks: [
        {
          notes: level.targetNotes || [],
        },
        ...(level.targetNotesTrack2 ? [{ notes: level.targetNotesTrack2 }] : []),
      ]
    };

    audioEngine.startScorePlayback(
      score,
      ({ position }) => setProgress(position),
      () => setIsPlayingAudio(false),
      () => setAudioError(true)
    );
  };

  const handleSelectOption = (opt) => {
    if (evaluated) return;
    setSelectedOptionId(opt.id);
  };

  const handleVerify = () => {
    if (!selectedOptionId) return;
    if (isPlayingAudio) {
      audioEngine.stopPlayback();
      setIsPlayingAudio(false);
    }
    const chosen = level.options?.find(o => o.id === selectedOptionId);
    const correct = chosen?.isCorrect;
    setIsCorrect(correct);
    setEvaluated(true);

    if (classMode) return;
    if (correct) {
      audioEngine.playSuccessFanfare();
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 }, disableForReducedMotion: true });
      if (onComplete) {
        onComplete({ levelId: level.id, stars: 3, accuracy: 100 });
      }
    } else {
      audioEngine.playFeedbackSound('missed');
    }
  };

  const handleRetry = () => {
    setOffset(value => options.length ? (value + 1) % options.length : 0);
    setSelectedOptionId(null);
    setEvaluated(false);
    setIsCorrect(false);
  };

  return (
    <div className="studio-panel exercise-panel flex flex-col select-none" data-midi-exercise={!evaluated}>
      {/* Header */}
      <div className="exercise-header">
        <div>
          <span className="text-xs font-black text-purple-800 uppercase tracking-wider bg-purple-100 px-2.5 py-1 rounded-full">
            Dettato e Ascolto Musicale
          </span>
          <h2 className="text-2xl font-black text-slate-800 mt-1"><MusicWorld stars={isCorrect?3:0}/> {level.title}</h2>
          <p className="text-xs text-slate-600 mt-0.5">{level.description}</p>
        </div>

        {onBack && (
          <button
            onClick={onBack}
            className="btn-playful px-4 py-2 bg-white text-slate-700 border border-amber-200 text-xs hover:bg-amber-50"
          >
            Torna all'Editor
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="exercise-body flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full">
        <TempoControl tempo={tempo} baseBpm={level.bpm||80} onChange={setTempo} disabled={isPlayingAudio}/>
        <RepertoireCard level={{...level,bpm:tempo}} showScore={false} />
        {/* Didactic Explanation Box */}
        <div className="w-full bg-white/90 p-4 rounded-2xl border border-purple-200 shadow-playful-sm mb-5 text-xs space-y-1.5">
          <div>
            <span className="font-black text-purple-900 block">🎯 Obiettivo dell'Esercizio:</span>
            <span className="text-slate-700 font-medium">
              {level.explanation?.goal || level.description}
            </span>
          </div>
          {level.explanation?.hint && (
            <div>
              <span className="font-black text-purple-900 block">💡 Suggerimento d'Ascolto:</span>
              <span className="text-slate-700 font-medium">
                {level.explanation.hint}
              </span>
            </div>
          )}
        </div>

        {/* Audio Player Button */}
        <div className="mb-6 text-center">
          <button
            onClick={handleListen}
            className={`btn-playful px-8 py-5 rounded-3xl text-white text-lg font-black flex items-center gap-3 shadow-playful mx-auto ${
              isPlayingAudio
                ? 'bg-indigo-800'
                : 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 shadow-purple-200'
            }`}
          >
            <Volume2 className="w-7 h-7" />
            <span>{isPlayingAudio ? 'Interrompi ascolto' : 'Ascolta il dettato'}</span>
          </button>
          <progress className="lesson-progress mt-3" aria-label="Avanzamento ascolto" value={progress} max={level.totalSteps || 16} />
          {audioError && <p role="alert">Audio non disponibile. Prova a riavviare RitmoLab.</p>}
          <span className="text-xs text-slate-500 font-semibold block mt-2">
            Puoi ascoltare quante volte vuoi prima di rispondere!
          </span>
        </div>

        {/* Multiple Choice Options */}
        <div className="dictation-options w-full mb-4">
          {orderedOptions.map((opt) => {
            const isSelected = selectedOptionId === opt.id;
            let borderStyle = 'border-amber-200 bg-white hover:border-purple-300';

            if (evaluated) {
              if (opt.isCorrect) {
                borderStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900';
              } else if (isSelected && !classMode) {
                borderStyle = 'border-rose-400 bg-rose-50 text-rose-900';
              }
            } else if (isSelected) {
              borderStyle = 'border-purple-500 bg-purple-50 text-purple-950 ring-2 ring-purple-300';
            }

            return (
              <button type="button"
                key={opt.id}
                data-pad-effect={padOptions.visual}
                onPointerDown={e=>{if(e.button===0&&!evaluated)pulse('press');}}
                onClick={() => handleSelectOption(opt)}
                aria-pressed={isSelected}
                disabled={evaluated}
                className={`w-full text-left p-4 rounded-2xl border-2 cursor-pointer flex items-center justify-between shadow-playful-sm ${borderStyle}`}
              >
                <span className="text-sm font-black">{opt.label}</span>
                {evaluated && opt.isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                )}
                {evaluated && isSelected && !opt.isCorrect && !classMode && (
                  <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Action button */}
        {!evaluated ? (
          <button
            onClick={handleVerify}
            disabled={!selectedOptionId}
            className={`btn-playful w-full py-3.5 text-sm font-black rounded-2xl ${
              selectedOptionId
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-200'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
             {classMode ? 'Mostra la soluzione' : 'Verifica Risposta'}
          </button>
        ) : (
          <div className="w-full flex items-center gap-3">
            <button
              onClick={handleRetry}
              className="btn-playful flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Riprova</span>
            </button>

            {isCorrect && onNextLevel && (
              <button
                onClick={onNextLevel}
                className="btn-playful flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black flex items-center justify-center gap-2 shadow-emerald-200"
              >
                <span>Prossimo Livello</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
