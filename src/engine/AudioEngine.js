import { settingsManager } from './SettingsManager.js';
import { channelId } from './ScoreMixer.js';
import { PerformanceMixer } from './audio/PerformanceMixer.js';
import { applySinkId } from './AudioDevices.js';
import { backingHarmony, createTimeline, toMidi } from './Transport.js';

export const SOLFEGE_MAP = Object.fromEntries([
  ['DO', 'C4', 'Do', '#EF4444', '✊'], ['RE', 'D4', 'Re', '#F97316', '✋'],
  ['MI', 'E4', 'Mi', '#FBBF24', '🫱'], ['FA', 'F4', 'Fa', '#10B981', '👎'],
  ['SOL', 'G4', 'Sol', '#3B82F6', '👋'], ['LA', 'A4', 'La', '#6366F1', '🤏'],
  ['SI', 'B4', 'Si', '#EC4899', '☝️'], ['DO_HIGH', 'C5', 'Do²', '#EF4444', '✊'],
  ['RE_HIGH', 'D5', 'Re²', '#F97316', '✋'], ['MI_HIGH', 'E5', 'Mi²', '#FBBF24', '🫱'],
  ['FA_HIGH', 'F5', 'Fa²', '#10B981', '👎'],
].map(([key, note, label, color, handSign]) => [key, { note, label, color, handSign, syllable: label.replace('²', '') }]));

export const NOTE_FREQUENCIES = Object.fromEntries([3, 4, 5].flatMap(octave =>
  [...'CDEFGAB'].map(letter => {
    const name = `${letter}${octave}`;
    return [name, 440 * 2 ** ((toMidi(name) - 69) / 12)];
  })));

const DRUMS = ['clap', 'chest', 'thighs', 'feet', 'snap', 'claves', 'tambourine',
  'triangle', 'cymbals', 'tick', 'accent', 'kick', 'hat', 'shh'];
const ALIASES = { mani: 'clap', petto: 'chest', cosce: 'thighs', piedi: 'feet', dita: 'snap',
  legnetti: 'claves', tamburello: 'tambourine', triangolo: 'triangle', piatti: 'cymbals', nacchere: 'tick' };
const ROOTS = {
  choir: [55, 60, 64, 67],
  xylophone: [55, 60, 64, 67, 72, 77], glockenspiel: [55, 60, 64, 67, 72, 77],
  flute: [55, 60, 64, 67, 72, 77], piano: [48, 55, 60, 67, 72], bass: [43, 48, 55],
};
export const MELODIC_INSTRUMENTS = {
  xylophone: 'Xilofono Orff', glockenspiel: 'Glockenspiel',
  flute: 'Flauto dolce', piano: 'Pianoforte', bass: 'Basso',
};
const sampleNames = [...DRUMS, ...Object.entries(ROOTS).flatMap(([name, roots]) => roots.map(root => `${name}-${root}`))];

export class AudioEngine {
  ctx = null;
  bpm = 90;
  buffers = new Map();
  voices = new Set();
  liveKeys = new Map();
  liveTails = new Set();
  run = 0;
  timer = null;
  frame = null;

  init() {
    if (this.ctx) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    const latencyHint = settingsManager.get('audioLatencyMode') || 'interactive';
    try {
      this.ctx = new Context({ latencyHint });
    } catch {
      this.ctx = new Context();
    }
    this.master = this.ctx.createGain();
    this.performanceMixer = new PerformanceMixer(this.master);
    this.compressor = this.ctx.createDynamicsCompressor();
    this.#volume(settingsManager.getAll());
    settingsManager.subscribe(settings => {
      this.#volume(settings);
      this.performanceMixer.update(settings.instrumentLevels);
      if (settings.audioOutputDeviceId !== this.outputDeviceId) {
        this.applyOutputDevice(settings.audioOutputDeviceId).catch(error => {
          console.warn('Uscita audio non applicata:', error);
        });
      }
    });
    this.master.connect(this.compressor).connect(this.ctx.destination);
    this.applyOutputDevice(settingsManager.get('audioOutputDeviceId')).catch(error => {
      console.warn('Uscita audio non applicata:', error);
    });
  }

  /**
   * Routes the main app audio to the chosen output. The web app keeps working
   * when the browser does not implement AudioContext.setSinkId.
   */
  async applyOutputDevice(deviceId = settingsManager.get('audioOutputDeviceId')) {
    this.init();
    const target = deviceId || '';
    if (target === (this.outputDeviceId || '')) return { supported: Boolean(this.ctx?.setSinkId), applied: true };
    const result = await applySinkId(this.ctx, target);
    this.outputDeviceId = result.applied ? target : this.outputDeviceId;
    return result;
  }

  #volume(settings) {
    this.master.gain.setTargetAtTime(Number(settings.masterVolume ?? 0.85), this.ctx.currentTime, 0.015);
  }

  async prepare() {
    this.init();
    const resume = this.ctx.state === 'running' ? null : this.ctx.resume();
    this.loading ??= Promise.all(sampleNames.map(async name => {
      const response = await fetch(`${import.meta.env.BASE_URL}samples/${name}.mp3`);
      if (!response.ok) throw new Error(`Campione mancante: ${name}`);
      const buffer = await this.ctx.decodeAudioData(await response.arrayBuffer());
      this.buffers.set(name, buffer);
    })).catch(error => {
      this.loading = null;
      throw error;
    });
    await Promise.all([resume, this.loading]);
  }

  setBpm(bpm) { this.bpm = Math.max(40, Math.min(240, bpm)); }
  // Map event/render timestamps to the audio being heard, not the buffer
  // currently being rendered. Both count-in and judgement use this mapping.
  audibleTime(now = performance.now()) {
    if (!this.ctx) return 0;
    const current = this.ctx.currentTime;
    const stamp = this.ctx.getOutputTimestamp?.();
    if (stamp?.performanceTime > 0 && this.ctx.state === 'running') {
      const output = stamp.contextTime + (now - stamp.performanceTime) / 1000;
      // Some iOS builds report a stalled contextTime while the audio device
      // keeps playing: that would freeze the whole practice clock. Trust the
      // output timestamp only while it tracks the audio clock.
      if (Math.abs(output - current) < 0.5) return output;
    }
    return current;
  }

  #sample(name, time, { rate = 1, volume = 0.6, duration = Infinity, live = false, output } = {}) {
    const buffer = this.buffers.get(name);
    if (!buffer) {
      if (time == null) {
        const run = this.run;
        this.prepare().then(() => {
          if (run === this.run) this.#sample(name, null, { rate, volume, duration });
        }).catch(console.error);
      }
      return;
    }
    if (time == null && this.ctx.state !== 'running') this.ctx.resume().catch(console.error);
    const t = Math.max(time ?? this.ctx.currentTime, this.ctx.currentTime);
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    // Sustain the steady portion of a wind note. Match rising zero crossings
    // so the loop never repeats the breath attack or jumps in amplitude.
    if (live && name.startsWith('flute-') && buffer.duration > .6) {
      const data=buffer.getChannelData(0);
      const crossing=fraction=>{
        let i=Math.floor(data.length*fraction);
        while(i<data.length && !(data[i-1]<=0 && data[i]>0))i++;
        return i/buffer.sampleRate;
      };
      source.loopStart=crossing(.28);
      source.loopEnd=crossing(.62);
      source.loop=source.loopEnd>source.loopStart && source.loopEnd<buffer.duration;
    }
    const length = source.loop ? Infinity : Math.min(buffer.duration / rate, duration + 0.065);
    const release = Math.min(live ? .24 : .065, length / 3);
    gain.gain.setValueAtTime(volume, t);
    if (!source.loop) {
      gain.gain.setValueAtTime(volume, t + length - release);
      gain.gain.linearRampToValueAtTime(0, t + length);
    }
    source.connect(gain).connect(output ?? this.performanceMixer.buses.get(name.split('-')[0]) ?? this.master);
    if (!live) this.voices.add(source);
    source.onended = () => {
      this.voices.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(t);
    if (!source.loop) source.stop(t + length);
    return { source, gain: gain.gain, end: t + length };
  }

  #midi(instrument, midi, duration, time, volume, live = false, output) {
    if (!Number.isFinite(midi) || midi < 0 || midi > 127) return;
    const roots = ROOTS[instrument];
    const root = roots.reduce((a, b) => Math.abs(a - midi) <= Math.abs(b - midi) ? a : b);
    return this.#sample(`${instrument}-${root}`, time, { rate: 2 ** ((midi - root) / 12), duration, volume, live, output });
  }

  playSoundByName(name, time = null, volume = 0.58, output) {
    const key = String(name).toLowerCase();
    this.#sample(ALIASES[key] || (DRUMS.includes(key) ? key : 'clap'), time, { volume, output });
  }

  playNote(pitch, duration = 0.5, time = null, accidental = 0, volume = 0.66, instrument = this.selectedInstrument()) {
    this.#midi(instrument, toMidi(pitch, accidental), duration, time ?? null, volume);
  }

  playPitch(midi, duration, time, volume, instrument) {
    this.#midi(instrument, midi, duration, time, volume);
  }

  selectedInstrument() {
    const instrument = settingsManager.get('melodicInstrument');
    return Object.hasOwn(ROOTS, instrument) ? instrument : 'xylophone';
  }

  #strings(midi, volume, instrument) {
    const ctx = this.ctx;
    const start = ctx.currentTime;
    const output = this.performanceMixer.buses.get(instrument) ?? this.master;
    const filter = ctx.createBiquadFilter();
    const hz = 440 * 2 ** ((midi - 69) / 12);
    filter.frequency.value = Math.min(ctx.sampleRate / 2, 650 + hz * 2);
    filter.Q.value = .45;
    filter.connect(output);
    let remaining = 2;
    return [-5,5].map(cents => {
      const source = ctx.createOscillator(), gain = ctx.createGain();
      source.type = 'sawtooth';
      source.frequency.value = hz;
      source.detune.value = cents;
      gain.gain.setValueAtTime(0,start);
      gain.gain.setTargetAtTime(volume * .065,start,.095);
      source.connect(gain).connect(filter);
      source.onended = () => {
        source.disconnect(); gain.disconnect();
        if (!--remaining) filter.disconnect();
      };
      source.start(start);
      return {source, gain:gain.gain, end:Infinity, strings:true};
    });
  }

  playMidiKey({ type, key, midiNote, velocity, instrument=this.selectedInstrument() }) {
    this.releaseMidiKey(key);
    if (type === 'off') return;
    const keypress = {voices:[]};
    this.liveKeys.set(key, keypress);
    const sound = () => {
      if (this.liveKeys.get(key) !== keypress) return;
      const level = Math.sqrt(velocity) * .75;
      const sample = this.#midi(instrument, midiNote, Infinity, this.ctx.currentTime, level, true);
      if (sample) keypress.voices.push(sample);
      const strings = settingsManager.get('midiStrings') / 100;
      if (strings > 0) keypress.voices.push(...this.#strings(midiNote, level * strings, instrument));
    };
    if (this.ctx?.state === 'running' && ROOTS[instrument].every(root=>this.buffers.has(`${instrument}-${root}`))) sound();
    else this.prepare().then(sound).catch(error => {
      if (this.liveKeys.get(key) === keypress) this.liveKeys.delete(key);
      console.warn('Audio MIDI non disponibile:', error);
    });
  }

  releaseMidiKey(key, immediate = false) {
    const press = this.liveKeys.get(key);
    this.liveKeys.delete(key);
    if (!press) return;
    const sustain = settingsManager.get('midiSustain') / 100;
    for (const voice of press.voices) {
      this.#fadeLive(voice, immediate ? .04 : (voice.strings ? .58 : .32) + sustain * 2.8);
    }
  }

  #fadeLive(voice, duration) {
    const now = this.ctx.currentTime;
    if (now >= voice.end) return;
    const release = Math.min(voice.end, now + duration);
    if (voice.gain.cancelAndHoldAtTime) voice.gain.cancelAndHoldAtTime(now);
    else {
      const held=voice.gain.value;
      voice.gain.cancelScheduledValues(now);
      voice.gain.setValueAtTime(held, now);
    }
    voice.gain.setTargetAtTime(0, now, (release-now)/6);
    voice.source.stop(release);
    voice.end = release;
    if (!this.liveTails.has(voice)) {
      this.liveTails.add(voice);
      const cleanup = voice.source.onended;
      voice.source.onended = () => { this.liveTails.delete(voice); cleanup(); };
    }
  }

  releaseMidiKeys() {
    for (const voice of this.liveTails) this.#fadeLive(voice, .04);
    for (const key of this.liveKeys.keys()) this.releaseMidiKey(key, true);
  }

  playReferencePitch(pitch = 'DO', duration = 2.5, time = null, accidental = 0) {
    this.#midi('flute', toMidi(pitch, accidental), duration, time, 0.56);
  }

  playMetronome(beat = 1, time = null) {
    const accent = beat === 1;
    const gain = Number(settingsManager.get('metronomeVolume') ?? 0.7);
    this.#sample(accent ? 'accent' : 'tick', time, { volume: gain * (accent ? 0.52 : 0.36),
      output: this.performanceMixer?.buses.get('metronome') });
  }

  playSuccessFanfare() {
    const run = this.run;
    this.prepare().then(() => {
      if (run !== this.run) return;
      const t = this.ctx.currentTime;
      [60, 64, 67, 72].forEach((pitch, i) => this.#midi('glockenspiel', pitch, 0.35, t + i * 0.105, 0.45));
    }).catch(console.error);
  }

  playFeedbackSound(rating) {
    if (rating === 'missed') this.playSoundByName('chest', null, 0.25);
    else this.#midi('glockenspiel', rating === 'perfect' ? 72 : 67, 0.15, null, 0.17);
  }

  async startScorePlayback(score, onProgress, onEnd, onError = console.error) {
    this.stopPlayback();
    const run = this.run;
    try {
      await this.prepare();
    } catch (error) {
      if (run === this.run) { onError(error); onEnd?.(); }
      return null;
    }
    if (run !== this.run) return null;

    const total = Math.max(1, score.totalSteps || 16);
    const timeline = createTimeline(this.ctx.currentTime + 0.09, score.bpm || this.bpm,
      score.timeSignature, score.countIn);
    const { timeAt, pulseSteps, barSteps, stepSeconds, countSteps } = timeline;
    const notesAt = new Map();
    this.mixer = score.mixer;
    for (const track of score.tracks || []) {
      for (const note of track.notes || []) {
        if (note.isRest) continue;
        const position = note.midiTiming?.step ?? note.step;
        if (position < 0 || position >= total) continue;
        const step = Math.floor(position);
        if (!notesAt.has(step)) notesAt.set(step, []);
        const sound = note.pitch ? undefined : note.sound || track.defaultSound;
        const instrument = ['voce1', 'voce2'].includes(track.layerId) ? track.layerId
          : sound ? ALIASES[sound] || sound : note.instrument || this.selectedInstrument();
        const bus = this.performanceMixer.buses.get(instrument);
        const output = score.mixer?.output(channelId(track.layerId, sound), bus ?? this.master) ?? bus;
        notesAt.get(step).push({ ...note, position, sound, output });
      }
    }
    const harmony = score.backing === 'melody' ? backingHarmony(score.melody || [], barSteps, total) : [];
    const changes = new Map((score.chords || []).map(chord => [chord.step, chord.midi]));
    let activeChord = null;
    let next = -countSteps;
    let emittedAt = 0;

    // Emits the current musical position to the UI. Called by both the audio
    // scheduler timer and the animation frame: if one of them stalls the other
    // keeps the score moving and the exercise ending on time.
    const emit = now => {
      if (run !== this.run) return false;
      emittedAt = now;
      const time = this.audibleTime(now);
      const position = timeline.positionAt(time);
      const step = Math.max(0, score.loop ? position % total : Math.min(total, position));
      score.mixer?.follow?.(step+(score.concertOffset??0), timeline.countAt(time));
      onProgress?.({
        step: Math.floor(step), position: step, totalSteps: total,
        measureBeat: Math.floor((step % barSteps) / pulseSteps) + 1,
        beatProgress: (step % pulseSteps) / pulseSteps,
        fractionOfMeasure: (step % barSteps) / barSteps,
        count: timeline.countAt(time), elapsedMs: position * stepSeconds * 1000,
      });
      if (run !== this.run) return false;
      if (!score.loop && time >= timeAt(total) + (score.endPadding ?? 0.15)) {
        this.stopPlayback();
        onEnd?.();
        return false;
      }
      return true;
    };

    const schedule = () => {
      if (run !== this.run) return;
      const now = this.ctx.currentTime;
      while ((score.loop || next < total) && timeAt(next) < now + 0.13) {
        const time = timeAt(next);
        const step = next < 0 ? next : next % total;
        next++;
        // Don't bunch up overdue sounds after a long renderer stall.
        if (time < now - stepSeconds - 0.035) continue;
        const barStep = (step % barSteps + barSteps) % barSteps;
        const onTime = time >= now - 0.035;
        if (onTime && (step < 0 || score.playMetronome) && barStep % pulseSteps === 0) {
          this.playMetronome(barStep / pulseSteps + 1, time);
        }
        if (step < 0) {
          if (onTime && step === -countSteps && score.reference) {
            this.playReferencePitch(score.reference.referencePitch || score.reference.pitch, countSteps * stepSeconds * 0.52, time,
              score.reference.accidental || 0);
          }
          continue;
        }
        if (step === 0) activeChord = null;
        if (changes.has(step)) activeChord = changes.get(step);
        if (onTime && score.backing && changes.size && (changes.has(step) || barStep % pulseSteps === 0)) {
          let span = pulseSteps - barStep % pulseSteps;
          for (let i=1;i<span;i++) if (changes.has(step+i)) span=i;
          const duration = span * stepSeconds * 0.75;
          activeChord?.forEach(pitch => this.#midi('piano', pitch, duration, time, 0.13));
        } else if (onTime && score.backing === 'rhythm' && !changes.size) {
          const pulse = Math.floor(barStep / pulseSteps);
          if (barStep % pulseSteps === 0) this.playSoundByName(pulse % 2 ? 'thighs' : 'kick', time, 0.29);
          if (barStep % pulseSteps === pulseSteps / 2) this.playSoundByName('hat', time, 0.21);
        } else if (onTime && score.backing === 'melody' && !changes.size && barStep % pulseSteps === 0) {
          const chord = harmony[Math.floor(step / barSteps)];
          if (chord) {
            const duration = pulseSteps * stepSeconds * 0.82;
            if (barStep === 0) this.#midi('bass', chord[0], duration, time, 0.23);
            chord.slice(1).forEach((pitch, i) => this.#midi('piano', pitch, duration, time + i * 0.014, 0.19));
          }
        }
        for (const note of notesAt.get(step) || []) {
          const attack = time + (note.position - step) * stepSeconds;
          if (attack < now - .035) continue;
          const velocity = note.velocity == null ? null : Math.max(1, Math.min(127, note.velocity)) / 127;
          const duration = Math.min(note.midiTiming?.duration ?? (note.duration || 4), total - note.position) * stepSeconds;
          if (note.pitch && note.instrument && ROOTS[note.instrument]) {
            this.#midi(note.instrument, toMidi(note.pitch, note.accidental || 0), duration, attack, velocity ?? 0.66, false, note.output);
          } else if (note.pitch) {
            this.#midi(this.selectedInstrument(), toMidi(note.pitch, note.accidental || 0), duration, attack, velocity ?? 0.66, false, note.output);
          } else if (note.sound) this.playSoundByName(note.sound, attack, velocity ?? 0.58, note.output);
        }
      }
      // Keep the visual clock alive when requestAnimationFrame is throttled (iOS
      // can suspend it while the audio scheduler keeps running).
      if (performance.now() - emittedAt > 90) emit(performance.now());
      if (run === this.run) this.timer = setTimeout(schedule, 20);
    };

    const update = now => {
      if (!emit(now)) return;
      this.frame = requestAnimationFrame(update);
    };
    schedule();
    this.frame = requestAnimationFrame(update);
    return timeline;
  }

  stopPlayback() {
    this.run++;
    clearTimeout(this.timer);
    if (this.frame != null) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.voices.forEach(source => source.stop());
    this.voices.clear();
    this.mixer?.disconnect();
    this.mixer = null;
  }
}

export const audioEngine = new AudioEngine();
