import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../engine/AudioEngine';
import { getMeter } from '../engine/Transport';
import { settingsManager } from '../engine/SettingsManager';
import { noteColor } from '../engine/NoteColors';
import { ScoreNotes, ScoreStaff } from './ScoreEngraving';
import { ALL_RHYTHMIC_ROWS, PENTAGRAM_ROWS } from './StaffRenderer';

export function LessonAnnotations({ chords = [], lyrics = [], dynamics = [], start = 0, steps, stepWidth, indent = 0, text = false }) {
  const end = start + steps;
  const carried = chords.findLast(event => event.step < start);
  const carriedDynamic = dynamics.findLast(event => event.step < start);
  const ariaLabel = 'Accordi, dinamica e testo';
  const place = step => ({ left: indent + (step - start + 0.5) * stepWidth });
  return (
    <div className="lesson-score-annotations" aria-label={ariaLabel}>
      {!text && <div className="lesson-annotation-row">
        {carried && !chords.some(event => event.step === start) &&
          <b style={place(start)}>{carried.symbol}</b>}
        {chords.filter(event => event.step >= start && event.step < end)
          .map(event => <b key={event.step} style={place(event.step)}>{event.symbol}</b>)}
      </div>}
      {!text && dynamics.length > 0 && <div className="lesson-annotation-row lesson-dynamic-row">
        {carriedDynamic && !dynamics.some(event => event.step === start) &&
          <b style={place(start)} title={`${carriedDynamic.label} (continua)`}>({carriedDynamic.mark})</b>}
        {dynamics.filter(event => event.step >= start && event.step < end)
          .map(event => <b key={event.step} style={place(event.step)} title={event.label}>{event.mark}</b>)}
      </div>}
      {text && <div className="lesson-annotation-row lesson-lyric-row">
        {lyrics.filter(event => event.lyric && event.lyric !== '_' && event.step >= start && event.step < end)
          .map(event => <span key={event.id} style={place(event.step)}>{event.lyric}</span>)}
      </div>}
    </div>
  );
}

export function ScorePreview({ title, score, position, playing, rows = PENTAGRAM_ROWS, treble = true }) {
  if (treble && score.notes.some(note => ['G3', 'A3', 'B3'].includes(note.rowId))) {
    rows = [...rows,
      { id: 'B3', pitch: 'B3', ledgerAbove: [1] },
      { id: 'A3', pitch: 'A3', isLedger: true, ledgerAbove: [2] },
      { id: 'G3', pitch: 'G3', ledgerAbove: [1, 3] },
    ];
  }
  const container = useRef(null);
  const sheet = useRef(null);
  const [width, setWidth] = useState(0);
  const [bar, setBar] = useState(0);
  const [view, setView] = useState('auto');
  const [notation, setNotation] = useState('conventional');
  const palette = settingsManager.get('noteColors');
  const colorNoteheads = settingsManager.get('colorNoteheads');
  const { barSteps } = getMeter(score.timeSignature);
  const bars = Math.ceil(score.totalSteps / barSteps);
  const continuous = view === 'full' || view === 'auto' && width >= 625;
  const activeBar = playing ? Math.min(bars - 1, Math.floor(position / barSteps)) : Math.min(bar, bars - 1);
  const start = continuous ? 0 : activeBar * barSteps;
  const steps = continuous ? score.totalSteps : Math.min(barSteps, score.totalSteps - start);
  const indent = treble ? 62 : 12;
  const rowHeight = treble ? 13 : 24;
  const stepWidth = continuous ? 24 : Math.max(10, Math.min(24, (width - indent - 4) / barSteps));

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (continuous) sheet.current.scrollLeft = Math.max(0, activeBar * barSteps * stepWidth - indent);
    else sheet.current.scrollLeft = 0;
  }, [activeBar, continuous, barSteps, stepWidth, indent]);

  return <section className="lesson-sheet" ref={container} aria-label={title}>
    <div className="lesson-sheet-header">
      <h3>{title}</h3>
      <div className="repertoire-actions">
        <label>Disposizione <select value={view} onChange={event => setView(event.target.value)}>
          <option value="auto">Automatica</option>
          <option value="full">Tutta la partitura</option>
          <option value="bar">Una battuta</option>
        </select></label>
        <label>Battuta <select value={activeBar} disabled={playing} onChange={event => setBar(Number(event.target.value))}>
          {Array.from({ length: bars }, (_, index) => <option key={index} value={index}>{index + 1} di {bars}</option>)}
        </select></label>
        {treble && <label>Notazione <select value={notation} onChange={event => setNotation(event.target.value)}>
          <option value="conventional">Pentagramma</option>
          <option value="blocks">Blocchi</option>
        </select></label>}
      </div>
    </div>
    {!treble && <p className="lesson-sheet-legend">{rows.map(row => `${row.icon} ${row.label}`).join(' · ')}</p>}
    <div ref={sheet} className="repertoire-sheet" tabIndex={continuous ? 0 : undefined}
      role="region" aria-label={`${title}, ${continuous ? 'scorri per leggere tutte le battute' : `battuta ${activeBar + 1}`}`}>
      <div className="repertoire-sheet-inner" style={{ width: indent + steps * stepWidth }}>
        <LessonAnnotations chords={score.chords} dynamics={score.dynamics} start={start}
          steps={steps} stepWidth={stepWidth} indent={indent} />
        {notation === 'conventional' ? <div className="relative">
          <ScoreStaff rows={rows} rowHeight={rowHeight} stepWidth={stepWidth} indent={indent}
            totalSteps={steps} startStep={start} signature={score.timeSignature} treble={treble} />
          <ScoreNotes rows={rows} notes={score.notes} rowHeight={rowHeight} stepWidth={stepWidth} indent={indent}
            totalSteps={score.totalSteps} startStep={start} visibleSteps={steps} signature={score.timeSignature} />
          {playing && <span className="lesson-reading-cursor" aria-hidden="true"
            style={{ left: indent + Math.min(steps, Math.max(0, position - start)) * stepWidth }} />}
        </div> : <div className="repertoire-blocks">
          {score.notes.filter(note => note.step < start + steps && note.step + note.duration > start).map(note => {
            const visibleStart = Math.max(start, note.step);
            const visibleEnd = Math.min(start + steps, note.step + note.duration);
             const color = !note.isRest && colorNoteheads ? noteColor(note.pitch, palette) : undefined;
             return <span key={note.id} style={{ left: indent + (visibleStart - start) * stepWidth,
               borderInlineStart: color ? `4px solid ${color}` : undefined,
              width: Math.max(10, (visibleEnd - visibleStart) * stepWidth - 2) }}>
              {note.isRest ? 'Pausa' : `${({ G3: 'SOL↓', A3: 'LA↓', B3: 'SI↓' })[note.pitch] || note.pitch.replace('_HIGH', '↑')}${note.accidental === 1 ? '♯' : note.accidental === -1 ? '♭' : ''}`}
            </span>;
          })}
        </div>}
        <LessonAnnotations text lyrics={score.notes} start={start} steps={steps} stepWidth={stepWidth} indent={indent} />
      </div>
    </div>
  </section>;
}

export default function RepertoireCard({ level, showScore = true, showExercise = false, modelPlaying = false, onListeningChange }) {
  const [position, setPosition] = useState(0);
  const [listening, setListening] = useState(false);
  const [related, setRelated] = useState(false);
  const ownedPlayback = useRef(false);
  const score = related ? level.relatedSong : level.song;
  useEffect(() => () => {
    if (ownedPlayback.current) audioEngine.stopPlayback();
  }, []);
  if (!score) return null;
  const listen = () => {
    if (listening) {
      audioEngine.stopPlayback();
      ownedPlayback.current = false;
      setListening(false);
      onListeningChange?.(false);
      return;
    }
    ownedPlayback.current = true;
    setListening(true);
    setPosition(0);
    onListeningChange?.(true);
    audioEngine.startScorePlayback({
      ...score, bpm: level.bpm, tracks: [{ notes: score.notes.map(note => ({
        ...note, velocity: score.dynamics.findLast(event => event.step <= note.step)?.velocity ?? note.velocity,
      })) }], backing: 'melody',
    }, ({ step }) => setPosition(step), () => {
      ownedPlayback.current = false;
      setListening(false);
      onListeningChange?.(false);
    });
  };
  return (
    <section className="repertoire-card" aria-label="Brano di repertorio">
      <div className="repertoire-heading">
        <div>
          <div className="repertoire-kicker">Repertorio · Do maggiore · {score.timeSignature}</div>
          <strong>{score.title}</strong>
          <p>{score.origin}</p>
        </div>
        <div className="repertoire-actions">
          {showScore && <button type="button" disabled={modelPlaying} onClick={listen}>
            {listening ? 'Ferma il brano' : 'Ascolta il brano'}
          </button>}
           <a href={score.youtubeUrl} target="_blank" rel="noreferrer">YouTube: {score.videoGuide}</a>
        </div>
      </div>
      {showScore && level.relatedSong && <label className="repertoire-actions">Confronta i canoni
        <select value={related ? 'related' : 'main'} disabled={listening} onChange={event => {
          setRelated(event.target.value === 'related');
          setPosition(0);
        }}>
          <option value="main">{level.song.title}</option>
          <option value="related">{level.relatedSong.title}</option>
        </select>
      </label>}
      {level.dynamics?.length > 0 && <details className="lesson-dynamics">
        <summary>Dinamica · {level.dynamics.map(event => event.label).join(' → ')}</summary>
        {level.dynamics.map(event => <p key={event.step}>
          <strong>{event.label}:</strong> {event.hint}
        </p>)}
        <small>L’intensità si prova con l’insegnante. Il punteggio non la misura.</small>
      </details>}
      {showScore && <details className="lesson-scores" open>
        <summary>Leggi le partiture</summary>
        <ScorePreview key={score.title} title="Partitura del brano" score={score} playing={listening} position={position} />
        {showExercise && <ScorePreview title="Parte da eseguire" score={{ ...level, notes: level.targetNotes }}
          treble={level.section === 'melody'} rows={level.section === 'melody' ? PENTAGRAM_ROWS
            : ALL_RHYTHMIC_ROWS.filter(row => level.targetNotes.some(note => note.rowId === row.id))} />}
      </details>}
    </section>
  );
}
