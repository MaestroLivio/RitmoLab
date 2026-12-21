# L’orchestra impazzita · G-crazy

La giungla del ritmo · Bongo. **Oggi:** Suona ogni corsia. Due bersagli insieme? Usa due dita. Flusso fall, condiviso da 6 giochi. Scegli una mano per corsia e prepara i colpi insieme.

![Avvio del livello 5](../schermate/crazy.jpg)

**Scena e meccanica proposte.** Alterna corsie di legno e metallo; ricongiungile negli attacchi doppi. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con xylophone dopo l’ultima risposta, disattivabile. Base: mondo 3 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare crazy in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Riprodurre lo stesso ordine di segnali anche a scena statica. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Bongo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Batti** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|48|0|0|1|1|1.00
2|4/4|12|41|7|0|1|1|0.85
3|4/4|12|38|4|0|2|2|0.79
4|4/4|12|38|4|0|2|2|0.79
5|4/4|40|126|8|0|2|2|0.79
6|3/4|16|55|0|0|3|3|1.15 ↑
7|4/4|22|87|5|0|3|3|0.99
8|2/4|46|88|0|0|3|4|0.96
9|4/4|22|87|2|0|4|4|0.99
10|4/4|40|162|18|0|4|4|1.01
11|4/4|22|88|10|0|4|5|1.00
12|3/4|30|119|3|0|5|5|1.32
13|4/4|22|117|4|0|5|6|1.33
14|4/4|32|174|7|0|5|6|1.36
15|4/4|40|207|10|0|6|6|1.29
16|6/8|66|231|0|0|6|7|1.75
17|4/4|32|111|5|0|6|7|0.87
18|3/4|44|179|9|0|6|8|1.36 ↑
19|6/8|66|231|0|0|6|8|1.75
20|4/4|40|190|5|0|6|8|1.19
