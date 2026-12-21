# Protocollo ripetibile

## App · regia e distribuzione F12–F16

`npm test` (113 test), `npm run build`, `npm run preview -- --port 5173 --strictPort`. Nella cartella di prova con Playwright avviare `node --input-type=module < "/percorso/RitmoLab/docs/ritmolab-evolution/report/regia.mjs"` ([script](report/regia.mjs)). Per una copia pubblicata anteporre `RITMO_URL=https://maestrolivio.github.io/RitmoLab/`. Usare un contesto browser nuovo. I test su porta 5255 usano invece il server di sviluppo.

Verificati sei modelli, duplicazione e spostamento dei passi, ripristino, esportazione e importazione, disconnessione della rete e ricarica con service worker. Con `Vary: Origin`, i moduli richiesti dalla pagina potevano non corrispondere alla versione precache. La correzione limita il riuso alle risorse statiche locali e tiene l’indice delle anteprime fuori dalla cache della pagina principale. Dopo il riavvio: quattro gruppi, pausa, ripresa e confronto dei progressi; cambio dei profili 1, 2 e 30. Cinque formati: da 1920 × 1080 al 100% a 320 × 640 con carattere al 200%. La prova di ingombro della regia non equivale a una verifica WCAG completa.

`paths.test.js` controlla la costruzione delle prove di 70 missioni, 30 giochi e orchestra, i due passi manuali, la convalida dei file, l’errore di quota simulato, il confronto fra tentativi e 600 coppie guidate. `scripts/installers/smoke.mjs --browser` su Chrome controlla anche il banco suoni, il font, l’editor, il conto e l’interruzione. I risultati dei pacchetti sono visibili nelle [esecuzioni di rilascio](https://github.com/MaestroLivio/RitmoLab/actions/workflows/release.yml).

## App · teatro F11

`npm test`: 109 prove superate. In `paths.test.js` ricostruire 521 partenze nelle 12 forme estese originali, comprese le strofe facoltative di Wish. Confrontare fine dei suoni, posizioni, mixer e numerazione. Controllare anche tempi frazionari MIDI, accordo già iniziato e 1.693 posizioni locali delle 113 attività sui brani. Una nota già iniziata viene fatta risuonare per la durata residua nella ripresa audio; la prova valutata della singola battuta esclude quell’attacco. Le copertine rappresentano le prime otto altezze a intervalli grafici regolari, senza indicare le durate.

Server di sviluppo sulla porta 5255. Da una cartella con Playwright eseguire `node --input-type=module < "/percorso/RitmoLab/docs/ritmolab-evolution/report/teatro.mjs"` ([script](report/teatro.mjs)). Chrome a 375 × 720: aprire i 12 concerti, controllare la guida e interrompere Twinkle e Row nel conteggio. In Fra Martino ripartire dalla battuta 17 (prima della seconda strofa), fermare alla seconda pulsazione, cambiare zoom e notazione. Seguire il testo della voce 2, verificare il preavviso e concludere dalla decima battuta del canone. Tornare all’arrangiamento, duplicare la strofa e togliere la melodia alla battuta 9. Ripetere il cambio e verificare posizione e valore salvato. Il segnalibro resta in memoria nel mixer finché si conserva lo stesso arrangiamento. L’elenco delle parti scritte comprende i righi silenziati dal mixer.

Anche `spirale.mjs` superato. Build riuscita con avviso di dimensione (925,89 kB). Le prove tecniche non certificano la resa armonica o l’efficacia dei segnali per una classe.

## App · creazione F10

Con il server di sviluppo sulla porta 5255 eseguire [creazione.mjs](report/creazione.mjs) da una cartella con Playwright: `node --input-type=module < "/percorso/RitmoLab/docs/ritmolab-evolution/report/creazione.mjs"`. Usare Chrome. Il profilo temporaneo usa un microfono simulato. Il test intercetta il salvataggio del buffer una sola volta nel modulo di sviluppo, senza riempire il disco.

Esito a 375 × 720: inserimento, spostamento e annullamento, cinque cambi completi di vista con confronto della figura; triangolo e due tasti con rilasci separati. Prepara e R non richiedono il microfono. Provati rifiuto, annullamento nel conteggio avanzato senza clip, ripresa in vista essenziale, arresto della sorgente, errore di scrittura, download WAV e nuovo salvataggio senza registrare di nuovo. Confrontati nomi, livelli e durate visibili dopo cinque cambi e riapertura; avviati riascolto ed export del mix. `npm test`: 105 superati. Build riuscita con avviso sul modulo principale (921 kB).

La registrazione recuperabile rimane in memoria finché la pagina resta aperta. Scaricare la copia prima di ricaricare. Il test non certifica la qualità del WAV, l’esaurimento reale dello spazio, la latenza, le legature o il comportamento dei dispositivi fisici.

## App · lezioni F9

`npm test`: 105 prove superate. In `paths.test.js` ricostruire gli attacchi originali una battuta alla volta, per ciascuna voce delle 70 missioni esecutive. Sono 394 partenze con almeno un attacco. Verificare anche la durata dei passaggi richiesti da una, due o quattro battute, limitati alla fine del brano. Nei canoni M28–M30 la seconda voce comincia alla battuta 3. La missione intera conserva l’attesa. La prova isolata non attribuisce stelle. Il confronto nella palestra riporta la correttezza precedente soltanto a parità di passaggio, voce, scelta di isolamento, BPM finale, notazione iniziale, modalità e disponibilità del microfono. Non misura l’autonomia.

Avviare il server sulla porta 5255. Eseguire [lezioni.mjs](report/lezioni.mjs) nella cartella Chrome con Playwright. A 375 × 720 apre le 88 missioni, controlla gli ingombri principali e prova in M40 la sostituzione di una tessera, Annulla, Ripristina, cambio voce e ritorno dopo M39. In M32 verifica una risposta errata, corregge la battuta 4 preservando l’attacco successivo e avvia l’ascolto della seconda voce. In M28 conclude due prove senza rispondere e confronta le chiavi dei progressi prima e dopo. Anche [spirale.mjs](report/spirale.mjs) è riuscito. Build riuscita con avviso di dimensione del modulo principale (914,33 kB).

La palestra comprende 11 ricostruzioni, tre dettati a scelta e quattro composizioni. Le 15 attività con tessere conservano in memoria una bozza per profilo e missione e fino a 256 passaggi di annullamento. La bozza si chiude alla verifica riuscita; uscire dalla palestra o ricaricare la pagina la elimina. Nessun nuovo formato persistente. Nell’ascolto della sola battuta di una composizione, un suono iniziato prima viene riprodotto per la porzione che ricade nella battuta. Per ascoltare l’attacco originale usare «La mia musica».

## App · Festival

Con server sulla porta 5255 eseguire [festival.mjs](report/festival.mjs) nella cartella Chrome con Playwright. Prova a 375 × 720, 2/4, 140 pulsazioni al minuto, Allenamento. Controlla il cambio di ruolo della Band, il canto prima della lettura nell’Avventura, i preavvisi del Maestro e lo spostamento del Tamburo in testa al Concerto. Attende lo stop finale, riavvia la stessa scaletta e confronta la chiave locale della palestra. Il gesto collettivo non assegna punti e va osservato in presenza. La modalità Orchestra a quattro corsie rimane separata.

`npm test`: 101 prove superate, incluse le minime in 2/4 a cavallo tra le due battute del motivo. Controllo aggiuntivo: generare Avventura ai livelli 1–20 con seed 1–19, `voiceFirst` vero e falso e metri 2/4, 3/4, 4/4 e 6/8. Confrontare i primi due `midi` di `high` con i primi due `target` non in pausa di `staff` e `fly`: 3.040 combinazioni senza differenze dopo la correzione. Con un limite d’intervallo personalizzato prevale il vincolo imposto dal docente. `npm run build` riuscita, modulo principale 906,94 kB con avviso di dimensione.

Nella Band si mantengono le stesse note e gli stessi tasti. Quando il bambino suona il basso, viene tolto il raddoppio grave automatico e si mette in evidenza l’accompagnamento superiore. Il confronto riguarda i timbri sintetizzati; non certifica la percezione del ruolo da parte dei bambini.

## App · ripasso e meccaniche

`npm test` include `src/tests/rehearsal.test.js`: 98 prove superate. Il test parametrico isola l’ultima battuta con errore simulato in ciascuna delle 600 configurazioni. Controlla che la copia non contenga risultati, dati delle postazioni o campioni vocali. Nell’app si propone la prima battuta problematica, altrimenti l’ultima con risposta prevista. Se preceduta dal modello si conserva anche la battuta di ascolto. Il ripasso non si applica a missioni, squadre, postazioni o orchestra di classe.

Con server sulla porta 5255 eseguire [ripasso.mjs](report/ripasso.mjs) nella cartella di prova Chrome. A 375 px lo script conclude partite abbreviate in Avventura, aziona gli ascolti e conclude il ripasso senza rispondere. Confronta le chiavi locali di palestra, progressi e stelle prima e dopo per Gemelli, Coro e Ponte. In Salta usa Spazio due volte sulla nota lunga e verifica un gesto misurato. Non è un test della precisione del rilascio umano. Ripetuti anche `scene.mjs` ed `estensione.mjs` con esito positivo. Build riuscita con avviso di dimensione (903,05 kB).

Per la verifica musicale: confrontare le due frasi di Gemelli per altezza, durata, timbro e volume. In Detective le note di confronto ricevono la stessa altezza e lo stesso volume nominale; gli strumenti percussivi possono avere altezza fissa e il livello percepito va ascoltato. In Coro ascoltare parte, coro e insieme. In Montagne russe il confronto riproduce gli estremi del glissato. Il microfono va riattivato volontariamente per il ripasso vocale. Con microfono percussivo il punto misura il colpo; la competenza Coordinazione esclude i gesti non distinguibili.

## App · estensione F8

Con il server sulla porta 5255, nella cartella temporanea con Playwright e Chrome eseguire [estensione.mjs](report/estensione.mjs) e poi [scene.mjs](report/scene.mjs). Le esecuzioni separate sono riuscite; una prova parallela era scaduta al clic su Gioca. Il primo script apre i 25 giochi al livello 15, controlla il menu a 320 px e alcuni ingombri a 320, 768 e 1152 px. Verifica gli avvii, non l’esecuzione completa dei livelli. La suite `npm test` ha superato 90 prove, compresi i cambi di sezione, le frazioni e il secondo gruppo di suoni nei quattro metri. `npm run build` riuscita, modulo principale 896,37 kB con avviso di dimensione.

Campioni: [Gemelli sonori](schermate/scene-twins.jpg), [Montagne russe](schermate/scene-slide.jpg), [Treno](schermate/scene-train.jpg), [Asteroidi](schermate/scene-rock.jpg), [Avventura](schermate/scene-quest.jpg). Le sequenze possono variare. Per il Treno controllare che il bordo sinistro del vagone arrivi sulla linea e che i terzi in 6/8 siano leggibili. Per le sfide miste chiedere quale gesto verrà dopo il segnale «Tra poco». Il risultato didattico richiede osservazione diretta.

## App · cinque piloti F7

Con il server sulla porta 5255 eseguire [scene.mjs](report/scene.mjs) nello stesso ambiente Chrome temporaneo usato per `spirale.mjs`. Lo script crea cinque immagini nella cartella di esecuzione. Il collaudo ha verificato l’avvio al livello 5, gli ingombri di alcuni comandi a 320, 375, 768, 1280 e 1920 px, la posizione del mixer ridotto, la pausa e il conto alla ripresa. Per Eco è stata eseguita anche una partita breve con risposta da tastiera, confronto e arresto dell’audio. La prova non misura la qualità acustica. Suite generale: 86 test superati, build riuscita con avviso di dimensione del modulo principale.

Gioco | Schermata e criterio di osservazione
---|---
Eco | [Grotta](schermate/scene-echo.jpg). I cristalli scandiscono l’ordine. La modalità ordinaria nasconde la risposta; Facilitata e Solo visuale mostrano le note. Il confronto finale usa l’ultima risposta sui tasti al ritmo del modello, mantenendo omissioni ed errori. Nessuna registrazione.
Vola | [Valle](schermate/scene-fly.jpg). Osservare la direzione e il respiro. Il silenzio rilevato interrompe la tenuta; i tasti misurano la scelta di altezza. Verificare registri e rumore con microfono reale.
Salta | [Fiume](schermate/scene-jump.jpg). Misurare separatamente attacco, tenuta e rilascio al bordo della pedana. Controllare anche Invio e Spazio sul pulsante attivo.
Postino | [Finestre](schermate/scene-post.jpg). Pronunciare la linea o lo spazio prima della consegna. Verificare l’annuncio dei pulsanti con lettore di schermo.
Orchestra | [Palco](schermate/scene-conduct.jpg). Freccia in alto nella preparazione, in basso all’ingresso. In modalità individuale confrontare gruppo, tempo e omissioni. Per l’insieme su strumenti reali serve un osservatore.

## App · incremento F1–F6

Base `0a223bd`. Eseguire `npm test` e `npm run build` dalla radice. Risultato: 81 test superati e build riuscita. L’avviso sulla dimensione del modulo principale resta aperto. I test sui turni confrontano gli istanti del clock a frequenze simulate; non misurano il rendering sul dispositivo.

Avviare `npm run dev -- --port 5255 --strictPort`. Con Chrome e Playwright in una cartella di prova, copiarvi [spirale.mjs](report/spirale.mjs) ed eseguire `node spirale.mjs`. Lo script usa un profilo temporaneo. Controlla le larghezze del menu e delle destinazioni a 320, 375, 768, 1280 e 1920 px. A 320 px completa la prova della prima battuta di M1, apre il canto Sol–Mi e conclude le due pratiche in 6/8 senza rispondere. Confronta le chiavi di progressi, palestra e stelle prima e dopo le pratiche concluse. Non simula il canto.

Altri controlli in Chrome: da una sessione nuova aprire Fra Martino, scegliere Gioca e attendere «Ascolta il modello», poi «Tocca a te». Premere Esc e riprendere con il conto. Per Hei selezionare la battuta 9: il comando di gioco è sospeso fino alla scelta di «Riparti dall’attacco», che propone 8–9.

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
