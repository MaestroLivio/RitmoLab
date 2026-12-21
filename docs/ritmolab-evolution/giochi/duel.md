# Il duello dei tamburi · G-duel

La giungla del ritmo · Bongo. **Oggi:** Ascolta una battuta e rispondi nella successiva. Flusso circle, condiviso da 4 giochi. Imita il ritmo anche se cambia il suono del tamburo.

![Avvio del livello 5](../schermate/duel.jpg)

**Scena e meccanica proposte.** Scambia una battuta tra due villaggi; il secondo tamburo risponde senza sovrapporsi. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con xylophone dopo l’ultima risposta, disattivabile. Base: mondo 3 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare duel in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Riprodurre lo stesso ordine di segnali anche a scena statica. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Bongo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Batti** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|12|0|0|1|1|0.25
2|4/4|12|12|0|0|1|1|0.25
3|4/4|12|11|0|0|1|2|0.23
4|4/4|12|9|0|0|1|2|0.19
5|4/4|40|37|0|0|1|2|0.23
6|3/4|16|19|0|0|1|3|0.40 ↑
7|4/4|22|25|0|0|1|3|0.28
8|2/4|46|39|0|0|1|4|0.42 ↑
9|4/4|22|37|0|0|1|4|0.42
10|4/4|40|66|0|0|1|4|0.41
11|4/4|22|50|0|0|1|5|0.57
12|3/4|30|47|0|0|1|5|0.52
13|4/4|22|40|0|0|1|6|0.45
14|4/4|32|69|0|0|1|6|0.54
15|4/4|40|82|0|0|1|6|0.51
16|6/8|66|72|0|0|1|7|0.55
17|4/4|32|63|0|0|1|7|0.49
18|3/4|44|76|0|0|1|8|0.58
19|6/8|66|77|0|0|1|8|0.58
20|4/4|40|85|0|0|1|8|0.53
