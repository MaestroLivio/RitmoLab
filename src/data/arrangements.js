import { getMeter } from '../engine/Transport.js';

// Due battute, un carattere per croma. Corpo e Orff si alternano.
const sounds = {
  p: 'feet', c: 'thighs', m: 'clap',
  l: 'claves', t: 'triangle', b: 'tambourine',
};

export const arrangements = [
  { id: 'original', name: 'Originale', detail: 'Il ritmo del brano, come nelle lezioni.' },
  {
    id: 'steps', name: 'Passi leggeri', detail: 'Piede sul primo tempo. Legnetti e triangolo si alternano sul secondo.',
    4: 'p.l.....p.t.....', 3: 'p.l...p.t...',
  },
  {
    id: 'echo', name: 'Botta e risposta', detail: 'Cosce e mani chiamano. Nella battuta dopo rispondono legnetti e tamburello.',
    4: 'c...m...l...b...', 3: 'c...m.l...b.',
  },
  {
    id: 'dance', name: 'Danza in levare', detail: 'Piede e mani tengono il tempo. I legnetti entrano tra i battiti, il tamburello chiude il giro.',
    4: 'pl..ml..pl..m.b.', 3: 'plm.l.plm.b.',
  },
];

export function arrange(score, id) {
  const { barSteps } = getMeter(score.timeSignature);
  const pattern = arrangements.find(item => item.id === id)?.[barSteps / 4];
  if (!pattern) return score;

  const tracks = score.tracks.map(track => {
    const body = track.layerId === 'corpoOstinato';
    if (!body && track.layerId !== 'orff') return track;
    const notes = [];
    for (const span of score.spans) {
      const original = track.notes.filter(n => n.step >= span.first && n.step < span.last);
      if (!original.length) continue;
      if (span.id === 'intro') {
        notes.push(...original);
        continue;
      }
      // Conserva l'anacrusi e lascia libera la chiusura dello xilofono.
      const start = span.first + Math.floor((original[0].step - span.first) / barSteps) * barSteps;
      const end = span.id === 'coda' ? span.last - barSteps : span.last;
      for (let step = start; step < end; step += 2) {
        const key = pattern[((step - start) / 2) % pattern.length];
        if (key === '.' || body !== 'pcm'.includes(key)) continue;
        const sound = sounds[key];
        const velocity = (body ? 54 : 44) + (step % barSteps === 0 ? 5 : 0) - (span.id === 'coda' ? 12 : 0);
        notes.push({ id: `${track.id}-${step}`, step, duration: 2, sound, rowId: sound, velocity });
      }
    }
    return { ...track, notes };
  });
  return { ...score, tracks };
}

export function tuttiPreview(score, id) {
  const { barSteps } = getMeter(score.timeSignature);
  const { first } = score.spans.find(s => s.id === 'finale' || s.id === 'v4');
  const totalSteps = barSteps * 4;
  const tracks = arrange(score, id).tracks.map(track => ({
    ...track,
    notes: track.notes.filter(n => n.step >= first && n.step < first + totalSteps)
      .map(n => ({
        ...n, step: n.step - first, duration: Math.min(n.duration, first + totalSteps - n.step),
        ...(n.midiTiming && { midiTiming: { ...n.midiTiming, step: n.midiTiming.step - first } }),
      })),
  })).filter(track => track.notes.length);
  return { tracks, totalSteps, timeSignature: score.timeSignature, bpm: score.bpm, preview: id };
}
