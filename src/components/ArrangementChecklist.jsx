import { useMemo, useState } from 'react';
import { arrangements, tuttiPreview } from '../data/arrangements';

export function useArrangement(songId) {
  const key = `ritmolab.arrangement.${songId}`;
  const [updates, setUpdates] = useState({});
  const saved = useMemo(() => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }, [key]);
  const value = updates[key] || saved;
  const selected = arrangements.find(a => a.id === value?.selected) || arrangements[0];
  const favorites = Array.isArray(value?.favorites) ? value.favorites : [];
  function save(changes) {
    const next = { selected: selected.id, favorites, ...changes };
    try { localStorage.setItem(key, JSON.stringify(next)); }
    catch { next.temporary = true; }
    setUpdates(prev => ({ ...prev, [key]: next }));
  }
  return { selected, favorites, save, temporary: value?.temporary };
}

export default function ArrangementChecklist({ choice, score, playing, onPreview, onStop }) {
  const { selected, favorites, save, temporary } = choice;
  return (
    <section className="arrangements" aria-labelledby="arrangements-title">
      <h3 id="arrangements-title">Arrangiamenti · Body percussion e Orff</h3>
      <p>Confronta le stesse 4 battute con le due voci e lo xilofono. Spunta i preferiti, poi scegli quale usare nel brano completo. Le lezioni mantengono l’originale.</p>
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
                  onClick={() => listening ? onStop() : onPreview(tuttiPreview(score, id))}>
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
