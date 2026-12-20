import { getMeter, toMidi } from '../engine/Transport.js';
import { arrange, arrangements, difficulties } from './arrangements.js';

export const layers = {
  voce1: 'Melodia', voce2: 'Voce 2', xilo: 'Xilofono', corpoOstinato: 'Corpo', orff: 'Orff',
};
export const maxSections = 24;
const ids = Object.keys(layers);
const within = (event, span) => event.step >= span.first && event.step < span.last;

export function originalForm(score) {
  const { barSteps } = getMeter(score.timeSignature);
  return score.spans.map(span => {
    const length = (span.last - span.first) / barSteps;
    const bars = Object.fromEntries(ids.map(id => {
      const active = score.tracks.some(t => t.layerId === id && t.notes.some(n => !n.isRest && within(n, span)));
      return [id, (active ? '1' : '0').repeat(length)];
    }));
    return { id: span.id, bars };
  });
}

export function readConcert(data, songId, score) {
  if (data?.format !== 'ritmolab-concerto-1') throw new Error('Formato del concerto non riconosciuto.');
  if (data.songId !== songId) throw new Error('Questo file appartiene a un altro brano. Aprilo dal brano corrispondente.');
  const { form, selected, difficulty, voiceDifficulty, tempo } = data;
  const catalog = originalForm(score);
  if (!Array.isArray(form) || !form.length || form.length > maxSections ||
    !arrangements.some(a => a.id === selected) ||
    ![difficulty, voiceDifficulty].every(value => difficulties.some(d => d.id === value)) ||
    !Number.isInteger(tempo) || tempo < 50 || tempo > Math.floor(score.bpm * 1.5)) {
    throw new Error('Controlla la struttura, i livelli e il tempo del concerto.');
  }
  const sections = form.map(row => {
    const source = catalog.find(s => s.id === row?.id);
    if (!source || !ids.every(id => typeof row.bars?.[id] === 'string' &&
      row.bars[id].length === source.bars[id].length && /^[01]+$/.test(row.bars[id]))) {
      throw new Error('Sezione o battute non valide. Il concerto attuale è rimasto invariato.');
    }
    return { id: row.id, bars: Object.fromEntries(ids.map(id => [id, row.bars[id]])) };
  });
  return { selected, difficulty, voiceDifficulty, tempo, form: sections };
}

// Completa solo le parti assenti nell'originale, prima di applicare i silenzi.
// Così il controcanto continua anche dove il primo coro tace.
function completeParts(score) {
  const { barSteps, pulseSteps } = getMeter(score.timeSignature);
  const events = (id, span) => score.tracks.filter(t => t.layerId === id)
    .flatMap(t => t.notes.filter(n => within(n, span)));
  const tracks = ids.map(layerId => ({ id: layerId, layerId, notes: [] }));
  const tutti = score.spans.find(s => ['finale', 'v4'].includes(s.id));
  for (const span of score.spans) {
    const parts = Object.fromEntries(ids.map(id => [id, events(id, span)]));
    if (!parts.voce1.length) {
      const model = score.spans.find(s => s.id === 'chorus' && s.source === span.source)
        ?? score.spans.find(s => s.id === 'verse' || s.id === 'v1');
      const source = model && span.id !== 'intro' ? events('voce1', model) : [];
      parts.voce1 = source.length ? source.map(n => ({ ...n, step: n.step - model.first + span.first }))
        .filter(n => within(n, span)) : parts.xilo.filter((n, i, notes) => !i || n.step !== notes[i - 1].step)
          .map(n => ({ ...n, instrument: 'choir' }));
    }
    if (!parts.xilo.length) {
      parts.xilo = parts.voce1.map(n => ({ ...n, instrument: 'xylophone', velocity: 52, lyric: undefined }));
    }
    if (!parts.voce2.length) {
      const notes = ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI', 'DO_HIGH'];
      for (let start = span.first; start < span.last; start += barSteps) {
        const lead = parts.voce1.find(n => !n.isRest && n.step >= start && n.step < start + barSteps);
        if (!lead) continue;
        const chord = score.chords.findLast(c => c.step <= lead.step)?.midi ?? [60, 64, 67];
        const pitch = notes.find(p => chord.some(m => m % 12 === toMidi(p) % 12) &&
          [3, 4, 5, 7, 8, 9].includes(Math.abs(toMidi(p) - toMidi(lead.pitch)))) ?? 'DO';
        parts.voce2.push({ step: lead.step, duration: start + barSteps - lead.step,
          pitch, rowId: pitch, instrument: 'choir', velocity: 52 });
      }
    }
    for (const id of ['corpoOstinato', 'orff']) {
      if (parts[id].length) continue;
      const model = events(id, tutti);
      const first = model[0]?.step ?? tutti.first;
      const origin = first - first % barSteps;
      const pattern = model.filter(n => n.step < origin + barSteps * 2);
      for (let start = span.first; start < span.last; start += barSteps * 2) {
        for (const n of pattern) {
          const step = start + n.step - origin;
          if (step < span.last) parts[id].push({ ...n, step, duration: Math.min(n.duration || pulseSteps, span.last - step) });
        }
      }
    }
    for (const track of tracks) track.notes.push(...parts[track.layerId]);
  }
  return { ...score, tracks };
}

export function buildConcert(score, form, selected, difficulty, voiceDifficulty) {
  const { barSteps } = getMeter(score.timeSignature);
  const source = arrange(completeParts(score), selected, difficulty, voiceDifficulty);
  const tracks = source.tracks.map(t => ({ ...t, notes: [] }));
  const chords = [];
  let totalSteps = 0;
  const spans = form.map((row, index) => {
    const span = score.spans.find(s => s.id === row.id);
    const first = totalSteps;
    totalSteps += span.last - span.first;
    const shift = first - span.first;
    const changes = score.chords.filter(c => within(c, span));
    const prior = score.chords.findLast(c => c.step < span.first);
    if (prior && changes[0]?.step !== span.first) chords.push({ ...prior, step: first });
    chords.push(...changes.map(c => ({ ...c, step: c.step + shift })));
    const active = [];
    for (const [i, track] of source.tracks.entries()) {
      const mask = row.bars[track.layerId];
      if (!mask.includes('1')) continue;
      active.push(track.layerId);
      for (const n of track.notes) {
        if (!within(n, span)) continue;
        const bar = Math.floor((n.step - span.first) / barSteps);
        if (mask[bar] !== '1') continue;
        const stop = mask.indexOf('0', bar);
        const end = stop < 0 ? span.last : span.first + stop * barSteps;
        const duration = Math.min(n.duration, end - n.step);
        const note = { ...n, id: `${index}-${track.id}-${tracks[i].notes.length}`, step: n.step + shift, duration };
        if (n.midiTiming) note.midiTiming = { ...n.midiTiming, step: n.midiTiming.step + shift,
          duration: Math.min(n.midiTiming.duration, end - n.midiTiming.step) };
        tracks[i].notes.push(note);
      }
    }
    return { ...span, first, last: totalSteps, layers: active };
  });
  return { ...score, tracks, chords, spans, totalSteps, notes: tracks[0].notes };
}
