import { getMeter, toMidi } from './Transport.js';

export function writtenModel(level) {
  const secondVoice = level.staffType === 'dual' ? (level.targetNotesTrack2 || []).map(note => ({
    ...note, id: `v2:${note.id}`, rowId: `v2:${note.rowId}`,
  })) : [];
  return [...level.targetNotes, ...secondVoice];
}

export function checkWrittenExercise(level, notes) {
  const barSteps = getMeter(level.timeSignature).barSteps;
  const firstDifference = step => `Riascolta e controlla la battuta ${Math.floor(step / barSteps) + 1}.`;
  if (!notes.some(note => !note.isRest)) return 'Scrivi almeno un suono prima di controllare.';
  if (notes.some(note => note.step < 0 || note.step + note.duration > level.totalSteps)) {
    return 'Una figura supera la durata dell’esercizio.';
  }
  if (level.type === 'compose') {
    if (level.staffType === 'dual' && ![false, true].every(second =>
      notes.some(note => !note.isRest && Boolean(note.rowId?.startsWith('v2:')) === second))) {
      return 'Aggiungi almeno un suono in ciascuna voce.';
    }
    if (level.id === 'M40' && !notes.some(note => note.step + note.duration > 7 * barSteps)) {
      return 'Completa il progetto fino alla battuta 8. Puoi indicare il silenzio con una pausa.';
    }
    return null;
  }

  const signature = note => [
    note.step, note.duration, note.rowId?.startsWith('v2:') ? 2 : 1,
    note.isRest ? 'silenzio' : note.pitch ? toMidi(note.pitch, note.accidental) : note.sound || 'clap',
  ].join(':');
  const model = writtenModel(level);
  for (let step = 0; step < level.totalSteps; step += barSteps) {
    const inBar = note => note.step >= step && note.step < step + barSteps;
    const measures = [model, notes].map(part => part.filter(inBar).map(signature).sort().join('|'));
    if (measures[0] !== measures[1]) return firstDifference(step);
  }
  return null;
}
