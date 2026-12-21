# Il tamburo magico · G-drum

La giungla del ritmo · Bongo. **Oggi:** Batti sul bersaglio. Fermati con le pause. Flusso circle, condiviso da 4 giochi. Conta anche mentre le mani restano ferme.

![Avvio del livello 5](../schermate/drum.jpg)

**Scena e meccanica proposte.** Fai vibrare la pelle del tamburo; congela gli anelli nelle pause. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con xylophone dopo l’ultima risposta, disattivabile. Base: mondo 3 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare drum in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Riprodurre lo stesso ordine di segnali anche a scena statica. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Bongo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Batti** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|48|0|0|1|1|1.00
2|4/4|12|39|9|0|1|1|0.81
3|4/4|12|40|3|0|1|2|0.83
4|4/4|12|37|3|0|1|2|0.77
5|4/4|40|131|8|0|1|2|0.82
6|3/4|16|53|0|0|1|3|1.10
7|4/4|22|92|0|0|1|3|1.05
8|2/4|46|91|0|0|1|4|0.99
9|4/4|22|81|1|0|1|4|0.92
10|4/4|40|151|27|0|1|4|0.94
11|4/4|22|90|10|0|1|5|1.02
12|3/4|30|109|6|0|1|5|1.21
13|4/4|22|103|4|0|1|6|1.17
14|4/4|32|165|3|0|1|6|1.29
15|4/4|40|192|4|0|1|6|1.20
16|6/8|66|198|0|0|1|7|1.50
17|4/4|32|87|4|0|1|7|0.68
18|3/4|44|154|6|0|1|8|1.17 ↑
19|6/8|66|198|0|0|1|8|1.50
20|4/4|40|165|5|0|1|8|1.03
