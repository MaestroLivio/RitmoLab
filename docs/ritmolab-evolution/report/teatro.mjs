import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage({viewport:{width:375,height:720}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  p.setDefaultTimeout(15000);
  await p.goto('http://localhost:5255/',{timeout:60000});
  await p.locator('.studio-nav button').nth(2).click();
  await p.locator('.song-cover').first().waitFor();
  assert.equal(await p.locator('.song-cover').count(),12);
  assert.equal(await p.locator('.song-cover polyline[points*="NaN"]').count(),0);
  const stage=p.locator('.ensemble');
  const bar=stage.getByRole('combobox',{name:'Battuta',exact:true});
  const cue=stage.locator('.theatre-cue');
  const click=name=>p.getByRole('button',{name,exact:true}).click();
  const stop=()=>stage.getByRole('button',{name:'Ferma',exact:true}).click();
  for(let i=0;i<12;i++){
    await p.locator('.pieces-path-card').nth(i).click();
    await p.getByRole('button',{name:/^Concerto · Partitura/}).click();
    await bar.selectOption('2');
    assert.match(await cue.innerText(),/Concerto 3\//);
    assert.ok(await cue.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    if(i===3){
      await bar.selectOption('16');
      assert.match(await cue.innerText(),/Seconda strofa · battuta 1 · Concerto 17\/32/);
      await click('Ascolta dalla battuta 17');
      await cue.getByText(/Preparati/).waitFor();
      await cue.getByText('Pulsazione 2',{exact:true}).waitFor();
      await stop();
      assert.equal(await bar.inputValue(),'16');
      await stage.getByRole('combobox',{name:'Vista'}).selectOption('19');
      await click('Non convenzionale · Blocchi e simboli');
      assert.equal(await bar.inputValue(),'16');
      await click('Convenzionale · Pentagramma');
      await click('Prova il canone');
      await stage.getByLabel('Segui il testo').selectOption('voce2');
      await bar.selectOption('1');
      assert.match(await cue.innerText(),/Alla prossima entrano: Voce 2/);
      await bar.selectOption('9');
      await click('Ascolta dalla battuta 10');
      await cue.getByText(/Preparati/).waitFor();
      await p.getByRole('button',{name:'Ascolta dalla battuta 10'}).waitFor();
      assert.equal(await bar.inputValue(),'9');
      await click('Torna all’arrangiamento');
      assert.equal(await bar.locator('option').count(),32);
      assert.equal(await bar.inputValue(),'16');
      await p.locator('.concert-editor summary').click();
      await click('Ripeti sezione');
      await click('Melodia, battuta 9');
      await bar.selectOption('8');
      assert.match(await cue.innerText(),/Prima strofa · battuta 1 · Concerto 9\/40/);
      assert.doesNotMatch(await cue.innerText(),/Parti scritte: Melodia/);
      const saved=()=>p.evaluate(()=>localStorage.getItem('ritmolab.arrangement.fra'));
      const form=await saved();
      assert.ok(form);
      await click('Prova il canone');await click('Torna all’arrangiamento');
      assert.equal(await saved(),form);
      assert.equal(await bar.inputValue(),'8');
    }
    if(i===0||i===4){
      await click('Ascolta dalla battuta 3');
      await cue.getByText(/Preparati/).waitFor();
      await stop();
      assert.equal(await bar.inputValue(),'2');
    }
    await click(i?'Tutti i canti':'Torna alla biblioteca');
  }
  assert.deepEqual(errors,[]);
  console.log('OK: 12 copertine e concerti, Twinkle, Row, Fra Martino, conto, stop, rientro e canone');
}finally{await browser.close();}
