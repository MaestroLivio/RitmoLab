# Salta a tempo · G-jump

La giungla del ritmo · Bongo. **Oggi:** Salta sulle pedane. Tieni premuto sulle lunghe. Flusso side, condiviso da 5 giochi. Rilascia il tasto alla fine della piattaforma.

![Avvio del livello 5](../schermate/jump.jpg)

**Scena e meccanica proposte.** Atterra su tronchi proporzionali e rilascia al bordo; lascia libero il fiume durante le pause. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con xylophone dopo l’ultima risposta, disattivabile. Base: mondo 3 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare jump in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Separare pressione, tenuta e rilascio. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Bongo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Batti** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|48|0|0|1|1|1.00
2|4/4|12|40|8|0|1|1|0.83
3|4/4|12|38|5|5|1|2|0.79
4|4/4|12|40|2|6|1|2|0.83
5|4/4|40|129|8|23|1|2|0.81
6|3/4|16|49|2|4|1|3|1.02
7|4/4|22|89|5|4|1|3|1.01
8|2/4|46|91|0|26|1|4|0.99
9|4/4|22|91|1|12|1|4|1.03
10|4/4|40|153|21|11|1|4|0.96
11|4/4|22|87|11|6|1|5|0.99
12|3/4|30|105|9|6|1|5|1.17
13|4/4|22|102|7|3|1|6|1.16
14|4/4|32|166|3|6|1|6|1.30
15|4/4|40|197|6|7|1|6|1.23
16|6/8|66|198|0|0|1|7|1.50
17|4/4|32|87|5|16|1|7|0.68
18|3/4|44|157|8|6|1|8|1.19 ↑
19|6/8|66|198|0|0|1|8|1.50
20|4/4|40|156|6|25|1|8|0.97
