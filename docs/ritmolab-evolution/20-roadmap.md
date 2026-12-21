# Ordine di consegna

[Registro strutturato](report/interventi.json). Ogni scheda figlia eredita rischi e test della fase, completa problema e intervento nel documento indicato. Impatti e complessità relativi 1–5. P0 blocca la distribuzione se perdita dati, valutazione invalidante o errore musicale confermato; P1 fondamentale; P2 estensione; P3 finitura; P4 ricerca. Le priorità operano dopo le dipendenze. Avviare F3 in parallelo a F1. Applicare accessibilità e protezione dati ad ogni passaggio. F14 è il riesame trasversale. Ogni incremento deve essere eseguibile, reversibile e superare la suite di base.

Fase|Risultato funzionante|Richiede|Complessità/rischio e motivo|Risorse|Prova di uscita
---|---|---|---|---|---
F0 · P1 Diagnosi|App, Gym: archiviare schermate e misure|—|2/2 · confusione di percorsi|inventario|riprodurre 88 aperture e 600 configurazioni
F1 · P1 Valutazione|performance, Session, phrases: separare aiuto, attacco, durata e nota tenuta|F0|3/4 · autonomia dedotta e attacchi ambigui|segno di prosecuzione|nessuna autonomia assegnata solo dallo stadio; Hei 8–9 senza riattacco
F2 · P1 Spirale|curriculum, lessons: distinguere preparazione e trasferimento, aggiungere ponti ternari|F1|4/3 · stesso ID per studi diversi|mappa|M1 mostra entrambi i materiali; Row conta due
F3 · P1 Componenti|music-world.css, Gym: applicare token e stati condivisi|F0|3/4 · densità dei controlli|icone e focus|zoom 200%, tastiera e contrasto su cinque viste
F4 · P1 Menu|HomeMenu, App: mostrare ripresa e scelta rapida con città opzionale|F3|3/3 · doppia percentuale|otto edifici|prova da menu entro due scelte per riprendere
F5 · P2 Rendering|Scene, Session: isolare livelli statici e dinamici|F1, F3|4/5 · decorazione e segnali competono|quattro profili|stessa sequenza a 30 e 60 fps con pausa
F6 · P2 Tutor|Scene, Friend: disegnare pose per ascolto e turno|F5|4/2 · gesto poco esplicito|atlante|riconoscere il turno senza colore in 4 prove su 5
F7 · P1 Cinque piloti|music, Scene, Session: prototipare echo fly jump post conduct|F2, F6|5/4 · gesti simili|cinque scene|prove cieche, rilascio, voce facoltativa e LIM
F8 · P2 Altri 25 giochi|Gym, gameCards: estendere per mondo dopo i piloti|F7|5/4 · varietà solo apparente|25 ambienti|20 livelli per gioco, riconoscibilità e replay
F9 · P1 Lezioni|Missions, WrittenExercise: rivedere per capitoli con doppia prova|F2, F7|4/4 · modelli e consegne divergenti|tessere e rigo|88 ID leggibili; M40 otto battute; recupero senza perdita
F10 · P2 Creazione|editor, InstrumentariumModal, AudioStudio: separare essenziale e avanzato|F3, F9|5/4 · troppi comandi iniziali|strumenti e tracce|andata e ritorno conserva note, legature e clip
F11 · P2 Teatro|SongPieces, EnsembleScore: presentare parti e conto in un unico quadro|F1, F3|4/4 · numerazione e ingressi|12 copertine|12 brani, rientro sulla stessa battuta e prova canone
F12 · P2 Motivazione|Badges, Profile, Gym: mostrare evidenze e proposte revocabili|F9, F11|3/4 · stelle aggregate|album|nessun blocco e nessun dato tra profili
F13 · P1 Regia|Gym, App: salvare playlist locali e gruppi|F3, F9|4/4 · configurazioni isolate|barra LIM|sei durate, ripresa e quattro gruppi senza microfono
F14 · P1 Inclusione|App, Scene, sw.js: verificare modalità leggere e input alternativi|F4, F8, F10, F12, F13|4/5 · barriere hardware|versioni statiche|superare matrice accessibilità e prova offline
F15 · P1 Collaudo|tests, Transport: ascolto cieco e sessioni pilotate|F14|4/5 · rischi musicali residui|schede osservazione|chiusura P0 e rapporto per dispositivo
F16 · P1 Consegna|manuali, updater: rilascio graduale con ripristino|F15|3/5 · perdita degli archivi|guida illustrata|ripristino su copie e prova web, macOS, Windows, Android
