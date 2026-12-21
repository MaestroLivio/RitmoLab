import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,games} from '../gym/music.js';
import {attackGroup,comparisonOpen,rehearsal,clue} from '../gym/rehearsal.js';
import {report} from '../gym/performance.js';

const exercise=(id,level=15,options={})=>generate(games.find(g=>g.id===id),level,4,options);

test('ear training waits for the example and opens before the target in short meters',()=>{
  for(const meter of ['2/4','3/4','4/4','6/8'])for(const id of ['high','twins','detect','hunt']){
    const x=exercise(id,16,{meter});
    for(const e of x.events){
      assert.equal(comparisonOpen(e,e.at-x.beats+.5,x.beats),false);
      assert.equal(comparisonOpen(e,e.at,x.beats),true);
    }
  }
});

test('double percussion entries use distinct lanes and adapt to one switch',()=>{
  const x=exercise('crazy');
  const pair=attackGroup(x.events,x.events.find(e=>e.at===x.beats));
  assert.equal(new Set(pair.map(e=>e.target)).size,2);
  const single=exercise('crazy',15,{single:true});
  assert.equal(single.events.filter(e=>e.at===single.beats).length,1);
});

test('all 600 games can isolate a bar without carrying samples, scores or input state',()=>{
  for(const game of games)for(let level=1;level<=20;level++){
    const x=exercise(game.id,level);
    for(const e of x.events)e.result={correct:true,grade:3};
    const last=x.events.findLast(e=>!e.rest);
    Object.assign(last,{result:{grade:0},samples:[{midi:60}],stations:[{}],attempted:true});
    const {exercise:y,bar,prompt,tracks}=rehearsal(x);
    assert.equal(bar,1+Math.floor(last.at/x.beats));
    assert.ok(prompt&&!prompt.includes('undefined'),game.id);
    assert.ok(y.end===y.beats||y.end===2*y.beats);
    assert.equal(y.backing.length,y.end);
    for(const e of y.events){
      assert.ok(e.at>=y.end-y.beats&&e.at<y.end);
      assert.ok(!e.samples&&!e.result&&!e.stations&&!e.attempted);
    }
    for(const t of tracks){
      assert.ok(t.notes.length>0,game.id);
      for(const n of t.notes)assert.ok(n.key!=null&&n.at>=0&&n.duration>0,game.id);
    }
    assert.equal(last.samples.length,1);
  }
});

test('a bridge restores the model bar and the missing plank at its written offset',()=>{
  const x=exercise('bridge',2);
  const {exercise:y,tracks}=rehearsal(x);
  assert.deepEqual(y.listenTurns,[[0,x.beats]]);
  assert.deepEqual(tracks[0].notes.map(n=>n.at).sort(),[0,1]);
  assert.equal(y.events[0].at,x.beats);
});

test('the comparison preserves twin volume, duration and timbre and aligns both starts',()=>{
  for(const level of [8,9,12,15]){
    const x=exercise('twins',level);
    const [a,b]=rehearsal(x).tracks;
    assert.equal(a.notes[0].at,0);
    assert.equal(b.notes[0].at,0);
    const values=notes=>notes.map(({key,duration,sound,volume})=>[key,duration,sound,volume]);
    assert.deepEqual(values([...a.notes,...b.notes]),values(x.cues.slice(0,2*x.events[0].pairSize)));
  }
});

test('detective compares two different instruments at equal nominal pitch, volume and duration',()=>{
  const x=exercise('detect');
  for(const e of x.events){if(e.family)break;e.result={grade:3,correct:true};}
  const [a,b]=rehearsal(x).tracks;
  assert.notEqual(a.title,b.title);
  assert.deepEqual({...a.notes[0],sound:null},{...b.notes[0],sound:null});
});

test('choir separates the written voice from the other parts',()=>{
  const [solo,choir,both]=rehearsal(exercise('choir')).tracks;
  assert.deepEqual(both.notes,[...solo.notes,...choir.notes]);
  assert.equal(clue({kind:'high',target:'＝'}),'Resta uguale');
});

test('a percussion microphone cannot certify which gesture was played',()=>{
  const e={kind:'body',result:{correct:true,grade:3,timing:3,pulseOnly:true}};
  const r=report({}, {events:[e]});
  assert.equal(r.skills.Coordinazione,undefined);
  assert.equal(r.skills['Precisione ritmica'],100);
});
