import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, RotateCcw } from 'lucide-react';
import { midiManager } from '../engine/MidiManager';
import {
  PERCUSSIONS,
  beginMidiCapture,
  capturingMidiSound,
  endMidiCapture,
  getPercussionMidiMap,
  percussionMidiNoteLabel,
  resetPercussionMidiMap,
  setPercussionMidiNote,
  subscribePercussionMidi,
} from '../engine/PercussionMidi';

/**
 * Lets a teacher map each body/Orff percussion sound to a MIDI note by
 * pressing a key on a MIDI keyboard. The mapping is stored with the device
 * settings and is used during percussion exercises in place of the pads.
 */
export default function PercussionMidiPanel({ activeSounds = [] }) {
  const [map, setMap] = useState(getPercussionMidiMap);
  const [listening, setListening] = useState(null);
  const [status, setStatus] = useState('');
  const [devices, setDevices] = useState(() => midiManager.getConnectedDevices());
  const captureRef = useRef({ token: null, sound: null });
  const active = new Set(activeSounds);

  useEffect(() => subscribePercussionMidi(setMap), []);
  useEffect(() => midiManager.onStatusChange(setDevices), []);

  useEffect(() => {
    const unsub = midiManager.onNote((note) => {
      const current = captureRef.current;
      if (!current.token || capturingMidiSound() !== current.sound) return;
      const item = PERCUSSIONS.find(entry => entry.id === current.sound);
      setPercussionMidiNote(current.sound, note.midiNote);
      endMidiCapture(current.token);
      captureRef.current = { token: null, sound: null };
      setListening(null);
      setStatus(`${item?.label || current.sound}: ${percussionMidiNoteLabel(note.midiNote)}. Prova un’altra percussione o avvia l’esercizio.`);
    });
    return unsub;
  }, []);

  useEffect(() => () => {
    const current = captureRef.current;
    if (current.token) endMidiCapture(current.token);
    captureRef.current = { token: null, sound: null };
  }, []);

  const capture = (sound) => {
    const current = captureRef.current;
    if (current.sound === sound) {
      endMidiCapture(current.token);
      captureRef.current = { token: null, sound: null };
      setListening(null);
      setStatus('Assegnazione annullata.');
      return;
    }
    if (current.token) endMidiCapture(current.token);
    const token = beginMidiCapture(sound);
    if (!token) return;
    captureRef.current = { token, sound };
    setListening(sound);
    const item = PERCUSSIONS.find(entry => entry.id === sound);
    setStatus(midiManager.isSupported
      ? `Premi una nota sulla tastiera MIDI per ${item?.label || sound}.`
      : 'Questo ambiente non offre l’ingresso MIDI: la mappa resta modificabile solo con una tastiera MIDI.');
  };

  const mapped = PERCUSSIONS.filter(item => map[item.id] != null).length;

  return (
    <details className="percussion-midi-panel">
      <summary>
        <Keyboard className="w-4 h-4" aria-hidden="true" />
        <span>Tastiera MIDI per le percussioni</span>
        <small>{mapped}/{PERCUSSIONS.length} note assegnate</small>
      </summary>
      <p className="percussion-midi-intro">
        Assegna una nota MIDI a ogni percussione: premi <strong>Assegna</strong> e poi il tasto sulla tastiera MIDI.
        Durante gli esercizi di percussione i tasti assegnati suonano il gesto o lo strumento corrispondente.
      </p>
      <div className="percussion-midi-grid">
        {PERCUSSIONS.map(item => {
          const listeningThis = listening === item.id;
          return (
            <div key={item.id}
              className={`percussion-midi-row${active.has(item.id) ? ' is-active' : ''}${listeningThis ? ' is-listening' : ''}`}>
              <span className="percussion-midi-name">
                {item.label}
                {active.has(item.id) && <em>in questa prova</em>}
              </span>
              <output className="percussion-midi-note" aria-label={`Nota per ${item.label}`}>
                {percussionMidiNoteLabel(map[item.id])}
              </output>
              <button type="button" className="editor-icon percussion-midi-assign"
                aria-pressed={listeningThis} onClick={() => capture(item.id)}>
                {listeningThis ? 'Premi un tasto…' : 'Assegna'}
              </button>
              <button type="button" className="editor-icon percussion-midi-clear"
                disabled={map[item.id] == null}
                aria-label={`Rimuovi nota MIDI per ${item.label}`}
                onClick={() => {
                  if (captureRef.current.sound === item.id) {
                    endMidiCapture(captureRef.current.token);
                    captureRef.current = { token: null, sound: null };
                    setListening(null);
                  }
                  setPercussionMidiNote(item.id, null);
                  setStatus(`${item.label}: nota rimossa.`);
                }}>×</button>
            </div>
          );
        })}
      </div>
      <div className="percussion-midi-footer">
        <button type="button" className="editor-icon"
          onClick={() => {
            if (captureRef.current.token) {
              endMidiCapture(captureRef.current.token);
              captureRef.current = { token: null, sound: null };
              setListening(null);
            }
            resetPercussionMidiMap();
            setStatus('Note MIDI predefinite ripristinate.');
          }}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" /> Note predefinite
        </button>
        <span className="percussion-midi-device">
          {devices.length ? `MIDI: ${devices[0].name}` : midiManager.isSupported ? 'Nessuna tastiera MIDI collegata' : 'Ingresso MIDI non disponibile'}
        </span>
      </div>
      <p className="percussion-midi-status" role="status" aria-live="polite">{status}</p>
      <p className="percussion-midi-note-help">
        Le note sono uniche: assegnandone una già usata, viene tolta alla percussione precedente.
        Le percussioni non presenti nella prova restano configurate per le attività successive.
      </p>
    </details>
  );
}
