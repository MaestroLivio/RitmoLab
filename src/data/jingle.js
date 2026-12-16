import { REPERTOIRE } from './repertoire.js';
import { toMidi } from '../engine/Transport.js';

const length = REPERTOIRE.jingle.totalSteps / 2;
const sections = {
  verse: ['Prima strofa', 0, ['voce1', 'corpoOstinato']],
  chorus: ['Ritornello', length, ['voce1', 'corpoOstinato']],
  reprise: ['Prima strofa · Orff', 0, ['voce1', 'orff']],
  solo: ['Strumentale', length, ['xilo', 'corpoOstinato']],
  finale: ['Ritornello · tutti', length, ['voce1', 'voce2', 'xilo', 'corpoOstinato', 'orff']],
};
export const JINGLE_FORM = ['verse', 'chorus', 'reprise', 'solo', 'finale'];

// Sul Fa maggiore il coro B resta sul Do, anche sul Fa di passaggio
// all’inizio della battuta successiva. Sul Sol7 passa a Re e Fa.
function secondVoice(song, pitch, step) {
  const chord = song.chords.findLast(change => change.step <= step).symbol;
  if (chord === 'F') return 'DO';
  if (chord === 'G7') return pitch === 'RE' ? 'FA' : pitch === 'MI' ? 'SOL' : 'RE';
  if (pitch === 'RE') return 'SOL';
  return ['DO', 'SOL'].includes(pitch) ? 'MI' : 'DO';
}

export function jingleScore(layers, form = JINGLE_FORM, song = REPERTOIRE.jingle) {
  const tracks = new Map();
  const chords = [];
  const notes = [];
  const spans = form.map((id, index) => {
    const [title, source, instruments] = sections[id];
    const first = index * length;
    const inSection = event => event.step >= source && event.step < source + length;
    const shift = event => ({ ...event, step: first + event.step - source });
    chords.push(...song.chords.filter(inSection).map(shift));
    const melody = song.notes.filter(inSection).map(note => {
      if (note.isRest) return { ...shift(note), id: `${id}-${note.id}` };
      const pitch = note.referencePitch || note.pitch;
      return { ...shift(note), id: `${id}-${note.id}`, pitch, rowId: pitch, midi: toMidi(pitch),
        lyric: id === 'solo' ? undefined : note.lyric };
    });
    notes.push(...melody);
    // Le lezioni isolano una parte; il concerto segue gli ingressi della forma.
    const active = layers ? instruments.filter(layer => layers.includes(layer)) : instruments;
    for (const layer of active) {
      if (!tracks.has(layer)) tracks.set(layer, []);
      const track = tracks.get(layer);
      if (layer === 'corpoOstinato' || layer === 'orff') {
        const pattern = layer === 'orff' ? ['kick', 'claves']
          : source ? ['feet', 'shh', 'shh', 'shh'] : ['feet', 'clap'];
        const duration = 16 / pattern.length;
        for (let i = 0; i < length; i += duration) {
          const sound = pattern[(i % 16) / duration];
          track.push({ id: `${layer}-${first + i}`, step: first + i, duration, sound, rowId: sound,
            velocity: layer === 'orff' ? 45 : 58 });
        }
      } else {
        for (const note of melody) {
          if (note.isRest) continue;
          const pitch = layer === 'voce2' ? secondVoice(song, note.pitch, note.step - first + source) : note.pitch;
          track.push({ ...note, id: `${layer}-${note.id}`, pitch, rowId: pitch, midi: toMidi(pitch),
            instrument: layer === 'xilo' ? 'xylophone' : 'choir',
            velocity: layer === 'voce1' ? 80 : layer === 'xilo' && id === 'solo' ? 72 : 54 });
        }
      }
    }
    return { id, title, first, last: first + length, source };
  });
  return {
    id: 'jingle', title: song.title, timeSignature: song.timeSignature, bpm: 108,
    totalSteps: form.length * length, spans, chords, notes,
    tracks: Array.from(tracks, ([id, events]) => ({ id, layerId: id, notes: events })),
  };
}
