# Il treno del ritmo · G-train

La giungla del ritmo · Bongo. **Oggi:** Quale durata riempie il vagone? Ascolta il risultato. Flusso side, condiviso da 5 giochi. Conta quanto spazio resta nella battuta.

![Avvio del livello 5](../schermate/train.jpg)

**Scena e meccanica proposte.** Aggancia il vagone che colma la battuta e ascolta il convoglio partire. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con xylophone dopo l’ultima risposta, disattivabile. Base: mondo 3 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare train in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Riprodurre lo stesso ordine di segnali anche a scena statica. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Bongo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Batti** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|12|0|0|2|1|0.25
2|4/4|12|12|0|0|2|1|0.25
3|4/4|12|12|0|0|2|2|0.25
4|4/4|12|12|0|0|2|2|0.25
5|4/4|40|40|0|0|5|2|0.25
6|3/4|16|16|0|0|5|3|0.33
7|4/4|22|22|0|0|5|3|0.25
8|2/4|46|46|0|0|4|4|0.50 ↑
9|4/4|22|22|0|0|5|4|0.25
10|4/4|40|40|0|0|5|4|0.25
11|4/4|22|22|0|0|5|5|0.25
12|3/4|30|30|0|0|5|5|0.33
13|4/4|22|22|0|0|5|6|0.25
14|4/4|32|32|0|0|5|6|0.25
15|4/4|40|40|0|0|5|6|0.25
16|6/8|66|66|0|0|4|7|0.50 ↑
17|4/4|32|32|0|0|5|7|0.25
18|3/4|44|44|0|0|5|8|0.33
19|6/8|66|66|0|0|4|8|0.50 ↑
20|4/4|40|40|0|0|5|8|0.25
