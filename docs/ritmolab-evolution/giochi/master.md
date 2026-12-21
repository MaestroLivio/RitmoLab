# La sfida del maestro · G-master

Il festival della musica · Maestro Leo. **Oggi:** Segui Leo: a ogni cambio di stile cambia la prova. Flusso circle, condiviso da 4 giochi. Ascolta il segnale di cambio e prepara il gesto nuovo.

![Avvio del livello 5](../schermate/master.jpg)

**Scena e meccanica proposte.** Leggi il gesto di Leo una battuta prima del cambio e passa la parte. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con flute dopo l’ultima risposta, disattivabile. Base: mondo 5 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare master in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Riprodurre lo stesso ordine di segnali anche a scena statica. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Maestro Leo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Suona insieme** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|30|0|0|7|1|0.63
2|4/4|12|27|3|0|7|1|0.56
3|4/4|12|25|0|0|9|2|0.52
4|4/4|12|25|2|0|9|2|0.52
5|4/4|40|86|4|0|11|2|0.54
6|3/4|16|35|2|0|13|3|0.73
7|4/4|22|57|1|0|13|3|0.65
8|2/4|46|66|0|0|14|4|0.72
9|4/4|22|54|0|0|17|4|0.61
10|4/4|40|103|8|0|20|4|0.64
11|4/4|22|57|4|0|20|5|0.65
12|3/4|30|74|3|0|21|5|0.82
13|4/4|22|66|3|0|24|6|0.75
14|4/4|32|112|1|0|23|6|0.88
15|4/4|40|128|6|0|24|6|0.80
16|6/8|66|142|0|0|24|7|1.08
17|4/4|32|82|0|0|26|7|0.64
18|3/4|44|108|1|0|26|8|0.82
19|6/8|66|142|0|0|29|8|1.08
20|4/4|40|120|2|0|29|8|0.75
