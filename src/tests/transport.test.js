import assert from 'node:assert/strict';
import test from 'node:test';
import { backingHarmony, createTimeline, getMeter, toMidi } from '../engine/Transport.js';
import { groupBeams, splitNotation } from '../engine/Notation.js';
import { RhythmEvaluator } from '../engine/RhythmEvaluator.js';
import { detectPitch, classifySpectrum } from '../engine/PitchMath.js';
import { MidiManager } from '../engine/MidiManager.js';
import { MidiRecording, quantizeMidiNotes } from '../engine/MidiRecording.js';
import { REPERTOIRE } from '../data/repertoire.js';
import { ALL_LEVELS } from '../data/curriculum.js';
import { SONG_ORDER,buildSongFullScore } from '../data/songPieces.js';

test('all repertoire and curriculum chords cover sustained melody and guide notes',()=>{
  assert.equal(Object.keys(REPERTOIRE).length,12);
  for(const score of [...Object.values(REPERTOIRE),...ALL_LEVELS]){
    const name=score.id||score.title;
    assert.equal(score.chords[0].step,0,name);
    for(const [i,c] of score.chords.entries()){
      const end=score.chords[i+1]?.step??score.totalSteps;
      assert.ok(c.step<end&&c.midi.every(Number.isInteger),name);
      for(const note of score.notes??(score.guide?.length?score.guide:score.targetNotes)){
        if(note.isRest||!note.pitch||note.duration<6||note.step>=end||note.step+note.duration<=c.step)continue;
        const pitch=toMidi(note.referencePitch||note.pitch,note.accidental||0);
        assert.ok(c.midi.some(m=>m%12===pitch%12),`${name} ${note.step}: ${note.pitch} / ${c.symbol}`);
      }
    }
  }
  assert.equal(REPERTOIRE.wish.chords.at(-1).symbol,'F');
  for(const id of SONG_ORDER){
    const score=buildSongFullScore(id);
    for(const n of score.tracks.find(t=>t.id==='voce2').notes){
      if(n.isRest||n.duration<4)continue;
      const chord=score.chords.findLast(c=>c.step<=n.step);
      assert.ok(chord.midi.some(m=>m%12===toMidi(n.pitch)%12),`${id}: ${n.step}`);
    }
  }
});

test('count-in and note zero share the same clock in each supported meter', () => {
  for (const [signature, pulses, steps] of [['2/4', 2, 8], ['3/4', 3, 12], ['4/4', 4, 16], ['6/8', 2, 12]]) {
    const t = createTimeline(7, 120, signature, true);
    assert.equal(t.countAt(6.999), 0);
    assert.equal(t.countAt(7), pulses);
    assert.equal(t.timeAt(-steps), 7);
    assert.equal(t.countAt(t.musicStart - 0.001), 1);
    assert.equal(t.countAt(t.musicStart), 0);
    assert.equal(t.positionAt(t.musicStart), 0);
    assert.equal(t.timeAt(4), t.musicStart + 0.5);
    assert.equal(t.countAt(t.timeAt(-steps + getMeter(signature).pulseSteps)), pulses - 1);
  }
});

test('MIDI inputs report paired note events with velocity-zero release and independent channels', () => {
  const midi = new MidiManager();
  const events = [];
  const presses = [];
  const unsubscribe = midi.onEvent(event => events.push([event.type, event.key, event.timestamp]));
  midi.onNote(event => presses.push(event.midiNote));
  const send = (status, velocity, timeStamp) => midi.handleMidiMessage({ data: [status, 68, velocity], timeStamp }, 'usb');
  send(0x90, 100, 10);
  send(0x91, 90, 20);
  send(0x90, 0, 30);
  send(0x81, 10, 40);
  assert.deepEqual(events, [['on', 'usb:0:68', 10], ['on', 'usb:1:68', 20],
    ['off', 'usb:0:68', 30], ['off', 'usb:1:68', 40]]);
  assert.deepEqual(presses, [68, 68]);
  assert.equal(midi.held.size, 0);
  unsubscribe();
});

test('MIDI recording keeps expressive timing until quantization is requested', () => {
  const capture = new MidiRecording(16);
  capture.register({ type: 'on', key: 'early', midiNote: 60, velocity: 1 }, -.25);
  capture.register({ type: 'on', key: 'low', midiNote: 49, velocity: .8 }, 1.25);
  capture.register({ type: 'on', key: 'high', midiNote: 72, velocity: .5 }, 1.25);
  capture.register({ type: 'off', key: 'low' }, 3.5);
  capture.register({ type: 'off', key: 'early' }, 4);
  const take = capture.finish(20);
  assert.deepEqual(take.map(note => [note.pitch, note.accidental, note.velocity, note.midiTiming]),
    [['C3', 1, 102, { step: 1.25, duration: 2.25 }], ['C5', 0, 64, { step: 1.25, duration: 14.75 }]]);
  const existing = { id: 'manual', step: 3, duration: 2 };
  const quantized = quantizeMidiNotes([...take, existing], 2, 16);
  assert.deepEqual(quantized.map(note => [note.step, note.duration]), [[2, 2], [2, 14], [3, 2]]);
  assert.ok(!quantized[0].midiTiming && take[0].midiTiming);
  assert.equal(quantized[2], existing);
});

test('engraving splits at the bar but preserves duration, tying only sounded notes', () => {
  const parts = splitNotation({ step: 14, duration: 6 }, 16);
  assert.deepEqual(parts.map(p => [p.step, p.duration, p.tiedFrom, p.tiedTo]),
    [[14, 2, false, true], [16, 4, true, false]]);
  assert.ok(splitNotation({ step: 14, duration: 6, isRest: true }, 16).every(p => !p.tiedFrom && !p.tiedTo));
});

test('beams stay in the same pulse and voice, and break at rests', () => {
  const voice = [
    { step: 0, duration: 2 }, { step: 2, duration: 2 }, { step: 4, duration: 2, isRest: true },
    { step: 6, duration: 2 }, { step: 8, duration: 2 }, { step: 10, duration: 2 },
  ].map(note => ({ ...note, track: '1' }));
  assert.deepEqual(groupBeams([...voice, { step: 4, duration: 2, track: '2' }], '6/8')
    .map(group => group.map(note => note.step)), [[0, 2], [6, 8, 10]]);
});

test('enharmonic pitches are equivalent and MIDI preserves octaves', () => {
  assert.equal(toMidi('SI', -1), toMidi('A#4'));
  assert.equal(toMidi('DO_HIGH'), toMidi({ midi: 72 }));
  const evaluator = new RhythmEvaluator({ bpm: 120 });
  evaluator.loadScore([{ step: 0, pitch: 'SI', accidental: -1 }], 120, 0);
  evaluator.start(1000);
  assert.equal(evaluator.registerTap(1010, { midi: 70, label: 'Si♭' }).rating, 'perfect');
  evaluator.start(1000);
  assert.equal(evaluator.registerTap(1010, { midi: 58 }).rating, 'wrong_pitch');
});

test('rest-only bars stay silent and harmony follows the melody', () => {
  const harmony = backingHarmony([{ step: 0, pitch: 'FA', duration: 12 }, { step: 12, isRest: true }], 12, 24);
  assert.ok(harmony[0].some(pitch => pitch % 12 === 5));
  assert.equal(harmony[1], null);
});
test('first note accepts early and late attacks while rejecting the preceding count-in', () => {
  const evaluator = new RhythmEvaluator({ tolerancePerfectMs: 80, toleranceGoodMs: 160 });
  evaluator.loadScore([{ step: 0, pitch: 'DO' }, { step: 4, pitch: 'DO' }], 60, 2);
  const doPitch = { midi: 60, cents: 0, isConfident: true, volume: 0.08 };
  evaluator.start(1000);
  assert.equal(evaluator.registerTap(2839, { midi: 60 }), null);
  assert.equal(evaluator.registerTap(2880, { midi: 60 }).diffMs, -120);
  evaluator.start(1000);
  assert.equal(evaluator.registerTap(3120, { midi: 60 }).diffMs, 120);
  evaluator.start(1000);
  assert.equal(evaluator.registerSingingDetection(2800, doPitch), null);
  const heldFirst = evaluator.registerSingingDetection(2900, doPitch);
  assert.equal(heldFirst.diffMs, -160);
  assert.equal(heldFirst.rating, 'good');
  evaluator.start(1000);
  evaluator.registerSingingDetection(2800, doPitch);
  evaluator.registerSingingDetection(2901, { isSilent: true });
  assert.equal(evaluator.registerSingingDetection(2920, doPitch).diffMs, -80);
  evaluator.start(1000);
  const late = evaluator.registerSingingDetection(4020, doPitch);
  assert.equal(late.matchedId, 'beat_1');
  assert.equal(late.diffMs, 20);
});

test('legato singing carries the same pitch into repeated notes', () => {
  const evaluator = new RhythmEvaluator({ tolerancePerfectMs: 80, toleranceGoodMs: 160 });
  evaluator.loadScore([
    { step: 0, pitch: 'DO' }, { step: 4, pitch: 'DO' }, { step: 8, pitch: 'MI' },
  ], 60, 2);
  const doPitch = { midi: 60, cents: 0, isConfident: true, volume: 0.08 };
  evaluator.start(1000);
  assert.equal(evaluator.registerSingingDetection(2800, doPitch), null);
  assert.equal(evaluator.registerSingingDetection(2900, doPitch).matchedId, 'beat_0');
  const repeated = evaluator.registerSingingDetection(3840, doPitch);
  assert.equal(repeated.matchedId, 'beat_1');
  assert.equal(repeated.rating, 'good');
  const miPitch = { midi: 64, cents: 0, isConfident: true, volume: 0.08 };
  const third = evaluator.registerSingingDetection(4900, miPitch);
  assert.equal(third.matchedId, 'beat_2');
  assert.equal(third.diffMs, -100);
  assert.equal(evaluator.finish().missedCount, 0);
});

test('pitch detection returns a finite note for a sustained voice', () => {
  const sampleRate = 48000;
  const buffer = new Float32Array(2048);
  for (let index = 0; index < buffer.length; index++) {
    buffer[index] = Math.sin(2 * Math.PI * 440 * index / sampleRate) * 0.2;
  }
  const detected = detectPitch(buffer, sampleRate);
  assert.ok(detected);
  assert.ok(Math.abs(detected.frequency - 440) < 2);
  assert.equal(detected.midi, 69);
  assert.equal(detected.scientific, 'A4');
});

test('microphone percussion scores sound families and flags wrong gestures', () => {
  const evaluator = new RhythmEvaluator({ tolerancePerfectMs: 80, toleranceGoodMs: 160 });
  evaluator.loadScore([
    { step: 0, sound: 'feet' }, { step: 4, sound: 'clap' }, { step: 8, sound: 'clap' },
  ], 60, 2);
  evaluator.start(1000);
  assert.equal(evaluator.registerPercussionHit(2839, 'low'), null);
  assert.equal(evaluator.registerPercussionHit(2880, 'low').rating, 'good');
  assert.equal(evaluator.registerPercussionHit(4020, 'high').rating, 'perfect');
  const wrong = evaluator.registerPercussionHit(5020, 'low');
  assert.equal(wrong.rating, 'wrong_pitch');
  const result = evaluator.finish();
  assert.equal(result.wrongPitchCount, 1);
  assert.equal(result.unverifiedGestures, false);
});

test('spectrum classification ignores the microphone noise floor', () => {
  const sampleRate = 48000;
  const fftSize = 2048;
  const binHz = sampleRate / fftSize;
  const spectrum = (peakHz, peakDb = -12) => {
    const bins = new Float32Array(fftSize / 2);
    bins.fill(-100); // quiet microphone floor across the whole spectrum
    const peakBin = Math.round(peakHz / binHz);
    for (let offset = -3; offset <= 3; offset++) {
      bins[peakBin + offset] = peakDb - Math.abs(offset) * 4;
    }
    return bins;
  };
  assert.equal(classifySpectrum(spectrum(90), sampleRate, fftSize).family, 'low');
  assert.equal(classifySpectrum(spectrum(800), sampleRate, fftSize).family, 'mid');
  assert.equal(classifySpectrum(spectrum(3600), sampleRate, fftSize).family, 'high');
  // A quiet tone on a loud floor must not outweigh the actual attack.
  assert.equal(classifySpectrum(spectrum(90, -30), sampleRate, fftSize).family, 'low');
});
