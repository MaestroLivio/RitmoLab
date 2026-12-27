# Palestra · inventario e schede

Fonte: src/gym/music.js, gameCards.js, pilots.js, Scene.jsx e Session.jsx. Il flusso indica la direzione prevista nel catalogo. I rischi sono ipotesi da collaudare. I cinque giochi con logica pilota dedicata sono echo, fly, jump, post e conduct. Conservare il lavoro di PilotArt e GameArt e confrontarlo con gli storyboard prima di ridisegnare.

RhythmTapGame e DictationGame in src/components sono attività delle lezioni; il primo serve anche il repertorio. Estendere ai loro comandi i riscontri accessibili, mantenendo partiture e risultati separati dalla campagna. Il segreto dello spartito mantiene il proprio percorso.

| Gioco e schede | Mondo | Flusso | Compito attuale | Verifica prioritaria |
|---|---|---|---|---|
| [Caccia alle note](giochi/hunt/livelli.md) | L’isola dei suoni | fall | Ascolta il Do, poi trova il suono della bolla. | separare la posizione dall'altezza |
| [Alto o basso?](giochi/high/livelli.md) | L’isola dei suoni | side | Il secondo suono sale, scende o resta uguale? | mostrare il verso solo dopo la scelta |
| [L’eco musicale](giochi/echo/livelli.md) | L’isola dei suoni | right | Ascolta la frase e rispondi con gli stessi tasti. | nascondere la sequenza durante il richiamo |
| [Il detective degli strumenti](giochi/detect/livelli.md) | L’isola dei suoni | fall | Chi sta suonando? Riconosci il timbro. | evitare sagome rivelatrici anche nelle famiglie |
| [Il ponte delle melodie](giochi/bridge/livelli.md) | L’isola dei suoni | depth | Ascolta il ponte. Rimetti i suoni mancanti. | distinguere lacuna e pausa |
| [Gemelli sonori](giochi/twins/livelli.md) | L’isola dei suoni | circle | Confronta le frasi. Quale suono cambia? | prevedere anche frasi identiche |
| [Vola con la voce](giochi/fly/livelli.md) | La valle delle voci | right | Guida Luna negli anelli. Respira negli spazi. | stabilizzare la quota senza premiare il volume |
| [Il karaoke delle stelle](giochi/sing/livelli.md) | La valle delle voci | right | Segui le sillabe e tieni il suono fino alla fine della barra. | tenere leggibili sillaba e fine della durata |
| [Ripeti dopo di me](giochi/answer/livelli.md) | La valle delle voci | right | Prima canta Luna, poi tocca a te. | riservare un turno chiaro al modello |
| [L’ascensore musicale](giochi/lift/livelli.md) | La valle delle voci | up | Porta la cabina alla nota e resta sul piano. | filtrare oscillazioni grafiche senza alterare la misura |
| [Le montagne russe della voce](giochi/slide/livelli.md) | La valle delle voci | right | Fai scivolare la voce lungo la curva. | non trasformare la curva in gradini |
| [Il coro incantato](giochi/choir/livelli.md) | La valle delle voci | right | Tieni la tua parte mentre il coro cambia. | separare visivamente la parte del bambino |
| [Il tamburo magico](giochi/drum/livelli.md) | La giungla del ritmo | circle | Batti sul bersaglio. Fermati con le pause. | distinguere attesa e pausa valutata |
| [Salta a tempo](giochi/jump/livelli.md) | La giungla del ritmo | side | Salta sulle pedane. Tieni premuto sulle lunghe. | commisurare ogni asse alla durata |
| [Body Percussion Party](giochi/body/livelli.md) | La giungla del ritmo | fall | Imita il gesto o tocca il simbolo. | rendere riconoscibili gesti e alternative a schermo |
| [L’orchestra impazzita](giochi/crazy/livelli.md) | La giungla del ritmo | fall | Suona ogni corsia. Due bersagli insieme? Usa due dita. | gestire due dita senza fondere gli eventi |
| [Il treno del ritmo](giochi/train/livelli.md) | La giungla del ritmo | side | Quale durata riempie il vagone? Ascolta il risultato. | mostrare lo spazio metrico residuo |
| [Il duello dei tamburi](giochi/duel/livelli.md) | La giungla del ritmo | circle | Ascolta una battuta e rispondi nella successiva. | evitare punteggi durante il modello |
| [Note in caduta](giochi/drop/livelli.md) | La città delle note | fall | Suona il tasto quando la nota atterra. | mantenere stabile il punto di contatto |
| [Il pentagramma infinito](giochi/staff/livelli.md) | La città delle note | right | Leggi le note sulla linea di arrivo. | mantenere cinque linee ferme |
| [Il postino delle note](giochi/post/livelli.md) | La città delle note | side | Consegna il nome alla casa giusta sul rigo. | distinguere linee spazi e tagli |
| [Distruggi gli asteroidi musicali](giochi/rock/livelli.md) | La città delle note | depth | Leggi la nota e trasformala in stelle. | preservare grandezza della nota in profondità |
| [Costruisci la melodia](giochi/build/livelli.md) | La città delle note | right | Ascolta e ricostruisci la frase sul rigo. | separare ascolto e ricostruzione |
| [Il pianista in corsa](giochi/run/livelli.md) | La città delle note | side | Segui il percorso al piano, anche via MIDI. | allineare MIDI e tocco alla stessa linea |
| [La grande orchestra](giochi/conduct/livelli.md) | Il festival della musica | fall | Fai entrare le sezioni seguendo i segnali. | anticipare il gesto senza separare gli accordi |
| [La band musicale](giochi/band/livelli.md) | Il festival della musica | right | Scegli il tuo strumento e suona con la band. | evidenziare il ruolo scelto |
| [L’avventura musicale](giochi/quest/livelli.md) | Il festival della musica | depth | Supera le porte: ritmo, ascolto, lettura e canto. | annunciare il prossimo compito prima del cambio |
| [Il compositore fantastico](giochi/compose/livelli.md) | Il festival della musica | up | Scegli i suoni sul tempo. Modifica il brano alla fine. | accettare tutte le altezze consentite |
| [La sfida del maestro](giochi/master/livelli.md) | Il festival della musica | circle | Segui Leo: a ogni cambio di stile cambia la prova. | mantenere il riferimento di tempo |
| [Il grande concerto finale](giochi/final/livelli.md) | Il festival della musica | right | Alterna le parti e fai cantare il pubblico. | non sovrapporre pubblico e segnali |
