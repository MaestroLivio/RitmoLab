# Piano di miglioramento — esercizi e arrangiamenti

**Data:** 2026-12-11. **Baseline:** RitmoLab 1.9.5 (commit `71d3310`), modifiche 1/3/9/10 non committate.

## Obiettivo

Migliorare la qualità didattica e musicale di esercizi e arrangiamenti, senza cambiare i livelli di Apprendimento né il formato dei Brani completi.

## Stato attuale (evidenze)

- Esercizi: `RhythmTapGame.jsx` (ritmo e melodia), `DictationGame.jsx`, `GridEditor.jsx`; valutazione in `RhythmEvaluator.js`.
- Arrangiamenti: `src/data/songPieces.js`, `src/data/completePieces.js`, `src/data/performances.js`, `src/data/songVerses.js`.
- Già presenti: metronomo con frazione, pad, strumentario, registrazione, distintivi, offline, MIDI, pitch detection.
- Già migliorato: triangolo in levare, rimozione `corpoOstinato` da L6, L9 solo ostinato del corpo.

## Priorità

### P0 — Valore alto, costo basso

1. **Pratica mirata su passaggi difficili (loop A–B + tempo ramp).**
   - Perché: il ripetere il passaggio difficile a tempo ridotto è il gesto che fa crescere la competenza.
   - Acceptance: l'utente seleziona battuta iniziale e finale; il brano ripete solo quel tratto; il tempo sale del 5% a ogni esecuzione corretta (≥1 stella), fino al 100%.
   - File: `RhythmTapGame.jsx`, `AudioEngine.startScorePlayback` (già supporta `loop`).

2. **Feedback in tempo reale su altezza durante il canto.**
   - Perché: oggi il feedback vocale è solo in `RhythmTapGame` (modalità canto); manca nei Brani completi e nel Karaoke.
   - Acceptance: in `KaraokePerformance.jsx` e nei brani completi, quando il microfono è attivo, mostro nota rilevata, cent e stato (intonato/sbagliato) allineati al passo corrente.
   - File: `KaraokePerformance.jsx`, `PitchDetector.evaluatePitchMatch`.

3. **MIDI come input di primo livello.**
   - Perché: la tastiera MIDI è già supportata, ma solo in esercizi e sandbox; non nei brani completi/karaoke.
   - Acceptance: pulsante "Suona con MIDI" nei brani completi, con indicazione di stato; le note MIDI vengono valutate come input tap.
   - File: `CompletePieces.jsx`, `SongPieces.jsx`, `MidiManager`.

### P1 — Valore alto, costo medio

4. **Arrangiamenti: coerenza ritmica e strumentale.**
   - Perché: evitare sovrapposizioni inutili tra percussioni/corpo; rispettare tipicità ritmiche (già iniziato).
   - Acceptance: per ogni brano, una sola parte ritmica per battuta nei momenti di canto; triangolo solo in levare; tamburello solo sul colpo; documentare le scelte in `songPieces.js`.
   - File: `completePieces.js`, `songPieces.js`, `performances.js`.

5. **Semplificazione del rigo durante l'esercizio.**
   - Perché: il rigo è denso; i bambini faticano a seguire.
   - Acceptance: opzione "rigo semplificato" che mostra solo le note del passo corrente ±2 battute; attivabile in impostazioni.
   - File: `RhythmTapGame.jsx`, `SettingsManager`.

6. **Esercizi di dettato ritmico/melodico standalone.**
   - Perché: il dettato esiste solo dentro i livelli; utile come allenamento libero.
   - Acceptance: nuova modalità "Dettato libero" nel Laboratorio, con scelta di metro e difficoltà.
   - File: nuovo componente o estensione di `DictationGame.jsx`.

### P2 — Valore medio, costo alto

7. **Adattamento automatico della difficoltà.**
   - Perché: oggi la difficoltà è fissa per livello.
   - Acceptance: se l'allievo ottiene 3 stelle per 3 volte consecutive, propone il livello successivo; se <1 stella per 2 volte, propone ripasso.
   - File: `LevelManager.js`, `RhythmEvaluator.js`.

8. **Esportazione e condivisione degli arrangiamenti.**
   - Perché: i docenti vogliono modificare i brani.
   - Acceptance: esporta brano in formato leggibile (JSON o MusicXML semplificato) e importa con validazione.
   - File: `GridEditor.jsx`, nuovo modulo export.

9. **Accessibilità degli esercizi.**
   - Perché: il rigo animato non è accessibile a screen reader.
   - Acceptance: descrizione testuale del passo corrente in `aria-live`; input da tastiera completo; contrasto verificato.
   - File: `RhythmTapGame.jsx`, `ExerciseScoreCues.jsx`.

## Dipendenze

- P0-1 richiede `score.loop` (già supportato).
- P0-2 richiede `PitchDetector` già presente.
- P0-3 richiede `MidiManager` già presente.
- P1-4 richiede revisione manuale degli arrangiamenti (lavoro didattico).
- P2-8 richiede formato di scambio stabile.

## Fuori scope

- Modifiche ai livelli di Apprendimento (struttura e titoli).
- Cambio del formato dei Brani completi.
- Nuovi canti (a meno di richiesta esplicita).

## Criteri di accettazione globali

- `npm test` verde; `npm run build` verde.
- Nessuna regressione nei test esistenti del curriculum.
- Ogni nuova modalità ha un indicatore di stato accessibile (`aria-live` o `role="status"`).
- Le preferenze utente (loop, tempo, rigo semplificato, MIDI) sono salvate in `localStorage` tramite `SettingsManager`.
