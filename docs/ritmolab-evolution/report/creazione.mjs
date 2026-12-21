import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream']});
try{
  const p=await browser.newPage({permissions:['microphone'],viewport:{width:375,height:720}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  p.setDefaultTimeout(10000);
  await p.addInitScript(()=>{
    const devices=navigator.mediaDevices;
    const open=devices.getUserMedia.bind(devices);
    window.calls=0;
    devices.getUserMedia=async options=>{
      window.calls++;
      if(window.deny)throw new DOMException('Negato','NotAllowedError');
      window.stream=await open(options);
      return window.stream;
    };
  });
  await p.goto('http://localhost:5255/',{timeout:60000});
  const click=name=>p.getByRole('button',{name,exact:true}).click();
  const notes=()=>p.evaluate(()=>JSON.parse(localStorage['ritmolab.draft']).notes);
  await p.locator('.studio-nav button').last().click();
  await p.locator('.score-area').press('Enter');
  const original=await notes();
  assert.equal(original.length,1);
  await click('Dopo');
  assert.equal((await notes())[0].step,original[0].step+1);
  await click('Annulla');
  for(let i=0;i<5;i++){
    await click('Strumenti avanzati');
    await click('Vista essenziale');
    assert.deepEqual(await notes(),original);
  }
  await p.getByRole('button',{name:/^Area strumentario/}).click();
  await click('Strumentario Orff');
  await click('Suona Triangolo');
  await click('Melodia');
  const held=()=>p.locator('.instrumentarium-grid [data-sounding=true]').count();
  await p.keyboard.down('a');await p.keyboard.down('s');
  assert.equal(await held(),2);
  await p.keyboard.up('a');assert.equal(await held(),1);
  await p.keyboard.up('s');assert.equal(await held(),0);
  await click('Chiudi area strumentario');
  await click('Studio audio');
  const studio=p.locator('.audio-studio-dialog');
  const press=name=>studio.getByRole('button',{name,exact:true}).click();
  await press('Prepara registrazione');
  await press('Annulla');
  await p.keyboard.press('r');
  await press('Annulla');
  assert.equal(await p.evaluate(()=>window.calls),0);
  await p.evaluate(()=>window.deny=true);
  await press('Prepara registrazione');await press('Avvia registrazione');
  await studio.getByRole('alert').waitFor();
  await p.evaluate(()=>window.deny=false);
  await press('Montaggio avanzato');
  await press('Prepara registrazione');await press('Avvia registrazione');
  await press('Ferma la registrazione');
  await press('Vista essenziale');
  assert.equal(await studio.locator('.audio-overview canvas').count(),0);
  assert.equal(await p.evaluate(()=>window.stream.getTracks()[0].readyState),'ended');
  await press('Prepara registrazione');await press('Avvia registrazione');
  await studio.getByText(/● REC/).waitFor();
  await p.evaluate(async()=>{
    const {audioProjectStore:store}=await import('/src/engine/audio/AudioProjectStore.js');
    const save=store.saveAudioBuffer;
    store.saveAudioBuffer=async()=>{
      store.saveAudioBuffer=save;
      throw new Error('Spazio insufficiente simulato');
    };
  });
  await p.waitForTimeout(1100);
  await press('■ Ferma e salva');
  await studio.getByText(/Spazio insufficiente simulato/).waitFor();
  const [backup]=await Promise.all([p.waitForEvent('download'),press('Scarica copia WAV')]);
  assert.match(backup.suggestedFilename(),/\.wav$/);
  assert.equal(await backup.failure(),null);
  await press('Riprova a salvare l’audio');
  const wave=studio.locator('.audio-overview canvas');
  await wave.waitFor();
  assert.equal(await p.evaluate(()=>window.stream.getTracks()[0].readyState),'ended');
  const snapshot=()=>studio.locator('.audio-overview').innerText();
  const text=await snapshot();
  assert.doesNotMatch(text,/NaN/);
  for(let i=0;i<5;i++){
    await press('Montaggio avanzato');await press('Vista essenziale');
    assert.equal(await snapshot(),text);
  }
  await press('Chiudi studio audio');await click('Studio audio');
  await wave.waitFor();
  assert.equal(await snapshot(),text);
  await press('Riascolta');await press('Ferma ascolto');
  await press('Montaggio avanzato');
  const [mix]=await Promise.all([p.waitForEvent('download'),press('Mix WAV')]);
  assert.equal(await mix.failure(),null);
  assert.equal(await p.evaluate(()=>window.calls),3);
  assert.deepEqual(errors,[]);
  console.log('OK: Laboratorio, due tasti, consenso, rifiuto, registrazione simulata, recupero, riapertura, ascolto e due WAV');
}finally{await browser.close();}
