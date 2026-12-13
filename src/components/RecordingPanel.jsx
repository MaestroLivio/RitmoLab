import React, { useState, useEffect, useRef } from 'react';
import { recordingStore } from '../engine/RecordingStore';
import { audioErrorMessage, requestMicrophone } from '../engine/AudioDevices';
import { useModalFocus } from '../hooks/useModalFocus';

export default function RecordingPanel({ isOpen, onClose }) {
  const [recordings, setRecordings] = useState([]);
  const [recording, setRecording] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const [error, setError] = useState('');
  const [label, setLabel] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const audioRef = useRef(null);
  const dialogRef = useRef(null);
  const requestRef = useRef(0);
  const [requesting, setRequesting] = useState(false);

  const close = () => {
    requestRef.current++;
    stop();
    audioRef.current?.pause();
    setPlayingId(null);
    setRequesting(false);
    onClose();
  };
  useModalFocus(isOpen, dialogRef, close);

  const refresh = async () => {
    try { setRecordings(await recordingStore.list()); }
    catch (e) { setError(String(e)); }
  };

  useEffect(() => { if (isOpen) refresh(); }, [isOpen]);

  const start = async () => {
    setRequesting(true);
    const request = ++requestRef.current;
    setError('');
    let stream;
    try {
      stream = await requestMicrophone();
      if (request !== requestRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        try {
          await recordingStore.save({ blob, label: label || 'Registrazione' });
          setLabel('');
          await refresh();
        } catch (e) { setError(String(e)); }
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecording(true);
    } catch (e) {
      stream?.getTracks().forEach(track => track.stop());
      if (request === requestRef.current) setError(audioErrorMessage(e));
    } finally {
      if (request === requestRef.current) setRequesting(false);
    }
  };

  const stop = () => {
    if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop();
    setRecording(false);
  };

  const play = async (rec) => {
    if (playingId === rec.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    const full = await recordingStore.get(rec.id);
    if (!full) return;
    const url = URL.createObjectURL(full.blob);
    if (!audioRef.current) audioRef.current = new Audio();
    audioRef.current.src = url;
    audioRef.current.onended = () => { setPlayingId(null); URL.revokeObjectURL(url); };
    audioRef.current.play().catch(e => setError(String(e)));
    setPlayingId(rec.id);
  };

  const remove = async (recording) => {
    if (!window.confirm(`Eliminare la registrazione «${recording.label}»?`)) return;
    try {
      if (playingId === recording.id) {
        audioRef.current?.pause();
        setPlayingId(null);
      }
      await recordingStore.remove(recording.id);
      await refresh();
    } catch (error) {
      setError(`Non è stato possibile eliminare la registrazione: ${error.message}`);
    }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={close}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="recordings-title" tabIndex={-1}
        className="bg-white rounded-2xl p-5 max-w-md w-full mx-4 shadow-xl max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 id="recordings-title" className="text-lg font-black">Registrazioni</h3>
          <button onClick={close} aria-label="Chiudi registrazioni" className="text-slate-400 hover:text-slate-700">✕</button>
        </div>
        {error && <p role="alert" className="text-xs text-red-600 mb-2">{error}</p>}
        <div className="flex gap-2 mb-3">
          <input
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="Nome registrazione"
            aria-label="Nome registrazione"
            className="flex-1 border rounded-lg px-2 py-1 text-sm"
          />
          {!recording
            ? <button onClick={start} disabled={requesting} className="px-3 py-1 bg-rose-500 text-white rounded-lg text-sm font-bold">Registra</button>
            : <button onClick={stop} className="px-3 py-1 bg-slate-700 text-white rounded-lg text-sm font-bold">Ferma</button>}
        </div>
        {recording && <p className="text-xs text-rose-600 mb-2 animate-pulse">● Registrazione in corso…</p>}
        <ul className="space-y-2">
          {recordings.length === 0 && <li className="text-xs text-slate-400">Nessuna registrazione salvata.</li>}
          {recordings.map(r => (
            <li key={r.id} className="flex items-center gap-2 border rounded-lg p-2">
              <span className="flex-1 text-sm truncate">{r.label}</span>
              <button onClick={() => play(r)} aria-label={`${playingId === r.id ? 'Pausa' : 'Ascolta'}: ${r.label}`}
                className="text-xs px-2 py-1 bg-emerald-500 text-white rounded">
                {playingId === r.id ? 'Pausa' : 'Ascolta'}
              </button>
              <button onClick={() => remove(r)} aria-label={`Elimina: ${r.label}`}
                className="text-xs px-2 py-1 bg-slate-200 rounded">Elimina</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
