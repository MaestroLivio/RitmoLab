import { useEffect, useMemo, useRef } from 'react';
import { concertWords } from '../data/concertLyrics';
import { pitchDetector } from '../engine/PitchDetector';
import { toMidi } from '../engine/Transport';
import { useMicrophone } from '../hooks/useMicrophone';

const gestures = { feet: '👣 Piedi', clap: '👏 Mani', thighs: '🤲 Cosce', shh: '🤫 Shh' };
const pitches = ['DO', 'DO_SHARP', 'RE', 'RE_SHARP', 'MI', 'FA', 'FA_SHARP', 'SOL', 'SOL_SHARP', 'LA', 'LA_SHARP', 'SI'];

export default function ConcertGuide({ score, title, step, count, playing, fontSize, expanded }) {
  const { micActive, livePitch, micError, toggleMic } = useMicrophone();
  const lane = useRef(null);
  const sections = useMemo(() => concertWords(score), [score]);
  const { voice, body } = useMemo(() => {
    const events = id => score.tracks.filter(t => t.layerId === id).flatMap(t => t.notes).filter(n => !n.isRest);
    const lead = events('voce1');
    return { voice: lead.length ? lead : events('voce2'), body: events('corpoOstinato') };
  }, [score]);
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
      <strong>{title}{section.title !== title && ` · ${section.title}`}</strong>
      <span>{count > 0 ? `Preparati · ${count}` : gesture ? gestures[gesture.sound] : ''}
        {next && `  →  ${gestures[next.sound]}`}</span>
      {voice.length > 0 && <button type="button" aria-pressed={micActive} onClick={toggleMic}>
        {micActive ? 'Spegni microfono' : 'Canta con microfono'}
      </button>}
    </div>
    <div className="concert-words" ref={lane} aria-label="Testo sincronizzato" style={{ fontSize }}>
      {words.length ? words.map((w, index) =>
        <span key={w.step} aria-current={index === active ? 'true' : undefined}>{w.text}</span>
      ) : <span>♫ {section.title === title ? 'Strumentale' : section.title}</span>}
    </div>
    {micError && <p role="status">Microfono non disponibile. Controlla i permessi e riprova.</p>}
    {micActive && <p>Nota attesa: {target ? target.replace('_SHARP', '♯') : '—'} · {livePitch?.isConfident
      ? `Canti: ${livePitch.solfegeLabel} · ${match?.isMatch ? 'Intonato!' : match?.feedback ?? ''}` : 'In ascolto…'}</p>}
  </div>;
}
