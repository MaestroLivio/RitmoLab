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

// Ogni frase ha otto pulsazioni. Sul 7 la voce si posa sulla minima
// («star», «are»…); l'8 resta libero per il respiro.
const BODY = [[1, 'feet'], [7, 'clap']];
const ORFF = [[3, 'claves'], [5, 'triangle']];
const BODY_CUE = 'Piede sull’uno della prima battuta, mani sul tre della seconda («star»).';
const ORFF_CUE = 'Legnetti sul tre della prima battuta, triangolo sull’uno della seconda.';

function phraseRhythm(pattern, velocity) {
  return REPERTOIRE.twinkle.phraseStarts.flatMap(start =>
    pattern.map(([beat, sound]) => {
      const step = start + (beat - 1) * 4;
      return { id: `${sound}-${step}`, step, duration: beat === 7 ? 8 : 4, sound, velocity };
    }));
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
    { id: 'xilo-fin-do', step: SONG_STEPS, duration: 4, pitch: 'DO', instrument: 'xylophone', velocity: 68 },
    { id: 'xilo-fin-mi', step: SONG_STEPS + 4, duration: 4, pitch: 'MI', instrument: 'xylophone', velocity: 60 },
    { id: 'xilo-fin-sol', step: SONG_STEPS + 8, duration: 8, pitch: 'SOL', instrument: 'xylophone', velocity: 54 },
  ];
}

function xiloPart(sectionId) {
  if (sectionId === 'intro') return xiloIntro();
  if (sectionId === 'v2') return xiloBordone();
  if (sectionId === 'v3' || sectionId === 'v4') return melodicNotes(MELODY, 'xylophone', sectionId === 'v3' ? 74 : 48);
  if (sectionId === 'coda') return xiloFinale();
  return [];
}

// Introduzione: solo triangolo che sale verso l'entrata del coro.
function introTriangle() {
  return [
    [32, 38], [48, 48],
  ].map(([step, velocity], index) => ({
    id: `intro-triangolo-${index}`, step, duration: BAR, sound: 'triangle', velocity,
  }));
}

// Do alto è comune a Do e Fa. Nelle due frasi centrali Sol–Si
// prepara il ritorno al Do; nelle cadenze il Si risolve sul Do alto.
function counterVoice() {
  const notes = [];
  for (const [i, { step, symbol }] of VERSE_CHORDS.entries()) {
    const pitch = symbol === 'G7' ? 'SI'
      : symbol === 'C' && step % BAR === 0 && VERSE_CHORDS[i + 1]?.symbol === 'G7' ? 'SOL' : 'DO_HIGH';
    if (step % BAR && notes.at(-1)?.pitch === pitch) notes.at(-1).duration = BAR;
    else notes.push({ id: `voce2-${step}`, step, duration: HALF_BAR, pitch, instrument: 'choir', velocity: 52 });
  }
  return notes;
}

function voiceOne(sectionId) {
  const notes = melodicNotes(MELODY, 'choir', sectionId === 'coda' ? 62 : 78);
  if (sectionId === 'coda') {
    notes.push({ id: 'voce-fin', step: SONG_STEPS, duration: 16, pitch: 'DO', instrument: 'choir', velocity: 56 });
  }
  return notes;
}

function layerNotes(layerId, sectionId) {
  switch (layerId) {
    case 'voce1': return voiceOne(sectionId);
    case 'voce2': return counterVoice();
    case 'xilo': return xiloPart(sectionId);
    case 'orff': return sectionId === 'intro' ? introTriangle() : phraseRhythm(ORFF, 42);
    case 'corpoParole': return MELODY.map(({ step, duration, lyric }) => ({
      id: `parole-${step}`, step, duration, lyric, sound: 'clap', velocity: 50,
    }));
    case 'corpoOstinato': return phraseRhythm(BODY, sectionId === 'coda' ? 42 : 54);
    default: return [];
  }
}

// ---------------------------------------------------------------------------
// L'organico e il brano

export const FAMILIES = {
  voce: { label: 'Voce', detail: 'melodia all’unisono', tone: 'voce', icon: '🎤' },
  voce2: { label: 'Voce 2', detail: 'controcanto delle stelle', tone: 'voce', icon: '🎶' },
  xilo: { label: 'Xilofono', detail: 'melodia, bordone e arpeggio finale', tone: 'orff', icon: '🎼' },
  orff: { label: 'Strumentario Orff', detail: 'triangolo · legnetti', tone: 'percussioni', icon: '🔔' },
  corpo: { label: 'Body percussion', detail: 'mani · piedi', tone: 'corpo', icon: '👏' },
};

export const FAMILY_ORDER = ['voce', 'voce2', 'xilo', 'orff', 'corpo'];

export const LAYERS = {
  voce1: { label: 'Voce', short: 'Voce', family: 'voce', who: 'Coro A' },
  voce2: { label: 'Voce 2', short: 'Voce 2', family: 'voce2', who: 'Coro B' },
  xilo: { label: 'Xilofono', short: 'Xilofono', family: 'xilo', who: 'Xilofono' },
  orff: { label: 'Strumentario Orff', short: 'Orff', family: 'orff', who: 'Gruppo Orff' },
  corpoParole: { label: 'Gesti e parole', short: 'Parole', family: 'corpo', who: 'Gruppo corpo' },
  corpoOstinato: { label: 'Ostinato a due battute', short: 'Ostinato', family: 'corpo', who: 'Gruppo corpo' },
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
    changes: 'Lo xilofono chiama, il triangolo risponde. Il coro aspetta.',
  },
  {
    id: 'v1',
    number: 1,
    title: 'Strofa 1 · Essenziale',
    kicker: 'Dodici battute · voce e corpo',
    bars: 12,
    layers: ['voce1', 'corpoOstinato'],
    text: 'Il piede apre ogni frase. Le mani rispondono sulla parola lunga, come «star» o «are».',
    changes: 'Nasce la forma. Il pubblico sente il brano per la prima volta.',
  },
  {
    id: 'v2',
    number: 2,
    title: 'Strofa 2 · Media',
    kicker: 'Dodici battute · voce, Orff e xilofono',
    bars: 12,
    layers: ['voce1', 'xilo', 'orff'],
    text: `Lo xilofono tiene il bordone sotto la voce. ${ORFF_CUE}`,
    changes: 'Il corpo si ferma. Entrano Orff e xilofono.',
  },
  {
    id: 'v3',
    number: 3,
    title: 'Strofa 3 · Strumentale',
    kicker: 'Dodici battute · solo strumenti e corpo',
    bars: 12,
    layers: ['xilo', 'orff', 'corpoOstinato'],
    text: 'Lo xilofono canta. Torna il corpo e si incastra con Orff: piede, legnetti, triangolo, mani.',
    changes: 'Escono le voci, lo xilofono passa alla melodia. È il momento in cui si ascolta il lavoro dello strumentario.',
  },
  {
    id: 'v4',
    number: 4,
    title: 'Strofa 4 · Completa',
    kicker: 'Dodici battute · tutti',
    bars: 12,
    layers: ['voce1', 'voce2', 'xilo', 'orff', 'corpoOstinato'],
    text: 'Entrano i due cori. Sotto il canto continuano lo xilofono e lo stesso giro di due battute.',
    changes: 'La strofa del tutti: il culmine della forma, con la doppia voce.',
  },
  {
    id: 'coda',
    number: 5,
    title: 'Coda · Ritorno essenziale',
    kicker: 'Tredici battute · voce e corpo, poi l’arpeggio',
    bars: 13,
    layers: ['voce1', 'corpoOstinato', 'xilo'],
    text: 'Voce e corpo come nella prima strofa, più piano. Lo xilofono chiude con Do, Mi, Sol.',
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
    play: { sequence: ['v1'], layers: ['voce1', 'corpoOstinato'], bars: 12 },
    goal: 'Apri ogni frase con il piede e rispondi con le mani sulla nota lunga. Il coro canta all’unisono.',
    groups: [
      { name: 'Gruppo Corpo', who: '8–10 allievi', task: 'Piedi e clap, poi anche la voce.' },
      { name: 'Gruppo Voci', who: '10–12 allievi', task: 'Canta e ascolta il gesto dell’altro gruppo.' },
    ],
    steps: [
      { title: 'Piedi soli', minutes: 8, detail: 'Piedi sul primo tempo delle battute dispari. Aspetta due battute prima di ricominciare.' },
      { title: 'La risposta', minutes: 10, detail: 'Batti le mani sul tre della seconda battuta, quando canti «star». Ripeti alla fine di ogni frase.' },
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
    play: { sequence: ['v3'], layers: ['xilo', 'corpoOstinato'], bars: 8 },
    goal: 'Trasferire la melodia dalla voce allo xilofono: quattro battute, poi otto, con bacchette alternate e suono pieno. Lo strumento deve fraseggiare come la voce.',
    groups: [
      { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia, due battute per volta.' },
      { name: 'Corpo', who: '8–10 allievi', task: BODY_CUE },
      { name: 'Coro', who: 'resto della classe', task: 'Ascolta e riconosce le frasi; canta dentro, senza voce.' },
    ],
    steps: [
      { title: 'La tecnica', minutes: 10, detail: 'Bacchette alternate, rimbalzo sul legno, colpo al centro della barra. Prova su Do–Sol–La senza brano.' },
      { title: 'Quattro battute', minutes: 12, detail: 'Do Do Sol Sol | La La Sol. Prima a mani separate, poi alternate. Canta la nota mentre la suoni.' },
      { title: 'Otto battute', minutes: 12, detail: 'Aggiungi Fa Fa Mi Mi | Re Re Do. Il passaggio Fa–Mi è il più delicato: rallenta e ascolta il semitono.' },
      { title: 'Con il corpo', minutes: 10, detail: BODY_CUE },
      { title: 'Il fraseggio', minutes: 6, detail: 'Ogni due battute una respirazione: la bacchetta si alza, non si trascina da una nota all’altra.' },
    ],
    success: 'Otto battute di melodia allo xilofono con il giro di piedi e mani.',
    tip: 'Lo xilofono non deve correre: le bacchette seguono il respiro della frase, non il contrario.',
    adds: 'Quinto mattone: la melodia passa nelle mani. Il coro ascolta la propria parte suonata.',
  },
  {
    id: 'BC6', number: 6, phase: 'Strumenti',
    title: 'La risposta degli strumenti',
    focus: 'Legnetti e triangolo',
    minutes: 50,
    bpm: 78,
    play: { sequence: ['v2'], layers: ['orff', 'voce1'], bars: 12 },
    goal: ORFF_CUE,
    groups: [
      { name: 'Voci', who: '10–12 allievi', task: 'Canta e ascolta i due timbri.' },
      { name: 'Strumentario Orff', who: '2 allievi', task: ORFF_CUE },
    ],
    steps: [
      { title: 'Il cerchio', minutes: 10, detail: 'Conta due battute. I legnetti suonano sul secondo «twin», il triangolo su «lit».' },
      { title: 'Sotto la voce', minutes: 12, detail: 'Il maestro canta, la classe suona. Poi si scambiano: chi suonava canta e viceversa.' },
      { title: 'Due timbri', minutes: 10, detail: ORFF_CUE },
      { title: 'Scambio', minutes: 10, detail: 'Scambiatevi gli strumenti e ripetete il giro.' },
      { title: 'Dodici battute', minutes: 8, detail: 'Canto e Orff. Lascia risuonare il triangolo fino alla fine della frase.' },
    ],
    success: 'Dodici battute di ostinato con il silenzio alla fine di ogni frase.',
    tip: 'Conta a voce alta «uno-due-tre-quattro» solo per le prime due battute; poi il gesto deve camminare da solo.',
    adds: 'Entrano legnetti e triangolo. Il corpo ascolta.',
  },
  {
    id: 'BC7', number: 7, phase: 'Accoppiamenti',
    title: 'Strumenti in due',
    focus: 'Accoppiare i piani sonori',
    minutes: 50,
    bpm: 76,
    play: { sequence: ['v3'], layers: ['xilo', 'corpoOstinato', 'orff'], bars: 8 },
    goal: 'Unire i due giri già imparati sotto la melodia dello xilofono.',
    groups: [
      { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia.' },
      { name: 'Body percussion', who: '8–10 allievi', task: BODY_CUE },
      { name: 'Strumentario Orff', who: '2 allievi', task: ORFF_CUE },
    ],
    steps: [
      { title: 'Due piani separati', minutes: 10, detail: 'Xilofono da una parte, corpo dall’altra. Ognuno tiene il suo senza guardare l’altro.' },
      { title: 'Il primo incontro', minutes: 12, detail: 'Xilofono e corpo insieme per quattro battute. Il maestro tiene il tempo con la bacchetta.' },
      { title: 'Aggiungi lo strumentario', minutes: 10, detail: ORFF_CUE },
      { title: 'Il respiro', minutes: 8, detail: 'Dopo il clap lascia un tempo di silenzio prima del piede.' },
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
    play: { sequence: ['v1'], layers: ['voce1', 'corpoOstinato'], bars: 12 },
    goal: 'Mettere in scena la strofa 1: coro all’unisono, piede a inizio frase e mani sulla nota lunga.',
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
    play: { sequence: ['v2'], layers: ['voce1', 'xilo', 'orff'], bars: 12 },
    goal: 'Cantare la stessa melodia con lo xilofono al bordone e lo strumentario Orff al posto del corpo.',
    groups: [
      { name: 'Voce', who: '10–12 allievi', task: 'Melodia.' },
      { name: 'Xilofono', who: '1–2 allievi', task: 'Bordone a due suoni.' },
      { name: 'Strumentario Orff', who: '2 allievi', task: ORFF_CUE },
    ],
    steps: [
      { title: 'Il suono nuovo', minutes: 10, detail: 'Suona la strofa 2 senza voce: xilofono e Orff.' },
      { title: 'Entra la voce', minutes: 12, detail: 'Aggiungi il coro. Il gruppo corpo ascolta e conta dentro.' },
      { title: 'Equilibrio', minutes: 12, detail: 'La voce deve restare in primo piano. Prova a suonare piano e ad alzare solo la voce.' },
      { title: 'Confronto A/B', minutes: 10, detail: 'Strofa 1, poi subito strofa 2. La differenza deve sentirsi senza cambiare velocità.' },
      { title: 'Prova di fila', minutes: 11, detail: 'Strofa 1 e strofa 2 attaccate, con il respiro del maestro in mezzo.' },
    ],
    success: 'Le due strofe si susseguono senza fermarsi e la voce resta udibile sopra gli strumenti.',
    tip: 'Dopo l’ultimo clap prepara il bordone senza fermare il tempo.',
    adds: 'Nono mattone: la strofa 2 risponde alla strofa 1 e la forma comincia a crescere.',
  },
  {
    id: 'BC10', number: 10, phase: 'Montaggio',
    title: 'Le stelle si accendono',
    focus: 'Introduzione, xilofono e triangolo',
    minutes: 50,
    bpm: 80,
    play: { sequence: ['intro', 'v1'], layers: null, bars: 16 },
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
      { name: 'Strumentario Orff', who: '2 allievi', task: ORFF_CUE },
      { name: 'Body percussion', who: '8–10 allievi', task: BODY_CUE },
      { name: 'Voce', who: '10–12 allievi', task: 'In silenzio, segna le frasi con la mano e canta dentro.' },
    ],
    steps: [
      { title: 'Per sezioni', minutes: 12, detail: 'Quattro battute per volta: xilofono, poi strumentario, poi corpo.' },
      { title: 'Senza voce, otto battute', minutes: 12, detail: 'Tutti gli strumenti. Il maestro conta quattro tempi e conduce i cambi di accordo.' },
      { title: 'Dodici battute', minutes: 12, detail: 'Piede, legnetti, triangolo, mani. Sei volte sotto la melodia dello xilofono.' },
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
    goal: 'Cantare il controcanto con tre sole note lunghe: Do alto, Si e Sol. Il Do alto resta fermo anche sul Fa maggiore.',
    groups: [
      { name: 'Coro A', who: '10–12 allievi', task: 'Voce, melodia.' },
      { name: 'Coro B', who: '6–8 allievi', task: 'Voce 2, controcanto delle stelle.' },
    ],
    steps: [
      { title: 'Le note lunghe', minutes: 12, detail: 'Coro B: Do alto per tre battute, poi Si–Do alto. Al centro ripeti due volte Do alto | Sol–Si.' },
      { title: 'Da soli con lo xilofono', minutes: 12, detail: 'Coro B canta sopra la melodia suonata dallo xilofono. Ascolta l’intervallo, non la propria nota.' },
      { title: 'Due cori', minutes: 15, detail: 'Coro A e Coro B insieme. Prima solo le due voci, poi con il maestro che suona la melodia al pianoforte o allo xilofono.' },
      { title: 'Scambio di ruoli', minutes: 8, detail: 'Chi canta la seconda voce canta per una frase la prima, e viceversa. Serve a sentire l’altra parte dall’interno.' },
      { title: 'Tenere l’intonazione', minutes: 8, detail: 'Prova a cantare la seconda voce mentre il maestro suona solo la prima. Poi insieme, per otto battute.' },
    ],
    success: 'Due voci insieme per otto battute, con la seconda voce che non scivola sulla melodia.',
    tip: 'Ascolta il Si sul Sol7 e lascialo salire al Do alto quando torna l’accordo di Do.',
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
      { name: 'Body percussion', who: '8–10 allievi', task: BODY_CUE },
      { name: 'Xilofono', who: '1–2 allievi', task: 'Melodia, sotto la voce.' },
      { name: 'Strumentario Orff', who: '2 allievi', task: ORFF_CUE },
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
    play: { sequence: FORM.map(section => section.id), layers: null, bars: FORM_TOTAL_BARS },
    goal: 'Unire introduzione, strofe 1–4 e coda in un’unica esecuzione di circa tre minuti, con ingressi, respiri, chiusa e inchino. È la performance matura.',
    groups: [
      { name: 'Tutti', who: 'classe intera', task: 'Con la disposizione di concerto: coro a sinistra, xilofono e strumentario davanti, body percussion ai lati.' },
    ],
    steps: [
      { title: 'La mappa', minutes: 8, detail: 'Alla lavagna: Intro 4 | S1 12 | S2 12 | S3 12 | S4 12 | Coda 13. Chi entra quando, chi tace quando.' },
      { title: 'Le sei entrate', minutes: 12, detail: 'Prova solo i passaggi: intro→S1, S1→S2, S2→S3, S3→S4, S4→coda, coda→arpeggio finale.' },
      { title: 'Prova di fila', minutes: 20, detail: 'Tutta la forma, senza fermarsi. Il maestro non parla: conduce con la bacchetta.' },
      { title: 'Disposizione', minutes: 10, detail: 'Posizioni, bacchette, triangolo e legnetti pronti. Ingresso e uscita di scena.' },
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
  'Introduzione: xilofono nelle prime due battute, triangolo nelle due successive.',
  'Respiro: una frase, un respiro. Il segno del maestro è il respiro.',
  'Il maestro indica il cambio di strofa senza aggiungere battute vuote.',
  'Finale: arpeggio di Do, bacchetta in alto, due secondi di silenzio, poi l’inchino.',
  'Se qualcuno sbaglia: si ascolta la melodia e si rientra alla frase successiva.',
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
    description: 'Do alto, Si e Sol. Il Do alto è comune agli accordi di Do e Fa.',
    goal: 'Tenere il controcanto senza scivolare sulla parte del Coro A.',
    count: 'Tieni il Do alto per quattro tempi. Nelle battute con due note conta due tempi per ciascuna.',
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
    description: 'Uno o due interventi per frase, alternando gli strumenti.',
    goal: 'Tenere la griglia ritmica dello strumentario senza coprire la melodia.',
    count: `Introduzione: triangolo nelle battute 3 e 4. ${ORFF_CUE}`,
    hint: 'Suona leggero: lo strumentario accompagna, non guida.',
  },
  corpoParole: {
    section: 'rhythm',
    title: 'Body percussion · ritmo delle parole',
    description: 'Solo mani sul ritmo delle parole.',
    goal: 'Seguire il testo.',
    count: 'Un clap per sillaba. Sulla parola lunga aspetta due tempi.',
    hint: 'Il clap deve restare leggero: la voce comanda, le mani accompagnano.',
  },
  corpoOstinato: {
    section: 'rhythm',
    title: 'Body percussion · ostinato',
    description: BODY_CUE,
    goal: 'Riprendere lo stesso giro dopo la pausa della seconda strofa.',
    count: BODY_CUE,
    hint: 'Conta a voce alta solo le prime due battute: dopo il gesto cammina da solo.',
  },
};

function buildPart(layerId, rawNotes, lesson, score) {
  let meta = PART_ROLES[layerId];
  const layer = LAYERS[layerId];
  if (!meta || !layer) return null;
  const task = lesson.groups.find(group => group.name === layer.label || group.name === FAMILIES[layer.family].label)?.task;
  if (task && ['orff', 'corpoOstinato'].includes(layerId)) {
    meta = { ...meta, count: task, description: task };
  }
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
export function buildLessonParts(lesson, arrangedScore) {
  if (!lesson?.play) return [];
  const score = arrangedScore ?? buildLessonScore(lesson);
  const grouped = new Map();
  for (const track of score.tracks) {
    const notes = grouped.get(track.layerId) || [];
    notes.push(...track.notes);
    grouped.set(track.layerId, notes);
  }
  return Object.keys(LAYERS)
    .filter(layerId => grouped.get(layerId)?.length)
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
