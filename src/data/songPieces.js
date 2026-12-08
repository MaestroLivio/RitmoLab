import { REPERTOIRE } from './repertoire.js';
import { getMeter } from '../engine/Transport.js';
import { practicePitch } from './completePieces.js';

// ---------------------------------------------------------------------------
// Brani completi · gli altri canti del repertorio
//
// Ogni canto ha una partitura completa (melodia, accordi, corpo e strumentario)
// e cinque lezioni: ascolto, parole, ostinato, xilofono, tutti insieme.

export const SONG_ORDER = ['rain', 'hot', 'fra', 'row', 'cai', 'bahia', 'epo', 'hei', 'peixe'];

const SONG_INFO = {
  rain: { italian: 'Pioggia, pioggia, vattene', bpm: 84, minutes: 40 },
  hot: { italian: 'Panini caldi', bpm: 88, minutes: 40 },
  fra: { italian: 'Fra Martino', bpm: 84, minutes: 45 },
  row: { italian: 'Rema, rema, rema la barca', bpm: 72, minutes: 45 },
  cai: { italian: 'Cadi, cadi palloncino', bpm: 88, minutes: 45 },
  bahia: { italian: 'A Bahia c’è', bpm: 88, minutes: 45 },
  epo: { italian: 'Epo i tai tai e', bpm: 84, minutes: 45 },
  hei: { italian: 'Hei tama tū tama', bpm: 84, minutes: 45 },
  peixe: { italian: 'Pesce vivo', bpm: 92, minutes: 50 },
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
    description: 'Clap sul ritmo delle parole e piedi sul primo tempo.',
    goal: 'Battere il ritmo del testo con i piedi che tengono la pulsazione.',
    count: 'Il clap segue le sillabe, i piedi battono solo l’uno.',
    hint: 'Il clap resta leggero: la voce comanda.',
  },
  corpoOstinato: {
    section: 'rhythm', title: 'Body percussion · ostinato',
    description: 'Piedi, cosce, petto, clap: un gesto per pulsazione.',
    goal: 'Tenere l’ostinato senza farlo cambiare quando la melodia si muove.',
    count: 'Piedi, cosce, petto, clap. Poi ricomincia.',
    hint: 'Conta solo le prime due battute: dopo il gesto cammina da solo.',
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
  const notes = song.notes.filter(note => !note.isRest).map((note, index) => ({
    id: `parole-${index}`, step: note.step, duration: 2, sound: 'clap', rowId: 'clap', velocity: 60,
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
      notes.push({ id: `triangolo-${bar}`, step: base, duration: 2, sound: 'triangle', rowId: 'triangle', velocity: 40 });
    }
  }
  return notes;
}

function tracksOf(song) {
  return [
    { id: 'voce1', layerId: 'voce1', notes: melodyTrack(song) },
    { id: 'xilo', layerId: 'xilo', notes: melodyTrack(song).map(note => ({ ...note, instrument: 'xylophone', velocity: 72 })) },
    { id: 'corpoParole', layerId: 'corpoParole', notes: wordsTrack(song) },
    { id: 'corpoOstinato', layerId: 'corpoOstinato', notes: ostinatoTrack(song) },
    { id: 'orff', layerId: 'orff', notes: orffTrack(song) },
  ];
}

export function buildSongScore(songId, layers = null) {
  const song = REPERTOIRE[songId];
  if (!song) return null;
  const wanted = layers ? new Set(layers) : null;
  return {
    id: songId,
    title: song.title,
    timeSignature: song.timeSignature,
    bpm: SONG_INFO[songId].bpm,
    totalSteps: song.totalSteps,
    tracks: tracksOf(song).filter(track => !wanted || wanted.has(track.layerId)),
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
    return meta.section === 'melody'
      ? { ...base, pitch: practicePitch(note.pitch), rowId: practicePitch(note.pitch) }
      : { ...base, sound: note.sound, rowId: note.sound };
  });
  const chords = meta.section === 'melody'
    ? (score.chords || []).filter(chord => chord.step >= offset && chord.step < offset + totalSteps)
      .map(chord => ({ ...chord, step: chord.step - offset }))
    : [];
  return {
    id: `${lesson.id}-${layerId}`,
    lessonId: lesson.id,
    layerId,
    family: layerId === 'xilo' ? 'xilo' : layerId === 'voce1' ? 'voce' : layerId === 'orff' ? 'orff' : 'corpo',
    label: meta.title,
    who: layerId === 'voce1' ? 'Coro' : layerId === 'xilo' ? 'Xilofono' : layerId === 'orff' ? '4–5 allievi' : '8–10 allievi',
    section: meta.section,
    title: `${lesson.number}. ${meta.title}`,
    description: meta.description,
    goal: meta.goal,
    howToCount: meta.count,
    hint: meta.hint,
    explanation: { goal: meta.goal, howToCount: meta.count, hint: meta.hint },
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
  const score = buildSongScore(songId, lesson.play.layers);
  if (!score) return [];
  return score.tracks
    .map(track => buildPart(songId, track.layerId, track.notes, lesson, score))
    .filter(Boolean);
}

export function buildSongFullScore(songId) {
  return buildSongScore(songId);
}

export function buildSongMelodyScore(songId) {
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
  const bars = Math.ceil(song.totalSteps / meter(song).barSteps);
  const info = SONG_INFO[songId];
  const title = song.title;
  const firstNotes = song.notes.filter(note => !note.isRest).slice(0, 8)
    .map(note => note.pitch.replace('_HIGH', '²').toLowerCase().replace(/^./, c => c.toUpperCase()))
    .join(' ');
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
        { title: 'La minima di fine frase', minutes: 10, detail: 'L’ultima parola di ogni frase si allunga: le braccia si aprono e restano aperte.' },
        { title: 'Canto e mani', minutes: 15, detail: 'Si canta il testo e si battono le parole. Un gruppo esegue, l’altro ascolta.' },
      ],
      groups: [
        { name: 'Gruppo A', who: 'metà classe', task: 'Dice e batte il testo.' },
        { name: 'Gruppo B', who: 'l’altra metà', task: 'Ascolta e segnala i punti in cui il ritmo si allunga.' },
      ],
    },
    L3: {
      goal: 'Eseguire l’ostinato del corpo: piedi, cosce, petto, clap, uno per pulsazione, sotto la melodia.',
      steps: [
        { title: 'Il cerchio', minutes: 10, detail: 'Piede, coscia, petto, clap. Quattro gesti che tornano.' },
        { title: 'Sotto la voce', minutes: 12, detail: 'Il maestro canta, la classe suona. Poi si scambiano.' },
        { title: 'Le parole non comandano', minutes: 10, detail: 'L’ostinato resta uguale anche quando la melodia si muove.' },
        { title: 'Dodici battute', minutes: 13, detail: 'Ostinato e voce. Chi perde il gesto rientra al battito dei piedi.' },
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
        { title: 'Con il corpo', minutes: 8, detail: 'Lo xilofono suona e il gruppo corpo batte il ritmo delle parole.' },
      ],
      groups: [
        { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia, due battute per volta.' },
        { name: 'Coro', who: 'resto della classe', task: 'Ascolta e riconosce le frasi; canta dentro, senza voce.' },
      ],
    },
    L5: {
      goal: `Mettere insieme tutto: voce, xilofono, corpo e strumentario per eseguire ${title} dall’inizio alla fine.`,
      steps: [
        { title: 'La base', minutes: 12, detail: 'Xilofono, corpo e strumentario senza voce. Deve già essere musicale.' },
        { title: 'Entra la voce', minutes: 12, detail: 'La melodia sopra la base. Poi si aggiungono le parole.' },
        { title: 'Equilibrio', minutes: 12, detail: 'La voce in primo piano, il corpo leggero, lo strumentario discreto.' },
        { title: 'Prova completa', minutes: 14, detail: 'Tutto di fila, senza fermarsi. Registra e riascolta una volta.' },
      ],
      groups: [
        { name: 'Tutti', who: 'classe intera', task: 'Coro, xilofono, corpo e strumentario insieme.' },
        { name: 'Maestro', who: 'conduce', task: 'Ingressi, respiri e chiusa con la bacchetta.' },
      ],
    },
  };
  return templates[stage.id];
}

export const SONG_PIECES = Object.fromEntries(SONG_ORDER.map(songId => {
  const song = REPERTOIRE[songId];
  const info = SONG_INFO[songId];
  const bars = Math.ceil(song.totalSteps / meter(song).barSteps);
  const stages = [
    { id: 'L1', phase: 'Fondamenta', title: 'Ascolto e forma', focus: 'Riconoscere il brano', minutes: 40, layers: ['voce1'] },
    { id: 'L2', phase: 'Fondamenta', title: 'Le parole in ritmo', focus: 'Testo e pulsazione', minutes: 45, layers: ['voce1', 'corpoParole'] },
    { id: 'L3', phase: 'Strumenti', title: 'Il corpo in ostinato', focus: 'Ostinato 1-2-3-4', minutes: 45, layers: ['voce1', 'corpoOstinato'] },
    { id: 'L4', phase: 'Strumenti', title: 'La melodia allo xilofono', focus: 'Melodia alle bacchette', minutes: 45, layers: ['xilo'] },
    { id: 'L5', phase: 'Concerto', title: 'Tutti insieme', focus: 'Il brano completo', minutes: info.minutes, layers: null },
  ];
  const lessons = stages.map((stage, index) => {
    const text = lessonText(songId, stage, song);
    return {
      id: `${songId}-${stage.id}`,
      songId,
      number: index + 1,
      phase: stage.phase,
      title: stage.title,
      focus: stage.focus,
      minutes: stage.minutes,
      bpm: info.bpm,
      play: { layers: stage.layers, bars },
      goal: text.goal,
      steps: text.steps,
      groups: text.groups,
      success: 'La classe esegue la parte senza fermarsi e con un suono pulito.',
      tip: 'Meglio lento e fermo che veloce e incerto: il tempo si costruisce insieme.',
      adds: index === stages.length - 1
        ? 'Ultimo passo: il brano è completo, dall’inizio alla fine.'
        : `Passo ${index + 1}: si aggiunge un piano, i precedenti restano.`,
    };
  });
  return [songId, {
    id: songId,
    song,
    italian: info.italian,
    bpm: info.bpm,
    bars,
    totalSteps: song.totalSteps,
    timeSignature: song.timeSignature,
    lessons,
  }];
}));

export function summaryOf(songId) {
  return SONG_PIECES[songId] || null;
}
