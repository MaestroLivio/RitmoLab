import { useState } from 'react';
import CompletePieces from './CompletePieces';
import SongPieces from './SongPieces';
import RhythmTapGame from './RhythmTapGame';
import { getMeter } from '../engine/Transport';

function meterPractice(id, timeSignature, bpm, description) {
  const { barSteps, pulseSteps } = getMeter(timeSignature);
  const totalSteps = barSteps * 4;
  return {
    id, title: `Preparazione · ${timeSignature}`, description,
    section: 'rhythm', timeSignature, bpm, totalSteps,
    targetNotes: Array.from({ length: totalSteps / pulseSteps }, (_, index) => ({
      id: `${id}-${index}`, step: index * pulseSteps, duration: pulseSteps, sound: 'clap',
    })),
  };
}

const meterPractices = {
  '3/4': meterPractice('Metro 3/4', '3/4', 84, 'Batti tre volte per battuta. Il primo colpo è l’uno: UNO, due, tre.'),
  '6/8': meterPractice('Metro 6/8', '6/8', 72, 'Batti solo sui due passi grandi: UNO-due-tre, DUE-due-tre.'),
};

export default function PiecesHub({ initialConcert, onPhrase }) {
  const [view, setView] = useState(initialConcert === 'twinkle' ? 'twinkle' : 'library');
  const [concert, setConcert] = useState(initialConcert);
  const back = () => { setConcert(null); setView('library'); };
  return (
    <div className="pieces-hub">
      {view === 'twinkle' && <>
        <button type="button" className="pieces-back" onClick={back}>Torna alla biblioteca</button>
        <CompletePieces openConcert={concert === 'twinkle'} onPhrase={onPhrase}/>
      </>}
      {meterPractices[view] && <RhythmTapGame key={view} level={meterPractices[view]}
        onBackToEditor={back} backLabel="Torna alla biblioteca" />}
      {view === 'library' && <SongPieces initialConcert={concert} onPhrase={onPhrase} onOpenTwinkle={() => setView('twinkle')} onPracticeMeter={setView} />}
    </div>
  );
}
