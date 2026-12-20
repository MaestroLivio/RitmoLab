import { settingsManager } from './SettingsManager.js';

export const PERCUSSIONS = [
  { id: 'feet', label: 'Piedi' },
  { id: 'thighs', label: 'Cosce' },
  { id: 'chest', label: 'Petto' },
  { id: 'clap', label: 'Mani' },
  { id: 'snap', label: 'Dita' },
  { id: 'shh', label: 'Shh (voce)' },
  { id: 'kick', label: 'Cassa / Tamburo' },
  { id: 'claves', label: 'Legnetti' },
  { id: 'tambourine', label: 'Tamburello' },
  { id: 'tick', label: 'Nacchere' },
  { id: 'triangle', label: 'Triangolo' },
  { id: 'cymbals', label: 'Piatti' },
  { id: 'snare', label: 'Rullante' },
  { id: 'hat', label: 'Hi-hat' },
  { id: 'conga', label: 'Conga' },
  { id: 'djembe', label: 'Djembe' },
];

// Natural notes in C, low body sounds first and Orff/drum sounds above.
// Each percussion gets its own note so a MIDI keyboard can play every row.
export const DEFAULT_PERCUSSION_MIDI_MAP = {
  feet: 48, thighs: 50, chest: 52, clap: 53, snap: 55, shh: 57,
  kick: 59, claves: 60, tambourine: 62, tick: 64, triangle: 65, cymbals: 67,
  snare: 69, hat: 71, conga: 72, djembe: 74,
};

const NOTE_NAMES = ['DO', 'DO♯', 'RE', 'RE♯', 'MI', 'FA', 'FA♯', 'SOL', 'SOL♯', 'LA', 'LA♯', 'SI'];
const VALID_IDS = new Set(PERCUSSIONS.map(item => item.id));
const listeners = new Set();
let captureSound = null;
let captureToken = 0;

function validNote(value) {
  return Number.isInteger(value) && value >= 0 && value <= 127;
}

function normalizeMap(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const map = {};
  for (const item of PERCUSSIONS) {
    map[item.id] = Object.prototype.hasOwnProperty.call(source, item.id)
      ? (validNote(source[item.id]) ? source[item.id] : null)
      : DEFAULT_PERCUSSION_MIDI_MAP[item.id];
  }
  return map;
}

export function getPercussionMidiMap() {
  return normalizeMap(settingsManager.get('percussionMidiMap'));
}

function saveMap(map) {
  settingsManager.set('percussionMidiMap', map);
  const snapshot = { ...map };
  listeners.forEach(listener => {
    try {
      listener(snapshot);
    } catch (error) {
      console.error('Error in percussion MIDI listener:', error);
    }
  });
}

/** Assign one MIDI note to a percussion; the note is removed from any other row. */
export function setPercussionMidiNote(sound, note) {
  if (!VALID_IDS.has(sound)) return getPercussionMidiMap();
  if (note != null && !validNote(Number(note))) return getPercussionMidiMap();
  const next = getPercussionMidiMap();
  const value = note == null ? null : Number(note);
  if (value != null) {
    for (const id of Object.keys(next)) if (id !== sound && next[id] === value) next[id] = null;
  }
  next[sound] = value;
  saveMap(next);
  return next;
}

export function resetPercussionMidiMap() {
  saveMap(normalizeMap(DEFAULT_PERCUSSION_MIDI_MAP));
}

export function soundForMidiNote(note, map = getPercussionMidiMap()) {
  if (!Number.isInteger(note)) return null;
  for (const item of PERCUSSIONS) if (map[item.id] === note) return item.id;
  return null;
}

export function percussionMidiNoteLabel(note) {
  if (!validNote(note)) return 'Non assegnata';
  const octave = Math.floor(note / 12) - 1;
  return `${NOTE_NAMES[note % 12]}${octave} · ${note}`;
}

export function subscribePercussionMidi(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** While a panel waits for a key, exercises must not score that MIDI event. */
export function beginMidiCapture(sound) {
  if (!VALID_IDS.has(sound)) return null;
  captureSound = sound;
  return ++captureToken;
}

export function endMidiCapture(token) {
  if (token != null && token !== captureToken) return;
  captureSound = null;
  captureToken++;
}

export function cancelMidiCapture() {
  captureSound = null;
  captureToken++;
}

export function isMidiCaptureActive() {
  return captureSound != null;
}

export function capturingMidiSound() {
  return captureSound;
}
