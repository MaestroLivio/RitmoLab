/**
 * Small, dependency-free audio helpers shared by the multitrack studio,
 * the waveform view and the WAV exporter. Kept pure where possible so the
 * format and peak maths can be tested without a browser.
 */

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function formatClock(seconds, withCentiseconds = true) {
  const safe = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const cents = Math.floor((safe % 1) * 100);
  return `${minutes}:${String(secs).padStart(2, '0')}${withCentiseconds ? `.${String(cents).padStart(2, '0')}` : ''}`;
}

export function formatDuration(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  if (safe < 60) return `${safe.toFixed(1)} s`;
  return formatClock(safe, false);
}

/** Snaps a time to the nearest subdivision of a beat. */
export function snapSeconds(seconds, bpm, subdivision = 1) {
  const step = (60 / Math.max(30, bpm)) / Math.max(1, subdivision);
  return Math.round(seconds / step) * step;
}

export function barSeconds(bpm, beats = 4, unit = 4) {
  return (60 / Math.max(30, bpm)) * (4 / unit) * Math.max(1, beats);
}

/**
 * Computes min/max peak pairs from one or more float channels. The result is
 * compact enough to store in IndexedDB next to the audio asset.
 */
export function computePeaks(channels, buckets = 2400) {
  const list = (channels || []).filter(Boolean);
  if (!list.length) return [];
  const length = Math.max(...list.map(channel => channel.length));
  if (!length) return [];
  const count = Math.max(1, Math.min(buckets, length));
  const peaks = new Array(count);
  const bucketSize = length / count;
  for (let i = 0; i < count; i++) {
    const start = Math.floor(i * bucketSize);
    const end = Math.max(start + 1, Math.min(length, Math.floor((i + 1) * bucketSize)));
    let min = 1;
    let max = -1;
    for (let s = start; s < end; s++) {
      let value = 0;
      for (const channel of list) {
        if (s < channel.length) value = Math.max(value, Math.abs(channel[s]));
      }
      if (value < min) min = value;
      if (value > max) max = value;
    }
    // Store as unsigned magnitudes: the waveform view mirrors them around
    // the centre line, which is enough for an editor and halves the data.
    peaks[i] = Math.round(Math.min(1, max) * 1000) / 1000;
  }
  return peaks;
}

/**
 * Encodes planar Float32 channels as a PCM WAV Blob.
 * Supports 16 and 24 bit integer PCM; the studio uses 16 bit for size.
 */
export function encodeWav({ channels, sampleRate = 48000, bitDepth = 16 }) {
  const list = (channels || []).filter(Boolean);
  if (!list.length) throw new Error('Nessun canale audio da esportare.');
  const channelCount = list.length;
  const frameCount = Math.max(...list.map(channel => channel.length));
  const bytesPerSample = bitDepth === 24 ? 3 : 2;
  const blockAlign = channelCount * bytesPerSample;
  const dataSize = frameCount * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset, text) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, channelCount, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  const max = (1 << (bitDepth - 1)) - 1;
  const min = -(1 << (bitDepth - 1));
  for (let frame = 0; frame < frameCount; frame++) {
    for (let channel = 0; channel < channelCount; channel++) {
      const source = list[channel];
      const raw = source && frame < source.length ? source[frame] : 0;
      const value = clamp(Number.isFinite(raw) ? raw : 0, -1, 1);
      if (bitDepth === 24) {
        const sample = Math.round(value < 0 ? value * -min : value * max);
        view.setUint8(offset, sample & 0xff);
        view.setUint8(offset + 1, (sample >> 8) & 0xff);
        view.setUint8(offset + 2, (sample >> 16) & 0xff);
        offset += 3;
      } else {
        const sample = Math.round(value < 0 ? value * -min : value * max);
        view.setInt16(offset, sample, true);
        offset += 2;
      }
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function audioBufferToWav(audioBuffer, bitDepth = 16) {
  const channels = [];
  for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
    channels.push(audioBuffer.getChannelData(channel));
  }
  return encodeWav({ channels, sampleRate: audioBuffer.sampleRate, bitDepth });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function safeFilename(name, fallback = 'ritmolab-audio') {
  const base = String(name || fallback).trim().replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}._-]+/gu, '').slice(0, 80);
  return base || fallback;
}

export function dbToGain(db) {
  return 10 ** ((Number(db) || 0) / 20);
}

export function gainToDb(gain) {
  return 20 * Math.log10(Math.max(0.00001, Number(gain) || 0.00001));
}
