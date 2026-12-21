# RitmoLab · piano di evoluzione

21 dicembre 2026 · base 1.22.0, `cfcefa7`. Diagnosi e [prototipi web](https://maestrolivio.github.io/RitmoLab/docs/ritmolab-evolution/). La pubblicazione delle anteprime su Pages lascia invariati l’app stabile, gli archivi esistenti e gli installer.

**Decisione consigliata:** partire da M1, R1 e Salta a tempo. Verificare che «corretto», «tenuto» e «autonomo» descrivano prove diverse. Confrontare poi cinque giochi pilota prima di investire in 25 nuove scene. [Tavole visuali](index.html) · [Roadmap](20-roadmap.md) · [Registro](report/interventi.json) · [Checklist](21-checklist.md).

## Evidenze e documenti

- [01 Diagnostica](01-diagnostica-generale.md) · [02 Pedagogia e fonti](02-analisi-pedagogica.md) · [03 Competenze](03-mappa-competenze.md) · [04 Lezioni](04-revisione-88-lezioni.md) · [05 Musica](05-revisione-musicale.md)
- [06 Interfacce](06-analisi-interfacce.md) · [07 Componenti](07-design-system.md) · [08 Direzione artistica](08-direzione-artistica.md) · [09 Tutor](09-personaggi-mascotte.md) · [10 Giochi](10-game-design.md) · [11 Progressione](11-progressione-gamification.md)
- [12 Accessibilità](12-accessibilita.md) · [13 Docenti](13-modalita-insegnante.md) · [14 LIM](14-modalita-lim.md) · [15 Architettura](15-architettura-tecnica.md) · [16 Rendering](16-motore-grafico.md) · [17 Suono](17-sound-design.md) · [18 Prestazioni](18-prestazioni.md) · [19 Prove](19-piano-test.md)
- [Wireframe](wireframe/viste.md) · [Storyboard](storyboard/salto.md) · [88 aperture](report/ritmo-88.txt) · [600 selezioni](report/livelli.csv) · [57 catture](schermate/)

Rispetto al [piano precedente](../improvement-plan/piano-integrato.md) sono già disponibili percorso per frase, profili, configurazioni, modalità facilitate e pratica di concerto. Evitare di duplicarli. Gli ID F0–F16 qui si riferiscono alla nuova roadmap.

## Ripresa

21 dicembre 2026 · cfcefa7 · [Biblioteca e Laboratorio](http://localhost:5255/docs/ritmolab-evolution/biblioteca.html). 12 temi, 58 frasi e 523 attacchi verificati nel browser. Avvio: `npm run dev -- --port 5255 --strictPort`. Il prototipo legge i moduli sorgente e mantiene una copia melodica per brano, senza importare progetti dell’app. Prossima prova didattica: cambiare la conclusione di Fra Martino, ascoltare le due versioni e far descrivere la differenza. Restano da prototipare il trasferimento della copia al teatro, le parti simultanee, lo Strumentario e lo Studio.

21 dicembre 2026 · cfcefa7 · [Piazza e regia](piazza.html) · [Anteprima locale](http://localhost:5255/docs/ritmolab-evolution/piazza.html). Cinque destinazioni pilota, elenco alternativo e sei modelli di lezione. Verificati cambio d’ordine, ripresa e scrittura fallita. Per la prossima osservazione confrontare mappa ed elenco a parità di compito e misurare quanti aiuti servono a raggiungere il gioco. Per il docente, provare la stampa e la conduzione a distanza.

21 dicembre 2026 · cfcefa7 · [Altri quattro mondi](mondi.html). Eco, Voce, Postino e Orchestra completano il primo gruppo di cinque prototipi con Salta. Per la prova vocale avviare il server di sviluppo sulla porta 5255 e aprire [l’anteprima locale](http://localhost:5255/docs/ritmolab-evolution/mondi.html); aprendo direttamente il file rimangono i tasti. Prossimo confronto: stesso compito con e senza aiuto, osservando se il bambino distingue il proprio turno e spiega il gesto. Il passaggio ai 25 giochi successivi dipende dal riscontro sui piloti.

21 dicembre 2026 · cfcefa7 · [Apri le tre prove con audio](prova.html). Verificati in Chrome tenuta di due battiti, riconoscimento di sequenza esatta ed errore, interruzione e R1. Sono estratti isolati, senza raccolta di dati. Usarli per la prova osservativa sotto, affiancando le partite complete per valutare la resistenza.

F0 documentale avanzata. Prossima prova: due osservatori confrontano M1 palestra e completa, R1 a mani e voce, jump 4/5 a velocità identica. Registrare aiuti, durata e ripresa a distanza. Prima della distribuzione verificare registrazioni, migrazione e resa in classe su dispositivi reali. Riesaminare le priorità dopo l’ascolto. Per ogni sessione aggiungere data, commit, prova, risultato e punto di ripresa.
