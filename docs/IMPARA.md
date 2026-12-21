# Impara · piano e stato

- [x] 1–2. Inventario: HomeMenu → App, 48 missioni di ritmo e 40 di melodia, AudioEngine con campioni e bus, PitchDetector, MidiManager, StaffGlyph, colori, cache PWA.
- [x] 3–4. Architettura: registro e sequenze deterministiche indipendenti da React, trasporto in pulsazioni, scena SVG e comandi HTML. Nessun secondo contesto audio di riproduzione o motore grafico esterno.
- [x] 5. Clock, programmazione, finestre e analisi di intonazione in `src/gym/performance.js`.
- [x] 6. Scena SVG, otto fasi selezionabili, suddivisione e raggruppamento con Notation.js. Chiave di basso opzionale in Pentagramma e Pianista.
- [x] 7–9. Registro, cinque percorsi e varianti. Primo controllo dei bersagli su 600 configurazioni; collaudo funzionale in corso.
- [x] 10–12. Mappa, progressi, profili, adattamento tra sessioni e preferenze locali.
- [x] 13–14. Classe, LIM, modalità a 30 fps e asset inclusi nella shell esistente. Resta il collaudo su LIM fisica.
- [x] 15–17. Test automatici, manuale, build Vite e prova nel browser. Ampliare i collaudi come indicato sotto.

## Manuale rapido

### Regia docente

1. Apri **Impara → Regia docente**. Scegli 5, 10, 15, 30, 45 o 60 minuti e premi **Usa modello**. I tempi sono indicativi. La classe passa al passo successivo quando lo decide il docente.
2. Seleziona un passo. Puoi spostarlo con **Su/Giù**, duplicarlo, rimuoverlo o scegliere tra 70 missioni esecutive, 30 giochi, orchestra, invenzione e chiusura. Regola il tempo e il metronomo; i giochi hanno anche un livello. Invenzione e chiusura si svolgono a voce o con strumenti reali.
3. Assegna quattro timbri diversi ai gruppi dell’orchestra. **Avvia passo** apre la prova senza microfono. Tocca i nomi per isolare le parti. **Stop** apre la pausa; riprendi con il conto o ripeti una battuta. **Esci** torna alla scaletta. Nessun risultato individuale viene assegnato.
4. **Salva scaletta** conserva un piano nel profilo corrente. Dopo il salvataggio, i cambi di passo aggiornano la posizione. Dopo una modifica, salva di nuovo. **Concludi** torna al primo passo. **Stampa consegne** usa il dialogo di sistema, se disponibile.
5. **Esporta scaletta** crea un JSON per conservare più piani. **Importa scaletta** e **Ripristina copia precedente** aprono una copia a schermo: controlla gruppi e posizione e premi **Salva scaletta**. La copia precedente è quella dell’ultima scrittura, anche se cambiava solo il passo. Se manca spazio, esporta prima di uscire.

I profili locali sono selezionabili da chi usa il dispositivo. Evita dati identificativi. Per lavorare offline sul web, apri prima il sito online e attendi il completamento della cache. Verifica una riapertura senza rete prima della lezione. Non cancellare i dati del sito.

### Esercitarsi con e senza aiuto

**Due azioni guidate** attende le risposte e non assegna stelle. Dopo una partita puoi ascoltare una trasformazione del ritmo riuscito, riprovare la battuta e cambiare sequenza. **Solo suoni necessari** nasconde la trasformazione. **Nascondi punti** riduce i punteggi visibili in palestra; per una prova senza salvataggio usa Allenamento o Zen.

**Il mio album musicale** mostra otto aree. «Da osservare» indica che manca una prova pertinente. I tasti non misurano il canto. Un suggerimento su due note può comparire dopo due prove comparabili nella stessa visita con almeno quattro risposte ciascuna. Ignoralo o disattiva il ripasso. In Accessibilità puoi riabilitarlo. Con due postazioni, Maiusc più il tasto della risposta serve il secondo gruppo. Da **Pausa** puoi scegliere un puntatore e ripartire a turni dalla stessa battuta.

Nelle missioni scegli una, due o quattro battute. Le voci dei canoni si possono isolare. In scrittura, **Correggi una tessera** consente sostituzione, annullamento e ripristino. Le bozze delle tessere restano in memoria solo durante la permanenza in palestra e fino alla verifica riuscita.

### Creazione, registrazione e teatro

Nel Laboratorio seleziona la figura e usa le frecce a schermo o Maiusc + frecce sulla griglia. **Strumenti avanzati** apre le opzioni MIDI e di notazione. Nello Strumentario scegli Corpo, Orff, Melodia o Tutti.

Lo Studio chiede conferma anche se premi R. Dopo il permesso dei partecipanti scegli **Avvia registrazione**. Ferma e riascolta. Se manca spazio scarica il WAV o riprova prima di ricaricare. Per conservare le singole tracce apri **Montaggio avanzato → Stem**. Un mix WAV non conserva le modifiche separate delle tracce.

In **Brani → Concerto**, scegli la battuta e usa **Ascolta dalla battuta**. Il numero della strofa riparte da uno per ogni sezione; quello del concerto continua. Il segnalibro resta in memoria durante la visita allo stesso arrangiamento. Per *Fra Martino* scegli **Prova il canone** e segui il testo della voce 2. Il secondo gruppo aspetta due battute e conclude da solo. **Torna all’arrangiamento** recupera la forma precedente.

### Dal primo ascolto al concerto

Dal menu apri **Dal primo ascolto al concerto**. Comincia con le battute 1–2 di *Fra Martino*, oppure scegli un altro canto e una finestra di 1, 2, 4 o 8 battute. Se la finestra supera la fine, l’ascolto termina all’ultima battuta disponibile. **Prova il brano** nelle lezioni porta al canto di riferimento. **Applica al repertorio** dopo una partita propone la competenza del mondo appena visitato.

1. Ascolta l’originale. **Imita** fa ascoltare prima di rispondere. Per cominciare puoi usare lo studio Do–Mi di *Fra Martino* e poi tornare alla frase con il Re.
2. **Batti** segue la pulsazione della melodia, **Canta** accetta la voce o i tasti, **Leggi** propone il pentagramma e **Suona insieme** aggiunge basso e percussioni. Cambia tempo o notazione prima di giocare. Lo Strumentario riceve metro e pulsazione. In 6/8 il metronomo batte due volte per battuta.
3. Dopo la prova puoi ripetere una battuta difficile. In Avventura ogni tappa conserva il miglior risultato della frase. Allenamento, Classe e Zen escludono il salvataggio delle stelle.
4. **Crea una risposta** apre una bozza distinta dalla partitura originale e dal Laboratorio libero. Modifica la seconda battuta, confronta l’originale e torna alla frase. Per **Prova la mia copia** mantieni metro e numero di battute, con una sola melodia senza note sovrapposte. Salva le versioni da conservare anche nei progetti del Laboratorio.
5. In *Fra Martino* puoi ascoltare il canone con il secondo ingresso alla terza battuta. **Apri concerto originale** lascia intatto l’arrangiamento. A riproduzione ferma, scegli **Battuta**, poi una parte presente sotto **Prova battuta**. Uscendo dal gioco ritrovi la partitura nella stessa posizione.
6. Per registrare, avvia esplicitamente la registrazione dal mixer, suona, ferma e salva. Apri **Studio audio** per lavorare sulle tracce. Il pulsante Studio da solo non registra né importa automaticamente la partitura.

**Riprendi** riapre brano, battute, attività, notazione, tempo e scelta della copia. Non riattiva il microfono. In **Insegnante · Classe e LIM** puoi dare un nome a una configurazione, salvarla e riusarla in un altro gioco dello stesso profilo. Le opzioni di accessibilità rimangono personali.

### Tastiera e suono live

In **Impostazioni → Strumento della tastiera MIDI** scegli il timbro e premi **Ascolta** per provare un Do. Le preferenze restano sul dispositivo.

- **Audio live MIDI fuori dagli esercizi** è attivo inizialmente. Disattivalo se senti anche gli altoparlanti della tastiera. Il menu e il Laboratorio smettono di riprodurre le note MIDI in ingresso. Puoi ancora registrare i dati MIDI e assegnare i tasti alle percussioni. Gli esercizi mantengono i propri controlli e suoni. Lo Strumentario a schermo rimane suonabile.
- **Sustain** prolunga il rilascio dopo aver alzato il dito. Prova il 30% al piano. Piano, basso e percussioni intonate decadono fino alla fine del campione; il flauto mantiene la nota finché tieni il tasto. Il cursore regola la coda sonora e non modifica la durata valutata o registrata.
- **Archi (strings)** aggiunge un suono sintetico morbido sulle stesse note eseguite. Prova il 25% con il piano. A zero gli archi sono spenti. Sustain e archi agiscono anche sui tasti dello Strumentario. Per le prove di canto al microfono usa le cuffie.

### Tempo di prova

In **Impara** scegli un gioco o una missione e regola **Tempo** prima di iniziare. Il valore scelto resta fisso nel profilo anche cambiando attività; **↺ 100%** ripristina la progressione automatica. Se il valore fisso coincide con quello proposto usa **Torna ad automatico**. Nel 6/8 della palestra conti due pulsazioni per battuta, una per semiminima puntata.

Nei giochi, **Pausa → Tempo → Riprendi con il conto** riparte dall’inizio della battuta. Questa modifica vale per la partita in corso. Nelle lezioni complete usa **Velocità e battute di prova**, il cursore **BPM** dell’editor o **Tempo** nel dettato. Nell’editor i BPM sono riferiti alla semiminima.

### Traguardi

Le mascotte accompagnano anche la biblioteca, i concerti e gli strumenti di creazione. Salva una partitura con almeno un suono nel Laboratorio per ottenere **Compositore**. Esporta il primo mix WAV per ottenere **In studio**. Ritrovi entrambi in **Distintivi** sul dispositivo.

### Verifiche musicali

Le verifiche automatiche confrontano le note di almeno sei sedicesimi con gli accordi sovrapposti nei 12 brani e nelle 88 lezioni, le due voci nei tre gradi di difficoltà dei concerti e le note di accompagnamento con bersagli e guide di 600 configurazioni della palestra. Le note brevi di passaggio possono essere estranee all’accordo. In *We Wish You a Merry Christmas* il Si bemolle e la chiusura sul Fa appartengono alla melodia di repertorio. La progressione dei giochi resta in Do maggiore.

Questi controlli non misurano il bilanciamento percepito né la qualità del timbro: per verificarli provare accordi, ribattuti e note lunghe sulla tastiera e sugli altoparlanti usati in classe.

1. Scegli un profilo numerato da 1 a 30 nel menu o in **Impara**. Il cambio ricarica l’app. Prima di cambiare, salva il lavoro e termina le registrazioni. Non servono nomi. Ogni profilo ha lezioni, progressi dei brani, distintivi, progetti, registrazioni e opzioni di lettura propri. Porte, volumi generali e calibrazione dei dispositivi restano comuni. I profili sono selezionabili liberamente: non proteggono l’accesso ai dati. Cancellando i dati dell’app si perdono gli archivi locali.

   Dopo l’aggiornamento trovi il precedente archivio comune nel profilo 1. Gli altri profili conservano i risultati della palestra e li ritrovano nelle lezioni. Il JSON del registro copre i livelli e i progetti scritti del profilo attivo: esportare separatamente i concerti e i mix. Non comprende le bozze automatiche, la palestra o le registrazioni.
2. Scegli **Ritmo** o **Melodia** per un percorso guidato, oppure un mondo per trovare i suoi capitoli e i sei giochi da 20 livelli ciascuno. Ogni quinto livello propone una missione estesa, il ventesimo è il finale.

   Apri il riepilogo sotto i livelli per vedere metro, battute, comandi e strategia di gioco. **Mostrami come** usa l’inizio della sequenza scelta. **Rigioca** mantiene le regole del tentativo precedente. **Varia la sequenza** cambia il numero di generazione, se il docente non lo ha fissato. Alcuni esercizi iniziali seguono una sequenza obbligata.
3. Usa **Mostrami come** per vedere e ascoltare i primi eventi. Con **Gioca**, aspetta il conto e segui la linea o l'anello. Suona sui pulsanti, con i tasti indicati oppure con una tastiera MIDI collegata. Per le prove a un tasto puoi usare la barra spaziatrice. In Salta a tempo tieni premuto sulle piattaforme lunghe.
4. Con **Pausa** o Esc puoi ripartire con il conto dalla battuta corrente. Con **Ripeti battuta** riprovi dal suo inizio. Le risposte già date nella battuta vengono azzerate solo se la ripeti. Alla fine puoi rigiocare con lo stesso seed o passare al livello consigliato.
5. In **Medagliere e progressi** tocca un premio disponibile per attivarlo. Le stelle conservano il risultato migliore di ogni livello. Il conteggio delle serie riparte dopo un errore, i punti già ottenuti restano. Venti colpi riusciti caricano Superstar per quattro battute dalla prossima stanghetta.
6. Dopo **Il compositore fantastico** o **Costruisci la melodia**, apri **Il mio studio**: cambia note, timbri, durate e pause, ascolta e salva. La mappa elenca le creazioni del profilo. Ogni salvataggio aggiunge una versione. Lo studio della palestra è distinto dal registratore multitraccia.

### I due viaggi guidati

Le 48 missioni di Ritmo e le 40 di Melodia conservano l'ordine originale in 8 e 5 capitoli. La mappa propone la prima missione incompleta. Usa il menu del capitolo e i pulsanti numerati per saltare a una prova o rigiocarla.

- **Esegui**: segui i bersagli come negli altri giochi. La partitura stabilisce metro, note e durate. Nei brani a due voci scegli la tua parte: ascolterai l'altra come accompagnamento.
- **Ricostruisci**: ascolta il modello, scegli la figura e poi il gesto o la nota. In M32 inserisci le due note della seconda voce nelle posizioni proposte. **Annulla** toglie l'ultimo inserimento della parte attiva.
- **Ascolta e trova**: ascolta tutta la frase prima di scegliere una delle tre risposte.
- **Inventa**: riempi le battute con suoni e pause, riascolta e verifica. In M40 completa entrambe le voci. Puoi riaprire l'ultima composizione riuscita.

La soglia iniziale per l'esecuzione è 80%. Allenamento, Zen e Classe non salvano le missioni. Ogni profilo condivide progressi e stelle con le proprie lezioni complete. Le prove scritte riuscite si salvano nella palestra senza sostituire i lavori nell'editor. **Apri lezione completa** porta all'attività originale.

### Memorizzare la tonalità

Prima di giocare, tocca una nota per sentirla oppure **Ascolta e ripeti** per ascoltare le note disponibili e tornare alla prima. Canta la risposta, poi prova senza guida. La calibrazione può spostare il modello vocale di un’ottava senza cambiare le note da imparare.

| Livelli dei giochi melodici | Obiettivo |
|---|---|
| 1–2 | Do–Mi: distinguere la terza e ritrovare Do. |
| 3–5 | Do–Mi–Sol: cantare la triade, invertire la direzione e provare il salto Do–Sol. |
| 6–7 | Inserire Re tra Do e Mi. |
| 8–10 | Aggiungere La per formare la pentatonica Do–Re–Mi–Sol–La. |
| 11–12 | Inserire Fa fra Mi e Sol. |
| 13–14 | Sentire il semitono Si–Do acuto e completare la scala. |
| 15–18 | Percorrere la scala nei due sensi, alternando passi e salti sempre più liberi. |
| 19–20 | Superare l’ottava fino al Mi acuto. |

Le frasi iniziali presentano i nuovi suoni; le successive introducono variazioni e ritorni al Do. La selezione manuale delle note dell’insegnante ha la precedenza nei giochi generati. Per ripristinare il percorso scegli **Progressione automatica**.

Nel viaggio guidato, M1–M2 lavorano su Do e Mi, M3–M9 sulla triade. Questi studi mantengono ritmi e identificativi delle lezioni. **Apri lezione completa** conserva le versioni originali. Dal Re di M10 si passa ai brani pentatonici, poi al Fa di M18 e al Si–Do acuto di M19.

### Mondi

Tutti i giochi sono in **Do maggiore**. Gli esercizi usano le sette note naturali anche dopo la calibrazione del canto e nei livelli avanzati. Nel Ponte delle melodie, «Un grado sopra» indica la nota naturale successiva (per esempio Mi → Fa).

| Mondo | Attività |
|---|---|
| Isola · Pip | Caccia con Do di riferimento, confronto di altezze, eco, timbri, completamento di frasi e confronto di due motivi. |
| Valle · Luna | Anelli, barre cantate, domanda e risposta, note tenute, profili continui, canto con guida. |
| Giungla · Bongo | Pulsazione, salti, gesti, corsie simultanee, durate mancanti e imitazione. Nel treno le cifre indicano pulsazioni. |
| Città · Sol | Note in caduta, lettura orizzontale, consegna sul rigo, asteroidi, ricostruzione e piano. |
| Festival · Leo | Direzione, band, avventura, composizione, prove del maestro e concerto. Nei giochi misti il nome della prova cambia con la sezione. |

### Voce, ascolto e accessibilità

- **Ottava libera** in tutti i giochi di canto: puoi cantare la stessa nota più in alto o più in basso, anche cambiando ottava durante la frase. Scia e punteggio seguono la nota richiesta; l’etichetta mostra la nota e la frequenza reali. Restano valide le tolleranze di intonazione e le durate.

- Il microfono è facoltativo e non parte da solo: prima di ogni attività con microfono (giochi e missioni, lezioni di ritmo e melodia, guida al concerto) compare la scheda **Microfono** con **Guadagno (gain)**, **Soglia del rumore** (o **Soglia di attacco** per la percussione), misuratore e **Calibra il rumore**. Regola il gain, resta in silenzio e calibra, prova una voce o un colpo, poi premi **Attiva microfono**. Senza attivazione esplicita **Gioca** o **Suona a tempo** chiedono di completare la preparazione e non aprono il microfono. Gain e soglia restano salvati sul dispositivo. Il gain amplifica solo il segnale in ingresso; la calibrazione misura il rumore di fondo e imposta una soglia sopra di esso. Usa le cuffie se tieni attiva la base di accompagnamento.
- Canta una nota comoda e seleziona **Nota comoda**, poi prova una nota un poco più alta e una più bassa. Se il segnale non è affidabile, usa i tasti. Nei giochi di percussione abilitati il microfono valuta gli attacchi, senza identificare il gesto. La palestra non salva audio né traiettorie vocali. La registrazione esplicita dal mixer è separata.
- **Tastiera MIDI per le percussioni**: nella schermata di preparazione degli esercizi di ritmo, corpo e percussione della palestra e delle lezioni, apri **Tastiera MIDI per le percussioni**. Ogni percussione ha una nota predefinita; premi **Assegna** e poi il tasto fisico per cambiarla. Le note sono uniche: se ne assegni una già usata, viene tolta alla percussione precedente. **×** rimuove l’assegnazione, **Note predefinite** ripristina la mappa. La mappa viene salvata nelle impostazioni del dispositivo e usata durante l’esercizio al posto dei pad. Le percussioni non presenti nella prova restano configurate.
- Mappa predefinita (le note naturali di Do): Piedi Do3 · 48, Cosce Re3 · 50, Petto Mi3 · 52, Mani Fa3 · 53, Dita Sol3 · 55, Shh La3 · 57, Cassa/Tamburo Si3 · 59, Legnetti Do4 · 60, Tamburello Re4 · 62, Nacchere Mi4 · 64, Triangolo Fa4 · 65, Piatti Sol4 · 67, Rullante La4 · 69, Hi-hat Si4 · 71, Conga Do5 · 72, Djembe Re5 · 74.
- **Allenamento** e **Zen** non aggiornano la progressione. **Zen** e **Passo dopo passo** attendono la risposta. Il trattino nel risultato temporale indica che il tempo non è stato valutato. **Adattiva** considera fino alle ultime quattro partite, con almeno due tentativi, e propone il livello successivo, una variazione, la ripetizione, più aiuti o un livello più semplice.
- **Solo visuale** esclude i suoni del gioco. **Solo ascolto** nasconde i bersagli e aggiunge la guida sonora. **Concerto** segue il flusso continuo. In **Accessibilità e calibrazione** puoi attivare bassa stimolazione, lettura vocale se disponibile, comandi grandi, tasti personalizzati o scansione automatica con spazio. I colori sono quelli delle impostazioni generali di RitmoLab.
- Per calibrare il ritardo avvia i 10 battiti e tocca **Batti qui** a tempo oppure usa Invio sullo stesso pulsante. Dopo quattro colpi il sistema salva la mediana. Un valore positivo sottrae il ritardo alla risposta. Dopo un cambio di casse o cuffie ripeti la prova. Schermo, MIDI e microfono si regolano manualmente in millisecondi.

### Insegnante e LIM

Apri il gioco scelto, espandi **Insegnante · Classe e LIM** e risolvi l'operazione. È una protezione dai tocchi involontari, non un'autenticazione. Seleziona classe o età, durata indicativa, numero massimo di eventi, BPM, metro, note, intervallo, ritmo, finestre, obiettivo e seed. In **Classe** età e classe impostano BPM e tolleranza predefiniti. Alcuni parametri si applicano solo alle attività pertinenti. **Impostazioni iniziali** ripristina le preferenze del profilo senza cancellare i risultati.

Con **Due squadre** il turno cambia a ogni battuta. **Due postazioni cooperative** divide i comandi di una LIM multitocco in due gruppi: entrambi devono rispondere allo stesso bersaglio. **Orchestra** sostituisce l'esercizio con quattro corsie strumentali per esecuzioni collettive, senza punteggio. Scegli gli strumenti, avvia, tocca un gruppo per isolarlo e aggiungi altri gruppi toccandoli. Deseleziona tutti per il tutti. Puoi rallentare, ripetere ciclicamente la battuta e tornare al flusso normale con **Prosegui**.

## Guida tecnica e ripresa del lavoro

- `src/gym/music.js` contiene registro, parametri e generatore. `generate(game, level, seed, options)` produce eventi e suggerimenti in pulsazioni. Un evento contiene attacco `at`, durata `duration`, risposte `keys`, obiettivo `target`, tipo `kind` e attributi facoltativi per pausa, tenuta, glissato e scelta libera. Nel 6/8 una pulsazione corrisponde a tre crome. Per riprodurre una prova servono anche le stesse opzioni e la medesima calibrazione. `toneSet` e `tonalPath` definiscono la progressione da Do–Mi alla scala completa.
- `performance.js` usa il tempo assoluto del contesto audio, l'orario d'uscita e una finestra di programmazione di 160 ms. `Session.jsx` gestisce input, pausa, ripresa e avanzamento. `Scene.jsx` e `Score.jsx` proiettano gli eventi in SVG; `Gym.jsx` gestisce il percorso e la chiave locale `ritmolab.gym.1`. `lessons.js` e `Missions.jsx` integrano le 88 missioni guidate.
- `PitchDetector.js` inserisce un nodo di guadagno regolabile prima dell'analisi, senza collegare il microfono all'uscita audio. `useMicrophoneCalibration.js` condivide attivazione esplicita, calibrazione, gain, soglia e misura del livello tra palestra, lezioni e guida al concerto. `MicrophonePanel.jsx` mostra i comandi. `useMicrophone.js` rimanda allo stesso flusso.
- `PercussionMidi.js` gestisce la mappa modificabile delle sedici percussioni, l'unicità delle note, la persistenza e il blocco della cattura mentre si assegna un tasto. `PercussionMidiPanel.jsx` è la scheda di assegnazione; `Session.jsx` e `RhythmTapGame.jsx` traducono la nota MIDI nel suono mappato. `App.jsx` sospende il pianoforte MIDI globale durante la cattura e negli esercizi di percussione.
- Disegni, motivi e sintesi aggiuntivi sono originali. Bravura e i campioni locali sono quelli già distribuiti con RitmoLab. Chitarra, violino, tromba, clarinetto, sax, arpa, marimba, rullante, conga e djembe usano sintesi additiva semplificata sul bus piano. Non sono registrazioni acustiche. Non sono stati aggiunti servizi esterni o dipendenze.
- `npm test` include `src/tests/gym.test.js` e `src/tests/microphone-midi.test.js`: 63 test complessivi, con 600 configurazioni a seed fisso, bersagli, riproducibilità, metri, ritardi, frame rate simulati, punteggi, soglie, frequenze sintetiche, catena del gain del microfono, unicità e riassegnazione delle note MIDI per percussione. `npm run build` genera `dist/`; `npm run preview` permette di provarla. L'avviso sulla dimensione del bundle resta aperto.
- [x] 88 missioni integrate: test su ordine, assegnazione ai mondi, tempi, parti selezionabili, note naturali, soluzioni con le tessere disponibili e unicità delle risposte dei dettati.
- [x] Tonalità e progressione: test sui 600 livelli per verificare che bersagli, suggerimenti e accompagnamenti rispettino le note introdotte fino alla scala completa; verifica delle prime nove missioni melodiche.
- [x] Browser: aperti i 30 giochi, provati tamburo, lettura guidata con correzione, compositore con salvataggio e riascolto, comandi dell'orchestra, ricostruzione R8 ed esecuzione M1. Verificato l'ingombro dei comandi a 320×568, 375×667, 640×320 e 844×390 su una selezione di scene.
- [x] Browser: verificate le schede microfono in gioco, lezione di ritmo, lezione di melodia e guida al concerto; gain e soglia si aggiornano e restano salvati. Con un flusso audio simulato, attivazione, calibrazione del rumore e spegnimento funzionano nel browser; la partita non parte senza attivazione esplicita. Verificate cattura di una nota MIDI dalla scheda e riproduzione del gesto mappato nel banco di prova. Non equivale ad aver provato tutte le combinazioni di gioco o microfoni e tastiere fisici.

## Verifiche e sviluppi ancora aperti

- [ ] Con bambini e insegnanti: comprensione delle figure senza lettura, comodità del registro, respirazione, tempi di anticipo, tolleranze, qualità delle trasposizioni e utilità degli aiuti. Confrontare i timbri sintetici con strumenti reali prima di usarli per la valutazione.
- [ ] Su hardware: microfoni in ambiente rumoroso, MIDI, Bluetooth, LIM multitocco, uso offline dopo riavvio e prestazioni misurate su hardware scolastico. Le simulazioni di clock non misurano il frame rate reale.
- [ ] Verificare con musicisti le varianti avanzate di canto, trasposizione e famiglie strumentali. Alcuni giochi condividono lo stesso schema di risposta a pulsanti. Ampliare le transizioni fra notazioni e le animazioni dei personaggi. Verificare l'incisione di tutte le combinazioni di ritmo, registro e tonalità.
