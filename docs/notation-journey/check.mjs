import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  page.setDefaultTimeout(7500);
  const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  await page.goto(process.env.RITMO_URL||'http://localhost:5255/',{timeout:60000});
  if(process.env.OFFLINE){
    await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:60000});
    await page.context().setOffline(true);
    assert.ok((await page.reload()).fromServiceWorker());
  }
  await click(/Il segreto dello spartito/);
  await page.screenshot({path:'citta.jpg'});
  const progress=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>/gym|progress|stars/i.test(k))));
  const before=await progress();
  for(let i=0;i<10;i++){
    await page.locator('.nj-city button').nth(i).click();
    for(let j=0;j<5;j++){
      const n=i*5+j+1;
      await page.locator('.nj-city button').nth(j).click();
      await page.locator('.nj-cue').waitFor();
      await click(/^Ascolta/);
      if([6,13,21,28,44].includes(n))await page.screenshot({path:`N${n}.jpg`});
      await click('Ferma');
      if([8,30,32,41,42,43].includes(n)){
        await page.locator('.nj-answer + .gym-tools button').first().click();
        await click('Ascolta la mia risposta');
        await click('Ferma');
      }
      if(n===6){await click('Dividi in due');assert.equal(await page.locator('.nj-keys button').count(),4);}
      if(n===13||n===21){
        await click(n===13?'semiminima col punto':'Linea');
        await click('Controlla');
        await page.getByText(/Sequenza riconosciuta/).waitFor();
      }
      if(n===44){await click('MI');await click('Ripristina originale');}
      if(await page.getByRole('button',{name:'Suona la prova'}).count()){
        await click('Suona la prova');
        await page.locator('.gym-call').filter({hasText:/Conta/}).waitFor();
        await click('Esci');
      }
      await page.setViewportSize({width:320,height:640});
      const wide=await page.locator('.nj').evaluate(el=>el.scrollWidth-el.clientWidth);
      assert.ok(wide<=2,`N${n}: ${wide}px`);
      await page.setViewportSize({width:1280,height:800});
      await click('← Giochi');
    }
    await click('← Città');
  }
  assert.deepEqual(await progress(),before);
  const journal=()=>page.evaluate(()=>localStorage['ritmolab.notazione.v1']);
  const entries=await journal();
  assert.ok(JSON.parse(entries).entries.length>=4);
  await click('← Menu principale');
  await page.locator('.studio-nav button').nth(1).click();
  await click('Regia docente');
  await page.locator('.class-plan select:has(option[value="N6"])').selectOption('N6');
  await click('Avvia passo');
  await click('Dividi in due');
  await click('← Regia docente');
  assert.equal(await page.locator('.class-plan select:has(option[value="N6"])').inputValue(),'N6');
  assert.equal(await journal(),entries);
  await page.reload();
  await click(/Il segreto dello spartito/);
  await page.locator('.nj-city button').nth(8).click();
  await page.locator('.nj-city button').nth(3).click();
  await click('MI');
  await click('Salva variante nel Laboratorio');
  await page.getByText(/Copia salvata nei progetti/).waitFor();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.ritmolab_progress_v1).savedProjects[0]);
  assert.equal(saved.notes[0].pitch,'MI');
  await click(/Esercita la frase/);
  await page.locator('.phrase-path').waitFor();
  assert.deepEqual(errors,[]);
  console.log('OK: 50 aperture, prove esecutive, 5 piloti, 320 px, profilo invariato, regia');
}finally{await browser.close();}
