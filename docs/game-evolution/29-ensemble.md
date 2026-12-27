# Ensemble · secondo arrangiamento dei 94 mix

Per confrontare le versioni, ascoltare la stessa frase allo stesso volume. Le prime versioni sono nel tag `v1.25.0`. I collegamenti qui sotto aprono i nuovi mix.

- [Bossa nova](../../public/samples/piloti/bossa-1.mp3): seguire il disegno della chitarra nylon e l’ingresso degli archi nella seconda battuta.
- [Son cubano](../../public/samples/piloti/son-3.mp3): distinguere la clave di legno dal dialogo fra conga e bonghi. Le trombe rispondono alla seconda battuta.
- [R&B](../../public/samples/piloti/fly-2.mp3): organo in levare, due note di vibrafono e archi più presenti nella frase centrale.
- [Rock](../../public/samples/ponte-rock-live.mp3): ascoltare la ripresa dell’organo alla quinta battuta. Le battute 2–4 del Ponte mantengono l’organico precedente per il confronto cieco, ora calibrato a −18,7 LUFS.
- [Piazza](../../public/samples/studio/piazza.mp3): il movimento della chitarra passa in secondo piano quando risponde il vibrafono.

Il Set privato `RitmoLab - Ensemble.als` contiene le **sole aggiunte** a 76 BPM. Si combina con i cinque master stereo originali. Nel browser di Live sono stati caricati Percussion Core Kit, Ac Strings Orch, Basic Nylon Concerto Guitar, Organ Bandstand, Vibraphone e Some Trumpets. FM8 e Supercharger rimangono nei master precedenti. Nessuna libreria Kontakt aggiunta.

## Riproduzione e controlli

1. Conservare i 94 MP3 di riferimento in `exports/ponte-studio/prima-ensemble/` con i percorsi relativi a `public/samples/`.
2. `node scripts/studio-ensemble.mjs > exports/ponte-studio/ensemble.json` genera le sei parti, i tempi e gli intervalli da lasciare liberi. In Live le clip iniziano a 1.1.1 e durano 712 battute. Esportare `Ensemble.wav` stereo 48 kHz. I master privati restano nella stessa cartella.
3. `python3 scripts/mix-ensemble.py` richiede NumPy e FFmpeg. Verifica gli originali, protegge le pause anche dalle code delle nuove parti e scrive i candidati in `ensemble-mix/`. `levels.json` riporta percorso, campioni per canale, correlazione col riferimento prima delle aggiunte, LUFS delle aggiunte, LUFS e dBTP finali e LUFS degli estratti del Ponte.

Verificati 5.172 eventi MIDI e 90 intervalli protetti, durata invariata al campione sui 94 MP3 decodificati. Da −21,2 a −17,9 LUFS, massimo −2,5 dBTP. I dati dei registri 22–28 descrivono le versioni precedenti. Prima di pubblicare ascoltare su cuffie e casse scolastiche, in particolare la chiarezza della guida e il bilanciamento delle percussioni.
