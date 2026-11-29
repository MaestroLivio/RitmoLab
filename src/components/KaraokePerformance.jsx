import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { audioEngine } from '../engine/AudioEngine';
import { PERFORMANCES } from '../data/performances';

const GESTURES = {
  feet: { label: 'Batti i piedi', icon: '👣' },
  thighs: { label: 'Batti sulle cosce', icon: '🤲' },
  clap: { label: 'Batti le mani', icon: '👏' },
};

function LyricLine({ line, step = -1 }) {
  if (!line?.words.length) return <span>Parte strumentale</span>;
  return line.words.map(word => (
    <span className="karaoke-word" key={word[0].step}>
      {word.map(syllable => (
        <span className={step >= syllable.step && step < syllable.end ? 'karaoke-syllable-active' : undefined}
          key={syllable.step}>{syllable.text}</span>
      ))}{' '}
    </span>
  ));
}

export default function KaraokePerformance({ songId, onSongChange }) {
  const performance = PERFORMANCES[songId];
  const { song, bpm, timeSignature, barSteps, pulseSteps, totalSteps, notes, chords, lines, body } = performance;
  const [guide, setGuide] = useState(true);
  const [bodyAudio, setBodyAudio] = useState(true);
  const [phase, setPhase] = useState('ready');
  const [position, setPosition] = useState({ step: -1, count: 0 });
  const playing = phase === 'playing';
  const ownedPlayback = useRef(false);

  useEffect(() => () => {
    if (ownedPlayback.current) audioEngine.stopPlayback();
  }, []);

  const togglePlayback = () => {
    if (ownedPlayback.current) {
      audioEngine.stopPlayback();
      ownedPlayback.current = false;
      setPhase('ready');
      setPosition({ step: -1, count: 0 });
      return;
    }
    ownedPlayback.current = true;
    setPhase('playing');
    setPosition({ step: -1, count: 0 });
    let failed = false;
    audioEngine.startScorePlayback({
      bpm, timeSignature, totalSteps, chords, backing: 'melody', countIn: true,
      reference: { pitch: notes.find(note => !note.isRest).pitch },
      tracks: [
        ...(guide ? [{ notes: notes.map(note => ({ ...note, velocity: 66, instrument: 'flute' })) }] : []),
        ...(bodyAudio ? [{ notes: body }] : []),
      ],
    }, ({ step, count, elapsedMs }) => {
      setPosition(previous => {
        const nextStep = elapsedMs < 0 ? -1 : step;
        return previous.step === nextStep && previous.count === count ? previous : { step: nextStep, count };
      });
    }, () => {
      ownedPlayback.current = false;
      setPhase(failed ? 'error' : 'ended');
    }, () => { failed = true; });
  };

  const { step, count } = position;
  const bars = Math.ceil(totalSteps / barSteps);
  const lyricStep = playing ? step : -1;
  const lineIndex = Math.max(0, lines.findLastIndex(line => line.step <= Math.max(0, step)));
  const pulse = Math.floor(step / pulseSteps) * pulseSteps;
  const currentGesture = playing && step >= 0 && body.find(event => event.step === pulse);
  const nextGesture = playing && body.find(event => event.step > step);
  const status = {
    ready: 'Pronti a cantare?',
    playing: step < 0 ? 'Preparati a entrare' : 'Canta e segui i gesti',
    ended: 'Fine del brano!',
    error: 'Audio non disponibile. Riprova a far partire la base.',
  }[phase];

  return (
    <section className="studio-panel karaoke-panel" aria-labelledby="karaoke-title">
      <div className="karaoke-controls">
        <div>
          <p className="karaoke-eyebrow">Performance · Brano intero</p>
          <h1 id="karaoke-title">Karaoke e body percussion</h1>
          <p>Canta seguendo il testo e fai i gesti a tempo. Puoi farlo anche con tutta la classe.</p>
        </div>
        <label>Brano
          <select value={songId} disabled={playing} onChange={event => onSongChange(event.target.value)}>
            {Object.values(PERFORMANCES).map(entry => (
              <option value={entry.id} key={entry.id}>{entry.song.title}</option>
            ))}
          </select>
        </label>
        <div className="karaoke-options">
          <label><input type="checkbox" checked={guide} disabled={playing}
            onChange={event => setGuide(event.target.checked)} /> Melodia guida</label>
          <label><input type="checkbox" checked={bodyAudio} disabled={playing}
            onChange={event => setBodyAudio(event.target.checked)} /> Ascolta i colpi</label>
          <button type="button" className="btn-playful karaoke-play" onClick={togglePlayback}>
            {playing ? <Square size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
            {playing ? 'Ferma' : phase === 'ended' ? 'Canta di nuovo' : 'Avvia la base'}
          </button>
        </div>
      </div>

      <div className="karaoke-stage">
        <div className="karaoke-stage-header">
          <h2>{song.title}</h2>
          <p><span role="status">{status}</span>{count > 0 && <strong className="karaoke-count"> · {count}</strong>}</p>
        </div>
        <div className="karaoke-lyrics" aria-label="Testo del canto">
          <p className="karaoke-line"><LyricLine line={lines[lineIndex]} step={lyricStep} /></p>
          <p className="karaoke-next-line">
            {lines[lineIndex + 1] && <><small>Segue</small><LyricLine line={lines[lineIndex + 1]} /></>}
          </p>
        </div>
        <div className="karaoke-gesture" aria-label="Gesti di body percussion">
          <span key={currentGesture?.step ?? 'wait'} aria-hidden="true">{currentGesture ? GESTURES[currentGesture.sound].icon : '♪'}</span>
          <div>
            <strong>{currentGesture ? GESTURES[currentGesture.sound].label
              : count > 0 ? 'Preparati' : playing ? 'Aspetta il prossimo gesto' : 'Segui i gesti'}</strong>
            <p>{nextGesture && `Poi: ${GESTURES[nextGesture.sound].label}`}</p>
          </div>
        </div>
        <div className="karaoke-progress">
          <progress aria-label="Avanzamento del brano" value={Math.max(0, step)} max={totalSteps} />
          <span>Battuta {Math.min(bars, Math.floor(Math.max(0, step) / barSteps) + 1)} di {bars}</span>
        </div>
      </div>

      <footer className="karaoke-source">
        <p>Base strumentale RitmoLab in {timeSignature}. I gesti sono un arrangiamento per la classe.</p>
        <p>{song.origin.replace('Riduzione didattica', 'Variante di riferimento in Do')}</p>
        {song.notes.some(note => note.referencePitch) && <p>Qui si cantano anche le note gravi della variante di riferimento.</p>}
        <a href={song.youtubeUrl} target="_blank" rel="noreferrer">Ascolto di riferimento su YouTube</a>
      </footer>
    </section>
  );
}
