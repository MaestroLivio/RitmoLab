import assert from 'node:assert/strict';
import test from 'node:test';
import { scorePage, ensembleNotes, fillScoreRests } from '../engine/ScoreLayout.js';
import { getMeter } from '../engine/Transport.js';
import { LESSONS, buildLessonScore, buildLessonParts } from '../data/completePieces.js';
import { SONG_PIECES, buildSongScore, buildSongParts } from '../data/songPieces.js';

test('each percussion line fills every measure and keeps the attacks of the playback score', () => {
  function check(score, parts) {
    const { barSteps } = getMeter(score.timeSignature);
    for (const part of parts.filter(p => p.section === 'rhythm')) {
      const actual = ensembleNotes(part, barSteps);
      const playback = score.tracks.filter(t => t.layerId === part.layerId).flatMap(t => t.notes);
      for (const sound of part.allowedSounds) {
        const line = fillScoreRests(actual.filter(n => n.sound === sound), sound, barSteps, score.totalSteps);
        const timing = n => [n.step, n.duration];
        assert.deepEqual(line.filter(n => !n.isRest).map(timing), playback.filter(n => n.sound === sound).map(timing), part.id);
        let step = 0;
        for (const n of line) {
          assert.equal(n.step, step, part.id);
          assert.ok([4, 8, 16].includes(n.duration));
          assert.ok(step % barSteps + n.duration <= barSteps, part.id);
          step += n.duration;
        }
        assert.equal(step, score.totalSteps, part.id);
      }
    }
  }
  for (const lesson of LESSONS) check(buildLessonScore(lesson), buildLessonParts(lesson));
  for (const { id, lessons } of Object.values(SONG_PIECES)) {
    for (const lesson of lessons) check(buildSongScore(id, lesson.play.layers, lesson.play.form), buildSongParts(id, lesson));
  }
});

test('complete measures fit each width and the final partial page retains its scale', () => {
  for (const width of [205, 440, 850, 1440]) {
    const score = { width, indent: 86, barSteps: 16, bars: 31 };
    const first = scorePage({ ...score, anchorStep: 0 });
    const last = scorePage({ ...score, anchorStep: 495 });
    assert.ok(first.steps * first.stepWidth + score.indent <= width + 1e-8);
    assert.equal(last.stepWidth, first.stepWidth);
    assert.equal(last.start + last.steps, 496);
    assert.equal(last.page, last.pageCount - 1);
  }
});

test('the same global step stays visible after resizing and while following playback', () => {
  for (const width of [220, 850, 1800]) {
    const layout = scorePage({ width, indent: 86, barSteps: 12, bars: 32, anchorStep: 93.75 });
    assert.ok(layout.start <= 93.75 && 93.75 < layout.start + layout.steps);
  }
});

test('playback scrolls continuously while keeping the playhead ahead of the notes', () => {
  const score = { width: 850, indent: 86, barSteps: 16, bars: 32, follow: true };
  const before = scorePage({ ...score, anchorStep: 31.25 });
  const after = scorePage({ ...score, anchorStep: 31.5 });

  assert.ok(after.start > before.start);
  assert.ok(after.start - before.start <= 0.25);
  assert.ok(after.start <= 31.5 && 31.5 < after.start + after.steps);
  assert.ok(31.5 - after.start >= after.steps * 0.29);
  assert.ok(31.5 - after.start <= after.steps * 0.31);
});
