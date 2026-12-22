import test from 'node:test';
import assert from 'node:assert/strict';
import { games,districts } from '../notation/catalog.js';
import { passages,challenge,transform,performance,score,changePitch } from '../notation/journey.js';
import { REPERTOIRE } from '../data/repertoire.js';
import { getMeter,toMidi } from '../engine/Transport.js';
import { writeJournal } from '../notation/journal.js';
import { ALL_LEVELS } from '../data/curriculum.js';

test('collegamenti autentici e diario separato: copia, quota, recupero',()=>{
  assert.equal(ALL_LEVELS.filter(l=>Object.values(REPERTOIRE).includes(l.song)).length,88);
  const db=new Map();
  const store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
  const event={game:'N7',id:'hot',first:1,bpm:80,at:1,mode:'Scelta',help:true,value:'Con aiuto'};
  writeJournal(store,'p1',[event]);
  writeJournal(store,'p2',[event]);
  writeJournal(store,'p1',[event,event]);
  assert.equal(db.get('p1.backup'),db.get('p2'));
  assert.throws(()=>writeJournal({...store,setItem(){throw Error('quota');}},'p1',[]));
  assert.equal(JSON.parse(db.get('p1')).entries.length,2);
  writeJournal(store,'p1',JSON.parse(db.get('p1.backup')).entries);
  assert.equal(db.get('p1'),db.get('p2'));
  assert.throws(()=>writeJournal(store,'p1',[{...event,id:'ignoto'}]));
});

test('cinque piloti: spazio, pausa, rigo, eco, copia indipendente',()=>{
  const [factory,garden,windows,echo,variation]=[6,13,21,28,44].map(i=>passages(games[i-1]).find(x=>x.first===games[i-1].first));
  assert.deepEqual(transform(factory,'split').notes.map(n=>n.duration),[4,4,4,4]);
  assert.equal(challenge(games[12],garden).answers[0],'semiminima col punto');
  assert.equal(challenge(games[20],windows).answers[0],'Linea');
  const ex=performance(echo,'echo',{bpm:80});
  assert.equal(ex.events[0].at,ex.listenTurns[0][1]);
  assert.equal(changePitch(variation.notes[0],variation.notes[1]).midi,62);
  assert.equal(variation.notes[0].midi,60);
});

test('50 giochi: almeno 10.000 configurazioni, scansione dei frammenti e invarianti musicali',()=>{
  assert.equal(districts.length,10);
  assert.equal(new Set(games.map(g=>g.kind)).size,50);
  let count=0;
  for(const g of games){
    assert.ok(passages(g).some(x=>x.first===g.first),g.id);
    for(const level of [1,2,3])for(const id of Object.keys(REPERTOIRE)){
      for(const x of passages(g,id,level)){
        for(const seed of [0,1]){
          const task=challenge(g,x,seed);
          if(task)assert.ok(task.answers.every(s=>task.choices.includes(s)),g.id);
          const y=transform(x,g.kind);
          const {pulseSteps}=getMeter(x.timeSignature);
          const s=score(y,72+level*4,{kind:g.kind,variant:!!seed});
          assert.equal(s.bpm*4/pulseSteps,72+level*4);
          for(const n of s.tracks[0].notes){
            assert.ok(n.step>=0&&n.step+(n.duration||0)<=s.totalSteps);
            if(n.pitch)assert.ok(Number.isFinite(toMidi(n.pitch,n.accidental)));
            if(n.velocity!=null)assert.ok(n.velocity>=1&&n.velocity<=127);
          }
          assert.equal(y.notes.reduce((sum,n)=>sum+n.duration,0),x.totalSteps,`${id} ${x.first}`);
          count++;
        }
      }
    }
  }
  assert.ok(count>=10000);
  console.log(count,'configurazioni');
});
