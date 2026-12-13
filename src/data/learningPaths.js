/**
 * Learning paths shown in the main menu and the lesson browser.
 * Keeping the grouping here keeps the HomeMenu component presentational and
 * lets the progression rules stay testable.
 */
import { MELODIC_LEVELS, RHYTHMIC_LEVELS } from './curriculum.js';

export const LEARNING_PATHS = [
  {
    id: 'rhythm',
    title: 'Ritmo e Body Percussion',
    shortTitle: 'Ritmo',
    description: 'Batti le mani, usa il corpo e gli strumenti Orff. 48 missioni dai fondamentali ai dettati.',
    levels: RHYTHMIC_LEVELS,
    accent: 'sky',
  },
  {
    id: 'melody',
    title: 'Melodia e Solmisazione',
    shortTitle: 'Melodia',
    description: 'Canta, ascolta e suona sul pentagramma. 40 missioni dal Sol-Mi alla scala diatonica.',
    levels: MELODIC_LEVELS,
    accent: 'violet',
  },
];

export function getLearningPath(id) {
  return LEARNING_PATHS.find(path => path.id === id) || LEARNING_PATHS[0];
}

/** Groups a path's levels by didactic area, keeping the curriculum order. */
export function groupPathAreas(levels) {
  const map = new Map();
  for (const level of levels) {
    const key = `${level.areaNumber}_${level.areaTitle}`;
    if (!map.has(key)) {
      map.set(key, {
        areaNumber: level.areaNumber,
        areaTitle: level.areaTitle,
        levels: [],
      });
    }
    map.get(key).levels.push(level);
  }
  return [...map.values()];
}

export function areaShortTitle(areaTitle) {
  return String(areaTitle || '').replace(/^(Area|Modulo)\s*\d+\s*:\s*/i, '');
}

export function areaLabel(area) {
  const prefix = /^Modulo/i.test(area.areaTitle || '') ? 'Modulo' : 'Area';
  return `${prefix} ${area.areaNumber}`;
}

/** The language of the activity, used by the menu and the lesson toolbar. */
export function lessonActionLabel(level) {
  if (!level) return 'Apri la lezione';
  if (level.type === 'dictation') return 'Apri il dettato';
  if (level.type === 'compose') return 'Componi la partitura';
  if (level.type === 'build') return 'Costruisci la partitura';
  if (level.type === 'tap') {
    return level.section === 'melody' ? 'Esegui la Melodia' : 'Esegui il Ritmo';
  }
  return 'Apri la lezione';
}

export function completedInLevels(levels, getStatus) {
  return levels.filter(level => getStatus(level.id).completed).length;
}
