/**
 * IndexedDB persistence for the audio studio. Projects are small JSON
 * documents; audio is stored as WAV blobs with precomputed peaks so opening
 * a project does not require decoding every file.
 */
import { audioBufferToWav, computePeaks } from './audioFormat.js';
import { createProject, normalizeProject } from './AudioProject.js';
import { appendPerformance } from './PerformanceMixer.js';

import { personal } from '../Profile.js';
const DB_NAME = personal('ritmolab-audio-studio');
const DB_VERSION = 1;
const PROJECTS = 'projects';
const ASSETS = 'assets';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Archivio audio non disponibile in questo ambiente.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PROJECTS)) db.createObjectStore(PROJECTS, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(ASSETS)) db.createObjectStore(ASSETS, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error('Operazione annullata.'));
  });
}

function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `asset-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export class AudioProjectStore {
  async savePerformance(take, ctx) {
    const assets = [];
    for (const { buffer, name } of take.buffers(ctx)) {
      assets.push({ id: uid(), name, duration: buffer.duration, channels: 1, sampleRate: buffer.sampleRate,
        blob: audioBufferToWav(buffer), peaks: computePeaks([buffer.getChannelData(0)]),
        mime: 'audio/wav', createdAt: Date.now() });
    }
    if (!assets.length) return 0;
    const db = await openDb();
    // Clip, tracce e file devono essere salvati insieme, anche a quota quasi esaurita.
    const tx = db.transaction([PROJECTS, ASSETS], 'readwrite');
    const projects = tx.objectStore(PROJECTS);
    const read = projects.getAll();
    read.onsuccess = () => {
      const latest = read.result.sort((a, b) => b.updatedAt - a.updatedAt)[0];
      const project = latest || createProject({ name: 'Performance' });
      for (const asset of assets) tx.objectStore(ASSETS).add(asset);
      projects.put(appendPerformance(project, assets));
    };
    await transactionDone(tx);
    return assets.length;
  }

  async listProjects() {
    const db = await openDb();
    const store = db.transaction(PROJECTS, 'readonly').objectStore(PROJECTS);
    const items = await requestToPromise(store.getAll());
    return (items || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  async loadProject(id) {
    const db = await openDb();
    const store = db.transaction(PROJECTS, 'readonly').objectStore(PROJECTS);
    let item;
    if (id) {
      item = await requestToPromise(store.get(id));
    } else {
      const all = await requestToPromise(store.getAll());
      item = (all || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
    }
    return item ? normalizeProject(item) : null;
  }

  async loadOrCreateProject() {
    try {
      const existing = await this.loadProject();
      if (existing) return existing;
    } catch (error) {
      console.warn('Progetto audio non caricato:', error);
    }
    return createProject();
  }

  async saveProject(project) {
    const db = await openDb();
    const transaction = db.transaction(PROJECTS, 'readwrite');
    transaction.objectStore(PROJECTS).put({ ...project, updatedAt: Date.now() });
    await transactionDone(transaction);
    return project;
  }

  async deleteProject(id) {
    const db = await openDb();
    const transaction = db.transaction(PROJECTS, 'readwrite');
    transaction.objectStore(PROJECTS).delete(id);
    await transactionDone(transaction);
  }

  async saveAsset({ blob, name, duration, sampleRate, channels, peaks }) {
    const db = await openDb();
    const record = {
      id: uid(),
      blob,
      name: name || 'Audio',
      duration: Number(duration) || 0,
      sampleRate: Number(sampleRate) || 48000,
      channels: Number(channels) || 1,
      peaks: Array.isArray(peaks) ? peaks : [],
      mime: blob?.type || 'audio/wav',
      createdAt: Date.now(),
    };
    const transaction = db.transaction(ASSETS, 'readwrite');
    transaction.objectStore(ASSETS).put(record);
    await transactionDone(transaction);
    return record;
  }

  async saveAudioBuffer(audioBuffer, name) {
    const channels = [];
    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
      channels.push(audioBuffer.getChannelData(channel));
    }
    return this.saveAsset({
      blob: audioBufferToWav(audioBuffer),
      name,
      duration: audioBuffer.duration,
      sampleRate: audioBuffer.sampleRate,
      channels: audioBuffer.numberOfChannels,
      peaks: computePeaks(channels),
    });
  }

  async getAsset(id) {
    if (!id) return null;
    const db = await openDb();
    const store = db.transaction(ASSETS, 'readonly').objectStore(ASSETS);
    return (await requestToPromise(store.get(id))) || null;
  }

  async listAssets() {
    const db = await openDb();
    const store = db.transaction(ASSETS, 'readonly').objectStore(ASSETS);
    return (await requestToPromise(store.getAll())) || [];
  }

  async deleteAsset(id) {
    const db = await openDb();
    const transaction = db.transaction(ASSETS, 'readwrite');
    transaction.objectStore(ASSETS).delete(id);
    await transactionDone(transaction);
  }

  async pruneAssets(project) {
    const used = new Set(project.tracks.flatMap(track => track.clips.map(clip => clip.assetId)));
    const assets = await this.listAssets();
    await Promise.all(assets.filter(asset => !used.has(asset.id)).map(asset => this.deleteAsset(asset.id)));
  }

  async storageInfo() {
    if (!navigator.storage?.estimate) return null;
    try {
      return await navigator.storage.estimate();
    } catch {
      return null;
    }
  }
}

export const audioProjectStore = new AudioProjectStore();
