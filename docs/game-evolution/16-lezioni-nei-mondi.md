# Le 88 lezioni nei cinque mondi

**Obiettivo della prima consegna:** dalla Piazza si entra in «Palestra e lezioni» e si sceglie un mondo. Rimuovere i due pulsanti «Apri tutte le lezioni di ritmo» e «Apri tutte le lezioni di melodia» e i corrispondenti selettori di percorso. Conservare i termini musicali nelle istruzioni, nelle impostazioni e nei nomi delle attività.

In ciascun mondo mettere in evidenza «Continua», poi presentare per competenza le lezioni e i giochi di allenamento vicini. Esempio: nella Giungla, «Il gioco del silenzio» riunisce R37–R42 e propone «Salta a tempo» per esercitare le pause. Il gioco resta facoltativo. La lezione mantiene il proprio esercizio, anche quando richiede dettato, scrittura o composizione.

## La giungla del ritmo · 48 lezioni

Riunire tutti gli otto capitoli in ordine. Oggi `src/gym/lessons.js` assegna il settimo all'Isola e l'ottavo al Festival: trasferirli integralmente nella Giungla, evitando doppioni.

| Lezioni | Capitolo | Gioco di allenamento suggerito |
|---|---|---|
| R1–R8 | Il battito del cuore | Il tamburo magico |
| R9–R16 | Al trotto con gli ottavi | Il treno del ritmo |
| R17–R24 | La corsa dei sedicesimi | Il duello dei tamburi |
| R25–R30 | Il corpo suona | Body Percussion Party |
| R31–R36 | Il ballo dei gesti | L’orchestra impazzita |
| R37–R42 | Il gioco del silenzio | Salta a tempo |
| R43–R45 | Detective del ritmo | Il duello dei tamburi |
| R46–R48 | La mia orchestra | Il treno del ritmo |

## Lezioni melodiche · proposta per competenza prevalente

Classificare la singola attività, perché nello stesso modulo si alternano canto, ascolto e scrittura. Ogni ID ha una sola destinazione. Gli intervalli includono gli estremi.

| Mondo | Lezioni | Competenza e collegamento ai giochi |
|---|---|---|
| L’isola dei suoni · 8 | M1, M5–M6, M13–M14, M23, M31, M38 | Eco, risposta, riconoscimento di incisi, ascolto delle parti e dettato di cadenza. Allenamento: L’eco musicale e Gemelli sonori. |
| La valle delle voci · 14 | M2–M4, M7, M9–M12, M15, M25, M33–M36 | Durate vocali, salti, segni della mano, canto con testo, nota tenuta, fraseggio e intonazione. Allenamento: Vola con la voce e Il karaoke delle stelle. |
| La città delle note · 11 | M8, M16–M22, M24, M32, M37 | Lettura sul rigo, scrittura e ricostruzione delle frasi, anche della seconda voce. Allenamento: Il pentagramma infinito e Costruisci la melodia. |
| Il festival della musica · 7 | M26–M30, M39–M40 | Bordone, ostinato, canone, canto con Orff e composizione a due voci. Allenamento: La grande orchestra e Il compositore fantastico. |

Per i casi misti conta ciò che l'allievo deve fare: M31 richiede di distinguere due parti all'ascolto, M32 di scrivere la seconda voce, M40 di comporre per due voci. Per M1–M9 mantenere sia lo studio preparatorio sia il collegamento al brano originale, sotto lo stesso ID.

## Continuità didattica e tecnica

- In `src/gym/lessons.js` definire la destinazione per ID e raggruppare le lezioni per mondo. Conservare in `src/data/learningPaths.js` gli identificatori interni utili a partiture, prerequisiti e compatibilità. Il mondo visibile non deve determinare il tipo di esercizio.
- In `Gym.jsx`, `Missions.jsx` e `LevelSelector.jsx` eliminare le vie parallele di selezione. Distinguere il mondo di appartenenza dalla successione didattica. Dopo M7 proporre «Prossima lezione: M8 · La città delle note», con possibilità di restare nella Valle. Mai saltare un prerequisito perché è in un altro mondo.
- «Riprendi», ripasso, registro docente e collegamenti dallo spartito risolvono l'ID nella nuova destinazione. Un vecchio ingresso generico a Ritmo apre la Giungla; quello a Melodia riprende la lezione nota o presenta i quattro mondi pertinenti nella stessa Palestra.
- Mantenere stelle, completamenti, attività saltate, sblocchi, bozze e progetti per profilo. Contare le lezioni una volta sola: 48 + 8 + 14 + 11 + 7 = 88. I 600 livelli dei 30 giochi conservano il loro conteggio.

## Verifica prima della consegna

Confrontare la mappa con il catalogo reale: 88 ID distinti, nessuna omissione, R1–R48 solo nella Giungla, M1–M40 ciascuna in uno degli altri mondi. Aggiornare `src/tests/learning-menu.test.js` per separare i controlli sul curriculum dai controlli sugli ingressi visibili. Provare un profilo nuovo e uno già avviato, inclusi R42 → R43, R45 → R46 e M7 → M8 → M9. Verificare che un cambio di mondo non azzeri lo stato e che il pulsante Indietro torni al mondo di provenienza.
