import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';

export const HIT_LINE_X = 80;

export function ExerciseChords({ chords, scoreStep, totalSteps, pixelsPerStep, width, reducedMotion }) {
  if (!chords?.length) return null;
  const activeIndex = chords.findLastIndex(chord => chord.step <= scoreStep);
  const next = chords[activeIndex + 1];

  if (reducedMotion) return (
    <div className="exercise-chord-lane exercise-chord-summary" aria-label="Accordi">
      {activeIndex >= 0 && <b>Ora: {chords[activeIndex].symbol}</b>}
      {next && <span>Poi: {next.symbol}</span>}
    </div>
  );

  return (
    <div className="exercise-chord-lane" aria-label="Accordi">
      <div className="exercise-cue-line" style={{ left: HIT_LINE_X }} />
      {chords.map((chord, index) => {
        const start = HIT_LINE_X + (chord.step - scoreStep) * pixelsPerStep;
        const end = HIT_LINE_X + ((chords[index + 1]?.step ?? totalSteps) - scoreStep) * pixelsPerStep;
        const left = Math.max(0, start);
        if (end <= left || left >= width) return null;
        return (
          <div key={chord.step} className={`exercise-chord${index === activeIndex ? ' is-current' : ''}`}
            style={{ left, width: end - left }}>
            {chord.symbol}
          </div>
        );
      })}
    </div>
  );
}

function groupLyrics(notes = []) {
  const words = [];
  const syllables = [];
  let joinsNext = false;
  let previous;
  for (const { lyric, step, duration, isRest } of notes) {
    if (isRest || !lyric) {
      previous = undefined;
      joinsNext = false;
      continue;
    }
    if (lyric === '_') {
      if (previous) previous.end = step + duration;
      continue;
    }
    if (!joinsNext) words.push([]);
    joinsNext = lyric.endsWith('-');
    previous = { text: joinsNext ? lyric.slice(0, -1) : lyric, step, end: step + duration,
      index: syllables.length, wordIndex: words.length - 1 };
    words.at(-1).push(previous);
    syllables.push(previous);
  }
  return { words, syllables };
}

export function ExerciseLyrics({ notes, scoreStep, reducedMotion }) {
  const { words, syllables } = useMemo(() => groupLyrics(notes), [notes]);
  const strip = useRef(null);
  const [positions, setPositions] = useState([]);

  useLayoutEffect(() => {
    const node = strip.current;
    if (!node) return;
    const measure = () => setPositions(Array.from(node.querySelectorAll('[data-lyric]'), span => span.offsetLeft));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [words]);

  if (!syllables.length) return null;
  const index = syllables.findLastIndex(syllable => syllable.step <= scoreStep);
  const current = syllables[index];
  const next = syllables[index + 1];
  const isSinging = current && scoreStep < current.end;
  let offset = positions[index] ?? 0;
  if (reducedMotion && current) {
    offset = positions[words[current.wordIndex][0].index] ?? 0;
  } else if (current && next) {
    // Use the rendered text spacing so fast syllables never overlap.
    const progress = (scoreStep - current.step) / (next.step - current.step);
    offset += ((positions[index + 1] ?? offset) - offset) * progress;
  }

  return (
    <div className="exercise-lyric-lane" aria-label="Testo della canzone">
      <div ref={strip} className="exercise-lyric-strip" style={{ transform: `translate3d(${HIT_LINE_X - offset}px, 0, 0)` }}>
        {words.map(word => (
          <React.Fragment key={word[0].step}>
            {word[0].index > 0 && ' '}
            <span>{word.map(syllable => (
              <span key={syllable.step} data-lyric
                className={isSinging && syllable === current ? 'is-current' : undefined}>{syllable.text}</span>
            ))}</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
