# Body Percussion Party · G-body

La giungla del ritmo · Bongo. **Oggi:** Imita il gesto o tocca il simbolo. Flusso fall, condiviso da 6 giochi. Prova un gesto alla volta, poi alterna mani e piedi.

![Avvio del livello 5](../schermate/body.jpg)

**Scena e meccanica proposte.** Specchia la coreografia di due animali; ricostruisci i gesti in ordine. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con xylophone dopo l’ultima risposta, disattivabile. Base: mondo 3 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare body in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Riprodurre lo stesso ordine di segnali anche a scena statica. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Bongo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Batti** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|48|0|0|2|1|1.00
2|4/4|12|41|7|0|2|1|0.85
3|4/4|12|39|3|0|2|2|0.81
4|4/4|12|40|1|0|2|2|0.83
5|4/4|40|130|7|0|3|2|0.81
6|3/4|16|50|3|0|3|3|1.04
7|4/4|22|93|4|0|3|3|1.06
8|2/4|46|84|0|0|3|4|0.91
9|4/4|22|83|3|0|4|4|0.94
10|4/4|40|158|20|0|4|4|0.99
11|4/4|22|86|12|0|4|5|0.98
12|3/4|30|118|5|0|4|5|1.31
13|4/4|22|102|3|0|4|6|1.16
14|4/4|32|163|5|0|4|6|1.27
15|4/4|40|201|5|0|4|6|1.26
16|6/8|66|198|0|0|4|7|1.50
17|4/4|32|106|4|0|4|7|0.83
18|3/4|44|155|7|0|4|8|1.17 ↑
19|6/8|66|198|0|0|4|8|1.50
20|4/4|40|166|3|0|4|8|1.04
