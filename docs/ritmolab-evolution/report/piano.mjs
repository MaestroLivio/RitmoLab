import {writeFileSync,mkdirSync} from 'node:fs'
import {ALL_LEVELS} from '../../../src/data/curriculum.js'
import {games} from '../../../src/gym/music.js'
const out=(path,text)=>{
 const dest=new URL('../'+path,import.meta.url)
 mkdirSync(new URL('.',dest),{recursive:true})
 writeFileSync(dest,text.trim()+'\n')
}
const skills=`Attenzione uditiva|–|indica quando termina il suono|ascolta una campana|chiudi la mano alla fine|confronta due decadimenti
Discriminazione|1|distingue uguale e diverso|due colpi identici|cambia solo il timbro|indica il primo cambio in Twins
Pulsazione|1|mantiene quattro battiti senza base|cammina o indica|due colpi con adulto|rientra dopo una battuta muta
Ritmo|3|alterna un quarto e due ottavi|pronuncia nomi|eco su due gesti|varia la fine in R47
Coordinazione|3|alterna mani e piedi sul battere|imita un gesto|una mano per volta|sovrapponi due gruppi
Memoria ritmica|4|ripete una battuta dopo silenzio|ascolta Duello|due sole pulsazioni|rispondi dopo due battute
Memoria melodica|2|ripete tre altezze ordinate|ascolta Eco|due suoni con mano|cambia il timbro della risposta
Intonazione|7|ritrova la tonica dopo Mi|canta in registro comodo|eco breve a bocca chiusa se gradito|torna a Do dopo Sol
Controllo vocale|8|sostiene senza spingere e respira|imita una sirena breve|accorcia la frase|alterna solo e coro
Lettura|12,13|anticipa il prossimo simbolo|segui una linea|nomina due forme|leggi una frase nuova
Scrittura|10|ricostruisce una frase ascoltata|ordina tessere|mostra il primo segno|scrivi la risposta su rigo
Durate|3|mostra il rapporto 1:2|stendi due nastri|confronta passo e sosta|completa un vagone
Altezza|2|indica salita e discesa|segui con la mano|due registri lontani|distingui gradi vicini
Timbro|2|riconosce una famiglia a nota fissa|esplora Strumentario|due strumenti contrastanti|stessa famiglia in orchestra
Dinamica|1|varia intensità a tempo fermo|imita piano e forte|un colpo alternato|dirigi un crescendo
Forma|6,7|trova il ritorno di A|due gesti per A e B|colora e nomina A|costruisci ABA
Strumento|4,13|esegue una frase con attacchi distinti|esplora due piastre|spezza in coppie|trasferisci a MIDI
Insieme|3,5|entra sul segnale e ascolta gli altri|segui il direttore|due gruppi alternati|canone di Fra Martino
Improvvisazione|4|inventa una risposta mantenendo il metro|domanda parlata|cambia solo l’ultimo colpo|scambia i ruoli
Composizione|11,19|salva e rivede una risposta|registra un’idea o disponi tessere|modifica una battuta|scrivi due parti
Ascolto critico|14,15,16|descrive una differenza motivandola|ascolta due versioni|isola il basso|argomenta una scelta di mix
Creatività|19,21|propone due soluzioni e ne sceglie una|esplora liberamente|cambia un parametro|cura una piccola esibizione`.split('\n')
let graph='```mermaid\nflowchart LR\n'
skills.forEach((s,i)=>{
 const [name,dep]=s.split('|')
 graph+=` C${i+1}["${i+1} ${name}"]\n`
 if(i)for(const d of dep.split(','))graph+=` C${d} --> C${i+1}\n`
})
out('diagrammi/competenze.md',graph+'```')
out('03-mappa-competenze.md',`# Progressione osservabile

[Grafo dei prerequisiti](diagrammi/competenze.md). Frecce = appoggi possibili, mai blocchi; si può inventare prima di scrivere. Per ogni riga: 0 non osservato (distinto da difficoltà); 1 con modello; 2 autonomo su esempio noto; 3 trasferimento in altro contesto. Dopo la preparazione ripetere l’indicatore a tempo invariato, il giorno dopo e una settimana dopo su un brano. Annotare data, aiuto, gesto e breve prova descrittiva nella regia proposta di Gym.jsx. L’insegnante conferma il trasferimento. Verifica: una prova muta al pad non produce dati vocali.

ID|Competenza|Appoggi|Obiettivo e indicatore|Preparazione|Recupero|Estensione
---|---|---|---|---|---|---
${skills.map((s,i)=>`${i+1}|${s}`).join('\n')}`)
const phases=`Diagnosi|App, Gym|confusione di percorsi|archiviare schermate e misure|inventario|riprodurre 88 aperture e 600 configurazioni|1|33222|–
Valutazione|performance, Session, phrases|autonomia dedotta e attacchi ambigui|separare aiuto, attacco, durata e nota tenuta|segno di prosecuzione|nessuna autonomia assegnata solo dallo stadio; Hei 8–9 senza riattacco|1|52534|0
Spirale|curriculum, lessons|stesso ID per studi diversi|distinguere preparazione e trasferimento, aggiungere ponti ternari|mappa|M1 mostra entrambi i materiali; Row conta due|1|52543|1
Componenti|music-world.css, Gym|densità dei controlli|applicare token e stati condivisi|icone e focus|zoom 200%, tastiera e contrasto su cinque viste|1|35534|0
Menu|HomeMenu, App|doppia percentuale|mostrare ripresa e scelta rapida con città opzionale|otto edifici|prova da menu entro due scelte per riprendere|1|35533|3
Rendering|Scene, Session|decorazione e segnali competono|isolare livelli statici e dinamici|quattro profili|stessa sequenza a 30 e 60 fps con pausa|2|35445|1,3
Tutor|Scene, Friend|gesto poco esplicito|disegnare pose per ascolto e turno|atlante|riconoscere il turno senza colore in 4 prove su 5|2|45442|5
Cinque piloti|music, Scene, Session|gesti simili|prototipare echo fly jump post conduct|cinque scene|prove cieche, rilascio, voce facoltativa e LIM|1|55554|2,6
Altri 25 giochi|Gym, gameCards|varietà solo apparente|estendere per mondo dopo i piloti|25 ambienti|20 livelli per gioco, riconoscibilità e replay|2|45554|7
Lezioni|Missions, WrittenExercise|modelli e consegne divergenti|rivedere per capitoli con doppia prova|tessere e rigo|88 ID leggibili; M40 otto battute; recupero senza perdita|1|53544|2,7
Creazione|editor, InstrumentariumModal, AudioStudio|troppi comandi iniziali|separare essenziale e avanzato|strumenti e tracce|andata e ritorno conserva note, legature e clip|2|45554|3,9
Teatro|SongPieces, EnsembleScore|numerazione e ingressi|presentare parti e conto in un unico quadro|12 copertine|12 brani, rientro sulla stessa battuta e prova canone|2|44544|1,3
Motivazione|Badges, Profile, Gym|stelle aggregate|mostrare evidenze e proposte revocabili|album|nessun blocco e nessun dato tra profili|2|43434|9,11
Regia|Gym, App|configurazioni isolate|salvare playlist locali e gruppi|barra LIM|sei durate, ripresa e quattro gruppi senza microfono|1|53544|3,9
Inclusione|App, Scene, sw.js|barriere hardware|verificare modalità leggere e input alternativi|versioni statiche|superare matrice accessibilità e prova offline|1|45545|4,8,10,12,13
Collaudo|tests, Transport|rischi musicali residui|ascolto cieco e sessioni pilotate|schede osservazione|chiusura P0 e rapporto per dispositivo|1|52545|14
Consegna|manuali, updater|perdita degli archivi|rilascio graduale con ripristino|guida illustrata|ripristino su copie e prova web, macOS, Windows, Android|1|31535|15`.split('\n')
let registry=[],road=[]
for(const [i,row] of phases.entries()){
 const [titolo,area,problema,intervento,risorse,test,p,ratings,dep]=row.split('|')
 const [didattica,grafica,uso,complessita,rischio]=Array.from(ratings,Number)
 const id='F'+i,dipendenze=i?dep.split(',').map(d=>'F'+d):[]
 registry.push({id,titolo,area,problema,obiettivo:intervento,risorse,priorita:'P'+p,didattica,grafica,uso,complessita,rischio,dipendenze,accettazione:test,stato:i?'proposto':'parziale'})
 road.push(`${id} · P${p} ${titolo}|${area}: ${intervento}|${dipendenze.join(', ')||'—'}|${complessita}/${rischio} · ${problema}|${risorse}|${test}`)
}
for(const [items,phase,folder] of [[games,8,'giochi'],[ALL_LEVELS,9,'lezioni']])for(const x of items){
 const f=['echo','fly','jump','post','conduct'].includes(x.id)?7:phase
 const ref=`${folder}/${x.id}.md`
 registry.push({...registry[f],id:(f===9?'L-':'G-')+x.id,titolo:x.title||x.name,scheda:ref,obiettivo:x.description||x.hint,intervento:ref,fase:'F'+f})
}
out('report/interventi.json',JSON.stringify(registry,null,2))
out('20-roadmap.md',`# Ordine di consegna

[Registro strutturato](report/interventi.json). Ogni scheda figlia eredita rischi e test della fase, completa problema e intervento nel documento indicato. Impatti e complessità relativi 1–5. P0 blocca la distribuzione se perdita dati, valutazione invalidante o errore musicale confermato; P1 fondamentale; P2 estensione; P3 finitura; P4 ricerca. Le priorità operano dopo le dipendenze. Avviare F3 in parallelo a F1. Applicare accessibilità e protezione dati ad ogni passaggio. F14 è il riesame trasversale. Ogni incremento deve essere eseguibile, reversibile e superare la suite di base.

Fase|Risultato funzionante|Richiede|Complessità/rischio e motivo|Risorse|Prova di uscita
---|---|---|---|---|---
${road.join('\n')}`)
