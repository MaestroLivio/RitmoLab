# G-jump · da una pulsazione a due

Tempo 80, 4/4. Unità visiva u = 120 px nella tavola; render finale proporzionale alla finestra. Coordinate relative al contatto sulla linea verticale.

```text
        battito     1     2     3     4
modello             ●─────●───────────·
azione              TAP   PREMI       LASCIA
pedane              [  u ][    2u    ] vuoto
```

Tempo rispetto all’uno|Bongo|Segnale musicale e risposta
---|---|---
−750 ms|piega le ginocchia|mostra il primo bordo; niente punteggio
0|tocca il legno|attacco breve, onda singola
750|atterra sul secondo tronco|pressione; barra residua di 1500 ms
1500|mantiene il contatto|seconda tacca, nessun nuovo attacco
2250|apre le mani|rilascio e silenzio, niente particelle
3000|indica chi risponde|riparte lo stesso disegno o si ferma

`Session.jsx:111,179` boccia sotto il 66% e conclude automaticamente all’80% nella prova normale. Chiamarla tenuta minima; misurare il rilascio esatto separatamente solo quando richiesto. Con scansione usare inizio e fine distinti. Pausa: congelare e ricalcolare da Clock.

Transizione oggetto → notazione: bloccare il cursore, sovrapporre figura e fascia per 200 ms, togliere il tronco; durata e altezza restano identiche. In modalità essenziale cambio istantaneo. Completa: tre piani e onda; bilanciata: due piani e contatto; leggera: sfondo piatto e bordo; essenziale: tacche, simbolo e testo. Primo tempo = contorno doppio, registro = quota, dinamica = spessore, armonia = luce di fondo, frase = cambio di piano, serie = dettaglio a fine risposta, cadenza = posa ferma.
