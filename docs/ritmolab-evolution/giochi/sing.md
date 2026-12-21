# Il karaoke delle stelle · G-sing

La valle delle voci · Luna. **Oggi:** Segui le sillabe e tieni il suono fino alla fine della barra. Flusso right, condiviso da 10 giochi. Segui la barra fino alla fine e respira nello spazio.

![Avvio del livello 5](../schermate/sing.jpg)

**Scena e meccanica proposte.** Unisci stelle tenendo la sillaba; mostra il respiro prima della frase. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con choir dopo l’ultima risposta, disattivabile. Base: mondo 2 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare sing in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Campioni vocali locali; con tasti registrare solo la scelta. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Luna dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Canta** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|21|0|0|2|1|0.44
2|4/4|12|21|0|0|2|1|0.44
3|4/4|12|45|0|0|3|2|0.94 ↑
4|4/4|12|21|0|0|3|2|0.44
5|4/4|40|150|0|0|3|2|0.94 ↑
6|3/4|16|44|0|0|4|3|0.92
7|4/4|22|83|0|0|4|3|0.94
8|2/4|46|81|0|0|5|4|0.88
9|4/4|22|83|0|0|5|4|0.94
10|4/4|40|150|0|0|5|4|0.94
11|4/4|22|83|0|0|6|5|0.94
12|3/4|30|83|0|0|6|5|0.92
13|4/4|22|83|0|0|8|6|0.94
14|4/4|32|120|0|0|8|6|0.94
15|4/4|40|150|0|0|8|6|0.94
16|6/8|66|116|0|0|8|7|0.88
17|4/4|32|120|0|0|8|7|0.94
18|3/4|44|121|0|0|8|8|0.92
19|6/8|66|116|0|0|10|8|0.88
20|4/4|40|150|0|0|10|8|0.94
