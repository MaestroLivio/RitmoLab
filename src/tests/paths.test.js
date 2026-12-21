import test from 'node:test';
import assert from 'node:assert/strict';
import { REPERTOIRE } from '../data/repertoire.js';
import { ALL_LEVELS } from '../data/curriculum.js';
import { barsOf, extractBars, phraseExercise, activities, songFor, concertBar } from '../gym/phrases.js';
import { buildFullScore } from '../data/completePieces.js';
import { SONG_ORDER,buildSongFullScore } from '../data/songPieces.js';
import { lessonExercise } from '../gym/lessons.js';
import { getMeter } from '../engine/Transport.js';
import { games, generate } from '../gym/music.js';
import { gameCard } from '../gym/gameCards.js';
import { Clock, judge, report } from '../gym/performance.js';

test('concert practice keeps simultaneous xylophone attacks playable across all parts',()=>{
  let chords=0;
  for(const score of [buildFullScore(),...SONG_ORDER.map(id=>buildSongFullScore(id))]){
    for(let i=1;i<=barsOf(score);i++)for(const g of concertBar(score,i)){
      const x=lessonExercise(g,{bpm:80});
      assert.equal(x.end,x.beats);
      for(const e of x.events){
        if(x.events.some(m=>m!==e&&m.at===e.at))chords++;
        assert.ok(e.gap>0&&e.keys.includes(e.target)&&e.target!=null);
      }
    }
  }
  assert.ok(chords>0);
});

test('all lessons link to a score and every bar supports five playable activities',()=>{
  assert.equal(ALL_LEVELS.length,88);
  for(const l of ALL_LEVELS)assert.ok(songFor(l),l.id);
  for(const song of Object.values(REPERTOIRE)){
    const snapshot=JSON.stringify(song);
    for(let i=1;i<=barsOf(song);i++){
      const part=extractBars(song,i,2);
      assert.equal(part.chords[0].step,0);
      assert.ok(part.notes.every(n=>n.step>=0&&n.duration>0&&n.step+n.duration<=part.totalSteps));
      for(const id of Object.keys(activities)){
        const x=phraseExercise(part,id,{bpm:60});
        assert.equal(x.end,part.totalSteps/getMeter(song.timeSignature).pulseSteps*(id==='echo'?2:1));
        const targets=x.events.filter(e=>!e.rest);
        assert.ok(targets.length);
        for(const e of targets){
          assert.ok(e.keys.includes(e.target)&&e.target!=null&&e.at+e.duration<=x.end+.001);
          e.result=judge(e,e.target,0,x.windows);
        }
        assert.equal(report({score:10,best:1},x).hit,100);
      }
    }
    assert.equal(JSON.stringify(song),snapshot);
  }
});

test('Fra Martino: listen before responding, no unintended repetition or double tempo',()=>{
  const phrase=extractBars(REPERTOIRE.fra,1,2);
  const x=phraseExercise(phrase,'echo',{bpm:76});
  assert.deepEqual(x.cues.map(c=>c.key),[60,62,64,60,60,62,64,60]);
  assert.deepEqual(x.events.map(e=>e.at),[8,9,10,11,12,13,14,15]);
  assert.equal(phraseExercise(extractBars(REPERTOIRE.row,1,1),'staff',{bpm:60}).end,2);
});

test('600 configurations × 10 seeds: playable events, complete bars and stable generator',()=>{
  for(const g of games)for(let level=1;level<=20;level++)for(let seed=1;seed<=10;seed++){
    const x=generate(g,level,seed);
    const key=`${g.id} ${level}/${seed}`;
    assert.equal(x.end%x.beats,0,key);
    assert.ok(x.events.some(e=>!e.rest),key);
    assert.ok(x.events.every(e=>e.duration>0&&e.at>=0&&e.at+e.duration<=x.end+.001&&
      (e.rest||e.keys.includes(e.target))),key);
    assert.ok(x.cues.every(c=>Number.isFinite(c.at)&&c.duration>0&&c.key!=null),key);
    assert.equal(JSON.stringify(x.events),JSON.stringify(generate(g,level,seed).events),key);
  }
});

test('four minutes of absolute timing tolerate dropped frames and independent offsets',()=>{
  for(const fps of [30,60]){
    const clock=new Clock(97,5);
    for(let frame=0;frame<=240*fps;frame++){
      if(frame%19===1)continue;
      const now=5+frame/fps;
      for(const delay of [-55,0,180]){
        assert.ok(Math.abs(clock.at(clock.beat(now+delay/1000,delay))-now)<1e-9);
      }
    }
  }
});
test('all 600 game cards describe the exact sequence and link to a practice activity',()=>{
  const ids=new Set();
  for(const game of games)for(let level=1;level<=20;level++){
    const card=gameCard(game,level,15,{bpm:80});
    const x=generate(game,level,15,{bpm:80});
    assert.ok(activities[card.activity]&&card.strategy&&card.keys.length);
    assert.equal(card.actions,x.events.filter(e=>!e.rest).length);
    assert.equal(card.bars,x.end/x.beats);
    ids.add(card.id);
  }
  assert.equal(ids.size,600);
});
