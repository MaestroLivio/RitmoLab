import assert from 'node:assert/strict';
import test from 'node:test';
import { lessonInstrumentNotes } from '../engine/LessonInstrumentNotes.js';

const keys = ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI', 'DO_HIGH', 'RE_HIGH', 'MI_HIGH'];

test('xylophone always shows exactly one complete diatonic octave', () => {
  assert.deepEqual(
    lessonInstrumentNotes('xylophone', ['MI'], keys),
    ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI', 'DO_HIGH'],
  );
  assert.deepEqual(
    lessonInstrumentNotes('xylophone', [], keys),
    ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI', 'DO_HIGH'],
  );
});

test('piano keeps its minimum range and expands to the highest active note', () => {
  assert.deepEqual(lessonInstrumentNotes('piano', ['MI'], keys), keys.slice(0, 8));
  assert.deepEqual(lessonInstrumentNotes('piano', ['RE_HIGH'], keys), keys.slice(0, 9));
});
