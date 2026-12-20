import assert from 'assert';
import { ALL_LEVELS, RHYTHMIC_LEVELS, MELODIC_LEVELS } from '../data/curriculum.js';
import { RhythmEvaluator } from '../engine/RhythmEvaluator.js';
import { LevelManager } from '../engine/LevelManager.js';
import { REPERTOIRE } from '../data/repertoire.js';
import { PERFORMANCES, PERFORMANCE_BREAKS } from '../data/performances.js';
import { SONG_PIECES, buildSongFullScore, buildSongParts } from '../data/songPieces.js';
import { levelArrangement } from '../data/repertoireLessons.js';
import { LESSONS as COMPLETE_LESSONS, buildLessonParts as buildCompleteLessonParts, buildFullScore } from '../data/completePieces.js';
import { splitNotation } from '../engine/Notation.js';
import { getMeter, toMidi } from '../engine/Transport.js';
import { checkWrittenExercise, writtenModel } from '../engine/WrittenExercise.js';

console.log('--- STARTING RITMOLAB SYSTEM INTEGRITY TESTS ---');

// 1. Verify Curriculum counts
console.log('Testing Curriculum counts...');
assert.strictEqual(ALL_LEVELS.length, 88, 'Total levels must equal 88');
assert.strictEqual(RHYTHMIC_LEVELS.length, 48, 'Rhythmic levels must equal 48');
assert.strictEqual(MELODIC_LEVELS.length, 40, 'Melodic levels must equal 40');
console.log('✓ All 88 levels accounted for (48 rhythmic + 40 melodic).');

// 2. Verify Level structures
console.log('Testing Level data structures...');
ALL_LEVELS.forEach(lvl => {
  assert(lvl.id, 'Level must have an id');
  assert(lvl.title, `Level ${lvl.id} must have a title`);
  assert(lvl.description, `Level ${lvl.id} must have a description`);
  assert(lvl.section === 'rhythm' || lvl.section === 'melody', `Level ${lvl.id} section must be rhythm or melody`);
  assert(lvl.type, `Level ${lvl.id} must specify exercise type`);
  assert(lvl.totalSteps > 0, `Level ${lvl.id} totalSteps must be positive`);
  assert(lvl.staffType, `Level ${lvl.id} must specify staffType`);
});
const range = [60, 62, 64, 65, 67, 69, 71, 72];
for (const [id, score] of Object.entries(REPERTOIRE)) {
  assert.equal(score.totalSteps % getMeter(score.timeSignature).barSteps, id === 'hei' ? 4 : 0, score.title);
  assert(score.chords[0].step === 0 && score.chords.at(-1).step < score.totalSteps, score.title);
  assert(score.notes.every(note => note.isRest || (
    toMidi(note.pitch, note.accidental || 0) >= 60 &&
    toMidi(note.pitch, note.accidental || 0) <= 72 &&
    note.lyric
  )), score.title);
}
const wishBarSteps = getMeter('3/4').barSteps;
assert.equal(REPERTOIRE.wish.timeSignature, '3/4', 'We Wish: tempo 3/4');
assert.equal(wishBarSteps, 12, 'We Wish: 12 sedicesimi per battuta');
assert.equal(REPERTOIRE.wish.totalSteps, 9 * wishBarSteps, 'We Wish: 9 battute');
assert.equal(REPERTOIRE.wish.notes.find(note => !note.isRest).step, 8, 'We Wish: la prima nota è in levare');
assert.equal(PERFORMANCES.wish.timeSignature, '3/4', 'We Wish karaoke: tempo 3/4');
assert.equal(PERFORMANCES.wish.barSteps, 12, 'We Wish karaoke: 12 sedicesimi per battuta');
assert.equal(PERFORMANCES.wish.verseCount, 4, 'We Wish: quattro strofe');
assert.equal(PERFORMANCES.wish.totalSteps, 4 * 9 * wishBarSteps, 'We Wish karaoke: 36 battute');
assert.equal(PERFORMANCES.wish.notes.find(note => note.verse === 1 && !note.isRest).step, 8,
  'We Wish karaoke: la prima nota è in levare');
const wishSiFlat = REPERTOIRE.wish.notes.find(note => note.step === 66);
assert.equal(wishSiFlat.accidental, -1, 'We Wish: il Si della terza frase è bemolle');
assert.equal(toMidi(wishSiFlat.pitch, wishSiFlat.accidental), 70, 'We Wish: il Si bemolle resta in Do4–Do5');
const wishNote = step => REPERTOIRE.wish.notes.find(note => note.step === step && !note.isRest);
assert.equal(wishNote(8).duration, 4, 'We Wish: We in levare è un quarto');
assert.equal(wishNote(12).duration, 4, 'We Wish: wish è un quarto');
assert.equal(wishNote(16).duration, 2, 'We Wish: you è un ottavo');
assert.equal(wishNote(24).duration, 4, 'We Wish: Christ è un quarto');
assert.equal(wishNote(28).duration, 4, 'We Wish: mas è un quarto');
assert.equal(wishNote(32).duration, 4, 'We Wish: il We della frase 2 è un quarto in levare');
assert.equal(wishNote(80).duration, 2, 'We Wish: and è un ottavo');
assert.equal(wishNote(84).duration, 4, 'We Wish: hap- è un quarto');
assert.equal(wishNote(96).duration, 8, 'We Wish: Year è una minima');
assert.equal(REPERTOIRE.wish.notes.at(-1).isRest, true, 'We Wish: la battuta finale chiude con una pausa di un quarto');
const wishXiloPart = buildSongParts('wish', SONG_PIECES.wish.lessons.find(lesson => lesson.id === 'wish-L4'))
  .find(part => part.layerId === 'xilo');
assert.equal(wishXiloPart.bars, 9, 'We Wish: nove battute anche in concerto');
assert.equal(wishXiloPart.targetNotes.some(note => note.step === 66), false, 'Lo xilofono lascia il Si bemolle alla voce');
const wishFull = buildSongFullScore('wish');
const wishVoiceFlat = wishFull.tracks.find(track => track.id === 'voce1').notes.find(note => note.step === 66);
assert.equal(wishVoiceFlat.accidental, -1, 'We Wish voce: il Si bemolle resta');
const wishSolo = wishFull.spans.find(span => span.id === 'solo');
const wishXiloFlatFull = wishFull.tracks.find(track => track.id === 'xilo').notes.find(note => note.step === wishSolo.first + 66);
assert.equal(wishXiloFlatFull.isRest, true, 'La partitura diatonica mostra una pausa al Si bemolle');
const wishVoicePart = buildSongParts('wish', SONG_PIECES.wish.lessons.find(lesson => lesson.id === 'wish-L1'))
  .find(part => part.layerId === 'voce1');
assert(wishVoicePart.targetNotes.every(note => note.lyric), 'We Wish voce: ogni nota porta la sua sillaba');
const wishBodyPart = buildSongParts('wish', SONG_PIECES.wish.lessons.find(lesson => lesson.id === 'wish-L2'))
  .find(part => part.layerId === 'corpoParole');
assert(wishBodyPart.targetNotes.filter(note => note.sound === 'clap').every(note => note.lyric),
  'We Wish corpo parole: ogni clap porta la sua sillaba');
assert.deepEqual(
  wishBodyPart.targetNotes.filter(note => note.sound === 'clap' && note.lyric !== '_').map(note => note.step),
  wishVoicePart.targetNotes.filter(note => note.lyric && note.lyric !== '_').map(note => note.step),
  'We Wish parole e voce: stesse posizioni sulla griglia',
);
const jingle = buildSongFullScore('jingle');
const jingleLead = jingle.tracks.find(t => t.id === 'voce1').notes;
assert.deepEqual(jingleLead.filter(n => n.step >= 16 && n.step < 32).map(n => [n.lyric, n.duration]),
  [['snow', 12], ['In', 2], ['a', 2]]);
assert.deepEqual(jingleLead.filter(n => n.step >= 296 && n.step < 320).map(n => [n.lyric, n.duration]),
  [['all', 6], ['the', 2], ['way!', 16]]);
const sectionLength = 16 * getMeter('4/4').barSteps;
assert.equal(REPERTOIRE.jingle.totalSteps, 2 * sectionLength);
assert.equal(jingle.totalSteps, 5 * sectionLength);
assert.equal(PERFORMANCES.jingle.totalSteps, jingle.totalSteps);
assert.equal(PERFORMANCES.jingle.karaokeWords[0].text, 'Dashing');
assert.equal(PERFORMANCES.jingle.karaokeWords.some(word => word.verse === 4), false);
assert.deepEqual(jingle.spans.map(({ first, last }) => jingle.tracks
  .filter(track => track.notes.some(note => note.step >= first && note.step < last))
  .map(track => track.id).sort()), [
  ['corpoOstinato', 'voce1'], ['corpoOstinato', 'voce1'], ['orff', 'voce1'],
  ['corpoOstinato', 'xilo'], ['corpoOstinato', 'orff', 'voce1', 'voce2', 'xilo'],
]);
for (const section of [1, 3, 4]) {
  const start = section * sectionLength;
  const rhythm = PERFORMANCES.jingle.body.filter(note => note.step >= start && note.step < start + sectionLength);
  assert.deepEqual(rhythm.map(({ step, duration, sound }) => [step, duration, sound]),
    Array.from({ length: 64 }, (_, i) => [start + i * 4, 4, i % 4 ? 'shh' : 'feet']));
}
const overF = jingle.tracks.find(track => track.id === 'voce2').notes
  .filter(note => jingle.chords.findLast(chord => chord.step <= note.step).symbol === 'F');
assert.deepEqual(overF.map(note => note.pitch), Array(8).fill('DO'));
const jingleParts = number => buildSongParts('jingle', SONG_PIECES.jingle.lessons[number - 1]);
assert.deepEqual(jingleParts(4).map(part => [part.layerId, part.bars, part.targetNotes[0].pitch]), [['xilo', 16, 'MI']]);
assert.deepEqual(jingleParts(6).map(part => part.layerId), ['voce1', 'corpoOstinato']);
assert.deepEqual(jingleParts(7).map(part => part.layerId), ['voce1', 'orff']);
assert.deepEqual(jingleParts(9).map(part => [part.layerId, part.entryBar]),
  [['voce1', 1], ['corpoOstinato', 1], ['orff', 33], ['xilo', 49], ['voce2', 65]]);
assert.equal(SONG_PIECES.jingle.lessons.length, 9, 'Jingle Bells: nove lezioni');
assert.equal(REPERTOIRE.jingle.notes.filter(note => !note.isRest).every(note => note.lyric), true,
  'Jingle Bells: ogni nota porta la sua sillaba');
const twinkleVoicePart = buildCompleteLessonParts(COMPLETE_LESSONS.find(lesson => lesson.id === 'BC1'))
  .find(part => part.layerId === 'voce1');
assert(twinkleVoicePart.targetNotes.every(note => note.lyric), 'Twinkle voce: ogni nota porta la sua sillaba');
const twinkleBodyPart = buildCompleteLessonParts(COMPLETE_LESSONS.find(lesson => lesson.id === 'BC2'))
  .find(part => part.layerId === 'corpoParole');
assert(twinkleBodyPart.targetNotes.filter(note => note.sound === 'clap').every(note => note.lyric),
  'Twinkle corpo parole: ogni clap porta la sua sillaba');
for (const [songId, piece] of Object.entries(SONG_PIECES)) {
  const voiceLesson = piece.lessons.find(lesson => lesson.id === `${songId}-L1`);
  const bodyLesson = piece.lessons.find(lesson => lesson.id === `${songId}-L2`);
  const voicePart = buildSongParts(songId, voiceLesson).find(part => part.layerId === 'voce1');
  const bodyPart = buildSongParts(songId, bodyLesson).find(part => part.layerId === 'corpoParole');
  assert(voicePart.targetNotes.every(note => note.lyric), `${piece.song.title}: ogni nota della voce ha la sillaba`);
  assert(bodyPart.targetNotes.filter(note => note.sound === 'clap').every(note => note.lyric),
    `${piece.song.title}: ogni clap delle parole ha la sillaba`);
  assert(bodyPart.targetNotes.every(note => note.lyric !== '_'), `${piece.song.title}: niente colpi sui prolungamenti`);
  assert.deepEqual(
    bodyPart.targetNotes.filter(note => note.sound === 'clap' && note.lyric !== '_').map(note => note.step),
    voicePart.targetNotes.filter(note => note.step < bodyPart.totalSteps && note.lyric && note.lyric !== '_').map(note => note.step),
    `${piece.song.title}: sillabe del corpo e della voce sulla stessa griglia`,
  );
}
const twinkle = buildFullScore();
const counter = twinkle.tracks.find(track => track.layerId === 'voce2');
assert.deepEqual(new Set(counter.notes.map(n => n.pitch)), new Set(['DO_HIGH', 'SI', 'SOL']));
for (const note of counter.notes) {
  assert([8, 16].includes(note.duration));
  for (let step = note.step; step < note.step + note.duration; step += 8) {
    const chord = twinkle.chords.findLast(c => c.step <= step);
    assert(chord.midi.some(midi => midi % 12 === toMidi(note.pitch) % 12), `${note.pitch} su ${chord.symbol}`);
  }
}
assert.equal(counter.notes.at(-1).pitch, 'DO_HIGH');
const patterns = new Map();
for (const span of twinkle.spans.filter(s => s.id !== 'intro')) {
  const rhythm = twinkle.tracks.filter(t => t.sectionId === span.id && (t.layerId.startsWith('corpo') || t.layerId === 'orff'));
  const attacks = rhythm.flatMap(t => t.notes.map(n => n.step));
  assert.equal(new Set(attacks).size, attacks.length, `Twinkle ${span.id}: il corpo lascia spazio a Orff`);
  for (const track of rhythm) {
    assert.equal(track.notes.length, 12);
    const pattern = track.notes.map(n => [n.step - span.first, n.sound]);
    if (patterns.has(track.layerId)) assert.deepEqual(pattern, patterns.get(track.layerId));
    patterns.set(track.layerId, pattern);
  }
}
assert.equal(patterns.size, 2);
for (const score of [twinkle, ...Object.keys(SONG_PIECES).map(buildSongFullScore)]) {
  const { barSteps, pulseSteps } = getMeter(score.timeSignature);
  for (const track of score.tracks) {
    for (const note of track.notes) {
      const notation = splitNotation(note, barSteps);
      assert.equal(notation.reduce((sum, part) => sum + part.duration, 0), note.duration, track.id);
      if (['orff', 'corpoOstinato'].includes(track.layerId)) {
        assert.equal(note.step % pulseSteps, 0, track.id);
        assert(notation.every(part => part.duration >= pulseSteps), track.id);
      }
    }
  }
}
// Negli esercizi singoli restano possibili colpi simultanei.
const simultaneous = ['feet', 'clap'].map(sound => ({ step: 0, duration: 4, sound }));
for (const feetFirst of [false, true]) {
  const game = new RhythmEvaluator();
  game.loadScore(simultaneous, 84);
  game.start(1000);
  const events = [...game.expectedBeats];
  if (!feetFirst) events.reverse();
  for (const note of events) game.registerTap(1000 + note.timeMs, note.sound);
  assert.equal(game.finish().accuracy, 100, 'Mani e piedi simultanei in qualsiasi ordine');
}
for (const id of ['R1', 'R37']) {
  const level = ALL_LEVELS.find(item => item.id === id);
  const bar = getMeter(level.timeSignature).barSteps;
  for (const allQuarters of [false, true]) {
    const game = new RhythmEvaluator({ tolerancePerfectMs: 240, toleranceGoodMs: 380 });
    game.loadScore(level.targetNotes, level.bpm, bar / 4);
    game.start(1000);
    const steps = allQuarters ? Array.from({ length: level.totalSteps / 4 }, (_, i) => i * 4)
      : game.expectedBeats.map(note => note.step);
    for (const step of steps) game.registerTap(1000 + (bar + step) * 15000 / level.bpm, 'clap');
    const result = game.finish();
    assert.equal(result.stars, allQuarters ? 0 : 3, `${id}: gli attacchi in più non certificano la missione`);
    if (id === 'R37') assert.equal(result.restsObserved, allQuarters ? 0 : 4);
  }
}
for (const id of ['R46', 'R47', 'R48', 'M40']) {
  const level = ALL_LEVELS.find(item => item.id === id);
  assert(checkWrittenExercise(level, [level.targetNotes[0]]), `${id}: una nota iniziale non completa il lavoro`);
}
for (const level of ALL_LEVELS) {
  assert(level.song.youtubeUrl && level.dynamics.length >= 2, level.id);
  assert(level.dynamics.every((event, index) => event.step < level.totalSteps &&
    (index === 0 || event.step > level.dynamics[index - 1].step)), level.id);
  assert([...level.targetNotes, ...(level.targetNotesTrack2 || [])].every(note =>
    note.step + note.duration <= level.totalSteps &&
    (!note.pitch || range.includes(toMidi(note.pitch, note.accidental)))), level.id);
  if (level.section !== 'rhythm') continue;
  const orff = levelArrangement(level, 'orff');
  assert.deepEqual(orff.targetNotes.map(({ step, duration }) => [step, duration]),
    level.targetNotes.map(({ step, duration }) => [step, duration]), level.id);
  assert(orff.targetNotes.filter(note => !note.isRest).every(note =>
    ['claves', 'kick', 'cymbals', 'tambourine', 'triangle'].includes(note.sound)), level.id);
}
console.log('✓ All level properties validated.');

const levels = Object.fromEntries(ALL_LEVELS.map(level => [level.id, level]));
for (const [levelId, songId] of Object.entries(PERFORMANCE_BREAKS)) {
  assert(levels[levelId] && PERFORMANCES[songId], levelId);
}
for (const performance of Object.values(PERFORMANCES)) {
  const { song, notes, totalSteps, lines, body, pulseSteps, verseCount } = performance;
  assert.equal(notes.at(-1).step + notes.at(-1).duration, totalSteps, song.title);
  for (let verse = 1; verse <= verseCount; verse++) {
    if (performance.verseMarks[verse - 1].title === 'Strumentale') continue;
    assert(lines.some(line => line.verse === verse), `${song.title}: strofa ${verse}`);
  }
  assert.deepEqual(
    lines.filter(line => line.verse === 1).flatMap(line => line.words.flat()).map(syllable => syllable.step),
    notes.filter(note => note.verse === 1 && note.lyric && note.lyric !== '_').map(note => note.step),
    song.title,
  );
  assert(body.length && body.every(note => note.step % pulseSteps === 0 && note.step < totalSteps), song.title);
  assert(body.every(note => ['feet', 'thighs', 'clap', 'shh'].includes(note.sound)), `${song.title}: gesti del corpo validi`);
}
assert.equal(PERFORMANCES.bahia.totalSteps, 2 * REPERTOIRE.bahia.totalSteps);
assert.equal(PERFORMANCES.cai.lines[0].words[0][0].step, 6, 'Levare');
assert.equal(PERFORMANCES.fra.notes.find(note => note.lyric === 'don').midi, 55);
assert.equal(PERFORMANCES.hei.notes.find(note => note.step === 30).duration, 6, 'Legatura oltre la stanghetta');
assert.deepEqual(levels.R12.targetNotes.slice(0, 8).map(note => note.duration), Array(8).fill(2));
assert.deepEqual(levels.R43.targetNotes.map(note => note.duration), [4, 2, 2, 4, 4]);
assert.equal(levels.M22.totalSteps, REPERTOIRE.twinkle.totalSteps);
assert.equal(levels.M30.targetNotesTrack2[0].step, 32);
assert.equal(levels.M30.targetNotesTrack2.at(-1).step + levels.M30.targetNotesTrack2.at(-1).duration,
  levels.M30.totalSteps);

// 3. Test RhythmEvaluator accuracy and ms calculation
console.log('Testing RhythmEvaluator...');
const testNotes = [
  { step: 0, duration: 4, sound: 'clap' },
  { step: 4, duration: 4, sound: 'clap' },
  { step: 8, duration: 4, sound: 'clap' },
  { step: 12, duration: 4, sound: 'clap' },
];

const evaluator = new RhythmEvaluator({ bpm: 60, tolerancePerfectMs: 80, toleranceGoodMs: 160 });
evaluator.loadScore(testNotes, 60, 4);

// At 60 BPM: 1 beat = 1000ms.
// Count-in = 4 beats = 4000ms.
// Beat 1: expected at 4000ms.
// Beat 2: expected at 5000ms.
// Beat 3: expected at 6000ms.
// Beat 4: expected at 7000ms.
assert.strictEqual(evaluator.expectedBeats.length, 4, 'Should have 4 playable expected beats');
assert.strictEqual(evaluator.expectedBeats[0].timeMs, 4000, 'First beat should be at 4000ms');
assert.strictEqual(evaluator.expectedBeats[1].timeMs, 5000, 'Second beat should be at 5000ms');

evaluator.start(0);

// Tap 1: at 4020ms (+20ms diff) -> should be 'perfect'
const tap1 = evaluator.registerTap(4020);
assert.strictEqual(tap1.rating, 'perfect', 'Tap 1 within 80ms should be perfect');

// Tap 2: at 5120ms (+120ms diff) -> should be 'good' (impreciso)
const tap2 = evaluator.registerTap(5120);
assert.strictEqual(tap2.rating, 'good', 'Tap 2 within 160ms should be good/impreciso');

// Beat 3 & 4 remain unplayed.
evaluator.updateCurrentTime(8000);
const finalStats = evaluator.finish();

assert.strictEqual(finalStats.perfectCount, 1, 'Should have 1 perfect');
assert.strictEqual(finalStats.goodCount, 1, 'Should have 1 good');
assert.strictEqual(finalStats.missedCount, 2, 'Should have 2 missed');
assert(finalStats.accuracy >= 0 && finalStats.accuracy <= 100, 'Accuracy must be percentage between 0 and 100');
console.log(`✓ RhythmEvaluator test passed: ${finalStats.perfectCount} perfect, ${finalStats.goodCount} good, ${finalStats.missedCount} missed -> Accuracy: ${finalStats.accuracy}%.`);

for (const [id, input] of [['M1', 'DO'], ['R32', null]]) {
  const level = ALL_LEVELS.find(entry => entry.id === id);
  evaluator.loadScore(level.targetNotes, level.bpm);
  evaluator.start(0);
  for (const beat of evaluator.expectedBeats) evaluator.registerTap(beat.timeMs, input);
  const result = evaluator.finish();
  assert.equal(result.onTimeCount, result.total, `${id}: gli attacchi sono a tempo`);
  assert.equal(result.stars, 0, `${id}: il tempo da solo non certifica note o gesti`);
}
evaluator.loadScore([]);
assert.equal(evaluator.finish().stars, 0, 'Un passaggio vuoto non può essere superato');

for (const level of ALL_LEVELS.filter(entry => entry.type === 'build')) {
  assert(checkWrittenExercise(level, []), `${level.id}: il foglio vuoto non è una risposta`);
  assert.equal(checkWrittenExercise(level, writtenModel(level)), null, `${level.id}: il modello è una risposta valida`);
}
const grooves = new Set();
for (const [id, song] of Object.entries(SONG_PIECES)) {
  const score = buildSongFullScore(id);
  assert.equal(song.totalSteps, score.totalSteps);
  assert.equal(song.lessons.at(-1).play.bars, song.bars);
  for (const lesson of song.lessons) {
    const parts = buildSongParts(id, lesson);
    assert.deepEqual(new Set(parts.map(p => p.layerId)), new Set(lesson.play.layers), lesson.id);
    const { pulseSteps } = getMeter(score.timeSignature);
    for (const part of parts.filter(p => ['orff', 'corpoOstinato'].includes(p.layerId))) {
      assert(part.targetNotes.every(n => n.step % pulseSteps === 0 && n.duration >= pulseSteps), part.id);
    }
  }
  assert.equal(score.timeSignature, REPERTOIRE[id].timeSignature);
  const sung = notes => notes.filter(n => !n.isRest).map(n => [n.step, n.duration, n.pitch, n.accidental, n.lyric]);
  const lead = score.tracks.find(t => t.id === 'voce1').notes.filter(n => n.step < REPERTOIRE[id].totalSteps);
  const original = REPERTOIRE[id].notes.map(n => ({ ...n, pitch: n.referencePitch || n.pitch }));
  assert.deepEqual(sung(lead), sung(original), `${id}: melodia e ritmo originali`);
  for (const span of score.spans.filter(s => ['solo', 'finale'].includes(s.id))) {
    const xilo = score.tracks.find(t => t.id === 'xilo').notes
      .filter(n => n.step >= span.first && n.step < span.last && !n.isRest);
    for (const note of xilo) {
      const source = span.source ?? (span.id === 'finale' ? song.song.totalSteps - (span.last - span.first) : 0);
      const expected = original.find(n => n.step === source + note.step - span.first);
      assert.deepEqual([note.pitch, note.duration], [expected.pitch, expected.duration], `${id}: xilofono ${span.id}`);
    }
  }
  if (id !== 'jingle') {
    const bySection = section => {
      const { first, last } = score.spans.find(s => s.id === section);
      return Object.fromEntries(score.tracks.map(t => [t.id, t.notes.filter(n => n.step >= first && n.step < last)
        .map(n => [n.step - first, n.sound || n.lyric])]).filter(([, events]) => events.length));
    };
    const verse = bySection('verse'), answer = bySection('answer'), solo = bySection('solo'), finale = bySection('finale');
    assert.deepEqual(Object.keys(verse).sort(), ['corpoOstinato', 'voce1']);
    assert.deepEqual(Object.keys(answer).sort(), ['orff', 'voce1']);
    assert.deepEqual(Object.keys(solo).sort(), ['corpoOstinato', 'orff', 'xilo']);
    assert.equal(Object.keys(finale).length, 5);
    assert.notDeepEqual(verse.voce1, answer.voce1);
    for (const [layer, events] of [['orff', answer.orff], ['corpoOstinato', verse.corpoOstinato]]) {
      assert.deepEqual(solo[layer], events.slice(0, solo[layer].length));
      assert.deepEqual(finale[layer], events.slice(0, finale[layer].length));
    }
    grooves.add(JSON.stringify([verse.corpoOstinato.slice(0, 4), answer.orff.slice(0, 2)]));
    const bodySteps = new Set(score.tracks.find(track => track.id === 'corpoOstinato').notes.map(n => n.step));
    assert(score.tracks.find(track => track.id === 'orff').notes.every(n => !bodySteps.has(n.step)), id);
    assert(!score.tracks.some(track => track.id === 'corpoParole'), `${id}: le mani sulle sillabe sono solo per lo studio`);
  }
  assert(score.tracks.flatMap(track => track.notes).every(note => note.step + note.duration <= score.totalSteps), id);
  assert.equal(song.lessons.at(-1).steps.reduce((minutes, step) => minutes + step.minutes, 0), song.lessons.at(-1).minutes, id);
}

assert.equal(grooves.size, 10);
// 4. Test LevelManager progression
console.log('Testing LevelManager progression and export/import...');
// Mock localStorage in Node environment
const store = {};
global.localStorage = {
  getItem: (k) => store[k] || null,
  setItem: (k, v) => { store[k] = v; },
};

const lm = new LevelManager();
assert.strictEqual(lm.getLevelStatus('R1').unlocked, true, 'R1 must be unlocked initially');
assert.strictEqual(lm.getLevelStatus('M1').unlocked, true, 'M1 must be unlocked initially');

lm.recordLevelCompletion('R1', { stars: 3, accuracy: 95 });
assert.strictEqual(lm.getLevelStatus('R1').completed, true, 'R1 should be marked completed');
assert.strictEqual(lm.getLevelStatus('R1').stars, 3, 'R1 should have 3 stars');
assert.strictEqual(lm.getLevelStatus('R2').unlocked, true, 'R2 should be unlocked after R1 completion');

const exported = lm.exportDataAsJSON();
assert(exported.includes('R1'), 'Exported JSON should contain progress for R1');

const lm2 = new LevelManager();
const imported = lm2.importDataFromJSON(exported);
assert.strictEqual(imported, true, 'JSON import should succeed');
assert.strictEqual(lm2.getLevelStatus('R1').completed, true, 'Imported progress should have R1 completed');
assert.equal(lm2.importDataFromJSON('{}'), false);
assert.equal(lm2.importDataFromJSON('{"unlockedLevels":["R99"],"scores":{}}'), false);
assert.equal(lm2.exportDataAsJSON(), exported, 'Copie non valide preservano i progressi');
lm2.recordTeacherPass('R2');
assert.equal(lm2.getLevelStatus('R2').teacherPassed, true);
assert.equal(lm2.getLevelStatus('R2').stars, 0);
assert.equal(lm2.getLevelStatus('R3').unlocked, true);
lm2.recordLevelCompletion('R2', { stars: 2, accuracy: 82 });
assert.equal(lm2.getLevelStatus('R2').teacherPassed, true);
assert.equal(lm2.getLevelStatus('R2').accuracy, 82);

console.log('✓ LevelManager test passed: unlock, persistence and backup verified.');
console.log('--- ALL RITMOLAB SYSTEM INTEGRITY TESTS PASSED! ---');
