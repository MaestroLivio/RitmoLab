# Protocollo ripetibile

## Biblioteca e Laboratorio · biblioteca.html

[Script](report/biblioteca.mjs), Chrome sulla porta 5255. [Biblioteca](schermate/biblioteca-proposta.jpg) e [copia di Fra Martino](schermate/laboratorio-proposta.jpg). La grafica di copertina segue le altezze degli otto primi suoni, con spaziatura illustrativa. Nell’editor la larghezza rappresenta la durata e le linee verticali la pulsazione. Lo scorrimento orizzontale è limitato alla melodia. La modalità avanzata espone alterazioni, divisione in parti uguali e fusione di note uguali senza perdere sillabe.

Lo script confronta il numero degli eventi, la durata totale in sedicesimi e le frequenze e gli istanti relativi programmati sul clock audio con `repertoire.js`: 12 brani, 58 frasi, 523 attacchi. In 6/8 il numero di BPM indica la semiminima puntata. Controlli mirati: Si♭ nella terza frase di Wish e Do finale di Hei con un unico attacco attraverso la stanghetta. La prova verifica i dati inviati al motore, senza ascolto acustico.

Fra Martino: primo Do sostituito da Mi, divisione, unione, annullamento, salvataggio e ricarica. Confronto: otto eventi nell’originale, nove nella copia. Verificato messaggio d’errore a scrittura negata. Nessun overflow del documento nelle viste provate a 320, 375, 768, 1280 e 1920 px. Una copia locale per canto, chiave `ritmolab.prototipo.melodia.v1.<id>`. Nessuna scrittura negli archivi della release. Mancano ancora verifica percettiva, armonizzazione e migrazione delle varianti verso progetti multitraccia.

## Piazza e regia · piazza.html

[Script di prova](report/piazza.mjs) sulla porta 5255, stesso ambiente di piloti.mjs. Verificata larghezza di mappa, elenco, regia e contenitore di Salta a 320, 375, 768, 1280 e 1920 px. [Cattura del prototipo](schermate/piazza-proposta.jpg) separata dalle 57 schermate della release.

Chrome: aperti i cinque giochi, controllati i totali dei sei modelli; nel piano da 30 minuti aggiunto, spostato e rimosso un passo. Impostati 90 BPM e «A suona, B ascolta» su M1, salvato e avanzato fino al terzo passo. Ricaricata la pagina e confermati attività, BPM e gruppo. Completate le consegne manuali e verificato il ritorno. Simulato errore di scrittura: avviso visibile e piano precedente conservato dopo ricarica. Restano da provare stampa fisica, funzionamento senza server con cache, leggibilità in aula e interazione su LIM reale.

## Prototipo locale · prova.html

In Chrome su macOS: aprire il file direttamente, passare tra i tre percorsi a 375×667, 768×1024, 1280×800 e 1920×1080. Nessun overflow orizzontale nei dodici casi. Sul formato grande, a 80 BPM, ascoltare il modello di Salta, poi attivare il pad a 0, 750 e 2250 ms circa: ottenuti «Inizio a tempo», «Durata giusta» e 2,0 battiti. R1 a 75 BPM: il primo tocco avvia il conteggio e termina con la domanda sul gesto. M1: corretti Do–Mi–Do–Mi e Sol–Mi–Sol–Mi nei rispettivi contesti; Do–Mi–Sol–Mi nel secondo segnala la prima nota. Ferma interrompe il modello e riabilita i comandi. Prove automatiche di interfaccia: restano da valutare suono percepito, gesto fisico, lettura a distanza e trasferimento al brano completo.

## Quattro mondi · mondi.html

Eseguire [piloti.mjs](report/piloti.mjs) come gli altri script browser, con il server locale sulla porta 5255. Prova svolta in Chrome: nessun overflow orizzontale nelle quattro viste iniziali a 320×568, 375×667, 768×1024, 1280×800 e 1920×1080. Interazioni sul formato grande:

- Eco: ascolto completo prima della risposta, Do–Mi–Sol–Do riconosciuto. La sequenza cambia con «Cambia frase».
- Voce: Mi sui tasti e segnale sintetico di 329,63 Hz tramite il rilevatore di RitmoLab. Traccia chiusa al successo e al cambio di attività. Nessun accesso al microfono fisico durante il test. La soglia di mezzo secondo e la tolleranza di 60 cent sono sperimentali.
- Postino: verificate coordinate verticali e risposte per Sol, Mi, Fa, La e Re. La prima linea dal basso corrisponde a Mi.
- Orchestra: quattro gesti automatici al cambio del segnale, quattro gruppi giusti e quattro ingressi entro la finestra. Stop confermato. Nessuna valutazione acustica dell’insieme.

Il test usa una sorgente simulata e un browser temporaneo. Per il collaudo umano verificare anche rifiuto del permesso, registri differenti, rumore, touch, scansione, leggibilità sul posto e latenza audio. Evitare di confrontare direttamente i risultati vocali con le risposte ai tasti.

## Applicazione 1.22.0

Base cfcefa7. Dalla radice: `npm test` (75 superati, nessuno saltato, avviso localStorage del processo di prova). `src/tests/paths.test.js` genera due volte 600 configurazioni × 10 seed e controlla durate, bersagli, ripetibilità e battute; controlla inoltre cinque attività per battuta e prove di concerto. Eseguito anche `checkWrittenExercise` sul modello delle 15 lezioni build/compose: 15 accettate. Questa è autoconsistenza.

Per rigenerare in una copia: `node docs/ritmolab-evolution/report/analisi.mjs` e `node docs/ritmolab-evolution/report/piano.mjs` sovrascrivono gli elaborati derivati. Per il browser avviare `npm run dev -- --port 5255 --strictPort`; copiare check.mjs, more.mjs e livelli.mjs in una cartella temporanea con Playwright e Chrome installati. Eseguire i tre script da radice tramite percorso assoluto, salvando stdout rispettivamente come evo-capture.csv, ritmo-88.txt e livelli.csv. Le schermate vengono riscritte. Contesto nuovo ad ogni script. Il primo non trova il Mixer per aria-label, il secondo lo apre con `.mix-head button`. Studio.jpg mostra l’attesa, studio-pronto.jpg la vista caricata.

Prova aperta|Preparazione|Esito e arresto
---|---|---
Regressione dati|copia sintetica più archivio autorizzato; profili 1/2/30 con progetto omonimo|salvataggio, chiusura, quota esaurita, aggiornamento interrotto e ripristino; bloccare se manca un solo elemento
Musica|due revisori, [lista](report/ascolto.csv), cuffie e casse|confronto tema/parti/tutti, registrare disaccordi e non applicare correzioni automatiche
Input|touch, mouse, tastiera, scansione, MIDI melodico e percussivo, pedale, microfono facoltativo|ripetere nota, accordo, durata, silenzio e pausa; nessuna nota sospesa o penalità per assenza di segnale
Classe|consenso della scuola e famiglie, assenso, nessun audio conservato per impostazione iniziale|prima e quinta, ordine A/B invertito, osservare primo gesto, richieste d’aiuto e ripresa a distanza; interrompere su disagio
Distribuzione|Windows, macOS, Android, web, dispositivi scolastici|matrice offline, accessibilità, carico e aggiornamento; allegare versione, dispositivo, esito e anomalia

Scheda di campo: data / dispositivo / attività / variante / BPM / input / aiuti / riuscita con modello / riuscita autonoma / ripresa a sette giorni / note anonime. Nessun dato sensibile nel repository.
