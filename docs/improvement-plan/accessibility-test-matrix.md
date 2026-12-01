# Matrice di verifica accessibilità RitmoLab

Protocollo per la verifica manuale post-implementazione. **Gli scenari qui sotto non sono ancora stati eseguiti.** Registrare sistema operativo, versione/browser o build, zoom, ausili usati, pass/fail e difetti riproducibili.

| ID | Scenario | Procedura | Esito atteso |
|---|---|---|---|
| KBD-01 | Navigazione tastiera | In ogni schermata, usare Tab/Maiusc+Tab, Invio e Spazio senza mouse. | Ogni azione interattiva è raggiungibile, l'ordine è logico e il focus resta visibile. |
| MOD-01 | Dialogo Strumentario | Aprire da tastiera; usare Tab/Shift+Tab, attivare alcuni suoni, premere Escape, riaprire e chiudere col pulsante. | Focus iniziale dentro il dialogo, ciclo confinato, Escape chiude, focus torna al trigger. Suoni accessibili con nome. |
| MOD-02 | Dialogo Impostazioni | Come MOD-01; modificare un'opzione e leggere nome/stato con screen reader. | Dialogo nominato; controlli e stati annunciati; chiusura e ritorno focus corretti. |
| KEY-01 | Strumento melodico | In esercizio con una sola nota, tabulare tutti gli otto tasti sullo xilofono. | Do4–Do5 sempre presenti; nome nota e stato richiesta/non richiesta comunicati; tasti attivabili. |
| SR-01 | NVDA o VoiceOver | Eseguire MOD-01, MOD-02 e KEY-01 con screen reader desktop disponibile. | Nomi, ruoli, stati, feedback e titoli comprensibili senza affidarsi a colore o icone. Annotare annunci duplicati/mancanti. |
| ZOOM-01 | Ingrandimento/reflow | Provare zoom browser 200% e 400% su viewport desktop e mobile; scorrere modali, editor e attività. | Nessun controllo essenziale tagliato o sovrapposto; contenuti raggiungibili; scrolling prevedibile. |
| TOUCH-01 | Touch | Su device touch, usare controlli principali e modali con tocco singolo e orientamento verticale/orizzontale. | Target attivabili senza gesti complessi; interazioni non dipendono da hover. |
| MOT-01 | Movimento ridotto | Abilitare `prefers-reduced-motion` nel sistema e aprire schermate/attività animate. | Animazioni non essenziali ridotte o rimosse e nessuna informazione persa. |
| VIS-01 | Colore/contrasto | Verificare colori predefiniti e personalizzati, note richieste/non richieste, focus e feedback. | Stati distinguibili anche senza colore; testi e controlli leggibili. Registrare le coppie per misurazione contrasto. |
| PED-01 | Comprensione consegne | Chiedere a docenti/allievi di spiegare valore delle figure e consegne pentatoniche prima di eseguirle. | Distinguono nome figura, durata espressa in quarti e contesto armonico; raccogliere parole/ostacoli senza suggerire la risposta. |

Non dichiarare conformità basandosi sulla sola esecuzione automatica o su un singolo sistema. Registrare esiti e assegnare i difetti separatamente.
