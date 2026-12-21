# RitmoLab · piano di evoluzione

21 dicembre 2026 · base 1.22.0, `cfcefa7`. Diagnosi e [prototipi web](https://maestrolivio.github.io/RitmoLab/docs/ritmolab-evolution/). La 1.23.0 integra le modifiche nell’app. Per il rilascio graduale vedere [guida e ripristino](22-consegna.md).

**Decisione consigliata:** partire da M1, R1 e Salta a tempo. Verificare che «corretto», «tenuto» e «autonomo» descrivano prove diverse. Confrontare poi cinque giochi pilota prima di investire in 25 nuove scene. [Tavole visuali](index.html) · [Roadmap](20-roadmap.md) · [Registro](report/interventi.json) · [Checklist](21-checklist.md).

## Evidenze e documenti

- [01 Diagnostica](01-diagnostica-generale.md) · [02 Pedagogia e fonti](02-analisi-pedagogica.md) · [03 Competenze](03-mappa-competenze.md) · [04 Lezioni](04-revisione-88-lezioni.md) · [05 Musica](05-revisione-musicale.md)
- [06 Interfacce](06-analisi-interfacce.md) · [07 Componenti](07-design-system.md) · [08 Direzione artistica](08-direzione-artistica.md) · [09 Tutor](09-personaggi-mascotte.md) · [10 Giochi](10-game-design.md) · [11 Progressione](11-progressione-gamification.md)
- [12 Accessibilità](12-accessibilita.md) · [13 Docenti](13-modalita-insegnante.md) · [14 LIM](14-modalita-lim.md) · [15 Architettura](15-architettura-tecnica.md) · [16 Rendering](16-motore-grafico.md) · [17 Suono](17-sound-design.md) · [18 Prestazioni](18-prestazioni.md) · [19 Prove](19-piano-test.md)
- [Wireframe](wireframe/viste.md) · [Storyboard](storyboard/salto.md) · [88 aperture](report/ritmo-88.txt) · [600 selezioni](report/livelli.csv) · [57 catture](schermate/)

Rispetto al [piano precedente](../improvement-plan/piano-integrato.md) sono già disponibili percorso per frase, profili, configurazioni, modalità facilitate e pratica di concerto. Evitare di duplicarli. Gli ID F0–F16 qui si riferiscono alla nuova roadmap.

## Ripresa

1.23.0 · F12–F16. Album di otto aree, prova guidata su 600 configurazioni, regia per profilo, recupero della scaletta, postazioni a turni e correzione della cache offline. [Protocollo di uscita](19-piano-test.md#app--regia-e-distribuzione-f12f16). Le voci aperte della checklist richiedono ulteriori prove: la disponibilità di una funzione non ne dimostra l’efficacia in classe.

21 dicembre 2026 · F11 in corso. [Teatro e canone](19-piano-test.md#app--teatro-f11): 12 copertine melodiche, guida agli ingressi, ripresa dalla battuta e prova temporanea di Fra Martino. Controllate le posizioni delle 113 attività sui brani, distinte dalle 88 missioni. Restano ascolto musicale, dispositivi reali e prova con la classe. F12: motivazione, evidenze e proposte facoltative.

21 dicembre 2026 · F10 in corso. [Creazione e registrazione](19-piano-test.md#app--creazione-f10): viste essenziali del Laboratorio e dello Studio, famiglie dello Strumentario e recupero della registrazione se il salvataggio audio fallisce. Formati persistenti invariati. Restano le prove con progetti articolati, strumenti fisici e classe. F11: teatro e rientro sulla stessa battuta.

21 dicembre 2026 · F9 in corso. [Prove per battute e tessere](19-piano-test.md#app--lezioni-f9). I 13 capitoli della palestra propongono ora una strategia; 70 missioni esecutive permettono di scegliere il passaggio, 18 scritte hanno consegne specifiche. Bozze temporanee per le tessere. Restano da confrontare con il docente le consegne nelle due interfacce e da verificare i passaggi tra palestra, editor e progetti già salvati.

21 dicembre 2026 · F8, Festival. [Prove sui quattro giochi](19-piano-test.md#app--festival). Percorsi alternativi, timbri della Band, gesto del Maestro e scaletta del Concerto integrati. Le scelte durano fino all’uscita dal gioco. Resta da osservare la risposta in classe. Proseguire con le varianti delle schede, la revisione F9 delle lezioni e i controlli su dispositivi reali.

21 dicembre 2026 · F8, secondo incremento. [Ripasso e meccaniche](19-piano-test.md#app--ripasso-e-meccaniche): una battuta isolata nei giochi individuali, confronti sonori, aiuti per il gesto e alternativa a due pressioni. 98 prove e build riuscite. Ancora da approfondire: scelte dei percorsi misti, parti della band, finale deciso dalla classe, riconoscibilità delle scene e collaudo con strumenti reali.

21 dicembre 2026 · F8 avviata su richiesta di estendere la grafica. I 30 giochi hanno icone e ambientazioni locali. [Prove e schermate F8](19-piano-test.md#app--estensione-f8). Il confronto in classe dei piloti resta aperto: raccogliere le osservazioni prima di approvare le scene. Verificare anche la leggibilità delle sequenze dense e dei cambi di sezione.

21 dicembre 2026 · F7 in corso nell’app. [Prove sui cinque piloti](19-piano-test.md#app--cinque-piloti-f7). Ultimo controllo: 86 test, build e sessioni Chrome. Prima di estendere le scene agli altri 25 giochi, verificare con bambini e insegnanti che il gesto sia riconoscibile senza titolo e che l’aiuto si possa ridurre. Il ramo di lavoro è locale.

21 dicembre 2026 · clone `0a223bd` su Livio, ramo `evoluzione/f1-valutazione`. Implementazione locale nell’app: prime modifiche F1–F6 e correzioni puntuali F9. [Verifiche](19-piano-test.md) e [stato delle fasi](21-checklist.md). Le anteprime online restano quelle del commit di base. Per la prossima sessione: verificare con i cinque piloti la leggibilità dei gesti, l’ingresso e il rilascio, anche con input alternativi e su LIM. Le modifiche ai progressi non richiedono conversione dei dati storici.

21 dicembre 2026 · cfcefa7 · [Biblioteca e Laboratorio](http://localhost:5255/docs/ritmolab-evolution/biblioteca.html). 12 temi, 58 frasi e 523 attacchi verificati nel browser. Avvio: `npm run dev -- --port 5255 --strictPort`. Il prototipo legge i moduli sorgente e mantiene una copia melodica per brano, senza importare progetti dell’app. Prossima prova didattica: cambiare la conclusione di Fra Martino, ascoltare le due versioni e far descrivere la differenza. Restano da prototipare il trasferimento della copia al teatro, le parti simultanee, lo Strumentario e lo Studio.

21 dicembre 2026 · cfcefa7 · [Piazza e regia](piazza.html) · [Anteprima locale](http://localhost:5255/docs/ritmolab-evolution/piazza.html). Cinque destinazioni pilota, elenco alternativo e sei modelli di lezione. Verificati cambio d’ordine, ripresa e scrittura fallita. Per la prossima osservazione confrontare mappa ed elenco a parità di compito e misurare quanti aiuti servono a raggiungere il gioco. Per il docente, provare la stampa e la conduzione a distanza.

21 dicembre 2026 · cfcefa7 · [Altri quattro mondi](mondi.html). Eco, Voce, Postino e Orchestra completano il primo gruppo di cinque prototipi con Salta. Per la prova vocale avviare il server di sviluppo sulla porta 5255 e aprire [l’anteprima locale](http://localhost:5255/docs/ritmolab-evolution/mondi.html); aprendo direttamente il file rimangono i tasti. Prossimo confronto: stesso compito con e senza aiuto, osservando se il bambino distingue il proprio turno e spiega il gesto. Il passaggio ai 25 giochi successivi dipende dal riscontro sui piloti.

21 dicembre 2026 · cfcefa7 · [Apri le tre prove con audio](prova.html). Verificati in Chrome tenuta di due battiti, riconoscimento di sequenza esatta ed errore, interruzione e R1. Sono estratti isolati, senza raccolta di dati. Usarli per la prova osservativa sotto, affiancando le partite complete per valutare la resistenza.

F0 documentale avanzata. Prossima prova: due osservatori confrontano M1 palestra e completa, R1 a mani e voce, jump 4/5 a velocità identica. Registrare aiuti, durata e ripresa a distanza. Prima della distribuzione verificare registrazioni, migrazione e resa in classe su dispositivi reali. Riesaminare le priorità dopo l’ascolto. Per ogni sessione aggiungere data, commit, prova, risultato e punto di ripresa.
