import { REPERTOIRE } from './repertoire.js';
import { secondVerse } from './concertVerses.js';
import { SONG_VERSES } from './songVerses.js';
import { jingleScore, JINGLE_FORM } from './jingle.js';
import { getMeter, toMidi } from '../engine/Transport.js';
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
    description: 'Solo mani sulle nuove sillabe.',
    goal: 'Battere il ritmo del testo senza anticipare le parole.',
    count: 'Batti le mani quando inizia una sillaba. Non ribattere se la stessa vocale continua.',
    hint: 'Il clap resta leggero: la voce comanda.',
  },
  corpoOstinato: {
    section: 'rhythm', title: 'Body percussion · ostinato',
    description: 'Ascolta la frase e alterna suono e silenzio.',
    goal: 'Tenere l’ostinato senza farlo cambiare quando la melodia si muove.',
    count: 'Conta anche i tempi vuoti.',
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
    description: 'Rispondi ai gesti del corpo senza coprire il canto.',
    goal: 'Tenere la griglia ritmica senza coprire la melodia.',
    count: 'Ascolta il corpo e rispondi a tempo.',
    hint: 'Suona leggero: lo strumentario accompagna.',
  },
};

// Un carattere per pulsazione. Le due parti si rispondono, senza raddoppiare
// gli stessi accenti. La barra separa le battute del giro.
const GROOVES = {
  rain:  { body: 'c.c.|s...', orff: '.l..|..t.', cue: 'Due gocce sulle cosce e un soffio di pioggia.', echo: true },
  hot:   { body: 'p.p.|m...', orff: '.l.l|..t.', cue: 'Due passi e un clap su «buns».' },
  fra:   { body: 'm...|..m.', orff: '..l.|t...', cue: 'Le due campane si rispondono da lontano.', echo: true },
  row:   { body: 'c.|c.', orff: '.t|.l', cue: 'Una remata sull’uno, poi lascia scivolare la barca.' },
  cai:   { body: '.m|.m', orff: 'b.|l.', cue: 'Il tamburello dà la spinta, le mani fanno salire il palloncino.' },
  bahia: { body: 'p.|.m', orff: '.l|l.', cue: 'Il clap sul due prepara il passo successivo.', echo: true },
  epo:   { body: 'c.mm|c...', orff: '.b..|..b.', cue: 'Due clap vicini come nel gioco di mani.' },
  hei:   { body: 'p...|m.m.', orff: '..l.|.l..', cue: 'Il piede chiama e due clap rispondono.', echo: true },
  wish:  { body: 'p.m|p..', orff: '.l.|..t', cue: 'Passo di valzer: appoggia il piede sul primo tempo.' },
  peixe: { body: 'c.|.m', orff: '.l|b.', cue: 'Un’onda sulle cosce e una risposta delle mani.', echo: true },
};
const SOUNDS = {
  p: ['feet', 'piedi'], c: ['thighs', 'cosce'], m: ['clap', 'mani'], s: ['shh', 'shh'],
  t: ['triangle', 'triangolo'], b: ['tambourine', 'tamburello'], l: ['claves', 'legnetti'],
};

function countPattern(id, layer) {
  const pattern = GROOVES[id]?.[layer === 'orff' ? 'orff' : 'body'];
  if (!pattern) return '';
  return pattern.split('|').map(bar => [...bar].map((key, index) =>
    key === '.' ? '' : `${SOUNDS[key][1]} ${['sull’uno', 'sul due', 'sul tre', 'sul quattro'][index]}`)
    .filter(Boolean).join(', ')).join('; poi ');
}

function meter(song) {
  return getMeter(song.timeSignature);
}

// Il giro successivo parte sul battere anche quando il canto termina
// con una battuta parziale (Hei tama tū tama). Non allungare le note.
function concertSong(id) {
  const song = REPERTOIRE[id];
  if (!song) return null;
  const { barSteps } = meter(song);
  const totalSteps = Math.ceil(song.totalSteps / barSteps) * barSteps;
  return { ...song, totalSteps };
}

function melodyTrack(song) {
  return song.notes.map((note, index) => ({
    ...note,
    ...(note.referencePitch && {
      pitch: note.referencePitch, rowId: note.referencePitch, midi: toMidi(note.referencePitch),
    }),
    id: `voce-${index}`,
    instrument: 'choir',
    velocity: note.isRest ? note.velocity : 78,
  }));
}

function wordsTrack(song) {
  return song.notes.filter(note => !note.isRest && note.lyric && note.lyric !== '_').map((note, index) => ({
    id: `parole-${index}`, step: note.step, duration: note.duration, sound: 'clap', rowId: 'clap', velocity: 54,
    lyric: note.lyric,
  }));
}

function rhythmTrack(song, pattern, velocity) {
  const beats = pattern.replaceAll('|', '');
  const notes = [];
  const { barSteps, pulseSteps } = meter(song);
  const first = song.notes.find(note => !note.isRest).step;
  const start = first >= barSteps - pulseSteps ? barSteps : 0;
  const last = song.notes.findLast(note => !note.isRest).step;
  for (let step = start; step <= last; step += pulseSteps) {
    const key = beats[((step - start) / pulseSteps) % beats.length];
    if (key === '.') continue;
    const [sound] = SOUNDS[key];
    const accent = step % barSteps === 0 ? 4 : -3;
    notes.push({ id: `${sound}-${step}`, step, duration: pulseSteps, sound, rowId: sound, velocity: velocity + accent });
  }
  return notes;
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
    // sustained cues and a short closing phrase over C – G7 – C.
    return [
      { step: 0, duration: 8, pitch: 'DO' },
      { step: 32, duration: 8, pitch: 'RE' },
      { step: 48, duration: 4, pitch: 'DO' },
      { step: 56, duration: 8, pitch: 'DO' },
    ].map(note => ({ ...note, instrument: 'choir', rowId: note.pitch, id: `voce2-${note.step}`, velocity: 52 }));
  }
  return melodyTrack(song).filter(note => !note.isRest).map((note, index) => {
    const chord=song.chords.findLast(c=>c.step<=note.step).midi;
    const third=THIRD_BELOW[note.midi];
    const consonant=chord.filter(m=>[3,4,5,7,8,9].includes(Math.abs(note.midi-m)%12));
    const pitch=PITCH_BY_MIDI[consonant.includes(third)?third:consonant[0]??third??chord[0]];
    return {
    id: `voce2-${index}`,
    instrument: 'choir',
    step: note.step,
    duration: note.duration,
    pitch, rowId: pitch,
    velocity: 52,
    };
  });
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
    { id: 'corpoOstinato', layerId: 'corpoOstinato', notes: rhythmTrack(song, GROOVES[songId].body, 54) },
    { id: 'orff', layerId: 'orff', notes: rhythmTrack(song, GROOVES[songId].orff, 42) },
  ];
}

const TUTTI = ['voce1', 'voce2', 'xilo', 'corpoOstinato', 'orff'];
const SECTIONS = {
  verse: { title: 'Prima strofa', layers: ['voce1', 'corpoOstinato'] },
  answer: { title: 'Seconda strofa', layers: ['voce1', 'orff'] },
  wishThird: { title: 'Terza strofa', layers: ['voce1', 'corpoOstinato'] },
  wishFourth: { title: 'Quarta strofa', layers: ['voce1', 'orff'] },
  solo: { title: 'Strumentale', layers: ['xilo', 'corpoOstinato', 'orff'] },
  finale: { title: 'Ripresa · tutti', layers: TUTTI },
};

function concertForm(id) {
  if (id === 'jingle') return JINGLE_FORM;
  return GROOVES[id].echo ? ['verse', 'solo', 'answer', 'finale'] : ['verse', 'answer', 'solo', 'finale'];
}

function sectionSteps(id, section) {
  const song = concertSong(id);
  if (id === 'jingle') return song.totalSteps / 2;
  // In Peixe Vivo basta la prima frase come interludio e l'ultima come ripresa.
  if (id === 'peixe' && section === 'solo') return 11 * meter(song).barSteps;
  if (id === 'peixe' && section === 'finale') return 13 * meter(song).barSteps;
  return song.totalSteps;
}

function barsFor(id, form) {
  const song = concertSong(id);
  return (form ? form.reduce((sum, section) => sum + sectionSteps(id, section), 0) : song.totalSteps)
    / meter(song).barSteps;
}

function concertScore(id, form) {
  const song = concertSong(id);
  const tracks = tracksOf(song, id);
  const parts = new Map();
  const notes = [];
  const chords = [];
  let totalSteps = 0;
  const spans = form.map(section => {
    const { title, layers } = SECTIONS[section];
    const length = sectionSteps(id, section);
    const source = section === 'finale' ? song.totalSteps - length : 0;
    const first = totalSteps;
    totalSteps += length;
    const within = event => event.step >= source && event.step < source + length;
    // In Peixe Vivo la nuova frase entra sugli ultimi due sedicesimi:
    // ometti il levare successivo nel solo e conserva «Sem a» nella ripresa.
    const phraseStart = id === 'peixe' && section === 'finale' ? source + meter(song).barSteps - 2 : source;
    const phraseEnd = source + length - (id === 'peixe' && section === 'solo' ? 2 : 0);
    const inPhrase = note => note.step >= phraseStart && note.step < phraseEnd;
    const at = event => first + event.step - source;
    const changes = song.chords.filter(within);
    if (changes[0]?.step !== source) chords.push({ ...song.chords.findLast(c => c.step <= source), step: first });
    chords.push(...changes.map(c => ({ ...c, step: at(c) })));
    for (const track of tracks.filter(t => layers.includes(t.id))) {
      if (!parts.has(track.id)) parts.set(track.id, { ...track, notes: [] });
      const verse = section === 'answer' ? id : ['wishThird', 'wishFourth'].includes(section) ? section : null;
      const material = verse && track.id === 'voce1' ? secondVerse(verse, track.notes) : track.notes;
      const isLead = track.id === (section === 'solo' ? 'xilo' : 'voce1');
      const events = material.filter(inPhrase).map(note => ({
        ...note, id: `${section}-${track.id}-${note.id}`, step: at(note),
        lyric: track.id === 'voce1' ? note.lyric : undefined,
        velocity: track.id === 'xilo' && !isLead ? 48 : note.velocity,
      }));
      parts.get(track.id).notes.push(...events);
      if (isLead) notes.push(...events);
    }
    return { id: section, title, first, last: totalSteps, layers };
  });
  return { id, title: song.title, timeSignature: song.timeSignature, bpm: SONG_INFO[id].bpm,
    totalSteps, tracks: [...parts.values()], chords, spans, notes };
}

export function buildSongScore(songId, layers = null, form) {
  if (songId === 'jingle') {
    const score = jingleScore(layers, form);
    if (layers?.includes('corpoParole')) {
      score.tracks.push({ id: 'corpoParole', layerId: 'corpoParole', notes: wordsTrack(score) });
    }
    return score;
  }
  const song = concertSong(songId);
  if (!song) return null;
  if (form || !layers) return concertScore(songId, form || concertForm(songId));
  const wanted = new Set(layers);
  return {
    id: songId,
    title: song.title,
    timeSignature: song.timeSignature,
    bpm: SONG_INFO[songId].bpm,
    totalSteps: song.totalSteps,
    tracks: tracksOf(song, songId).filter(track => wanted.has(track.layerId)),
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
        ...(note.instrument === 'choir' ? { instrument: 'choir' } : {}),
        ...(note.referencePitch ? { referencePitch: note.referencePitch } : {}),
        ...(layerId === 'voce1' && note.lyric ? { lyric: note.lyric } : {}) };
    }
    return { ...base, sound: note.sound, rowId: note.sound,
      ...(layerId === 'corpoParole' && note.lyric ? { lyric: note.lyric } : {}) };
  });
  const chords = meta.section === 'melody'
    ? (score.chords || []).filter(chord => chord.step >= offset && chord.step < offset + totalSteps)
      .map(chord => ({ ...chord, step: chord.step - offset }))
    : [];
  const carried=score.chords?.findLast(chord=>chord.step<offset);
  if(meta.section==='melody' && carried && chords[0]?.step!==0)chords.unshift({...carried,step:0});
  const jingleCount = songId === 'jingle' && {
    corpoOstinato: 'Strofa: piedi sull’uno e mani sul tre. Ritornello e strumentale: quattro semiminime, piedi, shh, shh, shh. Soffia tre «shh» brevi con la voce.',
    orff: 'Tamburo sull’uno, legnetti sul tre.',
    voce2: 'Solo nel ritornello finale. Resta sul Do quando l’accordo è Fa maggiore.',
  }[layerId];
  const count = jingleCount || (['corpoOstinato', 'orff'].includes(layerId)
    ? `Due battute: ${countPattern(songId, layerId)}. Fermati sulla nota finale.` : meta.count);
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

export function buildSongParts(songId, lesson, score = buildSongScore(songId, lesson.play.layers, lesson.play.form)) {
  if (!score) return [];
  return score.tracks
    .map(track => buildPart(songId, track.layerId, track.notes, lesson, score))
    .filter(Boolean);
}

export function buildSongFullScore(songId, { allVerses = false } = {}) {
  if (songId === 'wish' && allVerses) {
    return concertScore(songId, ['verse', 'answer', 'solo', 'wishThird', 'wishFourth', 'finale']);
  }
  return buildSongScore(songId);
}

// ---------------------------------------------------------------------------
// Nove lezioni per canto

function lessonText(songId, stage, song) {
  const bars = barsFor(songId, stage.form);
  const gestures = songId === 'jingle' ? 'piedi, shh, shh, shh' : countPattern(songId, 'corpoOstinato');
  const info = SONG_INFO[songId];
  const title = song.title;
  const firstNotes = song.notes.filter(note => !note.isRest).slice(0, 8)
    .map(note => note.pitch.replace('_HIGH', '²').toLowerCase().replace(/^./, c => c.toUpperCase()))
    .join(' ');
  const orffCue = countPattern(songId, 'orff');
  const templates = {
    L1: {
      goal: `Ascoltare la melodia di ${title} e riconoscere le frasi che tornano nelle ${bars} battute.`,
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
      goal: `Accompagnare il canto con il corpo: ${gestures}.`,
      steps: [
        { title: 'Il cerchio', minutes: 10, detail: `Due battute: ${gestures}. Conta anche i tempi vuoti.` },
        { title: 'Sotto la voce', minutes: 12, detail: 'Il maestro canta, la classe suona. Poi si scambiano.' },
        { title: 'Le parole non comandano', minutes: 10, detail: 'L’ostinato resta uguale anche quando la melodia si muove.' },
        { title: `Un giro · ${bars} battute`, minutes: 13, detail: 'Ostinato e voce. Chi perde il gesto rientra al giro successivo.' },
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
        { title: 'Con il corpo', minutes: 8, detail: `Accompagnate lo xilofono dal vivo: ${gestures}. Lasciate alla voce le note alterate.` },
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
      goal: `Aprire ${title} con la voce e il corpo. ${GROOVES[songId]?.cue || ''}`,
      steps: [
        { title: 'La prima strofa', minutes: 10, detail: 'Leggi la strofa qui sotto, una frase per volta. Poi canta il testo sulla melodia.' },
        { title: 'Il giro', minutes: 12, detail: gestures },
        { title: 'A gruppi', minutes: 12, detail: 'Metà classe canta, metà accompagna. Scambiatevi i ruoli mantenendo lo stesso giro.' },
        { title: 'Prova di strofa', minutes: 11, detail: 'Canta la prima strofa due volte, senza fermarti. Rientra alla frase successiva.' },
      ],
      groups: [
        { name: 'Coro', who: 'classe intera', task: 'Canta la prima strofa con testo.' },
        { name: 'Body percussion', who: '8–10 allievi', task: gestures },
      ],
    },
    L7: {
      goal: `Cantare la seconda strofa di ${title} con Orff al posto del corpo.`,
      steps: [
        { title: 'La seconda strofa', minutes: 10, detail: 'Recita il nuovo testo e ascolta dove ripetere una nota per le sillabe in più.' },
        { title: 'Due battute', minutes: 12, detail: orffCue },
        { title: 'Entra la voce', minutes: 12, detail: 'Il corpo ascolta. Canta sopra lo strumentario, una frase alla volta.' },
        { title: 'La risposta', minutes: 11, detail: 'Ripeti la strofa intera e chiudi con il coro.' },
      ],
      groups: [
        { name: 'Strumentario', who: '4–5 allievi', task: orffCue },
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
  if (songId !== 'jingle') {
    if (stage.id === 'L3') text.goal = `${GROOVES[songId].cue} ${text.goal}`;
    if (stage.id === 'L8') {
      text.goal = 'Prova i due passaggi più ricchi: prima lo xilofono con corpo e Orff, poi il finale con i due cori.';
      text.steps[0].detail = `Corpo: ${gestures}. Orff: ${orffCue}. Aggiungi la melodia allo xilofono.`;
      text.groups[2].task = gestures;
      text.groups.push({ name: 'Orff', who: '2 allievi', task: orffCue },
        { name: 'Xilofono', who: '1–2 allievi', task: 'Guida lo strumentale, poi suona piano sotto i cori.' });
    }
    if (stage.id === 'L9') {
      text.goal = stage.form.map(id => SECTIONS[id].title).join(' → ') + '.';
      text.steps[0].detail = 'Strofa 1: canta con il corpo. Strofa 2: canta con Orff. Prova gli attacchi separatamente.';
      text.steps[1].detail = 'Durante lo strumentale il coro tace. Nel finale lo xilofono si alleggerisce ed entra la seconda voce.';
    }
  }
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
  const song = concertSong(songId);
  const info = SONG_INFO[songId];
  const bars = barsFor(songId, concertForm(songId));
  const totalSteps = bars * meter(song).barSteps;
  const stages = [
    { id: 'L1', phase: 'Fondamenta', title: 'Ascolto e forma', focus: 'Riconoscere il brano', minutes: 40, layers: ['voce1'] },
    { id: 'L2', phase: 'Fondamenta', title: 'Le parole in ritmo', focus: 'Testo e pulsazione', minutes: 45, layers: ['voce1', 'corpoParole'] },
    { id: 'L3', phase: 'Strumenti', title: 'Il corpo in ostinato', focus: `Ostinato in ${song.timeSignature}`, minutes: 45, layers: ['voce1', 'corpoOstinato'] },
    { id: 'L4', phase: 'Strumenti', title: 'La melodia allo xilofono', focus: 'Melodia alle bacchette', minutes: 45, layers: ['xilo'] },
    { id: 'L5', phase: 'Voci', title: 'La seconda voce', focus: 'Armonia sotto la melodia', minutes: 45, layers: ['voce1', 'voce2'] },
    { id: 'L6', phase: 'Voci', title: 'Prima strofa', focus: 'Voce e corpo', minutes: 45, layers: SECTIONS.verse.layers, form: ['verse'], verseIndexes: [0] },
    { id: 'L7', phase: 'Montaggio', title: 'Seconda strofa', focus: 'Voce e Orff', minutes: 45, layers: SECTIONS.answer.layers, form: ['answer'], verseIndexes: [1] },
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
  } else {
    Object.assign(stages[7], { title: 'Strumentale e finale', focus: 'Dallo xilofono ai due cori', layers: TUTTI, form: ['solo', 'finale'] });
    Object.assign(stages[8], { form: concertForm(songId), verseIndexes: [0, 1] });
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
        bars: barsFor(songId, stage.form) },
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
    verseNote: songId === 'wish' ? 'Il concerto usa le prime due strofe. Le altre due sono disponibili per il canto in classe.' : info.verseNote || '',
    lessons,
  }];
}));

export function summaryOf(songId) {
  return SONG_PIECES[songId] || null;
}
