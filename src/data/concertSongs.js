import { REPERTOIRE } from './repertoire.js';
import { getMeter } from '../engine/Transport.js';

// Edizioni per l'insieme: stessa successione di altezze, sillabe e respiri
// del repertorio. Una cifra per evento, in quarti (1, 2 o 4).
// Il trattino lascia un quarto per respirare. Gli spazi separano i gruppi.
const rhythms = {
  rain: '22112 1111112 1111112 1111112',
  hot: '224 224 11111111 224',
  fra: '1111 1111 1111 1111 111122 111122 112 112',
  row: '2-2- 212- 2121 2- 111111111111 2121 2-',
  cai: '2-1 1111 1111 1111 1111 211211 211 1111 22',
  bahia: '1111 4 22 4 1111 21122 1111 4',
  epo: '12122 22 12122 4 12122 1211111 1211111 4',
  hei: '1111 211211 112 211211 112 211211 211211 211211',
  wish: '111 21111 111 21111 111 21111 2112 111 21',
  peixe: `211 1111 1111 1111 1111 1111 1111 1111
    1111 1111 22211 1111 1111 1111 1111 1111 1111 1111 1111 1111
    1111 1111 22211 1111 1111 1111 1111 1111 1111 1111 1111 1111 4`,
  jingle: `1111 211 1111 4 1111 4 1111 4 1111 4 1111 2-1 1111 1111 1111 2-1
    112 112 1111 2-1 1111 1111 1111 22
    112 112 1111 2-1 1111 1111 1111 4`,
};

function arrange(id, rhythm) {
  const song = REPERTOIRE[id];
  const timeSignature = ['wish', 'row'].includes(id) ? '3/4' : '4/4';
  const { barSteps } = getMeter(timeSignature);
  const beats = rhythm.match(/[124]-?/g);
  if (beats.length !== song.notes.length) throw new Error(`${id}: ${beats.length} valori per ${song.notes.length} note`);
  let step = 0;
  const starts = [];
  const notes = song.notes.flatMap((note, i) => {
    const duration = Number(beats[i][0]) * 4;
    starts.push(step);
    const events = [{ ...note, step, duration }];
    step += duration;
    if (beats[i].endsWith('-')) {
      events.push({ id: `respiro-${step}`, rowId: 'SI', step, duration: 4, isRest: true });
      step += 4;
    }
    return events;
  });
  const move = original => {
    const index = song.notes.findIndex(note => note.step >= original);
    return index < 0 ? step : starts[index];
  };
  const remap = events => events.map(event => ({ ...event, step: move(event.step) }));
  if (step % barSteps) throw new Error(`${id}: battuta finale incompleta`);
  const origin = id === 'row' ? 'Canone anglofono · versione in 3/4' : song.origin;
  return { ...song, origin, notes, timeSignature, totalSteps: step,
    // In Jingle il levare «Oh» precede il cambio di accordo sul battere.
    chords: id === 'jingle' ? song.chords : remap(song.chords),
    dynamics: remap(song.dynamics), phraseStarts: song.phraseStarts.map(move) };
}

export const CONCERT_SONGS = Object.fromEntries(Object.entries(rhythms).map(([id, rhythm]) => [id, arrange(id, rhythm)]));
