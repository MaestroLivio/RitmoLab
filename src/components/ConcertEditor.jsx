import { useMemo, useState } from 'react';
import { buildConcert, layers, maxSections, originalForm, readConcert } from '../data/concertForm';
import { withMixer } from '../engine/ScoreMixer';
import { downloadBlob, safeFilename } from '../engine/audio/audioFormat';

export function useConcert(score, choice) {
  const { songId, selected, difficulty, voiceDifficulty, form, tempo } = choice;
  const model = useMemo(() => {
    if (!score) return null;
    const catalog = originalForm(score);
    const defaults = catalog.filter(row => !['wishThird', 'wishFourth'].includes(row.id));
    const data = { format: 'ritmolab-concerto-1', songId, selected: selected.id, difficulty: difficulty.id,
      voiceDifficulty: voiceDifficulty.id, tempo: score.bpm, form: form ?? defaults };
    try { readConcert(data, songId, score); }
    catch { data.form = defaults; }
    const concert = withMixer(buildConcert(score, data.form, selected.id, difficulty.id, voiceDifficulty.id));
    return { concert, catalog, data, key: JSON.stringify(data.form) };
  }, [score, songId, selected, difficulty, voiceDifficulty, form]);
  if (!model) return null;
  const validTempo = Number.isInteger(tempo) && tempo >= 50 && tempo <= Math.floor(score.bpm * 1.5);
  return { ...model, data: { ...model.data, tempo: validTempo ? tempo : score.bpm } };
}

export default function ConcertEditor({ model, choice, score, playing }) {
  const [active, setActive] = useState(0);
  const [message, setMessage] = useState('');
  const { catalog, data } = model;
  const { form } = data;
  const index = Math.min(active, form.length - 1);
  const row = form[index];
  const title = item => score.spans.find(s => s.id === item.id).title;
  const length = item => item.bars.voce1.length;
  const full = form.length >= maxSections;
  const first = form.slice(0, index).reduce((sum, item) => sum + length(item), 1);
  const update = (next, focus = index) => {
    choice.save({ form: next });
    setActive(focus);
    setMessage('');
  };
  function move(delta) {
    const next = [...form];
    next.splice(index, 1);
    next.splice(index + delta, 0, row);
    update(next, index + delta);
  }
  function mask(id, value) {
    update(form.map((item, i) => i === index ? { ...row, bars: { ...row.bars, [id]: value } } : item));
  }
  async function load(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > 256000) throw new Error('Il file è troppo grande per essere un concerto.');
      const next = readConcert(JSON.parse(await file.text()), data.songId, score);
      if (!window.confirm('Sostituire la struttura e le impostazioni del brano con quelle del file?')) return;
      choice.save(next);
      setActive(0);
      setMessage(`Aperto: ${file.name}`);
    } catch (error) {
      setMessage(error instanceof SyntaxError ? 'File non valido. Scegli un concerto RitmoLab in formato JSON.' : error.message);
    }
  }

  return <details className="concert-editor">
    <summary>Personalizza concerto · Ordine, ripetizioni, ingressi e file</summary>
    <fieldset disabled={!!playing}>
      <div className="form-tools">
        <button type="button" onClick={() => downloadBlob(new Blob([JSON.stringify(data, null, 2)],
          { type: 'application/json' }), `${safeFilename(data.songId)}-concerto.json`)}>Salva sul computer</button>
        <label className="concert-file">Apri concerto…
          <input type="file" accept=".json,application/json" onChange={load} />
        </label>
        <button type="button" onClick={() => {
          if (window.confirm('Ripristinare ordine e ingressi originali?')) update(undefined, 0);
        }}>Ripristina struttura</button>
        {data.songId === 'wish' && <button type="button" onClick={() => {
          if (window.confirm('Usare la struttura con tutte e quattro le strofe?')) update(catalog, 0);
        }}>Tutte e quattro le strofe</button>}
      </div>
      <p role="status">{message} {full && `Limite di ${maxSections} sezioni raggiunto. `}{playing ? 'Ferma la musica per modificare la struttura.' :
        choice.temporary ? 'Salvataggio locale non disponibile. Scarica il file.' : 'Salvataggio automatico su questo dispositivo. Riapri i file dal brano corrispondente.'}</p>
      <div className="form-sequence">
        {form.map((item, i) => <button key={i} type="button" aria-pressed={i === index}
          onClick={() => setActive(i)}>{i + 1}. {title(item)}</button>)}
      </div>
      <div className="form-tools">
        <button type="button" disabled={!index} onClick={() => move(-1)}>← Anticipa</button>
        <button type="button" disabled={index === form.length - 1} onClick={() => move(1)}>Posticipa →</button>
        <button type="button" disabled={full} onClick={() =>
          update([...form.slice(0, index + 1), row, ...form.slice(index + 1)], index + 1)}>Ripeti sezione</button>
        <button type="button" disabled={form.length === 1} onClick={() =>
          update(form.filter((_, i) => i !== index), Math.min(index, form.length - 2))}>Rimuovi</button>
        <select aria-label="Aggiungi sezione in coda" disabled={full} value="" onChange={event => {
          const item = catalog.find(s => s.id === event.target.value);
          if (item) update([...form, item], form.length);
        }}>
          <option value="">Aggiungi in coda…</option>
          {catalog.map(item => <option key={item.id} value={item.id}>{title(item)}</option>)}
        </select>
      </div>
      <strong>{index + 1}. {title(row)} · Battute {first}–{first + length(row) - 1}</strong>
      <p>✓ segue la parte scritta, – indica silenzio. Premi il nome della parte per attivarla o silenziarla in tutta la sezione.</p>
      <div className="form-bars">
        <table>
          <thead><tr><th scope="col">Parte</th>{Array.from({ length: length(row) }, (_, i) =>
            <th key={i} scope="col">{first + i}</th>)}</tr></thead>
          <tbody>{Object.entries(layers).map(([id, name]) => {
            const bits = row.bars[id];
            const all = !bits.includes('0');
            return <tr key={id}>
              <th scope="row"><button type="button" aria-pressed={all ? true : bits.includes('1') ? 'mixed' : false}
                onClick={() => mask(id, (all ? '0' : '1').repeat(bits.length))}>{name}</button></th>
              {[...bits].map((bit, i) => <td key={i}><button type="button" aria-pressed={bit === '1'}
                aria-label={`${name}, battuta ${first + i}`} onClick={() => mask(id,
                  bits.slice(0, i) + (bit === '1' ? '0' : '1') + bits.slice(i + 1))}>{bit === '1' ? '✓' : '–'}</button></td>)}
            </tr>;
          })}</tbody>
        </table>
      </div>
    </fieldset>
  </details>;
}
