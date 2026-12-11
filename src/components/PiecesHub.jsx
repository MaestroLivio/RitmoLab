import { useState } from 'react';
import { ListMusic } from 'lucide-react';
import CompletePieces from './CompletePieces';
import SongPieces from './SongPieces';

// La sezione "Brani completi" riunisce il percorso di Twinkle e gli altri canti
// con partitura e nove lezioni.
export default function PiecesHub() {
  const [view, setView] = useState('twinkle');
  return (
    <div className="pieces-hub">
      <div className="pieces-hub-bar">
        <span className="pieces-hub-title">
          <ListMusic size={15} aria-hidden="true" /> Brani completi · biblioteca di classe
        </span>
        <div className="pieces-hub-tabs" role="tablist" aria-label="Scegli il brano">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'twinkle'}
            className={view === 'twinkle' ? 'is-active' : ''}
            onClick={() => setView('twinkle')}
          >
            Twinkle twinkle
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'others'}
            className={view === 'others' ? 'is-active' : ''}
            onClick={() => setView('others')}
          >
            Gli altri 11 canti · 9 lezioni
          </button>
        </div>
      </div>
      {view === 'twinkle' ? <CompletePieces /> : <SongPieces />}
    </div>
  );
}
