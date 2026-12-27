# Piano operativo e stime

Stime iniziali in giornate-persona, comprensive di grafica e sviluppo. Rivalutare G11 misurando un capitolo completo. Le sigle dei file si riferiscono ai percorsi in [architettura](11-technical-architecture.md).

| Fase | Dopo | Intervento e file | Rischio da controllare → criterio di uscita | Giorni |
|---|---|---|---|---:|
| G1 | — | Confrontare inventario, HomeMenu e music | Percorsi esclusi → 9 accessi, 30 giochi e 88 lezioni distinti | 1–2 |
| G2 | G1 | Unificare HomeMenu e Piazza.css; tavole dei mondi | Perdita descrizioni → 9 aiuti e riprese provate | 3–5 |
| G2b | G2 | [Integrare le 88 lezioni nei mondi](16-lezioni-nei-mondi.md) in lessons, Gym, Missions e LevelSelector | Duplicati o progressi persi → prova dei passaggi fra mondi e dei vecchi profili | 3–5 |
| G3 | G1 | Rifinire schede `giochi/` con docente | Ripetitività → confronto di un capitolo per mondo | 5–10 |
| G4 | G3 | Associare scena a Session e music | Deriva → stessa valutazione su tracciati identici | 4–7 |
| G5 | G2b, G4 | Tasti in Session, gym.css, Gym e Profile | Ritardo → prova multitocco e aptica disattivabile | 4–7 |
| G6 | G2 | Pose in GameArt e PilotArt | Azioni bloccanti → gesto successivo sempre disponibile | 4–8 |
| G7 | G6 | Piani in Scene e risorse della giungla | Rumore visivo → rigo libero anche al massimo carico | 4–7 |
| G8 | G4 | Raccolta, pericoli e ripresa in Session | Duplicati → ripetizione senza accumulo improprio | 3–5 |
| G9 | G5, G7, G8 | Integrare jump 3 in PilotArt e Scene | Tenuta e pausa confuse → prova integrale in due varianti | 3–6 |
| G10 | G9 | Validare pilota e quattro prove mirate, `src/tests` | Scarsa trasferibilità → approvazione musicale e visiva | 5–10 |
| G11 | G10 | Produrre cataloghi e risorse per mondo | Scene intercambiabili → 120 capitoli con confronto affiancato | 1–3 per capitolo |
| G12 | G8 | Profilo, collezione, ricordi in gameCards | Salvataggi incompatibili → migrazione provata | 3–6 |
| G13 | G11, G12 | Riesaminare Gym, Scene, Score e menu | Barriere → tutte le prove essenziali accessibili | 5–9 |
| G14 | G13 | Ottimizzare risorse e distribuzione offline | Memoria → confronto sul dispositivo più lento | 4–8 |
| G15 | G14 | Suite, prove fisiche e revisione con docente | Regressioni → matrice firmata e difetti bloccanti risolti | 8–15 |
| G16 | G15 | Manuale, note e piano di ripristino in `docs/` | Rilascio prematuro → attendere autorizzazione esplicita | 2–3 |

Ordine di produzione suggerito: Giungla, Isola, Valle, Città, Festival. G13 è la verifica finale delle misure di accessibilità applicate già da G2. Nessun cambio di versione durante la progettazione.
