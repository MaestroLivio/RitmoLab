# Dal modello comune a dodici identità musicali

[Piano principale](README.md) · [88 missioni](esercizi.md)

**Principio di orchestrazione:** prima di aggiungere uno strumento, decidere cosa deve rendere più facile da sentire. Se due parti hanno la stessa funzione, provare a farle entrare in momenti diversi. Le proposte seguenti sono bozze di lavoro per prove musicali, non trascrizioni autenticate né giudizi derivati dall'ascolto di esecuzioni reali.

## 1. Lettura delle partiture generate

*Twinkle* ha un percorso autonomo di 14 lezioni e una forma da concerto di 65 battute; il tema di repertorio è di 12 battute. Gli altri 11 canti usano nove lezioni ciascuno. I dati sotto riguardano il materiale base, non il numero di ripetizioni del karaoke. `b.` = battute, contando anche l'ultima parziale. **V1** = attacchi della melodia. **Scambi** = quante volte V2 passa da sopra a sotto V1 o viceversa tra due attacchi consecutivi, anche fra frasi. **Doppi** = eventi eccedenti gli istanti distinti nella parte parole di L2. **Prolungamenti** = colpi associati a `_`, segno di prosecuzione della sillaba.

| Canto | Metro · b. | V1 | Scambi | Doppi | Prolungamenti | Prima revisione |
|---|---|---:|---:|---:|---:|---|
| Rain, Rain, Go Away | 4/4 · 4 | 26 | 7 | 4 | 2 | Una frase di domanda e una di eco |
| Hot Cross Buns | 4/4 · 4 | 17 | 5 | 4 | 0 | Stabilità della voce di sostegno |
| Fra Martino | 4/4 · 8 | 34 | 12 | 8 | 6 | Distinguere armonia e canone |
| Row, Row, Row Your Boat | 6/8 · 8 | 27 | 6 | 8 | 0 | Due pulsazioni composte |
| Cai, cai, balão | 2/4 · 9 | 30 | 7 | 8 | 0 | Levare e respirazione |
| Na Bahia tem | 2/4 · 8 | 22 | 6 | 8 | 0 | Alternanza e accenti |
| Epo i tai tai e | 4/4 · 8 | 33 | 8 | 8 | 0 | Gesto e frase vocale |
| Hei tama tū tama | 4/4 · 8 + 1 quarto | 39 | 11 | 5 | 0 | Chiusura e ripartenza |
| Peixe Vivo | 2/4 · 33 | 125 | 21 | 32 | 43 | Parole, melismi e sezioni |
| We Wish You a Merry Christmas | 3/4 · 9 | 30 | 7 | 8 | 0 | Levare, Si♭, chiusura |
| Jingle Bells | 4/4 · 16 | 51 | 9 | 16 | 0 | Due riprese diverse per organico |

Riproduzione: [diagnosi.mjs](diagnosi.mjs). Gli scambi non sono automaticamente errori contrappuntistici. Sono punti di ascolto per stabilire se un gruppo inesperto possa conservare la propria linea. Nel modello attuale V2 segue gli stessi attacchi di V1 con una tabella di terze basata sulla nota, non sull'accordo, la frase o la destinazione successiva (`songPieces.js:139–155`). Lo xilofono riprende la melodia, salvo la pausa di *Wish*. La combinazione può aiutare l'imitazione, ma il tutti rischia di nascondere la voce.

### Tre correzioni trasversali prima di riarrangiare

1. **Parola, nota, gesto.** `wordsTrack` aggiunge un clap a ogni nota non di pausa e un piede a ogni inizio di battuta. La consegna parla di sillabe. Per *Peixe* la variante «batti le sillabe» passerebbe da 125 a 82 clap se si escludono tutti i 43 `_`; verificare la sillabazione cantando prima di approvarla. Mantenere anche «batti le note» come esercizio distinto, non mischiare le due verifiche. La sillaba con trattino che inizia un nuovo suono articolato non è un `_`.
2. **Istruzioni su ciò che suona.** `songPieces.js:65–70,115–136` propone la stessa conta Orff a quattro strumenti, ma in 2/4 e 6/8 non ci sono quattro pulsazioni. Il triangolo è a +2 sedicesimi ogni due battute a partire dalla prima, non necessariamente sulle frasi dispari. Creare le frasi di aiuto dagli eventi finali e nominare l'unità: «Legnetti sul secondo passo», «Triangolo sul secondo ottavo del primo gruppo». Indicare sempre eventuali eccezioni dell'ultima battuta.
3. **Prova e concerto.** `buildPart` filtra le pause, ritaglia per battute e ricolloca gli eventi. Una pausa può diventare spazio vuoto; l'ultima battuta corta può apparire intera. Separare durata effettiva, silenzi espliciti, attesa scenica e spazio grafico. Conservare il numero della battuta originale, l'accordo già attivo, l'eventuale levare e la nota legata entrante. Non trasformare una continuazione in un nuovo attacco valutato.

## 2. Come usare le nove lezioni senza ripetere lo stesso compito

| Tappa | Riduzione proposta | Prova che giustifica il passaggio |
|---|---|---|
| L1 Ascolto | Una domanda sulla forma e due ascolti; niente parte intera obbligatoria per «aver ascoltato». | Indica con un gesto il ritorno di una frase. |
| L2 Parole | Prima il parlato, poi mani; piedi a un secondo gruppo. | Distingue parola nuova da nota sulla stessa vocale. |
| L3 Ostinato | Un modulo breve con accenti propri del canto. | Due giri senza seguire involontariamente la melodia. |
| L4 Xilofono | Due versioni della stessa parte: appoggi strutturali o melodia. | Entrata, ultima nota e pausa corrette, bacchette alternate osservate dal docente. |
| L5 Voce B | Prima nota d'appoggio e finale, poi frase. Etichetta «Voce B», non «sotto» se attraversa A. | Si mantiene quando la guida di B viene tolta. |
| L6 Testo | Stesso organico di L2, altro compito: cantare a memoria, senza raddoppio; salto consentito se già acquisito. | Riparte dopo un respiro e si fa capire. |
| L7 Colore | Mostrare esattamente il testo in uso, distinguendo strofa nuova da ripresa. | La nuova entrata timbrica non copre le parole. |
| L8 Accompagnare | L'attuale organico non contiene V1: farne una prova esplicita «sentiamo la melodia dentro di noi». | Il coro rientra sul segnale senza ricominciare. |
| L9 Forma | Sequenza di scene con entrate e uscite, non cinque strati sempre sommati. | Finale condiviso dopo almeno un cambio di organico. |

Per una lezione singola da 35 minuti: L1 (5′), L2 oppure L3 (8′), L4 oppure L5 (8′), piccolo montaggio (10′), ascolto e domanda finale (4′). Contrassegnare le attività svolte, non assegnare d'ufficio il completamento delle nove lezioni. Per classi senza strumenti: voce, gesto e suono sostitutivo, con identica struttura di attacchi.

## 3. Dodici schede di arrangiamento

### 01 · Twinkle, Twinkle, Little Star — imparare la forma

- **BC1–3:** rendere evidente la differenza tra tema di 12 battute e concerto di 65. Tre carte A–B–A per il tema, sei per il concerto. Indicare il passaggio a B con la mano, senza suonare più forte.
- **BC4–7:** separare bordone, xilofono melodico e parti di corpo. Per i bicordi di BC4 offrire una riga per bacchetta o per allievo. Provare i punti di cambio armonico anche senza il pianoforte: evitare una quinta fissa dove disturba l'accordo.
- **BC8–11:** conservare introduzione e alternanza delle strofe. Nella strofa strumentale il coro ascolta e dà il segnale di ritorno; nel passaggio alla strofa media togliere il raddoppio appena entra la voce.
- **BC12–14:** studiare B a ritroso dal finale, riunire solo l'ultimo periodo, poi la forma. Preparare una versione breve introduzione–tema–coda, indicata come riduzione e con progressi distinti.
- **Collaudo:** la scelta di una sezione riporta sempre al punto corrispondente della forma lunga. BC14: silenzi di sezione marcati «ascolta», ultimo gesto e rilascio comuni.

### 02 · Rain, Rain, Go Away — eco e profilo discendente

- Quattro battute: A canta 1 e 3, B risponde 2 e 4 dopo averne ascoltato il modello. Usare il profilo Sol–Mi come richiamo preparatorio, senza ridurre l'intera melodia a due note.
- Prima volta solo voci; seconda, xilofono su arrivi di frase e un piede sul primo tempo. V2 avanzata facoltativa, prima provare una nota comune all'accordo di Do. Per i piccoli omettere il piede durante il canto.
- Verificare i due prolungamenti e le quattro coincidenze. Test didattico: B risponde alla lunghezza giusta senza aspettare la guida. Test tecnico: stessi voti invertendo l'ordine mani/piede.

### 03 · Hot Cross Buns — ascoltare il grado di arrivo

- Inizio di V1 Mi–Re–Do, V2 generata Do–Fa–Mi. Confrontare con una parte che tace sul passaggio centrale e arriva su un suono dell'accordo di chiusura. Far scegliere al gruppo quale versione lascia sentire meglio la discesa.
- Prima esecuzione: canto e legnetti sui passi. Seconda: xilofono risponde alla voce solo alle chiuse e i legnetti tacciono nella frase più fitta. Niente terza voce che raddoppia ogni sillaba.
- Verifica: il gruppo canta l'ultima nota dopo l'interruzione della guida. Nessuna nota di sostegno scelta solo perché è una terza; controllare C/G7 al punto esatto.

### 04 · Fra Martino — eco, canone, armonia

- Due scelte con anteprima sonora: «Stesse note, ingressi diversi» e «Note diverse, insieme». Collegare M28→M30 alla prima; tenere la seconda come laboratorio di armonia.
- Versione a canone: A battute 1–8, B 3–10, con due battute finali di B sola. Non troncare al termine di A. Togliere la guida di A quando entra B; campane leggere soltanto alla conclusione. Avvio facilitato: sola chiamata di due battute e risposta.
- Verifica: A non si ferma all'ingresso di B, B completa il finale. Confrontare le sei continuazioni di sillaba con i colpi delle parole.

### 05 · Row, Row, Row Your Boat — sentire il 6/8

- Quattro frasi di due battute. Visualizzare due archi con tre divisioni ciascuno. Contare «UNO due tre, DUE due tre». Al primo passaggio solo oscillazione, al secondo un gesto grave e uno leggero.
- `Transport.js:7–15` calcola il tempo in quarti e la pulsazione in sei sedicesimi. A ♩=72 sono **48 semiminime puntate al minuto**, non 72. Mostrare ♩.=48 oppure esplicitare la conversione; cambiare l'etichetta non deve accelerare la registrazione.
- Xilofono sugli appoggi delle frasi 1 e 3, voce libera nella frase veloce. Evitare legnetti su tutti i sei ottavi. Verifica: due segnali per battuta e 20 s di musica per otto battute a quel tempo, esclusi conteggio e coda.

### 06 · Cai, cai, balão — preparare il levare

- L'attacco è allo step 6 in una battuta da 8: mostrare «aspetta 1 e 2, entra sull’e del 2». Il gruppo che accompagna può già segnare l'uno: distinguere la sua entrata da quella del coro.
- Nella variante facile il coro canta e l'altro gruppo risponde su «bão» come in R37. Nella media introdurre lo xilofono solo alla risposta. Nel montaggio rispettare gli inizi di frase 0, 22, 38, 52: non sono tutti stanghette.
- Verifica: si può ripetere la seconda frase senza perdere il levare; il gruppo non batte nella pausa di risposta.

### 07 · Na Bahia tem — regolarità sotto una melodia mobile

- Due blocchi di quattro battute. Prima metà: un gruppo tiene i piedi e il secondo risponde sulle cosce. Seconda metà: scambio dei ruoli; la voce resta continua.
- Inserire i legnetti solo al secondo giro, al posto delle cosce. Collegare R9 e R10 con una visualizzazione «una battuta dell'esercizio = due battute del canto» a parità di quarto, segnando l'accento intermedio.
- Verifica: togliere per due battute la pulsazione udibile. I gruppi rientrano insieme, senza trasformare la suddivisione in accelerazione.

### 08 · Epo i tai tai e — canto e coordinazione

- Provare prima le parole a tempo parlato, poi la cellula ritmica R13, infine M15. Partire dagli inizi di frase memorizzati 0, 28, 64, 96; il secondo parte prima della terza battuta.
- Un gruppo esegue il gesto e uno canta. Scambiare soltanto al confine di frase. Sulla ripresa aggiungere una risposta breve dello xilofono negli spazi effettivamente liberi; se la voce è continua, togliere la risposta.
- Verifica: pronuncia e attribuzione riviste con una fonte competente. Presentare la coreografia come proposta scolastica; non attribuirle un'origine tradizionale senza riscontro.

### 09 · Hei tama tū tama — stop e risposta

- Tenere visibili i 132 sedicesimi: otto battute complete e un quarto. Per il ciclo confrontare finale letterale e finale completato da tre pulsazioni di attesa dichiarate. Non aggiungere silenzio invisibile.
- Prima chiamata solo vocale, risposta su due gesti; conservare la separazione fra tamburello e triangolo. Sul segmento finale decidere se il triangolo a +2 è musicale o un residuo della griglia. Proporre la chiusura comune su un solo gesto come alternativa.
- Verifica: la prova isolata, la traccia completa e il karaoke indicano la stessa durata oppure spiegano il diverso raccordo. Confrontare il primo rientro dopo due cicli.

### 10 · Peixe Vivo — respirare in un brano lungo

- 33 battute, 125 attacchi vocali. Verificare con il testo i sette inizi 0, 40, 86, 104, 120, 166, 208. Per 86 e 166 includere l'avvicinamento prima della stanghetta seguente. Offrire «frase», «due frasi», «intero».
- Priorità editoriale: i 43 `_`. Modellare tre eventi distinti: nuovo attacco, nuova sillaba, continuazione della vocale. Sullo schermo mostrare la vocale prolungata; nei gesti lasciare la mano aperta. Non chiedere a tutti simultaneamente i 158 eventi corporei di L2.
- Per la prima esecuzione niente terze continue: sostegno alle chiuse, pause di B fra le frasi, xilofono sui punti di arrivo. Nell'ultima ripresa togliere i piedi e ascoltare il coro. Verifica: collegare due frasi senza troncare vocale o respiro.

### 11 · We Wish You a Merry Christmas — ternario e alterazione

- Preparare due pulsazioni mute e il «We» sul 3, poi «wish» sull'uno. Cerchio ampio sul primo passo e due piccoli; accompagnamento leggero, evitando di accentare allo stesso modo 2 e 3.
- Conservare il Si♭ allo step 66 nella voce e la pausa corrispondente nello xilofono diatonico. Mostrare «qui canta solo la voce» anche nella parte isolata; non sostituire automaticamente con Si naturale. Lasciare la pausa finale di un quarto.
- Quattro strofe: voce sola, risposta ritmica, strumento, tutti con alleggerimento finale. Verifica: sulle tre strofe con parole differenti usare righe finché non è validato ogni attacco sillabico.

### 12 · Jingle Bells — variare una ripresa

- Quattro frasi di quattro battute. Primo coro: voce e pulsazione leggera, accenti non su ogni nota ripetuta. Secondo coro: xilofono su una frase alternata alla voce e piccolo intervento del triangolo alla cadenza.
- A 108 BPM preparare il passaggio a 81 BPM e poi a 108, mantenendo identica la suddivisione. Offrire come opzione intermedia 90–96, non un salto obbligatorio. Sui Mi ripetuti distinguere il canto legato dalla richiesta esplicita di riarticolare.
- Verifica: il testo è lo stesso nelle due riprese, l'organico cambia davvero. Gli alunni riconoscono la seconda anche senza leggere «ripresa».

## 4. Scheda di collaudo per ogni nuova versione musicale

1. **Fonte e testo:** indicare versione, lingua, adattamenti, crediti e revisore. Marcare i punti incerti prima della prova; confrontare pronuncia, accenti e divisione in sillabe con una fonte di riferimento.
2. **Partitura:** verificare singolarmente attacchi, pause, alterazioni, estensione, accordi sui tempi forti, levare e ultima durata. Segnalare le dissonanze; una nota di passaggio risolta non è automaticamente un errore. Verificare V2 cantandola senza V1.
3. **Organico:** per ogni sezione annotare chi dà il via, chi mantiene la pulsazione, chi tace, chi chiude e quali strumenti sono sostituibili. Nessun bambino deve cambiare strumento senza tempo per farlo. Preparare una variante da seduti.
4. **Mix:** ascoltare voce sola, sostegno solo, insieme e insieme senza melodia guida, allo stesso volume percepito; confrontare altoparlante tablet e cassa aula. Se non si distingue il testo, sottrarre prima un raddoppio, poi abbassare l'accompagnamento. Controllare picchi sommati, attacchi duri e coda tagliata.
5. **Coerenza:** confrontare stampa, anteprima, «mia parte», esecuzione, ripetizione A–B e karaoke per la stessa variante. Annotare ogni differenza voluta. Ripetere due volte la giuntura più difficile al 75% e al 100%.
6. **Decisione:** docente e revisore musicale firmano separatamente «eseguibile», «da semplificare» o «da rivedere». Salvare una riga: brano / variante / battuta / problema / scelta / prova / esito. Conservare la versione precedente finché il confronto non è superato.
