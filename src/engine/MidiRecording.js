const NATURAL_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE = ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI'];

function pitchRow(midi) {
  const name = NATURAL_NOTES[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  const pitch = `${name[0]}${octave}`;
  const syllable = SOLFEGE['CDEFGAB'.indexOf(name[0])];
  const conventional = octave === 4 ? syllable : octave === 5 && 'CDEF'.includes(name[0]) ? `${syllable}_HIGH` : null;
  return { pitch, rowId: conventional || `midi:${pitch}`, accidental: Number(name.endsWith('#')) };
}

export class MidiRecording {
  constructor(totalSteps) {
    this.totalSteps = totalSteps;
    this.held = new Map();
    this.notes = [];
  }

  register(event, position) {
    if (event.type === 'off') return this.release(event.key, position);
    if (position < 0 || position >= this.totalSteps) return;
    this.held.set(event.key, { midi: event.midiNote, velocity: Math.round(event.velocity * 127), step: position });
  }

  release(key, position) {
    const note = this.held.get(key);
    if (!note) return;
    this.held.delete(key);
    const end = Math.min(this.totalSteps, position);
    if (end <= note.step) return;
    const step = Math.min(this.totalSteps - 1, Math.round(note.step));
    const duration = Math.max(1, Math.round(end) - step);
    this.notes.push({
      id: globalThis.crypto.randomUUID(),
      ...pitchRow(note.midi), step, duration, velocity: note.velocity, midiRecorded: true,
      midiTiming: { step: note.step, duration: end - note.step },
    });
  }

  finish(position) {
    for (const key of this.held.keys()) this.release(key, position);
    return this.notes.sort((a, b) => a.midiTiming.step - b.midiTiming.step);
  }
}

export function quantizeMidiNotes(notes, division, totalSteps) {
  return notes.map(note => {
    if (!note.midiTiming || note.midiTiming.step >= totalSteps) return note;
    const { midiTiming, ...quantized } = note;
    const nearest = step => Math.round(step / division) * division;
    const step = Math.min(Math.floor((totalSteps - 1) / division) * division, nearest(midiTiming.step));
    const end = Math.min(totalSteps, Math.max(step + division, nearest(midiTiming.step + midiTiming.duration)));
    return { ...quantized, step, duration: end - step };
  });
}
