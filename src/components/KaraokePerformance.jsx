import { useEffect, useRef, useState } from 'react';
import { Play, Square, Mic, MicOff } from 'lucide-react';
import { audioEngine } from '../engine/AudioEngine';
import { pitchDetector } from '../engine/PitchDetector';
import { PERFORMANCES } from '../data/performances';
import { useMicrophone } from '../hooks/useMicrophone';

const GESTURES = {
  feet: { label: 'Batti i piedi', icon: '👣' },
  thighs: { label: 'Batti sulle cosce', icon: '🤲' },
  shh: { label: 'Fai «shh» con la voce', icon: '🤫' },
  clap: { label: 'Batti le mani', icon: '👏' },
};

const PX_PER_STEP = 32;

export default function KaraokePerformance({ songId, onSongChange }) {
  const performance = PERFORMANCES[songId];
  const { song, bpm, timeSignature, barSteps, pulseSteps, totalSteps, notes, chords,
    karaokeWords, verseMarks, body, repeatChorus } = performance;
  const [guide, setGuide] = useState(true);
  const [bodyAudio, setBodyAudio] = useState(true);
  const [phase, setPhase] = useState('ready');
  const [position, setPosition] = useState({ step: -1, count: 0 });
  const { micActive, livePitch, toggleMic } = useMicrophone();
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
      bpm, timeSignature, totalSteps, chords, backing: performance.accompaniment ? null : 'melody', countIn: true,
      reference: { pitch: notes.find(note => !note.isRest).pitch },
      tracks: [
        ...(performance.accompaniment || []),
        ...(guide ? [{ notes: notes.map(note => ({ ...note, velocity: 66, instrument: note.instrument || 'flute' })) }] : []),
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
  const currentStep = playing ? Math.max(0, step) : phase === 'ended' ? totalSteps : 0;
  const activeWord = playing && step >= 0
    ? karaokeWords.findLast(word => word.step <= step && word.end > step)
    : null;
  const pulse = Math.floor(step / pulseSteps) * pulseSteps;
  const currentGesture = playing && step >= 0 && body.find(event => event.step === pulse);
  const expectedNote = playing && step >= 0
    ? notes.findLast(note => !note.isRest && note.pitch && note.step <= step && step < note.step + (note.duration || 1))
    : null;
  const pitchMatch = (micActive && livePitch && livePitch.isConfident && expectedNote)
    ? pitchDetector.evaluatePitchMatch(expectedNote.pitch, livePitch)
    : null;
  const nextGesture = playing ? body.find(event => event.step > step) : null;
  const status = {
    ready: 'Pronti a cantare?',
    playing: step < 0 ? 'Preparati a entrare' : verseMarks.findLast(mark => mark.step <= step)?.title || 'Canta e segui i gesti',
    ended: 'Fine del brano!',
    error: 'Audio non disponibile. Riprova a far partire la base.',
  }[phase];
  const trackStyle = {
    width: `${totalSteps * PX_PER_STEP}px`,
    transform: `translate3d(${-currentStep * PX_PER_STEP}px, 0, 0)`,
  };

  return (
    <section className="studio-panel karaoke-panel" aria-labelledby="karaoke-title">
      <div className="karaoke-controls">
        <div>
          <p className="karaoke-eyebrow">Performance · Brano intero</p>
          <h1 id="karaoke-title">Karaoke e body percussion</h1>
          <p>Canta seguendo il testo e fai i gesti a tempo. Il testo e le percussioni scorrono con la musica.</p>
          {karaokeWords.some(word => word.isLine) && <small>Nelle strofe con parole diverse, il testo si illumina una riga alla volta.</small>}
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
          <button type="button" className="btn-playful" onClick={toggleMic} aria-pressed={micActive}>
            {micActive ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
            {micActive ? 'Spegni microfono' : 'Canta con microfono'}
          </button>
        </div>
      </div>

      <div className="karaoke-stage">
        <div className="karaoke-stage-header">
          <h2>{song.title}</h2>
          <p><span role="status">{status}</span>{count > 0 && <strong className="karaoke-count"> · {count}</strong>}</p>
        </div>
        <div className="karaoke-scroll" aria-label="Testo e gesti sincronizzati">
          <span className="karaoke-lane-label is-words">Testo</span>
          <span className="karaoke-lane-label is-body">Percussioni</span>
          <span className="karaoke-playhead" aria-hidden="true" />
          <div className="karaoke-track" style={trackStyle}>
            {verseMarks.map(mark => (
              <span className="karaoke-verse-mark" style={{ left: mark.step * PX_PER_STEP }} key={mark.number}>
                {mark.title || (repeatChorus ? (mark.number === 1 ? 'Coro' : 'Ripresa del coro') : `Strofa ${mark.number}`)}
              </span>
            ))}
            {karaokeWords.map(word => (
              <span
                className={`karaoke-word${word.isLine ? ' karaoke-word-line' : ''}${word === activeWord ? ' karaoke-syllable-active' : ''}`}
                style={{ left: word.step * PX_PER_STEP }}
                key={`${word.verse}-${word.step}-${word.text}`}
              >{word.text}</span>
            ))}
            {body.map(event => (
              <span
                className={`karaoke-body-mark${event === currentGesture ? ' is-active' : ''}`}
                style={{ left: event.step * PX_PER_STEP }}
                key={`${event.step}-${event.sound}`}
                aria-hidden="true"
              >{GESTURES[event.sound]?.icon || '♪'}</span>
            ))}
          </div>
        </div>
        {activeWord?.isLine && <p className="karaoke-lyric-line">{activeWord.text}</p>}
        {micActive && (
          <p className="karaoke-pitch" role="status">
            {expectedNote ? `Nota attesa: ${expectedNote.pitch}` : 'Nota attesa: —'}
            {livePitch?.isConfident
              ? ` · Stai cantando: ${livePitch.solfegeLabel} (${livePitch.scientific}) ${livePitch.cents > 0 ? '+' : ''}${livePitch.cents} cent · ${pitchMatch?.isMatch ? 'Intonato!' : (pitchMatch?.feedback ?? '')}`
              : ' · In ascolto…'}
          </p>
        )}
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
        <a href={song.youtubeUrl} target="_blank" rel="noreferrer">YouTube: {song.videoGuide}</a>
      </footer>
    </section>
  );
}
