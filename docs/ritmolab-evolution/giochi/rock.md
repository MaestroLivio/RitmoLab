# Distruggi gli asteroidi musicali · G-rock

La città delle note · Sol. **Oggi:** Leggi la nota e trasformala in stelle. Flusso depth, condiviso da 3 giochi. Usa il Sol sulla seconda linea come riferimento.

![Avvio del livello 5](../schermate/rock.jpg)

**Scena e meccanica proposte.** Trasforma in costellazione i massi letti in chiave; mantieni stabile il rigo. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con piano dopo l’ultima risposta, disattivabile. Base: mondo 4 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare rock in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Riprodurre lo stesso ordine di segnali anche a scena statica. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Sol dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Leggi** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|48|0|0|2|1|1.00
2|4/4|12|48|0|0|2|1|1.00
3|4/4|12|48|0|0|3|2|1.00
4|4/4|12|48|0|0|3|2|1.00
5|4/4|40|160|0|0|3|2|1.00
6|3/4|16|48|0|0|4|3|1.00
7|4/4|22|88|0|0|4|3|1.00
8|2/4|46|92|0|0|5|4|1.00
9|4/4|22|88|0|0|5|4|1.00
10|4/4|40|160|0|0|5|4|1.00
11|4/4|22|87|0|0|6|5|0.99
12|3/4|30|85|0|0|6|5|0.94
13|4/4|22|90|0|0|8|6|1.02
14|4/4|32|125|0|0|8|6|0.98
15|4/4|40|158|0|0|8|6|0.99
16|6/8|66|198|0|0|8|7|1.50 ↑
17|4/4|32|136|0|0|8|7|1.06
18|3/4|44|128|0|0|8|8|0.97
19|6/8|66|198|0|0|10|8|1.50 ↑
20|4/4|40|159|0|0|10|8|0.99
