# RitmoLab · Prompt per il piano di arrangiamento e regia visiva

Copia il testo dalla riga seguente in una sessione con accesso al progetto RitmoLab.

---

Agisci come arrangiatore, orchestratore, docente di musica per la scuola primaria, direttore artistico e progettista audio interattivo. **Consegna in italiano un piano esecutivo per trasformare gli accompagnamenti di RitmoLab in arrangiamenti originali, completi, riconoscibili per stile e coordinati con la grafica.** Scrivi solo il piano. Lascia invariati app, sessioni Ableton, file audio, immagini, licenze e versione. Non avviare la produzione.

La domanda guida è: **se tolgo la grafica, quali relazioni tra gli strumenti mi fanno riconoscere il genere? Se tolgo il suono, quali elementi della scena mi aiutano a capire la forma musicale senza suggerirmi la risposta?**

## 1. Parti dall’ascolto e dalla partitura reale

Leggi i documenti 02, 05, 10, 15 e 18–20 in `docs/game-evolution/`, compreso `ascolti/README.md`. Esamina le sei registrazioni locali con e senza la parte dell’allievo se hai strumenti di ascolto. Distingui sempre ascolto effettivo, analisi del segnale, ispezione del codice e ipotesi. Non attribuire a un ascolto impressioni ricavate dal codice.

Segui `src/gym/music.js`, `bridgeBand.js`, `performance.js`, `Session.jsx`, `BridgeMusic.jsx`, `Scene.jsx`, `SuspendedBridge.jsx`, `lessons.js` e `rehearsal.js`. Verifica in particolare cosa accade quando `backing` offre solo fondamentale e quinta e quando la funzione degli accordi aggiunge intervalli maggiori fissi. Individua ripetizioni, parti prive di sviluppo, collisioni di registro, timbri poco distinguibili e decorazioni scollegate dal suono. Per ogni rilievo indica battuta, causa, correzione proposta e prova d’ascolto.

Consulta le skill disponibili e usa quelle pertinenti: `router`, `game-docs`, `chord-pro`, `groove-builder`, `ableton-arrangement`, `audio-design`, `audio-mixing-mastering`, `game-visuals`, `native-instruments-komplete`, `ableton-mcp`. Precisa quali decisioni derivano da ciascuna. In questa fase usa gli MCP solo in lettura. Se un dato manca, dichiaralo.

## 2. Apri con il ponte: due arrangiamenti completi

Prendi «Il ponte sospeso», `jump` 3, sequenza 1, 76 BPM, 4/4. Verifica le 12 battute, i 38 attacchi, le cinque tenute e le cinque pause nel generatore. Conserva la cassa per il bambino. Rispetta lo stacco collettivo alla pulsazione 10 e la pausa personale con il solo charleston alla 14, contando da zero. Con altri semi ricava le pause dagli eventi effettivi.

Progetta **due versioni complete, Pop e Funk**, con una tabella di 12 righe per versione. Per ogni battuta compila:

| Battuta e funzione | Accordo, grado, durata e basso reale | Note e ottave delle voci interne | Batteria, basso e loro incastro | Chitarre, tasti, fiati o altre risposte | Parte del bambino e spazio protetto | Cambiamento visivo e causa musicale |
|---|---|---|---|---|---|---|

Mostra come si passa dalla presentazione alla risposta, come si riconosce una ripresa variata e come si prepara il finale. Distingui la chiusura definitiva dal raccordo per ripetere una battuta. Specifica anche cosa fa la band se il bambino non suona. Nessun riempimento automatico della sua parte.

Per il **Pop**, valuta una prima frase stabile, una seconda che cambia direzione con un rivolto o un passaggio al relativo minore e un ritornello che si apre nel registro. Per il **Funk**, costruisci un centro ritmico con basso e chitarra che si alternano; valuta un pedale con accordi superiori mobili, uno spostamento alla sottodominante e un rientro preparato dai fiati. Scegli e motiva le soluzioni migliori. Un accordo statico può essere intenzionale: spiega come evolvono le voci e il ritmo mentre resta fermo.

Conserva **tre confronti distinti** sulle battute 2–4: cambia prima solo la durata del basso, poi solo l’armonia a parità di strumenti e ritmo, infine l’intero arrangiamento. Stesso livello percepito, scena neutra, ordine invertibile, nomi nascondibili. Per ogni confronto scrivi una domanda che un bambino possa capire e un dettaglio udibile che il docente possa verificare.

## 3. Progetta l’armonia a partire dalla frase

- Distingui esercizi puramente ritmici, melodie date, canto, due voci, dettati, improvvisazione e composizione libera. Indica per ciascuno quanto è consentito cambiare gli accordi. Preserva l’armonia scritta e le entrate delle altre parti quando sono oggetto di studio.
- Per ogni proposta indica tonalità o modo, ritmo armonico, gradi, sigle, rivolti, linea di basso, note comuni, tensioni e risoluzioni. Segna le ottave con Do centrale = C4. Mostra almeno un passaggio a tre o quattro voci prima e dopo la revisione, spiegando cosa sente l’allievo.
- Verifica tutte le note simultanee e quelle tenute attraverso un cambio d’accordo. Distingui note strutturali, passaggi, ritardi e appoggiature. Spiega quando rinviare il cambio, omettere la terza, alleggerire un’estensione, tenere un pedale o lasciare silenzio. Riserva alla voce del bambino una zona libera.
- Proponi per ogni genere una versione semplice e una più ricca della stessa frase. Cambia una dimensione alla volta: inversione, ritmo armonico, colore, registro o contrappunto. Evita sequenze casuali e sostituzioni automatiche identiche per tutti gli stili.
- Prevedi trasposizione, adattamento di registro, tonalità minori e limiti degli strumenti. Spiega come mantenere la stessa scelta armonica con identico seme, anche dopo pausa, cambio BPM, ritaglio di tre battute e ripetizione.

## 4. Scrivi parti credibili per sette gruppi musicali

Per ciascun genere scegli un’epoca e una variante contemporanea o vintage motivata. Sviluppa le seguenti direzioni con libertà artistica. Specifica chi porta il tempo, chi sostiene, chi risponde e chi tace.

| Stile | Organico e gesto caratteristico da progettare | Ricerca armonica | Regia da sviluppare |
|---|---|---|---|
| Pop | Batteria, basso elettrico o synth, chitarra pulita, piano, pad e breve motivo strumentale | Rivolti, note comuni, sospensioni e apertura del ritornello | Palco modulare: cambia profondità all’ingresso del ritornello |
| Funk | Basso stoppato, sedicesimi di chitarra smorzata, clavinet, rullante con note fantasma, sezione fiati | Pedali, settime e none, voicing corti e risposte armonizzate | Serigrafia anni Settanta: forme distinte per gli incastri e stacchi di sezione |
| R&B | Piano elettrico, basso legato, batteria raccolta, chitarra pulita, risposte vocali solo dove consentite | Settime maggiori e minori, none, bassi di passaggio, voci interne cantabili | Studio serale: luci morbide seguono le code, il centro rimane alla voce |
| Rap / hip-hop | Beat originale, basso con armoniche udibili su casse piccole, frammenti registrati in proprio, spazio per la parola | Centro modale, piccoli cambi di basso e aperture tra strofa e ritornello | Pad e collage tipografico; distinguere boom bap e produzione moderna |
| Rock | Batteria acustica, basso a plettro, chitarre ritmiche complementari, riff originale, organo se utile | Quinte, triadi aperte, pedali e contrasti tra sezioni | Sala prove: amplificatori, texture e luce cambiano col gesto della chitarra |
| Blues | Chitarra espressiva, piano, basso e batteria shuffle, armonica in risposta | Forma in dodici battute quando compatibile, dominanti e raccordo finale | Palco in legno: due punti luce si alternano fra domanda e risposta |
| Jazz | Contrabbasso, ride o spazzole, piano o chitarra, sax e tromba in dialogo | Collegamenti II–V–I, terze e settime, accordi senza fondamentale quando la suona il basso | Illustrazione da copertina: il solista emerge, gli altri arretrano |

Per gli altri cinque generi oltre a Pop e Funk scegli dalla mappa esistente un esercizio adatto per ciascuno e consegna una griglia completa della sua frase reale. Non forzare un blues di dodici battute su un inciso di due. Specifica come cambiano gli appoggi in 2/4, 3/4, 4/4 e 6/8 e quali combinazioni evitare. Swing e shuffle devono essere compatibili con le suddivisioni richieste.

Per ogni strumento indica estensione, articolazione, dinamica, ritmo, respiri, durata, ingresso, uscita e rapporto con un’altra parte. Presenta una battuta rappresentativa su griglia ritmica con legenda e una variazione di fine frase. Controlla diteggiature plausibili, fiati respirabili e batteria eseguibile. Ogni parte deve avere una funzione riconoscibile anche quando viene tolta. Prevedi tre densità: essenziale, gruppo, completo. La versione completa deve contenere anche momenti di silenzio.

## 5. Disegna una regia visiva per la musica

Per ogni stile consegna una tavola descrittiva con palette, materiali, sagome, strumenti visibili, illuminazione, gesto dei musicisti e tre inquadrature descritte: apertura, massimo dell’insieme, stacco o finale. Mantieni riconoscibili la Piazza, i cinque mondi e i personaggi. Nel ponte conserva Bongo, geco, lucciola, assi e linea di attacco. Spiega come cambia lo stesso luogo fra Pop e Funk anche in un fermo immagine in scala di grigi.

Compila una tabella **evento musicale → elemento grafico → istante e durata → stato a riposo → alternativa a movimento ridotto**. Distingui cambi di sezione, accenti, entrate degli strumenti e riscontro del giocatore. Fai reagire gli elementi ornamentali alla parte realmente attiva. Proteggi la zona di lettura; niente lampi o segnali che anticipino la soluzione. Prevedi modalità neutra, alto contrasto, sfondo uniforme e verifica su telefono e LIM.

## 6. Rendi il piano producibile e verificabile

1. **Studio.** Proponi una sessione compatibile con l’edizione di Ableton Live disponibile, con tracce, gruppi, mandate, alternative e ordine di produzione. Valuta Battery, Studio Drummer, Scarbee MM-Bass, Mark I, Session Horns, Kontakt, FM8, Massive X e Guitar Rig dove pertinenti. Distingui installato, caricabile, ascoltato e autorizzato. Descrivi come sostituire ogni parte commerciale con sintesi originale o registrazioni proprie.
2. **Distribuzione.** Distingui produzione privata, mix finito, stem, loop e nota isolata estraibile. Verifica le clausole ufficiali applicabili a ciascuna risorsa e pianifica aggiornamento contestuale di registro, licenze e crediti al primo utilizzo. Sospendi le risorse con diritti incerti. Usa esclusivamente materiale originale o autorizzato.
3. **Motore.** Spiega quali dati aggiungere per rappresentare accordi, parti, forma, dinamiche e segnali visivi. Indica file interessati, ordine degli interventi, compatibilità offline e ripristino della base attuale. Proteggi orologio audio, finestre di valutazione, profili, progressi, input MIDI e microfono. Se il suono rivela la risposta, sposta l’arrangiamento al riascolto finale.
4. **Copertura.** Aggiorna nel piano le regole della mappa per 30 giochi, 600 livelli e 88 lezioni. Riporta le eccezioni per ID e i conflitti reali, evitando di duplicare le schede invariate. Distingui produzione del pilota e fasi successive alla validazione G10.
5. **Collaudo.** Per ciascuno stile definisci come verificare riconoscibilità a scena neutra, qualità delle parti, leggibilità senza colore, chiarezza della parte dell’allievo, assenza di suggerimenti involontari e parità degli esiti a input identico. Confronta anche in mono. Separa obiettivi proposti e misure effettive. Non assegnare voti alle preferenze dei bambini.

Chiudi con **una roadmap per priorità**, responsabili, stime, dipendenze, rischi, criteri di accettazione e prime cinque attività. Evidenzia le tre modifiche che darebbero il maggior miglioramento udibile nel ponte e associa a ciascuna una prova di poche battute. Chi legge deve poter consegnare il piano a un musicista, un illustratore e uno sviluppatore sapendo esattamente cosa preparare e come verificarlo.
