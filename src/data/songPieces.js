import { REPERTOIRE } from './repertoire.js';
import { SONG_VERSES } from './songVerses.js';
import { jingleScore, JINGLE_FORM } from './jingle.js';
import { getMeter } from '../engine/Transport.js';
import { practicePitch } from './completePieces.js';

// ---------------------------------------------------------------------------
// Brani completi · gli altri canti del repertorio
//
// Ogni canto ha una partitura completa (melodia, accordi, corpo e strumentario)
// e nove lezioni: ascolto, parole, ostinato, xilofono, armonia, strofe,
// ritmo e concerto finale.

export const SONG_ORDER = ['rain', 'hot', 'fra', 'row', 'cai', 'bahia', 'epo', 'hei', 'peixe', 'wish', 'jingle'];

const SONG_INFO = {
  rain: { italian: 'Pioggia, pioggia, vattene', bpm: 84, minutes: 40, ...SONG_VERSES.rain },
  hot: { italian: 'Panini caldi', bpm: 88, minutes: 40, ...SONG_VERSES.hot },
  fra: { italian: 'Fra Martino', bpm: 84, minutes: 45, ...SONG_VERSES.fra },
  row: { italian: 'Rema, rema, rema la barca', bpm: 72, minutes: 45, ...SONG_VERSES.row },
  cai: { italian: 'Cadi, cadi palloncino', bpm: 88, minutes: 45, ...SONG_VERSES.cai },
  bahia: { italian: 'A Bahia c’è', bpm: 88, minutes: 45, ...SONG_VERSES.bahia },
  epo: { italian: 'Epo i tai tai e', bpm: 84, minutes: 45, ...SONG_VERSES.epo },
  hei: { italian: 'Hei tama tū tama', bpm: 84, minutes: 45, ...SONG_VERSES.hei },
  peixe: { italian: 'Pesce vivo', bpm: 92, minutes: 50, ...SONG_VERSES.peixe },
  wish: { italian: 'Ti auguriamo un buon Natale', bpm: 88, minutes: 45, ...SONG_VERSES.wish },
  jingle: { italian: 'Jingle Bells', bpm: 108, minutes: 45, ...SONG_VERSES.jingle },
};

const PART_META = {
  voce1: {
    section: 'melody', title: 'Voce · la melodia',
    description: 'Canta la melodia del brano con il testo.',
    goal: 'Cantare la melodia a tempo, con le parole e senza perdere l’intonazione.',
    count: 'Segui i segni delle mani e respira alla fine di ogni frase.',
    hint: 'Impara una frase per volta: ascolta, ripeti, poi unisci.',
  },
  xilo: {
    section: 'melody', title: 'Xilofono · la melodia',
    description: 'La melodia del brano alle bacchette, nell’ottava Do4–Do5.',
    goal: 'Suonare la melodia allo xilofono con bacchette alternate e suono pieno.',
    count: 'Canta la nota mentre la suoni: se la voce c’è, l’altezza è giusta.',
    hint: 'Colpo al centro della barra, rimbalzo morbido.',
  },
  corpoParole: {
    section: 'rhythm', title: 'Body percussion · le parole',
    description: 'Mani sulle nuove sillabe e piedi sul primo tempo. Potete dividervi in due gruppi.',
    goal: 'Battere il ritmo del testo con i piedi che tengono la pulsazione.',
    count: 'Batti le mani quando inizia una sillaba. Non ribattere se la stessa vocale continua.',
    hint: 'Il clap resta leggero: la voce comanda.',
  },
  corpoOstinato: {
    section: 'rhythm', title: 'Body percussion · ostinato',
    description: 'Piedi, cosce, petto, clap: un gesto per pulsazione.',
    goal: 'Tenere l’ostinato senza farlo cambiare quando la melodia si muove.',
    count: 'Piedi, cosce, petto, clap. Poi ricomincia.',
    hint: 'Conta solo le prime due battute: dopo il gesto cammina da solo.',
  },
  voce2: {
    section: 'melody', title: 'Voce 2 · armonia',
    description: 'La voce B si muove sopra o sotto la melodia.',
    goal: 'Cantare la seconda parte a tempo senza coprire la melodia.',
    count: 'Ascolta la tua parte da sola, poi uniscila alla melodia.',
    hint: 'Mantieni il tuo suono anche quando l’altra voce è più vicina.',
  },
  orff: {
    section: 'rhythm', title: 'Strumentario Orff',
    description: 'Tamburello sul primo tempo, legnetti e nacchere sui tempi forti, triangolo sulle frasi dispari.',
    goal: 'Tenere la griglia ritmica senza coprire la melodia.',
    count: 'Tamburello, legnetti, nacchere, legnetti.',
    hint: 'Suona leggero: lo strumentario accompagna.',
  },
};

const OSTINATO = ['feet', 'thighs', 'chest', 'clap'];

function meter(song) {
  return getMeter(song.timeSignature);
}

function melodyTrack(song) {
  return song.notes.map((note, index) => ({
    ...note,
    id: `voce-${index}`,
    instrument: 'flute',
    velocity: note.isRest ? note.velocity : 78,
  }));
}

function wordsTrack(song) {
  const notes = song.notes.filter(note => !note.isRest && note.lyric && note.lyric !== '_').map((note, index) => ({
    id: `parole-${index}`, step: note.step, duration: 2, sound: 'clap', rowId: 'clap', velocity: 60,
    lyric: note.lyric,
  }));
  const { barSteps } = meter(song);
  for (let step = 0; step < song.totalSteps; step += barSteps) {
    notes.push({ id: `piedi-${step}`, step, duration: 2, sound: 'feet', rowId: 'feet', velocity: 70 });
  }
  return notes.sort((a, b) => a.step - b.step);
}

function ostinatoTrack(song) {
  const { barSteps, pulseSteps, pulses } = meter(song);
  const notes = [];
  for (let bar = 0; bar * barSteps < song.totalSteps; bar++) {
    for (let pulse = 0; pulse < pulses; pulse++) {
      const step = bar * barSteps + pulse * pulseSteps;
      if (step >= song.totalSteps) continue;
      const sound = OSTINATO[pulse % OSTINATO.length];
      notes.push({ id: `ostinato-${step}`, step, duration: 2, sound, rowId: sound, velocity: 56 + pulse * 2 });
    }
  }
  return notes;
}

function orffTrack(song) {
  const { barSteps, pulseSteps, pulses } = meter(song);
  const notes = [];
  for (let bar = 0; bar * barSteps < song.totalSteps; bar++) {
    const base = bar * barSteps;
    notes.push({ id: `tamb-${bar}`, step: base, duration: 2, sound: 'tambourine', rowId: 'tambourine', velocity: 54 });
    if (pulses >= 2) {
      notes.push({ id: `claves-${bar}-2`, step: base + pulseSteps, duration: 2, sound: 'claves', rowId: 'claves', velocity: 46 });
    }
    if (pulses >= 3) {
      notes.push({ id: `nacchere-${bar}`, step: base + 2 * pulseSteps, duration: 2, sound: 'tick', rowId: 'tick', velocity: 42 });
    }
    if (pulses >= 4) {
      notes.push({ id: `claves-${bar}-4`, step: base + 3 * pulseSteps, duration: 2, sound: 'claves', rowId: 'claves', velocity: 46 });
    }
    if (bar % 2 === 0) {
      // Il triangolo va in levare, non sullo stesso colpo del tamburello.
      notes.push({ id: `triangolo-${bar}`, step: base + 2, duration: 2, sound: 'triangle', rowId: 'triangle', velocity: 40 });
    }
  }
  return notes.filter(note => note.step < song.totalSteps)
    .map(note => ({ ...note, duration: Math.min(note.duration, song.totalSteps - note.step) }));
}

// Terze nella tessitura Do4–Do5: sopra Do/Re, sotto le altre altezze previste.
const THIRD_BELOW = {
  60: 64, 62: 65, 64: 60, 65: 62, 67: 64, 69: 65, 70: 67, 71: 67, 72: 69, 74: 71, 76: 72,
};
const PITCH_BY_MIDI = {
  60: 'DO', 62: 'RE', 64: 'MI', 65: 'FA', 67: 'SOL', 69: 'LA', 71: 'SI', 72: 'DO_HIGH',
};

function harmonyTrack(song, songId) {
  if (songId === 'rain') {
    // Let the first voice lead the replies; give the second group only
    // sustained cues and a short closing phrase over the C harmony.
    return [
      { step: 0, duration: 8, pitch: 'DO' },
      { step: 32, duration: 8, pitch: 'DO' },
      { step: 48, duration: 4, pitch: 'SOL' },
      { step: 56, duration: 8, pitch: 'DO' },
    ].map(note => ({ ...note, id: `voce2-${note.step}`, velocity: 52 }));
  }
  return song.notes.filter(note => !note.isRest && PITCH_BY_MIDI[THIRD_BELOW[note.midi]]).map((note, index) => ({
    id: `voce2-${index}`,
    step: note.step,
    duration: note.duration,
    pitch: PITCH_BY_MIDI[THIRD_BELOW[note.midi]],
    velocity: 52,
  }));
}

function xiloTrack(song, songId) {
  return melodyTrack(song).map(note => {
    if (songId === 'wish' && note.accidental === -1) {
      return { id: note.id, step: note.step, duration: note.duration, isRest: true };
    }
    return { ...note, instrument: 'xylophone', velocity: 72 };
  });
}

function tracksOf(song, songId) {
  return [
    { id: 'voce1', layerId: 'voce1', notes: melodyTrack(song) },
    { id: 'voce2', layerId: 'voce2', notes: harmonyTrack(song, songId) },
    { id: 'xilo', layerId: 'xilo', notes: xiloTrack(song, songId) },
    { id: 'corpoParole', layerId: 'corpoParole', notes: wordsTrack(song) },
    { id: 'corpoOstinato', layerId: 'corpoOstinato', notes: ostinatoTrack(song) },
    { id: 'orff', layerId: 'orff', notes: orffTrack(song) },
  ];
}

export function buildSongScore(songId, layers = null, form) {
  if (songId === 'jingle') {
    const score = jingleScore(layers, form);
    if (layers?.includes('corpoParole')) {
      score.tracks.push({ id: 'corpoParole', layerId: 'corpoParole', notes: wordsTrack(score) });
    }
    return score;
  }
  const song = REPERTOIRE[songId];
  if (!song) return null;
  const wanted = layers ? new Set(layers) : null;
  return {
    id: songId,
    title: song.title,
    timeSignature: song.timeSignature,
    bpm: SONG_INFO[songId].bpm,
    totalSteps: song.totalSteps,
    tracks: tracksOf(song, songId).filter(track => !wanted || wanted.has(track.layerId)),
    chords: song.chords,
    spans: [{ id: songId, title: song.title, first: 0, last: song.totalSteps }],
  };
}

// Una parte eseguibile: stessa forma delle parti del brano Twinkle.
function buildPart(songId, layerId, rawNotes, lesson, score) {
  const meta = PART_META[layerId];
  if (!meta || !rawNotes?.length) return null;
  const barSteps = meter(score).barSteps;
  const sorted = [...rawNotes].filter(note => !note.isRest).sort((a, b) => a.step - b.step);
  if (!sorted.length) return null;
  const first = sorted[0].step;
  const last = Math.max(...sorted.map(note => note.step + note.duration));
  const startBar = Math.floor(first / barSteps);
  const endBar = Math.max(startBar + 1, Math.ceil(last / barSteps));
  const offset = startBar * barSteps;
  const totalSteps = (endBar - startBar) * barSteps;
  const notes = sorted.map((note, index) => {
    const step = Math.max(0, note.step - offset);
    const base = {
      id: `${layerId}-${index}-${note.step}`,
      step,
      duration: Math.max(1, Math.min(note.duration, totalSteps - step)),
      velocity: note.velocity,
    };
    if (meta.section === 'melody') {
      const pitch = practicePitch(note.pitch);
      return { ...base, pitch, rowId: pitch, accidental: note.accidental || 0,
        ...(note.instrument === 'choir' ? { instrument: 'choir', referencePitch: note.referencePitch } : {}),
        ...(layerId === 'voce1' && note.lyric ? { lyric: note.lyric } : {}) };
    }
    return { ...base, sound: note.sound, rowId: note.sound,
      ...(layerId === 'corpoParole' && note.lyric ? { lyric: note.lyric } : {}) };
  });
  const chords = meta.section === 'melody'
    ? (score.chords || []).filter(chord => chord.step >= offset && chord.step < offset + totalSteps)
      .map(chord => ({ ...chord, step: chord.step - offset }))
    : [];
  const gestures = ['piedi', 'cosce', 'petto', 'mani'].slice(0, meter(score).pulses).join(', ');
  const orffPulseNames = ['tamburello', 'legnetti', 'nacchere', 'legnetti'].slice(0, meter(score).pulses);
  const orffCount = `Una pulsazione per strumento: ${orffPulseNames.join(', ')}. Il triangolo entra in levare ogni due battute.`;
  const jingleCount = songId === 'jingle' && {
    corpoOstinato: 'Strofa: piedi sull’uno e mani sul tre. Ritornello e strumentale: quattro semiminime, piedi, shh, shh, shh. Soffia tre «shh» brevi con la voce.',
    orff: 'Tamburo sull’uno, legnetti sul tre.',
    voce2: 'Solo nel ritornello finale. Resta sul Do quando l’accordo è Fa maggiore.',
  }[layerId];
  const count = jingleCount || (layerId === 'corpoOstinato' ? `Un gesto per pulsazione: ${gestures}.`
    : layerId === 'orff' ? orffCount : meta.count);
  return {
    id: `${lesson.id}-${layerId}`,
    lessonId: lesson.id,
    layerId,
    family: layerId === 'xilo' ? 'xilo' : layerId === 'voce1' || layerId === 'voce2' ? 'voce' : layerId === 'orff' ? 'orff' : 'corpo',
    label: meta.title,
    who: layerId === 'voce1' ? 'Coro' : layerId === 'voce2' ? 'Coro B' : layerId === 'xilo' ? 'Xilofono' : layerId === 'orff' ? '4–5 allievi' : '8–10 allievi',
    section: meta.section,
    title: `${lesson.number}. ${meta.title}`,
    description: layerId === 'corpoOstinato' || layerId === 'orff' ? count : meta.description,
    goal: meta.goal,
    howToCount: count,
    hint: meta.hint,
    explanation: { goal: meta.goal, howToCount: count, hint: meta.hint },
    bpm: lesson.bpm,
    timeSignature: score.timeSignature,
    totalSteps,
    bars: totalSteps / barSteps,
    entryBar: startBar + 1,
    staffType: 'single',
    allowedPitches: meta.section === 'melody' ? [...new Set(notes.map(note => note.pitch))] : undefined,
    allowedSounds: meta.section === 'rhythm' ? [...new Set(notes.map(note => note.sound))] : undefined,
    chords,
    targetNotes: notes,
  };
}

export function buildSongParts(songId, lesson) {
  const score = buildSongScore(songId, lesson.play.layers, lesson.play.form);
  if (!score) return [];
  return score.tracks
    .map(track => buildPart(songId, track.layerId, track.notes, lesson, score))
    .filter(Boolean);
}

export function buildSongFullScore(songId) {
  return buildSongScore(songId);
}

export function buildSongMelodyScore(songId) {
  if (songId === 'jingle') return jingleScore();
  const song = REPERTOIRE[songId];
  if (!song) return null;
  return {
    title: song.title,
    timeSignature: song.timeSignature,
    totalSteps: song.totalSteps,
    notes: song.notes,
    chords: song.chords,
    dynamics: song.dynamics,
  };
}

// ---------------------------------------------------------------------------
// Cinque lezioni per canto

function lessonText(songId, stage, song) {
  const bars = stage.form ? stage.form.length * 16 : Math.ceil(song.totalSteps / meter(song).barSteps);
  const { pulses } = meter(song);
  const gestures = songId === 'jingle' ? 'piedi, shh, shh, shh' : ['piedi', 'cosce', 'petto', 'mani'].slice(0, pulses).join(', ');
  const info = SONG_INFO[songId];
  const title = song.title;
  const firstNotes = song.notes.filter(note => !note.isRest).slice(0, 8)
    .map(note => note.pitch.replace('_HIGH', '²').toLowerCase().replace(/^./, c => c.toUpperCase()))
    .join(' ');
  const repeatsChorus = info.verses?.length > 1 && info.verses[0] === info.verses[1];
  const templates = {
    L1: {
      goal: `Ascoltare ${title} per intero e riconoscere la forma: ${bars} battute e le frasi che tornano.`,
      steps: [
        { title: 'Primo ascolto', minutes: 8, detail: 'Ascolta il brano senza parlare. Alza una mano quando torna la prima frase.' },
        { title: 'Le frasi', minutes: 12, detail: 'Conta le battute e segna con un cenno l’inizio di ogni frase. Non serve ancora cantare.' },
        { title: 'La pulsazione', minutes: 10, detail: 'Batti il tempo con i piedi, poi solo sull’uno. Il maestro dice «fermi» e la classe si ferma insieme.' },
        { title: 'Eco vocale', minutes: 10, detail: `Il maestro canta una frase e la classe la ripete su «la». Le prime note sono: ${firstNotes}.` },
      ],
      groups: [{ name: 'Tutti', who: 'classe intera', task: 'In cerchio: ascolto, pulsazione, eco vocale.' }],
    },
    L2: {
      goal: 'Dire, battere e cantare il testo, scoprendo che il ritmo delle parole segue la melodia.',
      steps: [
        { title: 'Il testo parlato', minutes: 10, detail: 'Quattro battute per volta, senza musica. La voce resta parlata e ritmica.' },
        { title: 'Dal parlato al battuto', minutes: 10, detail: 'Prima le mani con la voce, poi la voce va dentro e restano le mani.' },
        { title: 'Le durate del testo', minutes: 10, detail: 'Individua sul rigo dove la voce si allunga. Apri le braccia per tutta la durata del suono.' },
        { title: 'Canto e mani', minutes: 15, detail: 'Si canta il testo e si battono le parole. Un gruppo esegue, l’altro ascolta.' },
      ],
      groups: [
        { name: 'Gruppo A', who: 'metà classe', task: 'Dice e batte il testo.' },
        { name: 'Gruppo B', who: 'l’altra metà', task: 'Ascolta e segnala i punti in cui il ritmo si allunga.' },
      ],
    },
    L3: {
      goal: `Eseguire l’ostinato del corpo: ${gestures}, un gesto per pulsazione sotto la melodia.`,
      steps: [
        { title: 'Il cerchio', minutes: 10, detail: `${pulses} appoggi per battuta: ${gestures}. ${song.timeSignature === '6/8' ? 'Conta tre crome per ogni appoggio.' : 'Riparti dal primo gesto a ogni battuta.'}` },
        { title: 'Sotto la voce', minutes: 12, detail: 'Il maestro canta, la classe suona. Poi si scambiano.' },
        { title: 'Le parole non comandano', minutes: 10, detail: 'L’ostinato resta uguale anche quando la melodia si muove.' },
        { title: `Un giro · ${bars} battute`, minutes: 13, detail: 'Ostinato e voce. Chi perde il gesto rientra al battito dei piedi.' },
      ],
      groups: [
        { name: 'Body percussion', who: '8–10 allievi', task: 'Ostinato, prima da solo, poi sotto il canto.' },
        { name: 'Voci', who: '10–12 allievi', task: 'Canta e non lascia che il gesto cambi il tempo.' },
      ],
    },
    L4: {
      goal: 'Portare la melodia allo xilofono, nell’ottava Do4–Do5, con bacchette alternate.',
      steps: [
        { title: 'La tecnica', minutes: 10, detail: 'Bacchette alternate, rimbalzo sul legno, colpo al centro della barra.' },
        { title: 'Una frase', minutes: 12, detail: 'Suona la prima frase, due battute per volta. Canta la nota mentre la suoni.' },
        { title: 'Tutta la melodia', minutes: 15, detail: 'Unisci le frasi. Rallenta nei passaggi difficili e riprendi a tempo.' },
        { title: 'Con il corpo', minutes: 8, detail: 'La base contiene solo lo xilofono. Un gruppo aggiunge dal vivo il ritmo delle parole. Se lo xilofono diatonico incontra una pausa al posto di un’alterazione, lascia quella nota alla voce.' },
      ],
      groups: [
        { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia, due battute per volta.' },
        { name: 'Coro', who: 'resto della classe', task: 'Ascolta e riconosce le frasi; canta dentro, senza voce.' },
      ],
    },
    L5: {
      goal: 'Cantare la seconda voce: ascolta dove sta sopra o sotto la melodia e mantieni il tuo ruolo.',
      steps: [
        { title: 'Due altezze', minutes: 10, detail: 'Ascolta un frammento di ciascuna voce. Canta la seconda su «la» e indica se sale sopra o scende sotto la melodia.' },
        { title: 'Le due voci', minutes: 12, detail: 'Il maestro canta la melodia, la classe canta l’armonia. Poi si cambia.' },
        { title: 'Voce 2 sotto la voce 1', minutes: 12, detail: 'Metà classe canta la melodia, l’altra metà l’armonia. Poi si scambiano.' },
        { title: 'Equilibrio', minutes: 11, detail: 'La voce 2 resta sotto: si sente, ma non copre la melodia.' },
      ],
      groups: [
        { name: 'Coro A', who: 'metà classe', task: 'Canta la melodia.' },
        { name: 'Coro B', who: 'l’altra metà', task: 'Canta la parte segnata come seconda voce.' },
      ],
    },
    L6: {
      goal: repeatsChorus
        ? `Cantare il coro di ${title} con testo e corpo. La seconda strofa ripete il coro: serve a consolidare il testo e il finale.`
        : `Cantare la prima strofa di ${title} con testo e corpo. La seconda strofa ha lo stesso ritmo e un testo nuovo.`,
      steps: [
        { title: 'La prima strofa', minutes: 10, detail: 'Leggi la strofa qui sotto, una frase per volta. Poi canta il testo sulla melodia.' },
        { title: 'Testo e piedi', minutes: 12, detail: 'Le parole vanno con il clap; i piedi tengono la pulsazione.' },
        { title: 'Le due strofe', minutes: 12, detail: repeatsChorus
          ? 'Leggi anche la seconda strofa: ripete lo stesso testo. Il testo resta uguale, la melodia resta uguale.'
          : 'Leggi anche la seconda strofa e confrontala con la prima: cambia il testo, resta la melodia. La seconda strofa si canta nella lezione 7.' },
        { title: 'Prova di strofa', minutes: 11, detail: 'Canta la prima strofa due volte, senza fermarti. Chi sbaglia rientra al battito dei piedi.' },
      ],
      groups: [
        { name: 'Coro', who: 'classe intera', task: 'Canta la prima strofa con testo.' },
        { name: 'Body percussion', who: '8–10 allievi', task: 'Tiene il ritmo delle parole e la pulsazione.' },
      ],
    },
    L7: {
      goal: repeatsChorus
        ? `Cantare il coro di ${title} una seconda volta: la ripresa consolida il testo e il finale. La variazione strumentale accompagna il canto.`
        : `Cantare la seconda strofa di ${title}: il testo cambia, la melodia resta. La variazione strumentale accompagna il canto.`,
      steps: [
        { title: 'La seconda strofa', minutes: 10, detail: repeatsChorus
          ? 'Rileggi il coro qui sotto. Poi cantalo una seconda volta sulla stessa melodia.'
          : 'Leggi la strofa qui sotto. Dilla, poi cantala sulla stessa melodia della prima.' },
        { title: 'Xilofono e strumentario', minutes: 12, detail: 'Xilofono sulla melodia, strumentario sul ritmo. La voce ascolta.' },
        { title: 'Entra la voce', minutes: 12, detail: repeatsChorus
          ? 'La voce canta di nuovo il coro sopra la base strumentale.'
          : 'La voce canta il nuovo testo sopra la base strumentale.' },
        { title: 'Le due strofe di fila', minutes: 11, detail: repeatsChorus
          ? 'Canta il coro due volte senza fermarti. Il testo resta uguale, il tempo resta.'
          : 'Canta la prima e la seconda strofa senza fermarti. Il testo cambia, il tempo resta.' },
      ],
      groups: [
        { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia della seconda strofa.' },
        { name: 'Strumentario', who: '4–5 allievi', task: 'Ritmo della seconda strofa.' },
        { name: 'Coro', who: 'classe intera', task: 'Canta la seconda strofa.' },
      ],
    },
    L8: {
      goal: 'Unire armonia, ostinato del corpo e strumentario: il ritmo tiene, l’armonia sostiene.',
      steps: [
        { title: 'La griglia', minutes: 12, detail: 'Ostinato e strumentario senza voci: deve restare fermo.' },
        { title: 'Entra l’armonia', minutes: 12, detail: 'Prova la seconda voce da sola prima di aggiungere l’ostinato.' },
        { title: 'Melodia e armonia', minutes: 12, detail: 'Le due voci insieme; il corpo resta leggero.' },
        { title: 'Prova di insieme', minutes: 9, detail: 'Tutto di fila. Il maestro segnala solo gli ingressi.' },
      ],
      groups: [
        { name: 'Coro A', who: 'metà classe', task: 'Melodia.' },
        { name: 'Coro B', who: 'l’altra metà', task: 'Armonia.' },
        { name: 'Body percussion', who: '8–10 allievi', task: 'Ostinato e strumentario.' },
      ],
    },
    L9: {
      goal: `Mettere insieme tutto: voce, armonia, xilofono, corpo e strumentario per eseguire ${title} dall’inizio alla fine.`,
      steps: [
        { title: 'La base', minutes: 12, detail: 'Xilofono, corpo e strumentario senza voce. Deve già essere musicale.' },
        { title: 'Entrano le voci', minutes: 12, detail: 'Melodia e armonia sopra la base. Poi si aggiungono le parole.' },
        { title: 'Equilibrio', minutes: 12, detail: 'La voce in primo piano, l’armonia sotto, il corpo leggero, lo strumentario discreto.' },
        { title: 'Prova completa', minutes: 14, detail: 'Tutto di fila, senza fermarsi. Registra e riascolta una volta.' },
      ],
      groups: [
        { name: 'Tutti', who: 'classe intera', task: 'Coro, armonia, xilofono, corpo e strumentario insieme.' },
        { name: 'Maestro', who: 'conduce', task: 'Ingressi, respiri e chiusa con la bacchetta.' },
      ],
    },
  };
  const text = templates[stage.id];
  if (songId === 'jingle') {
    if (stage.id === 'L1') text.goal = `Ascolta le cinque sezioni. ${info.verseNote}`;
    if (stage.id === 'L3') text.steps[0].detail = 'Piedi sull’uno. Sui tempi 2, 3 e 4 fai tre «shh» leggeri con la voce, come sonagli.';
    if (stage.id === 'L4') text.steps[3].detail = 'Suona solo il ritornello. Un gruppo accompagna: piedi, shh, shh, shh.';
    if (stage.id === 'L5') text.goal = 'Canta la seconda voce del ritornello finale. Sul Fa maggiore resta sul Do.';
    if (stage.id === 'L6' || stage.id === 'L7') {
      const orff = stage.id === 'L7';
      const rhythm = orff ? 'Tamburo sull’uno, legnetti sul tre.' : 'Piedi sull’uno, mani sul tre.';
      text.goal = `Cantare la prima strofa all’unisono. ${rhythm}`;
      text.steps = [
        { title: 'Il testo', minutes: 10, detail: 'Recita «Dashing through the snow» e continua una frase alla volta.' },
        { title: 'L’accompagnamento', minutes: 12, detail: rhythm },
        { title: 'Entra il coro', minutes: 12, detail: 'Canta la melodia sopra il ritmo e tieni le note lunghe.' },
        { title: 'Il passaggio', minutes: 11, detail: orff ? 'Dopo «Oh!» lascia il posto allo xilofono e al corpo.' : 'Dopo «Oh!» entra nel ritornello con piedi, shh, shh, shh.' },
      ];
      text.groups = [{ name: 'Coro', who: 'Voci', task: 'Prima strofa all’unisono.' },
        { name: orff ? 'Orff' : 'Body percussion', who: 'Accompagnamento', task: rhythm }];
    }
    if (stage.id === 'L9') text.goal = info.verseNote;
  }
  return text;
}

export const SONG_PIECES = Object.fromEntries(SONG_ORDER.map(songId => {
  const song = REPERTOIRE[songId];
  const info = SONG_INFO[songId];
  const totalSteps = songId === 'jingle' ? JINGLE_FORM.length * song.totalSteps / 2 : song.totalSteps;
  const bars = Math.ceil(totalSteps / meter(song).barSteps);
  const repeatsChorus = info.verses?.length > 1 && info.verses[0] === info.verses[1];
  const stages = [
    { id: 'L1', phase: 'Fondamenta', title: 'Ascolto e forma', focus: 'Riconoscere il brano', minutes: 40, layers: ['voce1'] },
    { id: 'L2', phase: 'Fondamenta', title: 'Le parole in ritmo', focus: 'Testo e pulsazione', minutes: 45, layers: ['voce1', 'corpoParole'] },
    { id: 'L3', phase: 'Strumenti', title: 'Il corpo in ostinato', focus: `Ostinato in ${song.timeSignature}`, minutes: 45, layers: ['voce1', 'corpoOstinato'] },
    { id: 'L4', phase: 'Strumenti', title: 'La melodia allo xilofono', focus: 'Melodia alle bacchette', minutes: 45, layers: ['xilo'] },
    { id: 'L5', phase: 'Voci', title: 'La seconda voce', focus: 'Armonia sotto la melodia', minutes: 45, layers: ['voce1', 'voce2'] },
    { id: 'L6', phase: 'Voci', title: repeatsChorus ? 'Il coro' : 'Prima strofa', focus: 'Testo, corpo e pulsazione', minutes: 45, layers: ['voce1', 'corpoParole'], verseIndexes: [0, 1] },
    { id: 'L7', phase: 'Montaggio', title: repeatsChorus ? 'Ripresa del coro' : 'Seconda strofa', focus: repeatsChorus ? 'Il coro una seconda volta' : 'Nuovo testo e variazione', minutes: 45, layers: ['voce1', 'xilo', 'orff'], verseIndexes: [1] },
    { id: 'L8', phase: 'Montaggio', title: 'Ritmo e armonia', focus: 'Armonia e ostinato', minutes: 45, layers: ['voce2', 'corpoOstinato', 'orff'] },
    { id: 'L9', phase: 'Concerto', title: 'Tutti insieme', focus: 'Il brano completo', minutes: info.minutes, layers: ['voce1', 'voce2', 'xilo', 'corpoOstinato', 'orff'] },
  ];
  if (songId === 'jingle') {
    const forms = [JINGLE_FORM, ['verse'], ['chorus'], ['solo'], ['finale'],
      ['verse'], ['reprise'], ['finale'], JINGLE_FORM];
    stages.forEach((stage, i) => { stage.form = forms[i]; });
    stages[0].layers = stages[8].layers;
    Object.assign(stages[3], { title: 'Il ritornello allo xilofono' });
    Object.assign(stages[5], { layers: ['voce1', 'corpoOstinato'], verseIndexes: [0] });
    Object.assign(stages[6], { title: 'Ripresa della prima strofa', focus: 'Voce e Orff', layers: ['voce1', 'orff'], verseIndexes: [0] });
    stages[7].layers.unshift('voce1');
    stages[8].verseIndexes = [0, 1];
  }
  const lessons = stages.map((stage, index) => {
    const text = lessonText(songId, stage, song);
    const steps = stage.id === 'L9' ? text.steps.map((step, stepIndex) => ({
      ...step,
      minutes: ({ 40: [8, 10, 10, 12], 45: [10, 10, 12, 13] }[stage.minutes]?.[stepIndex] ?? step.minutes),
    })) : text.steps;
    const previousLayers = stages[index - 1]?.layers || [];
    const enters = stage.layers.filter(layer => !previousLayers.includes(layer));
    const exits = previousLayers.filter(layer => !stage.layers.includes(layer));
    return {
      id: `${songId}-${stage.id}`,
      songId,
      number: index + 1,
      phase: stage.phase,
      title: stage.title,
      focus: stage.focus,
      minutes: stage.minutes,
      bpm: info.bpm,
      play: { layers: stage.layers, form: stage.form,
        bars: stage.form ? stage.form.length * 16 : bars },
      goal: text.goal,
      steps,
      groups: text.groups,
      verses: (stage.verseIndexes || []).map(index => ({
        number: index + 1,
        text: info.verses[index],
        source: info.verseSources?.[index] || null,
      })),
      success: 'La classe esegue la parte senza fermarsi e con un suono pulito.',
      tip: 'Meglio lento e fermo che veloce e incerto: il tempo si costruisce insieme.',
      adds: index === stages.length - 1
        ? 'Ultimo passo: il brano è completo, dall’inizio alla fine.'
        : [
          enters.length ? `Entrano: ${enters.map(layer => PART_META[layer].title).join(', ')}.` : '',
          exits.length ? `Si fermano: ${exits.map(layer => PART_META[layer].title).join(', ')}.` : '',
        ].filter(Boolean).join(' '),
    };
  });
  return [songId, {
    id: songId,
    song,
    italian: info.italian,
    bpm: info.bpm,
    bars,
    totalSteps,
    labels: info.labels,
    timeSignature: song.timeSignature,
    verses: info.verses || null,
    verseSources: info.verseSources || null,
    verseNote: info.verseNote || '',
    lessons,
  }];
}));

export function summaryOf(songId) {
  return SONG_PIECES[songId] || null;
}
