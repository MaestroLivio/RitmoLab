# RitmoLab · Dove si può suonare o cantare sopra un MP3?

Copia il testo dopo la riga in una sessione con accesso al progetto RitmoLab.

---

Agisci come docente di musica per la primaria, arrangiatore, esperto di didattica vocale e sviluppatore audio interattivo. **Individua, esercizio per esercizio, dove un bambino può suonare o cantare dal vivo sopra una base MP3 mentre svolge il compito.** Distingui sempre la fattibilità musicale, la compatibilità tecnica e la validità della valutazione. Scrivi in italiano. In questa fase produci soltanto l’analisi e i relativi allegati. Non modificare app, Set, audio, progressi, licenze o versione; non pubblicare.

## 1. Parti dall’attività del bambino

Per ogni esercizio rispondi a quattro domande:

1. Che cosa deve produrre il bambino? Indica strumento, gesto o voce, ritmo, note, registro, durata, entrate e silenzi.
2. Che cosa può suonare la band senza eseguire al suo posto la parte da valutare? Indica anche **quale parte togliere dal mix**.
3. La base può avanzare a tempo fisso quando il bambino sbaglia, si ferma o ripete una battuta? Se vale solo per una modalità, specifica quale.
4. Esiste già un MP3 adatto a questa precisa sequenza? Se manca, descrivi la base da produrre e come verificarla.

Un ascolto nel menu, una dimostrazione, un esempio prima della prova o un premio finale non contano come esecuzione su base. Tratta separatamente **esercizio valutato**, **prova guidata** e **accompagnamento libero senza punteggio**. Un bambino può riuscire a cantare su un mix anche quando il microfono non permette di valutarlo in modo affidabile.

## 2. Verifica il progetto reale

- Consulta `docs/game-evolution/18-piano-colonne-sonore.md`, `19-mappa-arrangiamenti.md`, `20-prova-ascolto.md`, `22-ponte-studio.md` e `23-piazza-e-mondi.md`. Usa `router`, `audio-design`, `ableton-arrangement` e, se serve, `ableton-mcp`, `native-instruments-komplete`, `audio-mixing-mastering` e `web-game-playtest`. Eventuali ispezioni di Live sono in sola lettura.
- Ricostruisci i dati da `src/gym/music.js`, `lessons.js`, `festival.js`, `rehearsal.js`, `Gym.jsx`, `Session.jsx`, `performance.js`, `accompaniment.js`, `bridgeScore.js`, `bridgeStudio.js`, `soundtrack.js` e `StudioListen.jsx`. Segui anche il curriculum, il repertorio, l’editor, i percorsi delle lezioni complete, il rilevamento vocale e MIDI e i test. Segnala se lo stesso ID genera partiture diverse nella Palestra e nella lezione completa.
- Censisci i **30 giochi × 20 livelli**, le **88 lezioni R1–R48 e M1–M40** e le attività ulteriori che consentono davvero esecuzione o canto. Mantieni separati giochi, lezioni e repertorio: evita doppi conteggi. Per i giochi misti analizza ciascuna sezione; per le due voci verifica entrambi i ruoli.
- Inventaria gli MP3 reali in `public/samples/` e `public/samples/studio/`. Verifica i sette mix del ponte e i 45 nuovi brani. Separa temi, studi, finali, basi e singoli campioni. Per ogni candidato registra percorso, provenienza, BPM, metro, tonalità, accordi per battuta, forma, durata musicale, attacco, coda e strumenti. Confronta `scripts/studio-worlds.mjs` e le partiture disponibili con l’audio decodificato. Non dedurre compatibilità dal nome del file, dal genere o dal solo BPM.

Usa come **controllo positivo** `jump`, livello 3, sequenza 1, 76 BPM, 4/4, 12 battute, cassa riservata al bambino. Verifica quale file viene riprodotto davvero, la prova sulle battute 2–4 e cosa succede cambiando tempo o sequenza. Come controllo negativo cerca un tema che raddoppia la parte dell’allievo o rivela la soluzione. Documenta entrambi con esempi temporali.

## 3. Applica criteri musicali diversi per compito

| Compito | Verifica decisiva |
|---|---|
| Percussioni, corpo, pad | La base lascia libera la parte assegnata? Il bambino deve percepire una pausa personale oppure il silenzio di tutto il gruppo? Distingui accenti utili da colpi che anticipano la risposta. |
| Tastiera, strumenti melodici, MIDI | Verifica accordi e basso contro tutte le note, anche quelle tenute attraverso un cambio armonico. Controlla trasposizione, ottava, registro, fraseggio, levare e mano o parte assegnata. |
| Canto, karaoke, intonazione | Indica nota iniziale, ambito, tessitura confortevole, respiri, sillabe e tonalità alternative. Distingui guida iniziale e melodia raddoppiata. Verifica se il canto è prestabilito, trasposto sul profilo o generato a ogni partita. |
| Coro, canone, duetto | Specifica quale voce resta registrata e quale canta l’allievo. Verifica ingressi, scambi di ruolo, bordoni e intervalli simultanei. |
| Eco, dettato, riconoscimento | Separa modello, attesa, risposta e verifica. Individua eventuali tratti accompagnabili senza suggerire timbro, altezza, direzione, durata o nota mancante. |
| Improvvisazione, composizione, direzione, Festival | Verifica se armonia e forma sono note in anticipo, chi controlla le entrate e se il gesto deve cambiare il suono. Distingui una base continua da sezioni richiamabili e dal riascolto dopo conferma. |

Esamina esplicitamente `drum`, `jump`, `body`, `crazy`, `fly`, `sing`, `answer`, `lift`, `slide`, `choir`, `staff`, `run`, `conduct`, `band` e `final`. Considerali ipotesi da verificare. Non escludere l’intero canto per il solo fatto che richiede il microfono.

## 4. Verifica sincronizzazione e attendibilità

- Genera almeno la configurazione standard per ogni livello e le varianti con semi `1`, `99`, `568`, `103071`. Controlla cambi di BPM, metro, durata, note selezionate, estensione vocale, modalità facilitata, passo dopo passo, ripresa, ripetizione, taglio di battute e orchestra, dove applicabili. Un campione di semi non dimostra compatibilità universale: formula la condizione da verificare all’avvio.
- Confronta griglia e audio sull’orologio audio effettivo: conteggio, primo attacco, levare, eventi intermedi, fine, code, latenza di decodifica, eventuale ritardo MP3 e deriva. In 6/8 distingui ottavi e pulsazioni di semiminima puntata. Non contare le code come battute. Non presumere che alterare la velocità conservi l’intonazione.
- Per ciascun candidato specifica una strategia: unico mix, versioni per tempo o tonalità, mix senza la parte dell’allievo, sezioni sincronizzate, base adattiva o silenzio. Descrivi cosa succede se il file manca, la configurazione cambia o l’utente chiede di ripartire. Evita la sovrapposizione con la base corrente.
- Per voce e percussioni al microfono prevedi tre prove: **base sola**, **allievo solo**, **base e allievo**. Confronta cuffie e altoparlanti, inclusa la LIM. Registra falsi positivi, attacchi persi, errori d’ottava, intonazione, latenza e rispetto delle pause. Il solo MP3 non deve produrre punti. Se mancano dispositivi o prove umane, indica «da verificare» e proponi una modalità prudente.
- A parità di input simulato confronta bersagli, finestre, punteggi e progressi con e senza base. Mantieni accessibili volume, disattivazione, modalità visiva, stimoli ridotti e uso offline. Nessun comando ludico aggiuntivo obbligatorio. Nessuna valutazione delle preferenze musicali.
- Verifica diritti, crediti e destinazione d’uso. Se serve un nuovo mix, indica le tracce da escludere in Ableton e i possibili strumenti Komplete. Non proporre la distribuzione di campioni o stem isolati privi di permesso. Distingui autorizzazione alla pubblicazione e idoneità didattica.

## 5. Consegna un elenco decisionale verificabile

Assegna a ogni configurazione **una sola classe principale**:

- **A · MP3 esistente compatibile** — identifica il file e la configurazione verificata. Indica separatamente se è già collegato al gioco.
- **B · Serve un nuovo mix** — esercizio a forma fissa; specifica la base mancante.
- **C · Compatibilità condizionata** — servono vincoli, varianti, segmenti o una modalità dedicata. Scrivi la condizione precisa e la soluzione di riserva.
- **D · Solo ascolto o riascolto** — la base durante la risposta comprometterebbe il compito; indica il momento sicuro.
- **E · Accompagnamento dinamico o silenzio** — la parte dipende in tempo reale dall’allievo o non esiste un uso utile del mix fisso.

Se le evidenze non bastano, usa **«da verificare»** anziché forzare una classe. Per ogni riga separa esito **strumentale**, **vocale**, **con microfono valutato** e **senza valutazione**; usa «non pertinente» dove necessario. Distingui sempre misure, deduzioni e prove mancanti.

Produci in `docs/game-evolution/`:

1. **`25-audit-basi-mp3.md`** — apri con «Dove posso già suonare?» e «Dove posso già cantare?». Elenca ID, titoli, percorso nell’app, impostazioni e file esatti. Se una lista è vuota, dichiaralo. Riporta totali per classe, separando i 600 livelli dalle 88 lezioni e dalle ulteriori attività. Non sommare varianti come esercizi distinti.
2. **`25-esercizi-mp3.csv`** — una riga di riferimento per ciascuno dei 600 livelli e degli 88 ID; aggiungi righe marcate per varianti, ruoli e altri percorsi. Campi minimi: categoria, ID, livello, titolo, configurazione, azione dell’allievo, classe, modalità valutabile, MP3, BPM, metro, tonalità, battute, parte da omettere, vincoli, rischio, alternativa, evidenza, test mancante e priorità. Verifica automaticamente omissioni e duplicazioni.
3. **`25-inventario-mp3.csv`** — una riga per file musicale, ruolo attuale, proprietà accertate, esercizi compatibili, incompatibilità e stato dei diritti.
4. **`25-piloti-mp3.md`** — ordina i candidati per valore didattico, riuso, rischio e lavoro richiesto. Scegli un pilota ritmico, uno melodico e uno vocale, se sostenuti dai dati. Per ciascuno consegna una scheda con battute, accordi, entrate, parte dell’allievo, silenzi, mix da preparare, prova in classe e criterio di accettazione. Se manca un candidato sicuro, specifica la prova che permetterebbe di decidere.

Concludi con i comandi e i controlli realmente eseguiti, i limiti dell’analisi e una lista prioritaria delle basi da produrre in Ableton. **Fermati alla diagnosi: non iniziare l’implementazione.**
