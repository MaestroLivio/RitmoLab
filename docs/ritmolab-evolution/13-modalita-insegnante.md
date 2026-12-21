# Dalla configurazione alla lezione

## Prototipo da provare

Aprire [Piazza della musica](piazza.html), quindi **Prepara una lezione**. Scegliere una durata, premere **Usa modello**, personalizzare i passi e salvare. I modelli distribuiscono i minuti secondo la tabella sotto. Nella versione dimostrativa la sequenza iniziale è R1, Eco, M1, Orchestra, invenzione e restituzione; a cinque minuti si omette M1. I due passi finali sono consegne da svolgere in classe. Le durate sono indicazioni per il docente; il passaggio è manuale. Un cambio di BPM nel gioco vale solo per la prova corrente: per conservarlo modificarlo nel piano.

Il browser conserva una sola sequenza con la chiave `ritmolab.prototipo.piazza.v1`, separata dai dati dell’app. Dopo il salvataggio, passando da un'attività all'altra si aggiorna il punto di ripresa. Le modifiche al piano richiedono un nuovo salvataggio. **Concludi** riporta al primo passo. La stampa usa il dialogo di sistema. Per il microfono usare il server di sviluppo. Le preferenze di ascolto dei singoli giochi, i risultati e le registrazioni non vengono archiviati dal prototipo.

## Obiettivi per l’integrazione

Verificati in Gym.jsx: nome configurazione, classe, tempi, massimo eventi, metro, salto, note, figure, tolleranza, seed e gruppi. Il calcolo 13×7 è un ostacolo casuale, non autentica l’adulto. Separare le azioni sui dati dalle impostazioni rapide. Nessun nome di minore richiesto.

Proposta: sequenza riordinabile anche con Su/Giù. Ogni passo salva ID attività e variante, competenza, tempo, durata, materiale, gruppi/strumenti, aiuti, punto di ripresa e criterio osservabile. Mostrare incompatibilità prima di iniziare. Stampa consegne senza dati personali; esportazione locale facoltativa con numero prove, aiuti, anticipo, pause e note del docente.

Minuti|Riscaldamento|Gioco|Scoperta|Esecuzione|Invenzione|Chiusura
---|---|---|---|---|---|---
5|1|1|0|1|1|1
10|1|2|1|3|2|1
15|2|3|2|4|3|1
30|3|5|5|8|6|3
45|5|8|6|12|10|4
60|6|10|8|16|14|6

Esempio 30: cammino → Duello → R1 con gesto lungo → Fra Martino in due gruppi → variazione R47 → riascolto. Per 5 minuti ripasso senza nuovo contenuto. Alternare voce e movimento. Test: interrompere al terzo passo, riaprire offline e riprendere con tempo e ruoli invariati, senza assegnare stelle individuali.
