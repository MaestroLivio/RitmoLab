/**
 * PitchMath.js - pure signal helpers shared by the microphone detector and tests.
 *
 * The autocorrelation used to look one sample past the end of the buffer while
 * interpolating the period. That made every detected frequency NaN, so singers
 * were shown a (misleading) in-tune reading but no note could ever be scored.
 */

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const SOLFEGE_CLASSES = {
  C: 'DO', 'C#': 'DO_SHARP', D: 'RE', 'D#': 'RE_SHARP', E: 'MI', F: 'FA',
  'F#': 'FA_SHARP', G: 'SOL', 'G#': 'SOL_SHARP', A: 'LA', 'A#': 'LA_SHARP', B: 'SI',
};

export const NOTE_RANGE = { minHz: 80, maxHz: 1200 };

export function rmsOf(buffer) {
  let sum = 0;
  for (let i = 0; i < buffer.length; i++) sum += buffer[i] * buffer[i];
  return Math.sqrt(sum / Math.max(1, buffer.length));
}

export function peakOf(buffer) {
  let peak = 0;
  for (let i = 0; i < buffer.length; i++) peak = Math.max(peak, Math.abs(buffer[i]));
  return peak;
}

/**
 * Autocorrelation + parabolic interpolation.
 * Returns null when the buffer has no usable periodic content.
 */
export function detectPitch(buffer, sampleRate, options = {}) {
  const {
    minHz = NOTE_RANGE.minHz, maxHz = NOTE_RANGE.maxHz,
    minConfidence = 0.32,
  } = options;
  if (!buffer?.length || !Number.isFinite(sampleRate) || sampleRate <= 0) return null;

  const size = buffer.length;
  let energy = 0;
  for (let i = 0; i < size; i++) {
    const value = buffer[i];
    if (!Number.isFinite(value)) return null;
    energy += value * value;
  }
  if (energy <= 1e-9) return null;

  const minPeriod = Math.max(2, Math.floor(sampleRate / maxHz));
  const maxPeriod = Math.min(Math.floor(sampleRate / minHz), Math.floor(size / 2));
  if (maxPeriod <= minPeriod) return null;

  // Compare only local peaks, not the descending side of the zero-lag peak.
  // Normalize both overlapping windows so quiet and loud voices use the
  // same scale, including when a low note has few periods in the buffer.
  const searchStart = minPeriod;
  const correlations = new Float64Array(maxPeriod+2);
  let leftEnergy=energy, rightEnergy=energy;
  for(let i=0;i<searchStart-1;i++){
    leftEnergy-=buffer[size-1-i]**2;
    rightEnergy-=buffer[i]**2;
  }
  for(let period=searchStart-1;period<=maxPeriod+1;period++){
    let sum=0;
    const end=size-period;
    for(let i=0;i<end;i++)sum+=buffer[i]*buffer[i+period];
    if(leftEnergy>energy*.05 && rightEnergy>energy*.05)
      correlations[period]=sum/Math.sqrt(leftEnergy*rightEnergy);
    leftEnergy-=buffer[end-1]**2;
    rightEnergy-=buffer[period]**2;
  }
  let bestPeriod = -1;
  let bestCorrelation = -Infinity;
  for (let period = searchStart; period <= maxPeriod; period++) {
    const correlation=correlations[period];
    if(correlation<correlations[period-1]||correlation<correlations[period+1])continue;
    // Prefer the fundamental over almost identical peaks at its multiples.
    if (correlation > bestCorrelation+.015) {
      bestCorrelation = correlation;
      bestPeriod = period;
    }
  }
  if (bestPeriod < 0 || !Number.isFinite(bestCorrelation)) return null;

  const confidence = bestCorrelation;
  if (!Number.isFinite(confidence) || confidence < minConfidence) return null;

  let delta = 0;
  if (bestPeriod >= searchStart && bestPeriod <= maxPeriod) {
    const left=correlations[bestPeriod-1];
    const right=correlations[bestPeriod+1];
    const denominator = 2 * (left - 2 * bestCorrelation + right);
    if (Number.isFinite(denominator) && Math.abs(denominator) > 1e-9) {
      delta = (left - right) / denominator;
      if (!Number.isFinite(delta) || Math.abs(delta) > 1) delta = 0;
    }
  }

  const exactPeriod = bestPeriod + delta;
  if (!(exactPeriod > 0)) return null;
  const frequency = sampleRate / exactPeriod;
  if (!Number.isFinite(frequency) || frequency < minHz || frequency > maxHz) return null;

  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  if (!Number.isFinite(midiFloat)) return null;
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const noteName = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;

  return {
    frequency,
    confidence,
    midi,
    cents,
    noteName,
    octave,
    scientific: `${noteName}${octave}`,
    solfegeKey: SOLFEGE_CLASSES[noteName] || 'DO',
  };
}

/**
 * Rough low/mid/high family for microphone percussion hits.
 * `dbValues` is the array returned by AnalyserNode.getFloatFrequencyData().
 */
export function classifySpectrum(dbValues, sampleRate, fftSize) {
  if (!dbValues?.length || !Number.isFinite(sampleRate) || !Number.isFinite(fftSize)) return null;
  const binHz = sampleRate / fftSize;
  let peakDb = -Infinity;
  for (let index = 1; index < dbValues.length; index++) {
    const db = dbValues[index];
    if (Number.isFinite(db) && db > peakDb) peakDb = db;
  }
  if (!Number.isFinite(peakDb)) return null;
  // Ignore the noise floor: only bins within 32 dB of the loudest one carry
  // the timbre of the attack. Without this gate a quiet microphone floor
  // spreads energy across the spectrum and a low thump reads as "mid".
  const floorDb = peakDb - 32;
  let low = 0;
  let mid = 0;
  let high = 0;
  let total = 0;
  let weighted = 0;

  for (let index = 1; index < dbValues.length; index++) {
    const hz = index * binHz;
    if (hz < 50 || hz > 10000) continue;
    const db = dbValues[index];
    if (!Number.isFinite(db) || db < floorDb) continue;
    const amplitude = 10 ** (db / 20);
    if (!Number.isFinite(amplitude)) continue;
    total += amplitude;
    weighted += hz * amplitude;
    if (hz < 350) low += amplitude;
    else if (hz < 2500) mid += amplitude;
    else high += amplitude;
  }

  if (!(total > 0) || !Number.isFinite(weighted)) return null;
  const centroid = weighted / total;
  const highShare = high / total;
  const midShare = mid / total;
  let family;
  if (highShare >= 0.42 || centroid >= 2200) family = 'high';
  else if (centroid < 500 && highShare < 0.2) family = 'low';
  else family = 'mid';

  return {
    family,
    centroid: Math.round(centroid),
    lowShare: low / total,
    midShare,
    highShare,
  };
}
