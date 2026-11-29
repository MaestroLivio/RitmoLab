import assert from 'node:assert/strict';
import test from 'node:test';
import { backingHarmony, createTimeline, getMeter, toMidi } from '../engine/Transport.js';
import { groupBeams, splitNotation } from '../engine/Notation.js';
import { RhythmEvaluator } from '../engine/RhythmEvaluator.js';
import { MidiManager } from '../engine/MidiManager.js';
import { MidiRecording, quantizeMidiNotes } from '../engine/MidiRecording.js';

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
  const doPitch = { midi: 60, cents: 0, isConfident: true };
  evaluator.start(1000);
  assert.equal(evaluator.registerTap(2839, { midi: 60 }), null);
  assert.equal(evaluator.registerTap(2880, { midi: 60 }).diffMs, -120);
  evaluator.start(1000);
  assert.equal(evaluator.registerTap(3120, { midi: 60 }).diffMs, 120);
  evaluator.start(1000);
  assert.equal(evaluator.registerSingingDetection(2800, doPitch), null);
  assert.equal(evaluator.registerSingingDetection(2900, doPitch), null);
  evaluator.registerSingingDetection(2901, { isSilent: true });
  assert.equal(evaluator.registerSingingDetection(2920, doPitch).diffMs, -80);
  assert.equal(evaluator.registerSingingDetection(3980, doPitch), null);
  evaluator.registerSingingDetection(3990, { isSilent: true });
  assert.equal(evaluator.registerSingingDetection(4020, doPitch).diffMs, 20);
});
