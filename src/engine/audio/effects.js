/**
 * Built-in effect rack for the audio studio. The same chain is built for
 * real-time playback and for the offline mixdown, so what the class hears is
 * also what is exported.
 *
 * Native VST3/Audio Unit hosting is not possible in a browser/Electron
 * renderer without a separate native host. The studio therefore ships a
 * focused set of effects and exports stems for external DAW processing.
 */

export const EFFECT_DEFS = {
  eq: {
    label: 'Equalizzatore',
    short: 'EQ',
    description: 'Corregge gravi, medi e acuti.',
    params: {
      low: { label: 'Gravi', min: -12, max: 12, step: 0.5, unit: 'dB', default: 0 },
      mid: { label: 'Medi', min: -12, max: 12, step: 0.5, unit: 'dB', default: 0 },
      high: { label: 'Acuti', min: -12, max: 12, step: 0.5, unit: 'dB', default: 0 },
      midFreq: { label: 'Centro medi', min: 300, max: 5000, step: 50, unit: 'Hz', default: 1200 },
    },
  },
  compressor: {
    label: 'Compressore',
    short: 'COMP',
    description: 'Riduce i picchi e rende il livello più uniforme.',
    params: {
      threshold: { label: 'Soglia', min: -60, max: 0, step: 1, unit: 'dB', default: -24 },
      ratio: { label: 'Rapporto', min: 1, max: 20, step: 0.5, unit: ':1', default: 4 },
      attack: { label: 'Attacco', min: 0.003, max: 0.3, step: 0.001, unit: 's', default: 0.01 },
      release: { label: 'Rilascio', min: 0.05, max: 1, step: 0.01, unit: 's', default: 0.25 },
      makeup: { label: 'Recupero', min: 0, max: 18, step: 0.5, unit: 'dB', default: 3 },
    },
  },
  delay: {
    label: 'Eco / Delay',
    short: 'DLY',
    description: 'Ripete il suono con un ritardo regolabile.',
    params: {
      time: { label: 'Ritardo', min: 0.03, max: 1, step: 0.01, unit: 's', default: 0.28 },
      feedback: { label: 'Ripetizioni', min: 0, max: 0.9, step: 0.01, unit: '', default: 0.32 },
      mix: { label: 'Mix', min: 0, max: 1, step: 0.01, unit: '', default: 0.28 },
    },
  },
  reverb: {
    label: 'Riverbero',
    short: 'REV',
    description: 'Aggiunge lo spazio di una stanza o di una sala.',
    params: {
      decay: { label: 'Durata', min: 0.3, max: 5, step: 0.1, unit: 's', default: 1.6 },
      mix: { label: 'Mix', min: 0, max: 1, step: 0.01, unit: '', default: 0.24 },
    },
  },
  distortion: {
    label: 'Distorsione',
    short: 'DRV',
    description: 'Satura il segnale, utile per effetti ritmici.',
    params: {
      drive: { label: 'Drive', min: 1, max: 40, step: 0.5, unit: '', default: 6 },
      mix: { label: 'Mix', min: 0, max: 1, step: 0.01, unit: '', default: 0.3 },
    },
  },
  chorus: {
    label: 'Chorus',
    short: 'CHR',
    description: 'Muove leggermente l’intonazione per allargare il suono.',
    params: {
      rate: { label: 'Velocità', min: 0.1, max: 8, step: 0.1, unit: 'Hz', default: 1.1 },
      depth: { label: 'Profondità', min: 0.001, max: 0.02, step: 0.001, unit: 's', default: 0.006 },
      mix: { label: 'Mix', min: 0, max: 1, step: 0.01, unit: '', default: 0.3 },
    },
  },
  limiter: {
    label: 'Limitatore',
    short: 'LIM',
    description: 'Evita che il mix superi il livello massimo.',
    params: {
      threshold: { label: 'Soglia', min: -30, max: 0, step: 1, unit: 'dB', default: -3 },
      release: { label: 'Rilascio', min: 0.02, max: 0.5, step: 0.01, unit: 's', default: 0.12 },
    },
  },
};

function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `fx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function defaultEffectParams(type) {
  const definition = EFFECT_DEFS[type];
  if (!definition) return {};
  return Object.fromEntries(Object.entries(definition.params).map(([key, param]) => [key, param.default]));
}

export function createEffect(type) {
  if (!EFFECT_DEFS[type]) throw new Error(`Effetto sconosciuto: ${type}`);
  return {
    id: uid(),
    type,
    enabled: true,
    params: defaultEffectParams(type),
  };
}

function gainNode(ctx, value = 1) {
  const node = ctx.createGain();
  node.gain.value = value;
  return node;
}

function wetDry(ctx, mix) {
  const input = gainNode(ctx);
  const output = gainNode(ctx);
  const dry = gainNode(ctx, 1 - mix);
  const wet = gainNode(ctx, mix);
  input.connect(dry).connect(output);
  return { input, output, dry, wet };
}

function makeImpulse(ctx, decay) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * decay));
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      const fade = (1 - i / length) ** 2.4;
      data[i] = (Math.random() * 2 - 1) * fade;
    }
  }
  return buffer;
}

function distortionCurve(drive) {
  const samples = 1024;
  const curve = new Float32Array(samples);
  const amount = Math.max(1, drive);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  return curve;
}

function buildOne(ctx, effect, resources) {
  const params = { ...defaultEffectParams(effect.type), ...effect.params };
  if (effect.type === 'eq') {
    const input = gainNode(ctx);
    const output = gainNode(ctx);
    const low = ctx.createBiquadFilter();
    low.type = 'lowshelf';
    low.frequency.value = 240;
    low.gain.value = params.low;
    const mid = ctx.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = params.midFreq;
    mid.Q.value = 1;
    mid.gain.value = params.mid;
    const high = ctx.createBiquadFilter();
    high.type = 'highshelf';
    high.frequency.value = 4200;
    high.gain.value = params.high;
    input.connect(low).connect(mid).connect(high).connect(output);
    resources.push(input, output, low, mid, high);
    return { input, output };
  }

  if (effect.type === 'compressor' || effect.type === 'limiter') {
    const input = gainNode(ctx);
    const output = gainNode(ctx);
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = params.threshold;
    compressor.ratio.value = effect.type === 'limiter' ? 20 : params.ratio;
    compressor.attack.value = effect.type === 'limiter' ? 0.003 : params.attack;
    compressor.release.value = params.release;
    input.connect(compressor);
    if (effect.type === 'compressor' && params.makeup) {
      const makeup = gainNode(ctx, 10 ** (params.makeup / 20));
      compressor.connect(makeup).connect(output);
      resources.push(makeup);
    } else {
      compressor.connect(output);
    }
    resources.push(input, output, compressor);
    return { input, output };
  }

  if (effect.type === 'delay') {
    const { input, output, dry, wet } = wetDry(ctx, params.mix);
    const delay = ctx.createDelay(2);
    delay.delayTime.value = params.time;
    const feedback = gainNode(ctx, params.feedback);
    input.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(wet);
    resources.push(input, output, dry, wet, delay, feedback);
    return { input, output };
  }

  if (effect.type === 'reverb') {
    const { input, output, dry, wet } = wetDry(ctx, params.mix);
    const convolver = ctx.createConvolver();
    convolver.buffer = makeImpulse(ctx, params.decay);
    input.connect(convolver).connect(wet);
    resources.push(input, output, dry, wet, convolver);
    return { input, output };
  }

  if (effect.type === 'distortion') {
    const { input, output, dry, wet } = wetDry(ctx, params.mix);
    const shaper = ctx.createWaveShaper();
    shaper.curve = distortionCurve(params.drive);
    shaper.oversample = '2x';
    input.connect(shaper).connect(wet);
    resources.push(input, output, dry, wet, shaper);
    return { input, output };
  }

  if (effect.type === 'chorus') {
    const { input, output, dry, wet } = wetDry(ctx, params.mix);
    const delay = ctx.createDelay(0.05);
    delay.delayTime.value = 0.012;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = params.rate;
    const depth = gainNode(ctx, params.depth);
    lfo.connect(depth).connect(delay.delayTime);
    input.connect(delay).connect(wet);
    lfo.start();
    resources.push(input, output, dry, wet, delay, lfo, depth);
    return { input, output };
  }

  return { input: gainNode(ctx), output: gainNode(ctx) };
}

/**
 * Builds a serial effect chain. `destination` may be another node; the
 * returned `input` is where the track signal enters.
 */
export function buildEffectChain(ctx, effects = [], destination) {
  const resources = [];
  const input = gainNode(ctx);
  let tail = input;
  for (const effect of effects) {
    if (!effect || effect.enabled === false || !EFFECT_DEFS[effect.type]) continue;
    const built = buildOne(ctx, effect, resources);
    tail.connect(built.input);
    tail = built.output;
  }
  if (destination) tail.connect(destination);
  return {
    input,
    output: tail,
    dispose() {
      for (const node of resources) {
        try {
          if (typeof node.stop === 'function') node.stop();
        } catch {
          // Already stopped.
        }
        try { node.disconnect(); } catch {
          // Already disconnected.
        }
      }
      try { input.disconnect(); } catch {
        // Already disconnected.
      }
    },
  };
}

export function effectSummary(effect) {
  const definition = EFFECT_DEFS[effect?.type];
  if (!definition) return 'Effetto';
  return definition.short;
}
