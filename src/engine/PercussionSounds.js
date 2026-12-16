/**
 * PercussionSounds.js - families used by the microphone percussion mode.
 *
 * The microphone can reliably tell a low thump (feet, drum) from a mid sound
 * (thighs) and a bright attack (clap, sticks, tambourine). It cannot tell a
 * clap from a snap: the interface says so instead of pretending.
 */

export const SOUND_FAMILIES = {
  feet: 'low',
  kick: 'low',
  chest: 'low',
  thighs: 'mid',
  clap: 'high',
  snap: 'high',
  shh: 'high',
  claves: 'high',
  tambourine: 'high',
  tick: 'high',
  triangle: 'high',
  cymbals: 'high',
};

export const FAMILY_LABELS = {
  low: 'Basso (piedi, tamburo)',
  mid: 'Medio (cosce)',
  high: 'Acuto (mani, legnetti)',
};

export const FAMILY_SHORT = { low: 'Basso', mid: 'Medio', high: 'Acuto' };

export function familyForSound(sound) {
  return SOUND_FAMILIES[String(sound || 'clap').toLowerCase()] || 'high';
}
