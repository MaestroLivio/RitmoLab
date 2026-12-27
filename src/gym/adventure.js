// Four settings per game. The score remains the only source of actions.
const routes={
  hunt:['perla','Baia di vetro','Bosco di corallo','Relitto delle campane','Faro sommerso'],
  high:['piuma','Scogliera','Torri di sale','Scalinata dei venti','Belvedere'],
  echo:['conchiglia','Grotta delle conchiglie','Tunnel di basalto','Cisterne','Cattedrale marina'],
  detect:['sigillo','Molo dei liutai','Mercato coperto','Cantiere navale','Teatro delle maschere'],
  bridge:['tessera','Guado','Archi di sabbia','Pontili mobili','Stretto delle maree'],
  twins:['prisma','Piscine gemelle','Specchi di sale','Canali paralleli','Laguna delle lune'],
  fly:['anello','Prato degli aquiloni','Gola dei falchi','Nuvolaio','Arco polare'],
  sing:['stella','Osservatorio','Sentiero delle comete','Cupola','Via delle costellazioni'],
  answer:['fiocco','Rifugio','Passo dei richiami','Grotte di ghiaccio','Anfiteatro alpino'],
  lift:['chiave','Mulino','Torre a carrucole','Hotel delle nuvole','Stazione orbitale'],
  slide:['nastro','Colline','Pista di neve','Spirale del vento','Vulcano di cristallo'],
  choir:['candela','Cappella','Chiostro','Teatro di roccia','Basilica del vento'],
  drum:['seme','Radura','Tronchi cavi','Palude delle rane','Albero del tamburo'],
  jump:['scintilla','Passo delle liane','Cascate','Canyon dei bambù','Villaggio tra le chiome'],
  body:['impronta','Accampamento','Spiaggia delle impronte','Radura degli specchi','Carnevale'],
  crazy:['rotella','Orto sonoro','Canali di canna','Officina delle scimmie','Diga dei tamburi'],
  train:['biglietto','Deposito','Binario sul fiume','Galleria','Stazione della foresta'],
  duel:['medaglione','Cerchio di pietre','Arena delle cascate','Tempio dei felini','Piazza del consiglio'],
  drop:['goccia','Grondaie','Cortile delle fontane','Torre della pioggia','Acquedotto'],
  staff:['lampione','Viale del rigo','Viadotto','Metropolitana','Anello dei tetti'],
  post:['francobollo','Via dei portoni','Condominio','Quartiere dei campanili','Palazzo postale'],
  rock:['meteorite','Planetario','Orbita bassa','Cintura di rocce','Giardino siderale'],
  build:['mattone','Bottega','Gru del porto','Cantiere dei tetti','Torre civica'],
  run:['tasto dorato','Marciapiede','Galleria commerciale','Scala del teatro','Pista sopraelevata'],
  conduct:['bacchetta','Prove in cortile','Palco girevole','Fossa orchestrale','Teatro reale'],
  band:['plettro','Garage','Furgone palco','Club sul fiume','Stadio'],
  quest:['runa','Atrio','Labirinto delle prove','Galleria delle porte','Sala del tesoro'],
  compose:['pagina','Scrittoio','Giardino pensile','Tipografia','Archivio delle melodie'],
  master:['coccarda','Scuola del maestro','Salone da ballo','Padiglioni itineranti','Arena degli stili'],
  final:['lanterna','Prova generale','Parata','Palco sul lago','Gran teatro'],
};
const stages=[
  'La soglia','La traccia','Il passaggio','La sentinella','La festa',
  'Le correnti','Il messaggio','Il ritorno','I contrappesi','La grande chiusa',
  'Il laboratorio','Lo specchio','La staffetta','Le quinte','Il mosaico',
  'La ronda','La tempesta','Il corteo','La vigilia','La prima',
];

export function adventure(id,level){
  const route=routes[id];
  if(!route||!Number.isInteger(level)||level<1||level>20)return null;
  const chapter=Math.ceil(level/5);
  const bridge=id==='jump'&&level===3;
  return {chapter,place:route[chapter],token:route[0],bridge,
    title:bridge?'Il ponte sospeso':stages[level-1]};
}

export function collected(events){
  return events.filter(e=>!e.skip&&!e.rest&&e.result?.grade>0).length;
}

export function bridgeState(events,beat,end){
  const rest=events.find(e=>e.rest&&beat>=e.at&&beat<e.at+e.duration);
  const lit=events.filter(e=>e.rest&&!e.played&&!e.skip&&beat>=e.at+e.duration).length;
  return {rest,lit,progress:Math.min(1,Math.max(0,beat/end))};
}
