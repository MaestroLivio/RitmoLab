import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ArrowRight,
  Sparkles,
  Award,
  Keyboard,
  Music,
  Mic,
  MicOff
} from 'lucide-react';
import { RhythmEvaluator } from '../engine/RhythmEvaluator';
import { audioEngine, SOLFEGE_MAP } from '../engine/AudioEngine';
import { midiManager } from '../engine/MidiManager';
import { settingsManager } from '../engine/SettingsManager';
import { blockColors, noteColor } from '../engine/NoteColors';
import { pitchDetector } from '../engine/PitchDetector';
import { FAMILY_SHORT } from '../engine/PercussionSounds';
import { getMeter } from '../engine/Transport';
import KodalyHandSign from './KodalyHandSign';
import { StaffGlyph } from './StaffGlyph';
import { ALL_RHYTHMIC_ROWS, BIGRAM_ROWS, TRIGRAM_ROWS } from './StaffRenderer';
import RepertoireCard from './RepertoireCard';
import PercussionMicPanel from './PercussionMicPanel';
import { ExerciseChords, ExerciseLyrics, HIT_LINE_X } from './ExerciseScoreCues';
import { InstrumentChoice, MelodyInstrument, RhythmPads } from './LessonInstruments';
import ExerciseDiagnostics from './ExerciseDiagnostics';

// Keyboard mappings for Melodic Tap
const KEYBOARD_PITCH_MAP = {
  'KeyA': 'DO', 'Digit1': 'DO',
  'KeyS': 'RE', 'Digit2': 'RE',
  'KeyD': 'MI', 'Digit3': 'MI',
  'KeyF': 'FA', 'Digit4': 'FA',
  'KeyG': 'SOL', 'Digit5': 'SOL',
  'KeyH': 'LA', 'Digit6': 'LA',
  'KeyJ': 'SI', 'Digit7': 'SI',
  'KeyK': 'DO_HIGH', 'Digit8': 'DO_HIGH',
};

// Keyboard mappings for Rhythmic Body Percussion & Orff Tap
const KEYBOARD_RHYTHM_MAP = {
  'KeyZ': 'feet', 'Digit1': 'feet',
  'KeyX': 'thighs', 'Digit2': 'thighs',
  'KeyC': 'chest', 'Digit3': 'chest',
  'KeyV': 'clap', 'Digit4': 'clap',
  'KeyB': 'snap', 'Digit5': 'snap',
  'KeyQ': 'shh',
  'KeyN': 'claves', 'Digit6': 'claves',
  'KeyM': 'tambourine', 'Digit7': 'tambourine',
  'Comma': 'triangle', 'Digit8': 'triangle',
  'Period': 'cymbals', 'Digit9': 'cymbals',
  'KeyL': 'kick', 'Digit0': 'kick',
};

// Vertical Y coordinates for Pentagram Staff (5 lines + ledger line for Do4)
// Shifted down to give the staff comfortable headroom at the top and bottom so
// note stems and the ledger-line Do never clip against the container edges.
const PITCH_STAFF_Y = {
  'FA_HIGH': 48, 'F5': 48,
  'MI_HIGH': 60, 'E5': 60,
  'RE_HIGH': 72, 'D5': 72,
  'DO_HIGH': 84, 'C5': 84,
  'SI': 96, 'B4': 96,
  'LA': 108, 'A4': 108,
  'SOL': 120, 'G4': 120,
  'FA': 132, 'F4': 132,
  'MI': 144, 'E4': 144,
  'RE': 156, 'D4': 156,
  'DO': 168, 'C4': 168, // Ledger line below
};

// The 5 staff lines (E4, G4, B4, D5, F5) 24px apart, matching PITCH_STAFF_Y.
const STAFF_LINES = [48, 72, 96, 120, 144];

export default function RhythmTapGame({
  level,
  onComplete = null,
  onNextLevel = null,
  onBackToEditor = null,
  classMode = false,
  backLabel = 'Apri lo spartito',
  nextLabel = 'Prossimo Livello',
}) {
  const [gameState, setGameState] = useState('ready'); // 'ready' | 'counting' | 'playing' | 'finished'
  const [inputMode, setInputMode] = useState('tap'); // 'tap' | 'singing' | 'percussion'
  const [micActive, setMicActive] = useState(false);
  const [livePitch, setLivePitch] = useState(null);
  const [micThreshold, setMicThreshold] = useState(() => {
    const saved = Number(settingsManager.get('microphoneThreshold'));
    return Number.isFinite(saved) && saved > 0 ? saved : 0.025;
  });
  const [micLevel, setMicLevel] = useState(0);
  const [lastMicHit, setLastMicHit] = useState(null);
  const [calibrating, setCalibrating] = useState(false);
  const [calibrationMessage, setCalibrationMessage] = useState('');
  const [micError, setMicError] = useState('');

  const [countInBeat, setCountInBeat] = useState(0);
  const [backing, setBacking] = useState(() => settingsManager.get('exerciseBacking') !== false);
  const [sessionError, setSessionError] = useState('');
  const [evaluator, setEvaluator] = useState(null);
  const [recentTapFeedback, setRecentTapFeedback] = useState(null);
  const [combo, setCombo] = useState(0);
  const [result, setResult] = useState(null);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [activePressedPitch, setActivePressedPitch] = useState(null);
  const [accidental, setAccidental] = useState(0);
  const [midiDevices, setMidiDevices] = useState(midiManager.getConnectedDevices());
  const [notation, setNotation] = useState(level.lessonId && settingsManager.get('scoreNotation') === 'blocks'
    ? 'blocks' : level.section === 'melody' ? 'conventional' : 'blocks');
  const [listeningToSong, setListeningToSong] = useState(false);
  const [isPlayingTarget, setIsPlayingTarget] = useState(false);
  const [practiceTempo, setPracticeTempo] = useState(1);
  const [practiceLoop, setPracticeLoop] = useState(false);
  const [practiceStartBar, setPracticeStartBar] = useState(0);
  const [practiceEndBar, setPracticeEndBar] = useState(() =>
    Math.max(0, Math.ceil((level?.totalSteps || 16) / getMeter(level?.timeSignature).barSteps) - 1));
  const surface = settingsManager.get('melodySurface') === 'xylophone' ? 'xylophone' : 'piano';
  const palette = settingsManager.get('noteColors');
  const colorNoteheads = settingsManager.get('colorNoteheads');
  const sungColor = noteColor(livePitch?.scientific, palette) || '#6b4bb0';

  const inputModeRef = useRef(inputMode);
  inputModeRef.current = inputMode;
  const micActiveRef = useRef(micActive);
  micActiveRef.current = micActive;
  const percussionMicRef = useRef(false);
  const micLevelRef = useRef({ value: 0, at: 0 });

  const evaluatorRef = useRef(null);
  const timelineRef = useRef(null);
  const pressedTimer = useRef(null);
  const sessionRef = useRef(0);
  const [railWidth, setRailWidth] = useState(760);
  const [compactHeight, setCompactHeight] = useState(() => matchMedia('(max-height: 42em)').matches);
  useEffect(() => {
    const query = matchMedia('(max-height: 42em)');
    const change = () => setCompactHeight(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  const railObserver = useRef(null);
  const bindRail = useCallback(node => {
    railObserver.current?.disconnect();
    if (!node) return;
    setRailWidth(node.clientWidth);
    railObserver.current = new ResizeObserver(([entry]) => setRailWidth(entry.contentRect.width));
    railObserver.current.observe(node);
  }, []);
  const pixelsPerStep = Math.min(48, Math.max(22, (railWidth - 110) / 12));

  const isMelodic = level?.section === 'melody';
  const isSinging = isMelodic && inputMode === 'singing';
  const isPercussionMic = !isMelodic && inputMode === 'percussion';
  percussionMicRef.current = isPercussionMic;
  const bpm = level?.bpm || 85;
  const meter = getMeter(level?.timeSignature);
  const totalBars = Math.max(1, Math.ceil((level?.totalSteps || 16) / (meter?.barSteps || 16)));
  useEffect(() => {
    setPracticeStartBar(0);
    setPracticeEndBar(totalBars - 1);
  }, [level?.id, totalBars]);
  const abActive = !(practiceStartBar === 0 && practiceEndBar === totalBars - 1);
  const regionStart = practiceStartBar * (meter?.barSteps || 16);
  const regionEnd = Math.min((practiceEndBar + 1) * meter.barSteps, level?.totalSteps || 16);
  const effectiveTotalSteps = Math.max(1, regionEnd - regionStart);
  const effectiveBpm = Math.round(bpm * practiceTempo);
  const tempoLabel = meter.pulseSteps === 6 ? `♩. ${Math.round(effectiveBpm * 2 / 3)}` : `${effectiveBpm} BPM`;
  const sliceNotes = (notes) => abActive
    ? (notes || []).filter(note => note.step >= regionStart && note.step < regionEnd)
      .map(note => ({ ...note, step: note.step - regionStart, duration: Math.min(note.duration, regionEnd - note.step) }))
    : (notes || []);
  const activeChord = level.chords?.findLast(chord => chord.step < regionStart);
  const chords = abActive ? [
    ...(activeChord && !level.chords.some(chord => chord.step === regionStart) ? [{ ...activeChord, step: 0 }] : []),
    ...(level.chords || []).filter(chord => chord.step >= regionStart && chord.step < regionEnd)
      .map(chord => ({ ...chord, step: chord.step - regionStart })),
  ] : level.chords;
  const msPerBeat = (60.0 / effectiveBpm) * 1000;
  const countInMs = meter.barSteps * msPerBeat / 4;
  const hitTime = () => audioEngine.audibleTime() * 1000;
  const simpleStaff = !settingsManager.get('forceTrebleClef') &&
    ({ bigram: BIGRAM_ROWS, trigram: TRIGRAM_ROWS }[level.staffType] || null);
  const simpleY = index => 76 + index * 24;
  const staffLines = simpleStaff ? simpleStaff.flatMap((row, index) => row.isLine ? [simpleY(index)] : []) : STAFF_LINES;
  const pitchY = pitch => {
    const index = simpleStaff?.findIndex(row => row.id === pitch || row.pitch === pitch) ?? -1;
    return index >= 0 ? simpleY(index) : PITCH_STAFF_Y[pitch] ?? 120;
  };
  const visibleSounds = ALL_RHYTHMIC_ROWS.filter(row =>
    level.targetNotes?.some(note => !note.isRest && (note.sound || 'clap') === row.sound));
  const scoreStep = currentTimeMs / (msPerBeat / 4);
  const liveStage = useRef(null);
  const diagnostics = new URLSearchParams(location.search).get('diagnostica') === '1';
  const running = gameState === 'counting' || gameState === 'playing';
  useEffect(() => {
    if (!running) return;
    liveStage.current?.focus({ preventScroll: true });
    liveStage.current?.scrollIntoView({ block: 'nearest' });
  }, [running]);
  const micScaleMax = Math.max(0.06, micThreshold * 2.5);
  const micLevelPercent = Math.min(100, (micLevel / micScaleMax) * 100);
  const micThresholdPercent = Math.min(100, (micThreshold / micScaleMax) * 100);
  const dynamic = level.dynamics?.findLast(event => event.step <= regionStart + Math.max(0, scoreStep));
  const lyricNotes = sliceNotes(isMelodic ? level.targetNotes : level.guide);
  const railHeight = isMelodic ? (compactHeight ? 168 : 216)
    : visibleSounds.length <= 3 ? (compactHeight ? 72 : 144) : (compactHeight ? 112 : 184);
  const rhythmY = index => visibleSounds.length <= 1 ? railHeight / 2
    : 27 + index * ((railHeight - 54) / (visibleSounds.length - 1));

  const activePitchKeys = React.useMemo(() => {
    const wanted = new Set([
      ...(level.allowedPitches || []),
      ...(level.targetNotes || []).filter(note => !note.isRest).map(note => note.pitch),
    ]);
    return Object.keys(SOLFEGE_MAP).filter(key => wanted.has(key) || wanted.has(SOLFEGE_MAP[key].note));
  }, [level]);

  // Initialize evaluator when level changes
  useEffect(() => {
    if (!level) return;

    // Get generous timing tolerances from settingsManager
    const toleranceConfig = settingsManager.getToleranceValues();

    const targetNotes = sliceNotes(level.targetNotes);
    const evalInstance = new RhythmEvaluator({
      bpm: effectiveBpm,
      tolerancePerfectMs: toleranceConfig.perfectMs, // e.g. 240ms generous
      toleranceGoodMs: toleranceConfig.goodMs,       // e.g. 380ms generous
      onTapFeedback: (feedback) => {
        if (classMode) return;
        setRecentTapFeedback(feedback);
        if (feedback.rating === 'perfect' || feedback.rating === 'good') {
          setCombo(c => c + 1);
          if (!isMelodic && !percussionMicRef.current) audioEngine.playFeedbackSound(feedback.rating);
        } else {
          setCombo(0);
        }
      },
      onMissedBeat: () => {
        setCombo(0);
      }
    });

    evalInstance.loadScore(targetNotes, effectiveBpm, meter.barSteps / 4);
    setEvaluator(evalInstance);
    evaluatorRef.current = evalInstance;

    return () => {
      sessionRef.current++;
      timelineRef.current = null;
      audioEngine.stopPlayback();
    };
  }, [level, bpm, classMode, isMelodic, meter.barSteps, practiceStartBar, practiceEndBar, practiceTempo]);

  // Handle User Tap on a specific pitch or rhythmic sound
  const handlePitchTap = useCallback((pitchOrSound, timestamp, alteration = accidental) => {
    const now = audioEngine.audibleTime(timestamp) * 1000;
    if (inputModeRef.current === 'percussion') return;
    const midiInput = typeof pitchOrSound === 'object';
    const practice = gameState === 'ready' && !isPlayingTarget && !listeningToSong;
    const inTime = timelineRef.current && evaluatorRef.current?.isInputOpen(now);
    if (!practice && !inTime) return;
    if (!isMelodic && !visibleSounds.some(row => row.sound === pitchOrSound)) return;

    const semitone = midiInput ? 0 : alteration;
    const input = isMelodic && semitone && SOLFEGE_MAP[pitchOrSound]
      ? SOLFEGE_MAP[pitchOrSound].note.replace(/(\d)$/, `${semitone > 0 ? '#' : 'b'}$1`) : pitchOrSound;
    if (!midiInput) {
      const display = surface === 'piano' && alteration === 1 ? `${pitchOrSound}:1` : pitchOrSound;
      setActivePressedPitch(display);
      clearTimeout(pressedTimer.current);
      pressedTimer.current = setTimeout(() => setActivePressedPitch(null), 160);
    }
    if (!practice && !classMode && !['singing', 'percussion'].includes(inputModeRef.current)) evaluatorRef.current.registerTap(now, input);
    if (midiInput || !practice && inputModeRef.current === 'singing' && !classMode) return;
    if (isMelodic) {
      audioEngine.playNote(input, 0.4, null, 0, 0.66, surface);
    } else {
      audioEngine.playSoundByName(pitchOrSound);
    }

  }, [isMelodic, accidental, visibleSounds, classMode, surface, gameState, isPlayingTarget, listeningToSong]);

  useEffect(() => () => clearTimeout(pressedTimer.current), []);

  // Universal tap (Spacebar)
  const handleUniversalTap = useCallback(timestamp => {
    const now = audioEngine.audibleTime(timestamp) * 1000;
    if (isMelodic || !timelineRef.current || !evaluatorRef.current?.isInputOpen(now)) return;
    if (inputModeRef.current === 'percussion') return;
    if (!classMode) evaluatorRef.current.registerTap(now, null);
    audioEngine.playSoundByName(visibleSounds.length === 1 ? visibleSounds[0].sound
      : level.rhythmMode === 'orff' ? 'claves' : 'clap', null, 0.3);
  }, [isMelodic, classMode, level.rhythmMode, visibleSounds]);

  // Keyboard listener for Spacebar, letters (A, S, D, F, G, H, J, K), and digits (1-8)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey ||
          e.target.closest?.('button,input,textarea,select,[contenteditable]')) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'ready') {
          startSession();
        } else if (gameState === 'playing' || gameState === 'counting') {
          handleUniversalTap(e.timeStamp);
        }
        return;
      }

      if (gameState === 'playing' || gameState === 'counting') {
        if (isMelodic && KEYBOARD_PITCH_MAP[e.code]) {
          e.preventDefault();
          handlePitchTap(KEYBOARD_PITCH_MAP[e.code], e.timeStamp);
        } else if (!isMelodic && KEYBOARD_RHYTHM_MAP[e.code]) {
          e.preventDefault();
          handlePitchTap(KEYBOARD_RHYTHM_MAP[e.code], e.timeStamp);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // External MIDI Keyboard listener
  useEffect(() => {
    const unsubMidi = midiManager.onNote((noteData) => {
      if (isMelodic) {
        handlePitchTap({ midi: noteData.midiNote, label: noteData.label }, noteData.timestamp);
      }
    });

    const unsubMidiStatus = midiManager.onStatusChange((devices) => {
      setMidiDevices(devices);
    });

    return () => {
      unsubMidi();
      unsubMidiStatus();
    };
  }, [gameState, handlePitchTap, isMelodic]);

  // Microphone toggle & cleanup
  const stopMicrophone = useCallback(() => {
    pitchDetector.stop();
    setMicActive(false);
    setLivePitch(null);
    setMicLevel(0);
    setLastMicHit(null);
    micLevelRef.current = { value: 0, at: 0 };
  }, []);

  const toggleMicrophone = async () => {
    if (micActive) {
      stopMicrophone();
      return;
    }
    try {
      const started = await pitchDetector.start((pitch) => {
        setLivePitch(pitch);
        if (!isMelodic) {
          const value = pitch?.volume ?? 0;
          const last = micLevelRef.current;
          const at = performance.now();
          // The meter does not need 60 fps: throttling keeps the exercise
          // timeline smooth while the attack detector runs on every frame.
          if (at - last.at > 80 || Math.abs(value - last.value) > 0.004) {
            micLevelRef.current = { value, at };
            setMicLevel(value);
          }
        }
      }, { mode: isMelodic ? 'pitch' : 'percussion', threshold: micThreshold });
      if (started) {
        setMicActive(true);
        setMicError('');
        setLastMicHit(null);
      }
    } catch (err) {
      setMicError('Microfono non disponibile. Controlla i permessi del sistema.');
    }
  };

  const changeMicThreshold = value => {
    const next = Math.min(0.12, Math.max(0.008, Number(value)));
    setMicThreshold(next);
    settingsManager.set('microphoneThreshold', next);
    pitchDetector.setThreshold(next);
    setCalibrationMessage('');
  };

  const calibrateMicrophone = async () => {
    setMicError('');
    setCalibrationMessage('');
    if (!pitchDetector.isListening) {
      await toggleMicrophone();
      if (!pitchDetector.isListening) return;
    }
    setCalibrating(true);
    const samples = [];
    const startedAt = performance.now();
    await new Promise(resolve => {
      const timer = setInterval(() => {
        samples.push(pitchDetector.getLevel()?.rms ?? 0);
        if (performance.now() - startedAt >= 1400) {
          clearInterval(timer);
          resolve();
        }
      }, 60);
    });
    setCalibrating(false);
    const sorted = [...samples].sort((a, b) => a - b);
    const noise = sorted[Math.floor(sorted.length * 0.9)] ?? 0;
    const proposed = Math.round(Math.min(0.12, Math.max(0.012, noise * 2.4)) * 1000) / 1000;
    changeMicThreshold(proposed);
    setCalibrationMessage(`Rumore di fondo ${noise.toFixed(3)} · soglia impostata a ${proposed.toFixed(3)}. Batti un colpo per provarla.`);
  };

  const selectInputMode = mode => {
    if (mode === inputMode) return;
    if (micActive) stopMicrophone();
    setSessionError('');
    setMicError('');
    setCalibrationMessage('');
    setLastMicHit(null);
    setInputMode(mode);
  };

  useEffect(() => {
    setInputMode('tap');
    setCalibrationMessage('');
    setMicError('');
    setLastMicHit(null);
    if (pitchDetector.isListening) stopMicrophone();
  }, [level?.id]);

  // Microphone percussion hits are scored as soon as they are detected.
  useEffect(() => {
    if (!isPercussionMic || !micActive) return undefined;
    return pitchDetector.subscribeHits(hit => {
      setLastMicHit(hit);
      evaluatorRef.current?.registerPercussionHit(audioEngine.audibleTime(hit.at) * 1000, hit.family);
    });
  }, [isPercussionMic, micActive]);

  useEffect(() => {
    return () => {
      pitchDetector.stop();
    };
  }, []);

  const handlePlayReferencePitch = () => {
    if (gameState === 'playing' || gameState === 'counting') return;
    const note = level?.targetNotes?.find(n => !n.isRest && n.pitch);
    audioEngine.playReferencePitch(note?.referencePitch || note?.pitch || 'DO', 2.5, null, note?.accidental || 0);
  };

  const interrupt = (message = '') => {
    sessionRef.current++;
    timelineRef.current = null;
    audioEngine.stopPlayback();
    stopMicrophone();
    setSessionError(message);
    setGameState('ready');
  };

  // Start Count-in and Game Session
  const startSession = async () => {
    if (!evaluatorRef.current || listeningToSong || gameState === 'counting' || gameState === 'playing') return;
    const session = ++sessionRef.current;
    audioEngine.stopPlayback();
    setListeningToSong(false);
    setIsPlayingTarget(false);
    setSessionError('');
    setGameState('counting');
    setCountInBeat(0);
    setAccidental(0);
    setCurrentTimeMs(-countInMs);
    setResult(null);
    setCombo(0);
    setRecentTapFeedback(null);
    setLastMicHit(null);
    setCalibrationMessage('');

    try {
      const singing = !classMode && isSinging;
      const listening = !classMode && isPercussionMic;
      const needsMicrophone = singing || listening;
      const audioReady = audioEngine.prepare();
      if (needsMicrophone && !pitchDetector.isListening) await Promise.all([audioReady, toggleMicrophone()]);
      else await audioReady;
      if (session !== sessionRef.current) return;
      if (needsMicrophone && !pitchDetector.isListening) {
        throw new Error(listening
          ? 'Attiva il microfono nella scheda di calibrazione o scegli i pad.'
          : 'Attiva il microfono o scegli la modalità Tasti.');
      }
      const beats = evaluatorRef.current;
      const melody = sliceNotes(level.targetNotes);
      const guideNotes = sliceNotes(level.guide);
      const track2Notes = sliceNotes(level.targetNotesTrack2);
      const timeline = await audioEngine.startScorePlayback({
        bpm: effectiveBpm, totalSteps: effectiveTotalSteps, timeSignature: level.timeSignature,
        countIn: true, playMetronome: true, endPadding: 0.6,
        backing: backing ? (isMelodic ? 'melody' : 'rhythm') : null,
        melody, chords,
        reference: singing ? melody.find(note => !note.isRest && note.pitch) : null,
        tracks: backing ? [
          ...(!isMelodic && guideNotes.length ? [{ notes: guideNotes.map(note => ({ ...note,
            instrument: 'flute', velocity: 34 })) }] : []),
          ...(!singing && track2Notes.length ? [{ notes: track2Notes }] : []),
        ] : [],
      }, ({ elapsedMs, count }) => {
        setCurrentTimeMs(Math.max(-countInMs, elapsedMs));
        setCountInBeat(count);
        if (elapsedMs >= 0) setGameState('playing');
        const now = hitTime();
        const micAge = needsMicrophone ? performance.now() - pitchDetector.getLevel().at : 0;
        if (needsMicrophone && elapsedMs >= 0 && (!pitchDetector.isListening || micAge > 1000)) {
          interrupt('Il segnale del microfono si è interrotto. Riprova o scegli i pad o i tasti.');
          return;
        }
        if (!classMode && singing && micActiveRef.current && micAge < 200) {
          beats.registerSingingDetection(now, pitchDetector.latestPitch);
        }
        if (!classMode && elapsedMs >= 0) beats.updateCurrentTime(now);
      }, () => { if (timelineRef.current) finishSession(); }, error => console.error(error));
      if (session !== sessionRef.current) return;
      if (!timeline) throw new Error("Impossibile avviare l'audio.");
      timelineRef.current = timeline;
      beats.start(timeline.start * 1000);
    } catch (error) {
      if (session !== sessionRef.current) return;
      setSessionError(error.message);
      setGameState('ready');
    }
  };

  const finishSession = () => {
    timelineRef.current = null;
    audioEngine.stopPlayback();
    stopMicrophone();

    if (evaluatorRef.current) {
      const finalResult = evaluatorRef.current.finish();
      setResult(finalResult);
      setGameState('finished');

      if (!classMode && !abActive && finalResult.stars >= 1) {
        audioEngine.playSuccessFanfare();
        confetti({
          disableForReducedMotion: true,
          particleCount: finalResult.stars === 3 ? 120 : 60,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#FDE047', '#38BDF8', '#34D399', '#F472B6', '#A855F7']
        });

        if (onComplete) {
          onComplete({
            levelId: level.id,
            stars: finalResult.stars,
            accuracy: finalResult.accuracy,
            perfect: finalResult.perfectCount === finalResult.total && finalResult.extraCount === 0,
          });
        }
      }
    }
  };

  const handlePlayTarget = () => {
    if (isPlayingTarget) {
      audioEngine.stopPlayback();
      setIsPlayingTarget(false);
      return;
    }
    setIsPlayingTarget(true);
    setSessionError('');
    const notes = sliceNotes(level.targetNotes);
    const guideNotes = sliceNotes(level.guide);
    const track2Notes = sliceNotes(level.targetNotesTrack2);
    const score = {
      bpm: effectiveBpm,
      loop: practiceLoop,
      timeSignature: level.timeSignature,
      totalSteps: effectiveTotalSteps,
      playMetronome: true,
      backing: backing ? (isMelodic ? 'melody' : 'rhythm') : null,
      melody: notes,
      chords,
      tracks: [
        { notes: isMelodic ? notes.map(note => ({ ...note, pitch: note.referencePitch || note.pitch,
          instrument: note.instrument === 'choir' ? 'choir' : surface })) : notes },
        ...(track2Notes.length ? [{ notes: track2Notes }] : []),
        ...(!isMelodic && backing && guideNotes.length ? [{ notes: guideNotes.map(note => ({ ...note,
          instrument: 'flute', velocity: 34 })) }] : []),
      ]
    };
    audioEngine.startScorePlayback(score, null, () => setIsPlayingTarget(false), () => {
      setIsPlayingTarget(false);
      setSessionError('Non è stato possibile riprodurre l’esempio.');
    });
  };

  const instrumentChoice = <InstrumentChoice value={surface}
    onChange={value => {
      setAccidental(0);
      settingsManager.set('melodySurface', value);
    }} />;
  const melodyInstrument = <MelodyInstrument surface={surface} activeNotes={activePitchKeys}
    palette={palette} pressed={activePressedPitch} onPlay={handlePitchTap} />;
  const rhythmPads = <RhythmPads sounds={visibleSounds} pressed={activePressedPitch} onPlay={handlePitchTap} />;
  const accidentals = isMelodic && level.targetNotes?.some(note => note.accidental) &&
    <div className="lesson-accidentals" role="group" aria-label="Alterazioni dello strumento">
      {[[0, '♮ Naturale'], [1, '♯ Diesis'], [-1, '♭ Bemolle']].map(([value, label]) =>
        <button type="button" key={value} className="editor-icon" aria-pressed={accidental === value}
          onClick={() => setAccidental(value)}>{label}</button>)}
    </div>;

  return (
    <div className={`studio-panel exercise-panel flex flex-col select-none${running ? ' exercise-running' : ''}`}>
      {/* Header */}
      <div className="exercise-header">
        <div>
          <div className="exercise-tags flex flex-wrap items-center gap-2">
            <span className="text-xs font-black text-amber-800 uppercase tracking-wider bg-amber-100 px-2.5 py-1 rounded-full">
              {isMelodic ? 'Missione melodia' : 'Missione ritmo'}
            </span>

            {/* MIDI Status Indicator Pill */}
            {isMelodic && midiDevices.length > 0 && (
              <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>MIDI USB: {midiDevices[0].name}</span>
              </span>
            )}
          </div>

          <h2 className="text-xl font-black text-slate-800 mt-1">{level.title}</h2>
          <p className="text-xs text-slate-600 mt-0.5">{level.description}</p>
        </div>

        <div className="exercise-header-actions flex flex-wrap items-center gap-2">
          <div className="text-right">
            <span className="text-xs font-bold text-slate-500">Velocità</span>
            <div className="text-base font-black text-amber-900">{tempoLabel}</div>
          </div>
          {onBackToEditor && (
            <button
              onClick={() => {
                if (isPlayingTarget) audioEngine.stopPlayback();
                onBackToEditor();
              }}
              className="btn-playful px-4 py-2 bg-white text-slate-700 border border-amber-200 text-xs hover:bg-amber-50"
            >
              {backLabel}
            </button>
          )}
        </div>
      </div>

      {/* Main Game Stage */}
      <div className="exercise-body flex-1 flex flex-col items-center relative">
        {gameState === 'ready' && (
          <div className="exercise-card text-center w-full max-w-4xl bg-white rounded-2xl border border-indigo-100 my-auto">
            <div className="exercise-start flex flex-wrap items-center gap-2">
              <button type="button" className="editor-icon" disabled={listeningToSong} onClick={handlePlayTarget}>
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                {isPlayingTarget ? 'Ferma l’esempio' : 'Ascolta la mia parte'}
              </button>
              <button type="button" className="btn-playful px-4 py-2 bg-indigo-700 text-white rounded-xl font-bold"
                disabled={listeningToSong} onClick={startSession}>
                Suona a tempo
              </button>
            </div>
            {sessionError && <p role="alert" className="text-sm text-rose-800">{sessionError}</p>}
            <details className="lesson-practice">
              <summary>Prova lo strumento senza punteggio</summary>
              {isMelodic ? <>{instrumentChoice}{accidentals}{melodyInstrument}</>
                : <div className="exercise-pads exercise-pads-rhythm">{rhythmPads}</div>}
            </details>
            <details className="lesson-practice">
              <summary>Brano, spartiti e approfondimenti</summary>
              <RepertoireCard level={level} showExercise modelPlaying={isPlayingTarget} onListeningChange={setListeningToSong} />
            </details>
            <label className="exercise-notation">Notazione durante l’esecuzione
              <select value={notation} onChange={event => setNotation(event.target.value)}>
                <option value="conventional">Notazione convenzionale</option>
                <option value="blocks">Non convenzionale · Blocchi proporzionali</option>
              </select>
            </label>

            {/* Didactic Explanation Box */}
            <details className="exercise-goal text-left bg-amber-50/70 rounded-2xl border border-amber-200 text-xs">
              <summary className="font-bold text-amber-900 cursor-pointer">Obiettivo e guida vocale</summary>
              <div className="space-y-2 mt-2">
                <div>
                  <span className="font-black text-amber-900 block">🎯 Obiettivo dell'Esercizio:</span>
                  <span className="text-slate-700 font-medium">
                    {level.explanation?.goal || level.description}
                  </span>
                </div>
                <div>
                  <span className="font-black text-amber-900 block">🗣️ Guida Vocale (Come Contare):</span>
                  <span className="text-slate-700 font-medium">
                    {level.explanation?.howToCount || (isMelodic ? "Canta le note con sillabe Kodály (Sol, Mi, La...)" : "Conta a tempo con sillabe Kodály (Ta, Ti-Ti).")}
                  </span>
                </div>
              </div>
            </details>

            {!classMode && (
              <div className="flex items-center gap-2 mb-3 bg-amber-100/70 p-1.5 rounded-2xl border border-amber-200">
                <button
                  type="button"
                  onClick={() => selectInputMode('tap')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    inputMode === 'tap'
                      ? 'bg-white text-amber-950 shadow-playful-sm border border-amber-300'
                      : 'text-amber-800 hover:bg-white/50'
                  }`}
                >
                  <Keyboard className="w-4 h-4" />
                  <span>{isMelodic ? '🎹 Tasti / Touch / MIDI' : '🥁 Pad / Tastiera'}</span>
                </button>
                {isMelodic ? (
                  <button
                    type="button"
                    onClick={() => selectInputMode('singing')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      inputMode === 'singing'
                        ? 'bg-purple-600 text-white shadow-playful-sm border border-purple-700'
                        : 'text-amber-800 hover:bg-white/50'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    <span>🎤 Modalità Canto (Microfono)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => selectInputMode('percussion')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      inputMode === 'percussion'
                        ? 'bg-purple-600 text-white shadow-playful-sm border border-purple-700'
                        : 'text-amber-800 hover:bg-white/50'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    <span>🎤 Microfono (Percussione)</span>
                  </button>
                )}
              </div>
            )}

            {isPercussionMic && (
              <PercussionMicPanel
                micActive={micActive}
                onToggle={toggleMicrophone}
                threshold={micThreshold}
                onThresholdChange={changeMicThreshold}
                level={micLevel}
                lastHit={lastMicHit}
                expectedSounds={visibleSounds}
                onCalibrate={calibrateMicrophone}
                calibrating={calibrating}
                calibrationMessage={calibrationMessage}
                error={micError}
              />
            )}

            {/* Prendi l'Intonazione Cue Box (Melodic exercises) */}
            {isMelodic && (
              <div className="w-full bg-gradient-to-r from-purple-50 via-indigo-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-3 mb-4 text-left flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-purple-500 text-white flex items-center justify-center font-black text-lg shadow-sm">
                    🎵
                  </div>
                  <div>
                    <span className="text-xs font-black text-purple-900 block">
                      Momento Intonazione (Prendi la nota di partenza):
                    </span>
                    <span className="text-[11px] font-semibold text-purple-700">
                      La prima nota del brano è <strong className="underline uppercase">{level?.targetNotes?.find(n => !n.isRest && n.pitch)?.pitch || 'DO'}</strong>. Ascoltala per accordare la voce!
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handlePlayReferencePitch}
                  disabled={isPlayingTarget || listeningToSong}
                  className="btn-playful px-3.5 py-2 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white text-xs font-black rounded-xl shadow-playful-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Ascolta Nota di Partenza 🔊</span>
                </button>
              </div>
            )}

            <details className="exercise-help text-slate-600 bg-slate-50 rounded-xl border border-slate-200 text-left">
              <summary className="font-bold text-slate-800 cursor-pointer">Come si suona</summary>
              <ul className="mt-2 space-y-1 list-disc list-inside">
                {isMelodic && !classMode && (
                  <li>
                    <strong>Canto al microfono:</strong> in individuale il microfono riconosce l’altezza e il tempo.
                  </li>
                )}
                {!isMelodic && !classMode && (
                  <li>
                    <strong>Microfono per la percussione:</strong> riconosce la famiglia del colpo
                    (basso, medio, acuto). Calibra la soglia prima di iniziare.
                  </li>
                )}
                <li><strong>Touch / Clic:</strong> tocca {isMelodic ? 'i tasti del pianoforte o le barre dello xilofono' : 'le immagini dei gesti e delle percussioni'}.</li>
                <li><strong>Tastiera:</strong> usa le lettere indicate; nel ritmo puoi anche battere il tempo con la barra spaziatrice.</li>
                {isMelodic && <li><strong>Tastiera MIDI:</strong> puoi suonare da una tastiera musicale USB.</li>}
              </ul>
            </details>

            <label className="backing-toggle">
              <input type="checkbox" checked={backing} onChange={event => {
                setBacking(event.target.checked);
                settingsManager.set('exerciseBacking', event.target.checked);
              }} />
              <span><strong>Base di accompagnamento</strong><small>{isSinging
                ? 'Usa le cuffie per non far rientrare la base nel microfono.'
                : isPercussionMic
                  ? 'Con il microfono usa cuffie o volume basso: la base non deve attivare i colpi.'
                  : 'Il metronomo resta sempre attivo.'}</small></span>
            </label>
            <details className="lesson-practice">
              <summary>{abActive ? `Passaggio: battute ${practiceStartBar + 1}–${practiceEndBar + 1}` : 'Velocità e battute di prova'}</summary>
              <div className="flex items-center gap-2 flex-wrap mt-2">
                <label>Da battuta
                  <select value={practiceStartBar} disabled={isPlayingTarget}
                    onChange={event => {
                      const start = Number(event.target.value);
                      setPracticeStartBar(start);
                      setPracticeEndBar(end => Math.max(end, start));
                    }}>
                    {Array.from({ length: totalBars }, (_, i) => (
                      <option value={i} key={i}>{i + 1}</option>
                    ))}
                  </select>
                </label>
                <label>A battuta
                  <select value={practiceEndBar} disabled={isPlayingTarget}
                    onChange={event => setPracticeEndBar(Number(event.target.value))}>
                    {Array.from({ length: totalBars }, (_, i) => (
                      <option value={i} key={i} disabled={i < practiceStartBar}>{i + 1}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="lesson-slow-example">
                <span>Velocità: {Math.round(practiceTempo * 100)}% · {tempoLabel}</span>
                <input type="range" min="0.5" max="1.5" step="0.05" value={practiceTempo}
                  disabled={isPlayingTarget} onChange={event => setPracticeTempo(Number(event.target.value))} />
              </label>
              <div className="flex flex-wrap gap-2">
                {[0.75, 1, 1.25, 1.5].map(tempo => <button key={tempo} type="button" className="editor-icon"
                  disabled={isPlayingTarget} aria-pressed={practiceTempo === tempo}
                  onClick={() => setPracticeTempo(tempo)}>{tempo * 100}%</button>)}
                <button type="button" className="editor-icon" disabled={isPlayingTarget || !abActive}
                  onClick={() => { setPracticeStartBar(0); setPracticeEndBar(totalBars - 1); }}>Tutte le battute</button>
              </div>
              <label className="lesson-slow-example">
                <input type="checkbox" checked={practiceLoop} disabled={isPlayingTarget}
                  onChange={event => setPracticeLoop(event.target.checked)} />
                Ripeti l’esempio in ciclo
              </label>
            </details>
          </div>
        )}

        {running && (
          <section ref={liveStage} tabIndex={-1} aria-label={`Esecuzione: ${level.title}`}
            onKeyDown={event => { if (event.key === 'Escape') interrupt(); }}
            className={`exercise-live w-full max-w-4xl relative${classMode ? ' exercise-class' : ''}`}>
            <div className="exercise-stage-heading">
              <span>{level.id} · Battuta {practiceStartBar + 1 + Math.min(
                Math.ceil(effectiveTotalSteps / meter.barSteps) - 1,
                Math.max(0, Math.floor(scoreStep / meter.barSteps)),
              )}</span>
              <button type="button" className="editor-icon" onClick={() => interrupt()}>Interrompi e torna</button>
            </div>
            <div className={`exercise-signal${level.song && dynamic ? ' has-dynamic' : ''}`}>
            {/* Countdown badge during count-in: the whole game stage is already
                visible so pupils can spot the hit zone and the input buttons
                before the metronome count finishes. */}
            {gameState === 'counting' && (
              <div className="exercise-count">
                <div className="count-dial" aria-label={countInBeat ? `Conteggio: ${countInBeat}` : 'Preparazione audio'}>
                  {countInBeat || '…'}
                </div>
                <div className="text-xs font-bold text-indigo-900">
                  {isSinging
                    ? "🎶 Prendi l'intonazione e preparati..."
                    : 'Ascolta il conteggio del metronomo...'}
                </div>
              </div>
            )}

            {/* Combo & Live Feedback */}
            {gameState === 'playing' && <div className="exercise-feedback">
              {classMode && <span>Tutta la Classe · {level.song?.title}</span>}
              {recentTapFeedback && (
                <div
                  className={`text-sm font-bold px-2 py-1 rounded-xl flex items-center gap-2 ${
                    recentTapFeedback.rating === 'perfect'
                      ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-300'
                      : recentTapFeedback.rating === 'good'
                      ? 'bg-amber-100 text-amber-800 border-2 border-amber-300'
                      : recentTapFeedback.rating === 'wrong_pitch'
                      ? 'bg-purple-100 text-purple-800 border-2 border-purple-300'
                      : 'bg-rose-100 text-rose-800 border-2 border-rose-300'
                  }`}
                >
                  {recentTapFeedback.rating === 'perfect' && <span>⭐ PERFETTO!</span>}
                  {recentTapFeedback.rating === 'good' && <span>👍 A TEMPO ({recentTapFeedback.timingText})</span>}
                  {recentTapFeedback.rating === 'wrong_pitch' && (
                    <span>Atteso: {SOLFEGE_MAP[recentTapFeedback.expectedPitch]?.label ??
                      visibleSounds.find(row => row.sound === recentTapFeedback.expectedPitch)?.label ??
                      recentTapFeedback.expectedPitch}</span>
                  )}
                  {recentTapFeedback.rating === 'extra' && <span>⚠️ FUORI TEMPO</span>}
                </div>
              )}
              {combo > 2 && (
                <div className="text-xs font-black text-purple-700 uppercase tracking-wider mt-1">
                  🔥 Serie: {combo} {isMelodic ? 'note' : 'colpi'} consecutivi a tempo!
                </div>
              )}
            </div>}
            {level.song && dynamic && <span className="exercise-dynamic">{dynamic.label}</span>}
            </div>

            {/* Input Mode Toggle & Microphone Vocal Tuner (Melodic Mode) */}
            {isMelodic && !classMode && (
              <div className={`w-full flex flex-col gap-1 mb-1${inputMode === 'singing' ? ' exercise-tuner' : ''}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-900">
                    {inputMode === 'singing' ? 'Canto · Microfono' : 'Esecuzione · Tasti / MIDI'}
                  </span>

                  {inputMode === 'singing' && (
                    <button
                      type="button"
                      onClick={toggleMicrophone}
                      className={`btn-playful py-1.5 px-3 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer border ${
                        micActive
                          ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-600'
                          : 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600'
                      }`}
                    >
                      {micActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      <span>{micActive ? 'Spegni Microfono' : 'Attiva Microfono'}</span>
                    </button>
                  )}
                </div>

                {/* Real-time Voice Tuner Banner for Choir */}
                {inputMode === 'singing' && (
                  <div className="w-full bg-purple-50/90 border-2 border-purple-200 rounded-2xl px-3 py-2 flex items-center justify-between gap-2 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${micActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                      <span className="text-xs font-black text-purple-950">
                        {micActive ? 'Microfono Coro Attivo' : 'Microfono Non Attivo'}
                      </span>
                    </div>

                    {micActive ? (
                      livePitch && livePitch.isConfident ? (
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-5 h-5 rounded-full text-slate-800 bg-white text-[10px] font-black grid place-items-center"
                              style={{ boxShadow: `0 0 0 2px ${sungColor}` }}
                            >
                              {livePitch.solfegeLabel?.slice(0, 2)}
                            </span>
                            <span className="text-xs font-black text-slate-800">
                              {livePitch.solfegeLabel} ({livePitch.scientific})
                            </span>
                            <span className="text-[10px] text-slate-500 font-bold hidden sm:inline">
                              {livePitch.frequency} Hz
                            </span>
                          </div>

                          {/* Cent Tuner Bar */}
                          <div className="flex items-center gap-1">
                            <span className="text-[9px] font-bold text-slate-400">♭</span>
                            <div className="w-16 h-2 bg-slate-200 rounded-full relative overflow-hidden">
                              <div
                                className="absolute top-0 bottom-0 w-2 rounded-full transition-all duration-75"
                                style={{
                                  left: `${Math.max(0, Math.min(100, 50 + (livePitch.cents || 0)))}%`,
                                  backgroundColor: Math.abs(livePitch.cents || 0) <= 35 ? '#10B981' : '#F59E0B',
                                }}
                              />
                              <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[1px] bg-slate-400" />
                            </div>
                            <span className="text-[9px] font-bold text-slate-400">♯</span>
                          </div>

                          <span
                            className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                              Math.abs(livePitch.cents || 0) <= 35
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {Math.abs(livePitch.cents || 0) <= 35 ? 'Intonato!'
                              : livePitch.cents < 0 ? 'Alza un po’ la voce' : 'Abbassa un po’ la voce'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-purple-700 animate-pulse">
                          🗣️ In ascolto del coro... Canta le note a tempo!
                        </span>
                      )
                    ) : (
                      <span className="text-xs font-medium text-slate-500">
                        Clicca su 'Attiva Microfono' per cantare
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            <ExerciseChords chords={chords} scoreStep={scoreStep} totalSteps={effectiveTotalSteps}
              pixelsPerStep={pixelsPerStep} width={railWidth} />
            {/* MUSICAL STAFF HIGHWAY - Authentic Staff with Scrolling Notes */}
            <div ref={bindRail} className="practice-rail w-full relative overflow-hidden mb-1 select-none"
              style={{ height: railHeight }} aria-label="Rigo dell'esercizio">
              {isMelodic ? (
                <>
                  {/* Pentagram 5 Staff Lines: [48, 72, 96, 120, 144] */}
                  {staffLines.map((yLine, idx) => (
                    <div
                      key={idx}
                      className="absolute left-0 right-0 h-[2px] bg-slate-400/80 pointer-events-none"
                      style={{ top: `${yLine}px` }}
                    />
                  ))}

                  {/* Treble Clef (Chiave di Violino / Sol) */}
                  {!simpleStaff && <svg className="absolute left-0 top-0 pointer-events-none" width="60" height="192">
                    <text x="7" y="120" className="music-glyph" fontSize="76">{"\uE050"}</text>
                  </svg>}

                  {/* Vertical bar line dividing clef */}
                  <div className="absolute left-[58px] top-[48px] bottom-[96px] w-[1px] bg-slate-300 pointer-events-none" />
                </>
              ) : (
                /* Rhythmic Body Percussion Tracks */
                <>
                  {visibleSounds.map((track, index) => (
                    <React.Fragment key={track.id}>
                      <div
                        className="absolute left-0 right-0 h-[1px] bg-amber-200/60 pointer-events-none"
                        style={{ top: `${rhythmY(index)}px` }}
                      />
                      <div
                        className="absolute left-2 z-10 flex items-center gap-1 bg-white/90 px-1.5 py-0.5 rounded-lg border border-amber-200 shadow-2xs pointer-events-none"
                        style={{ top: `${rhythmY(index) - 12}px` }}
                      >
                        <span className="text-xs">{track.icon}</span>
                        <span className="text-[9px] font-black text-slate-700 uppercase tracking-tighter hidden sm:inline">
                          {track.label.split(' (')[0]}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </>
              )}

              {/* Target Hit Zone Line & Receptor */}
              <div className="absolute top-2 bottom-2 w-1 bg-emerald-500/85 rounded-full z-15 shadow-sm pointer-events-none flex flex-col items-center"
                style={{ left: HIT_LINE_X }}>
                <div className="w-5 h-5 -mt-2 bg-emerald-500 rounded-full flex items-center justify-center text-white text-[9px] font-black shadow-xs">
                  🎯
                </div>
              </div>
              <div className="absolute left-[68px] top-2 bottom-2 w-7 bg-emerald-400/10 border-x border-emerald-400/30 pointer-events-none z-5" />

              {/* Live Singing Follower Cursor on Staff */}
              {isMelodic && inputMode === 'singing' && micActive && livePitch && livePitch.isConfident && (
                <div
                  className="absolute z-25 transition-all duration-75 flex items-center pointer-events-none"
                  style={{
                    left: '62px',
                    top: `${pitchY(livePitch.solfegeKey) - 14}px`,
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-[10px] font-black animate-pulse"
                    style={{ backgroundColor: colorNoteheads ? sungColor : '#6b4bb0' }}
                  >
                    🎤
                  </div>
                  <span className="ml-1 text-[10px] font-black bg-white/95 text-slate-800 px-1.5 py-0.5 rounded-md shadow border border-slate-200">
                    {livePitch.solfegeLabel}
                  </span>
                </div>
              )}

              {/* Scrolling Notes on the Staff */}
              {[
                ...(evaluator?.expectedBeats || []),
                ...sliceNotes(level.targetNotes).filter(note => note.isRest).map(note => ({
                  ...note, timeMs: countInMs + note.step * msPerBeat / 4, durationSteps: note.duration,
                })),
              ].map((beat) => {
                const distancePx = ((beat.timeMs - countInMs - currentTimeMs) / (msPerBeat / 4)) * pixelsPerStep;
                const leftPos = HIT_LINE_X + distancePx;

                if (leftPos < -45 || leftPos > railWidth + 32) return null;
                if (beat.isRest) return (
                   notation === 'blocks'
                     ? <div key={beat.id} className="exercise-duration-block is-rest" style={{
                       left: leftPos, top: railHeight / 2 - 12, width: beat.durationSteps * pixelsPerStep }}>Pausa</div>
                     : <svg key={beat.id} className="absolute top-0 overflow-visible pointer-events-none" width="32" height="200"
                    style={{ transform: `translate3d(${leftPos - 16}px, 0, 0)` }} aria-label="Pausa">
                    <StaffGlyph x={16} y={isMelodic ? staffLines[Math.floor(staffLines.length / 2)] : railHeight / 2}
                      duration={beat.durationSteps} rest color="#475577" />
                  </svg>
                );

                if (isMelodic) {
                  const pitchKey = (beat.pitch || 'SOL').toUpperCase();
                  const topY = pitchY(pitchKey);
                  const label = SOLFEGE_MAP[pitchKey]?.label || beat.pitch;
                  const color = colorNoteheads ? noteColor(pitchKey, palette) : undefined;
                  const isMiddleC = !simpleStaff && (pitchKey === 'DO' || pitchKey === 'C4');
                  const isAboveMiddle = topY <= staffLines[Math.floor(staffLines.length / 2)];
                  if (notation === 'blocks') return (
                    <div key={beat.id} className="exercise-duration-block" style={{ left: leftPos,
                       top: topY - 12, width: beat.durationSteps * pixelsPerStep, ...blockColors(pitchKey, palette) }}>
                       {label}
                    </div>
                  );

                  return (
                    <div
                      key={beat.id}
                      className="absolute z-10 pointer-events-none"
                      style={{
                        left: 0,
                        transform: `translate3d(${leftPos - 16}px, 0, 0)`,
                        top: `${topY - 14}px`,
                      }}
                    >
                      {/* Kodály hand sign badge to the left of each notehead */}
                      <div className="absolute -left-7 top-1/2 -translate-y-1/2 z-20">
                        <KodalyHandSign pitch={pitchKey} size="sm" />
                      </div>

                      <svg className="block overflow-visible pointer-events-none" width="32" height="28" aria-hidden="true">
                        <StaffGlyph x={16} y={14} duration={beat.durationSteps} stemUp={!isAboveMiddle}
                          ledger={isMiddleC} accidental={beat.accidental || null}
                          headColor={color} color="#25304a" />
                      </svg>
                       <span className="exercise-note-label">{label}
                         {beat.rating && <span aria-hidden="true">
                           {beat.rating === 'perfect' || beat.rating === 'good' ? ' ✓' : ' ×'}
                         </span>}
                       </span>
                    </div>
                  );
                } else {
                  // Rhythmic Beat
                  const lane = visibleSounds.findIndex(row => row.sound === (beat.sound || 'clap'));
                  const topY = rhythmY(Math.max(0, lane));
                  if (notation === 'conventional') return (
                    <svg key={beat.id} className="absolute overflow-visible pointer-events-none" width="32" height="28"
                      style={{ left: leftPos - 16, top: topY - 14 }} aria-hidden="true">
                      <StaffGlyph x={16} y={14} duration={beat.durationSteps}
                        color={beat.matched ? '#0f766e' : '#25304a'} />
                    </svg>
                  );
                  return (
                    <div
                      key={beat.id}
                      className={`absolute z-10 w-9 h-9 rounded-2xl flex items-center justify-center text-sm font-black shadow-md border-2 ${
                        beat.rating === 'perfect'
                          ? 'bg-emerald-400 text-white border-emerald-600 ring-2 ring-emerald-300'
                          : beat.rating === 'good'
                          ? 'bg-amber-400 text-amber-950 border-amber-600 ring-2 ring-amber-300'
                          : beat.rating === 'missed'
                          ? 'bg-rose-200 text-rose-600 border-rose-300 opacity-60'
                          : 'bg-amber-400 text-amber-950 border-slate-800'
                      }`}
                      style={{
                        left: 0,
                        transform: `translate3d(${leftPos}px, 0, 0)`,
                        top: `${topY - 18}px`,
                        width: Math.max(22, beat.durationSteps * pixelsPerStep - 2),
                      }}
                    >
                      <span className="text-lg">
                        {visibleSounds[lane]?.icon || '🎵'}
                      </span>
                      {beat.rating && (
                        <span className="absolute -top-2 -right-2 text-[10px]">
                          {beat.rating === 'perfect' && '⭐'}
                          {beat.rating === 'good' && '👍'}
                          {beat.rating === 'missed' && '❌'}
                        </span>
                      )}
                    </div>
                  );
                }
              })}
            </div>
            <ExerciseLyrics notes={lyricNotes} scoreStep={scoreStep} />
            <div className="exercise-transport">
            <progress className="lesson-progress" aria-label="Avanzamento esercizio" max={effectiveTotalSteps}
               value={Math.min(effectiveTotalSteps, Math.max(0, scoreStep))} />
            </div>

            {isMelodic ? (
               <div className="lesson-live-instrument">
                 <div className="lesson-instrument-toolbar">
                   <p>{inputMode === 'singing' ? 'Canta seguendo il rigo.' :
                     'Suona quando la nota raggiunge la linea.'}</p>
                   {inputMode !== 'singing' && instrumentChoice}
                 </div>
                 {inputMode !== 'singing' && <>{accidentals}{melodyInstrument}</>}
               </div>
            ) : isPercussionMic ? (
              <div className="percussion-mic-live percussion-mic-live-large">
                <div className="percussion-mic-live-copy">
                  <Mic className="w-5 h-5" aria-hidden="true" />
                  <div>
                    <strong>{micActive ? 'Microfono in ascolto' : 'Microfono spento'}</strong>
                    <span>Batti il gesto quando il simbolo raggiunge il bersaglio.</span>
                  </div>
                </div>
                <div className="percussion-mic-last" role="status" aria-live="polite">
                  <span>Ultimo colpo</span>
                  <b>{lastMicHit ? (FAMILY_SHORT[lastMicHit.family] || '—') : '—'}</b>
                </div>
                <div className="percussion-mic-meter" role="meter" aria-label="Livello del microfono"
                  aria-valuemin={0} aria-valuemax={Number(micScaleMax.toFixed(3))}
                  aria-valuenow={Number(micLevel.toFixed(3))}>
                  <div className="percussion-mic-meter-fill" style={{ width: `${micLevelPercent}%` }} />
                  <div className="percussion-mic-meter-threshold" style={{ left: `${micThresholdPercent}%` }} />
                </div>
                <small>Il microfono verifica la famiglia del gesto · soglia {micThreshold.toFixed(3)}</small>
              </div>
            ) : (
               <div className="exercise-pads exercise-pads-rhythm">
                 <RhythmPads sounds={visibleSounds} pressed={activePressedPitch} onPlay={handlePitchTap}
                   showPulseCue={visibleSounds.length === 1} />
                 {/* Giant Spacebar Tap Button */}
                 {visibleSounds.length > 1 && <button
                   onPointerDown={e => { if (e.button === 0) handleUniversalTap(e.timeStamp); }}
                   onClick={e => { if (e.detail === 0) handleUniversalTap(e.timeStamp); }}
                  className="exercise-tap btn-playful flex flex-col items-center justify-center font-bold cursor-pointer select-none bg-slate-100 text-slate-800"
                 >
                   <span>Solo pulsazione</span>
                   <span className="exercise-key-hint text-[11px] font-semibold opacity-90">
                    Barra spaziatrice
                  </span>
                 </button>}
              </div>
            )}
          </section>
        )}

        {gameState === 'finished' && result && (classMode ? (
          <div className="exercise-card repertoire-card mx-auto" role="status">
            <h3>Fine del brano</h3>
            <p>Riprovate cambiando la dinamica, oppure proseguite con la valutazione del maestro.</p>
            <button type="button" className="lesson-teacher" onClick={startSession}>Riesegui con la classe</button>
          </div>
        ) : (
          <div className="lesson-results text-center max-w-lg p-6 bg-white rounded-3xl shadow-playful animate-fade-in my-auto">
            {/* Stars */}
            {!abActive && !result.unverifiedGestures && <div aria-hidden="true" className="flex items-center justify-center gap-3 mb-2">
              {[1, 2, 3].map((starIdx) => (
                <div
                  key={starIdx}
                  className={`transition-all duration-300 transform ${
                    starIdx <= result.stars
                      ? 'text-amber-400 scale-125 drop-shadow-md'
                      : 'text-slate-200 scale-90'
                  }`}
                >
                  <Star className="w-12 h-12 fill-current" />
                </div>
              ))}
            </div>}

            <h3 className="text-2xl font-black text-slate-800 mb-1">
              {abActive ? `Prova delle battute ${practiceStartBar + 1}–${practiceEndBar + 1}`
                : result.unverifiedGestures ? 'Prova di pulsazione'
                  : `Fine della missione · ${result.stars} ${result.stars === 1 ? 'stella' : 'stelle'} su 3`}
            </h3>
            <p className="text-sm font-bold text-amber-800 mb-5">{result.verdict}</p>

            {/* Score Stats Grid */}
            <div className="grid grid-cols-3 gap-3 p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200 mb-5">
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-slate-500">Attacchi a tempo</span>
                <span className="text-2xl font-black text-emerald-700">{result.onTimeCount}/{result.total}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-slate-500">Perfetti</span>
                <span className="text-2xl font-black text-emerald-600">{result.perfectCount}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-slate-500">A Tempo</span>
                <span className="text-2xl font-black text-amber-600">{result.goodCount}</span>
              </div>
            </div>
            <p className="lesson-next-tip">{result.wrongPitchCount
              ? `Da ripassare: ${result.wrongPitchCount} ${isMelodic ? 'note' : 'gesti'}. Prova prima con lo strumento, senza punteggio.`
              : result.missedCount || result.extraCount
                ? 'Riascolta l’esempio lento: conta la pulsazione anche durante le pause.'
                : 'Ora prova senza accompagnamento, oppure concentrati sui cambi di dinamica.'}</p>
            {result.restsTotal > 0 && <p>Pause rispettate: {result.restsObserved}/{result.restsTotal}</p>}
            {Number.isInteger(result.firstIssueBar) && result.firstIssueBar < practiceEndBar - practiceStartBar + 1 && (
              <button type="button" className="editor-icon" onClick={() => {
                const bar = practiceStartBar + result.firstIssueBar;
                setPracticeStartBar(Math.max(0, bar - 1));
                setPracticeEndBar(bar);
                setGameState('ready');
              }}>Prepara la battuta {practiceStartBar + result.firstIssueBar + 1}</button>
            )}
            {isPercussionMic && (
              <p className="lesson-microphone-note">
                Prova con il microfono: il punteggio verifica la famiglia del gesto
                (basso, medio, acuto). Per distinguere ogni singolo strumento usa i pad.
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button type="button" className="editor-icon" onClick={() => setGameState('ready')}>Torna alla prova</button>
              <button
                onClick={startSession}
                className="btn-playful flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Riprova</span>
              </button>

              {onNextLevel && !abActive && result.stars > 0 && (
                <button
                  onClick={onNextLevel}
                  className="btn-playful flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black flex items-center justify-center gap-2 shadow-emerald-200"
                >
                  <span>{nextLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {diagnostics && <ExerciseDiagnostics stageRef={liveStage} running={running} />}
    </div>
  );
}
