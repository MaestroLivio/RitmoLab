import React, { useState, useEffect } from 'react';
import {
  X,
  Type,
  Clock,
  Music,
  Volume2,
  Sliders,
  Check,
  CheckCircle2,
  AlertCircle,
  Keyboard,
  Sparkles,
  Repeat
} from 'lucide-react';
import { settingsManager, FONT_SIZES, TIMING_TOLERANCES } from '../engine/SettingsManager';
import PadSettings from './PadSettings';
import { midiManager } from '../engine/MidiManager';
import { audioEngine, MELODIC_INSTRUMENTS } from '../engine/AudioEngine';
import MusicWorld from './MusicWorld';
import { NOTE_COLORS, noteColor } from '../engine/NoteColors';
import KodalyHandSign, { KODALY_SIGNS_DATA } from './KodalyHandSign';
import DeviceSettings from './DeviceSettings';
import { useModalFocus } from '../hooks/useModalFocus';

export default function SettingsModal({ isOpen, onClose, onCheckUpdates }) {
  const dialogRef = React.useRef(null);
  const [settings, setSettings] = useState(settingsManager.getAll());
  const [midiDevices, setMidiDevices] = useState(midiManager.getConnectedDevices());
  useModalFocus(isOpen, dialogRef, onClose);

  useEffect(() => {
    const unsubSettings = settingsManager.subscribe((newSettings) => {
      setSettings(newSettings);
    });

    const unsubMidi = midiManager.onStatusChange((devices) => {
      setMidiDevices(devices);
    });

    return () => {
      unsubSettings();
      unsubMidi();
    };
  }, []);

  if (!isOpen) return null;

  const handleUpdate = (key, value) => {
    settingsManager.set(key, value);
    setSettings(settingsManager.getAll());
  };

  return (
    <div className="studio-overlay fixed inset-0 bg-black/45 backdrop-blur-sm z-50">
      <div ref={dialogRef} className="studio-dialog settings-dialog bg-white rounded-3xl max-w-2xl w-full shadow-2xl border-2 border-amber-200"
        role="dialog" aria-modal="true" aria-labelledby="settings-dialog-title" tabIndex={-1}>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-amber-100">
          <div className="flex items-center gap-2.5">
            <MusicWorld world={3}/>
            <div>
              <h3 id="settings-dialog-title" className="text-xl font-black text-slate-800">Impostazioni & Accessibilità</h3>
              <p className="text-xs text-slate-500">
                Personalizza l'esperienza per la classe, la LIM e gli allievi.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Chiudi impostazioni"
            className="p-2 rounded-2xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Body */}
        <div className="py-4 space-y-5">
          <section className="settings-midi-sound">
            <label>Strumento della tastiera MIDI
              <select value={settings.melodicInstrument} onChange={event => handleUpdate('melodicInstrument', event.target.value)}>
                {Object.entries(MELODIC_INSTRUMENTS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <button type="button" className="editor-icon" onClick={() => {
              const key = Symbol('anteprima');
              audioEngine.playMidiKey({ type:'on', key, midiNote:60, velocity:.8 });
              setTimeout(() => audioEngine.releaseMidiKey(key), 750);
            }}>Ascolta</button>
            <label className="live-option">
              <input type="checkbox" checked={settings.midiLiveOutside} onChange={e=>{
                audioEngine.releaseMidiKeys();
                handleUpdate('midiLiveOutside',e.target.checked);
              }}/> Audio live MIDI fuori dagli esercizi
            </label>
            {['midiSustain','midiStrings'].map(key=><label className="live-option" key={key}>
              {key==='midiSustain'?'Sustain':'Archi (strings)'} · {settings[key] ? `${settings[key]}%` : 'Off'}
              <input type="range" min="0" max="100" step="5" value={settings[key]}
                onChange={e=>handleUpdate(key,Number(e.target.value))}/>
            </label>)}
            <p>Il sustain prolunga il suono dopo il rilascio. Gli archi seguono le note suonate. Le modifiche si sentono dai prossimi tasti. Anche in silenzio puoi registrare e assegnare i tasti MIDI.</p>
          </section>
          <PadSettings/>
          <fieldset className="note-color-settings">
            <legend>Strumento a schermo e colori delle note</legend>
            <label>Strumento a schermo
              <select value={settings.melodySurface} onChange={event => handleUpdate('melodySurface', event.target.value)}>
                <option value="piano">Tastiera</option>
                <option value="xylophone">Xilofono</option>
              </select>
            </label>
            <label className="note-color-toggle">
              <input type="checkbox" checked={settings.colorNoteheads}
                onChange={event => handleUpdate('colorNoteheads', event.target.checked)} />
              Colora anche le note sul rigo
            </label>
            <p>Il colore segue il nome della nota in tutte le ottave.</p>
            <div className="note-color-grid">
              {Object.keys(NOTE_COLORS).map(key => <label key={key}>
                {key[0] + key.slice(1).toLowerCase()}
                <input type="color" value={noteColor(key, settings.noteColors)}
                  onChange={event => handleUpdate('noteColors', { ...settings.noteColors, [key]: event.target.value })} />
              </label>)}
            </div>
            <button type="button" className="editor-icon" onClick={() => handleUpdate('noteColors', {})}>
              Ripristina i colori
            </button>
          </fieldset>
          {/* 1. Grandezza dei Caratteri (Font Size Scaling) */}
          <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
            <div className="flex items-center gap-2 mb-2">
              <Type className="w-4 h-4 text-amber-700" />
              <h4 className="text-sm font-black text-slate-800">Grandezza dei Caratteri (Testo & Note)</h4>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Ingrandisce i testi, i bottoni e i controlli per facilitare la lettura agli alunni o durante la proiezione su LIM.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {Object.entries(FONT_SIZES).map(([key, config]) => {
                const isSelected = settings.fontSize === key;
                return (
                  <button
                    key={key}
                    onClick={() => handleUpdate('fontSize', key)}
                    className={`btn-playful p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-playful-sm'
                        : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-100/60'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-black">{config.label.split('-')[0]}</div>
                      <div className="text-[10px] opacity-75">{config.label.split('-')[1] || ''}</div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-amber-950 font-black" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Tolleranza Errore di Tempo (Timing Tolerance) */}
          <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-amber-700" />
              <h4 className="text-sm font-black text-slate-800">Tolleranza Errore di Tempo (Esercizi Tap)</h4>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Regola la severità della valutazione del tempo nella modalità "Esegui il Ritmo" e "Tap Melodico".
            </p>

            <div className="space-y-2">
              {Object.entries(TIMING_TOLERANCES).map(([key, config]) => {
                const isSelected = settings.timingTolerance === key;
                return (
                  <button type="button"
                    key={key}
                    onClick={() => handleUpdate('timingTolerance', key)}
                    aria-pressed={isSelected}
                    className={`w-full text-left p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-950 border-emerald-400 shadow-xs'
                        : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    <span className="text-left">
                      <span className="text-xs font-black flex items-center gap-2">
                        <span>{config.label}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                          ±{config.perfectMs}ms
                        </span>
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">{config.description}</span>
                    </span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Modalità Pentagramma in Chiave di Sol */}
          <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-purple-700" />
                <h4 className="text-sm font-black text-slate-800">Pentagramma in Chiave di Sol</h4>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Consente di visualizzare sempre il Pentagramma standard a 5 linee con Chiave di Violino (Sol) anche nei livelli iniziali su Bigramma o Trigramma.
              </p>
            </div>
            <button
              onClick={() => handleUpdate('forceTrebleClef', !settings.forceTrebleClef)}
              aria-label="Pentagramma in chiave di Sol"
              aria-pressed={settings.forceTrebleClef}
              className={`w-14 h-8 rounded-full transition-colors relative p-1 flex-shrink-0 ${
                settings.forceTrebleClef ? 'bg-purple-600' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform transform shadow-sm ${
                  settings.forceTrebleClef ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* 4. Segni Kodaly (Chironomia) */}
          <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base">🖐️</span>
                <h4 className="text-sm font-black text-slate-800">Mostra Gesti Kodály sulle Note</h4>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Mostra i segni delle mani accanto alle note durante l’esecuzione.
              </p>
            </div>
            <button
              onClick={() => handleUpdate('showKodalySigns', !settings.showKodalySigns)}
              aria-label="Mostra i segni delle mani Kodály"
              aria-pressed={settings.showKodalySigns}
              className={`w-14 h-8 rounded-full transition-colors relative p-1 flex-shrink-0 ${
                settings.showKodalySigns ? 'bg-purple-600' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform transform shadow-sm ${
                  settings.showKodalySigns ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* 5. Ripetizione Continua delle Partiture (Loop) */}
          <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Repeat className="w-4 h-4 text-rose-600" />
                <h4 className="text-sm font-black text-slate-800">Ripetizione Continua Partiture (Loop)</h4>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Mantiene la riproduzione musicale (sia dell'allievo che degli esempi modello) in loop continuo finché non si preme Stop.
              </p>
            </div>
            <button
              onClick={() => handleUpdate('continuousLoop', !settings.continuousLoop)}
              aria-label="Ripetizione continua delle partiture"
              aria-pressed={settings.continuousLoop}
              className={`w-14 h-8 rounded-full transition-colors relative p-1 flex-shrink-0 ${
                settings.continuousLoop ? 'bg-rose-500' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform transform shadow-sm ${
                  settings.continuousLoop ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* 6. Abilitazione Strumenti e Parti del Corpo (Body Percussion) */}
          <details className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
            <summary className="text-sm font-black text-slate-800 cursor-pointer">Strumenti e parti del corpo</summary>
            <p className="text-xs text-slate-600 mb-3">
              Abilita o disabilita specifici strumenti o azioni di Body Percussion per adattare gli esercizi e l'editor alle esigenze della classe.
            </p>

            <div className="mb-3">
              <span className="text-[11px] font-black text-amber-900 uppercase tracking-wider block mb-1.5">
                🖐️ Body Percussion (Parti del Corpo):
              </span>
              <div className="settings-instrument-grid">
                {[
                  { id: 'clap', label: 'Mani', icon: '👏' },
                  { id: 'feet', label: 'Piedi', icon: '🦶' },
                  { id: 'thighs', label: 'Cosce', icon: '🦵' },
                  { id: 'chest', label: 'Petto', icon: '🫀' },
                  { id: 'snap', label: 'Dita', icon: '🫰' },
                  { id: 'shh', label: 'Shh (voce)', icon: '🤫' },
                ].map((item) => {
                  const isEnabled = settings.enabledInstruments?.[item.id] !== false;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        settingsManager.toggleInstrument(item.id);
                        setSettings(settingsManager.getAll());
                      }}
                      className={`btn-playful p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        isEnabled
                          ? 'bg-white border-amber-300 text-slate-800 shadow-2xs hover:bg-amber-50'
                          : 'bg-slate-100 border-slate-200 text-slate-400 opacity-60'
                      }`}
                    >
                      <span className="text-xl">{item.icon}</span>
                      <span className="text-xs font-bold">{item.label}</span>
                      <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                        isEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {isEnabled ? 'Attivo' : 'Escluso'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="text-[11px] font-black text-amber-900 uppercase tracking-wider block mb-1.5">
                🎼 Strumentario Orff & Melodici:
              </span>
              <div className="settings-instrument-grid">
                {[
                  { id: 'claves', label: 'Legnetti (Claves)', icon: '🥢' },
                  { id: 'tambourine', label: 'Tamburello', icon: '🪘' },
                  { id: 'triangle', label: 'Triangolo', icon: '📐' },
                  { id: 'cymbals', label: 'Piatti', icon: '🥁' },
                  { id: 'xylophone', label: 'Xilofono', icon: '🪵' },
                  { id: 'flute', label: 'Flauto', icon: '🪈' },
                ].map((item) => {
                  const isEnabled = settings.enabledInstruments?.[item.id] !== false;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        settingsManager.toggleInstrument(item.id);
                        setSettings(settingsManager.getAll());
                      }}
                      className={`btn-playful p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        isEnabled
                          ? 'bg-white border-amber-300 text-slate-800 shadow-2xs hover:bg-amber-50'
                          : 'bg-slate-100 border-slate-200 text-slate-400 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{item.icon}</span>
                        <span className="text-xs font-bold">{item.label}</span>
                      </div>
                      <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                        isEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {isEnabled ? '✓' : '✗'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </details>

          {/* 7. Connessione MIDI USB & Tastiera Computer */}
          <details className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
            <summary className="text-sm font-black text-slate-800 mb-2 cursor-pointer">Tastiera MIDI USB e computer</summary>

            {/* MIDI Status Box */}
            <div className="p-3 bg-white rounded-xl border border-amber-200 mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🎹</span>
                <div>
                  <div className="text-xs font-black text-slate-800">
                    {midiDevices.length > 0
                      ? `Tastiera MIDI Collegata: ${midiDevices[0].name}`
                      : 'Nessun dispositivo MIDI USB rilevato al momento'}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {midiDevices.length > 0
                      ? 'Puoi suonare in ogni schermata, anche nel menu.'
                      : midiManager.isSupported ? 'Collega una tastiera MIDI e consenti l’accesso, se richiesto.'
                        : 'Il browser non offre l’ingresso MIDI. Puoi comunque usare i tasti a schermo.'}
                  </div>
                </div>
              </div>
              <span
                className={`w-3 h-3 rounded-full flex-shrink-0 ${
                  midiDevices.length > 0 ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              />
            </div>
            {midiManager.isSupported && !midiDevices.length && <button type="button" className="editor-icon mb-2"
              onClick={() => midiManager.initMidi()}>Cerca tastiere MIDI</button>}

            {/* PC Keyboard Shortcut Preview */}
            <div className="text-[11px] text-slate-600">
              <span className="font-bold text-slate-800">Mappatura Tasti Computer (Modalità Melodica):</span>
              <div className="settings-key-grid mt-1.5 text-center">
                {Object.entries(KODALY_SIGNS_DATA).map(([key, data]) => (
                  <div key={key} className="p-1 rounded-lg border border-slate-200 bg-white shadow-2xs">
                    <div className="font-black text-xs" style={{ color: data.color }}>
                      {data.syllable}
                    </div>
                    <kbd className="text-[10px] font-bold bg-slate-100 px-1 py-0.5 rounded border border-slate-300 block mt-0.5">
                      {data.keyboardKey}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </details>

          <DeviceSettings />
          {window.ritmoLabAPI?.updates && (
            <button type="button" className="btn-playful px-4 py-3 bg-indigo-100 text-indigo-900 font-bold rounded-xl"
              onClick={onCheckUpdates}>
              Verifica aggiornamenti · RitmoLab {window.ritmoLabAPI.version}
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t-2 border-amber-100 flex items-center justify-end">
          <button
            onClick={onClose}
            className="btn-playful px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black rounded-2xl shadow-emerald-200"
          >
            Salva e Chiudi
          </button>
        </div>
      </div>
    </div>
  );
}
