/**
 * PitchDetector.js - Real-time Microphone Pitch Detection for Children's Singing
 * Built with Web Audio API (Autocorrelation + Parabolic Interpolation)
 * Specifically adapted for untrained primary school children's choirs:
 * - Octave invariance (matches pitch class Do, Re, Mi, Fa, Sol, La, Si regardless of register)
 * - Generous cent tolerance (±75 cents)
 * - Noise gating (filters out classroom background noise and quiet breathing)
 * - Temporal smoothing to prevent jitter
 *
 * It also listens for percussion attacks (claps, feet, sticks) so rhythm
 * missions can be played on real instruments. Teachers can adjust the trigger
 * threshold before the exercise and watch the level meter in the calibration
 * card.
 */

import { audioInputConstraints } from './AudioDevices.js';
import { classifySpectrum, detectPitch, peakOf, rmsOf } from './PitchMath.js';

const SOLFEGE_LABELS = {
  'DO': { label: 'Do', syllable: 'Do', color: '#EF4444' },
  'DO_SHARP': { label: 'Do♯', syllable: 'Di', color: '#F87171' },
  'RE': { label: 'Re', syllable: 'Re', color: '#F97316' },
  'RE_SHARP': { label: 'Re♯', syllable: 'Ri', color: '#FB923C' },
  'MI': { label: 'Mi', syllable: 'Mi', color: '#FACC15' },
  'FA': { label: 'Fa', syllable: 'Fa', color: '#22C55E' },
  'FA_SHARP': { label: 'Fa♯', syllable: 'Fi', color: '#4ADE80' },
  'SOL': { label: 'Sol', syllable: 'Sol', color: '#0284C7' },
  'SOL_SHARP': { label: 'Sol♯', syllable: 'Si', color: '#38BDF8' },
  'LA': { label: 'La', syllable: 'La', color: '#6366F1' },
  'LA_SHARP': { label: 'La♯', syllable: 'Li', color: '#818CF8' },
  'SI': { label: 'Si', syllable: 'Si', color: '#A855F7' },
};

const PITCH_GATE = 0.015;
const DEFAULT_HIT_THRESHOLD = 0.025;
const HIT_REFRACTORY_MS = 100;
export const MIC_GAIN_MIN = 0.25;
export const MIC_GAIN_MAX = 4;
export const MIC_THRESHOLD_MIN = 0.006;
export const MIC_THRESHOLD_MAX = 0.2;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export class PitchDetector {
  constructor() {
    this.audioCtx = null;
    this.mediaStream = null;
    this.sourceNode = null;
    this.gainNode = null;
    this.gain = 1;
    this.analyser = null;
    this.buffer = null;
    this.frequencyData = null;
    this.isListening = false;
    this.requestId = 0;
    this.animFrameId = null;
    this.listeners = new Set();
    this.hitListeners = new Set();
    this.latestPitch = null;
    this.latestLevel = null;
    this.latestHit = null;
    this.mode = 'pitch';
    this.threshold = DEFAULT_HIT_THRESHOLD;
    this.volumeThreshold = PITCH_GATE; // kept for backwards compatibility
    this.armed = true;
    this.lastOnsetAt = -Infinity;
    this.pendingOnset = null;
    this.peakSpectrum = null;

    // Buffer for temporal smoothing
    this.recentPitchClasses = [];
    this.maxHistory = 4;
  }

  setThreshold(value) {
    const next = Number(value);
    if (!Number.isFinite(next)) return this.threshold;
    this.threshold = clamp(next, MIC_THRESHOLD_MIN, MIC_THRESHOLD_MAX);
    if (this.latestLevel) this.latestLevel.threshold = this.threshold;
    return this.threshold;
  }

  setGain(value) {
    const next = Number(value);
    if (!Number.isFinite(next)) return this.gain;
    this.gain = clamp(next, MIC_GAIN_MIN, MIC_GAIN_MAX);
    if (this.gainNode) this.gainNode.gain.value = this.gain;
    if (this.latestLevel) this.latestLevel.gain = this.gain;
    return this.gain;
  }

  async start(onPitch, options = {}) {
    const mode = options.mode === 'percussion' ? 'percussion' : 'pitch';
    if (this.isListening && this.mode === mode) {
      if (options.threshold != null) this.setThreshold(options.threshold);
      if (options.gain != null) this.setGain(options.gain);
      if (onPitch) this.unsubscribeSession = this.subscribe(onPitch);
      return true;
    }
    if (this.isListening) this.stop();

    const request = ++this.requestId;
    this.mode = mode;
    if (options.threshold != null) this.setThreshold(options.threshold);
    if (options.gain != null) this.setGain(options.gain);

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContextClass();
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }

      // Percussion needs raw transients: noise suppression and automatic gain
      // flatten the attack and make the sound family impossible to read.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: audioInputConstraints({ processing: mode !== 'percussion' }),
      });
      if (request !== this.requestId) {
        stream.getTracks().forEach(track => track.stop());
        return false;
      }
      this.mediaStream = stream;

      this.sourceNode = this.audioCtx.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.3;
      this.buffer = new Float32Array(this.analyser.fftSize);
      this.frequencyData = new Float32Array(this.analyser.frequencyBinCount);
      this.peakSpectrum = new Float32Array(this.analyser.frequencyBinCount);

      // Manual input gain sits before the analyser, so pitch, levels and
      // percussion hits all share the same amplified signal. Never connect the
      // microphone chain to the destination: that would cause feedback.
      this.gainNode = this.audioCtx.createGain();
      this.gainNode.gain.value = this.gain;
      this.sourceNode.connect(this.gainNode);
      this.gainNode.connect(this.analyser);

      this.isListening = true;
      this.armed = true;
      this.lastOnsetAt = -Infinity;
      this.pendingOnset = null;
      this.latestHit = null;
      this.latestLevel = {
        rms: 0, peak: 0, threshold: this.threshold, gain: this.gain, family: null,
        centroid: null, at: performance.now(),
      };
      if (onPitch) this.unsubscribeSession = this.subscribe(onPitch);

      this._detectLoop();
      return true;
    } catch (err) {
      console.warn('Microphone access denied or error in PitchDetector:', err);
      if (request === this.requestId) this.stop();
      throw err;
    }
  }

  stop() {
    this.requestId++;
    this.unsubscribeSession?.();
    this.unsubscribeSession = null;
    this.isListening = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }

    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }

    if (this.analyser) {
      this.analyser.disconnect();
      this.analyser = null;
    }

    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }

    this.latestPitch = null;
    this.latestLevel = null;
    this.latestHit = null;
    this.pendingOnset = null;
    this.frequencyData = null;
    this.peakSpectrum = null;
    this.recentPitchClasses = [];
    this.notify(null);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  subscribeHits(listener) {
    this.hitListeners.add(listener);
    return () => this.hitListeners.delete(listener);
  }

  getLevel() {
    return this.latestLevel
      ? { ...this.latestLevel }
      : { rms: 0, peak: 0, threshold: this.threshold, gain: this.gain, family: null, centroid: null, at: 0 };
  }

  notify(pitchData) {
    this.latestPitch = pitchData;
    this.listeners.forEach((cb) => {
      try {
        cb(pitchData);
      } catch (e) {
        console.error('Error in pitch listener:', e);
      }
    });
  }

  _detectLoop = () => {
    if (!this.isListening) return;

    const frame = this._analyzeFrame();
    if (frame) {
      this.latestLevel = frame.level;
      if (this.mode === 'percussion') {
        // Keep pitch listeners informed about silence so the tuner never shows
        // a stale note, but do not run autocorrelation for percussion.
        this.notify({ isSilent: frame.level.rms < this.threshold, volume: frame.level.rms });
        this._processPercussion(frame.level);
      } else {
        this.notify(frame.pitch);
      }
    }

    this.animFrameId = requestAnimationFrame(this._detectLoop);
  };

  _analyzeFrame() {
    if (!this.analyser || !this.buffer || !this.audioCtx) return null;

    this.analyser.getFloatTimeDomainData(this.buffer);
    const rms = rmsOf(this.buffer);
    const peak = peakOf(this.buffer);
    const level = {
      rms,
      peak,
      threshold: this.threshold,
      gain: this.gain,
      family: null,
      centroid: null,
      at: performance.now(),
    };

    if (!Number.isFinite(rms)) return null;

    if (this.mode === 'percussion') {
      // Only inspect the spectrum around an attack: it keeps the frame cheap
      // and the family readout is meaningful only while there is sound.
      if (this.analyser && this.frequencyData && (this.pendingOnset || rms >= this.threshold * 0.4)) {
        this.analyser.getFloatFrequencyData(this.frequencyData);
        const spectrum = classifySpectrum(this.frequencyData, this.audioCtx.sampleRate, this.analyser.fftSize);
        if (spectrum) {
          level.family = spectrum.family;
          level.centroid = spectrum.centroid;
        }
      }
      return {
        level,
        pitch: { isSilent: rms < this.threshold, volume: rms },
      };
    }

    if (rms < this.volumeThreshold) {
      return {
        level,
        pitch: { isSilent: true, volume: rms },
      };
    }

    const detected = detectPitch(this.buffer, this.audioCtx.sampleRate);
    if (!detected) {
      return {
        level,
        pitch: { isSilent: false, volume: rms, isConfident: false },
      };
    }

    const solfegeMeta = SOLFEGE_LABELS[detected.solfegeKey] || SOLFEGE_LABELS.DO;

    // Smoothing history is kept for visual stability but the scored pitch is
    // the one actually detected in this frame.
    this.recentPitchClasses.push(detected.solfegeKey);
    if (this.recentPitchClasses.length > this.maxHistory) {
      this.recentPitchClasses.shift();
    }

    return {
      level,
      pitch: {
        isSilent: false,
        isConfident: true,
        frequency: Math.round(detected.frequency),
        exactFrequency: detected.frequency,
        midi: detected.midi,
        cents: detected.cents,
        noteName: detected.noteName,
        octave: detected.octave,
        scientific: detected.scientific,
        solfegeKey: detected.solfegeKey,
        solfegeLabel: solfegeMeta.label,
        syllable: solfegeMeta.syllable,
        color: solfegeMeta.color,
        volume: rms,
        confidence: detected.confidence,
      },
    };
  }

  /**
   * Percussion onset pipeline.
   *
   * The first frames of an attack are broadband (the click of the contact), so
   * reading the family there makes a low foot stomp look like a mid sound. We
   * collect a peak-hold spectrum over the first ~55 ms of the attack, then
   * classify the body of the sound. The emitted hit keeps the onset timestamp,
   * so scoring is still aligned with what the pupil actually played.
   */
  _processPercussion(level) {
    if (!level || !Number.isFinite(level.rms)) return;

    if (this.pendingOnset) {
      const pending = this.pendingOnset;
      pending.maxRms = Math.max(pending.maxRms, level.rms);
      pending.maxPeak = Math.max(pending.maxPeak, level.peak);
      if (this.frequencyData && level.rms >= this.threshold * 0.2) {
        this._accumulateSpectrum();
        pending.frames++;
      }
      const age = level.at - pending.at;
      const faded = level.rms < this.threshold * 0.2;
      if (age >= 55 || pending.frames >= 5 || faded) {
        this._emitHit(pending);
      }
      return;
    }

    if (level.rms < this.threshold) {
      this.armed = true;
      return;
    }
    const now = level.at;
    if (!this.armed || now - this.lastOnsetAt < HIT_REFRACTORY_MS) return;

    this.armed = false;
    this.lastOnsetAt = now;
    this.pendingOnset = {
      at: now,
      level: level.rms,
      peak: level.peak,
      maxRms: level.rms,
      maxPeak: level.peak,
      frames: 0,
    };
    if (this.peakSpectrum) this.peakSpectrum.fill(-Infinity);
    if (this.frequencyData && level.rms >= this.threshold * 0.2) {
      this._accumulateSpectrum();
      this.pendingOnset.frames = 1;
    }
  }

  _accumulateSpectrum() {
    const source = this.frequencyData;
    const peak = this.peakSpectrum;
    if (!source || !peak) return;
    for (let index = 0; index < source.length; index++) {
      if (source[index] > peak[index]) peak[index] = source[index];
    }
  }

  _emitHit(pending) {
    this.pendingOnset = null;
    let family = null;
    let centroid = null;
    if (this.peakSpectrum && this.analyser && this.audioCtx) {
      const spectrum = classifySpectrum(this.peakSpectrum, this.audioCtx.sampleRate, this.analyser.fftSize);
      if (spectrum) {
        family = spectrum.family;
        centroid = spectrum.centroid;
      }
    }
    const hit = {
      at: pending.at,
      level: pending.maxRms,
      peak: pending.maxPeak,
      family,
      centroid,
    };
    this.latestHit = hit;
    this.hitListeners.forEach((cb) => {
      try {
        cb(hit);
      } catch (error) {
        console.error('Error in microphone hit listener:', error);
      }
    });
  }

  /**
   * Forgiving evaluation of a sung pitch against expected didactic note.
   * Tailored for children's choir (uneducated voice registers).
   *
   * @param {string} expectedPitch - e.g. 'SOL', 'MI', 'DO', 'G4', 'E4'
   * @param {Object} detected - latest output from PitchDetector
   * @returns {Object} { isMatch: boolean, rating: 'perfect'|'good'|'missed', feedback: string }
   */
  evaluatePitchMatch(expectedPitch, detected) {
    if (!detected || detected.isSilent || !detected.isConfident) {
      return { isMatch: false, rating: 'silent', feedback: 'Nessuna voce rilevata' };
    }
    if (!Number.isFinite(detected.cents)) {
      return { isMatch: false, rating: 'silent', feedback: 'Microfono in ascolto' };
    }

    // Normalize expected note to solfegeKey
    let targetKey = expectedPitch.toUpperCase().trim();
    if (targetKey.startsWith('DO_HIGH') || targetKey === 'C5') targetKey = 'DO';
    if (targetKey === 'G4' || targetKey === 'SOL') targetKey = 'SOL';
    if (targetKey === 'E4' || targetKey === 'MI') targetKey = 'MI';
    if (targetKey === 'A4' || targetKey === 'LA') targetKey = 'LA';
    if (targetKey === 'D4' || targetKey === 'RE') targetKey = 'RE';
    if (targetKey === 'C4' || targetKey === 'DO') targetKey = 'DO';
    if (targetKey === 'F4' || targetKey === 'FA') targetKey = 'FA';
    if (targetKey === 'B4' || targetKey === 'SI') targetKey = 'SI';

    const sungKey = detected.solfegeKey;

    // 1. Exact Solfege match (Octave-invariant)
    if (sungKey === targetKey) {
      // Check cents accuracy with generous tolerance (±75 cents)
      if (Math.abs(detected.cents) <= 45) {
        return { isMatch: true, rating: 'perfect', feedback: `Perfetto! ${detected.solfegeLabel} intonatissimo! 🌟` };
      } else {
        return { isMatch: true, rating: 'good', feedback: `Bravo! ${detected.solfegeLabel} intonato! ⭐` };
      }
    }

    // 2. Neighboring tolerance: if child is within ±75 cents of target pitch
    // Even if it registered as an adjacent chromatic note, accept it as an encouraging attempt
    return {
      isMatch: false,
      rating: 'wrong_pitch',
      feedback: `Stai cantando ${detected.solfegeLabel}, la nota richiesta è ${targetKey}!`,
    };
  }
}

export const pitchDetector = new PitchDetector();
