# RitmoLab · Prompt per il piano musicale e visivo

Copia il testo dalla riga seguente in una sessione con accesso al progetto RitmoLab.

---

Agisci come direttore musicale, arrangiatore, docente di musica della scuola primaria, progettista audio per videogiochi e direttore artistico. **Prepara un piano di miglioramento delle colonne sonore degli esercizi di RitmoLab**, realizzabile per fasi e verificabile in classe. Scrivi in italiano. In questa fase consegna esclusivamente il piano: lascia invariati codice, sessioni audio, librerie, licenze e versione dell’app.

## Esperienza desiderata

Il bambino deve sentirsi parte di una band. Deve poter dire «il basso risponde alla batteria», riconoscere cosa cambia quando entra uno strumento e motivare una preferenza con un dettaglio ascoltato. Conserva lo stesso compito musicale mentre cambia l’arrangiamento. Il gesto musicale continua a guidare il personaggio. Evita comandi di gioco obbligatori, voti sul gusto e penalità per chi sceglie meno stimoli.

Apri il piano con un esempio concreto: **“Il ponte sospeso”, `jump` 3, seme 1**, prima nella versione attuale, poi in due arrangiamenti originali, pop e funk. Verifica gli eventi generati. Racconta battuta per battuta un passaggio che includa un attacco, una tenuta e una pausa. Descrivi cosa suona la band, cosa fa l’allievo, cosa vede sul ponte e cosa resta in silenzio. Distingui sempre osservazioni sul software, ipotesi e proposte da ascoltare.

## 1. Parti dall’app reale

- Leggi `docs/game-evolution/`, soprattutto direzione artistica, integrazione musicale, accessibilità, architettura e registro delle prove. Considera i cinque mondi, i 30 giochi, i 600 livelli e le 88 lezioni R1–R48 e M1–M40. Includi esercizi ritmici, dettati, canto, ascolto e lettura anche fuori dalla Palestra. Mantieni Piazza e identità dei mondi.
- Segui il percorso degli eventi da `src/gym/music.js` e `lessons.js` a `performance.js`, `Session.jsx`, `Scene.jsx`, `rehearsal.js` e `gameCards.js`. Esamina anche `src/engine/AudioEngine.js`, `PercussionSounds.js`, `ScoreMixer.js`, `src/components/FloatingMixer.jsx`, i campioni e i relativi avvisi. Verifica quali componenti siano effettivamente condivisi.
- Documenta per attività: sorgenti sonore, strumenti, qualità di attacchi e code, dinamica, ripetitività, equilibrio, controlli disponibili e condizioni che escludono la base. Distingui accompagnamento generico, seconda voce scritta, modello, guida, risposta dell’allievo, metronomo ed effetti. Spiega quando proteggere il silenzio. Indica file e funzioni a sostegno dei rilievi; segnala cosa richiede ancora ascolto.

## 2. Progetta sette identità musicali e visive

Prepara una scheda per ciascun genere. Usa queste direzioni come punti di partenza, con varianti motivate per epoca e contesto:

| Genere | Relazione musicale da far sentire | Regia visiva possibile |
|---|---|---|
| Pop | Pulsazione stabile, basso e cassa insieme, apertura del ritornello con chitarre o synth | Palco contemporaneo, pannelli luminosi che si aprono al cambio di sezione |
| Funk | Basso sincopato, chitarra stoppata, incastri e risposte brevi dei fiati | Serigrafia anni Settanta, forme geometriche che si incastrano sugli accenti |
| R&B | Piano elettrico, accordi estesi, basso morbido e spazio per la voce | Studio serale, luce calda e superfici morbide che seguono le code |
| Rap / hip-hop | Beat originale, cassa e rullante, spazio per sillabe e respiri; confronta boom bap e produzione contemporanea | Campionatore a pad, collage tipografico, gruppi di sillabe visibili solo quando utili |
| Rock | Dialogo fra riff originale, basso e batteria, contrasto fra strofa e ritornello | Sala prove, amplificatori e poster stampati; cambi di luce sugli ingressi |
| Blues | Forma a dodici battute dove compatibile, shuffle, domanda e risposta | Piccolo palco in legno, due zone di luce che si rispondono |
| Jazz | Ride, walking bass, accordi ritmici e ascolto reciproco; confronto fra swing e suddivisione regolare | Illustrazione da copertina, strumenti in primo piano a turno |

Per ogni scheda specifica strumenti e articolazioni, ruolo di ogni parte, registro, dinamica, forma, metri e tempi adatti, compatibilità con 4/4 e 6/8, limiti di adattamento, palette, materiali, animazioni, effetti e versione a movimento ridotto. Proponi tre densità: essenziale, gruppo, arrangiamento completo. Mostra come variare introduzione, frase, ripresa e finale anche nei loop brevi. Evita di troncare forme musicali per farle entrare in un livello. Indica quando scegliere un altro genere.

Contestualizza origini e pratiche musicali con linguaggio adatto all’età e fonti verificabili. Evita caricature culturali. Mantieni riconoscibili personaggi, segnali, tasti e ostacoli del mondo ospitante. Ogni movimento significativo deve corrispondere a un evento udibile o a un segnale didattico necessario.

## 3. Costruisci un percorso di ascolto

- Progetta una progressione: sentire la pulsazione → distinguere i timbri → seguire una parte → riconoscere gli incastri → confrontare interpretazioni → scegliere e spiegare. Per ogni passaggio indica consegna breve, comportamento osservabile e variante facilitata.
- Prevedi confronti A/B facoltativi a volume percepito comparabile, stesso seme, tempo, tonalità, eventi e valutazione. Fai ascoltare prima una sola differenza, poi l’intera band. Esempio: «Quando torna il basso, quali colpi fa insieme alla cassa?». Includi un secondo ascolto senza indizi grafici per verificare cosa si riconosce a orecchio.
- Produci una matrice dei 30 giochi e una mappa delle 88 lezioni per ID, raggruppabili quando condividono la stessa motivazione. Indica obiettivo, genere principale, alternativa, densità, parti consentite ed esclusioni. Copri i 600 livelli con regole per capitolo ed eccezioni esplicite. Verifica copertura e conflitti. Evita l’associazione rigida mondo = genere.

## 4. Definisci la produzione sonora

Cerca tra le skill disponibili e usa quelle pertinenti, a partire da `router`, `audio-design`, `ableton-arrangement`, `native-instruments-komplete`, `ableton-mcp` e `audio-mixing-mastering`. Riporta quali hanno influito sulle decisioni. Se utile, consulta in sola lettura gli MCP e le collezioni locali autorizzate. Verifica edizione di Live, limiti, plug-in, librerie e preset effettivamente disponibili. Distingui installato, accessibile, ascoltato e autorizzato alla distribuzione. Se manca accesso, indica la verifica pendente e una soluzione alternativa.

Valuta, senza presumerne la disponibilità, Battery per le batterie, Kontakt per gli strumenti acustici, FM8 per i piani elettrici, Massive X per i synth e Guitar Rig per le chitarre. Proponi una sessione Ableton di riferimento con tracce, mandate, effetti, dinamica, criteri di esportazione e denominazione dei file. Prevedi esecuzioni e arrangiamenti originali. Evita ricostruzioni di brani, riff o melodie riconoscibili.

Confronta sintesi ed eventi in tempo reale, campioni con licenza adeguata, parti audio premiscelate e approccio ibrido. Raccomanda una soluzione motivata per variazioni di BPM, trasposizione, sincronizzazione, peso, memoria, manutenzione e uso offline. Live e Komplete restano strumenti di produzione: a scuola l’app deve funzionare autonomamente.

**Licenze:** controlla `LICENSE` e `public/samples/LICENSE.txt`. Per ogni risorsa proposta distingui uso in un mix, traccia separata, loop, nota isolata e file estraibile dalla distribuzione web o desktop. Verifica le condizioni ufficiali della singola libreria e cita fonte, data e clausola pertinente. Il possesso del software non basta a dimostrare i diritti di redistribuzione. Se i termini sono incerti, sospendi l’inclusione e proponi una risorsa originale o con permessi espliciti. Prepara un modello di registro con nome, autore, prodotto, versione, origine, uso, trasformazioni, file distribuiti, diritti, attribuzione ed esito. Durante la futura produzione aggiorna registro, avvisi e crediti **nella stessa modifica che introduce ciascuna risorsa**, conservando gli avvisi esistenti.

## 5. Proteggi il compito musicale

- Usa l’orologio audio esistente per suono e scena. Separa il tempo espressivo della band dalle finestre di valutazione. Swing, shuffle e microvariazioni non devono spostare i bersagli né contraddire la notazione. Se la suddivisione è oggetto della lezione, rendila esplicita e coerente.
- Definisci regole per conteggio, attesa, errore, tenuta, rilascio, pausa scritta, ripetizione, cambio di tempo, fine frase e ripresa. Distingui pausa della parte dell’allievo e silenzio dell’intero gruppo. Nei dettati evita anticipazioni sonore o visive della soluzione; nel canto controlla il rientro della base nel microfono.
- Proponi controlli separati per band, modello, allievo, click, voce ed effetti. Fissa obiettivi misurabili per intelligibilità, picchi, volume percepito, sincronismo e latenza. Verifica mono, casse della LIM, cuffie, tablet, MIDI, microfono, modalità silenziosa e riduzione degli stimoli. Prevedi una base leggera di riserva se un suono manca.

## 6. Consegna un piano eseguibile

Dopo l’esempio iniziale presenta diagnosi, sette schede, mappa di copertura, architettura proposta, inventario e registro licenze, quindi una roadmap con priorità, dipendenze, ruoli, stime per intervalli, rischi, criteri di accettazione e ripristino. Distingui dati misurati da obiettivi proposti.

Parti dal confronto pop/funk sul ponte. Estendi la prova a `echo`, `fly`, `post` e `conduct` per verificare ascolto, intonazione, lettura e direzione. Includi un dettato e un esercizio vocale. Prepara una scheda docente pronta da stampare con prove brevi, ordine A/B alternato, osservazioni anonime e criteri per decidere se procedere. Misura separatamente precisione musicale, riconoscimento all’ascolto, preferenza motivata, leggibilità e affaticamento. **Subordina la produzione estesa alla verifica tecnica, alla chiarezza dei diritti e alla prova G10 con docente e bambini.** Chiudi con le prime cinque attività operative in ordine di esecuzione.
