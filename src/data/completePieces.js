import { REPERTOIRE } from './repertoire.js';

// Un brano completo si studia per strati che si sommano lezione dopo lezione.
// Le battute sono sempre in sedicesimi: 16 passi per una battuta di 4/4.
const BAR = 16;
const SONG_BARS = 12;
const SONG_STEPS = BAR * SONG_BARS;
const HALF_BAR = 8;

const MELODY = REPERTOIRE.twinkle.notes;

// L'organico è fisso e non prevede altri strumenti:
// Voce · Voce 2 · Xilofono · Strumentario Orff · Body percussion.
const CHORD_DYAD = { C: ['DO', 'SOL'], F: ['FA', 'DO_HIGH'], G7: ['SOL', 'SI'] };
const CHORD_MIDI = { C: [60, 64, 67], F: [60, 65, 69], G7: [62, 65, 67, 71] };

// Griglia armonica del brano: una sigla per metà battuta. È ricavata dai cambi
// reali del repertorio (REPERTOIRE.twinkle.chords), così ascolto, parti da
// eseguire e bordone dello xilofono suonano sempre la stessa armonia.
const VERSE_CHORDS = Array.from({ length: SONG_BARS * 2 }, (_, half) => {
  const step = half * HALF_BAR;
  const active = REPERTOIRE.twinkle.chords.findLast(change => change.step <= step)
    || REPERTOIRE.twinkle.chords[0];
  return { symbol: active.symbol, step, midi: CHORD_MIDI[active.symbol] };
});

// Introduzione: il motivo della stella sta su C | F C, poi C e la dominante
// che chiama l'entrata del coro. La coda ripete il ritornello e chiude su Do.
const INTRO_CHORDS = ['C', 'C', 'F', 'C', 'C', 'C', 'G7', 'G7']
  .map((symbol, half) => ({ symbol, step: half * HALF_BAR, midi: CHORD_MIDI[symbol] }));
const CODA_CHORDS = [
  ...VERSE_CHORDS,
  { symbol: 'C', step: SONG_STEPS, midi: CHORD_MIDI.C },
  { symbol: 'C', step: SONG_STEPS + HALF_BAR, midi: CHORD_MIDI.C },
];

function sectionChords(sectionId) {
  if (sectionId === 'intro') return INTRO_CHORDS;
  if (sectionId === 'coda') return CODA_CHORDS;
  return VERSE_CHORDS;
}

function melodicNotes(material, instrument, velocity) {
  return material.map((note, index) => ({
    id: `${instrument}-${index}-${note.step}`,
    step: note.step,
    duration: note.duration,
    pitch: note.pitch,
    lyric: note.lyric,
    instrument,
    velocity,
  }));
}

// Body percussion · ritmo delle parole: clap sul ritmo della melodia e piedi
// sul primo tempo. È il primo strato, quello della strofa essenziale.
function bodyWordRhythm() {
  const notes = MELODY.filter(note => !note.isRest).map((note, index) => ({
    id: `parole-clap-${index}`, step: note.step, duration: 2, sound: 'clap', velocity: 60,
    lyric: note.lyric,
  }));
  for (let bar = 0; bar < SONG_BARS; bar++) {
    notes.push({ id: `parole-piedi-${bar}`, step: bar * BAR, duration: 2, sound: 'feet', velocity: 70 });
  }
  return notes.sort((a, b) => a.step - b.step);
}

// Body percussion · ostinato: tutti e quattro i suoni del corpo, uno per tempo.
const OSTINATO = [
  { beat: 0, sound: 'feet', velocity: 68 },   // piedi
  { beat: 1, sound: 'thighs', velocity: 54 }, // cosce
  { beat: 2, sound: 'chest', velocity: 58 },  // petto
  { beat: 3, sound: 'clap', velocity: 64 },   // clap
];

function bodyOstinato() {
  const notes = [];
  for (let bar = 0; bar < SONG_BARS; bar++) {
    OSTINATO.forEach((hit, index) => notes.push({
      id: `ostinato-${bar}-${index}`,
      step: bar * BAR + hit.beat * 4,
      duration: 2,
      sound: hit.sound,
      velocity: hit.velocity,
    }));
  }
  return notes;
}

// Xilofono. È l'unico strumento intonato: cambia ruolo secondo la sezione.
// Strofa 2: bordone a due suoni in minime. Strofe 3 e 4: melodia.
// Introduzione: motivo della stella. Coda: arpeggio finale.
function xiloBordone() {
  return VERSE_CHORDS.flatMap((chord, index) => CHORD_DYAD[chord.symbol].map((pitch, voice) => ({
    id: `xilo-bordone-${index}-${voice}`,
    step: chord.step,
    duration: HALF_BAR,
    pitch,
    instrument: 'xylophone',
    velocity: 54,
  })));
}

function xiloIntro() {
  return [
    [0, 4, 'DO_HIGH'], [1, 4, 'DO_HIGH'], [2, 4, 'SOL'], [3, 4, 'SOL'],
    [4, 4, 'LA'], [5, 4, 'LA'], [6, 8, 'SOL'],
  ].map(([beat, duration, pitch], index) => ({
    id: `xilo-intro-${index}`, step: beat * 4, duration, pitch,
    instrument: 'xylophone', velocity: 70,
  }));
}

function xiloFinale() {
  return [
    { id: 'xilo-fin-do', step: SONG_STEPS, duration: 16, pitch: 'C5', instrument: 'xylophone', velocity: 78 },
    { id: 'xilo-fin-mi', step: SONG_STEPS + 2, duration: 14, pitch: 'E5', instrument: 'xylophone', velocity: 70 },
    { id: 'xilo-fin-sol', step: SONG_STEPS + 4, duration: 12, pitch: 'G5', instrument: 'xylophone', velocity: 66 },
  ];
}

function xiloPart(sectionId) {
  if (sectionId === 'intro') return xiloIntro();
  if (sectionId === 'v2') return xiloBordone();
  if (sectionId === 'v3' || sectionId === 'v4') return melodicNotes(MELODY, 'xylophone', 74);
  if (sectionId === 'coda') return xiloFinale();
  return [];
}

// Strumentario Orff: triangolo, legnetti, nacchere, tamburelli.
// Tamburelli sul primo tempo, nacchere sul terzo, legnetti sul due e sul quattro,
// triangolo all'inizio delle frasi dispari.
function orffPart() {
  const notes = [];
  for (let bar = 0; bar < SONG_BARS; bar++) {
    notes.push({ id: `tamb-${bar}`, step: bar * BAR, duration: 2, sound: 'tambourine', velocity: 54 });
    notes.push({ id: `nacchere-${bar}`, step: bar * BAR + 8, duration: 2, sound: 'tick', velocity: 40 });
    notes.push({ id: `legnetti-${bar}-2`, step: bar * BAR + 4, duration: 2, sound: 'claves', velocity: 46 });
    notes.push({ id: `legnetti-${bar}-4`, step: bar * BAR + 12, duration: 2, sound: 'claves', velocity: 46 });
    if (bar % 2 === 0) {
      // Il triangolo va in levare, non sullo stesso colpo del tamburello.
      notes.push({ id: `triangolo-${bar}`, step: bar * BAR + 2, duration: 2, sound: 'triangle', velocity: 40 });
    }
  }
  return notes;
}

// Introduzione: solo triangolo che sale verso l'entrata del coro.
function introTriangle() {
  return [
    [32, 30], [36, 32], [40, 36], [44, 40], [48, 46], [56, 52],
  ].map(([step, velocity], index) => ({
    id: `intro-triangolo-${index}`, step, duration: 2, sound: 'triangle', velocity,
  }));
}

// Voce 2: controcanto di note lunghe. Si muove per gradi vicini, tocca la
// mediante e la settima solo dove l'accordo le sostiene, e chiude sulla quinta.
const COUNTER_LINE = [
  [0, 0, 16, 'MI'], [1, 0, 16, 'DO_HIGH'],
  [2, 0, 16, 'DO_HIGH'],
  [3, 0, 8, 'SI'], [3, 2, 8, 'SOL'],
  [4, 0, 16, 'DO_HIGH'],
  [5, 0, 8, 'SOL'], [5, 2, 8, 'SI'],
  [6, 0, 16, 'DO_HIGH'],
  [7, 0, 8, 'SOL'], [7, 2, 8, 'SI'],
  [8, 0, 16, 'DO_HIGH'],
  [9, 0, 16, 'DO_HIGH'],
  [10, 0, 16, 'DO_HIGH'],
  [11, 0, 8, 'SI'], [11, 2, 8, 'SOL'],
];

function counterVoice() {
  return COUNTER_LINE.map(([bar, beat, duration, pitch], index) => ({
    id: `voce2-${index}`, step: bar * BAR + beat * 4, duration, pitch,
    instrument: 'flute', velocity: 56,
  }));
}

function voiceOne(sectionId) {
  const notes = melodicNotes(MELODY, 'flute', 78);
  if (sectionId === 'coda') {
    notes.push({ id: 'voce-fin', step: SONG_STEPS, duration: 16, pitch: 'DO', instrument: 'flute', velocity: 62 });
  }
  return notes;
}

function wordsInCoda() {
  const notes = bodyWordRhythm();
  notes.push({ id: 'parole-fin', step: SONG_STEPS, duration: 2, sound: 'clap', velocity: 66 });
  return notes;
}

function layerNotes(layerId, sectionId) {
  switch (layerId) {
    case 'voce1': return voiceOne(sectionId);
    case 'voce2': return counterVoice();
    case 'xilo': return xiloPart(sectionId);
    case 'orff': return sectionId === 'intro' ? introTriangle() : orffPart();
    case 'corpoParole': return sectionId === 'coda' ? wordsInCoda() : bodyWordRhythm();
    case 'corpoOstinato': return bodyOstinato();
    default: return [];
  }
}

// ---------------------------------------------------------------------------
// L'organico e il brano

export const FAMILIES = {
  voce: { label: 'Voce', detail: 'melodia all’unisono', tone: 'voce', icon: '🎤' },
  voce2: { label: 'Voce 2', detail: 'controcanto delle stelle', tone: 'voce', icon: '🎶' },
  xilo: { label: 'Xilofono', detail: 'melodia, bordone e arpeggio finale', tone: 'orff', icon: '🎼' },
  orff: { label: 'Strumentario Orff', detail: 'triangolo · legnetti · nacchere · tamburelli', tone: 'percussioni', icon: '🔔' },
  corpo: { label: 'Body percussion', detail: 'cosce · petto · clap · piedi', tone: 'corpo', icon: '👏' },
};

export const FAMILY_ORDER = ['voce', 'voce2', 'xilo', 'orff', 'corpo'];

export const LAYERS = {
  voce1: { label: 'Voce', short: 'Voce', family: 'voce', who: 'Coro A' },
  voce2: { label: 'Voce 2', short: 'Voce 2', family: 'voce2', who: 'Coro B' },
  xilo: { label: 'Xilofono', short: 'Xilofono', family: 'xilo', who: 'Xilofono' },
  orff: { label: 'Strumentario Orff', short: 'Orff', family: 'orff', who: 'Triangolo · legnetti · nacchere · tamburelli' },
  corpoParole: { label: 'Ritmo delle parole', short: 'Parole', family: 'corpo', who: 'Clap e piedi' },
  corpoOstinato: { label: 'Ostinato 1-2-3-4', short: 'Ostinato', family: 'corpo', who: 'Piedi, cosce, petto, clap' },
};

export const COMPLETE_PIECE = {
  id: 'twinkle',
  title: 'Twinkle, Twinkle, Little Star',
  italianTitle: 'Brilla, brilla, piccola stella',
  origin: 'Melodia francese · testo inglese · Do maggiore, 4/4',
  bpm: 84,
  barsPerVerse: SONG_BARS,
  totalBars: 65,
  durationLabel: '3′06″',
  summary: 'Quattordici lezioni per portare una classe dalla pulsazione alla performance con cinque voci d’organico: Voce, Voce 2, Xilofono, Strumentario Orff e Body percussion. Ogni lezione aggiunge un mattone e lascia intatto quello precedente.',
  outcome: 'Alla fine la classe esegue la forma completa: introduzione, strofa essenziale, strofa media, strofa strumentale, strofa completa e coda. Circa tre minuti, a memoria.',
};

export const FORM = [
  {
    id: 'intro',
    number: 0,
    title: 'Introduzione',
    kicker: 'Quattro battute · xilofono e triangolo',
    bars: 4,
    layers: ['xilo', 'orff'],
    text: 'Lo xilofono espone il motivo della stella, poi il triangolo sale e prepara il respiro. Il coro aspetta in silenzio: è il sipario che si apre.',
    changes: 'Entra lo xilofono. Nessuna voce, nessun altro strumento.',
  },
  {
    id: 'v1',
    number: 1,
    title: 'Strofa 1 · Essenziale',
    kicker: 'Dodici battute · voce e corpo',
    bars: 12,
    layers: ['voce1', 'corpoParole'],
    text: 'Voce all’unisono, piedi sul primo tempo, clap sul ritmo delle parole. Nessuno strumento: la melodia è nuda e ogni parola arriva.',
    changes: 'Nasce la forma. Il pubblico sente il brano per la prima volta.',
  },
  {
    id: 'v2',
    number: 2,
    title: 'Strofa 2 · Media',
    kicker: 'Dodici battute · corpo, Orff e xilofono',
    bars: 12,
    layers: ['voce1', 'corpoOstinato', 'xilo', 'orff'],
    text: 'La stessa melodia, ma le mani si liberano: ostinato piedi–cosce–petto–clap, xilofono al bordone, legnetti, nacchere, tamburelli e triangolo.',
    changes: 'Si aggiungono il pavimento armonico dello xilofono e il ritmo indipendente del corpo. Il suono si allarga, il tempo non cambia.',
  },
  {
    id: 'v3',
    number: 3,
    title: 'Strofa 3 · Strumentale',
    kicker: 'Dodici battute · solo strumenti e corpo',
    bars: 12,
    layers: ['xilo', 'orff', 'corpoOstinato'],
    text: 'Il coro tace. Lo xilofono canta la melodia, lo strumentario Orff tiene la griglia ritmica, il corpo sostiene l’ostinato.',
    changes: 'Escono le voci, lo xilofono passa alla melodia. È il momento in cui si ascolta il lavoro dello strumentario.',
  },
  {
    id: 'v4',
    number: 4,
    title: 'Strofa 4 · Completa',
    kicker: 'Dodici battute · tutti',
    bars: 12,
    layers: ['voce1', 'voce2', 'xilo', 'orff', 'corpoOstinato'],
    text: 'Tutti gli strati insieme: due cori, xilofono, strumentario Orff completo e body percussion. Lo xilofono raddoppia la voce, la seconda voce tiene il controcanto delle stelle.',
    changes: 'La strofa del tutti: il culmine della forma, con la doppia voce.',
  },
  {
    id: 'coda',
    number: 5,
    title: 'Coda · Ritorno essenziale',
    kicker: 'Tredici battute · voce e corpo, poi l’arpeggio',
    bars: 13,
    layers: ['voce1', 'corpoParole', 'xilo'],
    text: 'Si torna all’inizio: voce e mani, la stessa leggerezza della strofa 1. Nell’ultima battuta lo xilofono disegna l’arpeggio di Do e tutti battono l’ultimo clap.',
    changes: 'Si spengono gli strumenti, resta la memoria dell’inizio. Poi l’arpeggio finale.',
  },
];

export const FORM_TOTAL_BARS = FORM.reduce((sum, section) => sum + section.bars, 0);

// ---------------------------------------------------------------------------
// Le lezioni

const PHASE_ORDER = ['Fondamenta', 'Strumenti', 'Accoppiamenti', 'Montaggio', 'Concerto'];

export const LESSONS = [
  {
    id: 'BC1', number: 1, phase: 'Fondamenta',
    title: 'La stella si accende',
    focus: 'Ascolto, forma e pulsazione',
    minutes: 45,
    bpm: 72,
    play: { sequence: ['v1'], layers: ['voce1'], bars: 12 },
    goal: 'Conoscere il brano con le orecchie prima che con le mani: contare dodici battute, riconoscere le sei frasi da due battute e sentire la pulsazione in 4/4.',
    groups: [
      { name: 'Tutti', who: 'classe intera', task: 'In cerchio: ascolto, pulsazione con i piedi, eco vocale frase per frase.' },
    ],
    steps: [
      { title: 'Ascolto con la mappa', minutes: 10, detail: 'Fai ascoltare la melodia senza testo scritto. Chiedi di alzare una mano quando ritorna «Twinkle, twinkle»: succede due volte, all’inizio e alla nona battuta.' },
      { title: 'Il battito', minutes: 10, detail: 'Piedi sui quattro tempi. Poi solo sull’uno e sul tre. Il maestro dice «fermi» e la classe si ferma insieme, senza strascichi.' },
      { title: 'Le sei frasi', minutes: 15, detail: 'Il maestro canta una frase di due battute e la classe la ripete su «la». Avanti e indietro: A, B, C, C, A, B. Non correggere l’intonazione: conta la memoria.' },
      { title: 'La prima frase con il testo', minutes: 7, detail: '«Twin-kle, twin-kle, lit-tle star»: le dita salgono a ogni nota e si aprono sulla minima finale.' },
      { title: 'Chiusura', minutes: 3, detail: 'Riascolto e domanda: quante volte torna la prima frase? Due. Il brano finisce dove è cominciato.' },
    ],
    success: 'La classe batte i quattro tempi senza fermarsi e canta la frase A all’unisono.',
    tip: 'In questa lezione non si corregge nulla: si apre una porta. La precisione comincia dalla lezione 2.',
    adds: 'Primo mattone: la forma e la pulsazione.',
  },
  {
    id: 'BC2', number: 2, phase: 'Fondamenta',
    title: 'Le parole diventano ritmo',
    focus: 'Ritmo verbale e primi gesti',
    minutes: 45,
    bpm: 76,
    play: { sequence: ['v1'], layers: ['corpoParole', 'voce1'], bars: 12 },
    goal: 'Dire, battere e poi cantare il testo, scoprendo che in Twinkle il ritmo delle parole è lo stesso della melodia: quarti regolari e una minima alla fine di ogni frase.',
    groups: [
      { name: 'Gruppo A', who: 'metà classe', task: 'Dice e batte il testo, quattro battute per volta.' },
      { name: 'Gruppo B', who: 'l’altra metà', task: 'Ascolta e segnala con un cenno i punti in cui il ritmo si allunga.' },
    ],
    steps: [
      { title: 'Il testo parlato', minutes: 10, detail: 'Quattro battute per volta, senza musica: «Twin-kle twin-kle lit-tle star». La voce resta parlata e ritmica, senza cantare.' },
      { title: 'Dal parlato al battuto', minutes: 10, detail: 'Prima le mani insieme alla voce; poi la voce va dentro, si dice solo con la mente, e restano le mani.' },
      { title: 'La minima di «star»', minutes: 10, detail: 'L’unico valore lungo è la parola finale di ogni frase: le braccia si aprono e restano aperte per due tempi. È il respiro della frase.' },
      { title: 'Canto e mani', minutes: 12, detail: 'Si canta il testo e si battono le parole. Un gruppo esegue, l’altro ascolta e corregge. Poi si scambiano.' },
      { title: 'Senza fermarsi', minutes: 3, detail: 'Dodici battute di fila, mani e voce. Se si sbaglia si continua: il brano non si ferma mai per un errore.' },
    ],
    success: 'Dodici battute di testo ritmato senza fermarsi, con le mani che seguono la voce.',
    tip: 'Se le mani corrono, fai battere solo i piedi e lascia cantare. Il gesto torna quando la voce è sicura.',
    adds: 'Secondo mattone: il ritmo del testo diventa gesto.',
  },
  {
    id: 'BC3', number: 3, phase: 'Fondamenta',
    title: 'Mani e piedi: il primo strato',
    focus: 'Body percussion 1 e canto',
    minutes: 50,
    bpm: 78,
    play: { sequence: ['v1'], layers: ['voce1', 'corpoParole'], bars: 12 },
    goal: 'Eseguire il primo strato completo: piedi sul primo tempo, clap sul ritmo delle parole, voce all’unisono. È la materia della strofa essenziale.',
    groups: [
      { name: 'Gruppo Corpo', who: '8–10 allievi', task: 'Piedi e clap, poi anche la voce.' },
      { name: 'Gruppo Voci', who: '10–12 allievi', task: 'Canta e ascolta il gesto dell’altro gruppo.' },
    ],
    steps: [
      { title: 'Piedi soli', minutes: 8, detail: 'Piedi sul primo tempo di ogni battuta. Il resto del corpo resta fermo e leggero: niente spalle che salgono.' },
      { title: 'Mani sopra i piedi', minutes: 10, detail: 'Aggiungi il clap sul ritmo delle parole. Prima solo mani, poi piedi e mani insieme, poi la voce.' },
      { title: 'Due gruppi', minutes: 12, detail: 'Metà classe fa body percussion, metà canta. Poi si scambiano. Chi suona ascolta la voce, chi canta ascolta il gesto.' },
      { title: 'Tutti insieme', minutes: 12, detail: 'Tutta la classe: piedi, mani e voce per dodici battute.' },
      { title: 'Prova di concerto', minutes: 8, detail: 'Ingresso dopo quattro tempi contati, uscita sull’ultima minima con le mani aperte. Si prova due volte.' },
    ],
    success: 'La classe esegue body percussion e canto insieme per dodici battute, con entrata e chiusa definite.',
    tip: 'Il clap deve essere leggero: se copre la voce, il gruppo sta suonando troppo forte.',
    adds: 'Terzo mattone: corpo e voce insieme. Nasce la strofa 1.',
  },
  {
    id: 'BC4', number: 4, phase: 'Strumenti',
    title: 'Lo xilofono tiene il bordone',
    focus: 'Il primo ruolo dello xilofono',
    minutes: 50,
    bpm: 72,
    play: { sequence: ['v2'], layers: ['xilo', 'voce1'], bars: 4 },
    goal: 'Far nascere l’armonia sotto la melodia: lo xilofono tiene un bordone a due suoni (Do–Sol, Fa–Do, Sol–Si) in minime, mentre la classe canta. Quattro battute, con la voce come guida.',
    groups: [
      { name: 'Xilofono', who: '1–2 allievi', task: 'Bordone: due suoni per metà battuta, la fondamentale e la quinta (sul Sol7 la terza).' },
      { name: 'Tutti gli altri', who: 'resto della classe', task: 'Cantano la melodia e ascoltano il pavimento armonico.' },
    ],
    steps: [
      { title: 'Tre accordi', minutes: 10, detail: 'Sul rigo: Do, Fa, Sol7. Il maestro suona la melodia e la classe ascolta dove cambia l’accordo: all’inizio delle battute 2, 3 e 4 e a metà delle stesse.' },
      { title: 'Le due bacchette', minutes: 12, detail: 'Do4+Sol4, Fa4+Do5, Sol4+Si4: due suoni per metà battuta, colpo morbido al centro della barra, lasciando risuonare.' },
      { title: 'Il bordone in quattro battute', minutes: 12, detail: 'Solo xilofono, con il conteggio del maestro. Prima senza voce, poi con la classe che canta sopra.' },
      { title: 'Insieme alla voce', minutes: 12, detail: 'Xilofono e voce. Il maestro indica i cambi di accordo. Se il bordone accelera, si torna al metronomo per una battuta.' },
      { title: 'Fermarsi insieme', minutes: 4, detail: 'Fine della quarta battuta: bacchette in alto, silenzio. Il silenzio si prova come si prova una nota.' },
    ],
    success: 'Lo xilofono esegue quattro battute di bordone con la voce, senza anticipare i cambi di accordo.',
    tip: 'Il bordone è il pavimento: se traballa, cade tutta la casa. Meglio lento e fermo che veloce e incerto.',
    adds: 'Quarto mattone: l’armonia. Lo xilofono entra nel brano, prima come sostegno.',
  },
  {
    id: 'BC5', number: 5, phase: 'Strumenti',
    title: 'Lo xilofono canta',
    focus: 'La melodia allo xilofono',
    minutes: 50,
    bpm: 72,
    play: { sequence: ['v3'], layers: ['xilo', 'corpoParole'], bars: 8 },
    goal: 'Trasferire la melodia dalla voce allo xilofono: quattro battute, poi otto, con bacchette alternate e suono pieno. Lo strumento deve fraseggiare come la voce.',
    groups: [
      { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia, due battute per volta.' },
      { name: 'Corpo', who: '8–10 allievi', task: 'Batte il ritmo delle parole mentre lo xilofono suona.' },
      { name: 'Coro', who: 'resto della classe', task: 'Ascolta e riconosce le frasi; canta dentro, senza voce.' },
    ],
    steps: [
      { title: 'La tecnica', minutes: 10, detail: 'Bacchette alternate, rimbalzo sul legno, colpo al centro della barra. Prova su Do–Sol–La senza brano.' },
      { title: 'Quattro battute', minutes: 12, detail: 'Do Do Sol Sol | La La Sol. Prima a mani separate, poi alternate. Canta la nota mentre la suoni.' },
      { title: 'Otto battute', minutes: 12, detail: 'Aggiungi Fa Fa Mi Mi | Re Re Do. Il passaggio Fa–Mi è il più delicato: rallenta e ascolta il semitono.' },
      { title: 'Con il corpo', minutes: 10, detail: 'Lo xilofono suona e il gruppo corpo batte il ritmo delle parole. Poi solo xilofono: si ascolta il fraseggio senza appoggio.' },
      { title: 'Il fraseggio', minutes: 6, detail: 'Ogni due battute una respirazione: la bacchetta si alza, non si trascina da una nota all’altra.' },
    ],
    success: 'Otto battute di melodia allo xilofono, a tempo, con il ritmo delle parole nelle mani.',
    tip: 'Lo xilofono non deve correre: le bacchette seguono il respiro della frase, non il contrario.',
    adds: 'Quinto mattone: la melodia passa nelle mani. Il coro ascolta la propria parte suonata.',
  },
  {
    id: 'BC6', number: 6, phase: 'Strumenti',
    title: 'Il ritmo indipendente',
    focus: 'Ostinato di body percussion',
    minutes: 50,
    bpm: 78,
    play: { sequence: ['v2'], layers: ['corpoOstinato', 'voce1'], bars: 12 },
    goal: 'Eseguire un ostinato che non coincide con la melodia: piedi 1, cosce 2, petto 3, clap 4. Le mani si liberano dalla parola e il corpo usa tutti i suoi quattro suoni.',
    groups: [
      { name: 'Body percussion', who: '8–10 allievi', task: 'Ostinato, prima da solo, poi sotto il canto.' },
      { name: 'Voci', who: '10–12 allievi', task: 'Canta e non lascia che il gesto cambi il tempo.' },
      { name: 'Strumentario Orff', who: '3–4 allievi', task: 'Legnetti sui tempi 2 e 4.' },
    ],
    steps: [
      { title: 'Il cerchio', minutes: 10, detail: 'Piede, coscia, petto, clap. Quattro gesti che tornano: si impara a due battute, poi a quattro.' },
      { title: 'Sotto la voce', minutes: 12, detail: 'Il maestro canta, la classe suona. Poi si scambiano: chi suonava canta e viceversa.' },
      { title: 'Le parole non comandano', minutes: 10, detail: 'L’ostinato resta uguale anche quando la melodia si muove: la mano non segue «lit-tle star».' },
      { title: 'Legnetti', minutes: 10, detail: 'Gruppo Orff: legnetti sul due e sul quattro, leggeri. Si aggiungono all’ostinato.' },
      { title: 'Dodici battute', minutes: 8, detail: 'Ostinato, legnetti e voce. Chi perde il gesto rientra al battito dei piedi, senza fermarsi.' },
    ],
    success: 'Dodici battute di ostinato sotto il canto, senza perdere il clap finale.',
    tip: 'Conta a voce alta «uno-due-tre-quattro» solo per le prime due battute; poi il gesto deve camminare da solo.',
    adds: 'Sesto mattone: il corpo diventa indipendente dalla voce.',
  },
  {
    id: 'BC7', number: 7, phase: 'Accoppiamenti',
    title: 'Strumenti in due',
    focus: 'Accoppiare i piani sonori',
    minutes: 50,
    bpm: 76,
    play: { sequence: ['v3'], layers: ['xilo', 'corpoOstinato', 'orff'], bars: 8 },
    goal: 'Mettere insieme due piani che non si guardano: la melodia allo xilofono e l’ostinato del corpo. Poi aggiungere legnetti, nacchere, tamburelli e triangolo.',
    groups: [
      { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia.' },
      { name: 'Body percussion', who: '8–10 allievi', task: 'Ostinato 1-2-3-4.' },
      { name: 'Strumentario Orff', who: '4–5 allievi', task: 'Tamburelli, nacchere, legnetti, triangolo.' },
    ],
    steps: [
      { title: 'Due piani separati', minutes: 10, detail: 'Xilofono da una parte, corpo dall’altra. Ognuno tiene il suo senza guardare l’altro.' },
      { title: 'Il primo incontro', minutes: 12, detail: 'Xilofono e corpo insieme per quattro battute. Il maestro tiene il tempo con la bacchetta.' },
      { title: 'Aggiungi lo strumentario', minutes: 10, detail: 'Tamburelli sul primo tempo, legnetti sul due e sul quattro, triangolo all’inizio delle frasi dispari.' },
      { title: 'Le nacchere', minutes: 8, detail: 'Un colpo secco sul terzo tempo: completa la griglia ritmica senza coprire la melodia.' },
      { title: 'Otto battute di insieme', minutes: 10, detail: 'Tutti i piani, senza voce. Poi una volta con la voce del maestro.' },
    ],
    success: 'Otto battute con tre piani sovrapposti, senza fermarsi e senza accelerare.',
    tip: 'Quando si aggiunge un piano, gli altri non suonano più forte: si fa spazio, non volume.',
    adds: 'Settimo mattone: i piani si sovrappongono. Manca solo la voce.',
  },
  {
    id: 'BC8', number: 8, phase: 'Accoppiamenti',
    title: 'La strofa essenziale',
    focus: 'Montaggio della strofa 1',
    minutes: 50,
    bpm: 80,
    play: { sequence: ['v1'], layers: ['voce1', 'corpoParole'], bars: 12 },
    goal: 'Mettere in scena la strofa 1: voce all’unisono, piedi sul primo tempo, clap sul ritmo delle parole. Con conteggio d’ingresso, chiusa e inchino.',
    groups: [
      { name: 'Tutti', who: 'classe intera', task: 'Coro e corpo insieme, con la disposizione di concerto.' },
      { name: 'Maestro', who: 'conduce', task: 'Ingressi, respiri e chiusa con la bacchetta.' },
    ],
    steps: [
      { title: 'Ripasso dei mattoni', minutes: 10, detail: 'Body percussion da sola, poi con la voce. Due volte, senza commenti in mezzo.' },
      { title: 'Ingresso e chiusa', minutes: 12, detail: 'Quattro tempi contati, attacco sul primo tempo, ultima minima tenuta due tempi, mani aperte.' },
      { title: 'Le due giunture', minutes: 10, detail: 'Battute 4–5 e 8–9: sono i punti in cui la frase cambia. Ripetile isolate, poi dentro il brano.' },
      { title: 'Prova completa', minutes: 12, detail: 'Dodici battute di fila, senza fermarsi. Registra e riascolta una volta sola.' },
      { title: 'La qualità', minutes: 6, detail: 'Rifai la strofa cercando il piano: la voce comanda, le mani accompagnano.' },
    ],
    success: 'La strofa 1 va dall’ingresso alla chiusa senza fermarsi e con un suono pulito.',
    tip: 'La strofa essenziale non è la versione povera: è la versione in cui si sente ogni parola. Curane il piano e il respiro.',
    adds: 'Ottavo mattone: la strofa 1 esiste come numero di concerto.',
  },
  {
    id: 'BC9', number: 9, phase: 'Accoppiamenti',
    title: 'La strofa media',
    focus: 'Montaggio della strofa 2',
    minutes: 55,
    bpm: 82,
    play: { sequence: ['v2'], layers: ['voce1', 'corpoOstinato', 'xilo', 'orff'], bars: 12 },
    goal: 'Costruire la strofa 2: la stessa melodia, ma con il corpo in ostinato, lo xilofono al bordone e lo strumentario Orff. Il suono si allarga senza cambiare tempo.',
    groups: [
      { name: 'Voce', who: '10–12 allievi', task: 'Melodia.' },
      { name: 'Body percussion', who: '8–10 allievi', task: 'Ostinato 1-2-3-4.' },
      { name: 'Xilofono', who: '1–2 allievi', task: 'Bordone a due suoni.' },
      { name: 'Strumentario Orff', who: '4–5 allievi', task: 'Tamburelli, nacchere, legnetti, triangolo.' },
    ],
    steps: [
      { title: 'Il suono nuovo', minutes: 10, detail: 'Suona la strofa 2 senza voce: corpo, xilofono, strumentario. Ascolta cosa cambia rispetto alla strofa 1.' },
      { title: 'Entra la voce', minutes: 12, detail: 'Aggiungi il coro. Le mani non seguono più le parole: restano sul cerchio.' },
      { title: 'Equilibrio', minutes: 12, detail: 'La voce deve restare in primo piano. Prova a suonare piano e ad alzare solo la voce.' },
      { title: 'Confronto A/B', minutes: 10, detail: 'Strofa 1, poi subito strofa 2. La differenza deve sentirsi senza cambiare velocità.' },
      { title: 'Prova di fila', minutes: 11, detail: 'Strofa 1 e strofa 2 attaccate, con il respiro del maestro in mezzo.' },
    ],
    success: 'Le due strofe si susseguono senza fermarsi e la voce resta udibile sopra gli strumenti.',
    tip: 'Il passaggio tra le due strofe è un respiro, non una pausa: il piede non si ferma.',
    adds: 'Nono mattone: la strofa 2 risponde alla strofa 1 e la forma comincia a crescere.',
  },
  {
    id: 'BC10', number: 10, phase: 'Montaggio',
    title: 'Le stelle si accendono',
    focus: 'Introduzione, xilofono e triangolo',
    minutes: 50,
    bpm: 80,
    play: { sequence: ['intro', 'v1'], layers: ['voce1', 'corpoParole', 'xilo'], bars: 12 },
    goal: 'Aprire il concerto: quattro battute di xilofono e triangolo, poi l’ingresso del coro. Il motivo della stella dà l’intonazione e chiama l’entrata.',
    groups: [
      { name: 'Xilofono', who: '1–2 allievi', task: 'Motivo della stella con le prime due note all’ottava alta.' },
      { name: 'Strumentario Orff', who: '1 allievo', task: 'Triangolo sulle battute 3 e 4.' },
      { name: 'Tutti', who: 'classe intera', task: 'Ascoltano in silenzio ed entrano alla battuta 5.' },
    ],
    steps: [
      { title: 'Il motivo', minutes: 10, detail: 'Xilofono: Do5 Do5 Sol4 Sol4 | La4 La4 Sol4. Le prime due note suonano un’ottava sopra: la stella che si accende.' },
      { title: 'Il triangolo', minutes: 8, detail: 'Un colpo all’inizio della battuta 3 e della battuta 4, lasciato risuonare. Il secondo è più forte del primo.' },
      { title: 'Le quattro battute', minutes: 10, detail: 'Battute 1–2 motivo, battute 3–4 respiro con il triangolo. Il coro aspetta in silenzio, senza parlare.' },
      { title: 'L’ingresso', minutes: 12, detail: 'Il maestro alza la bacchetta nell’ultima battuta, respira, il coro attacca sul primo tempo della battuta 5.' },
      { title: 'Introduzione e strofa 1', minutes: 10, detail: 'Di fila, senza buco. Se l’ingresso è sporco, si rifà solo la giuntura, non tutto il brano.' },
    ],
    success: 'L’introduzione scorre in tempo e il coro entra insieme, senza contare a voce alta.',
    tip: 'L’introduzione è il sipario: nessuno parla, nessuno sistema le bacchette. Solo lo xilofono.',
    adds: 'Decimo mattone: il brano ha un inizio. La stella chiama il coro.',
  },
  {
    id: 'BC11', number: 11, phase: 'Montaggio',
    title: 'La strofa strumentale',
    focus: 'Montaggio della strofa 3',
    minutes: 55,
    bpm: 84,
    play: { sequence: ['v3'], layers: ['xilo', 'orff', 'corpoOstinato'], bars: 12 },
    goal: 'Suonare dodici battute senza voce: xilofono alla melodia, strumentario Orff completo, body percussion in ostinato. Le voci tacciono e ascoltano.',
    groups: [
      { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia.' },
      { name: 'Strumentario Orff', who: '4–5 allievi', task: 'Tamburelli, nacchere, legnetti, triangolo.' },
      { name: 'Body percussion', who: '8–10 allievi', task: 'Ostinato 1-2-3-4.' },
      { name: 'Voce', who: '10–12 allievi', task: 'In silenzio, segna le frasi con la mano e canta dentro.' },
    ],
    steps: [
      { title: 'Per sezioni', minutes: 12, detail: 'Quattro battute per volta: xilofono, poi strumentario, poi corpo.' },
      { title: 'Senza voce, otto battute', minutes: 12, detail: 'Tutti gli strumenti. Il maestro conta quattro tempi e conduce i cambi di accordo.' },
      { title: 'Dodici battute', minutes: 12, detail: 'Aggiungi il triangolo all’inizio delle frasi dispari e le nacchere sul terzo tempo.' },
      { title: 'Il coro ascolta', minutes: 10, detail: 'Il coro segna con la mano l’inizio di ogni frase: sta studiando la propria entrata della strofa 4.' },
      { title: 'Prova di suono', minutes: 9, detail: 'Registra e ascolta: la melodia si sente? Lo strumentario copre? Il corpo è leggero?' },
    ],
    success: 'La strofa strumentale scorre per dodici battute in tempo, con la melodia riconoscibile.',
    tip: 'Senza la voce, lo xilofono deve cantare: fraseggio, dinamica, respiro. Altrimenti è solo una sequenza di note.',
    adds: 'Undicesimo mattone: la strofa strumentale. Il concerto ha il suo momento di suono puro.',
  },
  {
    id: 'BC12', number: 12, phase: 'Montaggio',
    title: 'La seconda voce',
    focus: 'Doppia voce e intonazione',
    minutes: 55,
    bpm: 76,
    play: { sequence: ['v4'], layers: ['voce1', 'voce2'], bars: 8 },
    goal: 'Insegnare il controcanto delle stelle: una linea di note lunghe (Mi, Sol, Do, Si) che si muove sotto la melodia. Due cori, nessun altro strato.',
    groups: [
      { name: 'Coro A', who: '10–12 allievi', task: 'Voce, melodia.' },
      { name: 'Coro B', who: '6–8 allievi', task: 'Voce 2, controcanto delle stelle.' },
    ],
    steps: [
      { title: 'Le note lunghe', minutes: 12, detail: 'Coro B: Mi, Do5, Do5, Si–Sol, Do5… Si impara a memoria per frasi, non sul rigo.' },
      { title: 'Da soli con lo xilofono', minutes: 12, detail: 'Coro B canta sopra la melodia suonata dallo xilofono. Ascolta l’intervallo, non la propria nota.' },
      { title: 'Due cori', minutes: 15, detail: 'Coro A e Coro B insieme. Prima solo le due voci, poi con il maestro che suona la melodia al pianoforte o allo xilofono.' },
      { title: 'Scambio di ruoli', minutes: 8, detail: 'Chi canta la seconda voce canta per una frase la prima, e viceversa. Serve a sentire l’altra parte dall’interno.' },
      { title: 'Tenere l’intonazione', minutes: 8, detail: 'Prova a cantare la seconda voce mentre il maestro suona solo la prima. Poi insieme, per otto battute.' },
    ],
    success: 'Due voci insieme per otto battute, con la seconda voce che non scivola sulla melodia.',
    tip: 'La seconda voce si costruisce dall’ultima nota (Sol) all’indietro: è più facile sentire dove si arriva che dove si parte.',
    adds: 'Dodicesimo mattone: la doppia voce. Il coro diventa due colori.',
  },
  {
    id: 'BC13', number: 13, phase: 'Concerto',
    title: 'La strofa completa',
    focus: 'Montaggio della strofa 4 · tutti',
    minutes: 55,
    bpm: 84,
    play: { sequence: ['v4'], layers: ['voce1', 'voce2', 'corpoOstinato', 'xilo', 'orff'], bars: 12 },
    goal: 'Mettere insieme tutto: due cori, xilofono, strumentario Orff e body percussion. È la strofa del tutti, quella che il pubblico ricorderà.',
    groups: [
      { name: 'Voce', who: '10–12 allievi', task: 'Melodia.' },
      { name: 'Voce 2', who: '6–8 allievi', task: 'Controcanto.' },
      { name: 'Body percussion', who: '8–10 allievi', task: 'Ostinato leggero.' },
      { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia, sotto la voce.' },
      { name: 'Strumentario Orff', who: '4–5 allievi', task: 'Tamburelli, nacchere, legnetti, triangolo.' },
    ],
    steps: [
      { title: 'La base', minutes: 12, detail: 'Xilofono, corpo e strumentario senza voci. Deve già essere musicale: se non lo è, aggiungere voci non aiuta.' },
      { title: 'Entra la Voce 2', minutes: 10, detail: 'La seconda voce sopra la base. Poi la Voce.' },
      { title: 'Equilibrio', minutes: 12, detail: 'Regola i volumi: xilofono sotto la voce, corpo leggero, strumentario discreto. La melodia deve galleggiare.' },
      { title: 'Le due cadenze', minutes: 9, detail: 'Battute 4 e 8: sono i punti in cui tutto può sbandare. Ripetile da sole, poi dentro.' },
      { title: 'Dodici battute di tutti', minutes: 12, detail: 'Prova completa, registra, riascolta solo per verificare che si sentano le parole.' },
    ],
    success: 'La strofa 4 suona completa, con le due voci udibili e il testo comprensibile.',
    tip: 'Nel tutti vale la regola del meno: ogni parte suona un po’ meno di quanto vorrebbe. Il risultato è più grande.',
    adds: 'Tredicesimo mattone: il tutti. La forma ha il suo culmine.',
  },
  {
    id: 'BC14', number: 14, phase: 'Concerto',
    title: 'Il concerto',
    focus: 'Forma completa e prova generale',
    minutes: 60,
    bpm: 84,
    play: { sequence: ['intro', 'v1', 'v2', 'v3', 'v4', 'coda'], layers: null, bars: 12 },
    goal: 'Unire introduzione, strofe 1–4 e coda in un’unica esecuzione di circa tre minuti, con ingressi, respiri, chiusa e inchino. È la performance matura.',
    groups: [
      { name: 'Tutti', who: 'classe intera', task: 'Con la disposizione di concerto: coro a sinistra, xilofono e strumentario davanti, body percussion ai lati.' },
    ],
    steps: [
      { title: 'La mappa', minutes: 8, detail: 'Alla lavagna: Intro 4 | S1 12 | S2 12 | S3 12 | S4 12 | Coda 13. Chi entra quando, chi tace quando.' },
      { title: 'Le sei entrate', minutes: 12, detail: 'Prova solo i passaggi: intro→S1, S1→S2, S2→S3, S3→S4, S4→coda, coda→arpeggio finale.' },
      { title: 'Prova di fila', minutes: 20, detail: 'Tutta la forma, senza fermarsi. Il maestro non parla: conduce con la bacchetta.' },
      { title: 'Disposizione', minutes: 10, detail: 'Posizioni, bacchette, triangolo e tamburelli pronti. Ingresso e uscita di scena.' },
      { title: 'Prova generale', minutes: 10, detail: 'Una sola esecuzione, come in concerto. Registra. Inchino sull’arpeggio finale, due secondi di silenzio.' },
    ],
    success: 'La forma completa scorre per circa tre minuti senza fermarsi, con ingressi puliti e finale insieme.',
    tip: 'La coda è la memoria dell’inizio: stesse mani, stessa leggerezza. Tieni energia per quel ritorno: è il momento in cui il pubblico capisce cosa ha ascoltato.',
    adds: 'Quattordicesimo mattone: la performance. Il brano è completo dall’inizio alla fine.',
  },
];

export const PHASES = PHASE_ORDER.map(name => ({
  name,
  lessons: LESSONS.filter(lesson => lesson.phase === name),
})).filter(phase => phase.lessons.length);

export const CONCERT_CHECKLIST = [
  'Posizioni: Coro A a sinistra, Coro B a destra, xilofono e strumentario davanti, body percussion ai lati.',
  'Bacchette: lo xilofono ha le sue, appoggiate sul telaio e non in aria.',
  'Xilofono e triangolo: pronti prima dell’introduzione, non si suonano dopo.',
  'Respiro: una frase, un respiro. Il segno del maestro è il respiro.',
  'Ingressi delle strofe 2 e 3: il maestro conta due battute a vuoto.',
  'Finale: arpeggio di Do, bacchetta in alto, due secondi di silenzio, poi l’inchino.',
  'Se qualcuno sbaglia: non ci si ferma, si ascolta il battito dei piedi.',
  'Prima di entrare: sorriso. Il pubblico guarda le facce.',
];

// ---------------------------------------------------------------------------
// Costruzione della partitura per l'ascolto

const SECTION_BARS = { intro: 4, v1: 12, v2: 12, v3: 12, v4: 12, coda: 13 };

export function buildScore({ sequence = ['v1'], layers = null, bars = 12, bpm = 82 }) {
  const tracks = [];
  const spans = [];
  const chords = [];
  let offset = 0;
  for (const id of sequence) {
    const section = FORM.find(item => item.id === id);
    if (!section) continue;
    const declared = SECTION_BARS[id] || SONG_BARS;
    const sectionBars = sequence.length === 1 ? Math.min(bars, declared) : declared;
    const baseLayers = (layers && id !== 'intro' && id !== 'coda') ? layers : section.layers;
    const limit = sectionBars * BAR;
    for (const layerId of baseLayers) {
      const notes = layerNotes(layerId, id)
        .filter(note => note.step < limit)
        .map(note => ({ ...note, id: `${id}-${note.id}`, step: note.step + offset }));
      if (notes.length) tracks.push({ id: `${id}-${layerId}`, layerId, sectionId: id, notes });
    }
    for (const chord of sectionChords(id)) {
      if (chord.step >= limit) continue;
      chords.push({ ...chord, step: chord.step + offset });
    }
    spans.push({ id, title: section.title, first: offset, last: offset + limit });
    offset += limit;
  }
  // `chords` serve all'esercizio e alla partitura; l'ascolto resta fedele
  // all'organico (niente pianoforte aggiunto sotto le parti scritte).
  return { timeSignature: '4/4', bpm, totalSteps: offset, tracks, spans, chords };
}

export function buildLessonScore(lesson) {
  return buildScore({
    sequence: lesson.play.sequence,
    layers: lesson.play.layers,
    bars: lesson.play.bars,
    bpm: lesson.bpm,
  });
}

// ---------------------------------------------------------------------------
// Le parti della lezione: ogni famiglia dell'organico è un esercizio a sé,
// con le stesse regole dei livelli (ascolta, prova, suona a tempo).

const PRACTICE_NOTES = {
  DO: 'C4', RE: 'D4', MI: 'E4', FA: 'F4', SOL: 'G4', LA: 'A4', SI: 'B4',
  DO_HIGH: 'C5', RE_HIGH: 'D5', MI_HIGH: 'E5', FA_HIGH: 'F5',
};
const NOTE_PITCH = Object.fromEntries(
  Object.entries(PRACTICE_NOTES).map(([pitch, note]) => [note, pitch]),
);
const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function noteMidi(name) {
  const match = /^([A-G])(\d)$/.exec(name || '');
  return match ? 12 * (Number(match[2]) + 1) + SEMITONES[match[1]] : null;
}

// La pratica a schermo resta nell’ottava didattica Do4–Do5, la stessa degli
// strumenti e degli 88 livelli: le note più acute si riportano un’ottava giù.
export function practicePitch(pitch) {
  const name = PRACTICE_NOTES[pitch] || pitch;
  let midi = noteMidi(name);
  if (midi == null) return 'DO';
  while (midi > 72) midi -= 12;
  while (midi < 60) midi += 12;
  const letter = Object.keys(SEMITONES).find(key => SEMITONES[key] === ((midi % 12) + 12) % 12);
  return NOTE_PITCH[`${letter}${Math.floor(midi / 12) - 1}`] || 'DO';
}

const PART_ROLES = {
  voce1: {
    section: 'melody',
    title: 'Voce · la melodia',
    description: 'Canta la melodia del brano: le parole di Twinkle sulle note del rigo.',
    goal: 'Cantare la melodia a tempo, con le parole e senza perdere l’intonazione.',
    count: 'Conta i quattro tempi e canta le note con le sillabe Kodály: Do, Re, Mi, Fa, Sol, La, Si.',
    hint: 'Ascolta prima la versione corretta, poi prova a occhi chiusi: il testo aiuta a tenere il tempo.',
  },
  voce2: {
    section: 'melody',
    title: 'Voce 2 · il controcanto',
    description: 'La linea di note lunghe che sostiene la melodia: Mi, Do, Si, Sol, Do.',
    goal: 'Tenere il controcanto sotto la melodia, senza scivolare sulla parte del Coro A.',
    count: 'Una nota lunga per metà battuta: conta 1-2, 3-4 e cambia nota sul primo tempo.',
    hint: 'Impara la linea dall’ultima nota all’indietro: è più facile sentire dove si arriva.',
  },
  xilo: {
    section: 'melody',
    title: 'Xilofono',
    description: 'Melodia, bordone e arpeggio finale: l’unico strumento intonato dell’organico.',
    goal: 'Suonare allo xilofono la parte scritta, con bacchette alternate e suono pieno.',
    count: 'Canta la nota mentre la suoni: se la voce c’è, l’altezza è giusta.',
    hint: 'Colpo al centro della barra, rimbalzo morbido: la bacchetta non resta appoggiata.',
  },
  orff: {
    section: 'rhythm',
    title: 'Strumentario Orff',
    description: 'Tamburelli sul primo tempo, legnetti sul due e sul quattro, nacchere sul tre, triangolo sulle frasi dispari.',
    goal: 'Tenere la griglia ritmica dello strumentario senza coprire la melodia.',
    count: 'Conta 1 - 2 - 3 - 4 a voce alta: tamburello, legnetti, nacchere, legnetti.',
    hint: 'Suona leggero: lo strumentario accompagna, non guida.',
  },
  corpoParole: {
    section: 'rhythm',
    title: 'Body percussion · ritmo delle parole',
    description: 'Clap sul ritmo delle parole e piedi sul primo tempo di ogni battuta.',
    goal: 'Battere il ritmo del testo con i piedi che tengono la pulsazione.',
    count: 'Il clap segue le sillabe, i piedi battono solo l’uno: due velocità diverse insieme.',
    hint: 'Il clap deve restare leggero: la voce comanda, le mani accompagnano.',
  },
  corpoOstinato: {
    section: 'rhythm',
    title: 'Body percussion · ostinato',
    description: 'Piedi, cosce, petto, clap: un gesto per tempo, uguale sotto tutta la melodia.',
    goal: 'Eseguire l’ostinato 1-2-3-4 senza farlo cambiare quando la melodia si muove.',
    count: 'Piedi sul battito 1, cosce sul 2, petto sul 3, clap sul 4. Poi ricomincia.',
    hint: 'Conta a voce alta solo le prime due battute: dopo il gesto cammina da solo.',
  },
};

function buildPart(layerId, rawNotes, lesson, score) {
  const meta = PART_ROLES[layerId];
  const layer = LAYERS[layerId];
  if (!meta || !layer) return null;
  const sorted = [...rawNotes].sort((a, b) => a.step - b.step);
  const first = sorted[0].step;
  const last = Math.max(...sorted.map(note => note.step + note.duration));
  const startBar = Math.floor(first / BAR);
  const endBar = Math.max(startBar + 1, Math.ceil(last / BAR));
  const offset = startBar * BAR;
  const totalSteps = (endBar - startBar) * BAR;
  const notes = sorted.map((note, index) => {
    const step = Math.max(0, note.step - offset);
    return {
      id: `${layerId}-${index}-${note.step}`,
      step,
      duration: Math.max(1, Math.min(note.duration, totalSteps - step)),
      velocity: note.velocity,
      ...(meta.section === 'melody'
        ? { pitch: practicePitch(note.pitch), rowId: practicePitch(note.pitch),
          ...(layerId === 'voce1' && note.lyric ? { lyric: note.lyric } : {}) }
        : { sound: note.sound, rowId: note.sound,
          ...(layerId === 'corpoParole' && note.lyric ? { lyric: note.lyric } : {}) }),
    };
  });
  const allowedPitches = meta.section === 'melody'
    ? [...new Set(notes.map(note => note.pitch))] : undefined;
  const allowedSounds = meta.section === 'rhythm'
    ? [...new Set(notes.map(note => note.sound))] : undefined;
  // Le parti intonate portano con sé l'armonia del brano, ritagliata sulle
  // battute che la parte suona: la base non deve più improvvisare accordi.
  const chords = meta.section === 'melody'
    ? (score.chords || [])
      .filter(chord => chord.step >= offset && chord.step < offset + totalSteps)
      .map(chord => ({ ...chord, step: chord.step - offset }))
    : [];
  return {
    id: `${lesson.id}-${layerId}`,
    lessonId: lesson.id,
    layerId,
    family: layer.family,
    label: layer.label,
    who: layer.who,
    section: meta.section,
    title: `${lesson.number}. ${meta.title}`,
    description: meta.description,
    goal: meta.goal,
    howToCount: meta.count,
    hint: meta.hint,
    explanation: { goal: meta.goal, howToCount: meta.count, hint: meta.hint },
    bpm: lesson.bpm,
    timeSignature: '4/4',
    totalSteps,
    bars: totalSteps / BAR,
    entryBar: startBar + 1,
    staffType: 'single',
    allowedPitches,
    allowedSounds,
    chords,
    targetNotes: notes,
  };
}

// Una voce dell’organico per lezione: sono le parti che i gruppi eseguono.
export function buildLessonParts(lesson) {
  if (!lesson?.play) return [];
  const score = buildLessonScore(lesson);
  const grouped = new Map();
  for (const track of score.tracks) {
    const notes = grouped.get(track.layerId) || [];
    notes.push(...track.notes);
    grouped.set(track.layerId, notes);
  }
  return Object.keys(LAYERS)
    .filter(layerId => grouped.has(layerId))
    .map(layerId => buildPart(layerId, grouped.get(layerId), lesson, score))
    .filter(Boolean);
}

// Partitura leggibile di una parte, nello stesso formato delle schede brano.
export function buildPartScore(part) {
  return {
    title: part.label,
    timeSignature: part.timeSignature,
    totalSteps: part.totalSteps,
    notes: part.targetNotes,
    chords: part.chords || [],
    dynamics: [],
  };
}

export function buildFullScore(bpm = COMPLETE_PIECE.bpm) {
  return buildScore({ sequence: FORM.map(section => section.id), bpm });
}

export function sectionStartBars() {
  let bar = 0;
  return FORM.map(section => {
    const entry = { ...section, firstBar: bar, lastBar: bar + section.bars };
    bar += section.bars;
    return entry;
  });
}

export function layersOfFamily(familyId) {
  return Object.keys(LAYERS).filter(id => LAYERS[id].family === familyId);
}

export function familiesOfLayers(layerIds) {
  const seen = new Set();
  for (const id of layerIds) {
    const layer = LAYERS[id];
    if (layer) seen.add(layer.family);
  }
  return FAMILY_ORDER.filter(family => seen.has(family));
}

export { SONG_BARS, SONG_STEPS };
