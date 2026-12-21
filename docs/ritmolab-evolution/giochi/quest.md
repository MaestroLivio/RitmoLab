# L’avventura musicale · G-quest

Il festival della musica · Maestro Leo. **Oggi:** Supera le porte: ritmo, ascolto, lettura e canto. Flusso depth, condiviso da 3 giochi. Quando cambia il compito mantieni la stessa pulsazione.

![Avvio del livello 5](../schermate/quest.jpg)

**Scena e meccanica proposte.** Attraversa porte scegliendo fra due prove equivalenti e conserva un motivo. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con flute dopo l’ultima risposta, disattivabile. Base: mondo 5 del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare quest in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. Campioni vocali locali; con tasti registrare solo la scelta. Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: Maestro Leo dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **Suona insieme** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
1|4/4|12|31|0|0|6|1|0.65
2|4/4|12|29|2|0|6|1|0.60
3|4/4|12|34|0|0|7|2|0.71
4|4/4|12|28|1|0|7|2|0.58
5|4/4|40|118|3|0|7|2|0.74
6|3/4|16|39|0|0|8|3|0.81
7|4/4|22|71|1|0|8|3|0.81
8|2/4|46|77|0|0|9|4|0.84
9|4/4|22|65|2|0|9|4|0.74
10|4/4|40|125|5|0|9|4|0.78
11|4/4|22|66|3|0|10|5|0.75
12|3/4|30|78|3|0|10|5|0.87
13|4/4|22|73|1|0|12|6|0.83
14|4/4|32|110|1|0|12|6|0.86
15|4/4|40|130|2|0|12|6|0.81
16|6/8|66|142|0|0|12|7|1.08
17|4/4|32|97|1|0|12|7|0.76
18|3/4|44|103|0|0|12|8|0.78
19|6/8|66|142|0|0|14|8|1.08
20|4/4|40|120|2|0|14|8|0.75
