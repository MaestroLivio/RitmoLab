import { useEffect, useMemo, useRef, useState } from 'react';
import { concertWords } from '../data/concertLyrics';
import { pitchDetector } from '../engine/PitchDetector';
import { toMidi } from '../engine/Transport';
import { useMicrophoneCalibration } from '../hooks/useMicrophoneCalibration';
import MicrophonePanel from './MicrophonePanel';

const gestures = { feet: '👣 Piedi', clap: '👏 Mani', thighs: '🤲 Cosce', shh: '🤫 Shh' };
const pitches = ['DO', 'DO_SHARP', 'RE', 'RE_SHARP', 'MI', 'FA', 'FA_SHARP', 'SOL', 'SOL_SHARP', 'LA', 'LA_SHARP', 'SI'];

import MusicWorld from './MusicWorld';

export default function ConcertGuide({ score, title, step, count, playing, fontSize, expanded, lyricPart }) {
  const mic = useMicrophoneCalibration({ mode: 'pitch' });
  const [showSetup, setShowSetup] = useState(false);
  const { micActive, livePitch } = mic;
  const lane = useRef(null);
  const sections = useMemo(() => concertWords(score,lyricPart), [score,lyricPart]);
  const { voice, body } = useMemo(() => {
    const events = id => score.tracks.filter(t => t.layerId === id).flatMap(t => t.notes).filter(n => !n.isRest);
    const lead = events(lyricPart);
    return { voice: lead.length ? lead : events('voce2'), body: events('corpoOstinato') };
  }, [score,lyricPart]);
  const section = sections.find(s => step >= s.first && step < s.last) ?? sections.at(-1);
  const words = section.words;
  const singing = playing && !count;
  const current = words.findIndex(w => w.end > step);
  const active = singing && current >= 0 && words[current].step <= step ? current : -1;
  const gesture = singing && body.find(n => n.step <= step && step < n.step + n.duration);
  const next = body.find(n => (singing ? n.step > step : n.step >= step) && n.step < section.last);
  const note = singing && voice.find(n => n.step <= step && step < n.step + n.duration);
  const target = note && pitches[toMidi(note.pitch, note.accidental || 0) % 12];
  const match = target && livePitch?.isConfident && pitchDetector.evaluatePitchMatch(target, livePitch);

  useEffect(() => {
    const el = lane.current;
    const word = el?.children[current < 0 ? words.length - 1 : current];
    if (!word) return;
    const align = () => {
      el.scrollLeft = word.offsetLeft - Math.max(0, (el.clientWidth - word.offsetWidth) * 0.4);
    };
    align();
    window.addEventListener('resize', align);
    return () => window.removeEventListener('resize', align);
  }, [words, current, fontSize, expanded]);

  return <div className="concert-guide">
    <div className="concert-info">
      <strong><MusicWorld world={4} singing={singing}/> {title}{section.title !== title && ` · ${section.title}`}</strong>
      <span>{gesture ? gestures[gesture.sound] : ''}
        {next && `  →  ${gestures[next.sound]}`}</span>
      {voice.length > 0 && <button type="button" aria-pressed={micActive} aria-expanded={showSetup}
        onClick={() => {
          if (showSetup && micActive) mic.stop();
          setShowSetup(open => !open);
        }}>
        {showSetup ? (micActive ? 'Chiudi microfono' : 'Chiudi regolazioni') : micActive ? 'Spegni microfono' : 'Canta con microfono'}
      </button>}
    </div>
    {voice.length > 0 && showSetup && <div className="concert-mic-setup">
      <MicrophonePanel
        mode="pitch"
        title="Microfono per il canto"
        description="Prima di cantare regola gain e soglia del rumore. Misura il silenzio, prova una nota e poi attiva il microfono."
        micActive={mic.micActive}
        onToggle={mic.toggle}
        threshold={mic.threshold}
        onThresholdChange={mic.changeThreshold}
        gain={mic.gain}
        onGainChange={mic.changeGain}
        level={mic.level}
        onCalibrate={mic.calibrate}
        calibrating={mic.calibrating}
        calibrationMessage={mic.message}
        error={mic.error}
      />
    </div>}
    <div className="concert-words" ref={lane} aria-label="Testo sincronizzato" style={{ fontSize }}>
      {words.length ? words.map((w, index) =>
        <span key={w.step} aria-current={index === active ? 'true' : undefined}>{w.text}</span>
      ) : <span>♫ {section.title === title ? 'Strumentale' : section.title}</span>}
    </div>
    {micActive && !showSetup && <p>Nota attesa: {target ? target.replace('_SHARP', '♯') : '—'} · {livePitch?.isConfident
      ? `Canti: ${livePitch.solfegeLabel} · ${match?.isMatch ? 'Intonato!' : match?.feedback ?? ''}` : 'In ascolto…'}</p>}
  </div>;
}
