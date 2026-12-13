// Inventario e controprove locali. Nessun accesso a profili, microfono o rete.
import { ALL_LEVELS as levels } from '../../../src/data/curriculum.js';
import { LESSONS, buildLessonParts } from '../../../src/data/completePieces.js';
import { SONG_PIECES, buildSongParts, buildSongFullScore } from '../../../src/data/songPieces.js';
import { PERFORMANCES } from '../../../src/data/performances.js';
import { RhythmEvaluator } from '../../../src/engine/RhythmEvaluator.js';
import { getMeter, toMidi } from '../../../src/engine/Transport.js';
import { checkWrittenExercise } from '../../../src/engine/WrittenExercise.js';
import { familyForSound } from '../../../src/engine/PercussionSounds.js';

const played = p => p.targetNotes.filter(n => !n.isRest);
const signature = p => JSON.stringify([p.timeSignature, p.targetNotes.map(n =>
  [n.step, n.duration, n.pitch, n.accidental, n.sound, n.isRest])]);
const doubles = p => played(p).length - new Set(played(p).map(n => n.step)).size;
const ids = items => items.map(p => p.id).join(' ');
const tap = levels.filter(p => p.type === 'tap');
const songs = Object.keys(SONG_PIECES);
const parts = songs.flatMap(id => SONG_PIECES[id].lessons.flatMap(l => buildSongParts(id, l)));
const bc = LESSONS.flatMap(l => buildLessonParts(l));
for (const key of ['type', 'timeSignature', 'sourceKind']) {
  for (const value of new Set(levels.map(l => l[key]))) {
    console.log(value, levels.filter(l => l[key] === value).length);
  }
}
console.log('Metro diverso', ids(levels.filter(l => l.timeSignature !== l.song.timeSignature)));
console.log('Sedicesimi', ids(tap.filter(l => played(l).some(n => n.duration === 1))));
console.log('Pause esplicite', ids(tap.filter(l => l.targetNotes.some(n => n.isRest))));
for (const key of new Set(tap.map(signature))) {
  const group = tap.filter(p => signature(p) === key);
  if (group.length > 1) console.log('Ripresa', ids(group));
}
for (const group of [tap, parts, bc]) {
  console.log('Totale / firme / con simultaneità', group.length, new Set(group.map(signature)).size, group.filter(doubles).length);
  console.log('Con battute senza attacchi', ids(group.filter(p => {
    const bar = getMeter(p.timeSignature).barSteps;
    for (let s = 0; s < p.totalSteps; s += bar) {
      if (!played(p).some(n => n.step >= s && n.step < s + bar)) return true;
    }
    return false;
  })));
}
console.log('Brano | attacchi V1 | inversioni di posizione V2 | mani+piedi L2 | clap su _ L2');
for (const id of songs) {
  const tracks = buildSongFullScore(id).tracks;
  const voice = key => tracks.find(t => t.id === key).notes.filter(n => !n.isRest);
  const a = voice('voce1'), b = voice('voce2');
  const p = parts.find(p => p.id === `${id}-L2-corpoParole`);
  const aligned = a.length === b.length && a.every((n, i) => n.step === b[i].step);
  const d = aligned && a.map((n, i) => toMidi(b[i].pitch, b[i].accidental || 0) - toMidi(n.pitch, n.accidental || 0));
  console.log(id, a.length, aligned ? d.filter((v, i) => v * d[i-1] < 0).length : 'non allineate',
    doubles(p), played(p).filter(n => n.lyric === '_').length);
}
const verses = Object.values(PERFORMANCES);
console.log('Strofe totali / diverse dalla prima',
  verses.flatMap(p => p.verseMarks).length,
  verses.flatMap(p => p.verseMarks.filter(v => v.text !== p.verseMarks[0].text)).length);
function simulate(p, mode) {
  const ev = new RhythmEvaluator({ tolerancePerfectMs: 240, toleranceGoodMs: 380 });
  const bar = getMeter(p.timeSignature).barSteps;
  ev.loadScore(p.targetNotes, p.bpm, bar / 4);
  ev.start(1000);
  if (mode === 'tutti i quarti') {
    for (let s = 0; s < p.totalSteps; s += 4) ev.registerTap(1000 + (bar + s) * 15000 / p.bpm, 'clap');
  } else {
    const events = [...ev.expectedBeats];
    if (mode === 'piede prima') events.sort((a,b) => a.step - b.step || Number(b.sound === 'feet') - Number(a.sound === 'feet'));
    for (const n of events) {
      if (mode === 'mani al posto di dita') ev.registerPercussionHit(1000 + n.timeMs, familyForSound(n.sound === 'snap' ? 'clap' : n.sound));
      else ev.registerTap(1000 + n.timeMs, n.sound);
    }
  }
  const { accuracy, stars, extraCount, wrongPitchCount } = ev.finish();
  console.log(p.id, mode, { accuracy, stars, extraCount, wrongPitchCount });
}
for (const id of ['R1', 'R37']) simulate(tap.find(p => p.id === id), 'tutti i quarti');
simulate(tap.find(p => p.id === 'R34'), 'mani al posto di dita');
for (const mode of ['ordine originale', 'piede prima']) simulate(parts.find(p => p.id === 'rain-L2-corpoParole'), mode);
for (const p of levels.filter(l => l.type === 'compose')) {
  console.log(p.id, 'solo primo suono:', checkWrittenExercise(p, [played(p)[0]]) ?? 'accettato');
}
