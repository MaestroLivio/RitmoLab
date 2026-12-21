import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage(),errors=[]
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>errors.push(String(e)))
 const tap=(q,i=0)=>p.locator(q).nth(i).click()
 const check=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
 const game=()=>p.frameLocator('iframe')
 const title=async()=>game().locator('h1').innerText()
 await p.goto('http://localhost:5255/docs/ritmolab-evolution/piazza.html')
 for(const [width,height] of [[320,568],[375,667],[768,1024],[1280,800],[1920,1080]]){
  await p.setViewportSize({width,height})
  await check()
  if(width===1280)await p.screenshot({path:'docs/ritmolab-evolution/schermate/piazza-proposta.jpg'})
  await tap('#layout');await check();await tap('#layout')
  await tap('#prepare');await check();await tap('#back')
  await tap('#map button',3);assert.equal(await title(),'Salta a tempo');await check()
  await tap('#exit')
 }
 for(let i=0;i<5;i++){
  await tap('#map button',i);console.log(await title())
  assert.equal(await game().locator('nav').isVisible(),false)
  await tap('#exit')
 }
 await tap('#prepare')
 p.on('dialog',d=>d.accept())
 for(const min of [5,10,15,45,60,30]){
  await p.selectOption('#duration',String(min));await tap('#apply')
  assert.ok((await p.innerText('#total')).startsWith(min+' min'))
 }
 await tap('#add');await tap('[data-act=up]',6);await tap('[data-act=remove]',5)
 await p.locator('[data-field=bpm]').nth(2).selectOption('90')
 await p.locator('[data-field=role]').nth(2).selectOption('1')
 await tap('#save')
 await tap('#start');await tap('#next');await tap('#next')
 assert.equal(await title(),'L’eco delle note')
 await p.reload();await tap('#resume')
 assert.equal(await game().locator('#tempo').inputValue(),'90')
 assert.match(await p.innerText('#prompt'),/A suona/)
 await tap('#next');assert.equal(await title(),'La grande orchestra')
 await tap('#next');assert.equal(await p.locator('iframe').count(),0)
 await tap('#next');await tap('#next')
 assert.match(await p.innerText('#notice'),/conclusa/)
 await tap('#prepare')
 await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('Quota')}})
 await tap('#add');await tap('#save')
 assert.match(await p.innerText('#notice'),/solo in questa pagina/)
 await p.reload();await tap('#prepare')
 assert.equal(await p.locator('#steps li').count(),6)
 assert.deepEqual(errors,[])
 console.log('OK: 5 formats, 6 durations, reorder, reload, resume, finish')
}finally{await b.close()}
