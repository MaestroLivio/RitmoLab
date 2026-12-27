# Registro di avanzamento

- [x] [Ensemble](29-ensemble.md): sei nuove parti strumentali distribuite sui 94 mix Studio. Ascolto in classe da completare.

- [x] Censimento statico delle tre viste e dei 30 giochi.
- [x] Proposta della Piazza, testi dei nove aiuti e criteri di prova.
- [x] [Mappa proposta delle 88 lezioni nei cinque mondi](16-lezioni-nei-mondi.md).
- [x] G2b: rimossi gli ingressi separati Ritmo e Melodia. Verificate 88 missioni distinte nel browser e la successione per ID nei test.
- [ ] G2b: prova con un profilo scolastico preesistente e bozze reali.
- [x] Schede preliminari: 5 mondi, 30 giochi, 120 capitoli, 600 livelli.
- [x] Regia musicale del pilota con seme di riferimento.
- [x] G1–G2: Piazza unica con nove ingressi e nove aiuti contestuali.
- [ ] G3: revisione delle tavole con il docente.
- [x] G4–G5: catalogo, raccolta, tre intensità visive e preferenze aptiche per profilo.
- [x] G6–G9: primo pilota giocabile «Il ponte sospeso» con Bongo, geco, lucciola, assi, lanterne, rete e recupero.
- [ ] G10: riscontro docente, bambini e dispositivi reali.
- [ ] G11: Isola 0/120 · Valle 0/120 · Giungla 0/120 · Città 0/120 · Festival 0/120 livelli con nuova scenografia validata.
- [ ] G12–G15: progressi, accessibilità, prestazioni e collaudo.
- [ ] G16: documentazione di consegna e autorizzazione separata al rilascio.

Per ogni capitolo registrare responsabile, data, versione, livelli provati, dispositivo, collegamento alle immagini, esito musicale, difetti e decisione. Contare un livello come validato solo dopo prova musicale, visiva e di recupero.

## Prova tecnica del 26 dicembre 2026

Base 1.24.0, modifiche locali. Il catalogo in `src/gym/adventure.js` copre i nomi, i luoghi e il tipo di oggetto dei 600 livelli. La nuova scenografia dedicata è attiva per `jump` 3 in notazione iniziale. Le altre scene mantengono le illustrazioni esistenti. I record di raccolta individuali restano separati dalle stelle.

- Suite `npm test`: 120 test superati. Controllo aggiuntivo su 18.000 combinazioni di gioco, livello, modalità e seme: eventi entro la durata e conteggio degli attacchi validi simulati. Questa misura riguarda i dati generati.
- Browser: nove spiegazioni, cinque mondi, 88 ID univoci e apertura di `echo`, `fly`, `jump`, `post`, `conduct`. Il selettore dell'editor mostra gli stessi mondi e usa le partiture complete.
- Chrome, 1024 × 600, 390 × 844 e 844 × 390 con tocco emulato: primo colpo valido → 30 punti e una scintilla; pausa e ripetizione della battuta → zero; tasto A → 30 punti e una scintilla. Corretti il doppio sfondo, il contrasto durante la pressione e la persistenza del messaggio del tentativo precedente.
- Percorso completo in «Passo dopo passo», seme 103071: 37 risposte su 37, 37 scintille, pause rispettate al 100%, 2.820 punti e livello 4 consigliato. Il test aspetta il turno di risposta effettivo. La modalità assistita non valuta la precisione temporale.
- Da provare su dispositivi reali: percezione della vibrazione e interferenze con microfono, MIDI, LIM, fluidità, uso offline e lettore di schermo. L'opzione aptica è spenta all'avvio e il test fisico richiede un dispositivo compatibile.

## Pilota musicale · 26 dicembre 2026

- [x] `jump` 3 in 4/4: base originale predefinita, Pop e Funk facoltative per profilo, sintesi locale e volume della band. Confronto di basso e gruppo sulle battute 2–4, inversione dell’ordine e nomi nascondibili. [Ascolti e registro delle sorgenti](ascolti/README.md).
- [x] Prova di classe a scena comune, senza salvataggio dei punteggi. Chrome con tastiera simulata, Funk: nove attacchi a tempo, tenuta e rilascio riusciti, due pause rispettate. Verificata l’invarianza dello spazio di archiviazione della Palestra. Suite: 125 test superati.
- [x] Build di produzione su localhost, Chrome: primo caricamento online, ricaricamento senza rete tramite service worker, confronto A/B, avvio di entrambe le versioni, ripetizione della battuta e prova Funk completata offline.
- [x] Sul rendering mono delle battute 2–4 prima della preparazione degli MP3: scarto Pop/Funk di 0,2 LU sul basso, 0,4 LU sulla band e 0,4 LU con cassa. In gioco conservato l’equilibrio con i campioni preesistenti; il riferimento di −18 LUFS si applica ai file di ascolto.
- [ ] Valutazione umana del timbro e del bilanciamento, latenza fisica, casse LIM, tablet e [prova didattica G10](20-prova-ascolto.md). L’estensione ad altri giochi e generi resta da autorizzare sulla base di queste prove.

## Ponte Studio · 26 dicembre 2026

- [x] [Due arrangiamenti e regia Pop/Funk](22-ponte-studio.md): 759 note verificate in Live 12 Lite, FM8 e Supercharger nel Set, due mix stereo a −18 LUFS. Nelle battute 2–4: −17,9 e −18,4 LUFS.
- [x] Build locale e 127 test superati. In Chrome offline: avvio dei due mix Studio nel gioco, confronto degli accordi, ripetizione e prova Funk con input simulato (9/9, tenuta e rilascio, 2/2 pause, nessun punteggio salvato).
- [x] Secondo Set: cinque provini R&B, Rap, Rock, Blues e Jazz sul solo ponte, con grafica, sintesi adattiva e mix locali.
- [x] [Estensione locale Studio](23-piazza-e-mondi.md): 45 nuovi mix per gli ascolti e accompagnamento adattivo facoltativo per 179 ulteriori livelli e 37 lezioni.
- [x] [Suona e canta](26-suona-e-canta.md): cinque basi eseguibili offline, quattro lezioni e Tamburo 3, canto libero senza acquisizione.
- [x] [Voci](27-voci.md): undici nuove basi per M3–M7 e i livelli 1–3 di Vola con la voce e Il karaoke delle stelle.
- [x] [Ritmi latini](28-ritmi-latini.md): bossa nova, samba, son cubano e cha-cha-cha in sei livelli e quindici lezioni.
- [ ] Prima della pubblicazione: verifica finale dei diritti, ascolto umano e G10.

## Scheda per la prova didattica G10

Aprire Piazza → Palestra e lezioni → La giungla del ritmo → Salta a tempo → 3. Usare notazione progressiva, modalità Avventura e tempo automatico. Per confrontare gli stessi eventi della regia impostare il seme 1. Ripetere con «Passo dopo passo» e con «Senza pericoli».

| Consegna al bambino | Osservazione da annotare |
|---|---|
| «Trova come portare la lucciola al villaggio.» | Trova il comando e comprende la raccolta senza aiuto? |
| «Prova a passare sull'asse lunga.» | Distingue colpo, tenuta e rilascio? Riesce a eseguire il colpo successivo? |
| «Cosa succede quando il geco dorme?» | Rispetta la pausa e riparte senza un comando aggiuntivo? |
| «Prova a ripetere una battuta.» | Ritrova il tempo dopo il conteggio? Il risultato corrisponde al nuovo tentativo? |

Registrare dispositivo, modalità, seme, punto di difficoltà e suggerimento ricevuto, senza dati identificativi. Prima di estendere la grafica agli altri capitoli raccogliere il riscontro didattico e verificare che la scena lasci sempre leggibili i segnali.
