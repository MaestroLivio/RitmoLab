/**
 * Immutable project model for the multitrack audio studio.
 *
 * A project contains audio tracks; every track owns clips that reference an
 * asset in IndexedDB. Editing operations return a new project so undo/redo is
 * a simple snapshot stack, and the same model can be rendered offline.
 */
import { barSeconds } from './audioFormat.js';
import { createEffect } from './effects.js';

export const TRACK_COLORS = ['#7c3aed', '#0ea5e9', '#14b8a6', '#f59e0b', '#ec4899', '#84cc16', '#6366f1', '#ef4444'];
export const MIN_CLIP_SECONDS = 0.05;

function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function createProject({ name = 'Il mio progetto', bpm = 96, beats = 4, unit = 4 } = {}) {
  const now = Date.now();
  return {
    version: 1,
    id: uid('project'),
    name,
    bpm,
    timeSignature: { beats, unit },
    tracks: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function createTrack({ name, color, kind = 'audio' } = {}) {
  return {
    id: uid('track'),
    name: name || 'Traccia audio',
    color: color || TRACK_COLORS[0],
    kind,
    gain: 1,
    pan: 0,
    muted: false,
    solo: false,
    armed: false,
    effects: [],
    clips: [],
  };
}

export function createClip({
  assetId, name = 'Registrazione', start = 0, offset = 0, duration = 1,
  sourceDuration = duration, gain = 1, fadeIn = 0, fadeOut = 0,
} = {}) {
  const safeDuration = Math.max(MIN_CLIP_SECONDS, Number(duration) || MIN_CLIP_SECONDS);
  return {
    id: uid('clip'),
    assetId,
    name,
    start: Math.max(0, Number(start) || 0),
    offset: Math.max(0, Number(offset) || 0),
    duration: safeDuration,
    sourceDuration: Math.max(safeDuration, Number(sourceDuration) || safeDuration),
    gain: clamp(Number(gain) || 0, 0, 4),
    fadeIn: clamp(Number(fadeIn) || 0, 0, safeDuration / 2),
    fadeOut: clamp(Number(fadeOut) || 0, 0, safeDuration / 2),
  };
}

function touch(project, tracks) {
  return { ...project, tracks, updatedAt: Date.now() };
}

export function mapTrack(project, trackId, mapper) {
  return touch(project, project.tracks.map(track => (track.id === trackId ? mapper(track) : track)));
}

export function findClip(project, clipId) {
  for (let trackIndex = 0; trackIndex < project.tracks.length; trackIndex++) {
    const track = project.tracks[trackIndex];
    const clipIndex = track.clips.findIndex(clip => clip.id === clipId);
    if (clipIndex >= 0) return { track, clip: track.clips[clipIndex], trackIndex, clipIndex };
  }
  return null;
}

export function addTrack(project, track = createTrack()) {
  const number = project.tracks.length + 1;
  const next = {
    ...track,
    name: track.name || `Traccia ${number}`,
    color: track.color || TRACK_COLORS[(number - 1) % TRACK_COLORS.length],
  };
  return touch(project, [...project.tracks, next]);
}

export function removeTrack(project, trackId) {
  return touch(project, project.tracks.filter(track => track.id !== trackId));
}

export function updateTrack(project, trackId, patch) {
  return mapTrack(project, trackId, track => ({ ...track, ...patch }));
}

export function setArmedTrack(project, trackId, armed = true) {
  return touch(project, project.tracks.map(track => ({
    ...track,
    armed: track.id === trackId ? armed : false,
  })));
}

export function addClip(project, trackId, clip) {
  return mapTrack(project, trackId, track => ({ ...track, clips: [...track.clips, clip] }));
}

export function updateClip(project, clipId, patch) {
  const found = findClip(project, clipId);
  if (!found) return project;
  return mapTrack(project, found.track.id, track => ({
    ...track,
    clips: track.clips.map(clip => (clip.id === clipId ? { ...clip, ...patch } : clip)),
  }));
}

export function moveClip(project, clipId, { trackId, start }) {
  const found = findClip(project, clipId);
  if (!found) return project;
  const targetId = trackId || found.track.id;
  const clip = { ...found.clip, start: Math.max(0, Number(start) || 0) };
  if (targetId === found.track.id) {
    return mapTrack(project, targetId, track => ({
      ...track,
      clips: track.clips.map(item => (item.id === clipId ? clip : item)),
    }));
  }
  const without = project.tracks.map(track => (
    track.id === found.track.id
      ? { ...track, clips: track.clips.filter(item => item.id !== clipId) }
      : track
  ));
  const withClip = without.map(track => (
    track.id === targetId ? { ...track, clips: [...track.clips, clip] } : track
  ));
  return touch(project, withClip);
}

export function trimClip(project, clipId, edge, seconds) {
  const found = findClip(project, clipId);
  if (!found) return project;
  const clip = found.clip;
  const min = Math.min(MIN_CLIP_SECONDS, clip.duration);
  if (edge === 'start') {
    // A clip can only reveal audio that exists before its current offset.
    const floor = Math.max(0, clip.start - clip.offset);
    const nextStart = clamp(Number(seconds) || 0, floor, clip.start + clip.duration - min);
    const delta = nextStart - clip.start;
    const next = {
      ...clip,
      start: nextStart,
      offset: Math.max(0, clip.offset + delta),
      duration: Math.max(min, clip.duration - delta),
    };
    next.fadeIn = clamp(clip.fadeIn, 0, next.duration);
    next.fadeOut = clamp(clip.fadeOut, 0, next.duration);
    return updateClip(project, clipId, next);
  }
  const sourceLimit = Math.max(min, (clip.sourceDuration ?? clip.duration) - clip.offset);
  const nextDuration = clamp(Number(seconds) || 0, min, sourceLimit);
  return updateClip(project, clipId, {
    duration: nextDuration,
    fadeIn: clamp(clip.fadeIn, 0, nextDuration),
    fadeOut: clamp(clip.fadeOut, 0, nextDuration),
  });
}

export function setClipFade(project, clipId, edge, seconds) {
  const found = findClip(project, clipId);
  if (!found) return project;
  const clip = found.clip;
  // The two fades may meet but must never overlap.
  const limit = edge === 'out'
    ? Math.max(0, clip.duration - clip.fadeIn)
    : Math.max(0, clip.duration - clip.fadeOut);
  const value = clamp(Number(seconds) || 0, 0, limit);
  return updateClip(project, clipId, edge === 'out' ? { fadeOut: value } : { fadeIn: value });
}

export function splitClip(project, clipId, at, bpm = project.bpm) {
  const found = findClip(project, clipId);
  if (!found) return project;
  const clip = found.clip;
  const point = clamp(Number(at) || 0, clip.start + MIN_CLIP_SECONDS, clip.start + clip.duration - MIN_CLIP_SECONDS);
  if (point <= clip.start + MIN_CLIP_SECONDS || point >= clip.start + clip.duration - MIN_CLIP_SECONDS) {
    return project;
  }
  const firstDuration = point - clip.start;
  const secondDuration = clip.duration - firstDuration;
  const first = {
    ...clip,
    duration: firstDuration,
    fadeIn: clamp(clip.fadeIn, 0, firstDuration / 2),
    fadeOut: 0,
  };
  const second = {
    ...clip,
    id: uid('clip'),
    name: `${clip.name} (parte 2)`,
    start: point,
    offset: clip.offset + firstDuration,
    duration: secondDuration,
    fadeIn: 0,
    fadeOut: clamp(clip.fadeOut, 0, secondDuration / 2),
  };
  return mapTrack(project, found.track.id, track => ({
    ...track,
    clips: track.clips.flatMap(item => (item.id === clipId ? [first, second] : [item])),
  }));
}

export function deleteClip(project, clipId) {
  return touch(project, project.tracks.map(track => ({
    ...track,
    clips: track.clips.filter(clip => clip.id !== clipId),
  })));
}

export function duplicateClip(project, clipId) {
  const found = findClip(project, clipId);
  if (!found) return project;
  const copy = {
    ...found.clip,
    id: uid('clip'),
    start: found.clip.start + found.clip.duration,
    name: `${found.clip.name} (copia)`,
  };
  return mapTrack(project, found.track.id, track => ({ ...track, clips: [...track.clips, copy] }));
}

export function addEffect(project, trackId, type) {
  return mapTrack(project, trackId, track => ({ ...track, effects: [...track.effects, createEffect(type)] }));
}

export function updateEffect(project, trackId, effectId, patch) {
  return mapTrack(project, trackId, track => ({
    ...track,
    effects: track.effects.map(effect => (effect.id === effectId
      ? { ...effect, ...patch, params: { ...effect.params, ...(patch.params || {}) } }
      : effect)),
  }));
}

export function removeEffect(project, trackId, effectId) {
  return mapTrack(project, trackId, track => ({
    ...track,
    effects: track.effects.filter(effect => effect.id !== effectId),
  }));
}

export function hasSolo(project) {
  return project.tracks.some(track => track.solo);
}

export function audibleTracks(project) {
  const solo = hasSolo(project);
  return project.tracks.filter(track => !track.muted && (!solo || track.solo));
}

export function projectDuration(project, minimumBars = 8) {
  const minimum = barSeconds(project.bpm, project.timeSignature.beats, project.timeSignature.unit) * minimumBars;
  const end = project.tracks.reduce((max, track) => track.clips.reduce(
    (trackMax, clip) => Math.max(trackMax, clip.start + clip.duration), max,
  ), 0);
  return Math.max(minimum, end + 2);
}

export function projectContentEnd(project) {
  return project.tracks.reduce((max, track) => track.clips.reduce(
    (trackMax, clip) => Math.max(trackMax, clip.start + clip.duration), max,
  ), 0);
}

export function normalizeProject(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.tracks)) return null;
  const base = createProject({
    name: raw.name || 'Il mio progetto',
    bpm: clamp(Number(raw.bpm) || 96, 40, 240),
    beats: clamp(Number(raw.timeSignature?.beats) || 4, 2, 12),
    unit: [2, 4, 8, 16].includes(Number(raw.timeSignature?.unit)) ? Number(raw.timeSignature.unit) : 4,
  });
  const tracks = raw.tracks.map((track, index) => ({
    ...createTrack({ name: track.name || `Traccia ${index + 1}`, color: track.color, kind: track.kind }),
    id: track.id || uid('track'),
    gain: clamp(Number(track.gain ?? 1), 0, 4),
    pan: clamp(Number(track.pan ?? 0), -1, 1),
    muted: Boolean(track.muted),
    solo: Boolean(track.solo),
    armed: Boolean(track.armed),
    effects: Array.isArray(track.effects) ? track.effects.filter(effect => effect?.type).map(effect => ({
      ...effect,
      id: effect.id || uid('fx'),
      enabled: effect.enabled !== false,
      params: effect.params && typeof effect.params === 'object' ? effect.params : {},
    })) : [],
    clips: Array.isArray(track.clips) ? track.clips.filter(clip => clip?.assetId).map(clip => {
      const duration = Math.max(MIN_CLIP_SECONDS, Number(clip.duration) || MIN_CLIP_SECONDS);
      return {
        ...createClip({
          assetId: clip.assetId,
          name: clip.name,
          start: clip.start,
          offset: clip.offset,
          duration,
          sourceDuration: clip.sourceDuration ?? duration + (Number(clip.offset) || 0),
          gain: clip.gain,
          fadeIn: clip.fadeIn,
          fadeOut: clip.fadeOut,
        }),
        id: clip.id || uid('clip'),
      };
    }) : [],
  }));
  return {
    ...base,
    id: raw.id || base.id,
    name: raw.name || base.name,
    bpm: clamp(Number(raw.bpm) || 96, 40, 240),
    timeSignature: {
      beats: clamp(Number(raw.timeSignature?.beats) || 4, 2, 12),
      unit: [2, 4, 8, 16].includes(Number(raw.timeSignature?.unit)) ? Number(raw.timeSignature.unit) : 4,
    },
    tracks,
    createdAt: raw.createdAt || base.createdAt,
    updatedAt: raw.updatedAt || Date.now(),
  };
}

export function cloneProject(project) {
  return JSON.parse(JSON.stringify(project));
}

export function firstArmedTrack(project) {
  return project.tracks.find(track => track.armed) || null;
}
