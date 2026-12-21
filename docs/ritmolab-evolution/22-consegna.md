# RitmoLab 1.23.0 · distribuzione graduale

**Web e PWA**: [RitmoLab](https://maestrolivio.github.io/RitmoLab/). **Pacchetti di prova**: [v1.23.0](https://github.com/MaestroLivio/RitmoLab/releases/tag/v1.23.0). **Stabile precedente**: [v1.22.0](https://github.com/MaestroLivio/RitmoLab/releases/tag/v1.22.0). [Guida per la classe](../IMPARA.md#regia-docente).

## Prima di aggiornare

1. Termina registrazioni e montaggi. Salva i progetti. Per ogni profilo usa **Esporta Progressi in JSON** nella gestione dei livelli. Il file comprende progressi delle lezioni e progetti salvati nel relativo archivio. Esporta separatamente concerti, scaletta della regia, mix WAV e singole tracce. Il WAV non conserva i parametri del montaggio.
2. Conserva una copia del profilo applicativo o del dispositivo a programma chiuso se il sistema lo consente. Non eliminare dati del sito, profilo del browser o app. Gli export parziali non ricostruiscono da soli i database audio, le preferenze e la cronologia della palestra.
3. Usa inizialmente una copia o un dispositivo di prova. Per il web termina il lavoro e riapri online prima di passare offline. Per Windows x64, macOS Apple Silicon e Android usa il pacchetto della piattaforma. Non disinstallare la versione precedente per aggirare un errore di firma o di versione.

## Dati e rientro

La 1.23.0 non sostituisce le chiavi dei progressi né cambia la versione dei database delle registrazioni. L’album legge i dati esistenti. I confronti delle coppie di note restano in memoria. La scaletta è nuova e facoltativa: chiave `ritmolab.regia.v1`, suffisso `:profile:N` oltre il profilo 1 e `.backup` per la copia precedente. Nessuna migrazione automatica dal prototipo. L’importazione verifica versione, limiti, ID e strumenti prima della conferma. Prima di scrivere un cambiamento viene verificata una copia dell’ultimo valore valido. Per recuperarla scegli **Ripristina copia precedente**, controlla il contenuto e salva. La copia non equivale a una cronologia.

Per una regressione web ripubblicare la base `0a223bd` in una revisione correttiva con una nuova versione di cache. Verificare che il profilo test rilegga un progetto, una registrazione e i progressi. Evitare di cancellare gli archivi. Su Android un codice versione inferiore può impedire il downgrade: distribuire una correzione firmata con codice maggiore. Su desktop verificare il ripristino sulla copia prima di sostituire l’app. Non riutilizzare un tag già distribuito per binari diversi.

## Prima della promozione stabile

Controllare la [checklist](21-checklist.md), gli installer e la [lista d’ascolto](05-revisione-musicale.md). Provare su hardware reale MIDI, sustain, archi, microfono, sincronizzazione, lettori di schermo e LIM a 4 e 6 metri. Raccogliere solo osservazioni anonime autorizzate. Un errore che perde dati, invalida una valutazione o altera il modello musicale sospende la promozione. L’anteprima degli installer resta esclusa dal canale desktop `releases/latest`.
