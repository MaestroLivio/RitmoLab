import { getMeter, toMidi } from '../engine/Transport.js';

// Due battute, un carattere per pulsazione (semiminima puntata in 6/8).
const sounds = {
  p: 'feet', c: 'thighs', m: 'clap',
  l: 'claves', t: 'triangle', b: 'tambourine',
};

export const arrangements = [
  { id: 'original', name: 'Originale', detail: 'Il ritmo del brano, come nelle lezioni.' },
  {
    id: 'steps', name: 'Passi leggeri', detail: 'Piede sul primo tempo. Legnetti e triangolo si alternano sul secondo.',
    4: 'pl..pt..', 3: 'pl.pt.', 2: 'plpt',
  },
  {
    id: 'echo', name: 'Botta e risposta', detail: 'Cosce e mani chiamano. Nella battuta dopo rispondono legnetti e tamburello.',
    4: 'c.m.l.b.', 3: 'c.ml.b', 2: 'cmlb',
  },
  {
    id: 'dance', name: 'Danza in levare', detail: 'Piede e mani si alternano con i legnetti. Il tamburello chiude il giro.',
    4: 'plmlplmb', 3: 'plmpmb', 2: 'plmb',
  },
];

export const difficulties = [
  { id: 'base', name: 'Base', rhythm: 'Suona il ritmo originale dell’arrangiamento.', voice: 'Mantieni la seconda voce originale.' },
  { id: 'medium', name: 'Intermedio', rhythm: 'Suddividi il primo colpo di ogni battuta. Ripeti lo stesso gesto più piano.', voice: 'Canta con gli stessi attacchi della prima voce, su note diverse.' },
  { id: 'advanced', name: 'Avanzato', rhythm: 'Alterna accenti, risposte in levare e pause. Ogni quattro battute chiudi la frase con un richiamo.', voice: 'Segui gli accordi con un ritmo autonomo. Ascolta il movimento contrario, i respiri e le cadenze.' },
];

const scale = new Map([[60, 'DO'], [62, 'RE'], [64, 'MI'], [65, 'FA'], [67, 'SOL'], [69, 'LA'], [71, 'SI'], [72, 'DO_HIGH']]);

function secondVoice(score, track, advanced) {
  const { pulseSteps, barSteps } = getMeter(score.timeSignature);
  const firstVoice = score.tracks.filter(t => t.layerId === 'voce1').flatMap(t => t.notes).filter(n => !n.isRest);
  return score.spans.flatMap(span => {
    const within = n => n.step >= span.first && n.step < span.last;
    const original = track.notes.filter(within);
    if (!original.length) return [];
    const lead = firstVoice.filter(within);
    if (!lead.length) return original;
    const notes = [];
    let previous = 64;
    let previousLead = null;
    let heldUntil = span.first;
    for (const [index, n] of lead.entries()) {
      const melody = toMidi(n.referencePitch || n.pitch, n.accidental || 0);
      const end = Math.min(span.last, n.step + n.duration);
      for (let step = Math.max(heldUntil, n.step); step < end;) {
        const beat = step % barSteps;
        const bar = Math.floor((step - span.first) / barSteps);
        const cadence = index === lead.length - 1 || (bar % 4 === 3 && beat >= barSteps - pulseSteps);
        if (advanced && bar % 4 === 2 && beat < 2) {
          step += 2 - beat;
          continue;
        }
        const chord = score.chords.findLast(c => c.step <= step)?.midi ?? [60, 64, 67];
        const consonant = (a,b) => [0,3,4,5,7,8,9].includes(Math.abs(a-b)%12);
        const candidates = [...scale.keys()].filter(m => consonant(m,melody));
        const chordTones = candidates.filter(m=>chord.some(p=>p%12===m%12) && m!==melody);
        const cost = m => {
          const interval = Math.abs(m - melody);
          const harmonic = chord.some(p => p % 12 === m % 12);
          const distance = Math.abs(previous - m);
          if (!advanced) return Math.abs(interval - 4) + (m < melody ? 2 : 0)
            + (harmonic ? 0 : 1) + Math.max(0, distance - 4);
          const contrary = previousLead != null && (melody - previousLead) * (m - previous) < 0;
          const root = m % 12 === chord[0] % 12;
          return (harmonic ? 0 : beat === 0 || cadence ? 8 : 3) + distance * .65
            + Math.max(0, distance - 5) * 3 + (previous === m && !cadence ? 5 : 0)
            + (interval === 0 && !cadence ? 5 : 0) - (contrary ? 3 : 0) - (cadence && root ? 4 : 0);
        };
        const midi = (chordTones.length?chordTones:candidates).sort((a, b) => cost(a) - cost(b))[0];
        const pitch = scale.get(midi);
        // Il controcanto tiene le note sui passaggi rapidi e risponde sulle note lunghe.
        const remaining = pulseSteps - step % pulseSteps;
        const split = !cadence && beat === barSteps - pulseSteps && remaining > 2;
        const hold = cadence || (bar % 2 === 1 && beat === 0);
        const next = step + remaining + (hold ? pulseSteps : split ? -2 : 0);
        const following = lead[index + 1];
        const canHold = following?.step===end && consonant(midi,toMidi(following.referencePitch||following.pitch,following.accidental||0));
        const change = score.chords.find(c=>c.step>step && !c.midi.some(m=>m%12===midi%12));
        const limit = Math.min(canHold?end+following.duration:end,change?.step??span.last);
        const duration = (advanced ? Math.min(next, limit, span.last, step + barSteps - beat) : end) - step;
        notes.push({ id: `${track.id}-${step}`, step, duration, pitch, rowId: pitch, midi, instrument: 'choir', velocity: 52 });
        previous = midi;
        previousLead = melody;
        step += duration;
        heldUntil = step;
      }
    }
    return notes;
  });
}

const replies = { feet: 'clap', clap: 'thighs', thighs: 'clap', shh: 'clap',
  claves: 'tambourine', triangle: 'claves', tambourine: 'claves', kick: 'claves' };

function subdivide(notes, barSteps, pulseSteps, advanced, first) {
  let lastBar = -1;
  return notes.flatMap(n => {
    const bar = Math.floor((n.step - first) / barSteps);
    if ((!advanced && bar === lastBar) || n.duration < 4) return [n];
    lastBar = bar;
    const split = pulseSteps === 6 ? 4 : n.duration / 2;
    const reply = replies[n.sound] ?? n.sound;
    const hit = (offset, duration, sound, accent) => ({ ...n, id: `${n.id}-${offset}`,
      step: n.step + offset, duration, sound, rowId: sound, velocity: n.velocity + accent });
    if (!advanced) return [hit(0, split, n.sound, 0), hit(split, n.duration - split, n.sound, -8)];
    const beat = Math.floor(n.step % barSteps / pulseSteps);
    if (bar % 4 === 3 && n.duration >= 6) {
      return [hit(0, 2, n.sound, 5), hit(2, 2, reply, -8), hit(4, n.duration - 4, n.sound, -4)];
    }
    if (bar % 4 === 1 && beat > 0) return [hit(split, n.duration - split, reply, 3)];
    if (bar % 4 === 2 && beat === 0) return [hit(0, n.duration, n.sound, 7)];
    const offset = pulseSteps === 6 && bar % 2 === 0 ? 2 : split;
    return [hit(0, offset, n.sound, beat === 0 ? 5 : -5), hit(offset, n.duration - offset, reply, beat === 0 ? -8 : 3)];
  });
}

export function arrange(score, id, difficulty = 'base', voiceDifficulty = difficulty) {
  const { barSteps, pulseSteps, pulses } = getMeter(score.timeSignature);
  const pattern = arrangements.find(item => item.id === id)?.[pulses];
  const advanced = difficulty === 'advanced';
  const vary = advanced || difficulty === 'medium';
  if (!pattern && !vary && voiceDifficulty === 'base') return score;

  const tracks = score.tracks.map(track => {
    if (voiceDifficulty !== 'base' && track.layerId === 'voce2') {
      return { ...track, notes: secondVoice(score, track, voiceDifficulty === 'advanced') };
    }
    if (!pattern && !vary) return track;
    const body = track.layerId === 'corpoOstinato';
    if (!body && track.layerId !== 'orff') return track;
    const notes = [];
    for (const span of score.spans) {
      const original = track.notes.filter(n => n.step >= span.first && n.step < span.last);
      if (!original.length) continue;
      if (!pattern || span.id === 'intro') {
        notes.push(...original);
        continue;
      }
      // Conserva l'anacrusi e lascia libera la chiusura dello xilofono.
      const start = span.first + Math.floor((original[0].step - span.first) / barSteps) * barSteps;
      const end = span.id === 'coda' ? span.last - barSteps : span.last;
      for (let step = start; step < end; step += pulseSteps) {
        const key = pattern[((step - start) / pulseSteps) % pattern.length];
        if (key === '.' || body !== 'pcm'.includes(key)) continue;
        const sound = sounds[key];
        const velocity = (body ? 54 : 44) + (step % barSteps === 0 ? 5 : 0) - (span.id === 'coda' ? 12 : 0);
        notes.push({ id: `${track.id}-${step}`, step, duration: pulseSteps, sound, rowId: sound, velocity });
      }
    }
    return { ...track, notes: vary ? score.spans.flatMap(span => subdivide(
      notes.filter(n => n.step >= span.first && n.step < span.last), barSteps, pulseSteps, advanced, span.first)) : notes };
  });
  return { ...score, tracks };
}

export function tuttiPreview(score, id, difficulty, voiceDifficulty = difficulty) {
  const { barSteps } = getMeter(score.timeSignature);
  const { first } = score.spans.find(s => s.id === 'finale' || s.id === 'v4');
  const totalSteps = barSteps * 4;
  const tracks = arrange(score, id, difficulty, voiceDifficulty).tracks.map(track => ({
    ...track,
    notes: track.notes.filter(n => n.step >= first && n.step < first + totalSteps)
      .map(n => ({
        ...n, step: n.step - first, duration: Math.min(n.duration, first + totalSteps - n.step),
        ...(n.midiTiming && { midiTiming: { ...n.midiTiming, step: n.midiTiming.step - first } }),
      })),
  })).filter(track => track.notes.length);
  return { tracks, totalSteps, timeSignature: score.timeSignature, bpm: score.bpm, preview: id };
}

const soundNames = { feet: 'piedi', clap: 'mani', thighs: 'cosce', shh: 'shh',
  claves: 'legnetti', triangle: 'triangolo', tambourine: 'tamburello', kick: 'tamburo' };

export function arrangementLesson(lesson, parts) {
  const changed = parts.filter(p => p.adapted);
  if (!changed.length) return lesson;
  const cues = changed.map(part => {
    const opening = part.targetNotes.slice(0, 6).map(n => n.pitch?.replace('_HIGH', '↑') || soundNames[n.sound]);
    return `${part.label}, battuta ${part.entryBar}: ${opening.join(' · ')}.`;
  }).join(' ');
  const voice = changed.find(p => p.layerId === 'voce2');
  const tasks = [
    ['Ascolta gli ingressi', `Segui la partitura e conta fino all’ingresso di ciascun gruppo. ${cues}`],
    ['Prova a gruppi', [...new Set(changed.map(p => p.howToCount))].join(' ')],
    ['Insieme', voice ? 'Fai cantare la seconda voce da sola, poi aggiungi la prima a volume basso. Scambia i due cori.'
      : 'Sovrapponi il ritmo alla melodia. Prima conta le pulsazioni ad alta voce, poi continua in silenzio.'],
    ['Senza guida', 'Disattiva una parte alla volta e falla eseguire alla classe seguendo il cursore.'],
    ['Prova completa', 'Ripeti senza interruzioni. Concorda un gesto per la chiusura e rispettalo tutti insieme.'],
  ];
  return { ...lesson, focus: changed.map(p => p.label).join(' · '),
    goal: [...new Set(changed.map(p => p.goal))].join(' '),
    steps: lesson.steps.map(({ minutes }, i) => ({ minutes, title: tasks[i][0], detail: tasks[i][1] })),
    success: 'Ogni gruppo entra alla battuta indicata e mantiene la propria parte anche senza la guida audio.',
    tip: voice ? voice.hint : 'Rallenta il tempo e prova due battute alla volta prima di unire i gruppi.' };
}
