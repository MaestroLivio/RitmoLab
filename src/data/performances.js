import { REPERTOIRE } from './repertoire.js';
import { getMeter, toMidi } from '../engine/Transport.js';

// Each entry uses a complete form of the chosen variant. Bahia has a written repeat.
const tempos = {
  twinkle: 88, rain: 80, hot: 88, fra: 92, row: 108,
  cai: 92, bahia: 96, epo: 100, hei: 88, peixe: 94,
};

export const PERFORMANCE_BREAKS = {
  R8: 'twinkle', R16: 'peixe', R24: 'bahia', R36: 'epo', R42: 'cai', R48: 'peixe',
  M8: 'rain', M14: 'hot', M15: 'epo', M22: 'twinkle', M30: 'fra', M39: 'peixe',
};

export const PERFORMANCES = Object.fromEntries(Object.entries(REPERTOIRE).map(([id, song]) => {
  const repeats = id === 'bahia' ? 2 : 1;
  const totalSteps = song.totalSteps * repeats;
  const { barSteps, pulseSteps, pulses } = getMeter(song.timeSignature);
  const gestures = pulses === 4 ? ['feet', 'thighs', 'clap', 'thighs'] : ['feet', 'clap'];
  const notes = [];
  const chords = [];
  const lines = [];
  for (let repeat = 0; repeat < repeats; repeat++) {
    const offset = repeat * song.totalSteps;
    chords.push(...song.chords.map(chord => ({ ...chord, step: chord.step + offset })));
    const melody = song.notes.map(note => ({
      ...note, id: `${repeat}-${note.id}`, step: note.step + offset,
      pitch: note.referencePitch || note.pitch,
      midi: note.referencePitch ? toMidi(note.referencePitch) : note.midi,
    }));
    notes.push(...melody);
    song.phraseStarts.forEach((start, index) => {
      const step = start + offset;
      const end = (song.phraseStarts[index + 1] ?? song.totalSteps) + offset;
      const words = [];
      let syllables = [];
      for (const note of melody.filter(note => note.step >= step && note.step < end)) {
        if (note.isRest) continue;
        if (note.lyric === '_') {
          const previous = syllables.at(-1) || words.at(-1)?.at(-1);
          if (previous?.end === note.step) previous.end += note.duration;
          continue;
        }
        syllables.push({ step: note.step, end: note.step + note.duration, text: note.lyric.replace(/-$/, '') });
        if (!note.lyric.endsWith('-')) {
          words.push(syllables);
          syllables = [];
        }
      }
      lines.push({ step, words });
    });
  }
  const firstAttack = notes.find(note => !note.isRest).step;
  const lastNote = notes.findLast(note => !note.isRest);
  const body = Array.from({ length: totalSteps / pulseSteps }, (_, index) => ({
    step: index * pulseSteps, sound: gestures[index % pulses], duration: 1, velocity: 52,
  })).filter(note => note.step >= firstAttack && note.step < lastNote.step + lastNote.duration);

  return [id, { id, song, bpm: tempos[id], timeSignature: song.timeSignature, barSteps, pulseSteps,
    totalSteps, notes, chords, lines, body }];
}));
