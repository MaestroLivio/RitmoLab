# L’ascensore musicale · G-lift

La valle delle voci · Luna. **Oggi:** Porta la cabina alla nota e resta sul piano. Flusso up, condiviso da 2 giochi. Raggiungi il piano e stabilizza la voce senza aumentare il volume.

![Avvio del livello 5](../schermate/lift.jpg)

**Scena e meccanica proposte.** Ferma la cabina sul piano scelto e stabilizzala per aprire la porta. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con choir dopo l’ultima risposta, disattivabile. Base: mondo 2 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare lift in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Campioni vocali locali; con tasti registrare solo la scelta. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Luna dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Canta** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|21|0|0|2|1|0.44
2|4/4|12|21|0|0|2|1|0.44
3|4/4|12|21|0|0|3|2|0.44
4|4/4|12|21|0|0|3|2|0.44
5|4/4|40|70|0|0|3|2|0.44
6|3/4|16|28|0|0|4|3|0.58
7|4/4|22|39|0|0|4|3|0.44
8|2/4|46|46|0|0|5|4|0.50
9|4/4|22|39|0|0|5|4|0.44
10|4/4|40|70|0|0|5|4|0.44
11|4/4|22|39|0|0|6|5|0.44
12|3/4|30|53|0|0|6|5|0.59
13|4/4|22|39|0|0|8|6|0.44
14|4/4|32|56|0|0|8|6|0.44
15|4/4|40|70|0|0|8|6|0.44
16|6/8|66|66|0|0|8|7|0.50
17|4/4|32|56|0|0|8|7|0.44
18|3/4|44|77|0|0|8|8|0.58
19|6/8|66|66|0|0|10|8|0.50
20|4/4|40|70|0|0|10|8|0.44
