// Rigenera solo tabelle e schede derivate dai dati, dalla radice del progetto.
import {writeFileSync,mkdirSync} from 'node:fs';
import {games,districts} from '../../src/notation/catalog.js';
import {passages,challenge,figure,pitch,explanation} from '../../src/notation/journey.js';
import {ALL_LEVELS} from '../../src/data/curriculum.js';
import {REPERTOIRE} from '../../src/data/repertoire.js';
import {songFor} from '../../src/gym/phrases.js';
import {getMeter} from '../../src/engine/Transport.js';

const root='docs/notation-journey/';
const save=(path,text)=>writeFileSync(root+path,text.trim()+'\n');
const songs=Object.entries(REPERTOIRE);
const unique=a=>[...new Set(a)].join(', ');
const table=['Fonte | Metro | Figure e pause | Altezze | Intervalli in semitoni | Estensione MIDI | Attacchi per battuta (max) | Collegamento',
  '---|---|---|---|---|---|---|---'];
function row(title,notes,meter,link){
  const v=notes.filter(n=>!n.isRest&&n.pitch),m=v.map(n=>n.midi);
  const counts={};
  for(const n of notes.filter(n=>!n.isRest)){
    const bar=Math.floor(n.step/getMeter(meter).barSteps);
    counts[bar]=(counts[bar]||0)+1;
  }
  table.push([title,meter,unique(notes.map(figure)),unique(v.map(pitch))||'gesti',
    unique(m.slice(1).map((n,i)=>n-m[i]))||'—',m.length?`${Math.min(...m)}–${Math.max(...m)}`:'—',
    Math.max(0,...Object.values(counts)),link].join(' | '));
}
for(const [id,s] of songs)row(s.title,s.notes,s.timeSignature,games.filter(g=>passages(g,id).length).map(g=>g.id).join(', '));
for(const l of ALL_LEVELS)row(`${l.id} · ${l.title}`,l.targetNotes,l.timeSignature,
  `${songFor(l)} · ${l.sourceKind} · ${l.explanation.goal}`);
save('04-analisi-repertorio.md',`# Matrice · 12 brani e 88 lezioni

Prima parte scritta. Le densità sono indizi di difficoltà. I collegamenti dei brani riportano i giochi che ammettono almeno un frammento al primo livello. Le lezioni indicano la relazione con il brano e l’obiettivo originale.

${table.join('\n')}`);
mkdirSync(root+'giochi',{recursive:true});
const index=['# Catalogo dei giochi'];
for(const g of games){
  if(g===games[5*g.world])index.push(`\n## ${districts[g.world]}\n`);
  const x=passages(g).find(p=>p.first===g.first),s=REPERTOIRE[g.song],task=challenge(g,x);
  const other=songs.filter(([id])=>id!==g.song&&passages(g,id).length);
  const levels=[1,2,3].map(n=>passages(g,g.song,n));
  const attacks=x.notes.map(n=>`${pitch(n)} (${figure(n)})`).join(' → ');
  index.push(`- [${g.id} · ${g.name}](giochi/${g.id}.md) — ${s.title}, battuta ${g.first}.`);
  save(`giochi/${g.id}.md`,`# ${g.id} · ${g.name}

${districts[g.world]} · ${s.title} · ${x.timeSignature} · da battuta ${g.first} per ${x.count}.

**Consegna.** ${g.hint}

**Prerequisito.** Individuare il primo battito con un gesto e riconoscere ${unique(x.notes.map(figure))}. Se la lettura è ancora difficile, imitare a orecchio.

**Modello di partenza.** ${attacks}

**Interazione e verifica.** ${task?`Scelta di ${task.answers.length} elementi. Soluzione per la variante con indice zero: ${task.answers.join(' → ')}. Le prove A/B possono invertire l’ordine. Controllare che la prima risposta diversa consenta di riprendere da quel punto.`:`Prova guidata: ${g.hint} Verificare che Ferma interrompa l’ascolto e che la ripetizione conservi il metro. Distinguere le risposte misurate dagli ascolti liberi.`}

**Recupero.** Se il gesto si sposta verso la pulsazione successiva, rallentare, contare e ripetere una battuta. ${explanation(g,x)}

**Difficoltà.** ${levels.map((list,i)=>`L${i+1}: ${list.length?`${list.length} partenze di ${list[0].count} battute`:'ritorno a L1'}`).join('; ')}. I vincoli della consegna hanno precedenza sulla lunghezza.

**Insieme e accessibilità.** Selezionare ${g.id} in regia. Un gruppo mostra il gesto, l’altro ascolta e risponde, poi scambiare i ruoli. Usare Tab e Invio, il numero della figura e il riascolto. Provare la leggibilità su LIM.

**Trasferimento.** ${other.length?`Cercare lo stesso gesto in ${other.map(([,song])=>song.title).join('; ')}.`:'Cambiare interpretazione della frase e verificare il simbolo nel brano completo.'} Annotare separatamente il tipo di aiuto e il risultato a distanza.`);
}
save('06-progettazione-50-giochi.md',index.join('\n'));
