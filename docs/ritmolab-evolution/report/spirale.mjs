import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.setDefaultTimeout(12000);
  const click=text=>p.getByRole('button',{name:text}).first().click();
  const home=async()=>{
    await p.goto('http://localhost:5255/',{timeout:60000});
    await p.waitForSelector('.place-switch');
  };
  const check=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.home-menu,.music-places,.place-switch,.gym-play,.gym-play header')]
    .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className)),[]);
  await home();
  for(const [width,height] of [[320,568],[375,667],[768,1024],[1280,800],[1920,1080]]){
    await p.setViewportSize({width,height});
    for(const mode of ['Schede','Piazza','Menu semplice']){
      await click(mode);
      if(mode!=='Schede')assert.equal(await p.locator('.music-places button').count(),8);
      await check();
    }
  }
  await p.setViewportSize({width:320,height:568});
  await p.locator('.music-places button').first().click();
  await p.locator('.gym-trails button').last().click();
  const progress=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>/gym|progress|stars/i.test(k))));
  const before=await progress();
  await click(/Prova la prima battuta/);
  await p.waitForSelector('.gym-play');
  await check();
  await p.getByRole('status').filter({hasText:/Prima battuta/}).waitFor();
  assert.deepEqual(await progress(),before);
  await click(/Prova il canto/);
  await p.waitForSelector('.gym-play');
  assert.match(await p.locator('.gym-play header strong').innerText(),/Rain/);
  assert.match(await p.locator('.gym-pads').innerText(),/Sol/i);
  await click(/^Esci$/);
  await home();
  await click('Piazza');
  await p.locator('.music-places button').first().click();
  await click(/Prova il 6\/8/);
  const saved=await progress();
  for(const label of [/Batti su UNO/,/Batti tutte/]){
    await click(label);
    await p.waitForSelector('.gym-play');
    await check();
    await p.getByRole('status').filter({hasText:/Pratica/}).waitFor();
    assert.deepEqual(await progress(),saved);
  }
  assert.deepEqual(errors,[]);
  console.log('OK: 3 viste × 5 formati, M1, Row in 6/8, progressi invariati');
}finally{await browser.close();}
