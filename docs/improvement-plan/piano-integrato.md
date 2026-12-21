# RitmoLab · Dal primo ascolto al concerto

**Piano di miglioramento dell’intero programma · 20 dicembre 2026**

Punto di partenza: **1.21.0**, commit `4b65552`. Stato al 21 dicembre: implementazione locale e collaudi in corso. Il §7 distingue le prove effettuate dalle attività aperte. Le fasi indicano dipendenze, non date di pubblicazione.

## 1. Obiettivo e prova del risultato

Un bambino di 6–11 anni deve poter ascoltare una frase, imitarla, leggerla, cambiarla e suonarla con la classe. Passando da una sezione all’altra deve riconoscere la musica, ritrovare i comandi e conservare il proprio lavoro. Il docente deve poter partire da un obiettivo, da un brano o da una battuta difficile.

**Prova guida: «Fra Martino».** Un solo percorso breve, da consegnare per intero prima di estendere il lavoro a tutto il catalogo.

1. Dalla biblioteca il bambino ascolta le prime due battute e sceglie **Prova questa frase**. La prima battuta è Do–Re–Mi–Do, quattro semiminime in 4/4; la seconda la ripete.
2. Pip propone l’eco. Se il profilo conosce soltanto Do e Mi, propone prima uno studio preparatorio dichiarato come tale. La frase originale resta disponibile e riconoscibile.
3. Bongo fa battere la pulsazione. Luna invita a cantare la frase, con respiro tra i tentativi e possibilità di usare i tasti. Sol trasforma i simboli nelle stesse note sul rigo.
4. Se il Re è giusto ma in ritardo, compare **«Re giusto. Prova a entrare un po’ prima»**. Il bambino può riprovare la battuta più lentamente oppure continuare.
5. **Crea una risposta** apre una copia nel Laboratorio. Il bambino cambia la seconda battuta, confronta le due versioni e salva la propria senza sovrascrivere l’originale.
6. Maestro Leo riporta la classe nel concerto: prima tutti insieme, poi il secondo gruppo entra due battute dopo. L’insegnante può isolare una voce o ripetere il passaggio. Per eseguire la variante, va scelta esplicitamente.
7. **Riascolta** riproduce la partitura. **Registra** avvia una procedura separata e volontaria verso lo Studio audio. Al riavvio, **Riprendi** identifica frase, versione e attività; il microfono resta spento.

**Criterio di riuscita:** completare il percorso senza ricercare il brano, ricopiare note o riconfigurare i dispositivi. Consentire anche l’accesso diretto a ogni strumento. Nessuna registrazione, medaglia o soglia di punteggio è necessaria per comporre o fare musica insieme.

## 2. Cosa conservare e cosa collegare

| Area | Base disponibile nella 1.21.0 | Intervento prioritario e risultato osservabile |
|---|---|---|
| Menu e navigazione | Accesso alle aree, ripresa della lezione, progressi | Mostrare profilo, **Riprendi**, **Scopri** e **Crea**; mantenere i collegamenti diretti. Indietro ripristina selezione, posizione e focus. |
| Impara | 5 mondi, 30 giochi da 20 livelli, 88 missioni in 13 capitoli | Affiancare al percorso per mondi quello per competenza e per brano. Ogni attività propone un’applicazione musicale pertinente. |
| Lezioni complete | 48 ritmiche, 40 melodiche, editor, dettato e pratica | Conservare ID, consegne, due voci, parti scritte e progressi. Mostrare quando una missione è uno studio adattato, soprattutto M1–M9. |
| Brani e concerti | 12 brani, sezioni modificabili, testo, arrangiamenti e difficoltà indipendenti | Selezionare una frase o una parte, allenarla e rientrare alla stessa battuta, anche nelle sezioni ripetute. |
| Laboratorio | Scrittura, blocchi, righi, progetti, registrazione MIDI | Aprire copie dai giochi e dal repertorio; conservare più versioni, annullare, confrontare e riutilizzare una frase come esercizio. |
| Strumentario | Tastiera, xilofono, pad e metronomo | Offrire una prova libera della parte corrente con lo stesso timbro, metro e mappa MIDI. Rientrare senza alterare la valutazione. |
| Mixer e Studio audio | Registrazione per strumento, montaggio, mix e tracce separate | Distinguere ascolto, modifica della partitura e registrazione. Mostrare origine, durata, ingresso attivo e destinazione prima di salvare. |
| Profili e premi | 30 profili della palestra, registro comune, risultati dei brani e distintivi | Collegare i dati senza attribuire a un bambino quelli dell’intera classe. Esplicitare cosa è personale, condiviso o sul dispositivo. |
| Impostazioni e classe | Preferenze generali, opzioni della palestra, microfono, MIDI, LIM | Riunire le opzioni per scopo. Offrire una configurazione docente richiamabile da qualsiasi area, con anteprima e ripristino. |

Riferimenti di partenza: [manuale Impara](../IMPARA.md), [percorso sul repertorio](../percorso-didattico-repertorio.md), [manuale generale](../../README.md), [matrice di accessibilità](accessibility-test-matrix.md). Dove una descrizione storica differisce dallo spartito distribuito, documentare la variante e farla verificare musicalmente.

## 3. Regole comuni di esperienza

### Una grammatica per tutte le schermate

- **Prima:** titolo breve, obiettivo dimostrabile, parte attiva e azione principale. **Mostrami come** esegue pochi eventi e lascia provare subito. Configurazioni avanzate richiudibili.
- **Durante:** conto visibile, posizione musicale, zona di azione libera, pausa raggiungibile. Comandi nello stesso ordine: ascolta, avvia/pausa, ripeti, tempo, esci. Nell’editor mantenere selezione, annulla e ripristina. In concerto dare priorità a testo, rigo e gesti del direttore.
- **Dopo:** mostrare un risultato specifico, una battuta da riprovare e una possibile destinazione. **Rigioca** mantiene la sequenza; **Varia** propone un altro esempio equivalente. Uscire non cancella le modifiche.
- **Durante la creazione:** nessun conto alla rovescia o giudizio automatico sulle scelte libere. La mascotte propone ascolto e confronto. Nello Studio, forme d’onda e strumenti di precisione hanno la precedenza sugli effetti.
- **Se qualcosa non funziona:** messaggio concreto, recupero nello stesso punto, alternativa immediata. Esempi: «Il microfono non sente bene: riprova o usa i tasti»; «Spazio esaurito: esporta una copia». Non mostrare “Salvato” prima della conferma.

### Identità visiva, movimento e notazione

Estendere `MusicWorld`, `Friend` e `Landscape` con colori, spaziature, tipografia, controlli, stati di selezione e focus condivisi. Conservare una mascotte guida e i cinque specialisti. Preparare gesti di ascolto, dimostrazione, conteggio, canto, esecuzione, incoraggiamento, pausa e festa. Usare illustrazioni originali o con fonte e licenza registrate. Un gesto deve indicare **quando** o **come** agire.

| Informazione | Regola in tutti i contesti |
|---|---|
| Altezza e registro | Posizione sul rigo o lungo la scala; indicare l’ottava quando distingue due tasti. |
| Durata e attacco | Lunghezza proporzionale nelle barre, figura corretta sul rigo, stesso istante sulla linea di esecuzione. |
| Pausa | Spazio delimitato e simbolo esplicito, distinto da bersaglio mancato o segnale assente. |
| Nota | Colore personalizzabile più nome, forma o posizione. Do cerchio, Re triangolo, Mi stella, Fa quadrato, Sol goccia, La rombo, Si cuore. |
| Dinamica, timbro e parte | Segni di intensità, icona dello strumento, etichetta della parte. Separare colori delle squadre e identità delle note. |

Rendere selezionabili otto rappresentazioni: personaggi → simboli per altezza → linee guida → simboli sul rigo → note colorate con nome → note colorate → bianco e nero → partitura completa. Al cambio mantenere battuta, selezione, suono e punteggio. Evidenziare lo stesso evento prima e dopo la trasformazione; offrire il cambio istantaneo.

Nei giochi usare scorrimento orizzontale, caduta, salita, profondità, ciclo o corsa laterale secondo il compito. Offrire una vista ferma con indicatore mobile. Tre livelli di effetti: completo, leggero, essenziale. Evitare lampeggiamenti, movimenti obbligatori, decorazioni sopra testo o bersagli. In stampa escludere scenografie e controlli.

## 4. Percorso didattico e giochi

### Decisioni musicali

- Conservare **Do maggiore nei giochi generati**: Do–Mi ai livelli 1–2, Sol al 3, Re al 6, La all’8, Fa all’11, Si e Do acuto al 13, movimento libero dal 15, estensione oltre l’ottava al 19. Applicare la stessa progressione alla lettura. Il docente può restringere le note naturali. Evitare di anticipare suoni con gli accompagnamenti.
- Preservare le alterazioni e le varianti realmente scritte nel repertorio e nel Laboratorio. Documentare separatamente un eventuale percorso cromatico o in altre tonalità, da approvare prima di modificare il corso base. Per il canto adattare il registro per ottave; mostrare nota effettiva e Hz, valutare l’intonazione a ottava libera.
- Iniziare l’ascolto relativo con riferimento. Ridurre gli aiuti soltanto quando il bambino è pronto. Non suggerire la risposta con il colore in una prova uditiva. In una variante visuale dichiarare la diversa abilità esercitata.
- Per il ritmo introdurre nell’ordine pulsazione, pausa, durate, suddivisioni, combinazioni, coordinazione, accenti e sincopi, poi sequenze avanzate e terzine. Cambiare **una variabile principale per volta**. Prevedere precisione anche a tempo moderato.
- Ogni gioco deve avere una scheda con obiettivo, gesto, regola di successo, alternative, condizioni di errore, esempi sonori, difficoltà nuova per livello e prova di trasferimento. La sola variazione dei BPM non conta come livello nuovo.

### I 30 giochi: gesto da rendere distintivo e collegamento

Le righe indicano traguardi da verificare sui giochi registrati. **Grassetto** = primo gioco da completare e collaudare per ogni mondo.

| Mondo | Sei meccaniche da realizzare o consolidare | Passaggio verso il resto del programma |
|---|---|---|
| Isola · Pip | Caccia: colpire la bolla ascoltata; Alto o basso: guidare il volo ↑ = ↓; **Eco: riprodurre a memoria**; Detective: riconoscere timbro e famiglia a parità di condizioni; Ponte: ordinare frammenti mancanti; Gemelli: localizzare il cambiamento. | Aprire il frammento nello Strumentario; confrontare lo stesso motivo con due timbri. |
| Valle · Luna | **Vola: attraversare anelli con la voce**; Karaoke: illuminare la durata cantata; Ripeti: alternare domanda e risposta; Ascensore: stabilizzare una nota; Montagne russe: seguire una curva; Coro: mantenere la parte mentre sfuma la guida. | Trasferire vocalizzo, sillabe e parole alla guida del concerto. |
| Giungla · Bongo | **Tamburo: suonare e rispettare i silenzi**; Salta: dosare pressione e rilascio; Body Percussion: imitare gesti e lati; Orchestra impazzita: coordinare corsie e simultaneità; Treno: riempire e ascoltare una battuta; Duello: imitare e inventare. | Aprire il vagone nell’editor o assegnare le corsie ai gruppi della LIM. |
| Città · Sol | Note in caduta: collegare tasto e rigo; **Pentagramma infinito: anticipare la lettura**; Postino: collocare sul rigo; Asteroidi: riconoscere indizi parziali; Costruisci: ricostruire e confrontare; Pianista: eseguire una frase continua. | Riaprire sullo spartito la battuta studiata; passare da blocchi a notazione. |
| Festival · Maestro Leo | Orchestra: dirigere ingressi; Band: eseguire una traccia; Avventura: alternare competenze; Compositore: raccogliere e modificare materiali; Sfida: cambiare compito dopo un segnale; **Concerto finale: eseguire una forma completa**. | Portare la variante in concerto, aprire il mixer e scegliere se registrare nello Studio. |

**Struttura di ogni serie di 20 livelli:** 1–4 scoperta; 5 prima missione; 6–9 variazione; 10 consolidamento; 11–14 combinazione; 15 autonomia; 16–19 applicazione; 20 esibizione. Per ogni passaggio annotare cosa cambia e cosa resta costante. Verificare che gli intervalli restino compatibili con le note disponibili. Durate orientative: 30–60, 60–90, 90–150 secondi; 2–4 minuti per sfide speciali, con pause vocali. In Zen e Passo dopo passo prevale il tempo del bambino.

**Forma della partita:** esempio saltabile → conto → introduzione → frase facile → variazione → culmine → cadenza → riascolto e scelta. Preparare motivi riconoscibili, domanda e risposta, ritornelli e chiuse. Entrate e uscite strumentali rispettano la frase. Nelle prove di timbro e memoria lasciare spazio al suono da riconoscere.

## 5. Progressi, accessibilità e vita di classe

### Profilo e adattamento

Separare **profilo** (abilità, accessibilità, creazioni, risultati), **dispositivo** (porte, calibrazione, uscita, mappa fisica), **progetto** (partitura, forma, arrangiamento, versione) e **sessione** (classe, gruppi, tempo temporaneo, aiuti). Mostrare la provenienza del valore e consentire il ripristino per singola categoria. Le esigenze di accessibilità personali prevalgono sugli effetti suggeriti dalla classe.

Misurare separatamente nota, anticipo/ritardo, durata, stabilità, memoria, discriminazione, timbro, lettura, coordinazione e autonomia dagli aiuti. Salvare solo risultati sintetici utili. Se un dato non è misurabile, indicare **non valutato**. Un solo tocco non copre due eventi. Una registrazione, un ascolto o un segnale incerto non provano il possesso di una competenza.

Usare fino a quattro tentativi comparabili, almeno due. Proporre la modifica tra le frasi o nella partita successiva. Soglie iniziali: ≥95% nuova difficoltà; 85–<95% variazione; 70–<85% consolidamento; 50–<70% più aiuti; <50% semplificazione. Se Mi e Sol vengono confusi ma il tempo è preciso, proporre un’eco Mi–Sol mantenendo i BPM. Se le note sono corrette e gli ingressi tardivi, controllare la latenza prima di rallentare. Lasciare la scelta manuale e spiegare il suggerimento.

**Ricompense:** feedback Perfetto, Super, Bene, Quasi, Riprova con indicazione utile. Serie da 3/5/10/15/20/30: scia, moltiplicatore, strumento, ambiente, Superstar, cadenza celebrativa. Superstar dura quattro battute dalla stanghetta successiva. Nessun errore cancella premi acquisiti. Conservare il miglior risultato, evitare duplicati al riascolto. Sulla mappa, far comparire nuovi suoni, animali, edifici e gruppi secondo obiettivi persistenti. Premiare anche esplorazione, creazione e miglioramento; nessuna classifica obbligatoria o perdita per assenza.

### Modalità e controllo

| Uso | Comportamento verificabile |
|---|---|
| Avventura, Adattiva, Facilitata | Obiettivo esplicito, progressione comprensibile, aiuti regolabili e distinzione fra prova guidata e autonoma. |
| Allenamento, Zen, Passo dopo passo | Ripetizione libera; in Zen nessuna pressione, in Passo dopo passo attesa dell’input. Non attribuire precisione temporale se il clock attende. |
| Solo ascolto, Solo visuale | Istruzioni e segnali nel canale scelto. Se il compito cambia, dichiararlo ed escludere confronti impropri. |
| Concerto, Classe | Flusso continuo, niente interruzioni per errore, niente risultati collettivi nel profilo individuale. |

Per tutte le aree: testo grande e maiuscolo opzionale, contrasto, simboli oltre ai colori, voce guida ripetibile, sfondo fermo, interfaccia semplificata, punteggi e timer nascondibili, livelli separati per musica, guida ed effetti. Supportare touch, mouse, tastiera, MIDI e scansione a un tasto dove pertinenti. Ogni trascinamento ha un’alternativa seleziona/posiziona; ogni simultaneità una variante a turni. Le scorciatoie musicali si sospendono nei campi di testo e nelle finestre di dialogo.

**Docente:** preparare e salvare una sessione per età, obiettivo, brano/battute, durata, numero di esercizi, BPM, metro, intervalli, figure, registro, parti, strumenti, aiuti e soglie. Mostrare solo parametri applicabili e spiegare incompatibilità prima di iniziare. L’attuale operazione aritmetica protegge dai tocchi involontari; non usarla come controllo di accesso a dati sensibili.

**LIM:** schermo intero, comandi inferiori grandi, conto e segnale di cambio turno visibili a distanza. Quattro gruppi identificati da nome, simbolo e colore. Consentire isolamento, ingressi progressivi, rallentamento e loop di battuta. Provare due postazioni simultanee e il passaggio ai turni su dispositivi senza multitocco. Senza microfono, usare il concerto come partitura animata per strumenti reali.

## 6. Architettura e qualità musicale

Evolvere i moduli esistenti per gradi. Ogni passaggio deve avere un test di equivalenza con la versione precedente.

| Responsabilità | Da dove partire | Contratto da verificare |
|---|---|---|
| Partitura e scambio | `src/data/`, `src/gym/lessons.js`, `src/engine/Transport.js` | Identificare brano, versione, occorrenza della sezione, battute, parte ed evento. Rappresentare attacco e durata con frazioni musicali esatte, inclusi terzine, levare, pause e legature. Conservare la griglia storica tramite conversioni verificate. |
| Trasporto e suono | `AudioEngine.js`, `Transport.js`, `src/gym/performance.js`, motore dello Studio e metronomo | Una sorgente temporale per esecuzione. Programmare in anticipo sul clock audio e derivare le posizioni dal tempo assoluto. Collegare lo Studio con un riferimento di partenza comune. Fermare eventi pendenti a pausa, uscita o cambio dispositivo. |
| Ingressi e valutazione | `MidiManager.js`, `PercussionMidi.js`, `PitchDetector.js`, `PitchMath.js`, `RhythmEvaluator.js`, `Session.jsx` | Un solo destinatario sonoro per ingresso; instradare separatamente valutazione e registrazione. Conservare canale, dispositivo, attacco e rilascio. Separare latenza visiva e di risposta. |
| Rappresentazione | `Notation.js`, `ScoreLayout.js`, `ScoreEngraving.jsx`, `Scene.jsx`, `Score.jsx` | Un evento può cambiare aspetto senza cambiare attacco, altezza, durata, parte o risultato. Verificare chiavi, tagli, gambi, gruppi, punti, accenti, dinamiche e legature. |
| Generazione | `src/gym/music.js`, `lessons.js`, `src/data/arrangements.js` | Separare definizioni di livello, generazione, controlli musicali e resa. Registrare versione del generatore, seed e opzioni effettive per ripetere la prova. |
| Dati e ripresa | `Gym.jsx`, `LevelManager.js`, `PiecesProgress.js`, `Badges.js`, `SettingsManager.js`, `RecordingStore.js` | Un’identità locale e più archivi con confini dichiarati. Salvataggi verificabili, migrazione ripetibile, esportazione e ripristino senza duplicati. Tenere separati i file audio. |

**Formato dichiarativo proposto.** Per ciascun livello salvare ID stabile, versione, competenza, prerequisiti, contenuto o regole del generatore, metro, unità BPM, difficoltà, gesti, notazione, aiuti, valutazione, ricompense e alternativa accessibile. Esempio ridotto, da validare prima dell’uso:

```json
{
  "schema": 1,
  "id": "echo-06-fra",
  "game": "echo",
  "skill": "memoria-melodica",
  "source": { "song": "fra", "bars": [1, 2], "part": "voce1" },
  "music": { "meter": "4/4", "pulse": "1/4", "bpm": 76, "notes": [60, 62, 64] },
  "play": { "previewBeats": 4, "notation": 3, "alternative": "passo-dopo-passo" },
  "assessment": { "pitch": true, "timing": "separato", "goal": 0.8 }
}
```

Le battute sono numerate da 1, estremi inclusi. Il generatore deve rifiutare una combinazione impossibile prima dell’avvio e proporre una correzione comprensibile. Riusare il motore corrente. Introdurre una dipendenza grafica o audio solo dopo una prova comparativa su resa, dimensioni, licenza, prestazioni e disponibilità offline.

### Parametri da collaudare

- **Tempo:** distinguere sempre unità musicale e numero. In 6/8, 60 semiminime puntate/minuto equivalgono a 90 semiminime/minuto: la battuta dura 2 secondi in tutte le aree. Conservare 2/4, 3/4, 4/4 e 6/8, suddivisioni binarie e ternarie. Al cambio di BPM ricalcolare eventi futuri e finestre senza duplicare attacchi.
- **Ritmo:** finestre iniziali in millisecondi per tre gradi di precisione: facilitata ±100/180/260; base ±80/140/200; intermedia ±60/105/150; avanzata ±40/75/110; esperto ±30/55/85. Limitare le finestre in base alla distanza fra eventi. Testare accordi simultanei, ripetizioni, pause, sincopi e input in ritardo.
- **Voce:** prima direzione, poi zone a ±150, 100, 80, 65, 50, 40 e facoltativamente 30 cent. Evitare bersagli ambigui. Usare campioni affidabili, distinguere silenzio, rumore, attacco, vibrato e nota stabile. Prevedere riposo e registro comodo. Nessun premio per il volume. Misurare l’analisi attuale prima di sostituirla.
- **Dispositivi:** preparazione microfono prima di ogni attività vocale, gain, rumore di fondo e alternativa senza permessi. Nessuna apertura automatica o conservazione dell’audio del bambino. Il microfono percussivo rileva attacchi, non certifica il gesto. Verificare 16 assegnazioni MIDI, disconnessione, silenzio fuori esercizio, sustain e archi senza alterare il punteggio.
- **Armonia e timbri:** verificare l’intera durata delle note sovrapposte, accordi ereditati nei tagli, canoni, cambi di sezione e cadenze. Distinguere passaggi intenzionali da errori con revisione musicale. Confrontare i timbri sintetici con strumenti reali prima di valutarne il riconoscimento; normalizzare altezza, durata e intensità dei confronti. Documentare fonti, licenze e varianti.

## 7. Ordine di lavoro e checklist persistente

| Fase | Priorità e dipendenze | Consegna e condizione per proseguire |
|---|---|---|
| F0 · Inventario | P0, inizio | Catalogare schermate, azioni, dati e prove. Preparare copie di profili, partiture e concerti 1.21.0. Registrare tempi, ingombri e problemi riproducibili prima di cambiare il codice. |
| F1 · Continuità | P0, dopo F0 | Collegare identità, progetto, eventi, tempo e comandi comuni. Provare migrazione su copie, annullamento e ripristino. Nessuna perdita di dati né contaminazione tra profili. |
| F2 · Fra Martino | P0, dopo F1 | Consegnare il percorso del §1 con i cinque giochi pilota. Verificarlo da menu e biblioteca, con e senza microfono, fino a rientro e riapertura. |
| F3 · Catalogo | P1, dopo F2 | Estendere per mondo e capitolo. Per ogni gruppo di giochi confermare gesto distinto, livello progressivo, alternativa e applicazione al repertorio. Copertura finale 30×20, 88 lezioni e 12 brani. |
| F4 · Creazione e classe | P1, dopo F2, in parallelo a F3 | Versioni multiple, parti personalizzate, mixer, Studio, sessioni docente, orchestra e LIM. Esecuzione di classe senza modificare risultati individuali. |
| F5 · Rifinitura | P1, dopo F3 e F4 | Completare evoluzione della mappa, ricompense, reazioni musicali e accessibilità trasversale. Misurare hardware scolastico e riavvio offline. |
| F6 · Consegna | P0 prima di pubblicare | Eseguire regressioni, prove d’uso e revisione musicale; aggiornare manuali, licenze, note di versione e procedure di ripristino. Produrre build verificabili per web, desktop e Android. |

L’accessibilità, l’integrità dei dati e la precisione musicale si verificano in ogni fase. Non rimandare alla rifinitura un problema che impedisce di usare una funzione.

- [x] Definire obiettivo, base di riferimento e criteri del piano.
- [x] F0 — Inventario delle aree e casi riproducibili in `src/tests/paths.test.js` e `src/tests/profile.test.js`. Restano da misurare le prestazioni sull’hardware scolastico.
- [x] F1 — Registri personali, migrazione delle missioni, separazione delle bozze e degli archivi audio. Prova di importazione ripetuta su archivio sintetico.
- [ ] F1 — Migrazione, isolamento dei profili e trasporto verificati.
- [x] F2 — Fra Martino: avvio dei cinque giochi, copia nel Laboratorio, ritorno al concerto, prova di una parte e riapertura del percorso.
- [ ] F2 — Collaudo vocale con microfono reale, ascolto del canone e registrazione della classe con consenso.
- [x] F3 — Avvio dei 30 giochi nel browser; verifica automatica di 600 configurazioni con dieci seed ciascuna e collegamenti dalle 88 lezioni ai 12 brani.
- [x] F3 — Schede dinamiche dei 30 giochi: strategia, comandi, notazione, difficoltà e passaggio alla pratica. `gameCards.js` e `paths.test.js` confrontano le 600 schede con le sequenze.
- [ ] F3 — Validare con i docenti la progressione effettiva di ogni serie a BPM costanti.
- [ ] F3 — Tutte le missioni e i brani collegati; varianti musicali documentate.
- [ ] F4 — Creazione, registrazione volontaria, classe e LIM collaudate.
- [x] F5 — Prima installazione web: 50 risorse nella cache, riapertura dopo arresto del server, avvio di Eco e lettura di `clap.mp3`.
- [ ] F5 — Accessibilità, prestazioni reali, modalità offline e premi verificati.
- [ ] F6 — Manuali, build, prove finali e limiti residui documentati.

**Registro di ripresa:** per ogni consegna aggiungere data, fase, commit, ambiente, prove, risultato, problemi aperti e prossima azione. Spuntare solo con evidenza. Le prove non eseguite restano aperte.

| Data | Stato | Evidenza | Prossima azione |
|---|---|---|---|
| 20/12/2026 | Pianificazione | Base 1.21.0, manuali e moduli identificati; nessuna nuova funzionalità consegnata in questa fase | F0: seguire Fra Martino nella versione corrente e registrare dove si perdono parte, tempo, profilo e posizione. |
| 21/12/2026 | F0–F2 · lavoro locale | La 1.21.0 separava il registro delle lezioni dai profili 2–30 e non trasferiva la frase tra gioco e Laboratorio. Ora `Profile.js`, `PhrasePath.jsx` e `phrases.js` gestiscono questi passaggi. Prova in Chromium, profilo 2: Do–Re–Mi–Do, Passo dopo passo, 100% corretto e tempo non valutato. | Verificare su copie degli archivi reali, compresi registrazioni e spazio insufficiente. |
| 21/12/2026 | F3–F5 · lavoro locale | `npm test`: 75 prove riuscite oltre al controllo curricolare. Corretto il margine temporale degli accordi simultanei dello xilofono. In partitura: ritorno alla battuta 4. In partita e pausa: controllo dimensionale a 320×568, 375×667, 640×320, 844×390. Configurazioni docente salvabili, creazioni multiple, ambienti progressivi. | Collaudo dei livelli con input reali, inclusi LIM, scansione, microfono e MIDI. |
| 21/12/2026 | F6 · web locale | `npm run build` riuscito. Avviso dimensione bundle principale (858 kB). Manuale aggiornato in `docs/IMPARA.md`. Nessuna nuova versione distribuita. | Collaudo musicale, prove sul campo, misure su dispositivi scolastici, build desktop e Android. |

## 8. Prove per accettare una consegna

| Tipo | Prova minima e criterio |
|---|---|
| Automatica · generazione | Per ogni configurazione provare almeno 10 seed ripetibili, più combinazioni limite. Controllare durata, metro, soluzione raggiungibile, pause, estensione, gesti disponibili e riproducibilità. Confrontare livelli adiacenti anche a BPM identici. |
| Automatica · tempo | Quattro minuti a 30 e 60 fotogrammi/s simulati, ritardi di rendering, pause, loop, cambio tempo e latenza nota. Stesso ordine di eventi, nessun doppio attacco, stesso giudizio a parità di input e nessuna deriva cumulativa. |
| Automatica · voce e input | Frequenze note e scostamenti in cent, ottave, silenzio, rumore, vibrato, note tenute; attacchi prima/dopo la finestra, due dispositivi, cambio porta e perdita del focus. Segnale assente distinto dall’errore. |
| Automatica · persistenza | Importare due volte copie 1.21.0, cambiare profilo, riavviare, modificare una copia, simulare spazio esaurito e ripristinare. Nessuna perdita, premio duplicato, registrazione implicita o modifica all’originale. |
| Funzionale e visiva | Entrare, giocare, mettere in pausa, concludere e rigiocare ciascun gioco. Provare le otto notazioni sulla stessa frase, il doppio rigo, il mixer aperto, la stampa, la navigazione da tastiera e la modalità semplificata. Nessun controllo fittizio. |
| Schermi | 320×568, 375×667, 640×320, 844×390, tablet, Chromebook e LIM 1920×1080. Durante la partita comandi essenziali visibili senza scorrere; con testo ingrandito consentire il riadattamento di menu e dialoghi senza tagli. |
| Prestazioni e offline | Misurare avvio, memoria, tempi dei fotogrammi e interruzioni audio. Obiettivi: 60 FPS su dispositivi adeguati, 30 in modalità leggera. Precaricare le risorse della prova. Dopo un primo caricamento completo, chiudere, scollegare la rete e riaprire gioco, brano, progetto e campioni. |
| Revisione musicale | Ascoltare i 12 brani per parti e insieme, incluse le tre difficoltà vocali. Annotare brano, versione, battuta, voci, problema e decisione. Verificare timbri, bilanciamento, respiro, accenti e leggibilità con un musicista e un docente. |
| Prova sul campo | Con autorizzazioni adeguate, osservare bambini di 6–8 e 9–11 anni, docenti e utenti con modalità di accesso differenti. Rilevare se comprendono il gesto dalla dimostrazione, recuperano da un errore e applicano la frase al brano. Provare microfoni, tastiere, Bluetooth e LIM reali. Raccogliere osservazioni anonime, senza registrazioni vocali predefinite. |

**Blocchi alla pubblicazione:** perdita o mescolanza di dati, microfono attivato senza scelta, musica e bersagli disallineati, esercizi impossibili, controlli essenziali irraggiungibili o regressioni nelle funzioni già distribuite. Separare sempre prove automatiche, ascolto esperto e osservazioni in classe nel rapporto finale.
