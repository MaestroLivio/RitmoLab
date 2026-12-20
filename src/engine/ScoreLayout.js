// Nel concerto una stessa parte può essere distribuita su più sezioni.
// Conserva il tempo assoluto, compresi i silenzi prima del primo ingresso.
export function concertParts(score) {
  const grouped = new Map();
  for (const { layerId, notes } of score.tracks) {
    if (!grouped.has(layerId)) grouped.set(layerId, []);
    const target = grouped.get(layerId);
    for (const n of notes) {
      if (!n.isRest) target.push({ ...n, rowId: n.sound || n.pitch, lyric: layerId === 'voce1' ? n.lyric : undefined });
    }
  }
  return ['voce1', 'voce2', 'xilo', 'orff', 'corpoOstinato']
    .filter(id => grouped.has(id))
    .map(layerId => ({
      id: layerId, layerId, entryBar: 1,
      section: ['orff', 'corpoOstinato'].includes(layerId) ? 'rhythm' : 'melody',
      targetNotes: grouped.get(layerId).sort((a, b) => a.step - b.step),
    }));
}

// Le parti per lo studio iniziano alla prima battuta suonata. Nella
// partitura d'insieme ogni rigo usa invece il tempo dell'intera lezione.
export function ensembleNotes(part, barSteps) {
  const offset = (part.entryBar - 1) * barSteps;
  return part.targetNotes.map(note => ({
    ...note, step: note.step + offset,
    ...(note.referencePitch ? { pitch: note.referencePitch, rowId: note.referencePitch } : {}),
  }));
}

// Completa ogni rigo separatamente: un colpo di mani non riempie il
// tempo mancante sul rigo dei piedi. Le pause servono solo alla lettura.
export function fillScoreRests(notes, rowId, barSteps, totalSteps, pulseSteps = 4) {
  const result = [];
  let cursor = 0;
  function restUntil(end) {
    while (cursor < end) {
      const gap = Math.min(pulseSteps - cursor % pulseSteps, end - cursor);
      const duration = cursor % barSteps === 0 && end - cursor >= barSteps && barSteps === 16
        ? 16 : gap === 5 ? 4 : gap;
      result.push({ id: `rest-${rowId}-${cursor}`, rowId, step: cursor, duration, isRest: true });
      cursor += duration;
    }
  }
  for (const note of notes) {
    restUntil(note.step);
    result.push(note);
    cursor = Math.max(cursor, note.step + note.duration);
  }
  restUntil(totalSteps);
  return result;
}

export function scorePage({ width, indent, barSteps, bars, anchorStep, follow = false }) {
  const usable = Math.max(barSteps, width - indent);
  const barsPerPage = Math.max(1, Math.min(bars, Math.floor(usable / (barSteps * 22))));
  const pageCount = Math.ceil(bars / barsPerPage);
  const page = Math.max(0, Math.min(pageCount - 1, Math.floor(anchorStep / (barsPerPage * barSteps))));
  const steps = Math.min(barsPerPage, bars) * barSteps;
  const stepWidth = Math.min(56, usable / (barsPerPage * barSteps));
  if (follow) {
    // Keep the playhead about a third of the way across the viewport so there
    // is always time to read the upcoming notes, lyrics and chord changes.
    const maxStart = Math.max(0, bars * barSteps - steps);
    const start = Math.max(0, Math.min(maxStart, anchorStep - steps * 0.3));
    const firstBar = Math.floor(start / barSteps);
    const visibleBars = Math.min(bars - firstBar, Math.ceil((start + steps) / barSteps) - firstBar);
    return { page, pageCount, firstBar, barsPerPage, visibleBars, start, steps, stepWidth };
  }
  const firstBar = page * barsPerPage;
  const visibleBars = Math.min(barsPerPage, bars - firstBar);
  return { page, pageCount, firstBar, barsPerPage, visibleBars, start: firstBar * barSteps,
    steps: visibleBars * barSteps, stepWidth };
}
