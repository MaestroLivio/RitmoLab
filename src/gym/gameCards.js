import { generate, mission, nameOf } from './music.js';

// Each pair identifies a transfer activity and a listening or movement strategy.
const goals={
  hunt:['echo','Confronta il suono della bolla con il Do di partenza.'],
  high:['fly','Segui con la mano la direzione del secondo suono.'],
  echo:['echo','Ricorda prima il contorno, poi i singoli suoni.'],
  detect:['final','Ascolta come comincia e come si spegne ogni suono.'],
  bridge:['echo','Canta la frase intera prima di riempire il vuoto.'],
  twins:['echo','Conta i suoni delle due frasi e cerca il primo cambiamento.'],
  fly:['fly','Tieni la voce comoda al centro dell’anello.'],
  sing:['fly','Segui la barra fino alla fine e respira nello spazio.'],
  answer:['echo','Aspetta la fine della domanda prima di rispondere.'],
  lift:['fly','Raggiungi il piano e stabilizza la voce senza aumentare il volume.'],
  slide:['fly','Disegna la curva con la mano mentre fai scivolare la voce.'],
  choir:['final','Tieni a mente la tua nota quando cambia il coro.'],
  drum:['drum','Conta anche mentre le mani restano ferme.'],
  jump:['drum','Rilascia il tasto alla fine della piattaforma.'],
  body:['drum','Prova un gesto alla volta, poi alterna mani e piedi.'],
  crazy:['drum','Scegli una mano per corsia e prepara i colpi insieme.'],
  train:['drum','Conta quanto spazio resta nella battuta.'],
  duel:['drum','Imita il ritmo anche se cambia il suono del tamburo.'],
  drop:['staff','Cerca il tasto prima che la nota arrivi sulla linea.'],
  staff:['staff','Guarda già la nota successiva mentre suoni.'],
  post:['staff','Cerca prima la linea o lo spazio, poi scegli la casa.'],
  rock:['staff','Usa il Sol sulla seconda linea come riferimento.'],
  build:['echo','Dividi la frase in coppie di note e ricostruiscila.'],
  run:['staff','Tieni le dita vicine ai tasti e leggi un passo avanti.'],
  conduct:['final','Prepara il gesto una pulsazione prima dell’ingresso.'],
  band:['final','Ascolta il basso per ritrovare il primo battito.'],
  quest:['final','Quando cambia il compito mantieni la stessa pulsazione.'],
  compose:['echo','Inventa una domanda, poi una risposta che torna al Do.'],
  master:['final','Ascolta il segnale di cambio e prepara il gesto nuovo.'],
  final:['final','Segui il tempo anche quando cambia la tua parte.'],
};

export function gameCard(game,level,seed,options){
  const [activity,strategy]=goals[game.id];
  const x=generate(game,level,seed,options);
  const notes=x.events.filter(e=>!e.rest);
  const keys=[...new Set(notes.flatMap(e=>e.keys))];
  return {
    id:`${game.id}-${level}`,activity,strategy,phase:mission(level),seed,
    bars:x.end/x.beats,meter:x.meter,actions:notes.length,rests:x.events.length-notes.length,
    keys:keys.map(nameOf),simultaneous:notes.some((e,i)=>e.at===notes[i-1]?.at),
    vocal:notes.some(e=>e.vocal),stage:x.stage,
  };
}
