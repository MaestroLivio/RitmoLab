import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage(),issues=[];
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>issues.push(e.message));
  const click=(selector,index=0)=>p.locator(selector).nth(index).click();
  for(const [world,id,game] of [[0,'echo',2],[1,'fly',0],[2,'jump',1],[3,'post',2],[4,'conduct',0]]){
    await p.setViewportSize({width:1152,height:720});
    await p.goto('http://localhost:5255/');
    await click('.studio-nav button',1);
    await click('.gym-map button',world);
    await click('.gym-road button',game);
    await click('.gym-levels button',4);
    await click('.gym-primary');
    await p.waitForSelector('.gym-play');
    await p.locator('.gym-call').filter({hasText:id==='echo'?/Ascolta il modello/:/Conta · 1/}).waitFor();
    if(id==='echo'){
      assert.doesNotMatch(await p.locator('.gym-track').textContent(),/DO|MI|SOL/i);
      assert.ok(Math.abs(await p.locator('.gym-avatar').evaluate(el=>parseFloat(el.style.top))-155/3)<.01);
    }
    if(id==='conduct')assert.match(await p.locator('.gym-track').textContent(),/↑|↓/);
    if(id==='post')assert.equal(await p.locator('.gym-pads button').first().getAttribute('aria-label'),'Taglio sotto il rigo');
    await p.screenshot({path:`scene-${id}.jpg`});
    for(const [width,height] of [[320,568],[375,667],[768,1024],[1280,800],[1920,1080]]){
      await p.setViewportSize({width,height});
      const bad=await p.evaluate(()=>[...document.querySelectorAll('.gym-play,.gym-play header,.gym-pads,.gym-pads button,.gym-call')].filter(el=>el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2).map(el=>el.className));
      assert.ok(await p.evaluate(()=>document.querySelector('.floating-mixer').getBoundingClientRect().bottom<=document.querySelector('.gym-scene').getBoundingClientRect().top));
      if(bad.length)issues.push([id,width,bad]);
    }
    await p.keyboard.press('Escape');
    await p.getByRole('button',{name:'Riprendi con il conto'}).click();
    await p.locator('.gym-call').filter({hasText:/Conta/}).waitFor();
    await click('.gym-play header button');
  }
  // Isolated browser profile: shorten the replay test without touching user data.
  await p.evaluate(()=>localStorage.setItem('ritmolab.gym.1',JSON.stringify({1:{options:{limit:2,bpm:120,seed:1,mode:'Allenamento'}}})));
  await p.reload();
  await click('.studio-nav button',1);
  await click('.gym-map button',0);
  await click('.gym-road button',2);
  await click('.gym-primary');
  await p.locator('.gym-call').filter({hasText:/Tocca a te/}).waitFor();
  await p.keyboard.press('a');
  await p.waitForTimeout(430);
  await p.keyboard.press('s');
  await p.getByRole('button',{name:'Ascolta i miei tasti'}).click();
  await p.getByRole('button',{name:'Ascolta il modello'}).click();
  await p.getByRole('group',{name:/Ultima risposta/}).getByRole('button',{name:'Ferma'}).click();
  assert.deepEqual(issues,[]);
  console.log('OK: 5 giochi, 5 formati, pausa e ripresa');
}finally{await browser.close();}
