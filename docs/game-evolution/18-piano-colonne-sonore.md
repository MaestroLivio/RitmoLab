# RitmoLab · Suonare nella band

## Il ponte sospeso: «Chi ha suonato la cassa?»

**Prima prova.** Bongo è sulla prima asse lunga. Il bambino tiene premuto, sente il basso proseguire e poi lo sente fermarsi. Al passaggio successivo il geco dorme. Se il bambino resta fermo, deve poter riconoscere a orecchio che manca proprio il suo tamburo. Al secondo giro cambia il modo in cui risponde il basso. La consegna rimane «Salta, tieni, lascia».

**Verificato nel generatore, 26 dicembre 2026.** `jump`, livello 3, seme 1, opzioni predefinite: 76 BPM, 4/4, centro Do, 12 battute, 38 attacchi, di cui cinque tenute di due pulsazioni, e cinque pause. Gli indici partono da zero. Le battute 2–4 usano la coppia Do–Sol. In `Session.jsx` il tasto «Salta» suona `kick`; in `performance.js` la Giungla usa `kick` anche su ogni pulsazione della base ordinaria, comprese le pause del giocatore. La base aggiunge basso sul primo tempo e xilofono in levare. Il rischio di confondere i due colpi va verificato all’ascolto.

**Decisione proposta:** affidare la cassa all’allievo. Lasciare un riferimento leggero, diverso dal suo timbro. Nel confronto mantenere il basso sullo stesso centro armonico e usare lo stesso strumento nelle prime due versioni. Ecco la regia da produrre; nessuna delle due basi è ancora registrata.

| Battuta, indici | Oggi, base ordinaria senza bonus | A · Pop | B · Funk | Gesto e scena comuni |
|---|---|---|---|---|
| 2 · 4–7 | Quattro casse automatiche; la seconda cade dentro la tenuta | Basso rotondo tenuto su 1–2, rullante spazzolato su 2 e 4, accordo largo sul 3 | Basso corto sull’1 e risposta dopo il 2; chitarra stoppata dopo il 3; stesso rullante | Premere sull’1, attraversare il 2 senza ribattere, lasciare al bordo e attaccare sul 3 e sul 4. La scia sulla tavola indica la durata. Nessuna seconda cassa sulla tenuta |
| 3 · 8–11 | La cassa della base batte anche all’indice 10 | Due appoggi, stacco collettivo sul 3, ripartenza morbida sul 4 | Basso e chitarra si alternano nei primi due tempi, stesso stacco, risposta corta dopo il colpo sul 4 | Due salti, mani ferme sul 3, salto sul 4. Geco immobile, segno di pausa leggibile; nessuna scintilla anticipata |
| 4 · 12–15 | Situazione analoga all’indice 14 | Sul 3 resta soltanto il charleston piano; il basso torna sul 4 | Identico charleston sul 3; sul 4 il basso si accorcia e lascia spazio alla chitarra | Stesso compito. La lucciola resta visibile. Chiedere: «La band si è fermata tutta e due le volte?» |

Per lo stacco collettivo spegnere anche code e segnali ornamentali; fare il confronto senza click facoltativo. Con click richiesto, mantenerlo e spiegare che è il riferimento esterno. **Prova di controllo:** riprodurre lo stesso passaggio senza risposte. In A e B non deve sentirsi alcuna cassa. Con input corretto si attendono **13 attacchi** nelle prime quattro battute, di cui nove nelle battute 2–4.

Forma completa: battuta 1 presenta il battito; 2–4 espongono il dialogo; 5–7 riprendono la frase alleggerendo la tenuta e rispettando le pause 22 e 26; 8–9 cambiano registro con spazio su 34; 10–11 sostengono le due tenute; 12 chiude con il bambino. La lanterna finale si apre dopo l’ultimo evento valutato. In Pop si allargano le luci del villaggio; in Funk due file di foglie rispondono a basso e chitarra. Sagome e posizioni delle assi restano identiche. Il confronto cieco usa un fondale comune.

**Stato: progettato.** [Mappa di giochi e lezioni](19-mappa-arrangiamenti.md) · [Scheda docente da stampare](20-prova-ascolto.md) · [Registro G10](15-progress-tracker.md). Ambito: piano sulla base locale 1.24.0. Le scelte artistiche, le soglie e le stime seguenti sono ipotesi da collaudare.

## Diagnosi: che cosa arriva alle casse

Percorsi relativi a `src/`. L’ispezione del codice indica cosa viene richiesto al motore; timbro percepito, latenza, clipping e fatica richiedono registrazioni e ascolto.

| Percorso osservato | Meccanismo e controlli disponibili | Rischio da provare e intervento |
|---|---|---|
| `gym/music.js` → `gameCards.js` → `Session.jsx` → `performance.js` | `generate` separa eventi, `backing` e `cues`. `guidedPair` accorcia la prova. `schedule` programma click, base, segnali e guida. Il mondo sceglie la percussione; serie e bonus aggiungono note | Ripetitività, accenti che mascherano la parte, differenze tra due esecuzioni. Separare le parti per ruolo, congelare i bonus sonori durante A/B |
| `gym/lessons.js`, `practicePassage`, `gym/rehearsal.js` | La seconda voce o guida diventa `cues`; con cambio parte cambia anche il sostegno. La ripetizione ritaglia la battuta. M1–M9 distinguono studio e repertorio | Conservare entrate, ritagli e silenzi. Mai ricavare l’armonia dell’editor dal solo ID dello studio |
| `gym/performance.js`, `schedule`, `sound` | `quiet` esclude la base generica, come le lezioni, l’Isola e `fly`, `answer`, `choir`; alcune sezioni miste hanno altre esclusioni. Restano percorsi per modello, click, accordo finale e guida. Le voci sintetiche per parziali passano dal canale piano o master | Provare mute per ruolo anche su code, bonus e accordo finale. Verificare che abbassando il piano non sparisca un altro strumento necessario |
| `gym/Scene.jsx`, `SuspendedBridge.jsx`, `Session.jsx` | Scena legata alla posizione musicale, tavole e segni di pausa dagli eventi; attacchi fisici, ascolto e premi possono emettere suoni separati | Un solo riscontro per attacco. In prova cieca disabilitare ornamenti rivelatori, preservare i segnali di accessibilità richiesti |
| `components/RhythmTapGame.jsx`, `engine/PercussionSounds.js` | Pad, tasti, riferimento d’intonazione e riscontri usano `audioEngine`; famiglie di percussioni e ingresso microfonico richiedono distinzioni timbriche | Registrare colpi deboli/forti e simultanei. Con microfono aperto escludere rientri e premi; lasciare al corpo il primo piano |
| `components/DictationGame.jsx` | Motore condiviso, fanfara o riscontro dopo verifica | Durante ascolto e scrittura far sentire solo il materiale autorizzato dalla consegna. Rinviare l’arrangiamento alla correzione conclusa |
| `engine/AudioEngine.js`, `ScoreMixer.js`, `audio/PerformanceMixer.js`, `components/FloatingMixer.jsx` | MP3 locali, trasposizione dalla radice campionata, inviluppi, sintesi, master con compressore. `channelId` identifica parti e suoni della partitura; il mixer di esecuzione offre canali per strumenti, voci e metronomo | Confrontare prima nota a freddo, note estreme, dieci ripetizioni, code interrotte, somma mono e registrazione. Il canale strumento da solo non distingue basso dell’allievo e basso della band |

### Insegnare ad ascoltare

Prima sessione con l’accompagnamento abituale; poi confronto facoltativo di due frasi a parità di seme, tonalità, metro, tempo, input, aiuti, bersagli e giudizio. Primo giro: cambia solo l’articolazione del basso. Secondo: arrangiamenti completi. Terzo: si riascolta a scena neutra, ordine invertito. Le alternative restano disponibili al docente anche senza lettura. Nessun voto sulla preferenza.

| Passo | Consegna | Evidenza | Facilitazione |
|---|---|---|---|
| Pulsazione | «Continua il passo quando taccio.» | Riparte sul tempo successivo | Due pulsazioni con il docente |
| Timbro | «Indica chi è entrato.» | Distingue basso e tamburo | Due immagini o due suoni isolati di proprietà del progetto |
| Parte | «Segui solo il basso con la mano.» | Mostra dove si ferma | Frase dimezzata |
| Incastro | «Quando rispondono insieme?» | Segnala un incontro o un’alternanza | Togliere l’armonia |
| Interpretazione | «Quale versione lascia più spazio?» | Indica un punto udibile anche senza animazione | Ripetere una battuta |
| Gusto | «Quale vorresti risuonare? Che cosa hai sentito?» | Motiva con timbro, durata, gesto o contrasto | Accettare imitazione, indicazione o entrambe le versioni |

## Sette direzioni artistiche

Ogni scheda aggiunge parti in ordine **E** (essenziale), **G** (gruppo), **C** (completo). I tempi sono fasce di prova in pulsazioni/minuto; in 6/8 si contano due semiminime puntate. Il tempo della lezione ha priorità. Fuori fascia ridurre le parti o scegliere l’alternativa. Ogni frase breve deve avere senso da sola: mettere la variazione alla ripresa e la chiusa dopo l’ultima risposta. In movimento ridotto usare un’illustrazione fissa con etichetta dello strumento, senza scorrimenti decorativi. Conservare carta crema, contorno blu, personaggi, comandi e indicatori della Piazza.

### Pop · «Quando sembra che il palco si allarghi?»

La musica popolare registrata ha fatto viaggiare ritornelli tra radio, dischi e palchi. Confrontare un piccolo gruppo con una produzione elettronica. **E** basso medio-grave rotondo e battito asciutto; **G** accordi di chitarra pulita nel medio e rullante leggero; **C** synth alto tenuto, aperto solo nel ritornello. 72–120, 4/4 regolare; 6/8 da ballata con due appoggi. Presentare, alleggerire, riaprire, fermare insieme. Se si deve distinguere un’altezza togliere il synth. Pannelli corallo e blu satinato sulle insegne; l’accordo largo apre i pannelli, la chiusa li riporta fermi.

### Funk · «Chi parla negli spazi del basso?»

Nelle band afroamericane degli anni Sessanta e Settanta anche la chitarra poteva funzionare come una percussione. **E** basso grave corto con primo tempo chiaro; **G** chitarra stoppata nel medio in risposta; **C** fiati brevi medio-alti, note fantasma di rullante piano. 74–112, 4/4; in 6/8 alternare due gesti ternari, senza sovrapporre sedicesimi binari. Un giro presenta il basso, uno aggiunge chitarra, stacco, risposta dei fiati. Se si stanno imparando i primi ottavi usare Pop. Serigrafia senape, verde e prugna: due forme si incastrano sugli accenti; il colpo dei fiati sostituisce l’effetto premio.

### R&B · «Dove la band lascia respirare la voce?»

Il rhythm and blues nasce nelle comunità afroamericane; confrontare il dialogo voce–piano con un arrangiamento contemporaneo più rarefatto. **E** piano elettrico medio con rilascio morbido; **G** basso legato e colpi di bordo; **C** estensioni alte leggere solo su armonia verificata, risposta strumentale tra frasi. 60–96, 4/4 o 6/8 ondeggiante. Apertura spoglia, risposta, ripresa più calda, coda corta prima del respiro. Con intonazione valutata lasciare la voce sola. Velluto indaco e rame, luce di studio che decade con l’accordo; nessun eco sulle sillabe.

### Rap / hip-hop · «Dove può entrare una parola?»

Nelle feste del Bronx degli anni Settanta DJ e MC costruivano dialoghi tra ritmo e parola. **E** batteria originale secca; **G** basso con armoniche udibili sulle casse piccole; **C** frammenti di proprie registrazioni nel medio, risposta tra versi. 70–105, 4/4; confrontare rullante deciso boom bap e produzione moderna più spaziosa. In 6/8 usare una frase parlata in due gruppi di tre, se naturale; altrimenti scegliere R&B. Presentazione, spazio per il verso, pausa, ripresa con un solo cambio. Evitare parole sopra istruzioni e dettati. Collage carta e grafite, pad lime che si illuminano sui colpi già suonati; sillabe solo se previste.

### Rock · «Cosa cambia quando la chitarra smette di soffocare le corde?»

Il rock’n’roll intreccia rhythm and blues, gospel e country. Confrontare suono pulito e amplificato. **E** basso medio-grave e rullante contenuto; **G** chitarra smorzata nel medio; **C** riff originale aperto, batteria acustica e piatto di chiusa. 80–138, 4/4; in 6/8 ballata con cassa e rullante alternati se liberi. Strofa trattenuta, ritornello ampio, ritorno asciutto. Niente distorsione durante il riconoscimento del timbro. Poster vermiglio, tela e griglie degli amplificatori; cambio di luce sull’ingresso, niente lampi.

### Blues · «Chi risponde alla prima frase?»

Il blues afroamericano del Sud degli Stati Uniti usa la voce e gli strumenti per raccontare e rispondere. **E** basso comodo e regolare; **G** piano medio e chitarra in risposta; **C** shuffle leggero e brevi inflessioni espressive fuori dal canto valutato. 58–104, 4/4 con shuffle solo se coerente, oppure 6/8 a due appoggi. Usare dodici battute solo con forma e armonia compatibili. Per due battute proporre un dialogo autonomo con risposta conclusa; per ottavi pari usare Rock regolare. Legno ambrato, smalto ottanio, due zone di luce alternate; nessun riempimento del silenzio richiesto.

### Jazz · «Come fanno a camminare insieme senza fare la stessa cosa?»

A New Orleans musicisti afroamericani hanno contribuito in modo decisivo alla nascita del jazz. Confrontare accompagnamento regolare e swing. **E** contrabbasso su due appoggi; **G** piatto ride piano e accordi radi nel medio; **C** basso camminato e risposte dei fiati sopra il registro dell’allievo. 72–136, 4/4, valzer in 3/4; 6/8 con fraseggio ternario dedicato. Tema breve, spazio di risposta, ripresa, arresto concordato. Niente swing aggiunto su lettura di ottavi pari. Carta ritagliata, cobalto e ocra; lo strumento che entra passa in primo piano nel bordo della scena.

Fonti per preparare i racconti: [Carnegie Hall, Timeline of African American Music](https://timeline.carnegiehall.org/), [National Park Service, storia del jazz a New Orleans](https://www.nps.gov/jazz/learn/historyculture/jazz_history.htm). Sono riferimenti culturali; gli arrangiamenti saranno originali. Presentare ogni esempio come una possibilità tra molte, mantenendo identificabili provenienza e versione delle melodie didattiche.

## Produzione e architettura

| Via | Vantaggio | Costo e limite |
|---|---|---|
| Sintesi ed eventi | Poco spazio, tempo e tonalità flessibili, arresto preciso | CPU per voce; articolazioni acustiche da costruire |
| Campioni autorizzati | Attacchi naturali, parti separabili | Memoria decodificata, caricamento e diritti per nota; radici lontane alterano il timbro |
| Mix stereo finito | Suono di studio, poche voci da riprodurre | Varianti pesanti per tonalità e BPM, tagli e attese difficili, parti indivisibili |
| **Ibrida scelta** | Eventi per esercizi; mix finiti facoltativi per confronto e ascolto dopo la prova | Due percorsi da collaudare. Un solo catalogo di forma, battute e versioni per mantenerli allineati |

1. Dopo modalità, ritagli e scelta della parte, ricavare la maschera delle zone protette. Generare eventi di band con ruolo, pulsazione frazionaria, durata, intensità, registro, variante e ID di frase. Seme musicale e seme degli ornamenti indipendenti. Senza armonia verificata usare solo ritmo. Non modificare `events`, `gap`, `windows`, `judge` o `judgeRelease`.
2. Schedulare per istante effettivo con `Clock.at`, compresi levare e code. Bloccare anche gli eventi frazionari oltre attesa, fine loop o stacco. Annullare voci future al cambio di tentativo. La scena legge lo stesso tempo, recupera il fotogramma corrente e non scatena suoni. Niente swing implicito; quando si studia lo swing esplicitarlo in consegna, modello e notazione prima di proporre la prova.
3. Conteggio solo riferimento; in attesa fermare la band. Dopo errore lasciar passare il tempo senza colpo aggiuntivo; recupero visivo. Durante una tenuta sostenere senza ribattere; al rilascio sfumare la sola voce interessata. Distinguere riposo individuale da stacco generale. Alla ripetizione ripristinare indice, armonia e dinamica del tratto. Cambio BPM dalla ripresa con conteggio, mai dilatare una base registrata durante il gioco. Un solo finale dopo il giudizio.
4. Aggiungere controlli di ruolo al mixer: **band, modello/seconda parte, allievo, click, voce parlata, effetti**. Combinare guadagno del ruolo e dello strumento una volta sola; conservare registrazione, mute, solo e preferenze. Durante la consegna parlata sospendere la band. `quiet` spegne gli abbellimenti; `Solo visuale` esclude ogni uscita, anche diretta. Con microfono fare una prova senza cantante: se la base genera risposte, silenziare la band durante la cattura. Mai rimandare il microfono alle casse per impostazione iniziale.
5. Includere localmente una base minima sintetica, inizializzare prima del conto, caricare solo i suoni necessari e rilasciare quelli del capitolo precedente. Se manca un file, scegliere la riserva prima dell’inizio; se manca il timbro oggetto della domanda, sospendere quella prova e spiegare il motivo. Nessuna dipendenza da Live, account, rete o plug-in a scuola.

### Studio disponibile e sessione di riferimento

Ispezione del disco: presenti Live 12 Lite e 10 Standard, VST3 Kontakt 8, Battery 4, FM8, Massive X, Guitar Rig 7, Komplete Kontrol. Nella Core Library è leggibile `Simpleton Bass.adg`; in `Native Instruments/Contents` sono presenti le cartelle sotto elencate e in Kontakt Factory Library il preset `Mark II Classic.nki`. Collegamento MCP verificato in lettura (Remote Script 1.9.0, due ritorni nel Set). Il browser di Live segnala come caricabili `Simpleton Bass.adg` e Kontakt 8 sia AUv2 sia VST3. Nessun caricamento, verifica di attivazione, ascolto o esportazione. Progettare entro otto tracce per Lite; confermare l’edizione attiva prima della produzione.

| Candidato locale | Impiego da confrontare in studio | Alternativa distribuibile da preparare |
|---|---|---|
| Battery 4 Factory Library, Studio Drummer, Abbey Road 60s Drummer | Beat moderno, kit acustico, colore vintage | Percussioni registrate in proprio o sintetizzate |
| Scarbee MM-Bass, Scarbee Rickenbacker Bass, Simpleton Bass, Massive X | Funk stoppato, Rock, Pop, basso elettronico | Sintesi originale con armoniche o basso suonato e registrato dal progetto |
| Scarbee Mark I, Kontakt Factory Library, FM8 | Piano elettrico R&B, confronto fra attacchi | Piano esistente o sintesi FM propria |
| Session Horns, Guitar Rig 7 | Risposte funk; trattamento di chitarra propria | Fiati propri o sintesi, chitarra propria pulita |

Nuovo Set dedicato, separato dai lavori esistenti: 1 riferimento dell’allievo escluso dalle basi, 2 batteria, 3 basso, 4 chitarra, 5 tastiere, 6 fiati, 7 tessitura, 8 confronto stereo escluso dal rendering. Una scena per versione e densità. Mandata A stanza breve; B ritardo filtrato solo tra frasi libere. Tagliare risonanze all’ascolto, compressione leggera del basso, saturazione compensata, niente normalizzazione indipendente delle parti. Salvare anche una copia asciutta interna. In 6/8 due pulsazioni puntate per battuta corrispondono a tre quarti: 80 pulsazioni/minuto → 120 quarti/minuto.

Archivio privato WAV 48 kHz/24 bit, inizio comune, marcatori di battuta, loop e coda separati; file di confronto con uguale durata e senza click incorporato. Esempio `jump-L03-s001-pop-G-4_4-076-C-v01-mix.wav`. Controllare mono e versione decodificata sul dispositivo. Nessuna traccia di studio nel pacchetto pubblico senza autorizzazione specifica.

### Registro dei diritti · verifica del 26 dicembre 2026

| Fonte e clausola | Mix musicale finito | Parte separata, loop, singola nota o file estraibile |
|---|---|---|
| [Progetto](../../LICENSE), CC BY 4.0; [FluidR3 GM](../../public/samples/LICENSE.txt), Frank Wen e Toby Smithe, MIT come distribuito da Debian 3.1-6 | Conservare attribuzioni e indicazione delle modifiche | Per i campioni esistenti mantenere l’avviso MIT completo nelle copie. La licenza del progetto non estende i diritti sui prodotti terzi |
| [Ableton EULA §5(3)(a–d)](https://www.ableton.com/en/eula/), Core Library | Per composizioni originali con materiale aggiunto e trasformazione significativa; controllare eventuali condizioni del Pack | Materiale isolato non modificato in giochi richiede licenza separata; niente redistribuzione di suoni isolati anche in stem. Escludere demo e banchi ricampionati |
| [Native Instruments EULA §§3.7–3.8](https://www.native-instruments.com/pages/end-user-license-agreement), candidati NI della tabella | Uso musicale previsto dal §3.7 per prodotti coperti. Verificare titolare e condizioni specifiche di ciascun prodotto prima del mix pubblico | Vietata la redistribuzione autonoma di campioni, set e loop e il riuso come libreria. Bloccare anche stem isolabili o note per i pad finché manca permesso esplicito |

**Stato dei candidati commerciali: sospesi per la distribuzione.** Per ciascuna libreria citata manca la conferma della licenza associata alla copia installata, inclusi eventuali accordi di terzi. Valutare il file effettivamente consegnato: un mix completo scaricabile e un singolo colpo estraibile hanno usi diversi. Non trattare compressione, cache o attribuzione come permesso. Per registrazioni proprie conservare liberatorie e prova di provenienza.

Riga obbligatoria per ogni futuro impiego: `ID | nome e autore | prodotto/versione | origine e data | clausola/documento | uso | trasformazioni | file web/desktop | mix/stem/loop/nota | diritti | credito | verificatore | autorizzato/sospeso`. Nella stessa modifica che aggiunge il file aggiornare registro, avvisi locali e crediti visibili. Nessun nuovo materiale incluso in questa fase.

### Collaudo e passaggi decisionali

**Obiettivi iniziali, ancora da misurare.** Sullo stesso passaggio completo, misurato secondo [ITU-R BS.1770](https://www.itu.int/rec/R-REC-BS.1770/en), puntare a −18 LUFS integrati ±2, scarto A/B ≤0,5 LU, picco vero ≤−2 dBTP anche dopo decodifica. Misurare separatamente il mix con input simultanei. Il volume fisico in aula va regolato dal docente. Chiedere di distinguere almeno 4 attacchi propri su 5 in mono e in cuffia. Su dispositivo cablato: 95° percentile pressione–suono ≤50 ms e scarto scena–suono ≤40 ms, misurati con ripresa esterna su almeno 30 attacchi. Registrare separatamente Bluetooth e MIDI. Nessuno slittamento cumulativo dopo dieci ripetizioni.

Provare almeno un tablet, una LIM mono e un computer, a freddo e offline dopo installazione. Verificare le 600 combinazioni di base, più semi variabili, modalità assistite, cambio parte, legature, 2/4, 3/4, 6/8 e ritagli. Confrontare lo stesso registro di input con e senza band: identici esiti, stelle, progressi e token. Obiettivo aggiuntivo del pilota: ≤5 MB di asset nuovi e ≤32 MiB decodificati contemporaneamente. In caso di superamento ridurre i campioni e riprovare.

| Priorità e fase | Dipendenza, responsabile, stima in giornate-persona | Evidenza per avanzare | Rischio e ripristino |
|---|---|---|---|
| P0 · Riferimento | Audio + sviluppo, 1–2 | Registrazione attuale con e senza input; inventario firmato per i materiali usati | Fonte dubbia → solo sintesi propria |
| P0 · Ponte | Riferimento; arrangiatore, sviluppo e grafica, 4–7 | A/B e controllo senza cassa; test delle battute 2–4 e dei 12 compassi | Mascheramento → base essenziale o versione precedente per profilo |
| P0 · G10 | Ponte e verifica diritti; docente + collaudo, 2–4 oltre ai tempi della scuola | [Scheda](20-prova-ascolto.md), misure tecniche e decisione documentata | Affaticamento o perdita di precisione → ridurre densità e ripetere |
| P1 · Trasferimento | G10 favorevole; équipe, 5–9 | `echo` senza suggerimenti, `fly` senza falsa intonazione, `post` senza anticipazioni, `conduct` senza ingressi automatici, R44 e M15 verificati | Disattivare per singola attività |
| P2 · Estensione | Prove precedenti e autorizzazioni per ogni risorsa; produzione + QA, 3–6 per genere più 1–2 per gioco da adattare | Revisione per capitolo e verifica con docente prima di ogni lotto | Tornare al catalogo precedente mantenendo profili e dati |

Stime basate sul riuso delle parti fra livelli, escluse acquisizioni di diritti e registrazioni esterne. La produzione estesa richiede **tutti e tre** gli esiti favorevoli: controllo tecnico, diritti documentati, validazione didattica G10.

Metodo: `router` e `game-docs` per struttura e verifiche; `audio-design` per separare i ruoli; `ableton-arrangement` per la forma; `native-instruments-komplete` e `ableton-mcp` per l’inventario; `audio-mixing-mastering` per il confronto a pari volume e i controlli mono.

## Prime cinque attività operative

1. Registrare il ponte attuale con seme 1, una volta senza input e una con gli attacchi previsti.
2. Selezionare le sorgenti originali o già autorizzate e compilare una riga di registro per ciascuna.
3. Produrre il confronto di solo basso sulle battute 2–4, poi A e B complete con la cassa riservata al bambino.
4. Collegare suono e scena del solo pilota dietro un’opzione reversibile; misurare sincronismo, volume, silenzio e parità degli esiti.
5. Eseguire la prova G10 con docente e bambini, annotare le difficoltà e decidere se estendere, rivedere o fermare la proposta.
