import assert from 'node:assert/strict';
import test from 'node:test';
import { scorePage, ensembleNotes, fillScoreRests, concertParts } from '../engine/ScoreLayout.js';
import { channelId, withMixer } from '../engine/ScoreMixer.js';
import { getMeter } from '../engine/Transport.js';
import { LESSONS, buildLessonScore, buildLessonParts, buildFullScore } from '../data/completePieces.js';
import { SONG_PIECES, buildSongScore, buildSongParts, buildSongFullScore } from '../data/songPieces.js';
import { arrangements, arrange, tuttiPreview } from '../data/arrangements.js';
import { blockColors } from '../engine/NoteColors.js';

test('block notation uses the chosen colours in every octave with contrasting labels', () => {
  const palette = { DO: '#ffefab', SOL: '#061544' };
  for (const pitch of ['DO', 'DO_HIGH', 'C5']) {
    assert.deepEqual(blockColors(pitch, palette), { backgroundColor: palette.DO, color: '#000' });
  }
  assert.deepEqual(blockColors('G3', palette), { backgroundColor: palette.SOL, color: '#fff' });
});

test('all arrangements preserve the lead and offer three distinct second voices and rhythms', () => {
  for (const score of [buildFullScore(), ...Object.keys(SONG_PIECES).map(buildSongFullScore)]) {
    for (const { id } of arrangements) {
      const variants = ['base', 'medium', 'advanced'].map(d => arrange(score, id, d));
      assert.deepEqual(variants[0], arrange(score, id));
      for (const layer of ['voce2', 'orff', 'corpoOstinato']) {
        const sequences = variants.map(s => s.tracks.filter(t => t.layerId === layer)
          .flatMap(t => t.notes.map(n => [n.step, n.duration, n.pitch || n.sound])));
        assert.equal(new Set(sequences.map(seq => JSON.stringify(seq))).size, 3, `${score.id} ${id} ${layer}`);
      }
      for (const variant of variants) {
        for (const track of variant.tracks) {
          if (['voce1', 'xilo'].includes(track.layerId)) assert.ok(score.tracks.includes(track));
          assert.ok(track.notes.every(n => n.duration > 0 && n.step >= 0 && n.step + n.duration <= score.totalSteps));
        }
      }
      const preview = tuttiPreview(score, id, 'advanced');
      const start = score.spans.find(s => ['v4', 'finale'].includes(s.id)).first;
      const voice = s => s.tracks.find(t => t.layerId === 'voce2').notes;
      assert.deepEqual(voice(preview).map(n => [n.step, n.pitch]),
        voice(variants[2]).filter(n => n.step < start + preview.totalSteps).map(n => [n.step - start, n.pitch]));
    }
  }
});

test('lesson exercises follow the arranged accompaniment and second voice', () => {
  function check(raw, makeParts) {
    for (const difficulty of ['medium', 'advanced']) {
      const score = arrange(raw, 'echo', difficulty);
      const parts = makeParts(score);
      for (const layer of ['voce2', 'corpoOstinato', 'orff']) {
        const events = score.tracks.filter(t => t.layerId === layer).flatMap(t => t.notes);
        if (!events.length) continue;
        const part = parts.find(p => p.layerId === layer);
        const notes = ensembleNotes(part, getMeter(score.timeSignature).barSteps);
        const signature = n => [n.step, n.duration, n.pitch || n.sound];
        assert.deepEqual(notes.map(signature), events.map(signature), part.id);
      }
    }
  }
  for (const lesson of LESSONS) check(buildLessonScore(lesson), s => buildLessonParts(lesson, s));
  for (const [id, piece] of Object.entries(SONG_PIECES)) {
    for (const lesson of piece.lessons) {
      check(buildSongScore(id, lesson.play.layers, lesson.play.form), s => buildSongParts(id, lesson, s));
    }
  }
});

test('full scores keep all five parts in sync across sections and arrangements', () => {
  for (const score of [buildFullScore(), ...Object.keys(SONG_PIECES).map(buildSongFullScore)]) {
    for (const { id } of arrangements) {
      const concert = arrange(score, id);
      const parts = concertParts(concert);
      assert.deepEqual(parts.map(p => p.layerId), ['voce1', 'voce2', 'xilo', 'orff', 'corpoOstinato']);
      for (const part of parts) {
        const displayed = ensembleNotes(part, getMeter(score.timeSignature).barSteps);
        const played = concert.tracks.filter(t => t.layerId === part.layerId).flatMap(t => t.notes.filter(n => !n.isRest));
        assert.deepEqual(displayed.map(n => [n.step, n.duration, n.rowId]),
          played.map(n => [n.step, n.duration, n.sound || n.pitch]));
      }
    }
  }
});

test('live mixer changes only the requested channel and keeps its state across stops', () => {
  const { mixer } = withMixer(buildFullScore());
  const master = { context: { currentTime: 3, createGain() {
    return {
      context: this, connect() {}, disconnect() { this.closed = true; },
      gain: { setTargetAtTime(value, time) { assert.equal(time, 3); this.value = value; } },
    };
  } } };
  const keys = [channelId('voce1'), channelId('voce2'), channelId('xilo'),
    channelId('orff', 'claves'), channelId('orff', 'triangle'), channelId('corpoOstinato', 'clap')];
  mixer.setMuted(keys[0], true);
  const nodes = keys.map(key => mixer.output(key, master));
  assert.equal(nodes[0].gain.value, 0);
  mixer.setMuted(keys[0], false);
  mixer.setMuted(keys[3], true);
  assert.deepEqual(nodes.map(n => n.gain.value), [1, 1, 1, 0, 1, 1]);
  mixer.disconnect();
  assert.ok(nodes.every(n => n.closed));
  assert.equal(mixer.output(keys[3], master).gain.value, 0);
});

test('each concert offers distinct four-bar previews with all five parts', () => {
  for (const score of [buildFullScore(), ...Object.keys(SONG_PIECES).map(buildSongFullScore)]) {
    const rhythms = new Set();
    const melodic = t => ['voce1', 'voce2', 'xilo'].includes(t.layerId);
    for (const { id } of arrangements) {
      const concert = arrange(score, id);
      assert.deepEqual(concert.tracks.filter(melodic), score.tracks.filter(melodic));
      const preview = tuttiPreview(score, id);
      assert.equal(preview.totalSteps, 4 * getMeter(score.timeSignature).barSteps);
      assert.deepEqual(preview.tracks.map(t => t.layerId).sort(), ['corpoOstinato', 'orff', 'voce1', 'voce2', 'xilo']);
      for (const track of preview.tracks) {
        assert.ok(track.notes.some(n => !n.isRest));
        assert.ok(track.notes.every(n => n.step >= 0 && n.step + n.duration <= preview.totalSteps));
      }
      const hits = preview.tracks.filter(t => !melodic(t)).flatMap(t => t.notes);
      const { pulseSteps } = getMeter(score.timeSignature);
      assert.ok(hits.every(n => n.step % pulseSteps === 0 && n.duration >= pulseSteps));
      if (id !== 'original') assert.equal(new Set(hits.map(n => n.step)).size, hits.length);
      rhythms.add(JSON.stringify(hits.map(n => [n.step, n.sound])));
    }
    assert.equal(rhythms.size, arrangements.length);
  }
});

test('each percussion line fills every measure and keeps the attacks of the playback score', () => {
  function check(score, parts) {
    const { barSteps, pulseSteps } = getMeter(score.timeSignature);
    for (const part of parts.filter(p => p.section === 'rhythm')) {
      const actual = ensembleNotes(part, barSteps);
      const playback = score.tracks.filter(t => t.layerId === part.layerId).flatMap(t => t.notes);
      for (const sound of part.allowedSounds) {
        const line = fillScoreRests(actual.filter(n => n.sound === sound), sound, barSteps, score.totalSteps, pulseSteps);
        const timing = n => [n.step, n.duration];
        assert.deepEqual(line.filter(n => !n.isRest).map(timing), playback.filter(n => n.sound === sound).map(timing), part.id);
        let step = 0;
        for (const n of line) {
          assert.equal(n.step, step, part.id);
          if (part.layerId !== 'corpoParole') {
            assert.ok(n.duration >= pulseSteps);
            assert.ok(step % barSteps + n.duration <= barSteps, part.id);
          }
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
