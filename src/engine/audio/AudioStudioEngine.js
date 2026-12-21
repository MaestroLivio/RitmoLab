/**
 * AudioStudioEngine - real-time transport, multitrack recording, overdub and
 * offline mixdown for the RitmoLab audio studio.
 *
 * Recording uses a ScriptProcessor tap because it works in Chromium, Safari
 * and the Android WebView without shipping an AudioWorklet module. The tap is
 * only used for capture; playback and effects run on the native Web Audio
 * graph, so the exported mix matches what the class hears.
 */
import { settingsManager } from '../SettingsManager.js';
import { applySinkId, requestMicrophone } from '../AudioDevices.js';
import { barSeconds, clamp } from './audioFormat.js';
import { audibleTracks, projectContentEnd } from './AudioProject.js';
import { audioProjectStore } from './AudioProjectStore.js';
import { buildEffectChain } from './effects.js';

const CAPTURE_BUFFER = 4096;

export class AudioStudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.limiter = null;
    this.outputDeviceId = null;
    this.phase = 'idle';
    this.listeners = new Set();
    this.playback = null;
    this.recording = null;
    this.input = null;
    this.assetBuffers = new Map();
    this.run = 0;
    this.lastPosition = 0;
    settingsManager.subscribe(settings => {
      if (this.master) this.master.gain.value = Number(settings.masterVolume ?? 0.85);
      if (this.ctx && settings.audioOutputDeviceId !== this.outputDeviceId) {
        this.applyOutputDevice(settings.audioOutputDeviceId).catch(() => {});
      }
      if (this.input?.monitor) {
        this.input.monitor.gain.value = settings.audioMonitoring ? 0.7 : 0;
      }
    });
  }

  subscribe(callback) {
    this.listeners.add(callback);
    callback(this.snapshot());
    return () => this.listeners.delete(callback);
  }

  snapshot() {
    return {
      phase: this.phase,
      position: this.getPosition(),
      recordingTrackId: this.recording?.trackId || null,
      playing: this.phase === 'playing',
      recording: this.phase === 'recording' || this.phase === 'countin',
    };
  }

  emit() {
    const snapshot = this.snapshot();
    this.listeners.forEach(listener => {
      try { listener(snapshot); } catch (error) { console.error('Audio studio listener:', error); }
    });
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) throw new Error('Web Audio non disponibile in questo ambiente.');
    const hint = settingsManager.get('audioLatencyMode') || 'interactive';
    try {
      this.ctx = new Context({ latencyHint: hint });
    } catch {
      this.ctx = new Context();
    }
    this.master = this.ctx.createGain();
    this.master.gain.value = Number(settingsManager.get('masterVolume') ?? 0.85);
    this.limiter = this.ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -2;
    this.limiter.knee.value = 0;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.003;
    this.limiter.release.value = 0.15;
    this.master.connect(this.limiter).connect(this.ctx.destination);
    this.applyOutputDevice(settingsManager.get('audioOutputDeviceId')).catch(() => {});
    return this.ctx;
  }

  async resume() {
    const context = this.ensureContext();
    if (context.state === 'suspended') await context.resume();
    return context;
  }

  async applyOutputDevice(deviceId = settingsManager.get('audioOutputDeviceId')) {
    const context = this.ensureContext();
    const target = deviceId || '';
    if (target === (this.outputDeviceId || '')) return { supported: Boolean(context.setSinkId), applied: true };
    const result = await applySinkId(context, target);
    if (result.applied) this.outputDeviceId = target;
    return result;
  }

  getPosition() {
    if (!this.ctx) return this.lastPosition;
    if (this.recording) {
      if (this.ctx.currentTime < this.recording.recordStartCtx) return this.recording.from;
      return Math.max(0, this.recording.from + (this.ctx.currentTime - this.recording.recordStartCtx));
    }
    if (this.playback) {
      return Math.max(0, this.playback.from + (this.ctx.currentTime - this.playback.startCtx));
    }
    return this.lastPosition;
  }

  setPosition(position) {
    if (this.phase === 'idle') this.lastPosition = Math.max(0, Number(position) || 0);
  }

  async getAudioBuffer(assetId) {
    if (!assetId) return null;
    if (this.assetBuffers.has(assetId)) return this.assetBuffers.get(assetId);
    const record = await audioProjectStore.getAsset(assetId);
    if (!record?.blob) throw new Error('Audio del clip non trovato.');
    const context = this.ensureContext();
    const buffer = await context.decodeAudioData(await record.blob.arrayBuffer());
    this.assetBuffers.set(assetId, buffer);
    return buffer;
  }

  async preloadProject(project) {
    const ids = [...new Set(project.tracks.flatMap(track => track.clips.map(clip => clip.assetId)))];
    const entries = await Promise.all(ids.map(async id => {
      try {
        return [id, await this.getAudioBuffer(id)];
      } catch (error) {
        console.warn('Audio del clip non disponibile:', id, error);
        return [id, null];
      }
    }));
    return new Map(entries.filter(([, buffer]) => buffer));
  }

  scheduleClick(ctx, destination, when, accent = false) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = accent ? 1760 : 1175;
    const level = accent ? 0.2 : 0.11;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.065);
    oscillator.connect(gain).connect(destination);
    oscillator.start(when);
    oscillator.stop(when + 0.075);
    oscillator.onended = () => {
      try { oscillator.disconnect(); gain.disconnect(); } catch { /* already closed */ }
    };
    return oscillator;
  }

  scheduleMetronome(ctx, destination, project, from, end, startCtx, sources) {
    const { beats, unit } = project.timeSignature;
    const beatLength = (60 / Math.max(30, project.bpm)) * (4 / unit);
    if (beatLength <= 0) return;
    let index = Math.max(0, Math.ceil((from - 0.0001) / beatLength));
    for (let beat = index * beatLength; beat < end + 0.0001; beat += beatLength, index++) {
      const when = startCtx + Math.max(0, beat - from);
      if (when < ctx.currentTime - 0.02) continue;
      sources.push(this.scheduleClick(ctx, destination, when, index % beats === 0));
    }
  }

  scheduleCountIn(ctx, destination, project, startCtx, bars, sources) {
    if (bars <= 0) return;
    const { beats, unit } = project.timeSignature;
    const beatLength = (60 / Math.max(30, project.bpm)) * (4 / unit);
    const count = bars * beats;
    for (let index = 0; index < count; index++) {
      sources.push(this.scheduleClick(ctx, destination, startCtx + index * beatLength, index % beats === 0));
    }
  }

  envelopeAt(clip, elapsed) {
    if (clip.fadeIn > 0 && elapsed < clip.fadeIn) return clamp(elapsed / clip.fadeIn, 0, 1);
    if (clip.fadeOut > 0 && elapsed > clip.duration - clip.fadeOut) {
      return clamp((clip.duration - elapsed) / clip.fadeOut, 0, 1);
    }
    return 1;
  }

  scheduleFade(param, clip, elapsed, when, baseGain) {
    const gain = clamp(Number(baseGain) || 0, 0, 4);
    const remaining = Math.max(0, clip.duration - elapsed);
    param.setValueAtTime(clamp(gain * this.envelopeAt(clip, elapsed), 0, 4), when);
    const fadeInRemaining = clip.fadeIn - elapsed;
    if (fadeInRemaining > 0.001) {
      param.linearRampToValueAtTime(gain, when + Math.min(fadeInRemaining, remaining));
    }
    if (clip.fadeOut > 0.001 && remaining > 0.01) {
      const fadeStart = Math.max(0, remaining - clip.fadeOut);
      if (fadeStart > 0.001) param.setValueAtTime(gain, when + fadeStart);
      param.linearRampToValueAtTime(0, when + remaining);
    }
  }

  /**
   * Schedules every audible clip on the destination. Used identically by the
   * real-time transport, the recording overdub and the offline renderer.
   */
  setTrackGain(id, value) {
    const node = (this.playback ?? this.recording)?.nodes.find(item => item.trackId === id);
    if (node) node.gain.setTargetAtTime(value, node.context.currentTime, .01);
    if (this.playback) {
      const { project } = this.playback;
      this.playback.project = { ...project, tracks: project.tracks.map(t => t.id === id ? { ...t, gain: value } : t) };
    }
  }

  scheduleProject(ctx, destination, project, buffers, {
    startCtx, from, sources, chains, nodes, onlyTrackId = null,
  }) {
    const tracks = onlyTrackId
      ? project.tracks.filter(track => track.id === onlyTrackId)
      : audibleTracks(project);
    for (const track of tracks) {
      const trackGain = ctx.createGain();
      trackGain.trackId = track.id;
      trackGain.gain.value = clamp(Number(track.gain) || 0, 0, 4);
      let pan = trackGain;
      if (typeof ctx.createStereoPanner === 'function') {
        pan = ctx.createStereoPanner();
        pan.pan.value = clamp(Number(track.pan) || 0, -1, 1);
        trackGain.connect(pan);
        nodes.push(pan);
      }
      const chain = buildEffectChain(ctx, track.effects || [], destination);
      pan.connect(chain.input);
      chains.push(chain);
      nodes.push(trackGain);

      for (const clip of track.clips) {
        const buffer = buffers.get(clip.assetId);
        if (!buffer) continue;
        if (clip.start + clip.duration <= from + 0.005) continue;
        const elapsed = Math.max(0, from - clip.start);
        if (elapsed >= clip.duration) continue;
        const when = startCtx + Math.max(0, clip.start - from);
        const offset = clip.offset + elapsed;
        if (offset >= buffer.duration - 0.005) continue;
        const remaining = Math.min(clip.duration - elapsed, buffer.duration - offset);
        if (remaining <= 0.01) continue;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const clipGain = ctx.createGain();
        this.scheduleFade(clipGain.gain, clip, elapsed, when, clip.gain);
        source.connect(clipGain).connect(trackGain);
        source.start(when, offset, remaining);
        source.stop(when + remaining + 0.02);
        sources.push(source);
        nodes.push(clipGain);
        source.onended = () => {
          try { source.disconnect(); clipGain.disconnect(); } catch { /* context closed */ }
        };
      }
    }
  }

  stopNodes(sources, chains, nodes) {
    for (const source of sources || []) {
      try { source.stop(); } catch { /* already stopped */ }
      try { source.disconnect(); } catch { /* already disconnected */ }
    }
    for (const chain of chains || []) {
      try { chain.dispose(); } catch { /* already disposed */ }
    }
    for (const node of nodes || []) {
      try { node.disconnect(); } catch { /* already disconnected */ }
    }
  }

  stopPlayback({ silent = false } = {}) {
    const playback = this.playback;
    const position = playback && this.ctx
      ? Math.max(0, playback.from + (this.ctx.currentTime - playback.startCtx))
      : this.lastPosition;
    this.playback = null;
    if (playback) {
      clearInterval(playback.timer);
      this.stopNodes(playback.sources, playback.chains, playback.nodes);
    }
    this.lastPosition = position;
    if (this.phase === 'playing') this.phase = 'idle';
    if (!silent) this.emit();
  }

  async play(project, { from = 0, loop = false, metronome = true } = {}) {
    this.stopPlayback({ silent: true });
    if (this.recording) await this.stopRecording();
    const run = ++this.run;
    const ctx = await this.resume();
    const buffers = await this.preloadProject(project);
    if (run !== this.run) return false;

    const { beats, unit } = project.timeSignature;
    const beatLength = (60 / Math.max(30, project.bpm)) * (4 / unit);
    const contentEnd = projectContentEnd(project);
    const defaultEnd = barSeconds(project.bpm, beats, unit) * 2;
    const end = Math.max(contentEnd, from + defaultEnd);
    const startCtx = ctx.currentTime + 0.08;
    const sources = [];
    const chains = [];
    const nodes = [];
    this.scheduleProject(ctx, this.master, project, buffers, {
      startCtx, from, sources, chains, nodes,
    });
    if (metronome) this.scheduleMetronome(ctx, this.master, project, from, end, startCtx, sources);

    this.phase = 'playing';
    this.playback = {
      run, project, from, startCtx, end: Math.max(end, from + 0.1), loop, metronome,
      sources, chains, nodes, buffers, timer: null,
    };
    this.lastPosition = from;
    this.playback.timer = setInterval(() => this.transportTick(), 30);
    this.emit();
    return true;
  }

  transportTick() {
    const playback = this.playback;
    if (!playback) return;
    const position = playback.from + (this.ctx.currentTime - playback.startCtx);
    if (position >= playback.end) {
      if (playback.loop) {
        const callback = playback.onLoop;
        const project = playback.project;
        const buffers = playback.buffers;
        const loopFrom = 0;
        this.stopNodes(playback.sources, playback.chains, playback.nodes);
        clearInterval(playback.timer);
        const startCtx = this.ctx.currentTime + 0.04;
        const sources = [];
        const chains = [];
        const nodes = [];
        this.scheduleProject(this.ctx, this.master, project, buffers, {
          startCtx, from: loopFrom, sources, chains, nodes,
        });
        const end = Math.max(projectContentEnd(project), barSeconds(project.bpm,
          project.timeSignature.beats, project.timeSignature.unit) * 2);
        if (playback.metronome) {
          this.scheduleMetronome(this.ctx, this.master, project, loopFrom, end, startCtx, sources);
        }
        this.playback = {
          ...playback, startCtx, from: loopFrom, end, sources, chains, nodes, timer: null,
        };
        this.playback.timer = setInterval(() => this.transportTick(), 30);
        callback?.();
      } else {
        const callback = playback.onEnd;
        this.lastPosition = playback.end;
        this.stopPlayback({ silent: true });
        this.phase = 'idle';
        this.emit();
        callback?.();
      }
      return;
    }
    this.emit();
  }

  setLoop(loop) {
    if (this.playback) this.playback.loop = Boolean(loop);
  }

  setMetronome(enabled) {
    if (this.playback) this.playback.metronome = Boolean(enabled);
  }

  async startInput() {
    const ctx = await this.resume();
    this.stopInput();
    const stream = await requestMicrophone({ processing: false });
    const track = stream.getAudioTracks()[0];
    if (!track) {
      stream.getTracks().forEach(item => item.stop());
      throw new Error('Il microfono non ha fornito alcun canale audio.');
    }
    const settings = track.getSettings?.() || {};
    const channelCount = clamp(Number(settings.channelCount) || 1, 1, 2);
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.25;
    const monitor = ctx.createGain();
    monitor.gain.value = settingsManager.get('audioMonitoring') ? 0.7 : 0;
    source.connect(analyser);
    source.connect(monitor).connect(this.master);
    const processor = ctx.createScriptProcessor(CAPTURE_BUFFER, channelCount, channelCount);
    const silent = ctx.createGain();
    silent.gain.value = 0;
    processor.onaudioprocess = event => this.capture(event);
    source.connect(processor);
    processor.connect(silent).connect(ctx.destination);
    this.input = {
      stream, source, analyser, monitor, processor, silent, channelCount,
      levelBuffer: new Float32Array(analyser.fftSize),
    };
    return stream;
  }

  stopInput() {
    const input = this.input;
    this.input = null;
    if (!input) return;
    input.processor.onaudioprocess = null;
    for (const node of [input.source, input.analyser, input.monitor, input.processor, input.silent]) {
      try { node.disconnect(); } catch { /* disconnected */ }
    }
    input.stream.getTracks().forEach(track => track.stop());
  }

  getInputLevel() {
    const input = this.input;
    if (!input?.analyser) return { rms: 0, peak: 0 };
    input.analyser.getFloatTimeDomainData(input.levelBuffer);
    let sum = 0;
    let peak = 0;
    for (const value of input.levelBuffer) {
      sum += value * value;
      peak = Math.max(peak, Math.abs(value));
    }
    return { rms: Math.sqrt(sum / input.levelBuffer.length), peak };
  }

  capture(event) {
    if (!this.recording || !this.ctx) return;
    const recording = this.recording;
    const buffer = event.inputBuffer;
    const frames = buffer.length;
    if (!recording.captureStartCtx) {
      recording.captureStartCtx = this.ctx.currentTime - frames / this.ctx.sampleRate;
    }
    for (let channel = 0; channel < recording.channelCount; channel++) {
      const source = buffer.getChannelData(Math.min(channel, buffer.numberOfChannels - 1));
      recording.chunks[channel].push(new Float32Array(source));
    }
    recording.capturedSamples += frames;
  }

  async startRecording(project, {
    trackId, from = 0, countInBars = 1, metronome = true,
  } = {}) {
    this.stopPlayback({ silent: true });
    if (this.recording) await this.stopRecording();
    const run = ++this.run;
    const ctx = await this.resume();
    try {
      await this.startInput();
    } catch (error) {
      if (run === this.run) this.phase = 'idle';
      this.emit();
      throw error;
    }
    if (run !== this.run) {
      this.stopInput();
      return { started: false };
    }
    const buffers = await this.preloadProject(project);
    if (run !== this.run) {
      this.stopInput();
      return { started: false };
    }

    const { beats, unit } = project.timeSignature;
    const beatLength = (60 / Math.max(30, project.bpm)) * (4 / unit);
    const barLength = beatLength * beats;
    const countInSec = Math.max(0, countInBars) * barLength;
    const startCtx = ctx.currentTime + 0.12;
    const recordStartCtx = startCtx + countInSec;
    const sources = [];
    const chains = [];
    const nodes = [];

    this.scheduleProject(ctx, this.master, project, buffers, {
      startCtx: recordStartCtx, from, sources, chains, nodes,
    });
    this.scheduleCountIn(ctx, this.master, project, startCtx, countInBars, sources);

    const channelCount = this.input?.channelCount || 1;
    this.recording = {
      run, trackId, from, startCtx, recordStartCtx, countInSec, metronome,
      sources, chains, nodes, chunks: Array.from({ length: channelCount }, () => []),
      channelCount, capturedSamples: 0, captureStartCtx: null,
      sampleRate: ctx.sampleRate, phase: countInSec > 0 ? 'countin' : 'recording',
      click: {
        beatLength, beats,
        nextIndex: Math.max(0, Math.ceil(from / beatLength - 0.0001)),
        horizon: from + 30 * 60,
      },
    };
    this.phase = this.recording.phase;
    this.recording.timer = setInterval(() => this.recordingTick(), 30);
    this.recording.phaseTimer = setTimeout(() => {
      if (!this.recording || this.recording.run !== run) return;
      this.recording.phase = 'recording';
      if (this.phase === 'countin') this.phase = 'recording';
      this.emit();
    }, Math.max(0, (recordStartCtx - ctx.currentTime) * 1000));
    this.emit();
    return { started: true, countInSec };
  }

  scheduleRecordingClicks(recording) {
    if (!recording?.metronome || !recording.click || !this.ctx) return;
    const { beatLength, beats, nextIndex } = recording.click;
    const lookAhead = this.ctx.currentTime + 0.25;
    let index = nextIndex;
    while (index * beatLength < recording.click.horizon) {
      const when = recording.recordStartCtx + (index * beatLength - recording.from);
      if (when > lookAhead) break;
      if (when >= this.ctx.currentTime - 0.02) {
        recording.sources.push(this.scheduleClick(
          this.ctx, this.master, when, index % beats === 0,
        ));
      }
      index++;
    }
    recording.click.nextIndex = index;
  }

  recordingTick() {
    const recording = this.recording;
    if (!recording || !this.ctx) return;
    if (recording.phase === 'countin' && this.ctx.currentTime >= recording.recordStartCtx - 0.01) {
      recording.phase = 'recording';
      this.phase = 'recording';
    }
    if (recording.phase === 'recording') this.scheduleRecordingClicks(recording);
    this.emit();
  }

  async stopRecording() {
    const recording = this.recording;
    if (!recording) return null;
    const stopCtx = this.ctx?.currentTime ?? recording.recordStartCtx;
    this.run++;
    this.recording = null;
    clearInterval(recording.timer);
    clearTimeout(recording.phaseTimer);
    this.stopNodes(recording.sources, recording.chains, recording.nodes);
    this.stopInput();
    this.phase = 'idle';
    this.emit();

    if (recording.phase !== 'recording' || stopCtx < recording.recordStartCtx) return null;

    const sampleRate = recording.sampleRate || this.ctx.sampleRate;
    const captured = recording.chunks[0]?.reduce((total, chunk) => total + chunk.length, 0) || 0;
    if (captured < 64) return null;
    const latencySec = clamp(Number(settingsManager.get('audioLatencyCompMs') ?? 35) / 1000, 0, 0.25);
    const captureStart = recording.captureStartCtx ?? recording.recordStartCtx;
    const skip = Math.max(0, Math.round((recording.recordStartCtx - captureStart + latencySec) * sampleRate));
    const intended = Math.max(0, stopCtx - recording.recordStartCtx - latencySec);
    const available = Math.max(0, captured - skip);
    const length = Math.max(0, Math.min(available, intended > 0.02 ? Math.round(intended * sampleRate) : available));
    if (length < 64) return null;

    const context = this.ensureContext();
    const buffer = context.createBuffer(recording.channelCount, length, sampleRate);
    for (let channel = 0; channel < recording.channelCount; channel++) {
      const target = buffer.getChannelData(channel);
      let read = 0;
      let write = 0;
      for (const chunk of recording.chunks[channel] || []) {
        if (read + chunk.length <= skip) {
          read += chunk.length;
          continue;
        }
        const from = Math.max(0, skip - read);
        const count = Math.min(chunk.length - from, target.length - write);
        if (count > 0) {
          target.set(chunk.subarray(from, from + count), write);
          write += count;
        }
        read += chunk.length;
        if (write >= target.length) break;
      }
    }

    return this.saveTake({buffer,trackId:recording.trackId,start:recording.from,duration:length/sampleRate,
      name:`Registrazione ${new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}`});
  }

  async saveTake(take) {
    try {
      const asset=await audioProjectStore.saveAudioBuffer(take.buffer,take.name);
      this.assetBuffers.set(asset.id,take.buffer);
      return {...take,asset};
    } catch (cause) {
      throw Object.assign(new Error(cause.message),{take,cause});
    }
  }

  async stop() {
    if (this.recording) return this.stopRecording();
    this.stopPlayback();
    return null;
  }

  async renderProject(project) {
    const context = await this.resume();
    const buffers = await this.preloadProject(project);
    const duration = Math.max(
      projectContentEnd(project),
      barSeconds(project.bpm, project.timeSignature.beats, project.timeSignature.unit) * 2,
    );
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Offline) throw new Error('Il rendering offline non è supportato da questo browser.');
    const offline = new Offline(2, Math.ceil((duration + 1.2) * context.sampleRate), context.sampleRate);
    const master = offline.createGain();
    master.gain.value = Number(settingsManager.get('masterVolume') ?? 0.85);
    const limiter = offline.createDynamicsCompressor();
    limiter.threshold.value = -2;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.15;
    master.connect(limiter).connect(offline.destination);
    this.scheduleProject(offline, master, project, buffers, {
      startCtx: 0, from: 0, sources: [], chains: [], nodes: [],
    });
    return offline.startRendering();
  }

  async renderStems(project) {
    const context = await this.resume();
    const buffers = await this.preloadProject(project);
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Offline) throw new Error('Il rendering offline non è supportato da questo browser.');
    const duration = Math.max(
      projectContentEnd(project),
      barSeconds(project.bpm, project.timeSignature.beats, project.timeSignature.unit) * 2,
    );
    const stems = [];
    for (const track of project.tracks) {
      const offline = new Offline(2, Math.ceil((duration + 1.2) * context.sampleRate), context.sampleRate);
      const master = offline.createGain();
      master.gain.value = Number(settingsManager.get('masterVolume') ?? 0.85);
      const limiter = offline.createDynamicsCompressor();
      limiter.threshold.value = -2;
      limiter.ratio.value = 20;
      master.connect(limiter).connect(offline.destination);
      this.scheduleProject(offline, master, project, buffers, {
        startCtx: 0, from: 0, sources: [], chains: [], nodes: [], onlyTrackId: track.id,
      });
      stems.push({ track, buffer: await offline.startRendering() });
    }
    return stems;
  }

  async importFile(file) {
    if (!file) throw new Error('Nessun file scelto.');
    await this.resume();
    const buffer = await this.ctx.decodeAudioData(await file.arrayBuffer());
    const name = String(file.name || 'Audio').replace(/\.[^.]+$/, '') || 'Audio';
    const asset = await audioProjectStore.saveAudioBuffer(buffer, name);
    this.assetBuffers.set(asset.id, buffer);
    return { asset, buffer };
  }

  async importBlob(blob, name = 'Registrazione') {
    if (!blob) throw new Error('Registrazione vuota.');
    await this.resume();
    const buffer = await this.ctx.decodeAudioData(await blob.arrayBuffer());
    const asset = await audioProjectStore.saveAudioBuffer(buffer, name);
    this.assetBuffers.set(asset.id, buffer);
    return { asset, buffer };
  }

  async close() {
    this.run++;
    if (this.recording) {
      const recording = this.recording;
      this.recording = null;
      clearInterval(recording.timer);
      clearTimeout(recording.phaseTimer);
      this.stopNodes(recording.sources, recording.chains, recording.nodes);
    }
    this.stopPlayback({ silent: true });
    this.stopInput();
    this.phase = 'idle';
    if (this.ctx) {
      const context = this.ctx;
      this.ctx = null;
      this.master = null;
      this.limiter = null;
      try { await context.close(); } catch { /* already closed */ }
    }
    this.assetBuffers.clear();
    this.emit();
  }
}

export const audioStudioEngine = new AudioStudioEngine();
