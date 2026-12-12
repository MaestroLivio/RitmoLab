# RitmoLab 1.9.6 — Diagnostica e piano di miglioramento

**12 dicembre 2026 · codice esaminato: `9251efd` · scuola primaria · documento di progetto**

**Decisione consigliata:** prima di aggiungere livelli, rendere attendibili i risultati, portare il gesto musicale nella prima schermata e fare in modo che ogni consegna descriva esattamente ciò che si sente e si suona. Il banco di prova è una lezione completa: il bambino capisce il compito, prova, riceve un'indicazione utile, riprova e trasferisce il gesto in un brano di classe.

## Indice operativo

1. [Diagnosi e misure](#1-diagnosi-e-misure)
2. [Correzioni prioritarie e prove riproducibili](#2-correzioni-prioritarie-e-prove-riproducibili)
3. [Progettazione didattica degli 88 livelli](#3-progettazione-didattica-degli-88-livelli)
4. [Arrangiamenti e schede dei 12 canti](#4-arrangiamenti-e-schede-dei-12-canti)
5. [Interfacce e accessibilità](#5-interfacce-e-accessibilità)
6. [Tre lezioni pilota](#6-tre-lezioni-pilota)
7. [Affidabilità e ottimizzazione](#7-affidabilità-e-ottimizzazione)
8. [Sequenza di lavoro e costi](#8-sequenza-di-lavoro-e-costi)
9. [Collaudo e valutazione in classe](#9-collaudo-e-valutazione-in-classe)

## 1. Diagnosi e misure

### Che cosa funziona e dove intervenire

La risorsa più preziosa è la possibilità di fare musica in modi diversi: corpo, voce, strumenti reali e virtuali, scrittura e concerto. Conservare il passaggio dai blocchi al rigo, la prova senza voto, la scelta fra tastiera e xilofono, l'alternativa senza microfono, la pratica per battute, il lavoro a classe intera e la progressione specifica di *Twinkle*. Sono funzioni già disponibili: vanno collegate e rese più visibili.

**Giudizio qualitativo sull'accessibilità cognitiva: disomogenea.** Nel laboratorio sono subito disponibili ascolto e verifica; nella prima missione bisogna invece attraversare più titoli, opzioni e materiali prima di arrivare alla prova. Chi legge lentamente, chi lavora alla LIM e chi usa la tastiera paga il costo maggiore. La criticità didattica principale è che una stella non identifica con certezza la competenza acquisita. La criticità musicale principale è la distanza tra le istruzioni generiche e le singole partiture.

| Evidenza | Risultato | Lettura operativa |
|---|---:|---|
| Curriculum effettivo dopo `repertoireLesson` | 48 R + 40 M | Analizzare i dati finali, non solo il programma scritto a monte |
| Tipi di attività | 70 esecuzioni, 11 ricostruzioni, 3 dettati a scelta, 4 composizioni | Il 79,5% delle missioni è di esecuzione. R45 è un ulteriore dettato per ricostruzione, non un quarto quiz |
| Metri delle missioni | 75 in 4/4, 13 in 2/4; zero in 3/4 e 6/8 | Il repertorio richiede anche ternario e composto: manca il ponte |
| Relazione col repertorio | 43 accompagnamenti, 25 incisi, 16 preparatori, 4 studi integrali | Dichiarare se il bambino imita il brano o gli suona sotto |
| Metro della missione diverso dal canto associato | 32 casi: 28 R e 4 M; esercizio 4/4, canto 2/4 | Possibile raggruppamento intenzionale; segnalare accenti e rapporto tra battute |
| Sequenze esecutive uguali per posizione, durata, gesto/nota e pausa | R9/R14, R25/R27, M9/M17, M10/M14 | Quattro coppie da differenziare per compito, non quattro livelli da cancellare |
| Pause esplicite nelle note bersaglio | 7 R e 7 M; prima ritmica R37 | Anticipare il silenzio come gesto senza aspettare il simbolo |
| Estremi del carico | R1: 4 attacchi; R22: 48 in 4 battute; M39: 125 in 33 | Ridurre la lunghezza della prova prima di ridurre il contenuto musicale |
| Brani completi | 1 percorso da 14 lezioni + 11 da 9 = 113 lezioni | Distinguere le 113 lezioni dai livelli e dalle versioni karaoke |
| Limiti delle partiture | Nessuna nota primaria degli 88 livelli oltre la fine; 3 attacchi Orff fuori intervallo in `hei` | Estendere i controlli a tutte le parti generate |
| Build di produzione separata | 1.982 moduli, 28,13 s; JS 582,57 kB, 174,05 gzip; CSS 116,83 kB, 21,94 gzip | Avviso dimensione JS; non è una misura del tempo di avvio in aula |

**Metodo.** Ispezione dei sorgenti e dei dati generati, confronto delle sequenze, simulazioni deterministiche del valutatore, apertura in browser locale a 816 × 714 pixel CSS, ispezione visiva di R1, navigazione in selettore, Brani, Karaoke e Laboratorio, prove da tastiera su Verifica e Registrazioni. `npm test` riuscito: script curriculum/valutatore seguito da 15 test superati su 15 nel secondo comando. Build in directory temporanea riuscita. Non sono emersi errori nella console della sessione consultata. Un test verde non garantisce validità didattica.

**Limiti.** Le verifiche quantitative coprono le collezioni indicate; le prove interattive sono a campione. Non sono stati svolti ascolti critici con ensemble, osservazioni di bambini, misure di latenza con dispositivi reali, collaudi completi di installer, microfono, MIDI, lettori di schermo o stampa fisica. Le interpretazioni, i tempi di progetto e le soglie proposte sono ipotesi da verificare. Non attribuire ai bambini difficoltà non osservate.

**Continuità con il piano precedente.** [Piano 1.5–1.6](README.md), [selezione storica](checklist.md) e [matrice accessibilità](accessibility-test-matrix.md) restano riferimenti storici. Riprendere INS-01 come test di regressione dell'ottava, A11Y-01/02 nei flussi ancora incoerenti e PED-01 con prove in classe. Dare precedenza anche a DATA-01 per il rischio concreto descritto sotto. Gli ID seguenti identificano proposte nuove, non approvazioni né modifiche già distribuite.

## 2. Correzioni prioritarie e prove riproducibili

**P0** = risultato fuorviante, materiale incoerente o rischio sui dati da correggere per primo. **P1** = ostacolo frequente alla lezione. **P2** = miglioramento da introdurre dopo il pilota. La gravità è distinta dal costo.

### P0.1 — Separare ciò che è stato misurato da ciò che è stato imparato

| Prova o riscontro | Oggi | Comportamento richiesto |
|---|---|---|
| M1: inviare Do esattamente a ciascuno dei 16 attacchi Sol–Mi | Simulazione: 16 altezze errate, 40%, 1 stella | «Hai tenuto il tempo. Ora alterna Sol e Mi». Nessuna attestazione di riconoscimento delle note |
| R32: inviare input universale a ogni attacco | Simulazione: 100%, 3 stelle senza distinguere i quattro gesti | Percorso «Solo ritmo» valido e accessibile; visualizzare «Gesti non verificati» e consentire osservazione docente |
| Avviare una sola battuta di R1 centrando l'unico attacco | Simulazione sul segmento: 100%, 3 stelle. Il ramo di pratica chiama anche `onComplete` | «Battuta 1 riuscita», poi «Unisci le battute»; nessun record di livello o di parte completa |
| Valutare una sequenza senza bersagli sonori | `finish()` restituisce 100% e 3 stelle anche con input extra | Se è un silenzio voluto, misurare il rispetto della pausa; se vuota per errore, impedire la prova e offrirne un'altra |
| Completamento con accuratezza 40 o 82 su 100 | `perfect: accuracy >= 1` può conferire «Esecuzione perfetta» | Distintivo assegnato solo alla prova completa prevista, con dato effettivamente perfetto; provare 0, 1, 40, 82, 99, 100 |
| Risultato da 80 a 99 | Il verdetto può parlare di «note perfette» | Riconoscere il progresso e indicare un elemento da riprovare, senza assoluti |

**Traccia tecnica:** `src/engine/RhythmEvaluator.js:98–144,268–331`, `src/components/RhythmTapGame.jsx:270–277,426–458,1187`, `src/App.jsx:144–157,489–500`, `src/engine/Badges.js:8–9,72–80`. Per ripetere le simulazioni: caricare `targetNotes` del livello al suo BPM, avviare il valutatore a zero, registrare un evento a ciascun `expectedBeat.timeMs` con `DO`, `null` o `clap` rispettivamente e chiamare `finish`. Per R1 passare solo la prima nota. Il conseguente sblocco è dedotto dal percorso dei callback, non da una sessione su profilo reale.

**Nuovo contratto di valutazione:**

1. All'avvio fissare obiettivo, parte, intervallo, velocità effettiva, input e aiuti. Separare `esempio`, `prova libera`, `segmento`, `missione intera`, `osservazione docente`. Solo gli ultimi due possono attestare il completamento globale; non confondere assenza di misura con errore.
2. Per ogni attacco distinguere presenza, scarto temporale con segno e correttezza dell'identità. Contare a parte omissioni, extra e suoni durante pause esplicite. Usare il numero di bersagli come denominatore per la copertura; mostrare l'intonazione sui tentativi identificabili insieme alla copertura, mai «100%» per una sola nota su sedici senza contesto.
3. Ritmo semplice: giudicare attacco e silenzio. Coordinazione: aggiungere gesto solo con pad identificabile o osservazione docente. Melodia: distinguere tempo da nota. Canto: mantenere la tolleranza d'ottava quando appropriata e indicare «segnale insufficiente» in caso di rumore. Un colpo secco non prova una tenuta di quattro tempi; una dinamica mostrata non prova che l'alunno l'abbia eseguita.
4. Prima del pilota correggere i falsi positivi certi. Poi confrontare, **senza cambiare subito le stelle**, due rubriche su prove annotate: competenza essenziale raggiunta in 3 eventi su 4 oppure in 4 su 5, applicate solo alla dimensione richiesta e su frasi sufficienti. Per 1–3 eventi usare una seconda frase o il docente. Non rendere la velocità un requisito se l'obiettivo è la discriminazione.
5. Dare sempre accesso alla ripetizione, alla dimostrazione e alla modalità adattata. Conservare risultati precedenti con versione della rubrica; non retrocedere un alunno né revocare medaglie storiche. Distinguere «svolto con la classe», «guidato» e «in autonomia».

### P0.2 — Riparare il ciclo della pratica mirata

`RhythmTapGame.jsx:161–187,358–403,438–485,683–730,979–982`: il segmento usa `effectiveBpm` per audio e valutatore, ma alcune conversioni visive usano il BPM nominale; le note sono traslate, gli accordi vengono passati interi e la dinamica è cercata sul tempo locale. Sull'intero brano il cursore di pratica influenza l'esempio ma l'esecuzione usa il BPM nominale. Il comando lento al 75% prevale sull'altro controllo. Sono divergenze di codice; l'entità percettiva va misurata.

- Un solo controllo «Velocità di prova», con scorciatoia 75%, ripristino 100% e BPM risultanti. Dichiarare separatamente il tempo obiettivo. Nessun aumento automatico non annunciato; a 100% non mostrare «aumentato del 5%».
- Costruire una sola finestra musicale con origine, fine esclusa, metro e tempo. Recuperare accordo e dinamica vigenti all'inizio, traslare eventi successivi, gestire note a cavallo senza creare un nuovo attacco valutato arbitrario. Stessa finestra per parole, rigo, guida, accompagnamento e risultati.
- Prova: M22 battute 3–4 al 50/75/100%, poi frase finale, segmento con cambio di accordo, M30 con seconda voce e R37 con silenzio. Confrontare con le stesse battute nell'integrale. Verificare che «Riprova», cambio livello e uscita durante il ciclo non avviino audio residuo. Mai mostrare «Livello successivo» in virtù del solo segmento.

### P0.3 — Far coincidere il lavoro scritto con quello verificato

`App.jsx:108–124,390–421,489–523`; `GridEditor.jsx:75,252–256,714–760`; `RhythmTapGame.jsx:383–392`. L'editor parte dalle note bersaglio anche per `build` e `compose`. «Verifica» misura l'occupazione delle battute; la prova di esecuzione legge il modello del livello. Una ricostruzione già riempita e una composizione giudicata su un altro spartito misurano il compito sbagliato.

| Attività | All'apertura | Azione principale | Evidenza per concludere |
|---|---|---|---|
| Copia guidata | Modello sopra, griglia vuota sotto | «Confronta» | Attacchi, pause, durate e identità corretti; accettare notazioni equivalenti se il simbolo non è l'obiettivo |
| Completa | Contesto fissato, lacune evidenti | «Controlla la frase» | Confrontare solo gli spazi assegnati; primo indizio sulla battuta, secondo sul punto, soluzione su richiesta |
| Dettato R45 | Ascolto senza soluzione visibile | «Ascolta la mia risposta» | Alternanza modello/risposta allo stesso tempo; distinguere omissione, pausa e gesto |
| Componi | Foglio libero con vincoli e modello opzionale separato | «Suona ciò che ho scritto» | Verifica strutturale + ascolto, revisione e breve motivazione; più soluzioni valide |
| Due voci | Parte data bloccabile, voce da scrivere chiaramente nominata | «Ascolta insieme» | Valutare per voce, non sommare altezze diverse come voci; prevedere silenzi intenzionali e accordi consentiti |

**Accettazione:** modificare una nota, riascoltarla, cambiare vista e ritrovarla; annullare, salvare e riaprire senza perdere il lavoro. R8 non mostra la risposta pronta, M32 descrive quale voce manca, due composizioni differenti e valide in M40 possono entrambe essere completate. Non proporre un voto estetico automatico.

### P0.4 — Proteggere il lavoro della classe

`LevelManager.js:36–42,149–166` accetta anche `{}` come sostituzione con valori di partenza e intercetta internamente errori di scrittura. `PiecesProgress.js` e `RecordingStore.js` usano archivi distinti. Un export del solo `LevelManager` non è una copia integrale dell'app.

1. Mostrare prima cosa contiene il file: versione, livelli, progetti, parti e registrazioni incluse/escluse. Non includere automaticamente audio dei bambini. Rendere esplicita la distinzione tra backup e condivisione di una partitura.
2. Leggere in memoria, riconoscere vecchi formati validi, controllare tipi, ID, intervalli, duplicati e note. Rifiutare `{}`, array, valori fuori scala e file troncati senza modificare lo stato. Anteprima «Aggiungi» o «Sostituisci» con conteggi e conflitti.
3. Conservare copia precedente, scrivere, rileggere, confermare solo su successo. In caso di spazio esaurito lasciare il lavoro aperto ed esportabile. Profilo dimostrativo separato. Test solo su dati fittizi, incluso ripristino dopo interruzione.

## 3. Progettazione didattica degli 88 livelli

### Regola comune: un problema musicale alla volta

Per ciascuna missione compilare una scheda con **prerequisito → azione osservabile → esempio → eco → variazione → trasferimento → criterio → recupero**. Aggiungere al catalogo interno metro, unità di pulsazione, densità massima, estensione, numero di gesti, lunghezza delle frasi, aiuti consentiti e abilità non misurabili dal dispositivo. Il titolo per il bambino comincia dal verbo; provenienza e indicazioni metodologiche restano disponibili al docente.

**Percorso iniziale proposto:** pulsazione regolare di R3 → alternanza suono/silenzio informale → due tempi R2 → quattro tempi R1 → combinazioni R4–R8. Sperimentarlo come itinerario consigliato, mantenendo identificatori, accesso storico e ordine alternativo del docente. Non spostare semplicemente le serrature: il principiante deve poter accedere alla prima attività proposta.

### Ritmo: interventi per blocco

| Livelli | Intervento operativo | Prova di riuscita e recupero |
|---|---|---|
| R1–R3 | Prima camminare quattro pulsazioni; poi un colpo e un arco delle braccia per 2 o 4. In R1 sostituire «figura più lunga del 4/4» con «Batti sull'uno. Continua a contare fino a quattro»; nominare la semibreve dopo il gesto | Rientro sul nuovo uno senza colpi intermedi. Se anticipa, mantenere quattro punti visivi e togliere la base |
| R4–R8 | Alternare cellula detta, battuta e scritta. R4 confronto 2+1+1 e 1+1+2; R5–R7 coprire progressivamente il modello; R8 completare un solo vuoto prima della ricostruzione | Riconoscere la stessa somma con ritmi diversi; se manca un tempo indicare la posizione, non solo il totale |
| R9–R16 | R9 quarti e due crome su una sola pulsazione, R10 regolarità, R11 confronto, R12 accento binario, R13–R15 variazioni; R14 riprende R9 come eco senza guida. R16 dettato a tessere | Pronunciare «ta / ti-ti» e trasferire ai legnetti. Se accelera, far continuare il piede mentre le mani suddividono |
| R17–R24 | R17–R18 una quartina isolata, R19–R21 spostarla di posizione; R22 da 48 attacchi a una battuta in ciclo, poi 2+2; R23 togliere il raddoppio; R24 comporre una quartina in un punto scelto | Confrontare la regolarità prima e dopo la quartina. Offrire andamento lento senza penalizzare la scelta |
| R25–R31 | R25 piedi/mano con modello; R26 cambiare superficie; R27 trasportare lo stesso schema a due gruppi che si alternano; R28–R30 aggiungere un solo gesto alla volta; R31 sostituto dello schiocco | Riconoscere almeno un cambio di ruolo dopo la prova; modalità seduta, due pad o voce «tum/ta» |
| R32–R36 | R32 salita e R33 discesa su quattro gesti. R34 isolare le parti e verificare che «poliritmia» sia appropriato; se è una sequenza alternata chiamarla così. R35 variazione, R36 inventare una risposta | Un gruppo mantiene il riferimento quando l'altro tace. Barra spaziatrice = sola scansione, mai attestazione di coordinazione |
| R37–R42 | R37 un colpo seguito da una pausa in 2/4. R38–R41 alternare pausa interna, iniziale e finale, poi gesti; R42 inserire la pausa mancante | Mostrare «hai suonato durante il silenzio» invece di un generico extra. Eseguire prima con gesto muto, poi senza guida visiva |
| R43–R45 | R43 discriminare il posto delle due crome, R44 il tempo vuoto, R45 ricostruire senza copia. Mostrare opzioni come cellule leggibili con equivalente testuale | Dopo la risposta, ascolto A/B e indicazione del punto diverso. Poi variante nuova: non premiare soltanto il ricordo della posizione |
| R46–R48 | R46 una battuta con vincolo scelto; R47 domanda e risposta di due battute complessive; R48 direzione a gruppi con inizio, cambio e finale | Vincoli verificabili e scelta espressiva motivata. Salvare versione 1 e revisione, non imporre il modello come unica risposta |

### Melodia: interventi per blocco

| Livelli | Intervento operativo | Prova di riuscita e recupero |
|---|---|---|
| M1–M8 | M1 Sol–Mi prima per imitazione di due suoni, poi quattro, infine la sequenza intera. M2 cambiare solo durata, M3–M5 aggiungere La e risposta, M6 ottavi, M7 gesti, M8 scrittura sul bigramma | Indicare «sale/scende» prima del nome; se l'altezza è incerta, ascoltare la prima nota e ripetere senza voto. Lasciare visibile l'ottava completa |
| M9–M16 | M9 Do–Sol, M10 Mi–Re–Do, M11–M13 combinazioni; M14 stessa frase di M10 ma identificazione d'orecchio con modello coperto. M15 33 attacchi in 8 battute: due frasi per volta. M16 risposta personale o copia, dichiarare quale | Togliere prima i colori, poi la guida, mai entrambi insieme come condizione obbligatoria. Verificare la stessa frase su altro timbro |
| M17–M24 | M17 trasferire M9 da trigramma a pentagramma mostrando l'ancoraggio del Do. M18 Fa–Mi, M19 Si–Do, M20–M21 anacrusi e nota alta separatamente. M22 12 battute a blocchi di frase, M23 riconoscimento e M24 risposta | Indicare il primo suono prima del conteggio; se perde il levare, isolare la fine della battuta precedente. Distinguere lettura e memoria |
| M25–M27 | Prima ascoltare la parte ferma, poi cantare contro di essa e scambiare i ruoli. Distinguere nota tenuta, bordone e ostinato con esempi di due battute | Spegnere la guida per una frase mantenendo il riferimento; recupero con bordone solo e gesto del direttore |
| M28–M30 | Canone: due battute di distanza rese visibili su due righe, «ascolta / entra / continua / chiudi». Provare coda della seconda voce separatamente. M30: 10 battute incluse le code | Il secondo gruppo entra al punto giusto e termina dopo il primo. Non marcare come omissione l'attesa assegnata |
| M31–M32 | M31 scegliere «seguo la voce» o «seguo il basso». M32 oggi dice «Scrivi la seconda voce» ma chiede genericamente di eseguire un inciso: fissare la prima voce e segnare gli attacchi della seconda da inserire | Riprodurre A, B, insieme. Valutare esclusivamente il ruolo affidato, con confronto sonoro e visivo |
| M33–M36 | M33 due interpretazioni della stessa frase, M34 Mi–Fa, M35 Si–Do, M36 salita e ritmo puntato dapprima separati. Sincronizzare forcelle e respiri alle frasi | Il bambino indica dove cresce il suono e ripete con intenzione; non attribuire dinamica corretta da un semplice tocco |
| M37–M38 | M37 completare Fa–Mi senza risposta preinserita. M38 cadenza Sol–Fa–Re–Mi–Do: far cantare la conclusione prima della scelta, confrontarla con una conclusione sospesa | Far indicare «dove senti casa?» e poi il nome. Usare una nuova frase per distinguere riconoscimento e memoria |
| M39 | *Peixe Vivo*: riconoscere forma, marcare respiri e riprese, studiare segmenti di 2–4 battute con sovrapposizione di una battuta nelle transizioni; ricomporre le 33 battute | Memorizzare l'ultima frase studiata e offrire una sola ripresa utile. Integrale distinto dalla prova di parte; chi dirige osserva rientri e chiusa |
| M40 | Progetto di 8 battute, due voci: 2 battute di idea, 2 di risposta, 2 di variante, 2 di chiusa. Seconda voce inizialmente a note lunghe; rendere la traccia di esempio facoltativa | Presentare, riascoltare, cambiare una scelta e spiegarne il motivo. Verifica durata per voce, autonomia sufficiente e finale intenzionale; nessuna correzione armonica cieca |

### Ponti e recupero senza proliferare livelli

- **Prima di `wish`**: due battute in 3/4, «piede–mano–mano» o tre tocchi differenziati, poi togliere il terzo gesto conservando internamente il tempo. Confronto col 4/4; niente quarta casella.
- **Prima di `row`**: due oscillazioni grandi, tre suddivisioni ciascuna; prima gesto, poi «UNO-la-li DUE-la-li», poi rigo. Mostrare quale figura corrisponde al BPM. Se il riferimento interno è ♩ = 72, la pulsazione composta è ♩. = 48. Evitare due valori concorrenti nella vista bambino.
- **Per i 32 abbinamenti 4/4–2/4**: ascoltare il canto in metro originale, affiancare due battute binarie a una di esercizio, marcare gli appoggi su 1 e 3. Se gli accenti non coincidono adattare la parte o cambiare il brano associato. Non uniformare automaticamente il repertorio.
- **Dettato distribuito**: inserire una scelta di 15–30 secondi dopo R4, R11, R19, R29, M3, M10 e M19. Riutilizzare cellule già suonate con un solo distrattore significativo. Primo ascolto senza risposta visibile, riascolto libero, spiegazione dopo la scelta.
- **Pratica adattiva minima**: due difficoltà simili → proporre un segmento breve; successo → proporre di ricucirlo alla frase. Non interrompere a metà, non diminuire autonomamente l'obiettivo. Conservare sempre «Continua con il gruppo».

## 4. Arrangiamenti e schede dei 12 canti

### Correggere prima la partitura e il piano lezione

Fonte principale: `src/data/songPieces.js:76–175,281–419,422–478`; confronto con `completePieces.js`, `performances.js`, `repertoireLessons.js`. I numeri seguenti descrivono le parti generate, non il suono percepito in sala.

| ID | Evidenza | Intervento e prova di accettazione |
|---|---|---|
| P0.5a | `hei`: 132 unità di sedicesimo; nella nona battuta parziale l'Orff genera attacchi a 132, 136 e 140 | Stabilire se la chiusa è breve o se manca materiale. Se breve, non generare attacchi a `step ≥ totalSteps`; se prolungata, aggiornare tutte le parti e il testo. Provare ultimo giro e ripartenza |
| P0.5b | L3 prescrive quattro gesti e «Dodici battute» a tutti. `row`, `cai`, `bahia`, `peixe` generano piedi/cosce; `wish` aggiunge petto. Nessuno degli 11 canti dura 12 battute nel giro base | Derivare conteggio, gesti, durata e ripetizioni dalla parte effettiva. Se si vogliono 12 battute di esercizio, specificare estratto e giri. Confronto consegna/audio per ciascun metro |
| P0.5c | L5 e L8 promettono una terza sotto. Su 434 attacchi cantati negli 11 canti, 153 sono Do4 o Re4: la tabella restituisce Mi4 o Fa4, una terza **sopra**. La voce 2 attacca sempre con la voce 1 | Correggere subito il testo. Poi scegliere per frase unisono, terza, sesta, nota comune o silenzio. Verificare accordi, incroci e cantabilità; evitare il ripiego su Mi per dati futuri sconosciuti |
| P0.5d | In `wish`, posizione 66, Si♭ della voce e La dello xilofono adattato possono sovrapporsi nella versione tutti | Con barra cromatica: Si♭; con xilofono diatonico: omettere il colpo o scegliere una nota dell'accordo ascoltata col canto. Segnalare l'adattamento, non far studiare La come se fosse Si♭ |
| P1.1 | L9 somma 12+12+12+14 = 50 minuti. Durata dichiarata 40 per `rain`, `hot`, 45 per altri otto, 50 solo per `peixe` | Derivare il totale dalle fasi oppure distribuire 40 = 8+10+10+12; 45 = 10+10+12+13. Collaudare tutte le 99 lezioni |
| P1.2 | L2 generalizza «la minima di fine frase»; L4 include lavoro corporeo nella guida ma la base seleziona solo xilofono. `adds` promette che le parti precedenti restano, anche quando si alternano | Specificare battuta, valore reale, «suona la base» e «aggiunge la classe». Calcolare entra/resta/esce confrontando gli organici. Se il corpo è dal vivo non aggiungere una traccia automatica |
| P1.3 | `performances.js:43–59,91–99`: dalla seconda strofa righe e parole sono ripartite uniformemente. Su 285 parole successive alla prima strofa, 166 inizi non coincidono con un attacco melodico | Sono candidati a revisione, non 166 errori accertati. Annotare sillabe, melismi, anticipi e respiri; riusare la scansione quando il testo si ripete. Dove manca revisione evidenziare la riga, non fingere precisione sillabica |

### Direzione musicale proposta

1. **Forma prima dell'orchestrazione.** Segnare frase, levare, respiro, cadenza e ritorno. Per ciascuna sezione dichiarare chi porta la melodia, chi sostiene, chi risponde e chi tace. Le dinamiche oggi sono spesso distribuite per frazioni della durata (`repertoireLessons.js:178–193`); ancorarle alle frasi, non tagliare una parola a metà.
2. **Tre organici selezionabili senza triplicare le lezioni.** Essenziale: voce e pulsazione. Ensemble: aggiungere un bordone o risposta e un colore Orff. Concerto: seconda voce e cambi d'organico preparati; il tutti è una scelta formale, non la somma permanente di tutte le tracce.
3. **Differenziare le funzioni.** Negli 11 arrangiamenti lo xilofono segue quasi sempre la melodia e l'Orff ripete un disegno metrico. Conservare il raddoppio per imparare; nel concerto far rispondere lo xilofono negli spazi, alleggerire i legnetti sotto consonanti dense e riservare il triangolo a un segnale riconoscibile. Provare il basso senza melodia per verificare la direzione armonica.
4. **Voce 2 cantabile.** Partire da una nota comune tenuta, poi moto contrario o obliquo, poi imitazione. Controllare per ogni frase ambito, fiato, salti, appoggi forti, testo e risoluzioni. Segnalare salti ampi e incroci per revisione umana, non vietarli per algoritmo. Distinguere tessitura vocale da estensione dello strumento.
5. **Base per studiare e base per esibirsi.** Offrire «Ascolta tutti», «Solo la mia parte», «Senza la mia parte». Per il docente, separare guida, voce 2, xilofono, corpo, Orff e clic; salvare il bilanciamento per brano. Conteggio chiaro, riduzione graduata del clic solo in prova/concerto, arresto immediato. Verificare a volume reale con altoparlante scolastico.

### Schede di revisione musicale

I metri e le battute sono quelli dei dati attuali, non trascrizioni dichiarate definitive. Le soluzioni sotto sono proposte da arrangiare e ascoltare. Le battute conteggiate includono eventuali frazioni terminali.

| Canto | Obiettivo e versione essenziale | Sviluppo, sottrazione e controllo finale |
|---|---|---|
| **Twinkle, Twinkle, Little Star** · 4/4 · concerto 65 battute | Conservare le 14 lezioni, le 6 frasi di 2 battute del tema, l'introduzione e il riconoscimento dei ritorni. Provare voce + appoggio del piede | Dare segnali separati a intro, strofa essenziale, media, strumentale, tutti e coda. In L4 distinguere bordone fisso da coppie che cambiano con l'armonia. In L12 provare controcanto a note lunghe senza raddoppio. Verificare la chiusa anche senza base |
| **Rain, Rain, Go Away** · 4/4 · 4 | Accordo di partenza, eco a piccoli frammenti, quattro pulsazioni leggere. Un gruppo canta, uno indica le pause di respiro | Primo giro voce sola, secondo risposta a bacchette nelle finestre lasciate dal canto, terzo scambio. Se non c'è spazio aggiungere una battuta di eco dichiarata. Niente triangolo periodico sopra le parole |
| **Hot Cross Buns** · 4/4 · 4 | Mi–Re–Do cantato e poi suonato. Collegare M10 a M14 togliendo il modello | Xilofono in risposta, non sempre all'unisono; isolare le note ripetute più fitte, lasciare il suono finale libero. Verifica: il gruppo conclude insieme senza accelerare |
| **Fra Martino** · 4/4 · 8 | Unisono, poi gruppo B che indica l'ingresso senza cantare. Collegare M28–M30 | Versione a canone con ritardo di due battute; distinguere questa versione dall'armonizzazione simultanea. Visualizzare la coda fino a battuta 10. Evitare una terza linea imitativa finché i due gruppi non chiudono autonomamente |
| **Row, Row, Row Your Boat** · 6/8 · 8 | Due movimenti ampi da tre crome, piedi/cosce o due gesti seduti. Due punti grandi con tre suddivisioni ciascuno | Prima dondolio e canto, poi risposta strumentale per frase; canone facoltativo solo dopo il controllo del composto. Controllare che clic, animazione e gesto diano due appoggi, non quattro o sei accenti uguali |
| **Cai, cai, balão** · 2/4 · 9 | Alternare gesto e silenzio su «bão», richiamo diretto a R37. Mostrare l'attesa come parte attiva | Prima testo, poi coppia piedi/cosce. Sospendere la percussione nello spazio da ascoltare; riprendere con cenno visivo. Per M32 dare una seconda voce con ingressi realmente scrivibili |
| **Na Bahia tem** · 2/4 · 8 | Alternare domanda vocale e risposta del gruppo; rendere esplicito il rapporto con gli esercizi in 4/4 R9 e R27 | Testare appoggi leggeri sul secondo tempo solo dopo la stabilità del primo. Spostare l'ostinato fra gruppi senza cambiare contemporaneamente timbro e velocità. Verificare il rientro dopo una frase muta |
| **Epo i tai tai e** · 4/4 · 8 | Partire da piedi/mani di R25, offrire una sequenza equivalente seduta e imitazione senza testo | Un gruppo tiene il tempo, l'altro risponde alla frase; invertire alla ripresa. Evitare raddoppio continuo dei gesti con Orff. Verificare parole e pronuncia con fonte competente, distinguere attività inventata da gesto tradizionale |
| **Hei tama tū tama** · 4/4 · 9 parziali | Ricostruire prima l'ultima battuta e la funzione dell'attacco iniziale. Prova di due gesti in eco, richiamo R14 | Separare il lavoro di suddivisione R22 dalla versione cantata. Spegnere gli strumenti prima del segnale di fine se la chiusa resta breve. Verificare le posizioni 128–140, nessun colpo fantasma nel giro successivo; controllare testo e contesto culturale |
| **Peixe Vivo** · 2/4 · 33 | Percorso per frasi con mappa delle riprese. Collegare cadenza M38, integrale M39 e risposta M40 senza confondere il metro di quest'ultima | Alternare strofa vocale, sostegno a note lunghe e brevi risposte. Evitare 125 raddoppi obbligati. Provare le giunture, memorizzare l'ultimo ingresso, verificare fiato e finale dopo il tratto più lungo |
| **We Wish You a Merry Christmas** · 3/4 · 9 | Un appoggio e due gesti leggeri, preparazione del levare. Confronto canto/xilofono nel punto del Si♭ | Provare in solo e insieme il passaggio alla posizione 66; predisporre parte diatonica e cromatica. Alleggerire la seconda voce alle cadenze. Verificare la scansione di tutte e quattro le strofe |
| **Jingle Bells** · 4/4 · 16 | Note ripetute e chiarezza della sillabazione. Dal parlato lento al tempo di repertorio di 108 BPM | Usare il timbro brillante come risposta di fine frase, non su ogni suddivisione. Alternare voce e xilofono; ripetere una sezione senza melodia guida. Controllare che il testo resti comprensibile e il finale unito |

### Esempio esecutivo: sostituire il modello universale di L3

| Metro | Cosa dice il bambino | Parte iniziale | Variazione e rientro |
|---|---|---|---|
| 2/4 | «Uno, due» | Piede, cosce | Seconda battuta: piede, gesto muto. Rientro sul piede |
| 3/4 | «Uno, due, tre» | Piede, cosce, petto leggero o pad | Lasciare vuoto il 3 nell'ultimo giro; ripartire su 1 |
| 4/4 | «Uno, due, tre, quattro» | Piede, cosce, petto o pad, mani | Primo giro guidato, secondo senza rinforzo; scambio al nuovo 1 |
| 6/8 | «UNO-la-li, DUE-la-li» | Piede sulle prime tre crome come unico appoggio iniziale, cosce all'inizio delle seconde tre | Dividere solo il secondo gruppo di tre; tornare ai due appoggi, mantenendo invariata la durata della battuta |

Ogni versione deve produrre la stessa sequenza in istruzioni, icone, ascolto, conteggio, stampa ed eventuale correzione. Gli adattamenti motori cambiano la superficie, non il ruolo musicale.

## 5. Interfacce e accessibilità

### Diagnosi per schermata

Scala di attrito **B** basso, **M** medio, **A** alto: stima euristica, non misurazione su utenti. Le sei colonne sono decisioni, memoria, concetti nuovi, passaggi, lettura e complessità visiva. **V** verifica nell'interfaccia, **C** esame del codice/dati. Priorità alta dove si perde l'azione o si ottiene un risultato inesatto.

| Schermata | D | M | C | P | L | V | Problema principale, impatto e rimedio |
|---|---|---|---|---|---|---|---|
| R1 pronta · V | A | M | A | A | A | A | Grave per primi lettori/LIM. Titolo ripetuto tre volte, due ascolti distanti, azione docente prima della prova. Una consegna e una barra di azioni |
| Selettore · V | A | M | M | M | A | M | Chi riprende deve orientarsi tra 88 livelli e aree numerate due volte. «Riprendi», «Da riprovare», «Esplora per abilità» |
| Esecuzione · C | M | A | A | B | M | A | Scorrimento, accordi, segni e input possono competere. Vista per ruolo, un unico riferimento temporale, arresto sempre raggiungibile |
| Risultato · C | M | A | M | M | M | M | Difficile ritrovare il punto da correggere. Una battuta cliccabile e un suggerimento operativo |
| Dettato · C | M | A | M | M | A | M | R43 richiede di leggere insieme sillabe, termini e frazioni. Mostrare un codice per volta con alternativa accessibile |
| Brani · V/C | A | A | M | A | A | A | Insegnante cerca canto, lezione, parte e fase. Un catalogo con ripresa e filtro per organico, non percorsi separati per implementazione |
| Karaoke · V/C | M | M | M | B | M | M | Avvio visibile, ma precisione del testo non uniforme. Riga corrente e prossima; traccia di gesti facoltativa |
| Laboratorio · V/C | A | M | A | M | A | A | Strumenti MIDI e verifica tecnica precedono il gesto base. Barra essenziale e attrezzi contestuali |
| Strumentario e impostazioni · C | M | M | M | M | M | M | Separare ciò che serve a suonare adesso da preferenze permanenti. Conservare scorciatoie e ottava completa |
| Registrazioni · V/C | M | A | B | A | M | M | Critico per chi naviga da tastiera: il focus può passare dietro la finestra. Applicare gestione coerente di apertura, uscita e ritorno |
| Progressi e progetti · C | A | A | M | M | A | M | Critico su dispositivi condivisi: ambito del backup e conseguenze poco verificabili. Anteprima, recupero e conferma esplicita dell'esito |

### P1.4 — Ridisegnare la missione prima di ridisegnare il marchio

**Evidenza visiva:** all'apertura di R1 a 816 × 714, testata fino a circa y=158, pulsante «Superato / Avanti» a y=299, scheda a y≈350, «Ascolta il brano» a y=666. «Inizia Esercizio» e «Ascolta Versione Corretta» iniziano a y≈1.895–1.896 nel contenuto scorrevole. L'avvio via Spazio esiste ma non risolve la scoperta per touch. Nel Karaoke «Avvia la base» compare a y≈379, nel Laboratorio «Ascolta» a y≈175. Usare questi ultimi come riferimenti interni.

**Prototipo testuale per tablet e LIM, stato pronto:**

```text
‹ Percorso    R1 · Il battito del cuore            Classe   Altro
Twinkle, Twinkle, Little Star                       4/4 · ♩ 75

Batti le mani sull'1. Continua a contare fino a 4.

          [ 1 · MANI ]    [ 2 ]    [ 3 ]    [ 4 ]
                   [ Mani · tocca per provare ]

[ Ascolta la mia parte ]   [ Prova ]   [ Suona a tempo ]

▸ Ascolta il brano intero     ▸ Leggi lo spartito     ▸ Aiuti
```

- Tre azioni reali, non un elenco numerato che sembra interattivo. Una sola azione primaria per stato: Ascolta → Prova → Suona a tempo. Nessun obbligo di percorrere tutti i passi per chi sa già suonare. «Ferma» prende il posto del comando attivo senza saltare di posizione.
- Un solo titolo, un livello identificabile, un solo pannello principale. Sostituire «Torna all'Editor» e «Partitura» concorrenti con «Apri lo spartito». L'ascolto della parte e quello del canto restano distinti, con etichette diverse. Spostare risorse esterne, provenienza e teoria estesa nella scheda docente o di approfondimento; primo ascolto sempre locale.
- «Classe» apre un contesto dichiarato: organico, gesto alternativo, proiezione, osservazione docente, stampa. «Valuta come svolto» non è una grande scorciatoia accanto alla prova del bambino. Distinguere avanzamento temporaneo della classe da scrittura del profilo.
- Ridurre la testata in esecuzione a «Esci · battuta corrente/totale · Ferma». Tenere fermi strumento e linea d'attacco. Riservare lo spazio di conteggio e feedback prima dell'avvio; evitare spostamenti di layout e festeggiamenti che coprono il risultato.
- **Risultato tipo:** «Hai tenuto il tempo in 3 battute su 4. Nella 2, aspetta dopo il primo colpo». Pulsanti «Riprova la 2» e «Riascolta tutto». Sotto «Dettagli» tempi, note, omissioni e gesti. Non occultare gli errori con una fanfara.

### P1.5 — Ridurre i passaggi tra attività

| Oggi | Decisione proposta | Verifica |
|---|---|---|
| Quattro aree principali e sei icone di servizio su righe diverse | Conservare le quattro destinazioni; etichette brevi «Impara», «Brani», «Canta», «Crea». Lasciare Strumentario visibile, raccogliere preferenze, stampa, registrazioni e riconoscimenti in «Altro» | Nessuna destinazione persa; accesso in due azioni ai servizi. Per piccoli schermi mantenere etichette, non affidarsi alle sole icone |
| Medaglie e trofeo affiancati | Un accesso «Progressi», sezioni «Cosa so fare» e «Riconoscimenti». Evidenziare competenze e riprese prima delle stelle | Spiegare perché un livello è stato svolto senza stelle; niente graduatorie di classe |
| «1. Area 1», «88 Livelli Totali» | Usare «1 · Scopro il ritmo», poi abilità e progresso locale. Totale nel riepilogo docente | La missione interrotta è raggiungibile dalla prima schermata senza ricordare il codice |
| «Dieci brani» accanto a 11 canti e 99 lezioni; README parla di 11 complessivi | Derivare il conteggio dalla collezione, catalogo unico di 12 con durata, metro, difficoltà e organico. Conservare il percorso speciale di 14 lezioni | Confrontare intestazioni, elenco, testo accessibile, documentazione e dati a ogni variazione |
| Da un inciso a un'altra area si può perdere il contesto | «Suona nel brano» apre la stessa frase/ruolo; «Canta tutto» seleziona lo stesso canto; «Modifica una copia» crea una copia in laboratorio | Indietro conserva brano, lezione, intervallo e posizione della lista. Mai modificare il modello d'origine |
| Tre controlli vicini per lentezza, velocità e ciclo | Preset + un valore effettivo; anello visibile solo quando attivo; «Tutto» ripristina l'intervallo | L'utente sa quale frase e quale tempo sentirà prima di avviare |

### P1.6 — Laboratorio, strumentario e registrazioni

- **Crea:** primo livello della barra «Ascolta / Annulla / Ripristina / Figura / Salva». Secondo livello «Metro e battute / Voci / Strumento». Registrazione MIDI, griglia di quantizzazione e funzioni avanzate in un pannello dedicato quando pertinenti. Lasciare in vista lo stato di registrazione e l'azione di arresto. In ritmo, nascondere le alterazioni non applicabili.
- **Verifica:** nel laboratorio vuoto a 4/4 il pannello osservato mostra insieme 1/4, 4/4, 16/16, 0/16 e «Mancano 16 sedicesimi». Prima riga «Battuta 1: mancano 4 pulsazioni» e quattro celle. Solo sotto «Come si calcola?» mostrare l'unità minuta. In 6/8 dare due gruppi di tre; in presenza di sovrapposizioni distinguere occupazione e somme per voce. Non trattare una legatura lecita come errore.
- **Strumentario:** mantenere nove pad, tastiera e xilofono; evidenziare le note utili con etichette/contorni oltre al colore. Preferenza «Mostra tasti del computer». Metro e velocità iniziali ereditabili dalla lezione, con «Ripristina i miei valori». Non far partire due metronomi.
- **Registrazioni:** nella prova da Laboratorio → Registrazioni → Tab il focus passa a un pulsante sottostante; Escape non chiude. In «Verifica», invece, Escape chiude e restituisce correttamente il focus. Uniformare `RecordingPanel.jsx:65–85` al comportamento dei dialoghi già gestiti, assegnare titolo e nome persistente al campo, impedire comandi musicali dietro il pannello. Verificare chiusura durante una registrazione, riproduzione, cancellazione e recupero. Non chiedere il microfono per consultare l'elenco.
- **Impostazioni:** raggruppare «Vista», «Suono e input», «Come valutare»; anteprima di una battuta e un gesto al cambio colore/dimensione. Conservare una via di ritorno ai valori precedenti. In caso di microfono negato: «Non sento il microfono. Prova con i tasti» con azione immediata e contesto mantenuto.

### P1.7 — Specifiche grafiche verificabili

| Elemento | Proposta iniziale | Controllo |
|---|---|---|
| Gerarchia | Titolo 24–28 px equivalenti, consegna 18–22, comandi 16–18, metadati 14–16; unità scalabili, interlinea 1,4–1,5 per testo | Test con tre dimensioni dell'app, zoom 200% e proiezione dall'ultima fila. Non rimpicciolire il rigo per far entrare una pagina |
| Spazio | Passi 4/8/12/16/24/32, un fondo neutro e una superficie di compito. Ridurre bordi doppi, ombre e pillole decorative | In 5 secondi indicare consegna, punto di attacco e azione successiva senza leggere tutto |
| Colore | Conservare identità viola; un accento per azione primaria. Riservare i colori musicali alle note. Esiti con testo, simbolo e forma | Obiettivi di contrasto: 4,5:1 testo normale, 3:1 testo grande e controlli significativi; verificare anche colori personalizzati e scala di grigi |
| Input | Bersagli di progetto 48 × 48 px CSS, pad idealmente ≥64, distanza 8, focus visibile, stati premuto/disattivato distinti | Verificare tocco ravvicinato, uso a una mano, tastiera, ritorno del focus e assenza di azioni attivate involontariamente da Spazio |
| Vista ridotta | A 540 × 420: indice compatto, una battuta, azioni raggiungibili, approfondimenti chiusi. Su LIM: rigo e gesto ingranditi, un comando di uscita | Nessuna sovrapposizione; lo scorrimento della pagina non trascina il pad. Con zoom elevato consentire scorrimento verticale; evitare doppio scorrimento per leggere una consegna |
| Movimento e audio | Alternativa a pagine fisse, segnale di entrata visivo oltre al clic, animazioni decorative disattivabili; testo per istruzioni sonore | Non annunciare ogni fotogramma al lettore di schermo. Annunciare cambi di fase, battuta su richiesta e risultato. Testare con audio disattivato per i compiti non uditivi |

## 6. Tre lezioni pilota

### A — Primo ciclo, 12 minuti: «Il suono e l'attesa» · R3, R1, R37

1. **2 min** — marcia o gesto seduto, quattro pulsazioni a velocità comoda. Il docente interrompe la guida e osserva se il gruppo continua.
2. **3 min** — R3: quattro colpi, poi R1: uno solo e un arco silenzioso fino al quattro. Domanda: «Le mani si sono fermate. Il tempo si è fermato?».
3. **3 min** — coppie: uno indica le pulsazioni, l'altro suona. Scambio. Se il gruppo rientra presto ripristinare i quattro segni, non accelerare.
4. **2 min** — passare esplicitamente al 2/4 di R37. Un colpo e una pausa; far vedere la differenza tra un suono sostenuto e una pausa con voce o strumento adatto.
5. **2 min** — trasferire a «bão». Annotare «mantiene il tempo / rispetta il silenzio / rientra» distintamente. Esito digitale limitato agli attacchi e agli extra.

### B — Secondo ciclo, 18 minuti: «Dalla voce al rigo» · M10, M14, Hot Cross Buns

**3 min** voce del docente Mi–Re–Do e risposta senza schermo; **3 min** mostrare direzione e durata sul trigramma; **4 min** suonare due volte, prima con note evidenziate, poi con un aiuto in meno; **3 min** M14 a modello coperto, scegliere fra due finali e riprodurre quello ascoltato; **3 min** gruppo A canta, B risponde allo xilofono; **2 min** domanda finale «Quale nota dura di più?». Annotare separatamente direzione, arrivo sul Do e durata. Se la classe ripete a memoria, cambiare timbro e proporre un finale diverso.

### C — Ensemble, 30 minuti: «Due pulsazioni, sei suddivisioni» · Row

**4 min** oscillazione su due appoggi; **4 min** suddivisioni dette senza cambiare la velocità delle oscillazioni; **5 min** gruppo corpo su due attacchi e voci in ascolto; **5 min** scambio; **6 min** voce + sostegno leggero, togliere la guida per un giro; **4 min** prova d'ingresso e chiusura diretta; **2 min** confronto «In cosa è diverso da tre passi di valzer?». Se emergono sei accenti, togliere le suddivisioni sonore e ripartire dai due gesti. Il canone resta un'estensione, non l'obiettivo della lezione.

## 7. Affidabilità e ottimizzazione

### P1.8 — Tempo musicale, audio e strumenti

- Nei profili di `SettingsManager.js` la tolleranza generosa è ±240/380 ms. A 92 BPM un sedicesimo dura circa 163 ms. In 13 missioni esecutive esiste almeno una coppia di attacchi sonori consecutivi a distanza inferiore a 240 ms: R17–R23, M20, M21, M23, M26, M36 e M39. È un segnale da approfondire, non prova di 13 errori. R22 è il caso sentinella.
- Confrontare la regola del bersaglio libero più vicino con un abbinamento ordinato per frase. Simulare una nota saltata, un doppio colpo, uno spostamento costante e una sequenza regolare ma lenta. Separare compensazione del dispositivo da tolleranza didattica. Non irrigidire automaticamente il profilo facilitato.
- Registrare per il collaudo soltanto tempi relativi e tipi di evento. Misurare separatamente altoparlante, cuffia cablata, Bluetooth, MIDI e schermo tattile. Per il canto provare rumore, rientro della guida, due note uguali consecutive, ottava differente, nota lunga e silenzio. Se non si può attribuire la voce al singolo, passare a osservazione di gruppo.
- Usare la stessa descrizione per esempio, esecuzione, stampa e karaoke. Verificare stop durante conteggio, ripresa dopo sospensione, uscita dalla schermata, perdita del dispositivo e cambio di brano. Nessun suono pendente né doppio conteggio.

### P2.1 — Prestazioni e manutenzione senza compromettere l'offline

1. Definire tre scenari fissi: apertura a freddo → primo pad; M39 con doppio rigo; concerto completo → cambio attività. Raccogliere 10 avvii per dispositivo e almeno 30 interazioni per scenario; riportare mediana, 95° percentile quando significativo, memoria prima/dopo e anomalie audio.
2. Prima di separare il JS, verificare cosa costa realmente: preparazione dei repertori, creazione delle partiture, campioni, ridisegno del rigo o aggiornamenti visivi. Confrontare prima/dopo sul medesimo dispositivo. Ridurre il lavoro a ogni fotogramma e riusare dati invarianti solo se misurato.
3. Se il costo iniziale è rilevante, caricare al bisogno editor avanzato e percorsi non attivi, garantendo che tutti i moduli siano inclusi nei pacchetti e nella cache offline. Riaprire dal dispositivo senza rete e visitare per la prima volta ogni area. Non considerare il solo calo della dimensione JS un successo.
4. Centralizzare calcolo delle battute, testi ricorrenti e finestre di pratica. Mantenere separato il contenuto musicale specifico di *Twinkle* dal modello comune di visualizzazione. Evitare di riscrivere il motore e il catalogo contemporaneamente.
5. Aggiornare README, guide e testo nell'app dallo stesso inventario. Verificare anche la discrepanza tra indicazioni generali sulle alterazioni e `accidentalsEnabled: false` nei livelli trasformati: distinguere laboratorio, repertorio e missioni.

## 8. Sequenza di lavoro e costi

Stime orientative in **giornate-persona complessive** di progettazione, sviluppo, revisione musicale e verifica; non equivalgono a durata di calendario. Includono prove interne, escludono attese scolastiche, produzione di nuovi campioni e pubblicazione. I codici rinviano ai paragrafi precedenti.

| Ordine | Pacchetto | Responsabile principale | Dipende da | Stima | Condizione di uscita |
|---|---|---|---|---:|---|
| 0 | Congelare casi M1, R1, R32, R45, `hei`, `wish`; profili fittizi e schermate iniziali | QA + docente | — | 2–3 | Risultati attuali riproducibili e rubriche concordate |
| 1 | P0.1 comportamento minimo, distintivi e P0.2 pratica | Sviluppo audio/app | 0 | 4–7 | Nessun segmento sblocca un intero; tempo e finestra coerenti; nessuna falsa perfezione |
| 2 | P0.4 copia e ripristino | Sviluppo dati | 0 | 3–5 | Import non valido o scrittura fallita preservano i dati; vecchia copia valida recuperabile |
| 3 | P0.5a–d, P1.1–3: correzioni musicali, tempi, testi; karaoke a righe per parti non validate | Arrangiatore + docente + sviluppo | 0 | 5–9 | Zero eventi fuori limite, durate coerenti, istruzioni verificabili su 11 canti |
| 4 | P1.4 e P1.6–7: prototipo R1, M1, Registrazioni, azioni e tastiera | Progettazione + sviluppo UI | 1 | 5–8 | Primo ascolto, prova e avvio accessibili; focus corretto; prova a 816 × 714 e 540 × 420 |
| 5 | P0.3: distinzione copia, lacune, dettato e creazione | Docente + sviluppo editor | 1, 2 | 6–10 | R8, R45, M32, M40 verificati, poi estensione agli altri 11 compiti scritti |
| 6 | Rubrica completa, P1.8, recuperi ed esercizi ponte | Didattica + sviluppo audio | 1, 4, 5 | 6–10 | Confronto con docente su esempi annotati; politica di avanzamento approvata |
| 7 | Prova dei tre percorsi del §6, revisione e decisione | Docenti + osservatore | 3, 4, 6 | 3–5 | Resoconto con tentativi, aiuti, errori e decisioni da mantenere/scartare |
| 8 | P1.5 catalogo, passaggi tra attività, estensione grafica | Progettazione + sviluppo UI | 7 | 5–8 | Ripresa contestuale e conteggi coerenti; verifica dei percorsi con tastiera e touch |
| 9 | Arrangiamenti per tutti i canti, allineamento strofe e guide docente | Arrangiatore + revisore musicale | 3, 7 | 12–24 | Scheda firmata per ogni versione, parti isolate e insieme, ascolto critico e stampa |
| 10 | P2.1 misure, ottimizzazioni giustificate e collaudo finale | QA + sviluppo | 8, 9 | 4–7 | Confronto prestazioni, funzionamento offline e assenza di regressioni di input |

**Totale indicativo: 55–96 giornate-persona.** Primo lotto 0–5: **25–42**. I pacchetti 1, 2 e 3 possono avanzare in parallelo dopo la raccolta iniziale. Se le risorse sono limitate, effettuare subito le correzioni vincolanti; rimandare l'orchestrazione estesa e le ottimizzazioni non dimostrate, non le verifiche di attendibilità. Rivalutare le stime dopo i primi tre canti.

**Da evitare:** una nuova pagina iniziale obbligatoria, altri livelli per compensare consegne deboli, un secondo sistema di premi, regolazioni tecniche permanenti nella vista bambino, un unico arrangiamento più denso applicato a tutto il catalogo. Una funzione nuova deve eliminare un passaggio, chiarire il compito oppure rendere possibile un'esperienza musicale prima assente.

## 9. Collaudo e valutazione in classe

### Matrice minima prima di estendere il progetto

| Ambito | Casi | Esito atteso |
|---|---|---|
| Catalogo | 88 livelli, 113 lezioni, 12 canti; tutti i metri, corpo/Orff, voci, pause, sezioni terminali | ID stabili, niente attacchi fuori intervallo, durata e organico dichiarati coerenti; eccezioni musicali motivate |
| Valutatore | Bersagli corretti, tutti errati, solo ritmo, extra, assenze, pause, frase vuota, 99/100, esercizio interrotto | Nessun falso completamento o premio; distinzione tra non rilevato e sbagliato |
| Pratica | Inizio, centro, ultima battuta; 50%, 75%, 100%; con e senza base, ripeti e annulla | Stesse note, accordi, dinamiche e parole dell'estratto equivalente. Nessun record globale dal segmento |
| Scrittura | R8, R42, R45, R48, M32, M40; legatura, accordo, pausa, annulla/ripristina, salvataggio | La risposta resta modificabile; si ascolta ciò che si è scritto; soluzioni creative diverse accettate |
| Ensemble | `row`, `wish`, `hei`, `peixe`, *Twinkle* e i restanti canti | Ascolto isolato, senza propria parte e tutti; ingressi, finali, cambi d'organico e sillabe verificati da un musicista |
| Interfaccia | 540×420, 816×714, 1024×768, 1366×768, 1920×1080; dimensioni testo app, zoom, movimento ridotto | Nessun controllo essenziale coperto; verifica in scala di grigi, tastiera e touch. A 816×714 azioni iniziali visibili senza scorrere |
| Accessibilità | Solo tastiera; lettore di schermo sulle piattaforme disponibili; chiusura con Escape, ritorno al controllo attivante, alternativa al trascinamento | Registrazioni, Verifica, Impostazioni e selettori percorribili senza uscire involontariamente dal contesto; nomi e stati comprensibili |
| Ambiente scolastico | Windows, macOS Apple Silicon, Android e web offline se distribuito; riavvio a rete assente, aggiornamento, periferica scollegata, microfono negato | Lezione locale avviabile, alternativa per ogni input opzionale, progetti recuperabili. Stampare un rigo doppio, una parte ritmica e una scheda docente in bianco e nero |

### Pilota didattico: distinguere usabilità e apprendimento

**Campione esplorativo suggerito:** due gruppi di primo ciclo e due di secondo ciclo, con almeno due docenti; includere modalità seduta, touch, tastiera e proiezione. Svolgere sessioni brevi in normali attività di classe. Alternare l'ordine tra versione attuale e prototipo su frasi equivalenti. Non ripetere sempre la stessa frase: si misurerebbe anche la memoria del modello.

1. Prima della lezione chiedere al docente di trovare un'attività adatta, selezionare una parte e preparare l'avvio. Annotare secondi, tocchi e richieste di assistenza.
2. Chiedere al bambino «Cosa devi fare? Fammi sentire la tua parte». Non suggerire il pulsante. Annotare se ascolta il canto anziché la parte, se sa provare senza punteggio e se trova lo stop.
3. Osservare una prova: il docente annota indipendentemente pulsazione, identità, silenzio, rientro e autonomia. Scala: **non osservabile / con guida / autonomo / trasferito a frase nuova**. Il dispositivo non compila dimensioni che non può misurare.
4. Dopo il risultato chiedere «Quale punto vuoi riprovare?». Annotare se il bambino localizza la battuta e se il secondo tentativo migliora proprio lì. Dopo 48–72 ore usare una breve frase nuova con la stessa difficoltà.
5. A fine lezione chiedere al docente quali comandi non sono serviti, cosa ha dovuto spiegare e quale parte copriva le altre. Raccogliere schede anonime per attività, non audio o classifiche nominative.

| Indicatore | Come calcolarlo | Obiettivo preliminare, non risultato osservato |
|---|---|---|
| Orientamento | Avvii corretti della propria parte senza suggerimento / tentativi | ≥ 8 su 10 e mediana entro 15 secondi; separare primo uso e ritorno |
| Attendibilità | Prove non valide che risultano completate nei casi deterministici | 0, incluse modalità parziali e identità sempre errate |
| Comprensione del feedback | Bambini che indicano il punto corretto / chi riceve un suggerimento | ≥ 8 su 10; altrimenti rivedere consegna e riferimento grafico |
| Trasferimento | Riuscite su frase nuova senza guida / prove osservabili, per abilità | Confrontare con situazione iniziale e prova differita. Se migliora solo l'esercizio memorizzato, rivedere le varianti |
| Equità | Divergenze docente/app per tipo di input e profilo di aiuto | Analizzare ogni falso negativo ricorrente prima di cambiare soglie; nessun percorso escluso per assenza del microfono |
| Orchestra | Ingressi, stabilità e chiusa osservati separatamente, con e senza guida | Due esecuzioni consecutive con rientro e finale autonomi prima di aggiungere uno strato |
| Preparazione docente | Tempo da apertura a parte pronta, senza toccare il profilo alunno | Obiettivo entro 60 secondi; nessun avanzamento involontario |

**Scheda da copiare per ogni prova:** data · dispositivo · contesto individuale/classe · ID attività e variante · obiettivo · aiuti · esito docente per dimensione · esito app · punto di divergenza · azione scelta dopo il feedback · risultato su frase nuova · modifica proposta · responsabile · data di riverifica.

**Criterio finale:** procedere all'estensione quando non rimangono falsi positivi nei casi obbligatori, i contenuti del pilota coincidono con le parti suonate e la riduzione dei passaggi non ha eliminato un'alternativa utile. Riportare conteggi oltre alle percentuali e motivare le eccezioni. Un piccolo pilota orienta le decisioni, non dimostra efficacia generale.
