# Decisione di rendering

Confronto qualitativo, costi da misurare sullo stesso seed di jump e conduct. Per tutte le opzioni distribuire risorse locali e verificare separatamente licenze di font, suoni e texture.

Soluzione|Resa e fluidità attesa|Peso / memoria|Integrazione, compatibilità e cura
---|---|---|---
SVG attuale|rigo nitido e tutor; molti nodi dinamici da profilare|nessuna nuova libreria, costo per nodo|minima, conserva controlli HTML; prima scelta
Canvas 2D|buono per scie, richiede ridisegno|nessuna libreria, bitmap cresce con scala²|media, mantenere semantica esterna
WebGL diretto|profondità, lotti di sprite|texture e buffer GPU|alta, verificare perdita contesto e fallback WebView
[PixiJS](https://github.com/pixijs/pixijs) MIT|scene 2D e molti sprite|runtime aggiuntivo e texture|media, ponte tra Scene e renderer; test GPU scolastiche
[Phaser](https://github.com/phaserjs/phaser) MIT|scene e sistemi di gioco più ampi|runtime e gestione scene aggiuntivi|alta, possibile duplicazione di input e ciclo di Session
Scheletro vettoriale|pose espressive con parti riusabili|poche forme e curve|media, rig manuale per Friend; controllare licenza di eventuale editor
Atlante sprite|movimenti disegnati prevedibili|molti frame e varianti di scala|media, richiede pipeline e alternative statiche
2.5D per piani e particelle|profondità senza cambiare le distanze del rigo|fondali compressi, limite particelle|bassa con SVG statico; spegnere parallasse su richiesta

F5: confrontare SVG con fondale prerenderizzato e variante con solo effetti su Canvas. Stesso clock, 30 ripetizioni, dimensione trasferita, memoria di picco, fotogrammi persi e contrasto. Introdurre un nuovo renderer solo se quello attuale fallisce la soglia e il prototipo risolve il problema su hardware reale. Una scena 3D integrale rimane P4.
