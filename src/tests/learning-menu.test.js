import test from 'node:test';
import assert from 'node:assert/strict';

import {
  LEARNING_PATHS, areaLabel, areaShortTitle, groupPathAreas, lessonActionLabel,
} from '../data/learningPaths.js';
import { LevelManager } from '../engine/LevelManager.js';

test('the main menu offers the two complete learning paths', () => {
  assert.deepEqual(LEARNING_PATHS.map(path => path.id), ['rhythm', 'melody']);
  assert.equal(LEARNING_PATHS[0].levels.length, 48);
  assert.equal(LEARNING_PATHS[1].levels.length, 40);
  for (const path of LEARNING_PATHS) {
    const areas = groupPathAreas(path.levels);
    assert.ok(areas.length > 0);
    assert.equal(areas.reduce((sum, area) => sum + area.levels.length, 0), path.levels.length);
    assert.ok(areas.every(area => area.areaNumber && area.areaTitle && area.levels.length));
  }
});

test('area and lesson labels stay short and describe the activity', () => {
  assert.equal(areaLabel({ areaNumber: 2, areaTitle: 'Area 2: Entrano gli ottavi' }), 'Area 2');
  assert.equal(areaShortTitle('Area 2: Entrano gli ottavi (Ottavo 1/8, Ti-Ti)'),
    'Entrano gli ottavi (Ottavo 1/8, Ti-Ti)');
  assert.equal(areaShortTitle('Modulo 4: Le prime parti del corpo'), 'Le prime parti del corpo');
  assert.equal(lessonActionLabel({ type: 'dictation' }), 'Apri il dettato');
  assert.equal(lessonActionLabel({ type: 'compose' }), 'Componi la partitura');
  assert.equal(lessonActionLabel({ type: 'build' }), 'Costruisci la partitura');
  assert.equal(lessonActionLabel({ type: 'tap', section: 'melody' }), 'Esegui la Melodia');
  assert.equal(lessonActionLabel({ type: 'tap', section: 'rhythm' }), 'Esegui il Ritmo');
});

test('a skipped lesson can be completed and still unlocks the next one', () => {
  const manager = new LevelManager();
  manager.resetProgress();

  assert.equal(manager.getLevelStatus('R10').unlocked, false);
  manager.recordLevelCompletion('R10', { stars: 3, accuracy: 91 });

  const skipped = manager.getLevelStatus('R10');
  assert.equal(skipped.completed, true);
  assert.equal(skipped.stars, 3);
  assert.equal(skipped.accuracy, 91);
  assert.equal(manager.getLevelStatus('R11').unlocked, true);
  assert.equal(manager.getLevelStatus('R9').unlocked, false);
});

test('a teacher pass records a skipped lesson without a score', () => {
  const manager = new LevelManager();
  manager.resetProgress();

  manager.recordTeacherPass('M20');
  const status = manager.getLevelStatus('M20');
  assert.equal(status.completed, true);
  assert.equal(status.teacherPassed, true);
  assert.equal(status.stars, 0);
  assert.equal(manager.getLevelStatus('M21').unlocked, true);
});
