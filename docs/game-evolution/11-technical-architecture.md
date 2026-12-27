# Architettura proposta

1. `HomeMenu.jsx` conserva la navigazione. Centralizzare testi e azioni nel catalogo della Piazza. Isolare i relativi stili in `Piazza.css`.
2. `Gym.jsx` seleziona gioco, livello, modalità e profilo. `music.js` e `gameCards.js` restano le fonti della prova. `pilots.js` governa indizi e vincoli specifici.
3. Nuovo catalogo per mondo in `src/gym/`: id gioco e livello, luogo, piani grafici, personaggio, azione, token, rischio, recupero, finale, variante calma. Risorse per capitolo caricate su richiesta; verificare disponibilità offline prima della partenza.
4. Nuova funzione pura collega la prova definitiva alla scena. Per ogni evento registra indice, pulsazione, durata, turno, gruppo simultaneo e regola di risoluzione. Nessuna seconda partitura. `Session.jsx` trasmette gli esiti alla scena e conserva la valutazione.
5. `Scene.jsx`, `GameArt.jsx` e `PilotArt.jsx` disegnano i piani; `Score.jsx` rimane leggibile sopra la scena. Preferire gli elementi vettoriali esistenti per forme e comandi. Provare fondali raster locali solo se migliorano la fluidità a parità di qualità. Evitare un secondo motore prima delle misure sul pilota.
6. Separare riscontro visivo e adattatore aptico. Eventuali errori di periferica non cambiano la valutazione. `src/engine/Profile.js`: aggiungere campi opzionali con valori iniziali sicuri; salvare solo preferenze e risultati, mai registrazioni vocali nel bottino.

Prima di ogni migrazione verificare un salvataggio della versione precedente. Se mancano risorse usare scena essenziale con stessa partitura. In caso di regressione disattivare gli effetti e mantenere accessibili i progressi.
