import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MusicWorld from './MusicWorld';
import { badgesManager } from '../engine/Badges';
import {
  AlertTriangle, CheckCircle2, Copy, Download, Headphones, Loader2, Mic,
  Plus, Redo2, Repeat, Scissors, Settings2, SlidersHorizontal, Square, Trash2,
  Undo2, Upload, Volume2, VolumeX, X, ZoomIn, ZoomOut,
} from 'lucide-react';
import AudioTimeline, { LANE_HEIGHT, RULER_HEIGHT, Waveform } from './audio/AudioTimeline';
import DeviceSettings from './DeviceSettings';
import FloatingMixer from './FloatingMixer';
import { audioErrorMessage } from '../engine/AudioDevices';
import {
  addClip, addEffect, addTrack, createClip, createProject, createTrack, deleteClip,
  duplicateClip, findClip, firstArmedTrack, moveClip, projectContentEnd,
  removeEffect, removeTrack, setArmedTrack, setClipFade, splitClip, trimClip, TRACK_COLORS,
  updateClip, updateEffect, updateTrack, audibleTracks,
} from '../engine/audio/AudioProject';
import { audioStudioEngine } from '../engine/audio/AudioStudioEngine';
import { audioProjectStore } from '../engine/audio/AudioProjectStore';
import { audioBufferToWav, downloadBlob, formatClock, safeFilename } from '../engine/audio/audioFormat';
import { EFFECT_DEFS } from '../engine/audio/effects';
import { recordingStore } from '../engine/RecordingStore';
import { profile } from '../engine/Profile';
import { useModalFocus } from '../hooks/useModalFocus';

const TIME_SIGNATURES = [
  { id: '2/4', beats: 2, unit: 4 },
  { id: '3/4', beats: 3, unit: 4 },
  { id: '4/4', beats: 4, unit: 4 },
  { id: '6/8', beats: 6, unit: 8 },
];

function formatParamValue(param, value) {
  if (param.step < 0.01) return Number(value).toFixed(3);
  if (param.step < 0.1) return Number(value).toFixed(2);
  if (param.step < 1) return Number(value).toFixed(1);
  return String(Math.round(Number(value)));
}

export default function AudioStudio({ isOpen, onClose }) {
  const dialogRef = useRef(null);
  const fileRef = useRef(null);
  const projectRef = useRef(null);
  const gestureBase = useRef(null);
  const history = useRef({ past: [], future: [] });
  const lastFxHistory = useRef(0);
  const headerScrollRef = useRef(null);

  const [project, setProject] = useState(null);
  const [assets, setAssets] = useState({});
  const [loading, setLoading] = useState(true);
  const [enginePhase, setEnginePhase] = useState('idle');
  const [advanced,setAdvanced]=useState(false);
  const [preparing,setPreparing]=useState(false);
  const [starting,setStarting]=useState(false);
  const [unsaved,setUnsaved]=useState(null);
  const [position, setPosition] = useState(0);
  const [selectedClipId, setSelectedClipId] = useState(null);
  const [pps, setPps] = useState(90);
  const [loop, setLoop] = useState(false);
  const [metronome, setMetronome] = useState(true);
  const [snap, setSnap] = useState(true);
  const [countInBars, setCountInBars] = useState(1);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saveState, setSaveState] = useState('saved');
  const [fxTrackId, setFxTrackId] = useState(null);
  const [showDevices, setShowDevices] = useState(false);
  const [legacyOpen, setLegacyOpen] = useState(false);
  const [legacyRecordings, setLegacyRecordings] = useState([]);
  const [, setHistoryTick] = useState(0);

  const isPlaying = enginePhase === 'playing';
  const isRecording = enginePhase === 'recording' || enginePhase === 'countin';
  const selected = useMemo(() => (project && selectedClipId ? findClip(project, selectedClipId) : null),
    [project, selectedClipId]);
  const fxTrack = useMemo(() => (project?.tracks.find(track => track.id === fxTrackId) || null),
    [project, fxTrackId]);
  const audioTracks = useMemo(() => (project ? audibleTracks(project) : []), [project]);

  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  useEffect(() => audioStudioEngine.subscribe(snapshot => {
    setEnginePhase(snapshot.phase);
    setPosition(snapshot.position);
  }), []);

  useEffect(() => {
    if (!isOpen) return undefined;
    let alive = true;
    setAdvanced(false);
    setPreparing(false);
    setShowDevices(false);
    setFxTrackId(null);
    setLegacyOpen(false);
    setLoading(true);
    setError('');
    setMessage('');
    setSelectedClipId(null);
    history.current = { past: [], future: [] };
    audioStudioEngine.setPosition(0);
    (async () => {
      try {
        let loaded = await audioProjectStore.loadOrCreateProject();
        if (!loaded.tracks.length) {
          loaded = addTrack(loaded, createTrack({ name: 'Voce 1', color: TRACK_COLORS[0] }));
          loaded = setArmedTrack(loaded, loaded.tracks[0].id, true);
        } else if (!loaded.tracks.some(track => track.armed)) {
          loaded = setArmedTrack(loaded, loaded.tracks[0].id, true);
        }
        const assetList = await audioProjectStore.listAssets();
        if (!alive) return;
        setProject(loaded);
        projectRef.current = loaded;
        setAssets(Object.fromEntries(assetList.map(asset => [asset.id, asset])));
        setPosition(0);
        setLoading(false);
      } catch (loadError) {
        if (!alive) return;
        setError(`Non riesco ad aprire lo studio audio: ${loadError.message}`);
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
      audioStudioEngine.close().catch(() => {});
    };
  }, [isOpen]);

  const persistProject = useCallback(async snapshot => {
    if (!snapshot) return;
    setSaveState('saving');
    try {
      await audioProjectStore.saveProject(snapshot);
      setSaveState('saved');
    } catch (saveError) {
      setSaveState('error');
      setError(`Salvataggio non riuscito: ${saveError.message}`);
      throw saveError;
    }
  }, []);

  useEffect(() => {
    if (!isOpen || loading || !project) return undefined;
    setSaveState('saving');
    const timer = setTimeout(() => {
      persistProject(project).catch(() => {});
    }, 650);
    return () => clearTimeout(timer);
  }, [project, isOpen, loading, persistProject]);

  const pushHistory = useCallback(snapshot => {
    if (!snapshot) return;
    history.current.past.push(snapshot);
    if (history.current.past.length > 60) history.current.past.shift();
    history.current.future = [];
    setHistoryTick(tick => tick + 1);
  }, []);

  const applyProject = useCallback((next, { record = true } = {}) => {
    const current = projectRef.current;
    if (!current || !next || next === current) return;
    if (record) pushHistory(current);
    projectRef.current = next;
    setProject(next);
  }, [pushHistory]);

  const previewProject = useCallback(next => {
    projectRef.current = next;
    setProject(next);
  }, []);

  const beginGesture = useCallback(() => {
    gestureBase.current = projectRef.current;
  }, []);

  const endGesture = useCallback(() => {
    if (gestureBase.current && gestureBase.current !== projectRef.current) {
      pushHistory(gestureBase.current);
    }
    gestureBase.current = null;
  }, [pushHistory]);

  const undo = useCallback(() => {
    const previous = history.current.past.pop();
    if (!previous) return;
    history.current.future.push(projectRef.current);
    projectRef.current = previous;
    setProject(previous);
    setSelectedClipId(null);
    setHistoryTick(tick => tick + 1);
  }, []);

  const redo = useCallback(() => {
    const next = history.current.future.pop();
    if (!next) return;
    history.current.past.push(projectRef.current);
    projectRef.current = next;
    setProject(next);
    setSelectedClipId(null);
    setHistoryTick(tick => tick + 1);
  }, []);

  const close = useCallback(async () => {
    if(busy||starting||unsaved)return;
    if (enginePhase === 'recording' || enginePhase === 'countin') {
      setError('Ferma la registrazione prima di chiudere lo studio.');
      return;
    }
    if (enginePhase === 'playing') audioStudioEngine.stopPlayback();
    // The debounce is cleared when the dialog closes: flush the last edit so
    // closing immediately after a trim or a fade never loses it.
    try { if(!loading&&project)await persistProject(projectRef.current); }
    catch {
      if(!window.confirm('Salvataggio non riuscito. Chiudere e perdere le modifiche non salvate?'))return;
    }
    onClose();
  }, [busy, starting, unsaved, loading, project, enginePhase, onClose, persistProject]);

  useModalFocus(isOpen, dialogRef, close);

  const refreshAssets = useCallback(async () => {
    const list = await audioProjectStore.listAssets();
    setAssets(prev => ({ ...prev, ...Object.fromEntries(list.map(asset => [asset.id, asset])) }));
  }, []);

  const setPlayhead = useCallback(next => {
    const value = Math.max(0, Number(next) || 0);
    setPosition(value);
    audioStudioEngine.setPosition(value);
  }, []);

  const seek = useCallback(next => {
    if (enginePhase === 'playing') audioStudioEngine.stopPlayback();
    if (enginePhase === 'recording' || enginePhase === 'countin') {
      setError('Interrompi la registrazione prima di spostare il cursore.');
      return;
    }
    setPlayhead(next);
  }, [enginePhase, setPlayhead]);

  const addRecordedClip = useCallback(result => {
    if (!result) return;
    const current = projectRef.current;
    if (!current) return;
    setAssets(prev => ({ ...prev, [result.asset.id]: result.asset }));
    const trackId = result.trackId || firstArmedTrack(current)?.id || current.tracks[0]?.id;
    if (!trackId) return;
    const clip = createClip({
      assetId: result.asset.id,
      name: result.asset.name,
      start: result.start,
      duration: result.duration,
      sourceDuration: result.duration,
    });
    const next = addClip(current, trackId, clip);
    applyProject(next);
    setSelectedClipId(clip.id);
    setPosition(result.start + result.duration);
    audioStudioEngine.setPosition(result.start + result.duration);
  }, [applyProject]);

  const stopRecording = useCallback(async () => {
    setBusy('Fermo e salvo la registrazione…');
    setError('');
    try {
      const result = await (unsaved?audioStudioEngine.saveTake(unsaved):audioStudioEngine.stopRecording());
      if (result) {
        setUnsaved(null);
        addRecordedClip(result);
        setMessage(`Registrazione aggiunta: ${formatClock(result.duration)} sulla traccia scelta.`);
      } else {
        setMessage('Registrazione interrotta prima di raccogliere abbastanza audio.');
      }
    } catch (stopError) {
      if(stopError.take){setUnsaved(stopError.take);setAdvanced(false);setShowDevices(false);setLegacyOpen(false);setFxTrackId(null);}
      setMessage('');
      setError(`Registrazione non salvata: ${stopError.message}`);
    } finally {
      setBusy('');
    }
  }, [addRecordedClip,unsaved]);

  const togglePlay = useCallback(async () => {
    if (enginePhase === 'playing') {
      audioStudioEngine.stopPlayback();
      return;
    }
    if (isRecording) {
      await stopRecording();
      return;
    }
    const current = projectRef.current;
    if (!current) return;
    setError('');
    const from = position >= projectContentEnd(current) - 0.02 ? 0 : position;
    if (enginePhase === 'idle') audioStudioEngine.setPosition(from);
    setPosition(from);
    try {
      const played = await audioStudioEngine.play(current, { from, loop, metronome });
      if (!played) setError('La riproduzione non è partita. Controlla le uscite audio.');
    } catch (playError) {
      setError(audioErrorMessage(playError));
    }
  }, [enginePhase, isRecording, loop, metronome, position, stopRecording]);

  const startRecording = useCallback(async () => {
    if(starting||busy)return;
    if (isRecording) {
      await stopRecording();
      return;
    }
    if (enginePhase === 'playing') audioStudioEngine.stopPlayback();
    const original = projectRef.current;
    if (!original) return;
    let current = original;
    if (!current.tracks.length) {
      current = addTrack(current, createTrack({ name: 'Voce 1', color: TRACK_COLORS[0] }));
    }
    let track = firstArmedTrack(current);
    if (!track) {
      current = setArmedTrack(current, current.tracks[0].id, true);
      track = current.tracks[0];
    }
    if (current !== original) applyProject(current);
    setError('');
    setMessage('');
    setPreparing(false);
    setStarting(true);
    try {
      const started = await audioStudioEngine.startRecording(current, {
        trackId: track.id,
        from: position,
        countInBars,
        metronome,
      });
      if (started.started) {
        setMessage(countInBars > 0
          ? `Conteggio di ${countInBars} ${countInBars===1?'battuta':'battute'}: preparati…`
          : 'Registrazione in corso.');
      }
    } catch (recordError) {
      audioStudioEngine.stopInput();
      setError(audioErrorMessage(recordError));
    } finally {
      setStarting(false);
    }
  }, [applyProject, busy, starting, countInBars, enginePhase, isRecording, metronome, position, stopRecording]);

  const toggleMute = track => applyProject(updateTrack(projectRef.current, track.id, { muted: !track.muted }));
  const toggleSolo = track => applyProject(updateTrack(projectRef.current, track.id, { solo: !track.solo }));
  const armTrack = track => applyProject(setArmedTrack(projectRef.current, track.id, true));
  const changeTrack = (track, patch) => {
    if (patch.gain != null) audioStudioEngine.setTrackGain(track.id, patch.gain);
    applyProject(updateTrack(projectRef.current, track.id, patch));
  };

  const addNewTrack = () => {
    const current = projectRef.current;
    if (!current) return;
    const track = createTrack({
      name: `Traccia ${current.tracks.length + 1}`,
      color: TRACK_COLORS[current.tracks.length % TRACK_COLORS.length],
    });
    applyProject(addTrack(current, track));
    setMessage(`Aggiunta ${track.name}.`);
  };

  const deleteTrack = track => {
    const current = projectRef.current;
    if (current.tracks.length <= 1) {
      setError('Deve restare almeno una traccia.');
      return;
    }
    if (track.clips.length && !window.confirm(`Eliminare «${track.name}» e i suoi ${track.clips.length} clip?`)) return;
    if (selected?.track.id === track.id) setSelectedClipId(null);
    if (fxTrackId === track.id) setFxTrackId(null);
    applyProject(removeTrack(current, track.id));
  };

  const editorCommand = (command, clip, extra) => {
    const current = projectRef.current;
    if (!current || !clip) return;
    if (command === 'delete') {
      applyProject(deleteClip(current, clip.id));
      setSelectedClipId(null);
    } else if (command === 'nudge') {
      applyProject(updateClip(current, clip.id, { start: Math.max(0, clip.start + extra) }));
    }
  };

  const previewMove = (clipId, { start, trackIndex }) => {
    const current = projectRef.current;
    if (!current) return;
    const index = Math.max(0, Math.min(current.tracks.length - 1, trackIndex));
    const track = current.tracks[index];
    if (!track) return;
    previewProject(moveClip(current, clipId, { trackId: track.id, start }));
  };

  const previewTrim = (clipId, edge, seconds) => {
    const current = projectRef.current;
    if (!current) return;
    previewProject(trimClip(current, clipId, edge, seconds));
  };

  const previewFade = (clipId, edge, seconds) => {
    const current = projectRef.current;
    if (!current) return;
    previewProject(setClipFade(current, clipId, edge, seconds));
  };

  const splitSelected = () => {
    const current = projectRef.current;
    if (!current || !selected) return;
    const clip = selected.clip;
    if (position <= clip.start + 0.05 || position >= clip.start + clip.duration - 0.05) {
      setError('Porta il cursore dentro il clip da dividere.');
      return;
    }
    applyProject(splitClip(current, clip.id, position));
    setSelectedClipId(null);
    setMessage('Clip diviso nel punto del cursore.');
  };

  const duplicateSelected = () => {
    const current = projectRef.current;
    if (!current || !selected) return;
    applyProject(duplicateClip(current, selected.clip.id));
    setMessage('Clip duplicato dopo l’originale.');
  };

  const deleteSelected = () => {
    const current = projectRef.current;
    if (!current || !selected) return;
    applyProject(deleteClip(current, selected.clip.id));
    setSelectedClipId(null);
  };

  const normalizeSelected = () => {
    const current = projectRef.current;
    if (!current || !selected) return;
    const peaks = assets[selected.clip.assetId]?.peaks || [];
    const peak = peaks.reduce((max, value) => Math.max(max, value || 0), 0);
    if (peak < 0.001) {
      setError('Il clip è silenzioso: non posso normalizzarlo.');
      return;
    }
    const gain = Math.max(0.1, Math.min(4, 0.9 / peak));
    applyProject(updateClip(current, selected.clip.id, { gain }));
    setMessage(`Volume del clip portato a ${gain.toFixed(2)}× (picco ${Math.round(peak * 100)}%).`);
  };

  const updateSelectedClip = patch => {
    const current = projectRef.current;
    if (!current || !selected) return;
    applyProject(updateClip(current, selected.clip.id, patch));
  };

  const importFiles = async files => {
    const list = [...(files || [])];
    if (!list.length) return;
    setBusy('Importo i file audio…');
    setError('');
    try {
      const base = projectRef.current;
      if (!base) return;
      let current = base;
      if (!current.tracks.length) {
        current = addTrack(current, createTrack({ name: 'Traccia 1', color: TRACK_COLORS[0] }));
        current = setArmedTrack(current, current.tracks[0].id, true);
      }
      const targetId = firstArmedTrack(current)?.id || current.tracks[0].id;
      let cursor = position;
      const imported = {};
      for (const file of list) {
        const { asset, buffer } = await audioStudioEngine.importFile(file);
        imported[asset.id] = asset;
        const clip = createClip({
          assetId: asset.id,
          name: asset.name,
          start: cursor,
          duration: buffer.duration,
          sourceDuration: buffer.duration,
        });
        current = addClip(current, targetId, clip);
        cursor += buffer.duration + 0.2;
      }
      applyProject(current);
      setAssets(prev => ({ ...prev, ...imported }));
      setMessage(`${list.length === 1 ? 'File importato' : `${list.length} file importati`} nella traccia scelta.`);
    } catch (importError) {
      setError(`Importazione non riuscita: ${importError.message}`);
    } finally {
      setBusy('');
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const openLegacy = async () => {
    setError('');
    try {
      const list = await recordingStore.list();
      setLegacyRecordings(list);
      setLegacyOpen(true);
    } catch (legacyError) {
      setError(`Registrazioni salvate non disponibili: ${legacyError.message}`);
    }
  };

  const importLegacy = async recording => {
    setBusy(`Importo «${recording.label}»…`);
    setError('');
    try {
      const { asset, buffer } = await audioStudioEngine.importBlob(recording.blob, recording.label);
      const current = projectRef.current;
      if (!current) return;
      let base = current;
      if (!base.tracks.length) base = addTrack(base, createTrack({ name: 'Voce 1', color: TRACK_COLORS[0] }));
      const targetId = firstArmedTrack(base)?.id || base.tracks[0].id;
      const clip = createClip({
        assetId: asset.id, name: asset.name, start: position,
        duration: buffer.duration, sourceDuration: buffer.duration,
      });
      applyProject(addClip(base, targetId, clip));
      setAssets(prev => ({ ...prev, [asset.id]: asset }));
      setMessage(`«${recording.label}» importata nello studio.`);
      setLegacyOpen(false);
    } catch (legacyError) {
      setError(`Importazione non riuscita: ${legacyError.message}`);
    } finally {
      setBusy('');
    }
  };

  const exportMix = async () => {
    const current = projectRef.current;
    if (!current) return;
    if (!current.tracks.some(track => track.clips.length)) {
      setError('Non ci sono clip da esportare.');
      return;
    }
    setBusy('Rendo il mix…');
    setError('');
    try {
      const buffer = await audioStudioEngine.renderProject(current);
      downloadBlob(audioBufferToWav(buffer), `${safeFilename(current.name)}-mix.wav`);
      const earned=badgesManager.award('producer');
      setMessage(`Mix esportato: ${buffer.duration.toFixed(1)} secondi, WAV 16 bit.${earned?' ★ Distintivo In studio':''}`);
    } catch (renderError) {
      setError(`Esportazione non riuscita: ${renderError.message}`);
    } finally {
      setBusy('');
    }
  };

  const exportStems = async () => {
    const current = projectRef.current;
    if (!current || !current.tracks.length) {
      setError('Non ci sono tracce da esportare.');
      return;
    }
    setBusy('Rendo gli stem delle tracce…');
    setError('');
    try {
      const stems = await audioStudioEngine.renderStems(current);
      let index = 0;
      for (const stem of stems) {
        index++;
        downloadBlob(
          audioBufferToWav(stem.buffer),
          `${safeFilename(current.name)}-${String(index).padStart(2, '0')}-${safeFilename(stem.track.name)}.wav`,
        );
        // Browsers throttle multiple downloads; a short gap keeps all files.
        await new Promise(resolve => setTimeout(resolve, 220));
      }
      setMessage(`${stems.length} stem WAV esportati. Puoi lavorarli con VST3/AU in un DAW e reimportarli.`);
    } catch (stemError) {
      setError(`Esportazione stem non riuscita: ${stemError.message}`);
    } finally {
      setBusy('');
    }
  };

  const addEffectToTrack = type => {
    if (!fxTrack) return;
    applyProject(addEffect(projectRef.current, fxTrack.id, type));
  };

  const changeEffect = (effectId, patch, { coalesce = false } = {}) => {
    if (!fxTrack) return;
    const current = projectRef.current;
    if (!current) return;
    if (coalesce) {
      const now = Date.now();
      if (now - lastFxHistory.current > 700) pushHistory(current);
      lastFxHistory.current = now;
      previewProject(updateEffect(current, fxTrack.id, effectId, patch));
    } else {
      applyProject(updateEffect(current, fxTrack.id, effectId, patch));
    }
  };

  useEffect(() => {
    if (!isOpen||loading||!project) return undefined;
    const onKeyDown = event => {
      const tag = event.target?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || event.target?.isContentEditable) return;
      const meta = event.metaKey || event.ctrlKey;
      if(event.repeat||busy||starting||unsaved)return;
      if (advanced&&!isRecording&&meta && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) redo(); else undo();
      } else if (event.code === 'Space'&&tag!=='BUTTON') {
        event.preventDefault();
        togglePlay();
      } else if (event.key.toLowerCase() === 'r' && !meta) {
        event.preventDefault();
        if(isRecording)startRecording();else setPreparing(true);
      } else if (advanced&&!isRecording&&(event.key === 'Delete' || event.key === 'Backspace')) {
        if (selected) {
          event.preventDefault();
          deleteSelected();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, loading, project, busy, starting, unsaved, advanced, isRecording, redo, startRecording, selected, togglePlay, undo]);

  if (!isOpen) return null;

  if (loading || !project) {
    return (
      <div className="studio-overlay audio-studio-overlay" role="presentation">
        <div ref={dialogRef} className="studio-dialog audio-studio-dialog" role="dialog" aria-modal="true"
          aria-label="Studio audio" tabIndex={-1}>
          <div className="audio-studio-loading">
            <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
            <p>Apro lo studio audio…</p>
            {error && <p role="alert">{error}</p>}
            <button type="button" className="editor-icon" onClick={close}>Chiudi studio</button>
          </div>
        </div>
      </div>
    );
  }

  const signature = `${project.timeSignature.beats}/${project.timeSignature.unit}`;
  const canUndo = history.current.past.length > 0;
  const canRedo = history.current.future.length > 0;
  const armed=firstArmedTrack(project)??project.tracks[0];
  const locked=starting||isRecording||!!busy||!!unsaved;

  return (
    <div className="studio-overlay audio-studio-overlay" role="presentation">
      <div ref={dialogRef} className={`studio-dialog audio-studio-dialog ${advanced?'':'audio-guided'}`} role="dialog" aria-modal="true"
        aria-labelledby="audio-studio-title" tabIndex={-1}>
        {advanced&&<FloatingMixer tracks={project.tracks} changeTrack={changeTrack} />}
        <header className="audio-studio-header">
          <div className="audio-studio-title">
            <span className="audio-studio-mark" aria-hidden="true"><MusicWorld world={1} singing={isRecording} stars={Number(badgesManager.has('producer'))}/></span>
            <div>
              <h2 id="audio-studio-title">Studio audio</h2>
              <p>Profilo {profile} · {advanced?'Monta le tracce ed esporta il mix.':'Prepara, registra e riascolta.'}</p>
            </div>
          </div>
          <label className="audio-project-name">
            <span>Progetto</span>
            <input value={project.name} onChange={event => previewProject({
              ...projectRef.current,
              name: event.target.value,
              updatedAt: Date.now(),
            })} aria-label="Nome del progetto audio" />
          </label>
          <span className={`audio-save-state ${saveState}`} aria-live="polite">
            {unsaved?'Audio non salvato':saveState === 'saving' ? 'Salvataggio…' : saveState === 'error' ? 'Non salvato' : 'Salvato'}
          </span>
          <div className="audio-header-actions">
            <button type="button" className="editor-icon" disabled={locked} onClick={()=>{
              setPreparing(false);setShowDevices(false);setFxTrackId(null);setAdvanced(!advanced);
            }}>{advanced?'Vista essenziale':'Montaggio avanzato'}</button>
            <button type="button" className="editor-icon" disabled={locked} onClick={() => setShowDevices(value => !value)}
              aria-expanded={showDevices}>
              <Settings2 className="w-4 h-4" aria-hidden="true" />
              Dispositivi
            </button>
            <button type="button" className="audio-icon-button" disabled={locked} onClick={close} aria-label="Chiudi studio audio">
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {showDevices && (
          <div className="audio-device-drawer">
            <DeviceSettings compact />
            <button type="button" className="editor-icon" onClick={() => setShowDevices(false)}>Chiudi dispositivi</button>
          </div>
        )}

        {preparing&&<section className="audio-consent" aria-label="Prepara la registrazione">
          <strong>Vuoi usare il microfono?</strong>
          <p>Chiedi il permesso a chi è presente. La registrazione verrà salvata su questo dispositivo nel profilo {profile}, sulla traccia «{armed?.name||'Voce 1'}».</p>
          <p>{countInBars?`Prima di iniziare: ${countInBars===1?'una battuta':'due battute'} di conteggio.`:'Inizio senza conteggio.'}</p>
          <div className="creation-switch">
            <button className="editor-icon" disabled={locked} onClick={startRecording}>Avvia registrazione</button>
            <button className="editor-icon" onClick={()=>setPreparing(false)}>Annulla</button>
          </div>
        </section>}
        {unsaved&&<section className="audio-consent" aria-label="Recupera la registrazione">
          <strong>La registrazione è solo in memoria. Se ricarichi la pagina la perderai.</strong>
          <div className="creation-switch">
            <button className="editor-icon" disabled={!!busy} onClick={stopRecording}>Riprova a salvare l’audio</button>
            <button className="editor-icon" disabled={!!busy} onClick={()=>downloadBlob(audioBufferToWav(unsaved.buffer),`${safeFilename(unsaved.name)}.wav`)}>Scarica copia WAV</button>
            <button className="editor-icon" disabled={!!busy} onClick={()=>{
              if(window.confirm('Eliminare la registrazione non salvata?')){setUnsaved(null);setError('');}
            }}>Scarta registrazione</button>
          </div>
        </section>}
        {!advanced&&!unsaved&&<div className="audio-simple-controls">
          <label>Traccia <select value={armed?.id??''} disabled={locked||!armed}
            onChange={event=>armTrack(project.tracks.find(track=>track.id===event.target.value))}>
            {project.tracks.map((track,i)=><option key={track.id} value={track.id}>{track.name||`Traccia ${i+1}`}</option>)}
          </select></label>
          <button className="editor-icon" disabled={locked||preparing} onClick={()=>seek(0)}>Torna all’inizio</button>
          <button className="editor-icon" disabled={locked||preparing||!projectContentEnd(project)} onClick={togglePlay}>
            {isPlaying?'Ferma ascolto':'Riascolta'}</button>
          {!preparing&&<button className="editor-icon" disabled={starting||!!busy}
            onClick={()=>isRecording?startRecording():setPreparing(true)}>
            {isRecording?'■ Ferma e salva':starting?'Apro il microfono…':'Prepara registrazione'}</button>}
          <output aria-label="Posizione del cursore">{enginePhase==='countin'?'Conteggio · ':isRecording?'● REC · ':''}{formatClock(position)}</output>
        </div>}
        {advanced&&<div className="audio-transport" role="toolbar" aria-label="Trasporto dello studio audio">
          <div className="audio-transport-main">
            <button type="button" className={`audio-transport-button ${isPlaying ? 'is-active' : ''}`}
              disabled={locked||preparing} onClick={togglePlay} aria-label={isPlaying ? 'Ferma la riproduzione' : 'Riproduci'}
              aria-pressed={isPlaying}>
              {isPlaying ? <Square className="w-4 h-4" /> : <span className="audio-play-triangle" aria-hidden="true" />}
            </button>
            <button type="button" className={`audio-record-button ${isRecording ? 'is-active' : ''}`}
              disabled={starting||!!busy||preparing} onClick={()=>isRecording?startRecording():setPreparing(true)} aria-label={isRecording ? 'Ferma la registrazione' : 'Prepara registrazione'}
              aria-pressed={isRecording}>
              <span aria-hidden="true" />
              {isRecording ? 'Ferma' : 'Prepara registrazione'}
            </button>
            <output className="audio-position" aria-label="Posizione del cursore">{formatClock(position)}</output>
            <span className="audio-transport-divider" aria-hidden="true" />
            <label className="audio-tempo">BPM
              <input type="number" min="40" max="240" value={project.bpm}
                onChange={event => applyProject({
                  ...projectRef.current,
                  bpm: Math.max(40, Math.min(240, Number(event.target.value) || 96)),
                  updatedAt: Date.now(),
                })} />
            </label>
            <label className="audio-tempo">Tempo
              <select value={signature} onChange={event => {
                const next = TIME_SIGNATURES.find(item => item.id === event.target.value) || TIME_SIGNATURES[2];
                applyProject({
                  ...projectRef.current,
                  timeSignature: { beats: next.beats, unit: next.unit },
                  updatedAt: Date.now(),
                });
              }}>
                {TIME_SIGNATURES.map(item => <option key={item.id} value={item.id}>{item.id}</option>)}
              </select>
            </label>
            <label className="audio-tempo">Conteggio
              <select value={countInBars} onChange={event => setCountInBars(Number(event.target.value))}
                aria-label="Battute di conteggio prima della registrazione">
                <option value={0}>Nessuno</option>
                <option value={1}>1 battuta</option>
                <option value={2}>2 battute</option>
              </select>
            </label>
            <button type="button" className={`audio-toggle ${metronome ? 'is-on' : ''}`}
              onClick={() => setMetronome(value => !value)} aria-pressed={metronome}>
              <span aria-hidden="true">⏱</span> Metronomo
            </button>
            <button type="button" className={`audio-toggle ${loop ? 'is-on' : ''}`}
              onClick={() => { setLoop(value => { audioStudioEngine.setLoop(!value); return !value; }); }}
              aria-pressed={loop}>
              <Repeat className="w-4 h-4" aria-hidden="true" /> Loop
            </button>
          </div>
          <div className="audio-transport-tools">
            <button type="button" className="audio-icon-button" onClick={undo} disabled={locked||!canUndo}
              aria-label="Annulla ultima modifica"><Undo2 className="w-4 h-4" /></button>
            <button type="button" className="audio-icon-button" onClick={redo} disabled={locked||!canRedo}
              aria-label="Ripeti modifica"><Redo2 className="w-4 h-4" /></button>
            <span className="audio-transport-divider" aria-hidden="true" />
            <button type="button" className="audio-icon-button" onClick={() => setPps(value => Math.max(32, value - 20))}
              aria-label="Riduci lo zoom"><ZoomOut className="w-4 h-4" /></button>
            <output className="audio-zoom-label" aria-label="Zoom della timeline">{Math.round(pps)} px/s</output>
            <button type="button" className="audio-icon-button" onClick={() => setPps(value => Math.min(420, value + 20))}
              aria-label="Aumenta lo zoom"><ZoomIn className="w-4 h-4" /></button>
            <button type="button" className={`audio-toggle ${snap ? 'is-on' : ''}`}
              onClick={() => setSnap(value => !value)} aria-pressed={snap}>Snap</button>
            <button type="button" className="editor-icon" disabled={locked} onClick={() => fileRef.current?.click()}>
              <Upload className="w-4 h-4" aria-hidden="true" /> Importa audio
            </button>
            <button type="button" className="editor-icon" disabled={locked} onClick={openLegacy}>Registrazioni</button>
            <button type="button" className="editor-icon" onClick={exportMix} disabled={locked}>
              <Download className="w-4 h-4" aria-hidden="true" /> Mix WAV
            </button>
            <button type="button" className="editor-icon" onClick={exportStems} disabled={locked}>
              Stem
            </button>
          </div>
          <input ref={fileRef} type="file" accept="audio/*" multiple hidden
            onChange={event => importFiles(event.target.files)} aria-label="Importa file audio" />
        </div>}

        {(busy || message || error) && (
          <div className={`audio-status ${error ? 'is-error' : busy ? 'is-busy' : ''}`} role={error?'alert':'status'}>
            {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {!busy && !error && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
            {error && <AlertTriangle className="w-4 h-4" aria-hidden="true" />}
            <span>{error || busy || (enginePhase==='recording'?'Registrazione in corso.':message)}</span>
            {saveState==='error'&&<button className="editor-icon" onClick={()=>{setError('');persistProject(projectRef.current).catch(()=>{});}}>Riprova a salvare</button>}
            {error && <button type="button" className="audio-status-close" onClick={() => setError('')}
              aria-label="Chiudi messaggio">✕</button>}
          </div>
        )}

        {!advanced?<section className="audio-overview" aria-label="Tracce e registrazioni">
          {project.tracks.map(track=><article key={track.id}>
            <h3>{track.name} · {Math.round(track.gain*100)}% {track.muted?'· Silenziata':track.solo?'· Solo':''}</h3>
            {!track.clips.length&&<p>Traccia vuota. Puoi registrare qui o importare un file nel montaggio avanzato.</p>}
            {track.clips.map(clip=><div key={clip.id}>
              <strong>{clip.name}</strong> · {formatClock(clip.duration)}
              <Waveform clip={clip} peaks={assets[clip.assetId]?.peaks} width={600}/>
              <button type="button" disabled={locked||preparing} className="editor-icon" onClick={()=>seek(clip.start)}>Vai a {formatClock(clip.start)}</button>
            </div>)}
          </article>)}
        </section>:<>
        <div className="audio-studio-workspace">
          <div className="audio-track-headers-wrap" ref={headerScrollRef}>
            <div className="audio-track-headers" style={{ paddingTop: `${RULER_HEIGHT}px` }}>
              {project.tracks.map(track => (
                <div key={track.id} className="audio-track-header" style={{ height: `${LANE_HEIGHT}px` }}>
                  <div className="audio-track-heading" style={{ '--track-color': track.color }}>
                    <span className="audio-track-dot" aria-hidden="true" />
                    <input value={track.name} aria-label={`Nome della traccia ${track.name}`}
                      onChange={event => changeTrack(track, { name: event.target.value })} />
                    <button type="button" className="audio-track-remove" disabled={locked} onClick={() => deleteTrack(track)}
                      aria-label={`Elimina ${track.name}`}><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="audio-track-buttons">
                    <button type="button" className={`audio-track-arm ${track.armed ? 'is-on' : ''}`}
                      disabled={locked} onClick={() => armTrack(track)} aria-pressed={track.armed}
                      aria-label={`Registra su ${track.name}`}>R</button>
                    <button type="button" className={track.muted ? 'is-on' : ''}
                      onClick={() => toggleMute(track)} aria-pressed={track.muted}
                      aria-label={`Silenzia ${track.name}`}><VolumeX className="w-3.5 h-3.5" /></button>
                    <button type="button" className={track.solo ? 'is-on' : ''}
                      onClick={() => toggleSolo(track)} aria-pressed={track.solo}
                      aria-label={`Solo ${track.name}`}>S</button>
                    <button type="button" onClick={() => setFxTrackId(track.id)}
                      aria-label={`Effetti di ${track.name}`}><SlidersHorizontal className="w-3.5 h-3.5" /> {track.effects.length || ''}</button>
                  </div>
                  <div className="audio-track-mix">
                    <label title="Volume">
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <input type="range" min="0" max="1.5" step="0.01" value={track.gain}
                        onChange={event => changeTrack(track, { gain: Number(event.target.value) })}
                        aria-label={`Volume di ${track.name}`} />
                    </label>
                    <label title="Panoramica">
                      <span aria-hidden="true">L</span>
                      <input type="range" min="-1" max="1" step="0.05" value={track.pan}
                        onChange={event => changeTrack(track, { pan: Number(event.target.value) })}
                        aria-label={`Panoramica di ${track.name}`} />
                      <span aria-hidden="true">R</span>
                    </label>
                  </div>
                </div>
              ))}
              <button type="button" className="audio-add-track" onClick={addNewTrack}>
                <Plus className="w-4 h-4" aria-hidden="true" /> Aggiungi traccia
              </button>
            </div>
          </div>

          <div className="audio-timeline-area"
            onScroll={event => { if (headerScrollRef.current) headerScrollRef.current.scrollTop = event.currentTarget.scrollTop; }}>
            <AudioTimeline
              project={project}
              assets={assets}
              pps={pps}
              position={position}
              selectedClipId={selectedClipId}
              playing={isPlaying}
              snap={snap}
              onSelectClip={setSelectedClipId}
              onSeek={seek}
              onGestureStart={beginGesture}
              onGestureEnd={endGesture}
              onPreviewMove={previewMove}
              onPreviewTrim={previewTrim}
              onPreviewFade={previewFade}
              onKeyCommand={editorCommand}
            />
          </div>
        </div>

        <div className="audio-studio-footer">
          <div className="audio-studio-hint">
            <strong>{project.tracks.length} {project.tracks.length === 1 ? 'traccia' : 'tracce'}</strong>
            <span>{audioTracks.length} {audioTracks.length === 1 ? 'udibile' : 'udibili'} · {formatClock(projectContentEnd(project))} di materiale</span>
            <span>{isRecording ? '● Registrazione in corso' : isPlaying ? '▶ Riproduzione' : 'Pronto'}</span>
          </div>
          {selected ? (
            <section className="audio-clip-inspector" aria-labelledby="audio-clip-inspector-title">
              <h3 id="audio-clip-inspector-title">Clip selezionato</h3>
              <div className="audio-inspector-grid">
                <label>Inizio
                  <input type="number" min="0" step="0.01" value={selected.clip.start.toFixed(2)}
                    onChange={event => {
                      const value = Math.max(0, Number(event.target.value) || 0);
                      applyProject(moveClip(projectRef.current, selected.clip.id, {
                        trackId: selected.track.id, start: value,
                      }));
                    }} />
                </label>
                <label>Durata
                  <input type="number" min="0.05" step="0.01" value={selected.clip.duration.toFixed(2)}
                    onChange={event => applyProject(trimClip(projectRef.current, selected.clip.id, 'end',
                      Math.max(0.05, Number(event.target.value) || 0.05)))} />
                </label>
                <label>Dissolvenza iniziale
                  <input type="number" min="0" step="0.01" value={selected.clip.fadeIn.toFixed(2)}
                    onChange={event => applyProject(setClipFade(projectRef.current, selected.clip.id, 'in',
                      Number(event.target.value) || 0))} />
                </label>
                <label>Dissolvenza finale
                  <input type="number" min="0" step="0.01" value={selected.clip.fadeOut.toFixed(2)}
                    onChange={event => applyProject(setClipFade(projectRef.current, selected.clip.id, 'out',
                      Number(event.target.value) || 0))} />
                </label>
                <label>Volume
                  <input type="number" min="0" max="4" step="0.05" value={selected.clip.gain.toFixed(2)}
                    onChange={event => updateSelectedClip({ gain: Math.max(0, Math.min(4, Number(event.target.value) || 0)) })} />
                </label>
                <label>Traccia
                  <select value={selected.track.id} onChange={event => {
                    const start = selected.clip.start;
                    applyProject(moveClip(projectRef.current, selected.clip.id, {
                      trackId: event.target.value, start,
                    }));
                  }}>
                    {project.tracks.map(track => <option key={track.id} value={track.id}>{track.name}</option>)}
                  </select>
                </label>
              </div>
              <div className="audio-inspector-actions">
                <button type="button" className="editor-icon" onClick={splitSelected}><Scissors className="w-4 h-4" /> Dividi qui</button>
                <button type="button" className="editor-icon" onClick={duplicateSelected}><Copy className="w-4 h-4" /> Duplica</button>
                <button type="button" className="editor-icon" onClick={normalizeSelected}>Normalizza</button>
                <button type="button" className="editor-icon" onClick={deleteSelected}><Trash2 className="w-4 h-4" /> Elimina</button>
                <button type="button" className="editor-icon" onClick={() => setSelectedClipId(null)}>Deseleziona</button>
              </div>
            </section>
          ) : (
            <p className="audio-empty-hint">
              Seleziona un clip per modificarne inizio, durata, dissolvenze e volume.
              Trascina il corpo per spostarlo, i bordi per accorciarlo, le maniglie in alto per le dissolvenze.
            </p>
          )}
        </div>

        </>}
        {advanced&&fxTrack && (
          <aside className="audio-fx-panel" aria-labelledby="audio-fx-title">
            <header>
              <h3 id="audio-fx-title">Effetti · {fxTrack.name}</h3>
              <button type="button" className="audio-icon-button" onClick={() => setFxTrackId(null)}
                aria-label="Chiudi effetti"><X className="w-5 h-5" /></button>
            </header>
            <label className="audio-fx-add">Aggiungi effetto
              <select defaultValue="" onChange={event => {
                if (event.target.value) {
                  addEffectToTrack(event.target.value);
                  event.target.value = '';
                }
              }}>
                <option value="" disabled>Scegli…</option>
                {Object.entries(EFFECT_DEFS).map(([id, definition]) => (
                  <option key={id} value={id}>{definition.label}</option>
                ))}
              </select>
            </label>
            {fxTrack.effects.length === 0 && <p className="audio-empty-hint">Nessun effetto. Il segnale passa pulito.</p>}
            {fxTrack.effects.map(effect => {
              const definition = EFFECT_DEFS[effect.type];
              if (!definition) return null;
              return (
                <section key={effect.id} className={`audio-fx-card ${effect.enabled ? '' : 'is-off'}`}>
                  <header>
                    <label className="audio-fx-toggle">
                      <input type="checkbox" checked={effect.enabled}
                        onChange={event => changeEffect(effect.id, { enabled: event.target.checked })} />
                      <strong>{definition.label}</strong>
                    </label>
                    <button type="button" className="audio-icon-button"
                      onClick={() => applyProject(removeEffect(projectRef.current, fxTrack.id, effect.id))}
                      aria-label={`Rimuovi ${definition.label}`}><Trash2 className="w-4 h-4" /></button>
                  </header>
                  <p>{definition.description}</p>
                  {Object.entries(definition.params).map(([key, param]) => (
                    <label key={key} className="audio-fx-param">
                      <span>{param.label} <output>{formatParamValue(param, effect.params[key] ?? param.default)} {param.unit}</output></span>
                      <input type="range" min={param.min} max={param.max} step={param.step}
                        value={effect.params[key] ?? param.default}
                        onChange={event => changeEffect(effect.id, {
                          params: { [key]: Number(event.target.value) },
                        }, { coalesce: true })} />
                    </label>
                  ))}
                </section>
              );
            })}
            <div className="audio-plugin-note">
              <Headphones className="w-4 h-4" aria-hidden="true" />
              <p>
                <strong>VST3 e Audio Unit</strong> non possono essere caricati dentro il browser.
                Esporta gli stem, lavorali con i tuoi plug-in in un DAW (Audacity, Reaper, Logic…)
                e reimporta i file. Su Windows l’audio usa WASAPI: ASIO richiede un host nativo separato.
              </p>
              <button type="button" className="editor-icon" onClick={exportStems} disabled={Boolean(busy)}>
                Esporta stem per VST3/AU
              </button>
            </div>
          </aside>
        )}

        {legacyOpen && (
          <div className="audio-legacy-panel" role="dialog" aria-modal="true" aria-labelledby="audio-legacy-title">
            <header>
              <h3 id="audio-legacy-title">Registrazioni rapide salvate</h3>
              <button type="button" className="audio-icon-button" onClick={() => setLegacyOpen(false)}
                aria-label="Chiudi registrazioni rapide"><X className="w-5 h-5" /></button>
            </header>
            {legacyRecordings.length === 0 && <p>Nessuna registrazione rapida trovata.</p>}
            <ul>
              {legacyRecordings.map(recording => (
                <li key={recording.id}>
                  <span>{recording.label}</span>
                  <small>{new Date(recording.createdAt).toLocaleString('it-IT')}</small>
                  <button type="button" className="editor-icon" onClick={() => importLegacy(recording)}>
                    Importa nello studio
                  </button>
                </li>
              ))}
            </ul>
            <p className="audio-empty-hint">
              Le registrazioni rapide vengono convertite in WAV e copiate nel progetto.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
