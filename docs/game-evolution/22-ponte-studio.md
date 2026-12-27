# Il ponte sospeso · Studio

26 dicembre 2026 · produzione locale, in attesa di prova didattica. [Pop · Luce sul ponte](../../public/samples/ponte-pop-live.mp3) e [Funk · Passo di foglia](../../public/samples/ponte-funk-live.mp3).

## Secondo Set · sette stili

La copia privata `exports/ponte-studio/Ponte - Pop e Funk Project/Ponte - Sette stili.als` conserva le prime due scene e aggiunge cinque provini sullo stesso esercizio. Totale: 84 battute e 2.364 note in Arrangement. Le 1.605 note aggiunte sono state confrontate con `exports/ponte-studio/provini.json` per posizione, durata, altezza e dinamica. Stesso organico e licenze del primo Set: FM8 risponde alle frasi, Supercharger tratta il piano. I timbri di chitarra stoppata e basso elettrico restano comuni anche a Rock e Jazz. Valutare in classe se differenziarli ulteriormente.

| Battute in Live | Ascolto | Cosa seguire | LUFS / dBTP |
|---|---|---|---|
| 25–36 | [R&B · Velluto](../../public/samples/ponte-rnb-live.mp3) | Piano elettrico, accordi di nona e passaggio Am9–Am/G | −18,0 / −3,9 |
| 37–48 | [Rap · Parole sul fiume](../../public/samples/ponte-rap-live.mp3) | Batteria spezzata, vuoto alla battuta 8 per inventare una frase | −17,9 / −3,5 |
| 49–60 | [Rock · Corde tese](../../public/samples/ponte-rock-live.mp3) | Quinte di chitarra, ottavi di basso e risposte dei tom | −18,0 / −3,1 |
| 61–72 | [Blues · Botta e risposta](../../public/samples/ponte-blues-live.mp3) | Shuffle, alternanza di quinta e sesta, fiati e FM8 | −18,0 / −4,9 |
| 73–84 | [Jazz · Passi di luna](../../public/samples/ponte-jazz-live.mp3) | Ride in swing, basso in quarti e collegamenti II–V–I | −18,0 / −4,0 |

«Volume band» regola l’insieme. Il confronto copre 21 coppie: scegliere due stili diversi e nascondere i nomi per la prova. Il basso X/Y isola la durata indipendentemente dagli stili scelti. Le armonie A/B condividono ritmo, dinamica e strumenti. Per i mix Studio delle battute 2–4, ascolto ed esecuzione applicano la stessa attenuazione per portare i brani a circa −18,5 LUFS. Livelli misurati prima della correzione, in ordine di Set: −17,9, −18,4, −18,0, −18,5, −18,3, −18,0 e −18,0 LUFS. La correzione riguarda solo gli estratti Studio. I provini sono inclusi nella build locale per la prova offline, senza autorizzazione alla pubblicazione.

## Come provarlo

Piazza → Palestra e lezioni → Giungla del ritmo → Salta a tempo → livello 3. Ascoltare i due mix da «Suona con la band». Per suonare scegliere Pop o Funk, sequenza 1, Avventura, 4/4 a 76 BPM, ritmo automatico. Il titolo indica **Studio** quando si sente l’esportazione di Live. La cassa è riservata al bambino.

La modalità **adattiva** ricrea le parti con sintesi locale quando cambiano eventi o velocità, nell’attesa passo passo, nella dimostrazione o se il mix manca. Al cambio di tempo durante la pausa si riparte con il conteggio e la sorgente adatta. I singoli strumenti del mix stereo non si possono regolare separatamente: usare «Volume Pop e Funk». La prova in classe ritaglia le battute 2–4 mantenendo il fondale neutro. I confronti di basso e armonia usano sintesi locale per isolare la variabile.

**Tre domande:** quale basso lascia più spazio? Dove il basso resta fermo mentre gli accordi cambiano? Quando la band lascia il posto al solo charleston? Nella versione Funk il basso delle battute 2–4 resta sul Do nel confronto di armonia. In entrambe le versioni lo stacco è sul terzo tempo della battuta 3, il charleston isolato sul terzo tempo della 4.

## Scopri uno strumento nella band

Selezionare un genere in alto, aprire «Scopri uno strumento nella band» e scegliere batteria, basso, piano elettrico, chitarra, fiati o sintetizzatore. Con la base originale il laboratorio propone il Pop. Fra le tre frasi di quattro battute viene scelta quella con più attacchi distinti della parte, contando un accordo come un solo gesto. A parità si ascolta la prima. Il passaggio dura circa 13 secondi.

1. **Solo strumento**: imitare una frase con la voce o con un gesto.
2. **Band senza strumento**: ripetere il gesto nel punto in cui manca la parte.
3. **Tutti insieme**: seguire lo strumento ritrovato e descrivere che cosa cambia.

4. **Mix Studio**: confrontare la stessa frase con l’esportazione stereo di Ableton. «Quale strumento riconosci ancora? Che cosa cambia nel suono?» I primi tre ascolti usano la stessa sintesi locale, senza stem estratti da Live. Non assegnare voti alle preferenze.

«Più attacchi» seleziona la frase automaticamente. Per seguire la forma scegliere 1–4, 5–8 o 9–12. Provare i fiati nel Pop: nelle prime otto battute tacciono e l’ascolto isolato è disattivato. Ascoltare prima il gruppo, poi scegliere 9–12 e individuare l’ingresso dei fiati.

La griglia mostra i tempi con almeno un nuovo attacco. Più attacchi nello stesso tempo occupano un solo pallino. Per distinguere tenute e silenzi serve ascoltare. Durante l’ascolto il bordo segue la pulsazione e la sottolineatura indica l’accordo della battuta. Con stimoli ridotti la griglia resta ferma.

## Sessione e partitura

Set privato `exports/ponte-studio/Ponte - Pop e Funk Project/Ponte - Pop e Funk.als`. Live 12 Lite, 76 BPM, 4/4, sei tracce MIDI e due audio vuote. Prima scena e battute 1–12 Pop; seconda scena e battute 13–24 Funk. Sei locatori ogni quattro battute. Sorgente comune: `src/gym/bridgeScore.js`, istantanea privata `exports/ponte-studio/score.json`. Confronto delle note dell’Arrangement con la partitura: 311 Pop e 448 Funk, controllati altezza, posizione, durata e dinamica.

| Battuta | Pop | Funk | Gesto e regia |
|---|---|---|---|
| 1 | Cadd9 | C9 | Basso lungo o sincopato; insegne del piano e foglie seguono parti distinte |
| 2 | G/B | F/C | Tenuta; le risposte FM entrano sopra l’asse |
| 3 | Am7 | C9 | Stacco sul terzo movimento, poi risposta del flicorno Funk |
| 4 | Fmaj7 | C13 | Pausa personale, charleston leggero e ripresa |
| 5 | C/E | F9 | Nuovo appoggio del basso, fiati in levare nel Funk |
| 6 | Dm7 | F9 | Frasi brevi di FM8, spazio alla pausa |
| 7 | Gsus4 | C9/E | Tensione sospesa nel Pop, basso sul Mi nel Funk |
| 8 | G7 | C9 | Risoluzione della sospensione, passaggio di tom |
| 9 | Fmaj7 | Eb9 | Apertura dei fiati nel Pop, inizio della discesa Funk |
| 10 | G/B | D9 | Seconda risposta sui tasti, basso mobile |
| 11 | Am7 | G9 | Ultima tenuta, fiati preparano la cadenza |
| 12 | Cadd9 | C6 | Ritorno al Do, chiusura senza cassa automatica |

Il palco Pop usa tastiera, luci e stelle legate al piano e a FM8. Nel Funk il flicorno reagisce alle entrate dei fiati, le foglie a basso e chitarra. In modalità a movimento ridotto gli strumenti rimangono fermi. La fascia con le indicazioni conserva contrasto e posizione.

## Registro di produzione e diritti

| Risorsa | Uso effettivo | Destinazione |
|---|---|---|
| RL-ST-01 · RitmoLab | Composizione, armonizzazione, parti MIDI, mix e regia originali | Due mix stereo finiti; partitura di controllo nel codice |
| AB-CORE · Ableton Live 12 Lite, Core Library | Dry Session Kit, Electric Bass Raw, E-Piano Roads, Guitar Electric Muted, Ac Flugelhorn. Parti originali suonate con articolazioni e dinamiche diverse, lavorate e miscelate con FM8 e Supercharger | Solo nei mix. [EULA §5(3)](https://www.ableton.com/en/eula/). Esclusi rack, campioni, loop di libreria, demo e stem separati |
| NI-FM · Native Instruments FM8 VST3 1.4.6 | Risposte sintetiche, 16 note Pop e 8 Funk | Solo nei mix. [Condizioni NI](https://www.native-instruments.com/pages/end-user-license-agreement) |
| NI-SC · Native Instruments Supercharger VST3 1.4.11 | Elaborazione della traccia E-Piano Roads | Solo nei mix. Nessun preset esportato; stessa fonte NI |

Verifica tecnica locale dei dispositivi salvati nel Set e delle condizioni generali il 26/12/2026. Per la pubblicazione verificare le autorizzazioni della postazione e le condizioni applicabili alla distribuzione finale. I preset rifiutati da Live Lite sono esclusi. La licenza del progetto non trasferisce diritti sugli strumenti di terzi. [Avviso incluso](../../public/samples/LICENSE.txt).

Master privato `exports/ponte-studio/Ponte Studio - Live 76.wav`: uscita Main, stereo 48 kHz, 32 bit in virgola mobile. Due brani separati sul confine della battuta 13, sfumatura finale e guadagno individuale, MP3 stereo a 224 kb/s. Verifica sui file decodificati: Pop −18,0 LUFS, −4,0 dBTP; Funk −18,0 LUFS, −3,0 dBTP. I valori sono del mix senza l’allievo. Restano da verificare la percezione dei timbri in classe e la risposta delle casse scolastiche.
