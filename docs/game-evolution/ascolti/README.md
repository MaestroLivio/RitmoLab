# Il ponte sospeso · ascolti e crediti

**Versione Studio** · [Pop – Luce sul ponte](../../../public/samples/ponte-pop-live.mp3) · [Funk – Passo di foglia](../../../public/samples/ponte-funk-live.mp3) · [Sessione, accordi e diritti](../22-ponte-studio.md).

## Archivio del primo pilota con sintesi locale

RitmoLab, 26 dicembre 2026. `jump` 3, sequenza 1, 76 BPM, 4/4. Ogni esempio contiene le dodici battute di gioco, senza conteggio, premi o accordo successivo alla prova. I colpi del bambino sono simulati esattamente agli istanti previsti. Ascoltare prima le basi sole, poi ripetere con la cassa del bambino. In particolare confrontare il terzo movimento delle battute 3 e 4.

| Versione | Senza input | Con 38 attacchi simulati |
|---|---|---|
| Riferimento | [Original](Original.mp3) · −18,2 LUFS / −4,6 dBTP | [Original con cassa](Original-input.mp3) · −18,3 / −4,3 |
| Pop | [Pop](Pop.mp3) · −18,1 / −3,5 | [Pop con cassa](Pop-input.mp3) · −18,2 / −3,7 |
| Funk | [Funk](Funk.mp3) · −18,2 / −3,6 | [Funk con cassa](Funk-input.mp3) · −18,2 / −3,6 |

Rendering mono a 48 kHz con l’orologio e il programmatore di `src/gym/performance.js` in Chrome, passaggio intermedio PCM a 24 bit, guadagno e limitatore per gli ascolti MP3 a 160 kb/s. Valori misurati sui file decodificati con FFmpeg. Il guadagno dei file di ascolto è superiore a quello della partita: iniziare a volume basso. Questi MP3 sono esempi per la valutazione, esclusi dagli asset dell’app.

## Registro delle risorse

| ID / titolare | Origine, versione, condizioni | Impiego, trasformazione e destinazione | Esito |
|---|---|---|---|
| RL-PONTE-01 · RitmoLab, MaestroLivio | `src/gym/bridgeBand.js`, 26/12/2026, [CC BY 4.0](../../../LICENSE) | Arrangiamenti e sintesi originali: basso, tasti, corde stoppate, bordo e charleston. Generazione locale in gioco e nei quattro MP3 Pop/Funk | Incluso; attribuzione nel pannello e in questo registro |
| RL-GM-01 · Frank Wen e Toby Smithe | FluidR3 GM, Debian 3.1-6, [avviso MIT completo](LICENSE-FluidR3.txt), verifica documentale 26/12/2026 | Campioni già inclusi in `public/samples`: `kick` per gli input e il riferimento, `bass-48` e `xylophone-67` per la base di riferimento. Miscelati nei due MP3 Original e cassa nei due MP3 Pop/Funk con input | Incluso con avviso; conservare la licenza nelle copie |

Verifica tecnica: confronto tra sorgenti utilizzate e avvisi del repository. Nessun preset, campione o loop di Ableton o Native Instruments incorporato. Le librerie commerciali restano candidate per la produzione in studio, secondo le condizioni nel [piano](../18-piano-colonne-sonore.md).
