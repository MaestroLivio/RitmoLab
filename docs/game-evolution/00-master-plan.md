# RitmoLab · Dalla Piazza ai mondi musicali

Piano di progetto sulla versione 1.24.0 · 23 dicembre 2026. Le decisioni seguenti descrivono il lavoro da realizzare. Nessuna pubblicazione è prevista in questa fase.

## Prima consegna: una sola Piazza

In `src/components/HomeMenu.jsx` riunire le tre viste in **Piazza**. Eliminare selettore, stato `view`, `MenuCard`, variante `place-list`, import inutilizzati e stili esclusivi dopo verifica degli altri utilizzatori. Conservare il disegno degli edifici di `Piazza.css`. Usare un unico elenco di destinazioni con id stabile, nome, icona, colore, descrizione, azione e disponibilità. Il tetto dipende dall'id, così riordinare gli edifici non cambia i riferimenti visivi.

In alto: profilo, lezioni completate su 88, stelle e «Riprendi la lezione» se disponibile. Sotto: tre file di tre edifici, in ordine di lettura. Su tablet stretto due colonne, su telefono o con testo molto ingrandito anche una, sempre con edificio e insegna. In fondo: ritorno al menu e disponibilità offline.

| Edificio | Testo proposto per «?» | Destinazione attuale |
|---|---|---|
| Palestra e lezioni | Entra in uno dei cinque mondi. Troverai giochi e lezioni da provare insieme. Per il ritmo, scegli la Giungla! | `learn` |
| Il segreto dello spartito | Visita i quartieri della musica. Scopri come si scrivono i suoni e raccogli le scoperte nel diario. | `notation` |
| Una frase | Ascolta poche battute, prova a ripeterle e preparati a suonarle in concerto. | `onPhrase` |
| Brani completi | Scegli un brano, prova la tua parte e suona con la classe seguendo il testo. | `onOpenPieces` |
| Laboratorio | Scrivi un ritmo o una melodia sul rigo o sulla tablatura. Ascolta e salva la tua idea. | `onOpenSandbox` |
| Studio audio | Registra la voce e gli strumenti su tracce diverse. Taglia, aggiungi effetti ed esporta il mix. | `onOpenStudio` |
| Strumentario | Prova i pad, lo xilofono e la tastiera. Il metronomo ti aiuta a tenere il tempo. | `onOpenInstrumentarium` |
| Progressi | Guarda le stelle, i distintivi e i traguardi che hai raggiunto. | `onOpenBadges` |
| Impostazioni | Scegli i dispositivi, i colori e gli aiuti per suonare più comodamente. | `onOpenSettings` |

Integrare nella Piazza i due accessi oggi sopra le viste. Per «Una frase» mostrare sull'insegna anche «Riprendi · titolo · battuta» se disponibile, con attività e copia nell'aiuto. Primo accesso: «Inizia con Fra Martino». Conservare le scorciatoie interne in Apprendimento. Durante la registrazione rispettare i blocchi di profilo e spartito, spiegandoli anche nel «?». Mantenere l'opzione `simple` nei giochi; in Piazza riduce i dettagli decorativi senza cambiare disposizione. Non cancellare preferenze salvate.

### Il punto interrogativo

Accanto a ogni insegna collocare un piccolo tondo «?» di 24 px con area attiva separata di almeno 48 × 48 px. Edificio e aiuto sono due pulsanti fratelli, raggiunti in quest'ordine. Nome accessibile: «A cosa serve Studio audio?» e così via. L'edificio entra subito. Il «?» apre solo la spiegazione, anche con Invio o Spazio. Nessun avvio di audio, nessuna dipendenza dal passaggio del mouse.

Mostrare un cartello color avorio ancorato all'insegna, con titolo, testo della tabella e «Chiudi». Su schermi stretti collocarlo sotto l'insegna nel flusso. Una sola spiegazione aperta, stato espanso annunciato, testo collegato al pulsante. Secondo tocco, Esc o Chiudi richiudono e riportano il focus al «?». Un tocco fuori chiude senza attivare accidentalmente l'edificio sottostante. Cambio profilo o sezione azzera l'aiuto aperto.

**Prova di accettazione:** da profilo nuovo e da profilo essenziale visitare tutti e nove gli ingressi; aprire e chiudere ogni aiuto senza navigare. Verificare ripresa di lezione e frase separatamente, ritorno dalla città, uso offline, tastiera, lettore di schermo e ingrandimento al 200%. Nessun selettore residuo.

## Unificare giochi e lezioni nei cinque mondi

Da «Palestra e lezioni» si scelgono direttamente i cinque mondi. Eliminare gli ingressi autonomi «Ritmo» e «Melodia». **La giungla del ritmo** diventa l'unica destinazione per tutte le 48 lezioni ritmiche. Distribuire le 40 lezioni melodiche negli altri quattro mondi per competenza. Ogni mondo affianca lezioni e giochi pertinenti, con una sola registrazione dei progressi per lezione.

La [mappa delle 88 lezioni](16-lezioni-nei-mondi.md) definisce le assegnazioni, la continuità didattica e le verifiche da completare con la Piazza.

## Seconda consegna: un livello da provare

Costruire [Salta a tempo 3](04-worlds-and-levels.md) con grafica definitiva, aiuti, recupero e feedback. Valutarlo con docente e bambini prima di produrre gli altri scenari. Poi provare una meccanica per ognuno degli altri quattro mondi. Restano distinti i 600 livelli della Palestra e le 88 lezioni.

## Indice operativo

- [Censimento e 30 percorsi](01-current-games-audit.md) · [Direzione artistica](02-art-direction.md) · [Regole](03-game-design.md) · [Livello pilota](04-worlds-and-levels.md)
- [Musica](05-musical-integration.md) · [Personaggi](06-characters.md) · [Oggetti e ostacoli](07-collectibles-and-obstacles.md)
- [Pressione dei tasti](08-visual-feedback.md) · [Vibrazione](09-haptic-feedback.md) · [Accessibilità](10-accessibility.md)
- [Architettura](11-technical-architecture.md) · [Risorse](12-asset-production.md) · [Collaudo](13-testing.md) · [Fasi e stime](14-roadmap.md) · [Stato](15-progress-tracker.md)
