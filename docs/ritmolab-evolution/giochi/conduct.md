# La grande orchestra · G-conduct

Il festival della musica · Maestro Leo. **Oggi:** Fai entrare le sezioni seguendo i segnali. Flusso fall, condiviso da 6 giochi. Prepara il gesto una pulsazione prima dell’ingresso.

![Avvio del livello 5](../schermate/conduct.jpg)

**Scena e meccanica proposte.** Prenota l’ingresso con la bacchetta e apri il settore sul battere. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con flute dopo l’ultima risposta, disattivabile. Base: mondo 5 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare conduct in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Riprodurre lo stesso ordine di segnali anche a scena statica. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Maestro Leo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Suona insieme** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|48|0|0|4|1|1.00
2|4/4|12|41|7|0|4|1|0.85
3|4/4|12|38|1|0|4|2|0.79
4|4/4|12|40|1|0|4|2|0.83
5|4/4|40|126|14|0|4|2|0.79
6|3/4|16|55|0|0|4|3|1.15 ↑
7|4/4|22|86|5|0|4|3|0.98
8|2/4|46|101|0|0|4|4|1.10
9|4/4|22|87|1|0|4|4|0.99
10|4/4|40|151|18|0|4|4|0.94
11|4/4|22|85|12|0|4|5|0.97
12|3/4|30|115|7|0|4|5|1.28
13|4/4|22|108|3|0|4|6|1.23
14|4/4|32|172|2|0|4|6|1.34
15|4/4|40|187|8|0|4|6|1.17
16|6/8|66|198|0|0|4|7|1.50
17|4/4|32|89|5|0|4|7|0.70
18|3/4|44|153|6|0|4|8|1.16 ↑
19|6/8|66|198|0|0|4|8|1.50
20|4/4|40|158|4|0|4|8|0.99
