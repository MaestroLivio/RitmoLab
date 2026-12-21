import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  p.setDefaultTimeout(18000);
  const button=name=>p.getByRole('button',{name,exact:true});
  const click=name=>button(name).click();
  const gym=async()=>{await p.locator('.studio-nav button').nth(1).click();await button('Regia docente').waitFor();};
  const key='ritmolab.regia.v1';
  const stored=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const progress=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>/progress|gym|badges/.test(k))));
  await p.goto(process.env.RITMO_URL||'http://localhost:5173/',{timeout:60000});
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:90000});
  await gym();
  await p.getByText('Il mio album musicale',{exact:false}).click();
  assert.equal(await p.locator('.gym-evidence dt').count(),8);
  const before=await progress();
  await click('Regia docente');
  for(const n of [5,10,15,30,45,60]){
    await p.getByLabel('Modello').selectOption(String(n));await click('Usa modello');
    assert.equal(await p.locator('.class-plan li').count(),n===5?5:6);
  }
  await click('Duplica passo');await click('↓ Giù');await click('Rimuovi passo');
  await p.getByLabel('Gruppo 1').selectOption('feet');
  await click('Salva scaletta');await click('Passo successivo');
  assert.equal((await stored()).index,3);
  const [file]=await Promise.all([p.waitForEvent('download'),click('Esporta scaletta')]);
  const backup=await file.path();
  await click('Passo successivo');
  p.once('dialog',d=>d.accept());
  await click('Ripristina copia precedente');
  await click('Salva scaletta');
  assert.equal((await stored()).index,3);
  await click('Passo precedente');
  p.once('dialog',d=>d.accept());
  await p.getByLabel('Importa scaletta').setInputFiles(backup);
  await p.getByText(/Passo 4 · Orchestra/).waitFor();
  await click('Salva scaletta');
  await p.context().setOffline(true);
  const response=await p.reload();
  assert.ok(response.fromServiceWorker());
  await gym();await click('Regia docente');
  assert.equal(await p.getByLabel('Gruppo 1').inputValue(),'feet');
  await click('Avvia passo');
  await p.locator('.gym-call').filter({hasText:/Conta/}).waitFor();
  assert.equal(await p.locator('.gym-pads button').count(),4);
  await click('Pausa');await click('Riprendi con il conto');
  await p.locator('.gym-overlay').waitFor({state:'hidden'});
  await click('Esci');
  assert.deepEqual(await progress(),before);
  for(const [width,height,scale] of [[1920,1080,100],[1366,768,115],[768,1024,130],[375,720,150],[320,640,200]]){
    await p.setViewportSize({width,height});
    await p.evaluate(size=>document.documentElement.style.fontSize=size+'%',scale);
    const wide=await p.evaluate(()=>[...document.querySelectorAll('.class-plan,.class-plan li,.class-plan .gym-tools,.studio-main')]
      .filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth,el.clientWidth]));
    assert.deepEqual(wide,[],String(width));
  }
  await click('← Palestra');
  for(const profile of ['2','30','1']){
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Profilo',{exact:false}).first().selectOption(profile)]);
    await gym();await click('Regia docente');
    assert.equal(await p.getByLabel('Gruppo 1').inputValue(),profile==='1'?'feet':'clap');
    if(profile!=='1')await click('Salva scaletta');
    await click('← Palestra');
  }
  assert.deepEqual(errors,[]);
  console.log('OK: 6 modelli, backup, import, offline, quattro gruppi, pausa, 5 viste e profili 1/2/30');
}finally{await browser.close();}
