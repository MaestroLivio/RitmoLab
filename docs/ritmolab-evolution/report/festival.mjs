import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage({viewport:{width:375,height:720}});
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  p.setDefaultTimeout(15000);
  const click=(selector,index=0)=>p.locator(selector).nth(index).click();
  const button=name=>p.getByRole('button',{name,exact:true}).click();
  const cue=text=>p.locator('.gym-play header strong').filter({hasText:text}).waitFor();
  await p.goto('http://localhost:5255/');
  const initial=await p.evaluate(()=>{
    const config=JSON.stringify({1:{options:{seed:4,bpm:140,meter:'2/4',seconds:10,mode:'Allenamento'}}});
    localStorage.setItem('ritmolab.gym.1',config);
    return config;
  });
  for(const game of [1,2,4,5]){
    await p.reload();
    await click('.studio-nav button',1);
    await click('.gym-map button',4);
    await click('.gym-road button',game);
    const panel=p.locator('.gym-festival');
    await panel.waitFor();
    if(game===1)await panel.locator('select').selectOption('alternate');
    if(game===2)await button('Prima canto');
    if(game===5){
      await button('Anticipa Tamburo');
      assert.match(await panel.getByRole('status').innerText(),/^Tamburo → Band/);
    }
    assert.ok(await panel.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
    await click('.gym-primary');
    if(game===1){await cue('Suona: solista');await cue('Tra poco: basso');await cue('Suona: basso');}
    if(game===2){await cue('1 · Tamburo');await cue('3 · Voce');await cue('4 · Lettura');}
    if(game===4){await cue('Gesti → Strumenti');await cue('Strumenti → Eco');}
    if(game===5){
      await cue('1 · Tamburo');
      await cue('2 · Band');
      await cue('Tutti insieme · stop!');
      await button('Rigioca');
      await cue('1 · Tamburo');
    }
    await click('.gym-play header button');
    assert.equal(await p.evaluate(()=>localStorage.getItem('ritmolab.gym.1')),initial);
  }
  assert.deepEqual(issues,[]);
  console.log('OK: Band, Avventura, Maestro e Concerto · scaletta, cambi, stop, rigioca e profilo invariato');
}finally{await browser.close();}
