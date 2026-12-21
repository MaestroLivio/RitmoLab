import test from 'node:test';
import assert from 'node:assert/strict';

test('profile 2 imports only its own missions once; profile 1 and backups stay intact',async()=>{
  const storage=new Map([
    ['ritmolab.gym.1',JSON.stringify({active:'2',2:{missions:{M2:{stars:2,completed:true,accuracy:83}}}})],
    ['ritmolab_progress_v1','{"scores":{"R1":{"completed":true}}}'],
  ]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),
  }});
  const {LevelManager,levelManager:l}=await import('../engine/LevelManager.js');
  const {badgesManager}=await import('../engine/Badges.js');
  const {piecesProgress}=await import('../engine/PiecesProgress.js');
  assert.equal(l.getLevelStatus('M2').stars,2);
  assert.ok(l.getLevelStatus('M3').unlocked);
  assert.ok(!l.getLevelStatus('R1').completed);
  badgesManager.award('composer');
  piecesProgress.save();
  for(const k of ['badges','pieces_progress']){
    assert.ok(storage.has(`ritmolab_${k}_v1:profile:2`));
    assert.ok(!storage.has(`ritmolab_${k}_v1`));
  }
  l.resetProgress();
  assert.ok(!new LevelManager().getLevelStatus('M2').completed);
  assert.equal(storage.get('ritmolab_progress_v1'),'{"scores":{"R1":{"completed":true}}}');
  const backup=storage.get('ritmolab_progress_v1:profile:2');
  assert.ok(l.importDataFromJSON(backup));
  assert.ok(l.importDataFromJSON(backup));
  assert.equal(storage.get('ritmolab_progress_v1:profile:2_before_import'),backup);
});
