# Sincronizzazione

Usare l'orologio audio di `Session.jsx`. `music.js` genera esercizio, indicazioni, ascolto e accompagnamento. Dopo le trasformazioni della modalità scelta, associare ogni elemento interattivo all'indice dell'evento effettivo e al tentativo. Derivare la posizione visiva dalla pulsazione corrente. Se si perde un fotogramma, riallineare la scena senza saltare la valutazione.

| Dato | Effetto ammesso | Vincolo |
|---|---|---|
| Inizio e durata | Arrivo e lunghezza della pedana | In caso di tenuta attendere il giudizio sul rilascio |
| Pausa | Riparo o passaggio silenzioso | Ricompensa solo se il motore verifica il silenzio |
| Ascolto, dimostrazione, evento saltato | Osservazione | Nessun rischio o premio; rispettare `hiddenTarget` |
| Accordo | Movimento di gruppo | Attendere le parti previste per ciascuna postazione |
| Voce | Quota e stabilità | Usare la tolleranza scelta, garantire i respiri |
| Scelta libera | Forma e colore del motivo | Nessuna altezza obbligata aggiuntiva |

Durante pausa, cambio tempo, ripresa e ciclo di battuta ricostruire la posizione dall'orologio. Annullare effetti pendenti. In caso di riavvolgimento ricostruire il bottino dagli esiti conservati. Confrontare lo stesso tracciato di ingressi con grafica attiva e spenta: identici giudizi, stelle e sblocchi.
