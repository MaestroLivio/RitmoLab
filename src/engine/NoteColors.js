export const NOTE_COLORS = {
  DO: '#c92a49', RE: '#a84c09', MI: '#826000', FA: '#14724c',
  SOL: '#1766b0', LA: '#573ebb', SI: '#a62b80',
};
const SCIENTIFIC_TO_SOLFEGE = { C: 'DO', D: 'RE', E: 'MI', F: 'FA', G: 'SOL', A: 'LA', B: 'SI' };

export function noteColor(pitch, palette) {
  const name = String(pitch ?? '').toUpperCase();
  const letter = /^([A-G])[#♯B♭]?-?\d+$/.exec(name)?.[1];
  const key = letter ? SCIENTIFIC_TO_SOLFEGE[letter] : name.replace(/_HIGH$/, '');
  if (!Object.hasOwn(NOTE_COLORS, key)) return undefined;
  const custom = palette?.[key];
  return typeof custom === 'string' && /^#[\da-f]{6}$/i.test(custom) ? custom : NOTE_COLORS[key];
}
