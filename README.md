# RitmoLab · Laboratorio musicale

Dal menu apri **Il segreto dello spartito**. [Lezione di 15 minuti](docs/notation-journey/20-manuale-insegnante.md) · [Catalogo dei 50 giochi](docs/notation-journey/06-progettazione-50-giochi.md) · [Verifiche e limiti](docs/notation-journey/19-checklist.md).

**1.26.0 · [Apri sul web](https://maestrolivio.github.io/RitmoLab/) · [Versione ufficiale](https://github.com/MaestroLivio/RitmoLab/releases/tag/v1.26.0) · [Guida a regia e laboratori](docs/IMPARA.md#regia-docente)**. Prima di aggiornare conserva copie locali dei lavori. Le prove in classe e su dispositivi scolastici sono ancora in corso.

[Ensemble: guida all’ascolto](docs/game-evolution/29-ensemble.md) · 94 mix aggiornati con percussioni acustiche, archi, chitarra nylon, organo, vibrafono e trombe.

Da **Piazza → Palestra e lezioni → Valle delle voci** prova [i quattro ritmi latini](docs/game-evolution/28-ritmi-latini.md) nei primi tre livelli di Vola con la voce e Il karaoke delle stelle.

**[Anteprima dei prototipi didattici](https://maestrolivio.github.io/RitmoLab/docs/ritmolab-evolution/piazza.html)** · [Biblioteca e Laboratorio](https://maestrolivio.github.io/RitmoLab/docs/ritmolab-evolution/biblioteca.html) · [Piano di evoluzione](docs/ritmolab-evolution/00-stato-progetto.md). Le anteprime online sono separate dall’app stabile e conservano le prove nel browser con chiavi dedicate.

**[Dal primo ascolto al concerto · guida pratica](docs/IMPARA.md#dal-primo-ascolto-al-concerto)** — scegli una frase del repertorio, allenala nei cinque mondi, scrivi una risposta nel Laboratorio e prova le singole parti del concerto. Il profilo 1 conserva gli archivi comuni delle versioni precedenti.

RitmoLab è un'app desktop offline per la scuola primaria. Riunisce un editor di partiture, la body percussion, lo strumentario Orff e la solmisazione Kodály in **88 livelli**: 48 ritmici e 40 melodici.

> [!WARNING]
> **RitmoLab è in fase di sviluppo iniziale.** Funzioni, contenuti e interfaccia possono cambiare senza preavviso e presentare errori. Il software viene distribuito così com'è, senza garanzie: scaricalo e usalo a tuo rischio. Prima di usarlo in classe, provalo e verifica che si comporti come ti aspetti; conserva una copia dei progressi esportati in JSON, perché i dati salvati sul dispositivo potrebbero andare persi durante un aggiornamento.

## Scarica e installa

La [release corrente](https://github.com/MaestroLivio/RitmoLab/releases/latest) contiene gli installer per **Windows 10/11 x64**, **macOS 12 o successivo su Apple Silicon** e **Android**, oltre alle note di versione. Le versioni Intel, Linux, ChromeOS, portable e HTML non sono più prodotte. Le vecchie release restano consultabili.

Gli installer includono l'app, i campioni e i caratteri musicali. Per installare, lavorare e riprodurre i suoni non serve Internet. Il controllo degli aggiornamenti usa GitHub quando è disponibile una connessione. Consulta le [istruzioni di installazione](installers/LEGGIMI.txt) per gli eventuali avvisi del sistema.

## Menu principale

All’avvio RitmoLab mostra il **Menu principale** e non avvia nessun esercizio. Da qui scegli:

- **Impara → Palestra musicale** per seguire le 88 missioni di Ritmo e Melodia in 13 capitoli o esplorare i 30 giochi nei cinque mondi. Prima delle attività con microfono puoi regolare gain e soglia del rumore e calibrare l’aula; nelle percussioni puoi assegnare una nota MIDI a ogni gesto o strumento. Vedi il [manuale della palestra e lo stato delle verifiche](docs/IMPARA.md).
- **Brani completi → Concerto** per cantare e suonare con testo e partitura sincronizzati. A schermo intero puoi scegliere pentagrammi o blocchi e simboli, regolare il testo e silenziare i singoli strumenti. **Laboratorio libero** per comporre.
- **Arrangiamento e difficoltà** si salvano per brano e valgono anche per le lezioni. Accompagnamento e seconda voce hanno livelli indipendenti. Base conserva le parti originali. Intermedio suddivide il primo colpo di ogni battuta e allinea gli attacchi delle due voci. Avanzato alterna i gesti e introduce un controcanto ritmicamente indipendente. I blocchi melodici usano sempre i colori delle note scelti nelle impostazioni.
- **Concerto → Personalizza concerto**: seleziona una sezione, spostala o ripetila (massimo 24 sezioni). Nella griglia ogni spunta abilita la parte scritta per quella battuta, comprese le sue pause naturali. Ogni ripetizione si modifica separatamente. «Salva sul computer» scarica un file JSON con forma, ingressi, livelli, arrangiamento e tempo. Per riaprirlo scegli lo stesso brano e premi «Apri concerto». I volumi del mixer restano preferenze del dispositivo.
- **Mixer → Registra performance**: scegli se includere il microfono, avvia la registrazione e suona. Trascina il mixer dalla maniglia o riducilo. Premi **■ REC** per aggiungere una traccia mono per strumento udibile e una per il microfono, se attivo, alla fine del progetto nello Studio audio. Il volume generale regola solo l’ascolto. Usa le cuffie con il microfono. La registrazione si salva automaticamente a 10 minuti o 128 MiB di campioni; terminala prima di chiudere l’app.
- **Studio audio** per registrare più tracce e montare un mix.
- **Strumentario**, **Progressi e distintivi** e **Impostazioni** dagli strumenti in fondo alla pagina.

Le missioni avanzate possono essere aperte anche se hanno ancora il lucchetto: compare un avviso, ma puoi svolgere l’attività e completarla. Stelle, risultati e sblocco della lezione successiva vengono registrati normalmente. Il pulsante **Menu principale** in alto riporta sempre alla scelta iniziale.

## Scrivi e ascolta una partitura

1. Apri **Laboratorio libero → Strumenti avanzati**. Scegli ritmo o melodia; per la melodia puoi usare il pentagramma, il bigramma, il trigramma o il doppio rigo.
2. Scegli **Blocchi** per lavorare con le durate proporzionali oppure **Notazione** per modificare il rigo con figure convenzionali. Usa il menu del metro per cambiare tra 2/4, 3/4, 4/4 e 6/8.
3. Scegli una nota o una pausa nella tavolozza e fai clic sul rigo. Seleziona una figura già inserita per cambiarne la durata o l'alterazione. Nel laboratorio puoi usare anche il punto di valore; i valori inferiori al sedicesimo non sono previsti.
4. Trascina per spostare la figura. Da tastiera: **Tab** porta al rigo, **frecce** spostano il cursore, **Invio** inserisce, **Maiusc + frecce** sposta la figura selezionata e **Canc** la elimina. Le frecce sopra l'editor annullano e ripristinano; dal rigo funzionano anche **Ctrl/⌘+Z** e **Ctrl/⌘+Maiusc+Z**.
5. Premi **Ascolta**. Le crome e semicrome consecutive si raggruppano per pulsazione; le note che oltrepassano una battuta sono mostrate con una legatura. Il rigo doppio permette di inserire e riprodurre due voci. Nel laboratorio **I miei brani** salva e richiama il lavoro.

La partitura si adatta alla larghezza della finestra. Usa le frecce o il menu **Battute** per cambiare pagina: durante l’ascolto, la pagina segue automaticamente la musica. Nelle finestre basse, il doppio rigo mostra una voce alla volta in modalità **Auto**; con **Voci** puoi scegliere quale mostrare oppure visualizzarle entrambe. La riproduzione non cambia.

L’interfaccia si adatta da 540×420 fino a schermi 1920×1080. Con la finestra bassa, i comandi secondari si raccolgono sotto **Strumenti** e **Verifica**; l’elenco dei livelli si organizza per aree e le finestre di dialogo restano interamente raggiungibili. Le tre dimensioni del testo in **Impostazioni** usano il ridimensionamento del sistema: a 130% note, righi e comandi crescono insieme senza tagliare contenuti.

L'editor è pensato per lo studio: non sostituisce un programma di impaginazione professionale e non esporta MusicXML, MIDI o PDF.

## Esercitati

Nelle missioni puoi **ascoltare la tua parte**, **provare** senza punteggio e **suonare a tempo**. Apri **Velocità e battute di prova** per rallentare esempio ed esecuzione o studiare un passaggio senza cambiare i progressi. Nelle missioni melodiche puoi passare dalla tastiera cromatica allo xilofono prima o durante l’esecuzione, oppure cantare con il microfono: la prima nota viene riconosciuta anche se stai già cantando durante il conteggio e le note ripetute sono accreditate anche in legato. Nelle missioni ritmiche puoi scegliere **Microfono (Percussione)**, attivarlo e calibrare la soglia di attacco prima del via: il riconoscimento distingue la famiglia del colpo (basso, medio, acuto) e verifica il gesto richiesto. In **Impostazioni → Strumento a schermo e colori delle note** puoi personalizzare il colore da Do a Si e decidere se usarlo anche sul rigo. Nelle missioni con più gesti, la barra spaziatrice permette di esercitare la pulsazione; per verificare anche i gesti usa i pad indicati oppure il microfono calibrato.

Nella presentazione della lezione trovi la partitura del brano sopra la parte da eseguire. La vista **Automatica** mostra una battuta alla volta su schermo stretto e tutto il brano a scorrimento quando c’è spazio; puoi anche scegliere la vista manualmente. I segni di dinamica sono accanto alla partitura. Durante l’esecuzione il rigo dell’esercizio scorre sempre, anche con *Riduci movimento* attivo sul dispositivo.

### Dispositivi audio, MIDI e registrazione

In **Impostazioni → Dispositivi audio e MIDI** scegli microfono, uscita audio, ingresso e uscita MIDI. Puoi impostare la modalità di latenza, attivare il monitoraggio in cuffia e correggere un ritardo fisso in millisecondi. Le scelte valgono per gli esercizi, le registrazioni rapide e lo Studio audio. I nomi dei dispositivi compaiono solo dopo aver concesso il permesso a microfono e altoparlanti; se colleghi una periferica dopo l’avvio, riapri la scheda per aggiornare l’elenco.

La tastiera MIDI suona anche nel menu. Scegli il timbro in **Impostazioni → Strumento della tastiera MIDI**. La PWA richiede un browser con Web MIDI e può richiedere un primo tocco per attivare l’audio.

Nel **Laboratorio libero**, imposta tempo e numero di battute da **Strumenti avanzati**, poi premi **Registra MIDI** e aspetta il conteggio. La registrazione si aggiunge alla partitura e mantiene il tempo suonato. Se vuoi allinearla alla griglia, scegli quarti, ottavi o sedicesimi e premi **Quantizza**. Puoi tornare al tempo originale con **Annulla**.

### Studio audio multitraccia

Scegli una traccia e premi **Prepara registrazione**. Chiedi il permesso a chi è presente. **Avvia registrazione** apre il microfono; **Ferma e salva** conclude la presa. Se compare un errore, scarica la copia WAV prima di ricaricare. **Montaggio avanzato** apre la linea del tempo e l’esportazione.

Lo **Studio audio** si apre dal menu principale o dall’intestazione. Crea più tracce, assegna a ciascuna ingresso e uscita, regola volume e pan e registra con il conteggio. Durante l’overdub senti le tracce già incise; puoi disattivare il monitoraggio per evitare il rientro del microfono.

- **Editing:** trascina i clip sulla timeline, taglia inizio e fine, applica dissolvenze in ingresso e uscita, dividi al cursore, duplica ed elimina. Le modifiche si annullano e ripristinano; i clip non si sovrappongono sulla stessa traccia.
- **Effetti:** ogni traccia ha una catena di equalizzatore, compressore, delay, riverbero, distorsione, chorus e limiter, con parametri regolabili e bypass.
- **Progetti:** salva e riapri i progetti sul dispositivo (IndexedDB). Le registrazioni rapide già presenti possono essere importate come tracce.
- **Esportazione:** crea il mix stereo WAV oppure esporta le singole tracce (stem) per continuare il lavoro altrove. L’importazione di stem consente di riaprire un mix in un secondo momento.

**Plug-in e ASIO:** la versione web, PWA ed Electron non carica plug-in VST3 o Audio Unit e non usa ASIO. Servirebbe un host audio nativo separato con accesso diretto ai driver; l’app non finge di supportarlo. Su Windows usa WASAPI, su macOS Core Audio. Per il montaggio avanzato usa gli effetti incorporati e gli stem WAV.

- **Esegui il ritmo:** usa il tasto spazio oppure i tasti e i pulsanti delle singole percussioni. Per la melodia usa i tasti sullo schermo, la tastiera del computer, una periferica MIDI USB o la modalità **Canto**. I livelli con alterazioni offrono anche i controlli ♮, ♯ e ♭.
- **Leggi e canta:** durante l'esecuzione accordi e testo scorrono sulla stessa linea delle note. L'accordo attuale resta in evidenza mentre i successivi arrivano in anticipo; il testo mostra parole intere e sottolinea a tempo la sillaba da cantare.
- **Conta e suona:** il metronomo dà una battuta di preparazione. Il primo numero compare al primo clic, e il brano entra subito dopo l'ultimo. In 6/8 si contano due pulsazioni da tre crome, mentre i BPM continuano a riferirsi alla semiminima.
- **Accompagnamento MIDI:** la base usa batteria campionata negli esercizi ritmici e basso e pianoforte negli esercizi melodici, senza richiedere una periferica esterna. Disattivala nella scheda prima di iniziare: il metronomo rimane attivo. In modalità **Canto**, usa le cuffie per limitare il rientro dell'audio nel microfono.
- **Dettato:** ascolta la battuta di preparazione e il brano, poi scegli la risposta. Puoi riascoltare o interrompere quando vuoi. La base non viene sovrapposta al dettato.
- **Risultati:** il giudizio indica precisione, anticipo o ritardo; la tolleranza è configurabile in **Impostazioni**. Se il sistema richiede movimento ridotto, l'esercizio mostra la figura in arrivo senza scorrimento continuo.

In **Apprendimento → Strumenti Docente** puoi sbloccare i livelli per una dimostrazione, importare o esportare i progressi in JSON e azzerare il profilo. Le missioni bloccate si possono comunque aprire con un avviso; il completamento resta valido.

### Area strumentario

Dal pulsante **Strumentario** in alto a destra si apre un'area per suonare liberamente, anche offline. Contiene:

- **Nove pad** per le percussioni del corpo (Mani, Dita, Petto, Cosce, Piedi) e dello strumentario Orff (Legnetti, Tamburello, Triangolo, Piatti), attivabili anche da tastiera con Z X C V B e N M , .
- Uno **strumento melodico** libero, scegliendo tra **Xilofono** e **Tastiera** (tasti bianchi A S D F G H J K, tasti neri con la tastiera a schermo). La scelta resta salvata nel browser.
- Un **metronomo** da 40 a 208 BPM, con pulsanti per avviare e fermare, regolare il tempo di 4 BPM e scegliere la **frazione del tempo** tra 2/4, 3/4, 4/4 e 6/8. I pallini del battito seguono la frazione scelta e il primo battito resta accentato; la frazione e il BPM restano salvati nel browser.

## Brani completi

La sezione **Brani completi** raccoglie dodici canti in versioni per l’insieme con semiminime, minime e semibrevi. Le lezioni dei percorsi individuali conservano la progressione ritmica originale.

Ogni canto ha un accompagnamento riconoscibile. Il ritmo resta stabile tra le strofe: cambiano i gruppi che suonano. In *Jingle Bells* il ritornello ha un ritmo proprio.

Il percorso di *Twinkle, Twinkle, Little Star* comprende 14 lezioni e un concerto di 65 battute. Su due battute il piede apre la frase e le mani la chiudono; legnetti e triangolo rispondono nel mezzo. Dopo la prima strofa con voce e corpo entrano Orff e xilofono. Segue una strofa strumentale, poi il tutti con il secondo coro su Do alto, Si e Sol. La coda riprende la prima strofa più piano.

La scheda **Gli altri 11 canti** raccoglie *Rain, Rain, Go Away*, *Hot Cross Buns*, *Fra Martino*, *Row, Row, Row Your Boat*, *Cai, cai, balão*, *Na Bahia tem*, *Epo i tai tai e*, *Hei tama tū tama*, *Peixe Vivo*, *We Wish You a Merry Christmas* e *Jingle Bells*. Ogni canto ha la partitura completa (melodia, accordi e una seconda voce di armonia) e nove lezioni: ascolto e forma, parole in ritmo, ostinato di body percussion, melodia allo xilofono, seconda voce, prima strofa, seconda strofa con variazione, ritmo e armonia, concerto finale. Le parti usano gli stessi strumenti dei livelli e le stelle restano salvate in `ritmolab_pieces_progress_v1`.

## Suoni e licenze

L'app riproduce **39 campioni locali** ricavati dalla banca FluidR3 GM: xilofono, glockenspiel, flauto dolce, pianoforte, basso, percussioni e metronomo. Non usa oscillatori o rumore generato per i timbri. Mani usa un campione di battito di mani; Petto, Cosce, Piedi e Dita sono rappresentati da campioni percussivi analoghi, non da registrazioni di quei gesti. Il font musicale Bravura è incluso.

- RitmoLab: [CC BY 4.0](LICENSE), attribuzione a [MaestroLivio](https://github.com/MaestroLivio).
- Campioni FluidR3 GM: [licenza MIT e attribuzione](public/samples/LICENSE.txt).
- Bravura: [SIL Open Font License 1.1](public/fonts/OFL-Bravura.txt).

Su Windows e macOS, **Impostazioni → Verifica aggiornamenti** ripete il controllo automatico dell’avvio. Dopo la conferma, RitmoLab scarica e verifica l’installer. Su Windows segui la procedura guidata; su macOS trascina RitmoLab in Applicazioni e conferma la sostituzione.

## Sviluppo e release

Usa Node.js 22 LTS:

```bash
npm ci
npm test
npm run dev
npm run electron:dev
npm run build
```

Su una macchina del sistema di destinazione, `npm run electron:build -- macos` crea il DMG Apple Silicon, mentre `npm run electron:build -- windows` crea l'installer NSIS x64. I file finiscono rispettivamente in `installers/macOS/` e `installers/Windows/`.

Per pubblicare una nuova versione, aggiorna la versione in `package.json`, nel lockfile, in `public/sw.js` e in `android/app/build.gradle`, porta le modifiche su `main` e avvia **Actions → Release RitmoLab → Run workflow**. Il workflow esegue i test, crea DMG macOS, installer Windows e APK Android e pubblica soltanto gli artefatti verificati. L’opzione `prerelease` è attiva per impostazione iniziale. Per promuovere un’anteprima già pubblicata, modifica la release esistente dopo il collaudo, mantenendo lo stesso tag e gli stessi file.

`src/engine/Transport.js` gestisce tempo, metro e armonizzazione; `AudioEngine.js` carica e programma i campioni. La visualizzazione convenzionale è in `src/components/ScoreEngraving.jsx`. Per rigenerare i soli campioni dal soundfont originale, vedi [`scripts/render-samples.py`](scripts/render-samples.py).
