# Il grande concerto finale · G-final

Il festival della musica · Maestro Leo. **Oggi:** Alterna le parti e fai cantare il pubblico. Flusso right, condiviso da 10 giochi. Segui il tempo anche quando cambia la tua parte.

![Avvio del livello 5](../schermate/final.jpg)

**Scena e meccanica proposte.** Richiama i gruppi nell’ordine deciso dalla classe e chiudi con un gesto comune. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con flute dopo l’ultima risposta, disattivabile. Base: mondo 5 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare final in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Campioni vocali locali; con tasti registrare solo la scelta. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Maestro Leo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Suona insieme** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|37|0|0|3|1|0.77
2|4/4|12|34|3|0|3|1|0.71
3|4/4|12|37|2|0|4|2|0.77
4|4/4|12|34|1|0|4|2|0.71
5|4/4|40|119|3|0|4|2|0.74
6|3/4|16|38|2|0|5|3|0.79
7|4/4|22|70|2|0|5|3|0.80
8|2/4|46|76|0|0|6|4|0.83
9|4/4|22|66|1|0|6|4|0.75
10|4/4|40|124|5|0|6|4|0.78
11|4/4|22|65|3|0|7|5|0.74
12|3/4|30|76|1|0|7|5|0.84
13|4/4|22|72|1|0|9|6|0.82
14|4/4|32|107|3|0|9|6|0.84
15|4/4|40|129|1|0|9|6|0.81
16|6/8|66|142|0|0|9|7|1.08
17|4/4|32|89|0|0|9|7|0.70
18|3/4|44|108|2|0|9|8|0.82
19|6/8|66|142|0|0|11|8|1.08
20|4/4|40|119|5|0|11|8|0.74
