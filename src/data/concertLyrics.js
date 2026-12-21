export const CONCERT_BREAKS = {
  R8: 'twinkle', R16: 'peixe', R24: 'bahia', R36: 'epo', R42: 'cai', R48: 'peixe',
  M8: 'rain', M14: 'hot', M15: 'epo', M22: 'twinkle', M30: 'fra', M39: 'peixe',
};

// Usa gli attacchi della voce, compresi quelli aggiunti nella seconda strofa.
// Il trattino unisce le sillabe e "_" prolunga la parola su più note.
export function concertWords(score,part='voce1') {
  const voice = score.tracks.filter(t => t.layerId === part).flatMap(t => t.notes);
  return score.spans.map(span => {
    const words = [];
    let join = false;
    for (const note of voice) {
      if (note.step < span.first || note.step >= span.last || note.isRest || !note.lyric) continue;
      const end = note.step + note.duration;
      if (note.lyric === '_') {
        if (words.length) words.at(-1).end = end;
        continue;
      }
      const text = note.lyric.replace(/-$/, '');
      if (join) {
        words.at(-1).text += text;
        words.at(-1).end = end;
      } else {
        words.push({ text, step: note.step, end });
      }
      join = note.lyric.endsWith('-');
    }
    return { ...span, words };
  });
}
