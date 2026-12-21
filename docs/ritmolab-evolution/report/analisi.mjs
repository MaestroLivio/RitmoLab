// Eseguire con node dalla radice. Rigenera schede e tabelle, non gli esiti delle prove.
import {mkdirSync,writeFileSync} from 'node:fs'
import {ALL_LEVELS} from '../../../src/data/curriculum.js'
import {REPERTOIRE} from '../../../src/data/repertoire.js'
import {buildFullScore} from '../../../src/data/completePieces.js'
import {buildSongFullScore} from '../../../src/data/songPieces.js'
import {getMeter,toMidi} from '../../../src/engine/Transport.js'
import {courses,lessonGame} from '../../../src/gym/lessons.js'
import {games,worlds,generate} from '../../../src/gym/music.js'
import {gameCard} from '../../../src/gym/gameCards.js'
import {songFor,activities} from '../../../src/gym/phrases.js'
function save(file,text){
 const url=new URL('../'+file,import.meta.url)
 mkdirSync(new URL('.',url),{recursive:true})
 writeFileSync(url,text.trim().replace(/ +$/gm,'')+'\n')
}
const unique=a=>[...new Set(a)]
const list=a=>unique(a).join(', ')||'—'
const names={1:'semicroma',2:'croma',3:'croma puntata',4:'semiminima',6:'semiminima puntata',8:'minima',12:'minima puntata',16:'semibreve'}
const sounds=a=>unique(a.filter(n=>!n.isRest).map(n=>n.pitch?n.pitch+({1:'♯','-1':'♭'}[n.accidental]||''):n.sound))
let index=[],previous,seen=new Map()
for(const l of ALL_LEVELS){
 const a=courses.flatMap(c=>c.levels).find(v=>v.id===l.id), g=lessonGame(a)
 const {id,title,bpm,bars,timeSignature,type}=l
 const notes=[...l.targetNotes,...(l.targetNotesTrack2||[])],keys=sounds(notes),rests=notes.filter(n=>n.isRest).length
 const dur=unique(notes.map(n=>n.duration)),min=Math.min(...dur)
 const attacks=notes.filter(n=>!n.isRest).length,sec=l.totalSteps*15/bpm
 const dual=!!l.targetNotesTrack2?.length
 const difficulty=[1+(min<4)+(min<2)+(keys.length>2)+dual,1+(type!=='tap')+(keys.length>3)+dual+(dur.length>2),1+(dur.length>1)+(rests>0)+dual+(keys.length>4)]
 const prev=previous?.section===l.section?previous:null
 const added=keys.filter(k=>!prev?.keys.includes(k))
 const signature=JSON.stringify(notes.map(n=>[n.step,n.duration,n.isRest,n.pitch,n.accidental,n.sound]))
 const same=seen.get(signature);seen.set(signature,id)
 const issues=[
 a!==l&&a.title!==title?`Due obiettivi sotto ${id}: presentare lo studio come preparazione e chiedere una seconda prova sul brano.`:'',
 same?`Stessa sequenza primaria/secondaria concatenata di ${same} (senza dinamica): chiedere quale aspetto cambia.`:'',
 prev&&attacks/sec>prev.rate*1.45?`Attacchi/s da ${prev.rate.toFixed(2)} a ${(attacks/sec).toFixed(2)}: spezzare per battuta prima di unire.`:'',
 prev&&added.length>1?`Nuovi rispetto a ${prev.id}: ${list(added)}. Isolare la coppia iniziale prima del cambio.`:'',
 prev&&timeSignature!==prev.timeSignature?'Cambia il metro: accentare il primo battito camminando.':'',
 id==='M40'?'«Almeno otto» ma il limite è otto: dire «otto» e offrire estensione nel Laboratorio.':'',
 id==='R1'?'Un battito di mani decade: trasferire la tenuta a voce o gesto continuo.':''
 ].filter(Boolean)
 const [skill,action,check]={
 tap:[l.section==='rhythm'?'Pulsazione e gesto':'Esecuzione delle altezze','Segui il modello, poi esegui senza guida','Palestra: hit ≥ obiettivo (80% iniziale); confrontare anticipo e omissioni'],
 build:['Scrittura per ricostruzione','Disponi le tessere e riascolta','Confronto per battuta, voce, posizione, durata e suono; correggere la prima differenza'],
 dictation:['Discriminazione e memoria','Ascolta fino alla fine e scegli','Alternativa corretta; spiegare la differenza prima del nuovo ascolto'],
 compose:['Ideazione e forma','Scrivi, riascolta e modifica','Copertura continua, almeno un suono per voce; R47 variazione, R48 due timbri. Discutere la scelta']
 }[type]
 const task=dual?'Isolare la seconda voce, poi alternare chi tiene la prima.':rests?'Segnare ogni silenzio con le mani aperte e controllare il rientro.':keys.length>1?`Proporre un eco ${keys.slice(0,2).join(' → ')} senza nomi, poi ripeterlo con i simboli.`:`Ripetere ${keys[0]} su due pulsazioni, poi continuare senza modello.`
 index.push(`|[${id}](lezioni/${id}.md)|${title}|${type}|${attacks}|${difficulty.join('/')}|${issues.length?issues.join(' '):'Controllo ordinario'}|`)
 save(`lezioni/${id}.md`,`# ${id} · ${title}

**Lezione completa · ${type}.** ${l.description}

**Palestra · ${a.title}.** ${a.description} Materiale della prima parte: ${list(sounds(a.targetNotes))}.

${skill}; secondarie: ${dual?'ascolto verticale e coordinazione':rests?'inibizione del gesto e rientro':'memoria e continuità'}. Prerequisito da osservare: ${prev?`riprodurre il primo gesto di ${prev.id} (${prev.keys[0]})`:'imitare un gesto libero'}. Nessun blocco aggiuntivo.

${bars} battute · ${timeSignature} · ${bpm} BPM · ${sec.toFixed(1)} s di modello senza conteggio. ${attacks} attacchi, ${rests} pause esplicite. Figure: ${list(dur.map(d=>names[d]))}. Suoni: ${list(keys)}. ${dual?'Due parti.':''}

Carico motorio / cognitivo / musicale: **${difficulty.join(' / ')}** su 5 ([metodo](../04-revisione-88-lezioni.md)). ${action}. ${check}.

**Revisione L-${id}.** ${issues.join(' ')||'Verificare se il modello visivo consente di rispondere senza ascoltare.'} ${task}

Trasferimento proposto: ${games.find(v=>v.id===g.id).name} → ${REPERTOIRE[songFor(l)].title}. Far riconoscere una somiglianza e una differenza con il modello; riprovare il giorno dopo. Evidenza: curriculum.js e gym/lessons.js, chiave ${id}.`)
 previous={id,section:l.section,rate:attacks/sec,keys,timeSignature}
}
save('04-revisione-88-lezioni.md',`# Due letture delle 88 lezioni

48 ritmiche, 40 melodiche. Cliccare gli ID. Confronto tra data/curriculum.js e gym/lessons.js; criteri in Gym.jsx, Missions.jsx e WrittenExercise.js. Durate e carichi si riferiscono al modello completo, anche quando si può inventare altro. Prima e seconda parte sommate. Densità e cambi di materiale sono segnali da controllare, anche nei ritorni a una competenza già incontrata.

Stima 1–5, base 1 più un punto per condizione: motoria = durata minima sotto il quarto, sotto l’ottavo, oltre due suoni, seconda parte; cognitiva = scrittura/scelta, oltre tre suoni, seconda parte, oltre due durate; musicale = più durate, pause, seconda parte, oltre quattro suoni. Non è un voto al bambino. Validare confrontando due esecuzioni allo stesso tempo. Controllare anche la difficoltà del passaggio da scelta a produzione.

ID|Lezione|Tipo|Attacchi|M/C/Mus|Segnali
---|---|---|---|---|---
${index.join('\n')}`)
const concepts=`Scoppia solo la bolla gemella del suono nascosto; lascia emergere una conchiglia
Scegli una corrente ascendente, piana o discendente; il volo rivela il profilo dopo la scelta
Accendi le stalattiti nella sequenza udita; la grotta risponde a frase finita
Apri le custodie per confronto a pari altezza e volume; svela la famiglia strumentale
Inserisci la tavola mancante e percorri il ponte ascoltando la frase intera
Ferma due granchi sul primo passo diverso; riascolta le due code
Attraversa anelli con la quota della voce; riposa su una nuvola tra le frasi
Unisci stelle tenendo la sillaba; mostra il respiro prima della frase
Passa una lanterna tra Luna e la classe solo alla fine della domanda
Ferma la cabina sul piano scelto e stabilizzala per aprire la porta
Segui una rotaia con un glissato; confronta il tracciato con la curva
Mantieni una luce fissa mentre cambiano le altre voci; isola poi riunisci le parti
Fai vibrare la pelle del tamburo; congela gli anelli nelle pause
Atterra su tronchi proporzionali e rilascia al bordo; lascia libero il fiume durante le pause
Specchia la coreografia di due animali; ricostruisci i gesti in ordine
Alterna corsie di legno e metallo; ricongiungile negli attacchi doppi
Aggancia il vagone che colma la battuta e ascolta il convoglio partire
Scambia una battuta tra due villaggi; il secondo tamburo risponde senza sovrapporsi
Accendi il tasto all’atterraggio della goccia; spegni il nome dopo il modello
Leggi una finestra di due battiti sul rigo mobile e anticipa la prossima curva
Consegna la busta alla finestra sul rigo e verifica suonando il campanello
Trasforma in costellazione i massi letti in chiave; mantieni stabile il rigo
Riordina sul nastro le tessere ascoltate e avvia il carillon
Percorri una strada di tasti collegando gli intervalli senza accelerare
Prenota l’ingresso con la bacchetta e apri il settore sul battere
Alterna il primo piano fra basso e solista conservando la pulsazione comune
Attraversa porte scegliendo fra due prove equivalenti e conserva un motivo
Raccogli motivi e cambia il finale; ascolta due versioni sul palco
Leggi il gesto di Leo una battuta prima del cambio e passa la parte
Richiama i gruppi nell’ordine deciso dalla classe e chiudi con un gesto comune`.split('\n')
const links=[]
for(const [i,g] of games.entries()){
 const [world,friend,,,sound]=worlds[g.world],rows=[],card=gameCard(g,1,1,{bpm:80})
 let last=0
 for(let l=1;l<=20;l++){
  const x=generate(g,l,1,{bpm:80}),es=x.events.filter(e=>!e.rest),rate=es.length/x.end
  rows.push(`${l}|${x.meter}|${x.end/x.beats}|${es.length}|${x.events.length-es.length}|${es.filter(e=>e.hold).length}|${unique(es.flatMap(e=>e.keys)).length}|${x.stage}|${rate.toFixed(2)}${last&&rate>last*1.4?' ↑':''}`)
  last=rate
 }
 links.push(`|[${g.name}](giochi/${g.id}.md)|${g.flow}|${concepts[i]}|`)
 save(`giochi/${g.id}.md`,`# ${g.name} · G-${g.id}

${world} · ${friend}. **Oggi:** ${g.hint} Flusso ${g.flow}, condiviso da ${games.filter(v=>v.flow===g.flow).length} giochi. ${card.strategy}

![Avvio del livello 5](../schermate/${g.id}.jpg)

**Scena e meccanica proposte.** ${concepts[i]}. Alla seconda prova togliere il suggerimento, conservando il segnale di turno. Premio: riascolto del risultato con ${sound} dopo l’ultima risposta, disattivabile. Base: mondo ${g.world+1} del [piano sonoro](../17-sound-design.md); sospenderla durante il confronto uditivo. Evitare che la soluzione sia visibile prima dell’ascolto.

**Motore.** Collegare ${g.id} in Scene.jsx agli eventi di music.js e alle risposte di Session.jsx. ${card.vocal?'Campioni vocali locali; con tasti registrare solo la scelta.':g.id==='jump'?'Separare pressione, tenuta e rilascio.':'Riprodurre lo stesso ordine di segnali anche a scena statica.'} Fine alla chiusura della sequenza; stelle attuali a 50/80/95% di hit. Variante facilitata: due azioni guidate. LIM: ${friend} dà il via al gruppo A, B ripete o descrive il gesto; inversione a frase conclusa. Trasferire a **${activities[card.activity]}** su Fra Martino, poi cambiare brano.

Livelli a 80 BPM, seed 1. ↑ = aumento di densità >40% rispetto al precedente; verificare senza cambiare tempo. Comandi = alternative distinte, comprese quelle non richieste. Tenute = flag hold, escluso campionamento vocale.

Livello|Metro|Battute|Azioni|Pause|Tenute|Comandi|Stadio|Azioni/pulsazione
---|---|---|---|---|---|---|---|---
${rows.join('\n')}`)
}
save('10-game-design.md',`# La scena deve spiegare l’azione

Sei flussi geometrici per 30 giochi. Scene.jsx:92–123 riusa lo stesso tamburo per drum/duel e lo stesso segno per echo/answer/twins. Anche i flussi diversi possono richiedere lo stesso gesto. Provare senza titolo: almeno 4 osservatori su 5 devono distinguere azione e turno dopo una dimostrazione. Conservare tastiera e alternativa statica. Piloti: echo (memoria), fly (voce), jump (tenuta), post (lettura), conduct (insieme). Confrontare con le catture reali nelle schede. Le immagini del livello 5 provengono da avvii casuali, le tabelle da un campione ripetibile separato.

Gioco|Flusso attuale|Proposta
---|---|---
${links.join('\n')}`)
let songs=[],flags=[]
for(const [id,s] of Object.entries(REPERTOIRE)){
 const score=id==='twinkle'?buildFullScore():buildSongFullScore(id)
 const {barSteps,pulseSteps}=getMeter(s.timeSignature)
 const pitches=s.notes.filter(n=>!n.isRest).map(n=>n.midi)
 songs.push(`${s.title}|${s.timeSignature}|${s.totalSteps/barSteps}|${Math.min(...pitches)}–${Math.max(...pitches)}|${s.chords.slice(-3).map(c=>c.symbol).join(' → ')}|${score.tracks.length}`)
 function scan(notes,chords,part,meter){
 for(const n of notes){
 const m=n.midi??(n.pitch?toMidi(n.pitch,n.accidental):null),c=chords.filter(v=>v.step<=n.step).at(-1)
 if(n.isRest||m==null||!n.pitch||!c?.midi||n.step%meter.pulseSteps||c.midi.some(k=>k%12===m%12))continue
 flags.push([id,1+Math.floor(n.step/meter.barSteps),part,n.step,m,c.symbol,n.duration].join(';'))
 }}
 scan(s.notes,s.chords,'tema',{barSteps,pulseSteps})
 for(const t of score.tracks)scan(t.notes,score.chords,t.id,getMeter(score.timeSignature))
}
save('report/ascolto.csv',['brano;battuta;parte;step_assoluto;midi;accordo;durata_16',...flags].join('\n'))
save('05-revisione-musicale.md',`# Ascolto per parti

Fonte: repertoire.js e partiture di completePieces.js / songPieces.js. Estensione MIDI del tema scritto; ultime tre sigle, da verificare all’orecchio. Tracce = segmenti del concerto, non esecutori contemporanei.

Brano|Metro|Battute tema|Registro|Chiusura|Tracce
---|---|---|---|---|---
${songs.join('\n')}

[Lista d’ascolto](report/ascolto.csv): ${flags.length} attacchi con pitch sulla pulsazione fuori dalle classi dell’ultimo accordo. Numerazione indipendente per tema e concerto. Filtro preliminare: esclude levare deboli, note legate iniziate prima, strumenti senza pitch e incroci tra parti. Una tensione può essere espressiva. Per ogni riga ascoltare prima tema e basso, poi aggiungere seconda voce, ostinato, introduzione o coda; segnare preparazione, risoluzione e intelligibilità. Se un urto persiste e copre la melodia provare prima minore dinamica, poi spostamento d’ottava o rivolto della parte interna. Confrontare A/B e annotare decisione, battuta e revisore. Conservare le alterazioni.

Controlli specifici: Fra Martino, battuta 1, Re su Do fra Do e Mi: conservare il passaggio, ascoltare l’ingresso del canone alla terza battuta e la chiusura dell’ultima voce. Row, due gesti ternari; Twinkle, distinguere le ripetizioni dalla frase centrale. Verificare su xilofono reale estensione e simultaneità, offrire trasposizione della frase intera per voce comoda. Nessuna correzione armonica certificata dal filtro.

**Caso limite Hei tama tū tama.** 132 sedicesimi: otto battute e un quarto. Il Do finale su «ma» comincia a 126 e dura sei unità. phrases.js:24–34 lo ritaglia all’inizio della nona battuta: se provata da sola può suggerire un secondo attacco. Segnare graficamente la prosecuzione e offrire l’ottava battuta come preparazione. Verifica: un solo attacco nell’ascolto 8–9, esplicitare la differenza tra ripresa isolata e nota legata. Non troncare il finale.`)
