import { personal } from './Profile.js';
const STORAGE_KEY = personal('ritmolab_badges_v1');

export const BADGES = [
  { id: 'composer', name: 'Compositore', desc: 'Salva una partitura con almeno un suono nel Laboratorio.', icon: '🎼' },
  { id: 'producer', name: 'In studio', desc: 'Esporta il tuo primo mix WAV.', icon: '🎧' },
  { id: 'first-lesson', name: 'Prima lezione', desc: 'Completa il tuo primo livello.', icon: '🌟' },
  { id: 'ten-lessons', name: 'Dieci lezioni', desc: 'Completa dieci livelli.', icon: '🏅' },
  { id: 'half-curriculum', name: 'A metà percorso', desc: 'Completa 44 livelli.', icon: '🎯' },
  { id: 'full-curriculum', name: 'Percorso completo', desc: 'Completa tutti gli 88 livelli.', icon: '🏆' },
  { id: 'three-stars', name: 'Tre stelle', desc: 'Ottieni 3 stelle in un livello.', icon: '⭐' },
  { id: 'perfect-run', name: 'Esecuzione perfetta', desc: 'Ottieni 100% di precisione.', icon: '💯' },
  { id: 'streak-3', name: 'Tre giorni di fila', desc: 'Studia per tre giorni consecutivi.', icon: '🔥' },
  { id: 'streak-7', name: 'Settimana di studio', desc: 'Studia per sette giorni consecutivi.', icon: '🔥🔥' },
  { id: 'first-song', name: 'Primo brano', desc: 'Completa una parte di un brano completo.', icon: '🎵' },
  { id: 'all-songs', name: 'Repertorio completo', desc: 'Completa una parte di ogni brano.', icon: '🎼' },
];

export class BadgesManager {
  constructor() {
    this.state = { earned: {}, lastStudyDate: null, streak: 0 };
    this.load();
  }

  load() {
    if (typeof localStorage === 'undefined') return;
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        this.state = {
          earned: parsed?.earned && typeof parsed.earned === 'object' ? parsed.earned : {},
          lastStudyDate: parsed?.lastStudyDate || null,
          streak: Number.isFinite(parsed?.streak) ? parsed.streak : 0,
        };
      }
    } catch (e) { console.warn('Could not load badges', e); }
  }

  save() {
    if (typeof localStorage === 'undefined') return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); }
    catch (e) { console.error('Could not save badges', e); }
  }

  touchStudy() {
    const today = new Date().toISOString().slice(0, 10);
    if (this.state.lastStudyDate === today) return this.state.streak;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (this.state.lastStudyDate === yesterday) this.state.streak += 1;
    else this.state.streak = 1;
    this.state.lastStudyDate = today;
    this.checkStreakBadges();
    this.save();
    return this.state.streak;
  }

  checkStreakBadges() {
    if (this.state.streak >= 3) this.award('streak-3');
    if (this.state.streak >= 7) this.award('streak-7');
  }

  award(id) {
    if (this.state.earned[id]) return false;
    this.state.earned[id] = new Date().toISOString();
    this.save();
    return true;
  }

  has(id) { return Boolean(this.state.earned[id]); }

  listEarned() { return BADGES.filter(b => this.has(b.id)); }

  // Hook-friendly evaluation given current progress.
  evaluate({ completedLevels = 0, maxStarsInLevel = 0, perfect = false, pieceCompleted = false, songsWithProgress = 0 } = {}) {
    const newly = [];
    const maybe = (id, cond) => { if (cond && this.award(id)) newly.push(id); };
    maybe('first-lesson', completedLevels >= 1);
    maybe('ten-lessons', completedLevels >= 10);
    maybe('half-curriculum', completedLevels >= 44);
    maybe('full-curriculum', completedLevels >= 88);
    maybe('three-stars', maxStarsInLevel >= 3);
    maybe('perfect-run', perfect);
    maybe('first-song', pieceCompleted);
    maybe('all-songs', songsWithProgress >= 12);
    this.touchStudy();
    return newly;
  }

  reset() { this.state = { earned: {}, lastStudyDate: null, streak: 0 }; this.save(); }
}

export const badgesManager = new BadgesManager();
