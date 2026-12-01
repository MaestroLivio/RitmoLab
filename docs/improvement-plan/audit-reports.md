# Audit interni — didattica, accessibilità, architettura e privacy

Analisi statica del codice alla baseline `afb11fb` (RitmoLab 1.5.0), svolta il 2026-12-01. Le severità indicano impatto potenziale, non conformità certificata. Non sono stati coinvolti utenti o docenti; non sono stati eseguiti screen reader, axe/WAVE, threat modeling formale o test su installer.

## Didattica e contenuti

### Aspetti solidi osservati

- Il curriculum è organizzato in due sequenze (48 ritmiche, 40 melodiche) e contiene obiettivi, conteggi e suggerimenti per molti livelli (`src/data/curriculum.js`; i conteggi sono asseriti in `src/tests/curriculum-evaluator.test.js`).
- Sono presenti più modalità: editor, esecuzione/tap, dettato e performance (`src/App.jsx`, `src/components/RhythmTapGame.jsx`, `src/components/DictationGame.jsx`, `src/components/KaraokePerformance.jsx`).
- Sono previste tolleranze ritmiche configurabili, con impostazione generosa predefinita (`src/engine/SettingsManager.js:8-26,54-56`).
- Il repertorio è accompagnato da note su varianti, registro e adattamenti espliciti in `docs/percorso-didattico-repertorio.md`.

### Rilievi

| ID | Severità | Evidenza | Valutazione |
|---|---|---|---|
| PED-A1 | Media | `src/data/curriculum.js` include spiegazioni narrative e affermazioni generali (es. M9, righe 912-918: le note pentatoniche «non stonano mai»; M2, note analoghe sulla scala). | Formulazioni assolute possono confondere: una scala non garantisce da sola consonanza in ogni armonia/contesto. Raccomandata revisione musicale/editoriale da docente; non è prova che l'attività sia errata. |
| PED-A2 | Media | Etichette come `FIGURE_INFO` distinguono figura/valore e indicano «Intero 4/4», «Metà 2/4», «Quarto 1/4» (`curriculum.js:20-30`). | La notazione unisce nome della figura e frazione metrica; può sembrare una segnatura di tempo anziché un valore di durata. Verificare comprensione e terminologia con insegnanti e alunni. |
| PED-A3 | Media | `RhythmEvaluator` assegna classi `perfect`, `good`, `wrong_pitch`, `extra`, missed; `LevelManager` conserva accuratezza e stelle (`src/engine/RhythmEvaluator.js`, `src/engine/LevelManager.js:73-87`). | La misura automatica considera tempo/intensità della risposta, non comprensione musicale complessiva. Rendere espliciti i limiti e mantenere spazio per feedback descrittivo/docente. |
| PED-A4 | Da validare | Le consegne di body percussion suggeriscono gesti fisici specifici (`curriculum.js`, area ritmica; `RhythmTapGame.jsx` mappa suoni/strumenti). | Sono presenti alcune alternative (es. click della lingua per lo schiocco in una consegna), ma non un'alternativa equivalente dichiarata per ogni gesto. Verificare opzioni senza movimento, con input alternativo e ruoli di ascolto. |

### Conclusione didattica

Il codice mostra un impianto progressivo e multimodale, ma la correttezza/adeguatezza didattica non è attestabile tramite sola lettura. Raccomandati revisione da insegnante di musica primaria di terminologia e affermazioni armoniche, e brevi prove formative per capire consegne, feedback e possibilità di ripetizione. Non introdurre modifiche a valutazione o curriculum sulla sola base di questo audit.

## Accessibilità e UX

### Aspetti solidi osservati

- Tutte le impostazioni offrono tre dimensioni testo; sono previste tolleranze di risposta (`SettingsManager.js:8-33`).
- Esistono indicatori globali `:focus-visible`, regole per puntatori touch e riduzione delle animazioni (`src/index.css:609-620,664-671`).
- Sono presenti nomi accessibili, stati `aria-pressed`, `role=status/alert` e progressi etichettati in diverse aree (`App.jsx`, `RhythmTapGame.jsx`, `DictationGame.jsx`).
- L'editor della partitura espone istruzioni tastiera, un handler tastiera e stato live (`GridEditor.jsx:1262-1266,1194-1198`).

### Rilievi con evidenza statica

| ID | Severità | Evidenza | Impatto / controllo richiesto |
|---|---|---|---|
| A11Y-A1 | Alta | `src/components/InstrumentariumModal.jsx:56-78,88-111`: schede sonore sono `div` con `onClick`, senza ruolo, tabindex o handler tastiera. | Non risultano attivabili in modo nativo da tastiera/switch e non hanno semantica di controllo. Convertire in pulsanti semantici, poi testare focus e attivazione. |
| A11Y-A2 | Alta | `SettingsModal.jsx:183-204,208-229,232-255`: switch grafici sono `<button>` senza nome di stato programmatico (`aria-pressed`/`role=switch` + `aria-checked`). | Un utente di screen reader può non conoscere funzione e stato. Associare nome e stato accessibili. |
| A11Y-A3 | Alta | `InstrumentariumModal.jsx:28-31` e `SettingsModal.jsx:49-50`: contenitori di dialogo senza semantica dialog/modal evidente, gestione focus o ripristino focus nel componente. | Il comportamento potrebbe essere gestito altrove, ma non è visibile nei componenti esaminati. Verificare focus trap, Escape, nome, modalità e ritorno al trigger a runtime. |
| A11Y-A4 | Media | `LessonInstruments.jsx:20-24`: xilofono mostra solo `activeNotes`; le note fuori esercizio non sono visibili. | Limita confronto/visione dell'intera estensione richiesta; proposta INS-01 copre la correzione funzionale e didattica. |
| A11Y-A5 | Media | `SettingsModal.jsx:157-165`: righe di tolleranza selezionabili tramite `div onClick`. | Semantica e interazione da tastiera non garantite dal markup mostrato; preferire radio group o pulsanti con stato, dopo controllo completo. |
| A11Y-A6 | Media | Diverse note/risultati musicali sono rappresentati con SVG, colore, animazione e avanzamento visivo; copertura SR alternativa non verificata in tutte le viste. | Verificare equivalenza testuale e annunci non ridondanti durante esecuzione e dettato; non dedurre automaticamente che manchi in ogni caso. |
| A11Y-A7 | Da verificare | `index.css` contiene focus visibile e supporto reduced-motion, ma non è stato calcolato il contrasto di ogni combinazione né provato zoom/reflow. | Eseguire misure e test manuali su temi, colori personalizzati e viewport stretti. |

### Stato dopo interventi selezionati

INS-01, A11Y-01/A11Y-02 e gli interventi editoriali accessibili selezionati sono stati applicati nella working copy: ora il modello xilofono è l'ottava Do4–Do5; i controlli dell'Instrumentarium sono pulsanti; i due dialoghi interessati espongono semantica e gestione del focus; toggle e scelte di tolleranza comunicano stato; i nomi delle figure indicano il valore in quarti e la descrizione pentatonica non promette consonanza universale. La logica pura di estensione delle note ha test automatizzati. Il comportamento reale di focus e annunci screen reader necessita ancora di verifica manuale.

### Conclusione accessibilità

Esistono buone basi, ma il codice statico evidenzia controlli interattivi non semantici nei componenti citati: sono candidati concreti a correzione dopo inclusione nella selezione. Non è una dichiarazione di non conformità WCAG complessiva. Verifica finale necessaria con tastiera, VoiceOver/NVDA o equivalenti, zoom/reflow, touch e almeno un utente assistivo ove possibile.

## Architettura, sicurezza, privacy e prestazioni

### Architettura e test

- Struttura a moduli per componenti, motori, dati e test; responsabilità sonore/MIDI/progressi separate (`src/engine/*`, `src/components/*`).
- `RhythmTapGame.jsx` è un componente esteso e contiene coordinamento di input, sessione, UI, MIDI/microfono e visualizzazione; `GridEditor.jsx` contiene molto codice editoriale/UI. Rischio di regressione e costo di manutenzione: medio, da verificare con refactoring incrementale e test.
- `package.json` definisce test Node per curriculum/evaluator, trasporto, layout e updater; non risulta configurato un test browser end-to-end né copertura quantitativa. I test unitari e build eseguiti per questo audit sono passati, ma non provano il comportamento completo su dispositivi.
- Il caricamento dei campioni è centralizzato in `AudioEngine.prepare()` e carica in parallelo i nomi elencati (`AudioEngine.js:31,58-71`). Asset locali dichiarati offline; il caricamento simultaneo può avere costo iniziale, non misurato su hardware lento.

### Sicurezza e privacy — rilievi da verificare

| ID | Severità | Evidenza | Valutazione |
|---|---|---|---|
| SEC-A1 | Media in sviluppo | `electron/main.cjs:14-19` imposta `webSecurity: false` sulla BrowserWindow. | Disabilita una protezione Chromium nel percorso di sviluppo. Il packaging punta al diverso `electron/main-packaged.cjs` (che non imposta `webSecurity:false` e lascia il default attivo): non va descritto come vulnerabilità confermata dell'app pubblicata. Rimuovere/limitare il flag dev è raccomandato se non indispensabile. |
| SEC-A2 | Bassa / informativa | `electron/main-packaged.cjs:102-108` mantiene `nodeIntegration:false` e `contextIsolation:true`; il preload espone API controllate da verificare separatamente. | Buone impostazioni osservate; audit non ha esaminato in dettaglio tutti gli handler IPC/preload né fatto test dinamici. |
| PRIV-A1 | Media | `LevelManager.js:7-43,149-169` conserva progressi, punteggi, date, progetti e partiture in `localStorage`; `SettingsManager.js:6,92-109` conserva preferenze. | Persistenza locale osservata; non prova assenza di altri flussi di rete. Documentare cancellazione/esportazione e verificare policy e durata. Non risultano account o sincronizzazione in questi moduli. |
| PRIV-A2 | Media | `AudioEngine.js:58-70` scarica campioni sotto `BASE_URL`; updater impacchettato interroga GitHub (`electron/updater.cjs:21,69`); HTML precompilato contiene collegamenti/preconnect Google Fonts (`RitmoLab.html:9-10`). | L'affermazione «offline» va delimitata: riproduzione/campioni locali inclusi per il desktop è intenzione documentata, mentre updater richiede rete e il file HTML contiene risorse/font esterni da verificare rispetto a build/deployment. Nessuna telemetria di prodotto è stata osservata nei moduli esaminati, ma audit globale rete non concluso. |
| SEC-A3 | Da verificare | Il protocollo `ritmolab://` impacchettato controlla il path sotto la root (`main-packaged.cjs:63-89`) e limita navigazione esterna (`122-134`). | È una misura positiva; testare input URL codificati, permessi, link e IPC con revisione di sicurezza dedicata prima di una dichiarazione di sicurezza. |

### Licenze e prestazioni

- `package.json:29` dichiara `CC-BY-4.0`; questa dichiarazione non stabilisce automaticamente la licenza del software, delle dipendenze o degli asset. Non è stato prodotto un inventario SBOM/licenze né verificata la provenienza di ogni campione/font/repertorio.
- Bundle web prodotto nel test: JS 456,02 kB (137,58 kB gzip), CSS 90,48 kB (17,42 kB gzip), build riuscita. Questo è un dato del build locale, non una misura LCP, memoria o FPS.
- La working copy ha circa 10 MB in `public/samples` e circa 896 KB in `public/fonts`; installer locali preesistenti non sono stati esaminati o rigenerati. Non è stato eseguito profiling CPU/memoria o test di rete limitata.

## Esito e follow-up raccomandati

1. Aggiungere i rilievi A11Y-A1/A2/A5 come proposte esplicite, senza modifiche prima della selezione.
2. Sottoporre PED-A1/A2/A3 a revisione di un docente specialista; testare la comprensione con alunni prima di riscrivere il curriculum.
3. Rimuovere o circoscrivere `webSecurity:false` nell'avvio di sviluppo dopo aver verificato che non sia necessario al workflow.
4. Produrre inventario privacy/risorse/licenze e completare controllo di preload/IPC; non formulare conclusioni legali o di sicurezza sulla base del presente audit statico.
5. Pianificare prove manuali e misure prestazionali sui sistemi target; risultati non disponibili in questa fase.
