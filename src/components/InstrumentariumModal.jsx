import React, { useEffect, useRef, useState } from 'react';
import { Minus, Play, Plus, Square, X } from 'lucide-react';
import { audioEngine, SOLFEGE_MAP } from '../engine/AudioEngine';
import { noteColor } from '../engine/NoteColors';
import { settingsManager } from '../engine/SettingsManager';
import { useModalFocus } from '../hooks/useModalFocus';
import { getMeter, toMidi } from '../engine/Transport';
import MusicWorld from './MusicWorld';

const BODY_PADS = [
  { id: 'clap', name: 'Mani', icon: '👏', color: '#38BDF8', key: 'V', code: 'KeyV' },
  { id: 'snap', name: 'Dita', icon: '🫰', color: '#C084FC', key: 'B', code: 'KeyB' },
  { id: 'chest', name: 'Petto', icon: '🫀', color: '#FB7185', key: 'C', code: 'KeyC' },
  { id: 'thighs', name: 'Cosce', icon: '🦵', color: '#FBBF24', key: 'X', code: 'KeyX' },
  { id: 'feet', name: 'Piedi', icon: '🦶', color: '#34D399', key: 'Z', code: 'KeyZ' },
  { id: 'shh', name: 'Shh (voce)', icon: '🤫', color: '#67E8F9', key: 'Q', code: 'KeyQ' },
];

const ORFF_PADS = [
  { id: 'claves', name: 'Legnetti', icon: '🥢', color: '#D97706', key: 'N', code: 'KeyN' },
  { id: 'tambourine', name: 'Tamburello', icon: '🪘', color: '#F472B6', key: 'M', code: 'KeyM' },
  { id: 'triangle', name: 'Triangolo', icon: '📐', color: '#FDE047', key: ',', code: 'Comma' },
  { id: 'cymbals', name: 'Piatti', icon: '🪙', color: '#22D3EE', key: '.', code: 'Period' },
];

const PAD_BY_CODE = Object.fromEntries([...BODY_PADS, ...ORFF_PADS].map(pad => [pad.code, pad.id]));
const NOTE_BY_CODE = { KeyA: 'DO', KeyS: 'RE', KeyD: 'MI', KeyF: 'FA', KeyG: 'SOL', KeyH: 'LA', KeyJ: 'SI', KeyK: 'DO_HIGH' };
const NOTE_SHORTCUTS = Object.fromEntries(Object.entries(NOTE_BY_CODE).map(([code, pitch]) => [pitch, code.replace('Key', '')]));
const CHROMATIC_AFTER = new Set(['DO', 'RE', 'FA', 'SOL', 'LA']);
const BPM_KEY = 'ritmolab_instrumentarium_bpm_v1';
const SURFACE_KEY = 'ritmolab_instrumentarium_surface_v1';
const METER_KEY = 'ritmolab_instrumentarium_meter_v1';
const MIN_BPM = 40;
const MAX_BPM = 208;
const METERS = [
  { id: '2/4', beats: 2, unit: 4 },
  { id: '3/4', beats: 3, unit: 4 },
  { id: '4/4', beats: 4, unit: 4 },
  { id: '6/8', beats: 6, unit: 8 },
];

function readStored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode or storage full: the choice only lasts for this session.
  }
}

export default function InstrumentariumModal({ isOpen, onClose, practice }) {
  const dialogRef = useRef(null);
  const flashTimer = useRef(null);
  const [sounding, setSounding] = useState(null);
  const [family,setFamily]=useState('Corpo');
  const [held,setHeld]=useState(new Map());
  const releaseKey=key=>{
    audioEngine.releaseMidiKey(key);
    setHeld(previous=>{
      if(!previous.has(key))return previous;
      const next=new Map(previous);next.delete(key);return next;
    });
  };
  const active=new Set(held.values());
  const [surface, setSurface] = useState(() => readStored(SURFACE_KEY) === 'piano' ? 'piano' : 'xylophone');
  const [bpm, setBpm] = useState(() => {
    const saved = Number(readStored(BPM_KEY));
    return saved >= MIN_BPM && saved <= MAX_BPM ? saved : 84;
  });
  const [meter, setMeter] = useState(() => {
    const saved = readStored(METER_KEY);
    return METERS.some(entry => entry.id === saved) ? saved : '4/4';
  });
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [beat, setBeat] = useState(0);
  useModalFocus(isOpen, dialogRef, onClose);

  useEffect(() => {
    if (!isOpen){setMetronomeOn(false);setSounding(null);setHeld(new Map());}
    else setFamily(practice?'Melodia':'Corpo');
    if(isOpen&&practice){
      setBpm(practice.bpm);
      setMeter(practice.meter);
    }
  }, [isOpen,practice]);

  useEffect(() => {
    writeStored(SURFACE_KEY, surface);
  }, [surface]);

  useEffect(() => {
    writeStored(BPM_KEY, String(bpm));
  }, [bpm]);

  useEffect(() => {
    writeStored(METER_KEY, meter);
  }, [meter]);

  useEffect(() => {
    if (!isOpen || !metronomeOn) {
      setBeat(0);
      return undefined;
    }
    let running = true;
    let timer = null;
    const {pulses}=getMeter(meter);
    const period=60/bpm;
    audioEngine.prepare().then(()=>{
      if(!running)return;
      const start=audioEngine.ctx.currentTime+.05;
      let next=0;
      const schedule=()=>{
        if (!running) return;
        const now=audioEngine.ctx.currentTime;
        next=Math.max(next,Math.ceil((now-start-.035)/period));
        while(start+next*period<now+.09){
          audioEngine.playMetronome(next%pulses+1,start+next*period);
          next++;
        }
        const heard=Math.floor((audioEngine.audibleTime()-start)/period);
        setBeat(heard<0?0:heard%pulses+1);
        timer=setTimeout(schedule,24);
      };
      schedule();
    }).catch(()=>{if(running)setMetronomeOn(false);});
    return () => {
      running = false;
      clearTimeout(timer);
    };
  }, [isOpen, metronomeOn, bpm, meter]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = event => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target?.tagName)) return;
      if (PAD_BY_CODE[event.code]) {
        event.preventDefault();
        const pad=PAD_BY_CODE[event.code];
        setFamily(current=>current==='Tutti'?current:BODY_PADS.some(p=>p.id===pad)?'Corpo':'Strumentario Orff');
        playPad(pad);
      } else if (NOTE_BY_CODE[event.code]) {
        event.preventDefault();
        const pitch = NOTE_BY_CODE[event.code];
        setFamily(current=>current==='Tutti'?current:'Melodia');
        playPitch(pitch,0,event.code);
      }
    };
    const release=event=>{if(NOTE_BY_CODE[event.code])releaseKey(event.code);};
    const reset=()=>{audioEngine.releaseMidiKeys();setHeld(new Map());setSounding(null);};
    window.addEventListener('blur',reset);
    window.addEventListener('keyup', release);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur',reset);
      reset();
      clearTimeout(flashTimer.current);
    };
  }, [isOpen, surface]);

  if (!isOpen) return null;

  const palette = settingsManager.get('noteColors');
  const notes = Object.keys(SOLFEGE_MAP);

  const playPad = id => {
    audioEngine.playSoundByName(id);
    setSounding(id);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setSounding(null), 140);
  };

  const playPitch = (pitch, accidental, key=Symbol()) => {
    audioEngine.playMidiKey({key,midiNote:toMidi(pitch,accidental),velocity:.7,instrument:surface});
    if(typeof key==='symbol')setTimeout(()=>releaseKey(key),500);
    setHeld(previous=>new Map(previous).set(key,accidental?`${pitch}:${accidental}`:pitch));
  };

  const keyProps = (pitch, accidental = 0) => ({
    onPointerDown: event => {
      if(event.button!==0)return;
      event.currentTarget.setPointerCapture(event.pointerId);
      playPitch(pitch,accidental,event.pointerId);
    },
    onLostPointerCapture:event=>releaseKey(event.pointerId),
    onClick: event => { if (event.detail === 0) playPitch(pitch, accidental); },
  });

  return (
    <div className="studio-overlay fixed inset-0 bg-black/40 backdrop-blur-sm z-50">
      <div ref={dialogRef}
        className="studio-dialog instrumentarium-dialog bg-white rounded-3xl p-3 max-w-full shadow-2xl border-2 border-amber-200"
        role="dialog" aria-modal="true" aria-labelledby="instrumentarium-title" tabIndex={-1}>
        <div className="instrumentarium-head">
          <div>
            <h3 id="instrumentarium-title"><MusicWorld world={2}/> Area strumentario</h3>
            <p>Pad per le percussioni, xilofono o tastiera e metronomo con frazione del tempo. Suona liberamente, anche offline.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Chiudi area strumentario"
            className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <section className="instrumentarium-metronome" aria-label="Metronomo">
          <button type="button" className="instrumentarium-toggle" aria-pressed={metronomeOn}
            onClick={() => setMetronomeOn(on => !on)}>
            {metronomeOn ? <Square className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
            {metronomeOn ? 'Ferma metronomo' : 'Avvia metronomo'}
          </button>
          <div className="instrumentarium-tempo" role="group" aria-label="Velocità del metronomo">
            <button type="button" aria-label="Riduci il tempo di 4 BPM"
              onClick={() => setBpm(value => Math.max(MIN_BPM, value - 4))}>
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <output aria-label="Tempo del metronomo">{bpm} BPM</output>
            <button type="button" aria-label="Aumenta il tempo di 4 BPM"
              onClick={() => setBpm(value => Math.min(MAX_BPM, value + 4))}>
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="instrumentarium-fraction" role="group" aria-label="Frazione del tempo">
            <span className="instrumentarium-fraction-label" aria-hidden="true">Tempo</span>
            {METERS.map(entry => (
              <button type="button" key={entry.id} aria-pressed={meter === entry.id}
                aria-label={`Tempo ${entry.beats} ${entry.unit}`}
                onClick={() => setMeter(entry.id)}>{entry.id}</button>
            ))}
          </div>
          <div className="instrumentarium-beats" aria-hidden="true">
            {Array.from({ length: getMeter(meter).pulses }, (_, index) => (
              <span key={index} data-active={metronomeOn && beat === index + 1} />
            ))}
          </div>
        </section>

        <div className="creation-switch" role="group" aria-label="Famiglia di strumenti">
          {['Corpo','Strumentario Orff','Melodia','Tutti'].map(group=><button type="button" className="instrumentarium-toggle"
            key={group} aria-pressed={family===group} onClick={()=>setFamily(group)}>{group}</button>)}
        </div>
        <div className={`instrumentarium-grid ${family==='Tutti'?'':'one-family'}`}>
          {family!=='Melodia'&&<section className="instrumentarium-section" aria-labelledby="instrumentarium-pads-title">
            <h4 id="instrumentarium-pads-title">Percussioni</h4>
            {[['Corpo', BODY_PADS], ['Strumentario Orff', ORFF_PADS]].filter(([name])=>family==='Tutti'||family===name).map(([groupName, pads]) => (
              <div className="instrumentarium-pad-group" key={groupName}>
                <p className="instrumentarium-pads-label">{groupName}</p>
                <div className="instrumentarium-pads">
                  {pads.map(pad => (
                    <button type="button" key={pad.id} className="instrumentarium-pad"
                      style={{ '--pad-color': pad.color }} data-sounding={sounding === pad.id}
                      aria-label={`Suona ${pad.name}`}
                      onPointerDown={event => { if (event.button === 0) playPad(pad.id); }}
                      onClick={event => { if (event.detail === 0) playPad(pad.id); }}>
                      <span aria-hidden="true">{pad.icon}</span>
                      {pad.name}
                      <kbd aria-hidden="true">{pad.key}</kbd>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <p className="instrumentarium-pads-note">
              Da tastiera: Z X C V B Q per il corpo, N M , . per lo strumentario.
            </p>
          </section>}

          {(family==='Tutti'||family==='Melodia')&&<section className="instrumentarium-section" aria-labelledby="instrumentarium-keys-title">
            <h4 id="instrumentarium-keys-title">Strumento melodico</h4>
            <div className="instrumentarium-surface" role="group" aria-label="Strumento melodico">
              {[['xylophone', 'Xilofono'], ['piano', 'Tastiera']].map(([value, label]) => (
                <button type="button" key={value} aria-pressed={surface === value}
                  onClick={() => setSurface(value)}>{label}</button>
              ))}
            </div>
            <div className="lesson-instrument-scroll">
              <div className={`lesson-instrument instrumentarium-keys is-${surface}`} role="group"
                aria-label={surface === 'piano' ? 'Tastiera da suonare liberamente' : 'Xilofono da suonare liberamente'}
                style={{ '--instrument-notes': notes.length }}>
                {notes.map((pitch, index) => {
                  const { label, syllable } = SOLFEGE_MAP[pitch];
                  const color = noteColor(pitch, palette);
                  const shortcut = NOTE_SHORTCUTS[pitch];
                  return (
                    <div className="lesson-key-slot" key={pitch}
                      style={{ '--note-color': color, '--bar-size': `${100 - index * 4.5}%` }}>
                      <button type="button" className="lesson-natural-key" data-pitch={pitch}
                        data-in-lesson="true" data-sounding={active.has(pitch)}
                        aria-label={`Suona ${label}`} {...keyProps(pitch)}>
                        <span>{label}</span>
                        {shortcut && <kbd aria-hidden="true">{shortcut}</kbd>}
                      </button>
                      {surface === 'piano' && index < notes.length - 1 && CHROMATIC_AFTER.has(pitch.replace('_HIGH', '')) &&
                        <button type="button" className="lesson-sharp-key"
                          data-sounding={active.has(`${pitch}:1`)}
                          aria-label={`Suona ${label} diesis`} {...keyProps(pitch, 1)} >
                          <span aria-hidden="true">{syllable}♯</span>
                        </button>}
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="instrumentarium-pads-note">
              Da tastiera: A S D F G H J K per le note. Con la tastiera a schermo puoi suonare anche i tasti neri.
            </p>
          </section>}
        </div>
      </div>
    </div>
  );
}
