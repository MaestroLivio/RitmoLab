import { requestMicrophone } from '../AudioDevices.js';
import { settingsManager } from '../SettingsManager.js';
import { addClip, addTrack, createClip, createTrack, TRACK_COLORS, projectContentEnd } from './AudioProject.js';

export const channelNames = {
  voce1: 'Voce 1', voce2: 'Voce 2', choir: 'Coro', xylophone: 'Xilofono', piano: 'Pianoforte',
  flute: 'Flauto', glockenspiel: 'Glockenspiel', bass: 'Basso', kick: 'Tamburo', claves: 'Legnetti',
  triangle: 'Triangolo', tambourine: 'Tamburello', cymbals: 'Piatti', tick: 'Nacchere', hat: 'Hi-hat',
  clap: 'Mani', feet: 'Piedi', thighs: 'Cosce', snap: 'Dita', chest: 'Petto', shh: 'Shh',
  accent: 'Accento', metronome: 'Metronomo',
};

export function appendPerformance(project, assets) {
  const start = projectContentEnd(project);
  for (const asset of assets) {
    const track = createTrack({ name: asset.name, color: TRACK_COLORS[project.tracks.length % TRACK_COLORS.length] });
    const clip = createClip({ start, name: asset.name, assetId: asset.id, duration: asset.duration });
    project = addClip(addTrack(project, track), track.id, clip);
  }
  return project;
}

// Un unico blocco audio per tutti gli ingressi: anche le parti che entrano
// dopo molte battute hanno la stessa origine temporale. Non duplicare i silenzi.
export class PerformanceTake {
  channels = new Map();
  frames = 0;
  bytes = 0;

  capture(buffer, ids) {
    for (const [index, id] of ids.entries()) {
      const samples = buffer.getChannelData(index);
      if (!samples.some(value => Math.abs(value) > 0.00001)) continue;
      if (!this.channels.has(id)) this.channels.set(id, []);
      this.channels.get(id).push({ offset: this.frames, samples: samples.slice() });
      this.bytes += samples.byteLength;
    }
    this.frames += buffer.length;
  }

  *buffers(ctx) {
    for (const [id, blocks] of this.channels) {
      const buffer = ctx.createBuffer(1, this.frames, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (const block of blocks) data.set(block.samples, block.offset);
      yield { buffer, name: channelNames[id] ?? 'Microfono' };
    }
  }
}

export class PerformanceMixer {
  buses = new Map();

  constructor(master) {
    this.ctx = master.context;
    for (const id of Object.keys(channelNames)) {
      const node = this.ctx.createGain();
      node.connect(master);
      this.buses.set(id, node);
    }
    this.update(settingsManager.get('instrumentLevels'));
  }

  update(levels = {}) {
    for (const [id, node] of this.buses) {
      const value = Number.isFinite(levels[id]) ? Math.min(1, Math.max(0, levels[id])) : 1;
      node.gain.setTargetAtTime(value, this.ctx.currentTime, .01);
    }
  }

  async start(microphone, onLimit) {
    const ctx = this.ctx;
    const take = new PerformanceTake();
    this.take = take;
    try {
      const sources = new Map(this.buses);
      if (microphone) {
        this.stream = await requestMicrophone({ processing: false });
        sources.set('mic', ctx.createMediaStreamSource(this.stream));
      }
      const ids = [...sources.keys()];
      this.merger = ctx.createChannelMerger(ids.length);
      this.processor = ctx.createScriptProcessor(2048, ids.length, 1);
      ids.forEach((id, i) => sources.get(id).connect(this.merger, 0, i));
      this.processor.onaudioprocess = ({ inputBuffer }) => {
        take.capture(inputBuffer, ids);
        if (take.bytes >= 128 * 1024 * 1024 || take.frames >= ctx.sampleRate * 600) onLimit();
      };
      // L'uscita del processore resta vuota: niente raddoppio o ritorno microfonico.
      this.merger.connect(this.processor).connect(ctx.destination);
    } catch (error) {
      this.stop();
      throw error;
    }
  }

  stop() {
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = null;
    if (this.processor) {
      this.processor.onaudioprocess = null;
      this.processor.disconnect();
    }
    if (this.merger) {
      for (const node of this.buses.values()) {
        try { node.disconnect(this.merger); } catch { /* avvio incompleto */ }
      }
      this.merger.disconnect();
    }
    this.processor = this.merger = null;
    const take = this.take;
    this.take = null;
    return take;
  }
}
