/**
 * LevelManager.js - State, Persistence and Progression Engine for RitmoLab's 88 Levels
 */

import { ALL_LEVELS, RHYTHMIC_LEVELS, MELODIC_LEVELS } from '../data/curriculum.js';

import { personal, profile, readGym } from './Profile.js';
const STORAGE_KEY = personal('ritmolab_progress_v1');
const LEVEL_IDS = new Set(ALL_LEVELS.map(level => level.id));
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validNotes = notes => Array.isArray(notes) && notes.every(note =>
  isRecord(note) && Number.isFinite(note.step) && note.step >= 0
  && Number.isFinite(note.duration) && note.duration > 0);

function parseBackup(jsonString) {
  const parsed = JSON.parse(jsonString);
  if (!isRecord(parsed)) return null;
  const { unlockedLevels, scores, savedProjects = [] } = parsed;
  if (!Array.isArray(unlockedLevels) || !unlockedLevels.every(id => LEVEL_IDS.has(id))
    || !isRecord(scores) || !Array.isArray(savedProjects)) return null;

  const validScores = Object.entries(scores).every(([id, score]) =>
    LEVEL_IDS.has(id) && isRecord(score)
    && (score.stars == null || (Number.isInteger(score.stars) && score.stars >= 0 && score.stars <= 3))
    && (score.accuracy == null || (Number.isFinite(score.accuracy) && score.accuracy >= 0 && score.accuracy <= 100))
    && (score.completed == null || typeof score.completed === 'boolean')
    && (score.teacherPassed == null || typeof score.teacherPassed === 'boolean')
    && (score.savedNotes == null || validNotes(score.savedNotes)));
  if (!validScores || !savedProjects.every(project => isRecord(project) && typeof project.id === 'string'
    && typeof project.title === 'string' && validNotes(project.notes))) return null;
  if (new Set(savedProjects.map(project => project.id)).size !== savedProjects.length) return null;
  return { unlockedLevels: [...new Set(['R1', 'M1', ...unlockedLevels])], scores, savedProjects };
}

export class LevelManager {
  constructor() {
    this.progress = {
      unlockedLevels: ['R1', 'M1'], // First levels unlocked by default
      scores: {}, // { [levelId]: { stars: 3, accuracy: 92, completedAt: '...', savedNotes: [...] } }
      savedProjects: [], // User custom free compositions
    };
    this.loadProgress();
  }

  loadProgress() {
    if (typeof localStorage === 'undefined') return;
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        this.progress = {
          unlockedLevels: Array.isArray(parsed.unlockedLevels) ? parsed.unlockedLevels : ['R1', 'M1'],
          scores: parsed.scores || {},
          savedProjects: parsed.savedProjects || [],
        };
      } else if (profile !== '1') {
        // Import only the selected child's previous gym results, once.
        const missions = readGym()[profile]?.missions || {};
        for (const {id} of ALL_LEVELS) {
          if (!missions[id]?.completed) continue;
          this.progress.scores[id] = {...missions[id]};
          if (!this.progress.unlockedLevels.includes(id)) this.progress.unlockedLevels.push(id);
          this.unlockNextLevel(id);
        }
        if (Object.keys(this.progress.scores).length) this.saveProgress();
      }
    } catch (e) {
      console.warn('Could not load progress from localStorage:', e);
    }
  }

  saveProgress() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
      return true;
    } catch (e) {
      console.error('Could not save progress to localStorage:', e);
      return false;
    }
  }

  getAllLevels() {
    return ALL_LEVELS;
  }

  getRhythmicLevels() {
    return RHYTHMIC_LEVELS;
  }

  getMelodicLevels() {
    return MELODIC_LEVELS;
  }

  getLevelById(id) {
    return ALL_LEVELS.find(lvl => lvl.id === id) || ALL_LEVELS[0];
  }

  getLevelStatus(id) {
    const isUnlocked = this.progress.unlockedLevels.includes(id) || id === 'R1' || id === 'M1';
    const scoreData = this.progress.scores[id] || { stars: 0, accuracy: 0, completed: false };
    return {
      unlocked: isUnlocked,
      stars: scoreData.stars || 0,
      accuracy: scoreData.accuracy || 0,
      completed: scoreData.completed || false,
      teacherPassed: scoreData.teacherPassed || false,
      completedAt: scoreData.completedAt,
    };
  }

  recordLevelCompletion(id, { stars = 1, accuracy = 100, savedNotes = null }) {
    const prev = this.progress.scores[id] || { stars: 0, accuracy: 0 };
    this.progress.scores[id] = {
      ...prev,
      stars: Math.max(prev.stars || 0, stars),
      accuracy: Math.max(prev.accuracy || 0, accuracy),
      completed: true,
      completedAt: new Date().toISOString(),
      savedNotes: savedNotes || prev.savedNotes,
    };

    // Unlock next level in sequence
    this.unlockNextLevel(id);
    this.saveProgress();
  }

  recordTeacherPass(id) {
    if (!ALL_LEVELS.some(level => level.id === id)) return;
    this.progress.scores[id] = {
      ...this.progress.scores[id], completed: true, teacherPassed: true,
      completedAt: new Date().toISOString(),
    };
    this.unlockNextLevel(id);
    this.saveProgress();
  }

  unlockNextLevel(currentId) {
    const currentIdx = ALL_LEVELS.findIndex(l => l.id === currentId);
    if (currentIdx >= 0 && currentIdx < ALL_LEVELS.length - 1) {
      const nextLvl = ALL_LEVELS[currentIdx + 1];
      if (nextLvl && !this.progress.unlockedLevels.includes(nextLvl.id)) {
        this.progress.unlockedLevels.push(nextLvl.id);
      }
    }
  }

  unlockLevel(id) {
    if (id && !this.progress.unlockedLevels.includes(id)) {
      this.progress.unlockedLevels.push(id);
      this.saveProgress();
    }
  }

  unlockAllLevelsForTesting() {
    this.progress.unlockedLevels = ALL_LEVELS.map(l => l.id);
    this.saveProgress();
  }

  resetProgress() {
    this.progress = {
      unlockedLevels: ['R1', 'M1'],
      scores: {},
      savedProjects: [],
    };
    this.saveProgress();
  }

  getOverallStatistics() {
    const totalLevels = ALL_LEVELS.length; // 88
    const completedLevels = Object.values(this.progress.scores).filter(s => s.completed).length;
    let totalStarsEarned = 0;
    Object.values(this.progress.scores).forEach(s => {
      totalStarsEarned += (s.stars || 0);
    });
    const maxStars = totalLevels * 3;

    return {
      totalLevels,
      completedLevels,
      completionPercentage: Math.round((completedLevels / totalLevels) * 100),
      totalStarsEarned,
      maxStars,
      starsPercentage: Math.round((totalStarsEarned / maxStars) * 100),
    };
  }

  exportDataAsJSON() {
    return JSON.stringify(this.progress, null, 2);
  }

  previewBackup(jsonString) {
    try {
      const backup = parseBackup(jsonString);
      return backup && { levels: Object.keys(backup.scores).length, projects: backup.savedProjects.length };
    } catch {
      return null;
    }
  }

  importDataFromJSON(jsonString) {
    try {
      const backup = parseBackup(jsonString);
      if (!backup || typeof localStorage === 'undefined') return false;
      const current = localStorage.getItem(STORAGE_KEY);
      if (current !== null) localStorage.setItem(`${STORAGE_KEY}_before_import`, current);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(backup));
      this.progress = backup;
      return true;
    } catch (e) {
      console.error('Import failed:', e);
      return false;
    }
  }

  // --- FREE SANDBOX SAVED PROJECTS (PARTITURE LIBERE CREATE) ---

  saveProject({ id = null, title = 'Nuova Partitura', notes = [], bpm = 90, timeSignature = '4/4',
    sandboxMode = 'rhythm', sandboxStaff = 'pentagram', sandboxBars = 4, viewMode }) {
    const projectId = id || `proj_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const now = new Date().toISOString();

    const existingIdx = this.progress.savedProjects.findIndex(p => p.id === projectId);
    const projectData = {
      id: projectId,
      title: title || 'Partitura Senza Titolo',
      notes: [...notes],
      bpm: Number(bpm) || 90,
      timeSignature: timeSignature || '4/4',
      sandboxMode: sandboxMode || 'rhythm',
      sandboxStaff: sandboxStaff || 'pentagram',
      sandboxBars: Number(sandboxBars) || 4,
      viewMode,
      updatedAt: now,
      createdAt: existingIdx >= 0 ? this.progress.savedProjects[existingIdx].createdAt : now,
    };

    const previous=this.progress.savedProjects.slice();
    if (existingIdx >= 0) {
      this.progress.savedProjects[existingIdx] = projectData;
    } else {
      this.progress.savedProjects.unshift(projectData);
    }

    if(this.saveProgress()===false){
      this.progress.savedProjects=previous;
      return null;
    }
    return projectData;
  }

  getSavedProjects() {
    return Array.isArray(this.progress.savedProjects) ? this.progress.savedProjects : [];
  }

  getProjectById(id) {
    return this.getSavedProjects().find(p => p.id === id) || null;
  }

  deleteProject(id) {
    const previous=this.getSavedProjects();
    this.progress.savedProjects = this.getSavedProjects().filter(p => p.id !== id);
    if(this.saveProgress()===false){
      this.progress.savedProjects=previous;
      return false;
    }
    return true;
  }
}

export const levelManager = new LevelManager();
