import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage({viewport:{width:375,height:720}});
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  p.setDefaultTimeout(16000);
  const click=(selector,index=0)=>p.locator(selector).nth(index).click();
  const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>/gym|progress|stars/i.test(k))));
  await p.goto('http://localhost:5255/');
  for(const [world,game,buttons] of [[0,5,['Prima frase','Seconda frase']],[1,5,['La mia parte','Il coro','Tutti insieme']],[0,4,['Ponte completo']]]){
    await p.evaluate(()=>localStorage.setItem('ritmolab.gym.1',JSON.stringify({1:{options:{limit:1,bpm:140,seed:1,mode:'Avventura'}}})));
    await p.reload();
    await click('.studio-nav button',1);
    await click('.gym-map button',world);
    await click('.gym-road button',game);
    await click('.gym-primary');
    const panel=p.locator('.gym-rehearsal');
    await panel.waitFor();
    const saved=await storage();
    assert.ok(saved['ritmolab.gym.1'].includes('attempts'));
    for(const name of [...buttons,'Ferma','Riprova la battuta'])await panel.getByRole('button',{name,exact:true}).click();
    await p.waitForSelector('.gym-play');
    if(game===4)await p.locator('.gym-call').filter({hasText:'Ascolta il modello'}).waitFor();
    await panel.getByText('Ripasso concluso',{exact:false}).waitFor();
    assert.deepEqual(await storage(),saved);
    assert.equal(await panel.evaluate(el=>el.scrollWidth>el.clientWidth+2),false);
  }
  await p.evaluate(()=>localStorage.setItem('ritmolab.gym.1',JSON.stringify({1:{options:{limit:1,bpm:100,pattern:2,single:true,mode:'Allenamento'}}})));
  await p.reload();
  await click('.studio-nav button',1);
  await click('.gym-map button',2);
  await click('.gym-road button',1);
  await click('.gym-primary');
  await p.locator('.gym-call').getByText('Riascolta').waitFor();
  await p.keyboard.press('Space');
  await p.locator('.gym-call').filter({hasText:'Premi di nuovo'}).waitFor();
  await p.keyboard.press('Space');
  await p.locator('.gym-results').getByText(/Gesti osservati: 1/).waitFor();
  assert.deepEqual(issues,[]);
  console.log('OK: Gemelli, Coro, Ponte · ascolto, ripasso e progressi invariati');
}finally{await browser.close();}
