# Il ponte delle melodie · G-bridge

L’isola dei suoni · Pip. **Oggi:** Ascolta il ponte. Rimetti i suoni mancanti. Flusso depth, condiviso da 3 giochi. Canta la frase intera prima di riempire il vuoto.

![Avvio del livello 5](../schermate/bridge.jpg)

**Scena e meccanica proposte.** Inserisci la tavola mancante e percorri il ponte ascoltando la frase intera. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con glockenspiel dopo l’ultima risposta, disattivabile. Base: mondo 1 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare bridge in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Riprodurre lo stesso ordine di segnali anche a scena statica. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Pip dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Imita** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|6|0|0|2|1|0.13
2|4/4|12|6|0|0|2|1|0.13
3|4/4|12|6|0|0|3|2|0.13
4|4/4|12|6|0|0|3|2|0.13
5|4/4|40|20|0|0|3|2|0.13
6|3/4|16|8|0|0|4|3|0.17
7|4/4|22|11|0|0|4|3|0.13
8|2/4|46|23|0|0|5|4|0.25 ↑
9|4/4|22|11|0|0|5|4|0.13
10|4/4|40|60|0|0|5|4|0.38 ↑
11|4/4|22|33|0|0|6|5|0.38
12|3/4|30|45|0|0|6|5|0.50
13|4/4|22|44|0|0|8|6|0.50
14|4/4|32|64|0|0|8|6|0.50
15|4/4|40|80|0|0|8|6|0.50
16|6/8|66|66|0|0|8|7|0.50
17|4/4|32|64|0|0|8|7|0.50
18|3/4|44|66|0|0|8|8|0.50
19|6/8|66|66|0|0|10|8|0.50
20|4/4|40|80|0|0|10|8|0.50
