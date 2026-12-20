import { useMemo, useState } from 'react';
import { arrangements, difficulties, tuttiPreview } from '../data/arrangements';

export function useArrangement(songId) {
  const key = `ritmolab.arrangement.${songId}`;
  const [updates, setUpdates] = useState({});
  const saved = useMemo(() => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }, [key]);
  const value = updates[key] || saved;
  const selected = arrangements.find(a => a.id === value?.selected) || arrangements[0];
  const difficulty = difficulties.find(d => d.id === value?.difficulty) || difficulties[0];
  const favorites = Array.isArray(value?.favorites) ? value.favorites : [];
  function save(changes) {
    const next = { selected: selected.id, difficulty: difficulty.id, favorites, ...changes };
    try { localStorage.setItem(key, JSON.stringify(next)); }
    catch { next.temporary = true; }
    setUpdates(prev => ({ ...prev, [key]: next }));
  }
  return { selected, difficulty, variant: `${selected.id}-${difficulty.id}`, favorites, save, temporary: value?.temporary };
}

export function ArrangementControls({ choice, playing, parts }) {
  const { selected, difficulty, save } = choice;
  const has = id => !parts || parts.some(p => p.layerId === id);
  const rhythm = has('corpoOstinato') || has('orff');
  return <div className="arrangement-controls">
    <label>Arrangiamento
      <select disabled={!!playing} value={selected.id} onChange={e => save({ selected: e.target.value })}>
        {arrangements.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
    </label>
    <label>Difficoltà
      <select disabled={!!playing} value={difficulty.id} onChange={e => save({ difficulty: e.target.value })}>
        {difficulties.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
    </label>
    <p>{rhythm && difficulty.rhythm} {has('voce2') && `Voce 2: ${difficulty.voice}`}
      {!rhythm && !has('voce2') && 'Questa parte rimane uguale a tutti i livelli.'}</p>
  </div>;
}

export function lessonInstructions(parts, selected, difficulty) {
  return parts.map(part => {
    const rhythm = ['corpoOstinato', 'orff'].includes(part.layerId);
    const voice = part.layerId === 'voce2';
    if (!(rhythm || voice) || (difficulty.id === 'base' && (voice || selected.id === 'original'))) return part;
    const goal = voice ? 'Mantieni la tua linea mentre canta il primo coro.' : `Esegui il ritmo di «${selected.name}».`;
    const howToCount = voice ? difficulty.voice : `${selected.detail} ${difficulty.rhythm}`;
    const hint = voice ? 'Prova prima con la sola Voce 2, poi riattiva la Voce 1.' : 'Leggi i simboli e conta anche le pause.';
    return { ...part, goal, howToCount, hint, description: howToCount, explanation: { goal, howToCount, hint }, adapted: true };
  });
}

export function groupTask(group, parts) {
  const layer = { 'Coro B': 'voce2', 'Voce 2': 'voce2', 'Body percussion': 'corpoOstinato', 'Gruppo Corpo': 'corpoOstinato', Corpo: 'corpoOstinato',
    Orff: 'orff', Strumentario: 'orff', 'Strumentario Orff': 'orff' }[group.name];
  return parts.find(p => p.adapted && p.layerId === layer)?.description ?? group.task;
}

export default function ArrangementChecklist({ choice, score, playing, onPreview, onStop }) {
  const { selected, favorites, save, temporary } = choice;
  return (
    <section className="arrangements" aria-labelledby="arrangements-title">
      <h3 id="arrangements-title">Arrangiamenti · Body percussion e Orff</h3>
      <p>Confronta le stesse 4 battute al livello {choice.difficulty.name}. La scelta vale per il concerto e le lezioni di questo brano.</p>
      <div className="arrangements-grid">
        {arrangements.map(({ id, name, detail }) => {
          const checked = favorites.includes(id);
          const active = selected.id === id;
          const listening = playing === id;
          return (
            <div className={`arrangement${active ? ' is-selected' : ''}`} key={id}>
              <label>
                <input type="checkbox" checked={checked} aria-label={`Preferito: ${name}`}
                  onChange={() => save({ favorites: checked ? favorites.filter(f => f !== id) : [...favorites, id] })} />
                {name}
              </label>
              <p>{detail}</p>
              <div>
                <button type="button" className="pieces-play" aria-label={`${listening ? 'Ferma' : 'Ascolta'} ${name}`}
                  onClick={() => listening ? onStop() : onPreview(tuttiPreview(score, id, choice.difficulty.id))}>
                  {listening ? '■ Ferma' : '▶ Ascolta'}
                </button>
                <button type="button" disabled={active} aria-label={`${active ? 'In uso' : 'Usa nel brano'}: ${name}`}
                  onClick={() => {
                    if (playing && !listening) onStop();
                    save({ selected: id });
                  }}>
                  {active ? '✓ In uso' : 'Usa nel brano'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {temporary && <p role="status">Salvataggio locale non disponibile. La scelta è temporanea.</p>}
    </section>
  );
}
