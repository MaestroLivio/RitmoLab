# RitmoLab 1.11.2 · Diagnostica e piano di miglioramento

**13 dicembre 2026 · commit `2f3a6ab` · scuola primaria · proposta per la progettazione, la redazione musicale e il collaudo**

**Decisione consigliata: iniziare da una lezione completa e verificabile, non da un'altra serie di livelli.** Il bambino deve sapere quando entrare, poter raggiungere lo strumento senza spostare la pagina, capire perché ha ricevuto un risultato e riprovare il punto giusto. Per l'insegnante, la stessa lezione deve potersi trasformare in musica d'insieme senza dover ricostruire parti, tempo e consegne.

| Per chi | Cosa aprire |
|---|---|
| Direzione e sviluppo | [Priorità](#1-diagnosi-in-breve), [valutazione](#3-correggere-la-valutazione), [sequenza di lavoro](#8-piano-di-lavoro) |
| Docente e autore | [88 schede operative, R1–R48 e M1–M40](esercizi.md) · [12 arrangiamenti e 9 tappe di classe](arrangiamenti.md) |
| Grafica e interazione | [Analisi schermata per schermata](#4-interfaccia-e-carico-cognitivo) · [proposta di layout](#5-progetto-grafico-funzionale) |
| Collaudo | [Diagnosi ripetibile](diagnosi.mjs) · [protocollo iPad](#6-affidabilità-tecnica-e-ipad) · [prove in classe](#9-come-valutare-i-miglioramenti) |

## 1. Diagnosi in breve

**Giudizio didattico:** l'offerta è ricca e permette di partire dal corpo, passare alla voce e agli strumenti, leggere, inventare e suonare insieme. Il punto debole è il significato attribuito alla riuscita. Il programma può premiare chi non rispetta una pausa e penalizzare due gesti simultanei corretti. Questo è più urgente di un nuovo sistema di ricompense.

**Giudizio grafico-funzionale:** la gerarchia è buona localmente, soprattutto nel contrasto del karaoke e nella coppia ascolto/avvio. Nell'insieme, navigazione, titolo, impostazioni e azioni cercano spazio contemporaneamente. Il costo più alto ricade su chi legge lentamente, chi deve alternare lo sguardo tra LIM e strumento e chi usa un tablet orizzontale. In esecuzione, lo spazio dovrebbe passare dai menu alla musica.

**Tre decisioni immediate**

1. **Rendere credibile il risultato.** Correggere simultaneità, silenzi e riconoscimenti prima di modificare soglie o introdurre classifiche.
2. **Riservare uno schermo all'esecuzione.** Rigo scorrevole, segnale di entrata, strumenti e stop sempre raggiungibili. Confermare il funzionamento su iPadOS 17.7 fisico.
3. **Distinguere ripetizione utile e duplicazione.** Una ripresa deve cambiare almeno una richiesta osservabile: meno aiuto, altra rappresentazione, altro ruolo o contesto musicale. Eliminare i passaggi duplicati dell'interfaccia, non la pratica necessaria.

### Cosa conservare e cosa cambiare

| Conservare | Accorpare o togliere dalla vista ordinaria | Aggiungere solo dove serve |
|---|---|---|
| Rigo in movimento, linea fissa, animazioni informative, blocchi e notazione | Titolo ripetuto e doppio invito «Esegui» / «Suona» | Entrata visibile, battuta corrente, stato «ora ascolta» |
| Ascolto della parte, prova libera, velocità e selezione A–B | Impostazioni sparse, tre modi di indicare il tempo senza relazione esplicita | Ripartenza dal punto critico, tempo effettivo condiviso |
| Pad, MIDI, canto, microfono percussivo, tastiera e xilofono | Due comandi equivalenti con un solo gesto; pulsante generico dominante nei compiti multigesto | Indicazione del tipo di evidenza raccolta |
| Strumenti docente, modalità classe, progetti, stampa, registrazione | Azioni amministrative nell'intestazione durante la prova | Riepilogo docente, recupero bozza e conferma di salvataggio |
| 12 canti, percorso esteso di *Twinkle*, differenze di stile | Bivio obbligato «Twinkle / gli altri 11», ripetizione identica di spiegazioni | Biblioteca comune, ponti 3/4 e 6/8, parti per gruppi |

## 2. Evidenze e limiti

Revisione del codice applicativo, dei dati generati, della documentazione precedente e dei flussi principali nella versione locale. `npm test` superato: controllo integrità del curriculum e 19 test del runner. A parte, `node docs/improvement-plan/1.11.2/diagnosi.mjs` ricava i conteggi e riproduce le controprove qui sotto. Non modifica dati. Le controprove descrivono il comportamento corrente, **non** sono aspettative da congelare come corrette.

WebKit desktop, finestre in pixel CSS, profili nuovi: 1024×768 e 320×640 con touch emulato, 1366×768 desktop. Apertura R1, avvio, passaggio a Brani, Karaoke e Laboratorio; prova aggiuntiva di R1 limitata a due battute. [R1 pronta](evidenze/aH.png) · [Conteggio](evidenze/aS.png) · [Biblioteca](evidenze/aB.png) · [Karaoke](evidenze/aP.png) · [Laboratorio](evidenze/aL.png). Le immagini sono dello stato attuale, non di un prototipo.

Nessuna prova diretta su iPadOS 17.7, aula, voci infantili, dispositivi MIDI fisici, tecnologie assistive o installer in questa sessione. Le verifiche musicali riguardano eventi e struttura, non sostituiscono ascolto, esecuzione e revisione delle fonti. Le soglie e le stime successive sono obiettivi da validare. Non si presume risolto il problema iPad dopo la 1.11.2.

### Quadro quantitativo

| Misura ricalcolata | Lettura didattica |
|---|---|
| 48 missioni ritmiche + 40 melodiche; 70 esecuzioni (79,5%), 11 ricostruzioni, 3 dettati a scelta, 4 composizioni | Inserire ascolto discriminante e invenzione **dentro** le esecuzioni. R45 resta un dettato per ricostruzione. |
| 43 accompagnamenti, 25 incisi, 16 preparatori, 4 studi integrali | Spiegare «suoni con il canto» oppure «suoni la melodia». La distinzione è più utile del solo nome del brano. |
| 75 missioni in 4/4 e 13 in 2/4. In 32 il metro differisce dal canto | Non correggere meccanicamente il raggruppamento. Far sentire l'accento intermedio e preparare separatamente 3/4 e 6/8. |
| 66 sequenze principali distinte fra 70 esecuzioni. Coppie R9/R14, R25/R27, M9/M17, M10/M14 | Cambiare il compito della seconda occorrenza. La firma ignora base, BPM, lettura, testo e secondo rigo. |
| 11 esecuzioni con pause esplicite; 13 con almeno un suono di un sedicesimo | Il silenzio e le suddivisioni rapide meritano verifiche specifiche, non la sola percentuale globale. |
| 113 lezioni di classe: 14 + 11×9. 271 occorrenze di parti: 40 + 231; rispettivamente 20 e 52 firme distinte nei due insiemi | Riutilizzare una frase è opportuno. Mostrare cosa cambia in quella lezione senza obbligare a rifare la medesima prova solistica. |
| 31 occorrenze con eventi simultanei, 9 in *Twinkle* e 22 negli altri canti | Nessuna delle 70 esecuzioni curricolari ha simultaneità nella parte bersaglio: il collaudo dei soli livelli non intercetta questo rischio. |
| Karaoke: 25 strofe/riprese, 12 con parole diverse dalla prima | Mantenere l'evidenziazione per riga dove manca una scansione verificata. Non spacciare il calcolo per una sincronizzazione sillabica. |

La firma confronta metro e sequenza dei campi step, durata, altezza, alterazione, suono e pausa nell'ordine dei dati. Non equivale a identità musicale assoluta. Per le differenze di metro e le battute senza attacchi, lo script stampa gli ID. Confronto con [diagnosi 1.9.6](../diagnostica-1.9.6.md): sono già presenti l'avvio diretto di R1, la distinzione della prova di pulsazione, gli strumenti per la pratica, il canto valutato e la calibrazione percussiva. Il piano non li rimette in lista come funzioni mancanti.

## 3. Correggere la valutazione

### 3.1 Controprove e decisioni

| Priorità | Prova sul motore o sul validatore | Esito nella 1.11.2 | Comportamento richiesto |
|---|---|---|---|
| P0 | R37, colpo preciso su tutti gli 8 quarti, compresi i 4 silenzi | 92/100, 3 stelle; 4 extra | Dire «Hai trovato i 4 inizi. Sul 2 restano 4 pause da fare». Non certificare il silenzio. |
| P0 | R1, 16 colpi regolari anziché 4 | 76/100, 2 stelle; 12 extra | Riconoscere la pulsazione e riproporre l'uno. Non equiparare un attacco lungo a una pausa scritta. |
| P0 | *Rain* L2, 30 eventi precisi; cambia soltanto l'ordine d'arrivo agli stessi istanti | Mani prima: 100; piedi prima: 73, 8 gesti errati | Risultato identico e pieno nei due ordini; se manca il piede, evidenziare solo quello. |
| P1 | R34, simulazione per famiglie: mani al posto di dita | 100, 3 stelle. Il sensore tratta entrambi come acuti | È corretto per la famiglia. Non affermare di aver distinto i gesti. Conservare il riscontro già presente nel pannello anche nella scheda storica. |
| P1 | R46, R47, R48: invio del solo primo suono del modello | Tutti accettati dal validatore; M40 invece chiede la seconda voce | Separare bozza valida, rispetto della consegna e valutazione creativa. |
| P1 | Lettura dei gestori di completamento dei brani | `accuracy >= 1` su scala 0–100 per «perfetta»; riepilogo degli 11 canti su liste sempre vuote | Trasmettere l'esito esatto; contare i brani realmente avviati con almeno una parte riuscita, decidendo esplicitamente se il traguardo copre tutti e 12. |

**Perché accade.** `RhythmEvaluator.js:108–145,442–479` prende il primo evento non assegnato alla distanza minima, poi controlla l'identità. Ogni extra costa due punti, qualsiasi sia la lunghezza della prova. Una stella parte da 35; `RhythmTapGame.jsx:531–549` può notificare il completamento già a una stella sull'intera parte. `WrittenExercise.js:17–25` non verifica la domanda/risposta o l'organico. `App.jsx:527–530` registra il lavoro scritto come completato senza stelle: **preservare questa distinzione**.

### 3.2 Nuovo contratto didattico

**Prima della prova** dichiarare una sola abilità principale e il canale osservabile. **Dopo**, dare un fatto riuscito, una correzione localizzata e un'azione. Gli indicatori dettagliati sono accessibili al docente.

| Canale | Si può dire | Non dedurre |
|---|---|---|
| Un tasto / spazio | «Hai seguito 6 attacchi su 8» | Quale parte del corpo ha suonato |
| Pad distinti / MIDI | «Il pad o il tasto scelto corrisponde alla parte» | Qualità del movimento, diteggiatura o intensità se non misurata |
| Microfono percussivo | «Ho rilevato un suono grave, medio o acuto» | Distinzione fra mani e schiocco, o esecutori simultanei |
| Canto | «La voce rilevata è vicina alla nota attesa» | Quale bambino del coro canta, qualità del testo o respirazione |
| Scrittura e composizione | «La battuta è completa» o «corrisponde al modello» | Valore artistico, intenzione o autonomia |

**Algoritmo da prototipare e confrontare in parallelo al vecchio, senza riscrivere i progressi:**

1. Preparare gruppi di attacchi attesi allo stesso istante, per voce e ruolo assegnato. Separare le durate risuonanti dalle finestre di silenzio e dalle attese dell'altra parte.
2. Calcolare lo scarto rispetto all'orologio udibile. Per eventi vicini limitare l'area di attribuzione con i punti medi locali; non permettere che il gesto giusto molto più lontano assorba un attacco vicino sbagliato. Per R22 il sedicesimo dura circa 163 ms, contro tolleranze iniziali ±240/380 ms (`SettingsManager.js:12–25,56`). Non imporre a un principiante una soglia di 80 ms: rallentare, ridurre la cellula o valutare il gruppo quando la distinzione individuale non è sostenibile.
3. A parità di gruppo, abbinare prima identità compatibili e poi scarto minimo, una volta per evento. Gestire la coppia in entrambi gli ordini e con piccoli scarti simulati di 10/30/60 ms; riscontro tattile/sonoro immediato, giudizio consolidato alla chiusura del gruppo. Testare anche un gesto mancante, doppio e scambiato. Per due suoni simultanei non distinguibili dal microfono, offrire una sola parte o esecuzione collettiva osservata.
4. Contare a parte attacchi centrati, eventi in più, silenzi rispettati e identità corretta fra quelle osservabili. Nessun doppio addebito per lo stesso colpo. Escludere il conteggio iniziale; distinguere da una pausa scritta iniziale, oggi a rischio perché `isInputOpen` dipende dal primo attacco. Calibrare un piccolo margine ai bordi e distinguere nuova percussione da coda sonora.
5. Per compiti di selezione come R1 mostrare due numeri: copertura `4/4` e colpi richiesti fra quelli eseguiti `4/16`. Per R37 mostrare `4/4 attacchi`, `0/4 pause`. Come **ipotesi di partenza** richiedere 3 su 4 elementi bersaglio riusciti per «obiettivo raggiunto»; per R1 anche almeno 75% di colpi pertinenti. Sperimentare prima su questi due casi, senza generalizzare la soglia alle prove brevi o al canto.
6. Tenere separati «hai provato», «riuscito con guida», «riuscito in autonomia» e «osservato dal docente». Una prova A–B non certifica l'intero. Nessun blocco permanente: pratica libera e passaggio docente disponibili. Livelli già aperti restano tali. Se la rilevazione non è affidabile, offrire «Passa ai pad» e non una bocciatura.

### 3.3 Esempi di restituzione

| Situazione | Prima riga | Azione principale |
|---|---|---|
| R1 regolare ma troppo fitto | «Hai tenuto il passo. Adesso batti solo sul numero 1.» | Prova due battute con i numeri |
| R37 colpo sul riposo | «Nella battuta 2 apri le mani sul 2.» | Ascolta e prova 1–2 |
| R34 timbro ambiguo | «Il tempo c’è. Per distinguere mani e dita scegli i due pad.» | Prova con i pad |
| M28 coda di B | «Hai finito la tua frase. Ascolta il gruppo B.» | Scambia la parte |
| M1 altezza incerta | «Ascolta il Mi, poi scendi dal Sol.» | Ascolta le due note |
| Segnale insufficiente | «Non sento bene la voce. Prova vicino al microfono o usa i tasti.» | Controlla il suono |

Per scegliere il passaggio: cercare la prima difficoltà ripetuta, preferire una singola battuta con una di preparazione, includere levare e legature. Se non c'è un errore dominante, offrire l'intero con un aiuto in meno. Ripristinare tempo e intervallo iniziali al ritorno. Non far partire audio o microfono a sorpresa.

## 4. Interfaccia e carico cognitivo

Scala euristica, non misurata su alunni: **A** alto, **M** medio, **B** basso. Colonne nell'ordine: decisioni / memoria / concetti nuovi / numero di passaggi / lettura / complessità visiva. Gravità critica = può impedire il compito, alta = lo ostacola, media = attrito. Le schermate non fotografate sono valutate dal codice e dalle consegne.

| Schermata | D/M/C/P/L/V | Gravità e utenti più esposti | Intervento verificabile |
|---|---|---|---|
| Avvio e R1 | A/M/A/M/M/A | Alta, prima lettura e telefono | Un solo titolo, un esempio di 4 pulsazioni, ingresso diretto. Avvio e ascolto raggiungibili senza cercare opzioni. |
| Scelta livello | M/A/M/M/A/M | Alta, docente che cerca un'abilità | Filtri per obiettivo e strumento; mostrare ripresa, pratica o verifica e motivo del blocco. Ritorno alla stessa area. |
| Prima della missione | A/M/A/M/A/A | Alta, nuovi utenti | Scelta del mezzo prima del via, strumenti avanzati richiusi. Eliminare il conflitto linguistico tra «Esegui il Ritmo» e avvio, anche nelle melodie. |
| Conteggio e rigo | M/A/A/B/M/A | Critica se pad o segnale non visibili, touch e LIM | Modalità palco automatica, senza necessità di scroll dopo il via. |
| Calibrazione | A/A/A/A/A/M | Alta, classe rumorosa | Tre momenti guidati: silenzio, tre colpi, conferma. Valore numerico sotto «Regola a mano». |
| Risultato | M/A/M/M/M/M | Alta, chi non sa dove riprovare | Una frase leggibile e accesso diretto alla battuta. Stelle e statistiche secondarie. |
| Dettato | M/A/M/M/M/M | Alta, memoria uditiva | Riascolto senza penalità; confronto di due alternative dopo l'errore; soluzione solo su richiesta. |
| Ricostruzione | A/A/A/A/M/A | Alta, principianti | Un unico comando «Controlla», evidenziare la battuta e consentire annulla. Distinguere griglia vuota da pausa. |
| Laboratorio | A/A/A/A/A/A | Alta, bambini e tastiera | Mostrare solo tracce scelte; MIDI e alterazioni contestuali. Progetto sempre nominabile e recuperabile. |
| Biblioteca e lezione | A/A/A/A/A/A | Alta, docenti con poco tempo | Una biblioteca, una scheda per canto, accesso diretto a parte, lezione o concerto. |
| Karaoke | M/M/M/B/M/M | Media, fondo aula | Rendere riconoscibili gesto prossimo, ritornello e rientro; nascondere la configurazione dopo il via. |
| Registrazioni e archivio | M/A/M/A/M/M | Alta, dispositivo condiviso | Distinguere ascolto dal vivo da registrazione salvata. Conferma o annullamento per eliminare. |
| Impostazioni, premi e progresso | A/A/A/M/A/A | Alta, adulto che interpreta i dati | Distinguere ultimo tentativo, miglior prova, lavoro scritto e passaggio docente. Esplicitare cosa contiene la copia. |

### Misure dello schermo

| Finestra | Bordo inferiore «Suona a tempo» in R1 pronta | Fondo rigo al conteggio | Fondo pad | Implicazione |
|---|---:|---:|---:|---|
| 1024×768 touch | 458 | 639 | 847 | Restano fuori 79 px del gruppo pad. Il rigo è visibile: problema distinto da un rigo immobile. |
| 320×640 touch | 797 | 379 | 619 | Per avviare occorre scendere; dopo il clic il contenuto si ricompone. |
| 1366×768 desktop | 399 | 576 | 770 | Margine insufficiente, verificare anche con testo ingrandito. |

Coordinate rispetto alla finestra, non al documento; valori arrotondati. Prova dall'inizio pagina su R1 e lettura dei rettangoli di `.practice-rail` e `.exercise-pads` circa 420 ms dopo l'avvio. Dopo aver aperto il pannello A–B a 1024 il fondo dei pad era invece a 734 con scorrimento verticale di 113 px: la posizione precedente incide. Non correggere con uno spostamento fisso di 79 px. In tutte e tre le finestre la larghezza del documento coincideva con quella della finestra: questo non esclude ritagli interni.

## 5. Progetto grafico-funzionale

### A. Struttura e priorità

**Da fermo:** mantenere quattro destinazioni, chiamate «Impara», «Brani», «Karaoke», «Crea». Aggiungere «Riprendi» nell'area corrente, non una nuova home. Un solo accesso «Docente» raccoglie classe, stampa, gestione progressi e repertorio per gruppi. Audio e stop restano accessibili; impostazioni, premi e archivio sono disponibili in «Altro» su schermi stretti. Etichette sempre comprensibili senza riconoscere un'emoji.

**Prima dell'esecuzione, esempio R1:**

```text
Impara  /  Ritmo  /  R1                              Cambia esercizio
Il battito del cuore                                Twinkle · 4/4
Batti sull’1. Conta gli altri tre tempi a mani aperte.
        [1 · MANI]       2         3         4
Suono con: [Pad Mani ▾]                      ♩ 75 · Tutte le battute
[Ascolta la mia parte]   [Prova senza voto]   [Inizia con conteggio]
▸ Tempo e battute        ▸ Spartito e guida
```

Il selettore del mezzo deve modificare insieme istruzioni, icona e uscita audio. Oggi `levelArrangement` cambia R1 da mani a legnetti, ma la descrizione continua a dire «Batti le mani». Derivare l'imperativo dal ruolo effettivo, non sostituire parole indiscriminatamente nel testo del canto. Esempio: «Suona i legnetti sull’1». Conservare termini musicali corretti nella guida per il docente.

**In esecuzione, esempio R37:**

```text
[Ferma]    R37 · Suono e silenzio      2 di 4      ♩ 85
           1  BATTI                    2  MANI APERTE
     │ linea       ●────        [pausa]       ●────       ←
     │
     └──────────── avanzamento · battuta corrente ─────────
                  [ MANI · tocca qui ]
```

- Su 1024×768 riservare orientativamente 56 px a trasporto, 56 a conteggio/riscontro, 260 alla zona musicale, 56 a progresso e 180 ai pad: 608 px, 160 di margine per spazi e varianti. Sono budget, non altezze fisse. Togliere prima titolo duplicato, menu, aiuti di tastiera su touch e righe non pertinenti, non rimpicciolire sistematicamente tutto.
- Predisporre la scena **prima** del conteggio: portare il contenitore in vista, misurare dopo il cambio di stato, mantenere gli strumenti fermi durante il passaggio da «4–3–2–1» al feedback. Interrompere senza assegnare voto se rotazione o perdita del contesto rende impossibile proseguire.
- Un solo pad quando l'azione è unica; spazio come scorciatoia equivalente. Se ci sono più gesti, i pad restano distinti e «Solo pulsazione» è una scelta prima del via, non un grande concorrente verde. Su touch, non consumare una riga per «Barra spaziatrice». I comandi vocali mostrano invece nota attesa, suono rilevato e stato del segnale.
- Preservare movimento continuo, accordi e testo quando utili; niente ritorno al rigo congelato. Sul livello iniziale privilegiare il gesto: diminuire il peso di sigle e dinamiche non richieste. Se il docente seleziona il lavoro armonico mantenere accordi ben leggibili e allineati. Per blocchi molto lunghi ancorare il simbolo al bordo di attacco: in R1, durante il conteggio, il centro con l'icona è ancora fuori campo.
- A 320 px e testo 200% priorità a stop, segnale, rigo e mezzo attivo. Se il set completo non entra, offrire prima di partire una parte ridotta o un orientamento più adatto; mantenere lo scorrimento normale per guida, impostazioni e contenuti estesi. Non disabilitare lo zoom.

### B. Linguaggio visivo

| Elemento | Specifica da prototipare | Verifica |
|---|---|---|
| Colore | Viola scuro per azione primaria e navigazione selezionata, ambra per preparazione, verde per entrata, mattone per errore accompagnato da testo. Colori delle note separati dagli stati. | Contrasto obiettivo 4,5:1 per testo ordinario, 3:1 per testo grande e indicatori necessari; prova in scala di grigi e su proiettore. |
| Tipografia | Corpo 1rem, consegna 1,125–1,25rem, titolo 1,5rem, conteggio almeno 2rem. In modalità LIM ingrandire anzitutto consegna, nota attesa e gesto. | Niente istruzioni essenziali a 9–11 px; controllare accenti, Si♭, Do acuto e titoli lunghi con testo al 130% e 200%. |
| Spazio | Modulo 4/8/16/24; una superficie per compito, bordo o ombra, non entrambi su ogni livello. Allineare il margine di nota, accordo e linea. | Un'azione dominante per stato. Nessun cambiamento di posizione del pad a feedback variabile. |
| Tocco | Obiettivo 48×48 px per comandi, almeno 72 px di altezza sui pad principali, distanza iniziale 8 px. | Dita vicine, due mani e puntatore: nessun doppio evento, stop separato dai pad. |
| Movimento | Gli attacchi si muovono; il punto da colpire e i comandi restano fermi. Far apparire i premi solo a frase finita. | Nessun coriandolo durante la lettura; riscontro non copre la nota successiva. |
| Focus e voce | Focus su titolo o azione logica dopo cambio vista, ritorno al comando di apertura. Annunciare inizio, errore tecnico e sintesi finale, non ogni fotogramma. | Percorso completo con Tab, Invio, Spazio ed Esc, senza suonare dietro una finestra. Verificare anche con lettore di schermo. |

### C. Altre viste e riduzioni

- **Biblioteca:** una griglia di 12 titoli con metro, difficoltà motivata («levare», «due voci»), tempo necessario, strumenti e «Riprendi». Scheda a tre viste «Ascolta / Prepara le parti / Insieme». Etichettare 14 lezioni o 9 lezioni sulla singola scheda. Riutilizzare gli stessi comandi senza uniformare la forma musicale. Tornare allo stesso canto, gruppo e posizione della lista.
- **Karaoke:** conservare il palco scuro. Dare al prossimo gesto una sagoma e un nome leggibili da lontano; evidenziare quello attuale con forma e dimensione. Una sola azione di avvio, opzioni guida, colpi e microfono prima del via. Se il testo è sincronizzato per righe, indicarlo. Aggiungere anteprima del prossimo ingresso, non un altro pannello di punteggio.
- **Laboratorio:** all'apertura proporre «Ritmo / Melodia / Due voci» dentro il foglio, senza procedura obbligatoria. In ritmo mostrare prima tre righe scelte e «Aggiungi strumento». In melodia mostrare alterazioni e registro. Con MIDI assente riunire i comandi disabilitati in una voce informativa. «Verifica» che apre un pannello diventa «Analizza battuta»; «Confronta col modello» resta l'azione della missione. Conservare undo, redo, ascolto e salvataggio immediatamente riconoscibili.
- **Dettato e scrittura:** in una prova autonoma non mostrare la partitura bersaglio passando alla scheda Partitura prima della risposta; consentire «Mostra con aiuto» esplicito. R43 e R44 hanno entrambe B corretta, M38 ha due opzioni. Variare ordine a tentativo nuovo, non durante la selezione. Una risposta corretta oggi vale subito 100/3 stelle: distinguere riconoscimento da riproduzione, non moltiplicare quiz casuali.
- **Docente e archivi:** etichette «Ascolta dal microfono» e «Registra e salva» distinte. Copia con elenco degli archivi inclusi: livelli e progetti non equivalgono a parti, premi, impostazioni e audio. Salvare una bozza prima di cambiare contesto; se la memoria è piena non mostrare successo, offrire esportazione. Confermare l'eliminazione con il nome del file o consentire annullamento. Nessuna registrazione automatica delle prove.

## 6. Affidabilità tecnica e iPad

### Prova discriminante sull'iPad 17.7

La 1.11.2 ha un controllo di coerenza fra tempo di uscita e tempo audio, e la 1.11.1 ha introdotto il recupero tramite timer. Sono protezioni, non una diagnosi del dispositivo. Il timer viene controllato ogni 20 ms ma interviene dopo oltre 90 ms senza aggiornamento: in emergenza si possono avere circa dieci aggiornamenti al secondo, non cinquanta. Inoltre il rilevatore del microfono usa ancora un ciclo di animazione proprio. Non confondere avanzamento del rigo e nuovi dati vocali.

1. Annotare versione visibile, iPad, orientamento, Safari o app Home, uscita integrata o Bluetooth, modalità di ingresso e alimentazione. Prima prova R1 intera al 100%, senza microfono, uscita integrata e schermata in primo piano. Cronometrare tre prove. Attesi conteggio di quattro quarti (3,2 s), musica di 12,8 s, più preparazione e margine finale.
2. Verificare separatamente: numero del conteggio, bordo sinistro del primo blocco rispetto alla linea, accordo, barra, risposta del pad e comparsa dei risultati. Registrare ciò che si vede; il cambiamento di una proprietà nel codice non prova il ridisegno fisico.
3. Ripetere con figure convenzionali e poi M1 per separare blocchi, simboli e melodie. Solo dopo provare passaggio A–B, microfono, ritorno da blocco schermo e audio esterno. Cambiare una sola variabile alla volta.
4. Predisporre una diagnostica docente locale attivabile, disattivata all'avvio: versione e stato offline, tempo audio e di uscita, sorgente temporale scelta, posizione musicale, intervallo tra aggiornamenti, larghezza rigo, coordinata nota campione, ultimo rilevamento microfonico, visibilità pagina. Campionamento aggregato, esportazione manuale senza audio né nominativi.

| Osservazione | Controllo successivo | Decisione |
|---|---|---|
| Versione mancante o diversa | Verificare URL, rete, risorse e versione del pacchetto in uso | Aggiornare in modo controllato; non cancellare progressi per diagnosi. |
| Suono presente, conteggio e barra fermi | Confrontare orologio audio, timestamp, callback e stato della sessione | Isolare l'origine del blocco prima di cambiare di nuovo le tolleranze. |
| Barra avanza, note ferme | Confrontare `scoreStep`, larghezza, posizione DOM e immagine reale; provare blocchi e SVG | Se i valori si muovono ma i pixel no, provare rendering alternativo su una sola corsia. |
| Note scorrono, pad tagliati | Rettangoli e posizione verticale prima e dopo l'avvio | Correggere il layout del palco; non toccare il tempo audio. |
| Pad regolari, solo microfono anomalo | Età dell'ultimo campione, permesso, rumore, rientro della base | Sospendere la valutazione se il dato è vecchio; non riusare indefinitamente la stessa altezza. |
| Dopo una sospensione salta alla fine | Confrontare avanzamento reale e visibilità; controllare callback duplicate | Offrire ripartenza con conteggio, senza registrare una prova involontaria. |

### Ottimizzazione con misure prima e dopo

- **Avvio:** `AudioEngine.js:58–70` attende tutti i campioni. Misurare dieci avvii a freddo e dieci a caldo. Provare un campione estraneo alla missione mancante: rendere prioritari metronomo e timbri richiesti, caricare gli altri dopo. Se manca un timbro necessario, segnalare quale, riprovare oppure offrire un'alternativa dichiarata.
- **Rendering:** profilare R1, R22, M39, *Peixe* L9 e *Wish* karaoke. Misurare aggiornamenti, intervallo al 95° percentile, blocchi oltre 100 ms e memoria dopo dieci riavvii. `sliceNotes` in A–B ricrea liste; `ExerciseLyrics` misura le sillabe quando cambiano le parole. Stabilizzare i dati per intervallo e misurare solo a cambio di testo, font o dimensione. Limitare il lavoro alle note vicine al rigo solo se il profilo lo giustifica.
- **Tempo e ingresso:** separare la valutazione della validità del timestamp corrente dalla traduzione di un evento passato. Verificare scarti a cavallo dei 500 ms e ripresa dei frame: niente salti all'indietro, note duplicate o doppia chiusura. Provare Bluetooth e altoparlante separatamente. Non correggere l'audio già sincronizzato per compensare un pad fuori vista.
- **Offline e aggiornamento:** distinguere connettività da disponibilità reale dei file. `public/sw.js` tollera risorse mancanti; `OfflineBadge` mostra lo stato di rete. Provare prima visita, riapertura offline dopo caricamento completo, download interrotto, nuova versione con vecchia scheda aperta. Indicare «Pronto senza rete» solo dopo aver verificato il materiale necessario.
- **Dati:** migrazione additiva con versione della regola di valutazione e metodo d'ingresso. Conservare record pregressi e marcatura «risultato precedente» senza inventare dettagli mancanti. Verificare copia, ripristino, spazio esaurito, vecchi progetti, revoca del microfono e cambio di utente su device condiviso. Privilegiare un riepilogo locale e anonimo; nessun account necessario.

## 7. Riferimenti per chi implementa

Percorsi e righe riferiti al commit di analisi. Sono rilievi puntuali, non una certificazione di conformità.

### src/App.jsx
src/App.jsx:115 - M32 precarica la prima voce: proteggerla nella prova guidata.

src/App.jsx:395 - Partitura disponibile anche nel dettato: distinguere consultazione assistita da verifica.

src/App.jsx:419 - «Esegui il Ritmo» anche per la melodia: preferire «Esercizio» e un solo vero avvio.

### src/components/RhythmTapGame.jsx
src/components/RhythmTapGame.jsx:173 - intervallo basato sugli inizi: gestire attese senza bersagli e continuazioni entranti.

src/components/RhythmTapGame.jsx:297 - scorciatoie escluse sui pulsanti: verificare il focus dopo una pressione e il successivo uso dei tasti.

src/components/RhythmTapGame.jsx:1089 - esclusione basata sull'inizio del blocco: verificare se i blocchi lunghi scompaiono prima della fine e definire se indicano inizio o tenuta.

src/components/RhythmTapGame.jsx:1235 - pad universale accanto a gesti specifici: chiarire l'effetto sul risultato prima del via.

src/components/RhythmTapGame.jsx:1297 - suggerimento generico: ricavare battuta, tipo di errore e ripartenza.

### src/components/SongPieces.jsx
src/components/SongPieces.jsx:172 - tempo di ascolto locale; a riga 504 la prova riceve la parte originale. Rendere esplicito se si applica anche alla prova.

src/components/SongPieces.jsx:225 - riepilogo con lista sempre vuota: usare le parti effettive.

src/components/SongPieces.jsx:230 - esecuzione perfetta calcolata come accuratezza ≥1 anziché risultato pieno.

### src/components/CompletePieces.jsx
src/components/CompletePieces.jsx:211 - stessa incongruenza sulla precisione; centralizzare la regola e il conteggio dei canti.

### src/components/GridEditor.jsx
src/components/GridEditor.jsx:844 - «Verifica» apre un pannello mentre un altro comando confronta il modello.

src/components/GridEditor.jsx:863 - strumenti MIDI occupano spazio anche quando indisponibili.

### src/components/ProjectManagerModal.jsx
src/components/ProjectManagerModal.jsx:245 - riga con `div` cliccabile: creare un pulsante di apertura con nome della partitura, distinto dai comandi secondari e raggiungibile da tastiera.

### src/components/RecordingPanel.jsx
src/components/RecordingPanel.jsx:90 - rimozione immediata: aggiungere conferma o recupero.

src/components/RecordingPanel.jsx:124 - nomi ripetuti «Ascolta» e «Elimina»: includere il titolo nella denominazione accessibile.

### src/index.css
src/index.css:189 - etichette delle note a 9 px: controllare leggibilità su LIM e ingrandimento.

### src/engine/LevelManager.js
src/engine/LevelManager.js:66 - il fallimento della persistenza viene scritto in console: restituire lo stato alla vista e offrire una copia.

## 8. Piano di lavoro

P0 = interventi da concludere prima di estendere la valutazione; P1 = qualità della lezione ordinaria; P2 = estensione dopo il pilota. **S** 1–2, **M** 3–5, **L** 6–10 giornate-persona indicative per il perimetro descritto, non preventivi. Esclusi attese di aula, acquisizione dispositivi e riscrittura integrale delle partiture. D = didattica, U = interfaccia, T = sviluppo, Mᵤ = musicista, Q = collaudo. Eseguire i cicli in base ai criteri di uscita, non a una data prefissata.

| ID | Priorità · impegno · responsabile | Consegnabile | Dipende da | Criterio di uscita |
|---|---|---|---|---|
| 01 | P0 · S · Q+D | Corpus di controprove con eventi attesi ed errati | — | Riprodotti R1, R37, Rain, R34, R46–48; inclusi controlli positivi. |
| 02 | P0 · M · T+Q | Diagnostica locale e sessione iPad reale | — | Traccia minima confrontabile e caso classificato; se manca il dispositivo, resta aperto. |
| 03 | P0 · M · T+Mᵤ | Abbinamento di eventi simultanei | 01 | Rain 100 nei due ordini; prova su bicordi BC4, su evento mancante e su doppio colpo. |
| 04 | P0 · L · D+T | Regole per attacco, non-ribattuto e pausa | 01 | R1 e R37 distinguono precisione da selettività; nessuna regressione su legato e attacchi rapidi. |
| 05 | P0 · M · U+T | Palco per R1, R34, M1, M39 | — | Conteggio, bersaglio, stop e mezzo attivo visibili insieme, anche da A–B. |
| 06 | P1 · S · T+Q | Correzione badge e conteggi | 01 | Prove 76/99/100, due parti stesso canto, tutti i canti, riapertura e dati precedenti. |
| 07 | P1 · M · D+U | Scheda unica e linguaggio per i primi otto livelli di ciascuna area | 05 | Un titolo, mezzo e consegna coerenti in corpo/Orff/voce; nessun simbolo redazionale. |
| 08 | P1 · M · U+T | Risultato azionabile e ripresa A–B | 03,04,05 | Dalla correzione alla battuta in un'azione; nessuno sblocco involontario. |
| 09 | P1 · M · D+T | Dettati e criteri compositivi | 01 | Una nota incompleta non chiude R47; semibreve ammessa in R46; salvataggio libero sempre possibile. |
| 10 | P1 · M · T+Q | Qualità segnale e calibrazione guidata | 02,04 | Nessun premio da dato vecchio; rumore, rifiuto e revoca hanno uscita verso pad. |
| 11 | P1 · M · D+Mᵤ | Due ponti metrici e testo generato dai ruoli | 07 | Row in due pulsazioni, Wish in tre; conta pertinente in corpo e Orff. |
| 12 | P1 · L · Mᵤ+D | Pilota Rain, Peixe, Fra, Wish | 03,11 | Quattro schede firmate con prove strumento, voce, sillabazione, giuntura e stampa. |
| 13 | P1 · M · U+T | Biblioteca e trasporto comuni | 05,07 | Ritorno alla parte, tempo coerente e progressi distinti per contesto. |
| 14 | P1 · M · U+T | Editor contestuale e accesso tastiera | 09 | Creare, correggere e riaprire senza mouse; verificare doppio rigo 1024×600 al 130%. |
| 15 | P1 · M · T+Q | Archivio, registrazioni e recupero | — | Cancellazione recuperabile, errore di scrittura visibile, importazione senza perdita silenziosa. |
| 16 | P1 · M · T+Q | Avvio e offline parziale | 02 | Cold start misurato e prova di un campione non richiesto assente. |
| 17 | P2 · M · U+Mᵤ | Karaoke, leggibilità LIM e prima revisione strofe | 11,12 | Riga dichiarata quando manca scansione; rientri verificati sul proiettore. |
| 18 | P2 · M per lotto · D+Mᵤ | Estensione per lotti di 8 missioni o 2 brani | 08,12,13 | Per ciascun lotto revisione incrociata, prova in aula e confronto con la versione precedente. |
| 19 | P2 · M · T+Q | Ottimizzazioni guidate dal profilo | 02,05,16 | Miglioramento misurato sui casi lenti; nessuna alterazione del tempo musicale. |

**Ciclo 1 — riproducibilità.** 01, 02 e bozza 05 in parallelo. Far vedere al docente due riprese dello stesso errore e concordare cosa deve essere premiato. Uscita: riferimento condiviso e primo confronto sull'iPad.

**Ciclo 2 — attendibilità.** 03–06; collaudo su vecchia e nuova regola con lo stesso flusso di eventi. Provare la schermata con una mano, due mani e nessun microfono. Se il caso iPad resta aperto, non dichiararlo risolto nelle note di versione.

**Ciclo 3 — lezione completa.** 07–11 e 15–16 secondo disponibilità. Un bambino deve poter fare il ciclo esempio → esecuzione → correzione → riprova. Prima di ampliare il catalogo verificare se l'insegnante sa spiegare ogni risultato.

**Ciclo 4 — dalla classe al concerto.** 12–14 e 17. Usare il percorso esteso di *Twinkle* come controllo di non regressione. Validare il 6/8 con *Row* anche se non si è ancora riscritto l'arrangiamento integrale.

**Ciclo 5 — estensione.** Solo dopo il confronto in classe, 18–19. Per ogni modifica conservare ID, fonte, modello di ascolto e dati di prova. Tornare alla variante precedente se peggiora la comprensione, il sincronismo o la praticabilità.

**Da rimandare:** nuove valute o medaglie, classifiche, ulteriori menu, generazione automatica indiscriminata di seconde voci, nuovi livelli che differiscono solo per BPM. Il rendimento atteso più alto viene dalla qualità della singola prova.

## 9. Come valutare i miglioramenti

### Tre lezioni pilota

| Situazione | Sequenza | Osservazione finale |
|---|---|---|
| Inizio primaria · 20′ | 3′ cammino regolare; 4′ R1 ascolto e mani; 4′ confronto con R3; 5′ R37 suono e pausa; 4′ *Cai* a gruppi | L'alunno sa mantenere il passo senza batterlo sempre? Lo sa fare anche con schermo coperto nell'ultima prova dal vivo? |
| Gruppo intermedio · 30′ | 4′ eco Sol–Mi; 6′ M1→M6; 5′ parole di *Rain*; 6′ gruppo piedi e gruppo mani; 5′ scambio; 4′ ascolto e commento | Distingue cambio di nota da nuova sillaba? La valutazione resta uguale scambiando i ruoli? |
| Gruppo avanzato · 40′ | 5′ ascolto *Fra*; 8′ eco M28; 8′ sovrapposizione M29; 8′ M30; 6′ arrangiamento con finale diretto; 5′ confronto col canto armonizzato | Sa descrivere la differenza tra seconda voce e canone? B termina senza che A lo trascini o lo interrompa? |

### Protocollo di confronto

Proposta: due docenti e due piccoli gruppi per fascia, con un gruppo che parte dall'attuale versione e uno dalla proposta. Alternare frasi equivalenti e ordine per limitare l'effetto memoria. Riprovare dopo una settimana su una frase diversa. Raccogliere solo codici di prova, dispositivo, versione, modalità, richieste d'aiuto e risposte osservabili. Annotare numero effettivo di prove e risultati grezzi, non generalizzare da un piccolo pilota.

| Indicatore | Come misurarlo | Obiettivo proposto |
|---|---|---|
| Comprensione | Prima di partire chiedere «Cosa fai? Quando aspetti?» senza suggerire la risposta | Almeno 8 su 10 spiegano il gesto; nei lettori iniziali vale anche mostrarlo. |
| Autonomia | Cronometrare da scheda pronta al primo avvio volontario, escludendo caricamento | Mediana entro 15 s e non peggiore del riferimento; zero tocchi obbligati su opzioni avanzate. |
| Stabilità | 10 esecuzioni per contesto critico, contando blocchi, scorrimenti manuali e doppi finali | Nessun blocco o scorrimento richiesto per raggiungere il pad sul tablet di prova. |
| Validità | Matrice di sequenze corrette, rumore, tutti i tempi, silenzi, scambi, mancanze | Tutte le controprove P0 passano; gli input equivalenti hanno identico esito. |
| Recupero | Dopo il risultato chiedere «Dove riprovi?»; registrare errori al secondo tentativo | Almeno 8 su 10 individuano il passaggio. Esaminare separatamente chi non migliora. |
| Trasferimento | Nuova frase senza raddoppio; docente annota autonomo / con aiuto / da riprendere | Più esecuzioni autonome rispetto alla prima prova equivalente, non solo più stelle. |
| Qualità dell'insieme | Due docenti segnano attacco, equilibrio, autonomia e chiusura: 0 assente, 1 aiutato, 2 autonomo | Nessuna dimensione peggiora; confrontare eventuali disaccordi prima dell'approvazione. |
| Inclusione | Ripetere senza microfono, solo tastiera, a una mano, al 200%, con proiezione dal fondo aula | Alternativa dichiarata per ogni compito; nessun errore tecnico trattato come errore musicale. |

### Matrice minima prima della pubblicazione

- **Layout:** 320×640, 768×1024, 1024×768, 1024×600 e 1366×768; testo 100/130/200%; touch e tastiera. Documentare separatamente il precedente problema del doppio rigo a 1024×600/130%, non riverificato qui. Aprire pannelli, cambiare orientamento e avviare dopo aver scorso.
- **Musica:** R1, R22, R34, R37, R39, R47, M1, M15, M28–30, M32, M39, M40, Rain L2, BC4/14, Wish, Row, Hei e Peixe. Intero e frammento, base attiva e spenta, stop e ripartenza; verificare canto legato, primo suono anticipato ed equivalenza delle alterazioni.
- **Dispositivi:** iPadOS 17.7 reale in Safari e Home, tablet Android, desktop macOS e Windows, LIM, uscita integrata e Bluetooth. Separare esiti «superato», «fallito», «non provato»; una simulazione non chiude una prova hardware.
- **Dati e sicurezza d'uso:** profilo pulito e aggiornato; modalità classe senza scritture individuali; copia e ripristino; rete persa a metà avvio; microfono negato/revocato; partitura aperta con modifiche. Usare progetti fittizi.

**Prima consegna consigliata:** R1, R37 e *Rain* L2, un solo palco e tre risultati comprensibili. Sono sufficienti per dimostrare la differenza fra seguire il tempo, scegliere quando tacere e coordinare due gesti. Se questi tre casi non funzionano, estendere il sistema rende il problema più costoso.
