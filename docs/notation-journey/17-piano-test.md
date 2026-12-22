# Verifica riproducibile

Dalla radice eseguire `npm test`, `npm run build`, `npm run preview -- --port 5173 --strictPort`. Da una cartella di prova con Playwright e Chrome:

```sh
OFFLINE=1 RITMO_URL=http://localhost:5173/ node --input-type=module < "/percorso/RitmoLab/docs/notation-journey/check.mjs"
```

Il test usa un profilo isolato, scrive una variante di prova e produce sei JPEG nella directory corrente. `node docs/notation-journey/catalogo.mjs` rigenera schede e matrice.

Esiti locali: 116 test; 30.750 configurazioni automatiche (brano, posizione, livello e variante, con ricorrenze dello stesso materiale). Verificati durata totale, estremi temporali, note convertibili, dinamiche e disponibilità delle risposte. Chrome: avvio delle 50 attività, prove esecutive fino al conteggio, cinque piloti, larghezza 320 px, rientro in regia, variante salvata, passaggio al percorso frase e riapertura senza rete. Prova generale Chrome del banco audio, dell’editor e dell’interruzione riuscita.

Registrare a parte ascolto, qualità dell’esecuzione completa, confronto a distanza di una settimana e osservazioni su sistemi reali. Nessun dispositivo fisico certificato da questi test.
