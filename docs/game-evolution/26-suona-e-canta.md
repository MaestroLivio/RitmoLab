# Suona e canta · primi cinque piloti

Piazza → Palestra e lezioni → mondo → attività. Per iniziare usa Avventura, tempo automatico, volume temi Studio sopra zero, microfono e registrazione spenti. **Suona con la base MP3** segue la valutazione ordinaria dei tasti, del pad o del MIDI. **Canta senza punteggio** mostra la parte e dà il primo suono nel conto. Non registra, non valuta l’intonazione e non salva risultati. «Gioca» mantiene le impostazioni precedenti.

| Dove | Parte dell’allievo | Mix stereo e durata | LUFS / dBTP |
|---|---|---|---|
| Isola dei suoni → M1; Valle delle voci → M2 | Do e Mi, ai tasti o cantati | [Do e Mi](../../public/samples/piloti/do-mi.mp3) · 80 BPM · 12 s | −17,9 / −4,0 |
| Giungla del ritmo → R1 | Mani sul primo tempo | [Battito](../../public/samples/piloti/battito.mp3) · 75 BPM · 12,8 s | −18,0 / −4,6 |
| Valle delle voci → M25 → Voce 1 | Melodia con il bordone come partner | [Bordone](../../public/samples/piloti/bordone.mp3) · 85 BPM · 11,294 s | −19,0 / −2,2 |
| Valle delle voci → M25 → Voce 2 | Bordone con la melodia come partner | [Duetto](../../public/samples/piloti/duetto.mp3) · 85 BPM · 11,294 s | −17,9 / −5,3 |
| Giungla del ritmo → Il tamburo magico → 3 | Cassa, sequenza 1 | [Tamburo](../../public/samples/piloti/tamburo.mp3) · 76 BPM · 37,895 s | −18,0 / −4,8 |

Tutti in 4/4. M1 e M2 usano gli studi preparatori della Palestra. R1 e M25 conservano la guida o l’altra voce nell’app, separata dai mix originali. In M25 cambia anche l’organico: basso più alto a sostegno della prima voce, niente basso registrato quando l’allievo tiene il Do. Per Tamburo il pulsante avvia la sequenza 1 senza cambiare la sequenza casuale del pulsante Gioca. Nessuna cassa registrata; stacchi alle pulsazioni 10, 26 e 38 (da zero).

Il controllo confronta tempo, metro, durata, bersagli, pause e segnali con l’esercizio di riferimento. Allenamento e Concerto possono usare le stesse partiture. Nessun avvio MP3 nelle prove parziali, in attesa, con il microfono, in orchestra, a squadre o in modalità silenziosa. Pausa e ripresa usano il tempo della partitura. Se il file manca, la durata è errata o il tempo cambia, «Senza MP3» indica che restano soltanto i suoni locali disponibili. L’indicazione «Base MP3» conferma l’avvio del mix.

## Studio e controlli

Set privato `exports/ponte-studio/Ponte - Pop e Funk Project/RitmoLab - Piloti Studio.als`, dalla battuta 85. La copia `RitmoLab - Suona e canta.als` è un duplicato di lavoro del Set Piazza. [Generatore](../../scripts/studio-pilots.mjs) e `exports/ponte-studio/piloti.json`: 271 note confrontate con l’Arrangement per altezza, posizione, durata e dinamica. Il Set a 76 BPM usa posizioni MIDI scalate per ogni tempo. Master `Piloti Studio.wav`, cinque MP3 224 kb/s, 2.396.092 byte aggiunti al precache. Strumenti Live Core Library e dispositivi Native Instruments FM8 e Supercharger. [Crediti e condizioni](../../public/samples/LICENSE.txt).

Chrome offline: controllati i cinque file su sei configurazioni, entrambe le parti di M25, ripetizione di M1 e canto M2 su schermo simulato 390 × 844 con memoria locale invariata. L’audio riprodotto è stato identificato controllando richieste e avvii dei buffer. I controlli tecnici non sostituiscono la [prova in classe](25-piloti-mp3.md), il collaudo MIDI e l’ascolto sulle casse reali. Confermare i diritti prima della distribuzione.
