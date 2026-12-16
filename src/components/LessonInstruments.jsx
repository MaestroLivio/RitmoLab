import { SOLFEGE_MAP } from '../engine/AudioEngine';
import { noteColor } from '../engine/NoteColors';
import { lessonInstrumentNotes } from '../engine/LessonInstrumentNotes';

const SHORTCUTS = 'ASDFGHJK';
const CHROMATIC_AFTER = new Set(['DO', 'RE', 'FA', 'SOL', 'LA']);
const RHYTHM_SHORTCUTS = {
  feet: 'Z', thighs: 'X', chest: 'C', clap: 'V', snap: 'B', shh: 'Q',
  claves: 'N', tambourine: 'M', triangle: ',', cymbals: '.', kick: 'L',
};

export function InstrumentChoice({ value, onChange }) {
  return <label className="lesson-instrument-choice">Strumento a schermo
    <select value={value} onChange={event => onChange(event.target.value)}>
      <option value="piano">Tastiera</option>
      <option value="xylophone">Xilofono</option>
    </select>
  </label>;
}

export function MelodyInstrument({ surface, activeNotes, palette, pressed, onPlay }) {
  const piano = surface === 'piano';
  const keys = Object.keys(SOLFEGE_MAP);
  const notes = lessonInstrumentNotes(surface, activeNotes, keys);
  const bind = (pitch, alteration) => ({
    onPointerDown: event => { if (event.button === 0) onPlay(pitch, event.timeStamp, alteration); },
    onClick: event => { if (event.detail === 0) onPlay(pitch, event.timeStamp, alteration); },
  });

  return <div className="lesson-instrument-scroll">
    <div className={`lesson-instrument is-${surface}`} role="group"
      aria-label={piano ? 'Tastiera colorata' : 'Xilofono colorato'}
      style={{ '--instrument-notes': notes.length }}>
      {notes.map((pitch, index) => {
        const { label, syllable } = SOLFEGE_MAP[pitch];
        const shortcut = SHORTCUTS[keys.indexOf(pitch)];
        const color = noteColor(pitch, palette);
        return <div className="lesson-key-slot" key={pitch} style={{ '--note-color': color,
          '--bar-size': `${100 - keys.indexOf(pitch) * 4.5}%` }}>
          <button type="button" className="lesson-natural-key"
            aria-label={`${label}${activeNotes.includes(pitch) ? ', nota richiesta' : ', non richiesta in questo esercizio'}`}
            data-pitch={pitch} data-sounding={pressed === pitch}
            data-in-lesson={activeNotes.includes(pitch)} {...bind(pitch)}>
            <span>{label}</span>
            {shortcut && activeNotes.includes(pitch) && <kbd aria-hidden="true">{shortcut}</kbd>}
          </button>
          {piano && index < notes.length - 1 && CHROMATIC_AFTER.has(pitch.replace('_HIGH', '')) &&
            <button type="button" className="lesson-sharp-key" data-sounding={pressed === `${pitch}:1`}
              aria-label={`${label} diesis`} {...bind(pitch, 1)}><span aria-hidden="true">{syllable}♯</span></button>}
        </div>;
      })}
    </div>
  </div>;
}

const ART = {
  feet: <><path d="M21 9c9 0 8 15 14 20l9 7c7 6 0 14-8 10L16 35c-7-4-8-12-4-18z" /><path d="M12 34l22 15c6 4 13 2 16-2" fill="none" /></>,
  thighs: <><path d="M13 8h32l-2 17-5 4-2 20H25l-1-21-5 21H9l2-23z" /><path d="M25 12v16M14 37l5 1m13-1 5 1" fill="none" /></>,
  shh: <><path d="M5 27Q16 13 23 19Q30 13 38 27Q22 45 5 27Z" /><path d="M6 27H37M42 20l9-5M43 27h10M42 34l9 5" fill="none" /></>,
  chest: <><path d="m12 16 10-7c1 10 13 10 15 0l11 7 4 13-9 4-2-5v24H17V28l-3 5-9-4z" /><path d="M22 27q7 8 15 0" fill="none" /></>,
  clap: <><path d="m16 45-6-14q-2-7 4-5l7 8-4-22q1-5 6-3l5 17 2-16q3-4 7 0l-1 18 5-10q5-2 7 3l-5 17q-4 12-13 13z" /><path d="M9 8l4 5m32-5-4 5m9 0 5-4" fill="none" /></>,
  snap: <><path d="m14 48-3-15q0-6 5-5l8 7 7-8-10-9q-4-6 2-8l15 10 5-7q5-3 7 2l-6 24-13 12z" /><path d="M45 4v4M52 7l4-3m-3 10 5 1" fill="none" /></>,
  claves: <><rect x="23" y="5" width="9" height="46" rx="4" transform="rotate(38 27 28)" /><rect x="29" y="12" width="9" height="45" rx="4" transform="rotate(-39 34 34)" /></>,
  tambourine: <><circle cx="29" cy="30" r="20" /><circle cx="29" cy="30" r="13" fill="#fff8df" /><path d="M9 25l6 2m28-2 6-2M9 38l7-2m27 2 5 3M26 10v6m6 28v6" fill="none" /></>,
  triangle: <><path d="M24 10 6 45h35L24 10z" strokeWidth="5" /><path d="m52 24-8 28" strokeWidth="5" /></>,
  cymbals: <><ellipse cx="23" cy="34" rx="16" ry="8" transform="rotate(-24 23 34)" /><ellipse cx="37" cy="23" rx="16" ry="8" transform="rotate(23 37 23)" /><path d="m29 13 4-5M11 47l-4 4" fill="none" /></>,
  kick: <><path d="M9 24v15q20 18 40 0V24z" /><ellipse cx="29" cy="24" rx="20" ry="10" fill="#fff8df" /><path d="m12 32 9 12 8-11 8 11 9-12m-1-22 8-5" fill="none" /></>,
};

export function RhythmPads({ sounds, pressed, onPlay, showPulseCue = false }) {
  return sounds.map(({ sound, label, icon }) => <button type="button" className="lesson-rhythm-pad"
    key={sound} data-sounding={pressed === sound}
    onPointerDown={event => { if (event.button === 0) onPlay(sound, event.timeStamp); }}
    onClick={event => { if (event.detail === 0) onPlay(sound, event.timeStamp); }}>
    {ART[sound] ? <svg viewBox="0 0 58 58" aria-hidden="true" fill="var(--pad-fill)"
      stroke="#29224d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">{ART[sound]}</svg>
      : <span className="lesson-pad-emoji" aria-hidden="true">{icon}</span>}
    <strong>{label}</strong>
    {showPulseCue && <span className="text-xs">BATTI IL TEMPO!</span>}
    {RHYTHM_SHORTCUTS[sound] && <kbd aria-hidden="true">{RHYTHM_SHORTCUTS[sound]}</kbd>}
  </button>);
}
