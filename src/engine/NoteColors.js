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

export function blockColors(pitch, palette) {
  const backgroundColor = noteColor(pitch, palette);
  if (!backgroundColor) return {};
  const [r, g, b] = backgroundColor.slice(1).match(/../g).map(hex => {
    const c = parseInt(hex, 16) / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  });
  return { backgroundColor, color: .2126 * r + .7152 * g + .0722 * b > .179 ? '#000' : '#fff' };
}
