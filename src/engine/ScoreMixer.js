// Le due voci condividono il campione di coro, ma hanno canali distinti.
// Ogni gesto e strumento ritmico ha il proprio rigo e il proprio canale.
export function channelId(layerId, sound) {
  return sound ? `${layerId}:${sound}` : layerId;
}

export class ScoreMixer {
  muted = new Set();
  outputs = new Map();

  output(id, master) {
    if (!this.outputs.has(id)) {
      const node = master.context.createGain();
      node.gain.value = this.muted.has(id) ? 0 : 1;
      node.connect(master);
      this.outputs.set(id, node);
    }
    return this.outputs.get(id);
  }

  setMuted(id, muted) {
    if (muted) this.muted.add(id);
    else this.muted.delete(id);
    const node = this.outputs.get(id);
    if (node) node.gain.setTargetAtTime(muted ? 0 : 1, node.context.currentTime, 0.008);
  }

  disconnect() {
    for (const node of this.outputs.values()) node.disconnect();
    this.outputs.clear();
  }
}

export function withMixer(score) {
  return { ...score, mixer: new ScoreMixer() };
}
