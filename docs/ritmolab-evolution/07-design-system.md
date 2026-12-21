# Specifica comune per music-world.css, gym.css e partiture

Token proposti: carta #FFF9ED, testo #211D42, azione #43318D su bianco o inverso, conferma #076447 e ✓, riprova #803B00 e freccia, stop #951830 e quadrato. Selezione con bordo doppio e spunta, indisponibile con lucchetto e motivo. Contrasto elevato: nero, bianco e sottolineatura. Mondi: #007587, #6846B3, #116345, #304795, #A33161 da worlds. Do–Si: #AF3143, #9B4800, #856300, #12744C, #076D87, #4148A4, #863E91 con forma, nome e registro. Timbri distinti per sagoma e fascia: legno ocra, pelle corallo, metallo petrolio. Collaudare ogni coppia reale prima dell’uso.

Scala 4/8/16/24/32 px. Carattere di sistema locale, titoli 32/38, sezione 24/30, consegna 20/30, azione 18/24 semibold, aiuto 16/24, note e karaoke 24/32. Conservare glifi musicali locali e controllare chiavi offline. Passare a rem; ingrandire sulla LIM dopo prova fisica.

Famiglia|Dimensione iniziale CSS|Comportamento e prova
---|---|---
Principale, secondario, icona|56, 48, 48 quadrato|testo e verbo; premuto 80 ms, focus esterno 3 px; Enter e Spazio
Selettore, cursore|48, presa 44|valore con unità, frecce e ±; anteprima reversibile
Dialogo, pannello|max 36 rem, margine 16|titolo, prima azione sicura, Esc, ritorno al chiamante
Progresso, livello, contatore|barra 12, nodo 52|frazione testuale, stato corrente; annuncio a fine frase
Mappa, ricompensa|nodi 64, distanza 12|ordine logico anche in elenco, nessun premio solo hover
Pad, tasto, mixer|72, 48, canale 80|nota e registro, rilascio anche se il puntatore esce, valori leggibili
Rigo, trasporto|interlinea 14, tasto 56|posizione numerica, pausa senza reset; scorrimento solo dello spartito
Microfono, esito|indicatore 24 e stato scritto, comando 56|nessun lampeggio; avvio manuale; testo persistente

Otto viste dello stesso evento: oggetto → forma → altezza → linee guida → rigo simbolico → nota colorata con nome → nota convenzionale → partitura monocroma. Conservare ID, asse temporale e cursore; in fermo immagine offrire confronto affiancato. Estendere la fascia temporale proporzionale sotto la figura, lasciando intatte le proporzioni tipografiche della testa. Test con pausa e nota puntata: cambio vista senza riattacco e stessa durata udibile.
