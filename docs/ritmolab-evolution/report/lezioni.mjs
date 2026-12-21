import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage({viewport:{width:375,height:720}});
  const issues=[],seen=new Set();
  p.setDefaultTimeout(16000);
  p.on('pageerror',e=>issues.push(e.message));
  const click=name=>p.getByRole('button',{name,exact:true}).click();
  const saved=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>/gym|progress|stars/i.test(k))));
  for(const [course,chapters] of [[0,8],[1,5]]){
    await p.goto('http://localhost:5255/');
    await p.locator('.studio-nav button').nth(1).click();
    await p.locator('.gym-trails button').nth(course).click();
    for(let i=1;i<=chapters;i++){
      await p.getByLabel(/Viaggio ·/).selectOption(String(i));
      const buttons=p.locator('.gym-stops button');
      for(let j=0;j<await buttons.count();j++){
        await buttons.nth(j).click();
        const id=(await buttons.nth(j).getAttribute('aria-label')).split(' ')[0];
        seen.add(id);
        assert.equal(await p.locator('.gym-workshop,.gym-passage').count(),1,id);
        const wide=await p.evaluate(()=>[...document.querySelectorAll('.gym-passage,.gym-workshop,.gym-stops')].filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>n.className));
        if(wide.length)issues.push([id,wide]);
      }
    }
  }
  assert.equal(seen.size,88);
  const before=await saved();
  const workshop=p.locator('.gym-workshop');
  const press=name=>workshop.getByRole('button',{name,exact:true}).click();
  const selectTile=index=>workshop.getByLabel('Correggi una tessera').selectOption(String(index));
  await press('DO');await press('MI');await press('SOL');
  await selectTile(1);await press('FA');
  const tiles=()=>workshop.locator('.gym-correction option').allTextContents();
  assert.match((await tiles())[2],/FA/);
  await press('↶ Annulla');assert.match((await tiles())[2],/MI/);
  await press('↷ Ripristina');assert.match((await tiles())[2],/FA/);
  await press('Voce 2');await press('SOL');await press('Voce 1');
  assert.equal((await tiles()).length,4);
  await p.getByRole('button',{name:/^M39 ·/}).click();
  await p.getByRole('button',{name:/^M40 ·/}).click();
  assert.match(await workshop.getByRole('status').innerText(),/Bozza ripresa/);
  assert.match((await tiles())[2],/FA/);
  await press('Voce 2');
  assert.match((await tiles())[1],/SOL/);
  await p.getByLabel(/Viaggio ·/).selectOption('4');
  await p.locator('.gym-stops button').last().click();
  await press('DO');await press('MI');await press('SOL');
  await press('Verifica la missione');
  assert.match(await workshop.getByRole('status').innerText(),/battuta 4/);
  await selectTile(1);await press('FA');
  assert.match((await tiles())[3],/Battuta 4 · SOL/);
  await press('Ascolta il modello · voce 2');await press('Stop');
  await p.getByRole('button',{name:/^M28 ·/}).click();
  await p.getByLabel('La mia parte').selectOption('2');
  assert.equal(await p.getByLabel('Inizia dalla battuta').inputValue(),'3');
  await p.getByLabel('Prova senza l’altra voce').check();
  for(let i=0;i<2;i++){
    await click('Prova · Battuta 3');
    await p.waitForSelector('.gym-play');
    await p.locator('.gym-passage [role=status]').waitFor();
  }
  assert.match(await p.locator('.gym-passage [role=status]').innerText(),/Prova precedente/);
  assert.deepEqual(await saved(),before);
  assert.deepEqual(issues,[]);
  console.log('OK: 88 missioni, M40 correzione e due voci, M32 attacchi, M28 doppia prova senza salvataggio');
}finally{await browser.close();}
