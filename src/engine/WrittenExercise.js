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
    const voices = level.staffType === 'dual'
      ? [notes.filter(note => !note.rowId?.startsWith('v2:')), notes.filter(note => note.rowId?.startsWith('v2:'))]
      : [notes];
    for (const [index, voice] of voices.entries()) {
      if (!voice.some(note => !note.isRest)) return 'Aggiungi almeno un suono in ciascuna voce.';
      let end = 0;
      for (const note of [...voice].sort((a, b) => a.step - b.step)) {
        if (note.step > end) break;
        end = Math.max(end, note.step + note.duration);
      }
      if (end < level.totalSteps) {
        const label = voices.length > 1 ? ` della voce ${index + 1}` : '';
        return `Completa la battuta ${Math.floor(end / barSteps) + 1}${label} con suoni o pause.`;
      }
    }
    if (level.id === 'R47') {
      const signature = (start) => notesAndRestsInBar(notes, start, barSteps);
      if (signature(0) === signature(barSteps)) return 'La risposta ripete la domanda. Cambia almeno un suono, una durata o una pausa.';
    }
    if (level.id === 'R48' && new Set(notes.filter(note => !note.isRest).map(note => note.sound)).size < 2) {
      return 'Scegli almeno due timbri e ascolta come si rispondono.';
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

function notesAndRestsInBar(notes, start, barSteps) {
  const end = start + barSteps;
  return notes.filter(note => note.step < end && note.step + note.duration > start)
    .map(note => [
      Math.max(start, note.step) - start,
      Math.min(end, note.step + note.duration) - Math.max(start, note.step),
      note.isRest ? 'silenzio' : note.sound || 'clap',
    ].join(':')).sort().join('|');
}
