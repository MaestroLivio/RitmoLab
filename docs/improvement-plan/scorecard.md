# Scorecard iniziale

Valutazione qualitativa del repository alla baseline locale `afb11fb` (RitmoLab 1.5.0). I punteggi non sono misure di qualità assolute: **1** indica evidenza di criticità o copertura debole, **3** una base presente con lacune, **5** copertura forte verificata. **N/V** significa non verificato.

| Area | Punteggio | Confidenza | Evidenza e limite |
|---|---:|---|---|
| Valore e copertura didattica | 4/5 | Media | 88 livelli, spiegazioni e un percorso documentato (`src/data/curriculum.js`, `docs/percorso-didattico-repertorio.md`); validità pedagogica da verificare con insegnanti e allievi. |
| Progressione e feedback | 3/5 | Media | Sblocco sequenziale, stelle, accuratezza e valutazione docente in `src/engine/LevelManager.js`; non è stata valutata l'efficacia formativa sul campo. |
| Strumenti e accesso all'esercizio | 3/5 | Alta sul difetto puntuale | Il rendering xilofono dipende dalle note attive (`LessonInstruments.jsx:20-24`); perciò non mostra necessariamente l'ottava completa. |
| Accessibilità | 3/5 | Bassa | Esistono impostazione per dimensione testo e tolleranza (`SettingsManager.js`, `SettingsModal.jsx`), scorciatoie e gestione reduced-motion (`RhythmTapGame.jsx`); nessun audit WCAG o screen reader completato. |
| Architettura e manutenibilità | 3/5 | Bassa | React, moduli engine separati, test Node e pipeline; non svolta analisi strutturale completa né coverage report. |
| Privacy e sicurezza | N/V | Bassa | Dati di progressi e progetti in `localStorage`; non è una valutazione di threat model, telemetria, policy o conformità. |
| Prestazioni | N/V | Bassa | Nessuna profilazione o misurazione su dispositivi reali. |
| Test e rilascio | 4/5 | Alta per la configurazione, media sull'esercizio reale | `npm test` superato; workflow release e deploy PWA presenti. Installer e release remota non sono stati rieseguiti in questo audit. |
| Licenze e provenienza contenuti | N/V | Bassa | `package.json` dichiara CC-BY-4.0; compatibilità di dipendenze, campioni, font, repertorio e media non è stata verificata. |

## Priorità emerse

1. **P0 — Intervento richiesto dall'utente:** rendere lo xilofono sempre un'ottava intera, mantenendo evidenza visiva delle note dell'esercizio e accessibilità di tutte le barre.
2. **P1 — Validazione accessibilità:** test manuali documentati su tastiera, focus, contrasto, ingrandimento/reflow, screen reader e input touch; correggere solo i problemi confermati.
3. **P1 — Chiarezza della valutazione:** verificare con docenti che accuratezza, stelle e avanzamento rappresentino feedback utile e non penalizzante; progettare criteri e modalità pratica non competitiva.
4. **P2 — Affidabilità dati e qualità:** test di importazione dati malformati/quota storage, casi limite di progressione e regressione visiva su viewport e piattaforme supportate.
5. **P2 — Governance:** inventario licenze/provenienza e revisione privacy/sicurezza prima di ampliare distribuzione o raccolta dati.

## Criterio di lettura

La priorità esprime rischio o valore potenziale, non certezza del beneficio. Gli interventi P1 che richiedono test non devono essere trasformati in correzioni speculative: prima si raccolgono evidenze riproducibili.
