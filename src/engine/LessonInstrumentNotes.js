export function lessonInstrumentNotes(surface, activeNotes, keys) {
  if (surface === 'xylophone') return keys.slice(0, 8);
  const active = Array.isArray(activeNotes) ? activeNotes : [];
  const last = Math.max(7, ...active.map(note => keys.indexOf(note)));
  return keys.slice(0, last + 1);
}
