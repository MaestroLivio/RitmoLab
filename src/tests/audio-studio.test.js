import test from 'node:test';
import assert from 'node:assert/strict';

import {
  barSeconds, computePeaks, encodeWav, formatClock, snapSeconds,
} from '../engine/audio/audioFormat.js';
import {
  addClip, addEffect, addTrack, audibleTracks, createClip, createProject, createTrack,
  deleteClip, duplicateClip, findClip, moveClip, setClipFade, splitClip, trimClip,
  updateEffect, updateTrack, normalizeProject, projectContentEnd,
} from '../engine/audio/AudioProject.js';
import { defaultEffectParams, createEffect, EFFECT_DEFS, effectSummary } from '../engine/audio/effects.js';
import { audioErrorMessage, audioInputConstraints } from '../engine/AudioDevices.js';
import { PerformanceTake, appendPerformance, PerformanceMixer } from '../engine/audio/PerformanceMixer.js';

test('performance stems retain silent bars and late entries, omitting unused channels', () => {
  const take = new PerformanceTake();
  const capture = channels => take.capture({ length: 2, getChannelData: i => Float32Array.from(channels[i]) },
    ['voce1', 'voce2', 'piano', 'mic']);
  capture([[.5, 0], [0, 0], [0, 0], [0, .25]]);
  capture([[0, 0], [0, 0], [0, 0], [0, 0]]);
  capture([[0, 0], [0, -.5], [0, 0], [0, 0]]);
  const ctx = { sampleRate: 48000, createBuffer(channels, frames) {
    const samples = new Float32Array(frames);
    return { getChannelData: () => samples };
  } };
  const stems = [...take.buffers(ctx)];
  assert.deepEqual(stems.map(s => s.name), ['Voce 1', 'Microfono', 'Voce 2']);
  assert.deepEqual(stems.map(s => [...s.buffer.getChannelData(0)]),
    [[.5, 0, 0, 0, 0, 0], [0, .25, 0, 0, 0, 0], [0, 0, 0, 0, 0, -.5]]);
});

test('performance tracks share one insertion point after existing studio clips', () => {
  const original = appendPerformance(createProject(), [{ id: 'existing', name: 'Coro', duration: 7 }]);
  const next = appendPerformance(original, ['Piedi', 'Voce 1'].map(name => ({ id: name, name, duration: 4 })));
  assert.equal(original.tracks.length, 1);
  assert.equal(next.tracks[0], original.tracks[0]);
  assert.deepEqual(next.tracks.map(t => t.clips[0].start), [0, 7, 7]);
  assert.equal(projectContentEnd(next), 11);
});

test('floating mixer changes live gains independently and resets levels', () => {
  const context = { currentTime: 0, createGain: () => ({ connect() {}, gain: { setTargetAtTime(value) { this.value = value; } } }) };
  const mixer = new PerformanceMixer({ context });
  mixer.update({ voce1: .6, voce2: 0, xylophone: .35 });
  const volume = id => mixer.buses.get(id).gain.value;
  assert.deepEqual(['voce1', 'voce2', 'xylophone', 'clap'].map(volume), [.6, 0, .35, 1]);
  mixer.update({});
  assert.equal(volume('voce2'), 1);
});

test('bar, snap and clock helpers follow the selected meter', () => {
  assert.equal(barSeconds(120, 4, 4), 2);
  assert.equal(barSeconds(120, 6, 8), 1.5);
  assert.ok(Math.abs(barSeconds(100, 3, 4) - 1.8) < 1e-9);
  assert.equal(snapSeconds(1.37, 120, 4), 1.375);
  assert.equal(snapSeconds(1.37, 120, 1), 1.5);
  assert.equal(formatClock(65.25), '1:05.25');
  assert.equal(formatClock(65.25, false), '1:05');
});

test('waveform peaks stay compact and represent the loudest channel', () => {
  const left = new Float32Array([0, 0.5, -0.9, 0.2, 0.1]);
  const right = new Float32Array([0, -0.4, 0.8, 0.3, -0.15]);
  const peaks = computePeaks([left, right], 3);
  assert.equal(peaks.length, 3);
  assert.ok(peaks.every(value => value >= 0 && value <= 1));
  assert.ok(peaks.some(value => value >= 0.8));
  assert.deepEqual(computePeaks([], 4), []);
});

test('WAV export writes a valid 16 bit PCM header and data', async () => {
  const blob = encodeWav({
    channels: [new Float32Array([0, 0.5, -0.5]), new Float32Array([0, 0.25, -0.25])],
    sampleRate: 48000,
    bitDepth: 16,
  });
  assert.equal(blob.type, 'audio/wav');
  const bytes = new DataView(await blob.arrayBuffer());
  const text = offset => String.fromCharCode(
    bytes.getUint8(offset), bytes.getUint8(offset + 1),
    bytes.getUint8(offset + 2), bytes.getUint8(offset + 3),
  );
  assert.equal(text(0), 'RIFF');
  assert.equal(text(8), 'WAVE');
  assert.equal(text(12), 'fmt ');
  assert.equal(bytes.getUint16(20, true), 1);
  assert.equal(bytes.getUint16(22, true), 2);
  assert.equal(bytes.getUint32(24, true), 48000);
  assert.equal(bytes.getUint16(34, true), 16);
  assert.equal(bytes.getUint32(40, true), 12);
  assert.equal(bytes.byteLength, 44 + 12);
});

test('audio input constraints honour the selected device and processing mode', () => {
  const selected = audioInputConstraints({ deviceId: 'mic-42', processing: false });
  assert.deepEqual(selected.deviceId, { exact: 'mic-42' });
  assert.equal(selected.echoCancellation, false);
  assert.equal(selected.noiseSuppression, false);
  assert.equal(selected.autoGainControl, false);

  const generic = audioInputConstraints();
  assert.equal(generic.deviceId, undefined);
  assert.equal(generic.echoCancellation, true);
});

test('audio error helpers translate browser failures into child-friendly text', () => {
  assert.match(audioErrorMessage({ name: 'NotAllowedError' }), /Permesso negato/);
  assert.match(audioErrorMessage({ name: 'NotFoundError' }), /non è più disponibile/);
  assert.match(audioErrorMessage({ name: 'NotReadableError' }), /occupato/);
  assert.equal(audioErrorMessage(new Error('Boom')), 'Boom');
});

test('multitrack project edits clips, tracks and fades without mutating', () => {
  let project = createProject({ name: 'Prova', bpm: 120 });
  const voice = createTrack({ name: 'Voce', color: '#7c3aed' });
  project = addTrack(project, voice);
  const clip = createClip({
    assetId: 'asset-1', name: 'Take 1', start: 1, duration: 4, sourceDuration: 6,
  });
  project = addClip(project, voice.id, clip);
  assert.equal(findClip(project, clip.id).clip.start, 1);

  project = moveClip(project, clip.id, { start: 2 });
  assert.equal(findClip(project, clip.id).clip.start, 2);

  project = trimClip(project, clip.id, 'end', 3);
  assert.equal(findClip(project, clip.id).clip.duration, 3);

  project = setClipFade(project, clip.id, 'in', 1);
  project = setClipFade(project, clip.id, 'out', 5);
  const faded = findClip(project, clip.id).clip;
  assert.equal(faded.fadeIn, 1);
  assert.equal(faded.fadeOut, 2, 'the two fades meet but do not overlap');

  const split = splitClip(project, clip.id, 3.5);
  assert.equal(findClip(split, clip.id).clip.duration, 1.5);
  assert.equal(split.tracks[0].clips.length, 2);
  assert.equal(split.tracks[0].clips[1].offset, clip.offset + 1.5);

  const duplicated = duplicateClip(split, clip.id);
  assert.equal(duplicated.tracks[0].clips.length, 3);
  const removed = deleteClip(duplicated, clip.id);
  assert.equal(removed.tracks[0].clips.length, 2);
});

test('trimming the start never invents audio before the source offset', () => {
  let project = createProject();
  const track = createTrack({ name: 'Piano' });
  project = addTrack(project, track);
  const clip = createClip({
    assetId: 'a', start: 2, offset: 1, duration: 3, sourceDuration: 5,
  });
  project = addClip(project, track.id, clip);
  project = trimClip(project, clip.id, 'start', 0);
  const trimmed = findClip(project, clip.id).clip;
  assert.equal(trimmed.start, 1, 'the clip stops where offset reaches zero');
  assert.equal(trimmed.offset, 0);
  assert.equal(trimmed.duration, 4);
});

test('mute and solo decide which tracks are audible', () => {
  let project = createProject();
  const first = createTrack({ name: 'Uno' });
  const second = createTrack({ name: 'Due' });
  project = addTrack(addTrack(project, first), second);
  assert.equal(audibleTracks(project).length, 2);
  project = updateTrack(project, first.id, { muted: true });
  assert.deepEqual(audibleTracks(project).map(track => track.id), [second.id]);
  project = updateTrack(project, first.id, { muted: false, solo: true });
  assert.deepEqual(audibleTracks(project).map(track => track.id), [first.id]);
});

test('effects keep defaults, unique identities and readable summaries', () => {
  for (const type of Object.keys(EFFECT_DEFS)) {
    const params = defaultEffectParams(type);
    assert.equal(Object.keys(params).length, Object.keys(EFFECT_DEFS[type].params).length);
    const effect = createEffect(type);
    assert.equal(effect.type, type);
    assert.equal(effect.enabled, true);
    assert.equal(effectSummary(effect), EFFECT_DEFS[type].short);
  }
  assert.throws(() => createEffect('vst3-not-real'), /sconosciuto/);

  let project = createProject();
  const track = createTrack();
  project = addTrack(project, track);
  project = addEffect(project, track.id, 'eq');
  const effect = project.tracks[0].effects[0];
  project = updateEffect(project, track.id, effect.id, { params: { high: 6 } });
  assert.equal(project.tracks[0].effects[0].params.high, 6);
  assert.equal(project.tracks[0].effects[0].params.low, 0);
});

test('stored projects normalize safely and keep their duration', () => {
  let project = createProject({ name: 'Brano', bpm: 120 });
  const track = createTrack({ name: 'Voce' });
  project = addTrack(project, track);
  project = addClip(project, track.id, createClip({
    assetId: 'a', start: 0.5, duration: 2, sourceDuration: 2,
  }));
  const raw = JSON.parse(JSON.stringify({ ...project, bpm: 999 }));
  const normalized = normalizeProject(raw);
  assert.equal(normalized.bpm, 240, 'tempo stays inside the supported range');
  assert.equal(normalized.name, 'Brano');
  assert.equal(projectContentEnd(normalized), 2.5);
  assert.equal(normalizeProject(null), null);
});
