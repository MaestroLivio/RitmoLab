# Piano di miglioramento RitmoLab

**[Piano integrato dell’intero programma, dalla versione 1.21.0](piano-integrato.md)** — percorso dal gioco al concerto, interventi per area, priorità, prove di accettazione e checklist di avanzamento. I documenti seguenti descrivono le fasi precedenti.

**[Diagnostica e piano operativo 1.11.2 · 13 dicembre 2026](1.11.2/README.md)** — prove ripetibili, interfacce, 88 missioni, 12 arrangiamenti, priorità e collaudo in classe. Di seguito il piano storico.

**[Stato di attuazione nella 1.13.0](1.13.0.md)** — menu iniziale, lezioni saltabili, studio audio multitraccia, dispositivi e limiti dichiarati.

**[Stato di attuazione nella 1.12.0](1.12.0.md)** — interventi consegnati, verifiche e lavoro ancora aperto.

**Stato:** Fase 3 — interventi selezionati in preparazione/pubblicazione come RitmoLab 1.6.0.  
**Baseline verificata localmente:** commit `afb11fb`, `package.json` 1.5.0.  
**Data:** 2026-12-01.

## Come usare questo piano

La selezione utente registrata è INS-01, A11Y-01, A11Y-02 e PED-01. Gli interventi implementati sono pubblicati nel sorgente 1.6.0. La validazione con docenti e i test manuali con tecnologie assistive restano aperti; non si dichiara conformità completa.

Le stime sono relative (S/M/L), non impegni di calendario. Le proposte tecniche e didattiche sono ipotesi da validare con docenti e allievi; non sono risultati di test con utenti.

## Evidenze raccolte

- `npm test` è terminato con esito positivo nella working copy.
- `npm run build -- --outDir <temporary-audit-path>` completato: 1.967 moduli trasformati, build Vite 6.4.4 riuscita in 58,98 s; output temporaneo, senza toccare `dist`.
- Il curriculum dichiara e testa 48 livelli ritmici e 40 melodici (`src/data/curriculum.js`, `src/tests/curriculum-evaluator.test.js`).
- La progressione e i progetti sono salvati in `localStorage` (`src/engine/LevelManager.js`); le impostazioni hanno un archivio separato (`src/engine/SettingsManager.js`). Non è stata fatta un'analisi legale o di minaccia.
- La pipeline di release definisce job desktop, Android e pubblicazione GitHub (`.github/workflows/release.yml`); il deploy PWA è separato (`.github/workflows/deploy-pwa.yml`).
- Inventario locale: 138 file tracciati; `public/samples` circa 10 MB e `public/fonts` circa 896 KB; 93 file sotto `public`. Dimensioni locali non sono benchmark di prestazioni.
- In `src/components/LessonInstruments.jsx:20-24`, il rendering dello xilofono è `activeNotes`, mentre quello della tastiera è una porzione della scala fino alla nota più alta attiva (minimo otto note). Questo rende verificabile la richiesta di mostrare sempre un'ottava completa sullo xilofono.
- Il documento didattico di progetto `docs/percorso-didattico-repertorio.md` descrive obiettivi e percorso per i livelli, ma non costituisce una validazione indipendente dell'accuratezza musicale.

## Limiti

Non sono stati svolti test con bambini/docenti, prove assistive-technology, scansione di sicurezza o licenze, misure prestazionali su dispositivi target, né verifica di ogni installer installato. L'accesso alla ricerca web non è risultato disponibile; perciò non si attribuiscono benchmark o citazioni esterne non verificate. La scorecard registra lo stato osservabile nel repository, non una certificazione.

## File

- `scorecard.md` e `scorecard.json`: sintesi con confidenza e limiti.
- `audit-reports.md`: audit statici approfonditi su didattica, accessibilità, architettura, sicurezza e privacy, con evidenze puntuali.
- `accessibility-test-matrix.md`: protocollo di test manuali, non ancora eseguito.
- `proposals.json`: backlog con priorità, dimensione e criteri di accettazione.
- `dependencies.json`: dipendenze e ordine suggerito.
- `checklist.md`: selezione unica; nessun intervento è preselezionato.
