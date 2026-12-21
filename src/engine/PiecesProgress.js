/**
 * PiecesProgress.js - Esiti delle parti eseguite nel percorso "Brani completi".
 * Separato dai progressi degli 88 livelli: qui si registra parte per parte.
 */

import { personal } from './Profile.js';
const STORAGE_KEY = personal('ritmolab_pieces_progress_v1');

export class PiecesProgress {
  constructor() {
    this.progress = { lessons: {} };
    this.load();
  }

  load() {
    if (typeof localStorage === 'undefined') return;
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        this.progress = { lessons: parsed?.lessons && typeof parsed.lessons === 'object' ? parsed.lessons : {} };
      }
    } catch (error) {
      console.warn('Could not load piece progress from localStorage:', error);
    }
  }

  save() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch (error) {
      console.error('Could not save piece progress to localStorage:', error);
    }
  }

  getLesson(lessonId) {
    return this.progress.lessons[lessonId] || { parts: {} };
  }

  getPart(lessonId, partId) {
    return this.getLesson(lessonId).parts[partId] || null;
  }

  countStartedSongs() {
    const songs = new Set();
    for (const [lessonId, lesson] of Object.entries(this.progress.lessons)) {
      if (!Object.values(lesson?.parts || {}).some(part => part?.stars > 0)) continue;
      if (/^BC\d+$/.test(lessonId)) songs.add('twinkle');
      else if (/-L\d+$/.test(lessonId)) songs.add(lessonId.replace(/-L\d+$/, ''));
    }
    return songs.size;
  }

  recordPart(lessonId, partId, { stars = 0, accuracy = 0 } = {}) {
    const lesson = this.progress.lessons[lessonId] || { parts: {} };
    const previous = lesson.parts[partId] || { stars: 0, accuracy: 0 };
    lesson.parts[partId] = {
      stars: Math.max(previous.stars || 0, stars),
      accuracy: Math.max(previous.accuracy || 0, accuracy),
      completedAt: new Date().toISOString(),
    };
    this.progress.lessons[lessonId] = lesson;
    this.save();
  }

  // Riepilogo di una lezione sulle parti che la compongono.
  summarize(lessonId, parts = []) {
    const lesson = this.getLesson(lessonId);
    const entries = parts.map(part => ({ part, result: lesson.parts[part.id] || null }));
    const done = entries.filter(entry => (entry.result?.stars || 0) > 0).length;
    const stars = entries.reduce((sum, entry) => sum + (entry.result?.stars || 0), 0);
    return {
      entries,
      done,
      total: parts.length,
      stars,
      maxStars: parts.length * 3,
      complete: parts.length > 0 && done === parts.length,
    };
  }

  reset() {
    this.progress = { lessons: {} };
    this.save();
  }
}

export const piecesProgress = new PiecesProgress();
