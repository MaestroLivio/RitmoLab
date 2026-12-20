import test from 'node:test';
import assert from 'node:assert/strict';
import { AudioEngine } from '../engine/AudioEngine.js';
import { settingsManager } from '../engine/SettingsManager.js';

test('live MIDI releases independent samples and strings smoothly and stops tails on blur',()=>{
  const a=new AudioEngine();
  const node=()=>({connect(next){return next;},disconnect(){},start(){},stop(t){this.stopAt=t;},
    frequency:{},Q:{},detune:{},playbackRate:{},gain:{setValueAtTime(){},linearRampToValueAtTime(){},
      cancelAndHoldAtTime(){},setTargetAtTime(v,t,decay){this.decay=decay;}}});
  a.ctx={state:'running',currentTime:1,sampleRate:48000,createGain:node,createOscillator:node,
    createBufferSource:node,createBiquadFilter:node};
  a.performanceMixer={buses:new Map()};
  for(const root of [48,55,60,67,72])a.buffers.set(`piano-${root}`,{duration:4});
  const before=settingsManager.getAll();
  try{
    const press=key=>a.playMidiKey({type:'on',key,midiNote:key,velocity:.8,instrument:'piano'});
    press(60);a.releaseMidiKey(60);
    const dry=[...a.liveTails][0];
    assert.ok(dry.end>1.2&&dry.end<1.5);
    settingsManager.update({midiSustain:80,midiStrings:50});
    press(60);press(64);press(60);
    assert.equal(a.liveKeys.size,2);
    const wet=a.liveKeys.get(60).voices;
    assert.equal(wet.length,3);
    a.playMidiKey({type:'off',key:60});
    assert.ok(wet.every(v=>v.end>3&&v.gain.decay>dry.gain.decay));
    a.releaseMidiKeys();
    assert.equal(a.liveKeys.size,0);
    for(const v of a.liveTails){assert.ok(v.source.stopAt<=1.05);v.source.onended();}
    assert.equal(a.liveTails.size,0);
  }finally{settingsManager.update(before);}
});
import {
  MIC_GAIN_MAX, MIC_GAIN_MIN, MIC_THRESHOLD_MAX, MIC_THRESHOLD_MIN, PitchDetector,
} from '../engine/PitchDetector.js';
import {
  PERCUSSIONS, DEFAULT_PERCUSSION_MIDI_MAP,
  beginMidiCapture, cancelMidiCapture, capturingMidiSound, endMidiCapture,
  getPercussionMidiMap, isMidiCaptureActive, percussionMidiNoteLabel,
  resetPercussionMidiMap, setPercussionMidiNote, soundForMidiNote,
} from '../engine/PercussionMidi.js';

test('percussion MIDI defaults give every sound a unique natural note', () => {
  resetPercussionMidiMap();
  const map = getPercussionMidiMap();
  assert.equal(PERCUSSIONS.length, 16);
  assert.equal(new Set(Object.values(map)).size, PERCUSSIONS.length);
  for (const value of Object.values(map)) {
    assert.ok(Number.isInteger(value) && value >= 0 && value <= 127);
    assert.ok([0, 2, 4, 5, 7, 9, 11].includes(value % 12));
  }
  assert.deepEqual(map, DEFAULT_PERCUSSION_MIDI_MAP);
  assert.equal(soundForMidiNote(53), 'clap');
  assert.equal(soundForMidiNote(48), 'feet');
  assert.equal(soundForMidiNote(74), 'djembe');
  assert.equal(soundForMidiNote(61), null);
  assert.equal(percussionMidiNoteLabel(48), 'DO3 · 48');
  assert.equal(percussionMidiNoteLabel(null), 'Non assegnata');
});

test('assigning a MIDI note moves it from the previous percussion and can be reset', () => {
  resetPercussionMidiMap();
  const reassigned = setPercussionMidiNote('snap', 53);
  assert.equal(reassigned.snap, 53);
  assert.equal(reassigned.clap, null);
  assert.equal(soundForMidiNote(53, reassigned), 'snap');
  assert.equal(soundForMidiNote(55, reassigned), null);

  const removed = setPercussionMidiNote('snap', null);
  assert.equal(removed.snap, null);
  assert.equal(soundForMidiNote(53, removed), null);

  const custom = setPercussionMidiNote('clap', 76);
  assert.equal(custom.clap, 76);
  assert.equal(soundForMidiNote(76, custom), 'clap');
  assert.deepEqual(setPercussionMidiNote('clap', 128), custom);
  assert.deepEqual(setPercussionMidiNote('inesistente', 60), custom);
  resetPercussionMidiMap();
  assert.deepEqual(getPercussionMidiMap(), DEFAULT_PERCUSSION_MIDI_MAP);
});

test('MIDI capture locks the next note to one panel and ignores stale cleanup', () => {
  cancelMidiCapture();
  const first = beginMidiCapture('clap');
  assert.equal(isMidiCaptureActive(), true);
  assert.equal(capturingMidiSound(), 'clap');
  const second = beginMidiCapture('feet');
  assert.equal(capturingMidiSound(), 'feet');
  endMidiCapture(first);
  assert.equal(capturingMidiSound(), 'feet');
  endMidiCapture(second);
  assert.equal(isMidiCaptureActive(), false);
  assert.equal(beginMidiCapture('sconosciuto'), null);
  cancelMidiCapture();
});

test('microphone input gain is clamped, routed before the analyser and exposed in levels', async () => {
  const detector = new PitchDetector();
  assert.equal(detector.setGain(2.5), 2.5);
  assert.equal(detector.setGain(100), MIC_GAIN_MAX);
  assert.equal(detector.setGain(0), MIC_GAIN_MIN);
  assert.equal(detector.setGain(Number.NaN), MIC_GAIN_MIN);
  assert.equal(detector.setThreshold(0.0001), MIC_THRESHOLD_MIN);
  assert.equal(detector.setThreshold(5), MIC_THRESHOLD_MAX);
  assert.equal(detector.setThreshold(Number.NaN), MIC_THRESHOLD_MAX);

  const created = {};
  const previousWindow = globalThis.window;
  const previousNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const previousFrame = globalThis.requestAnimationFrame;
  const previousCancel = globalThis.cancelAnimationFrame;
  class FakeContext {
    constructor() { this.state = 'running'; this.sampleRate = 48000; }
    resume() { return Promise.resolve(); }
    createMediaStreamSource() { return { connect(node) { this.next = node; }, disconnect() {} }; }
    createGain() {
      const node = { gain: { value: 1 }, connect(next) { this.next = next; }, disconnect() {} };
      created.gain = node;
      return node;
    }
    createAnalyser() {
      const node = {
        fftSize: 0, smoothingTimeConstant: 0, frequencyBinCount: 1024,
        connect() {}, disconnect() {}, getFloatTimeDomainData() {}, getFloatFrequencyData() {},
      };
      created.analyser = node;
      return node;
    }
    close() { return Promise.resolve(); }
  }
  try {
    globalThis.window = { AudioContext: FakeContext };
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } },
    });
    globalThis.requestAnimationFrame = () => 1;
    globalThis.cancelAnimationFrame = () => {};
    const started = await detector.start(() => {}, { mode: 'percussion', gain: 2, threshold: 0.04 });
    assert.equal(started, true);
    assert.ok(created.gain && created.analyser);
    assert.equal(created.gain.gain.value, 2);
    assert.equal(created.gain.next, created.analyser);
    assert.equal(detector.getLevel().gain, 2);
    assert.equal(detector.getLevel().threshold, 0.04);
    detector.setGain(3.5);
    assert.equal(created.gain.gain.value, 3.5);
    assert.equal(detector.getLevel().gain, 3.5);
    detector.setThreshold(0.075);
    assert.equal(detector.getLevel().threshold, 0.075);
    detector.stop();
    assert.equal(created.gain.gain.value, 3.5);
    assert.equal(detector.isListening, false);
    assert.equal(detector.getLevel().rms, 0);
  } finally {
    globalThis.window = previousWindow;
    if (previousNavigator) Object.defineProperty(globalThis, 'navigator', previousNavigator);
    globalThis.requestAnimationFrame = previousFrame;
    globalThis.cancelAnimationFrame = previousCancel;
  }
});
