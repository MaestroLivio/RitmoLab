import { REPERTOIRE } from './repertoire.js';
import { SONG_VERSES } from './songVerses.js';
import { jingleScore } from './jingle.js';
import { getMeter, toMidi } from '../engine/Transport.js';

// Ogni brano esegue una passata della melodia per ogni strofa.
// La prima strofa usa il testo sincronizzato della partitura; le altre
// distribuiscono le parole della strofa sulla stessa melodia.
const tempos = {
  twinkle: 88, rain: 80, hot: 88, fra: 92, row: 108,
  cai: 92, bahia: 96, epo: 100, hei: 88, peixe: 94, wish: 88, jingle: 108,
};

export const PERFORMANCE_BREAKS = {
  R8: 'twinkle', R16: 'peixe', R24: 'bahia', R36: 'epo', R42: 'cai', R48: 'peixe',
  M8: 'rain', M14: 'hot', M15: 'epo', M22: 'twinkle', M30: 'fra', M39: 'peixe',
};

function scoreLines(song, melody, offset, verseNumber) {
  const lines = [];
  song.phraseStarts.forEach((start, index) => {
    const step = start + offset;
    const end = (song.phraseStarts[index + 1] ?? song.totalSteps) + offset;
    const words = [];
    let syllables = [];
    for (const note of melody.filter(note => note.step >= step && note.step < end)) {
      if (note.isRest) continue;
      if (note.lyric === '_') {
        const previous = syllables.at(-1) || words.at(-1)?.at(-1);
        if (previous?.end === note.step) previous.end += note.duration;
        continue;
      }
      syllables.push({ step: note.step, end: note.step + note.duration, text: note.lyric.replace(/-$/, '') });
      if (!note.lyric.endsWith('-')) {
        words.push(syllables);
        syllables = [];
      }
    }
    lines.push({ step, end, verse: verseNumber, words });
  });
  return lines;
}

function textLines(text, offset, length, verseNumber) {
  const rows = text.split('\n').map(row => row.trim()).filter(Boolean);
  return rows.map((row, index) => {
    const start = offset + Math.round(index * length / rows.length);
    const end = offset + Math.round((index + 1) * length / rows.length);
    const texts = row.split(/\s+/).filter(Boolean);
    const words = texts.map((word, wordIndex) => {
      const wordStart = start + Math.floor(wordIndex * (end - start) / texts.length);
      const wordEnd = start + Math.floor((wordIndex + 1) * (end - start) / texts.length);
      return [{
        step: wordStart,
        end: Math.max(wordStart + 1, wordEnd),
        text: word,
      }];
    });
    return { step: start, end, verse: verseNumber, words };
  });
}

export const PERFORMANCES = Object.fromEntries(Object.entries(REPERTOIRE).map(([id, song]) => {
  const verses = SONG_VERSES[id]?.verses || [null];
  const { barSteps, pulseSteps, pulses } = getMeter(song.timeSignature);
  if (id === 'jingle') {
    const score = jingleScore();
    const track = name => score.tracks.find(item => item.id === name).notes;
    const notes = [];
    const lines = [];
    const verseMarks = score.spans.map(({ first, last, source, title, id: section }, index) => {
      const number = index + 1;
      const text = section === 'solo' ? '' : verses[source ? 1 : 0];
      if (text) {
        const totalSteps = last - first;
        const phraseStarts = song.phraseStarts.filter(step => step >= source && step < source + totalSteps)
          .map(step => step - source);
        const melody = track('voce1').filter(note => note.step >= first && note.step < last)
          .map(note => ({ ...note, verse: number }));
        notes.push(...melody);
        lines.push(...scoreLines({ totalSteps, phraseStarts }, melody, first, number));
      }
      return { number, step: first, title, text };
    });
    const karaokeWords = lines.flatMap(line => line.words.map(word => ({
      text: word.map(syllable => syllable.text).join(''), step: word[0].step,
      end: word.at(-1).end, verse: line.verse,
    })));
    return [id, {
      id, song, bpm: score.bpm, timeSignature: song.timeSignature, barSteps, pulseSteps,
      totalSteps: score.totalSteps, notes, chords: score.chords, lines, karaokeWords, verseMarks,
      body: track('corpoOstinato'), verseCount: verseMarks.length,
      accompaniment: score.tracks.filter(item => ['xilo', 'orff', 'voce2'].includes(item.id)),
    }];
  }
  const gestures = pulses === 4
    ? ['feet', 'thighs', 'clap', 'thighs']
    : pulses === 3 ? ['feet', 'clap', 'feet'] : ['feet', 'clap'];
  const totalSteps = song.totalSteps * verses.length;
  const notes = [];
  const chords = [];
  const lines = [];
  const karaokeWords = [];
  const verseMarks = [];

  for (let verseIndex = 0; verseIndex < verses.length; verseIndex++) {
    const offset = verseIndex * song.totalSteps;
    const verseNumber = verseIndex + 1;
    verseMarks.push({ number: verseNumber, step: offset, text: verses[verseIndex] || '' });
    chords.push(...song.chords.map(chord => ({ ...chord, step: chord.step + offset })));
    const melody = song.notes.map(note => ({
      ...note,
      id: `${verseIndex}-${note.id}`,
      step: note.step + offset,
      verse: verseNumber,
      pitch: note.referencePitch || note.pitch,
      midi: note.isRest ? undefined : note.referencePitch
        ? toMidi(note.referencePitch)
        : toMidi(note.pitch, note.accidental || 0),
    }));
    notes.push(...melody);
    const recordedTiming = verseIndex === 0 || verses[verseIndex] === verses[0];
    const verseLines = recordedTiming
      ? scoreLines(song, melody, offset, verseNumber)
      : textLines(verses[verseIndex], offset, song.totalSteps, verseNumber);
    lines.push(...verseLines);
    for (const line of verseLines) {
      if (recordedTiming) {
        karaokeWords.push(...line.words.map(word => ({
          text: word.map(syllable => syllable.text).join(''),
          step: word[0].step,
          end: word.at(-1).end,
          verse: verseNumber,
        })));
      } else {
        karaokeWords.push({
          text: line.words.map(word => word.map(syllable => syllable.text).join('')).join(' '),
          step: line.step, end: line.end, verse: verseNumber, isLine: true,
        });
      }
    }
  }

  const firstAttack = song.notes.find(note => !note.isRest).step;
  const lastNote = song.notes.findLast(note => !note.isRest);
  const lastAttack = lastNote.step + lastNote.duration;
  const body = Array.from({ length: totalSteps / pulseSteps }, (_, index) => {
    const step = index * pulseSteps;
    const local = step % song.totalSteps;
    if (local < firstAttack || local >= lastAttack) return null;
    const pulse = Math.floor(local / pulseSteps);
    return { step, sound: gestures[pulse % pulses], duration: 1, velocity: 52 };
  }).filter(Boolean);

  return [id, {
    id, song, bpm: tempos[id], timeSignature: song.timeSignature, barSteps, pulseSteps,
    totalSteps, notes, chords, lines, karaokeWords, verseMarks, body,
    verseCount: verses.length,
    repeatChorus: verses.length > 1 && verses[0] === verses[1],
  }];
}));
