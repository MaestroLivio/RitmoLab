import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const {REPERTOIRE:r}=await import(process.cwd()+'/src/data/repertoire.js')
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage(),errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto('http://localhost:5255/docs/ritmolab-evolution/biblioteca.html')
 const tap=s=>p.click(s),open=id=>tap(`[data-id="${id}"]`)
 const width=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
 await p.waitForSelector('.book')
 assert.equal(await p.locator('.book').count(),12)
 await p.screenshot({path:'docs/ritmolab-evolution/schermate/biblioteca-proposta.jpg',fullPage:true})
 await p.evaluate(()=>{
  const start=OscillatorNode.prototype.start
  window.calls=[]
  OscillatorNode.prototype.start=function(t){calls.push([this.frequency.value,t]);return start.call(this,t)}
 })
 let count=0
 for(const [id,s] of Object.entries(r)){
  await open(id)
  for(const [i,t] of s.phraseStarts.entries()){
   await p.selectOption('#phrase',String(i))
   const end=s.phraseStarts[i+1]??s.totalSteps
   const notes=s.notes.filter(n=>n.step>=t&&n.step<end)
   const targets=notes.filter(n=>!n.isRest)
   assert.equal(await p.locator('.note').count(),notes.length)
   assert.equal(Number(await p.locator('.note').last().getAttribute('data-end')),end-t)
   await p.evaluate(()=>calls.length=0)
   await tap('#original')
   await p.waitForFunction(()=>calls.length>0)
   const events=await p.evaluate(()=>calls)
   assert.equal(events.length,targets.length,id)
   events.forEach(([hz,at],j)=>{
    assert.equal(Math.round(69+12*Math.log2(hz/440)),targets[j].midi)
    const expected=(targets[j].step-targets[0].step)*.75/(s.timeSignature==='6/8'?6:4)
    assert.ok(Math.abs(at-events[0][1]-expected)<.00001)
   })
   if(id==='wish'&&i===2)assert.match(await p.innerText('#score'),/Si♭/)
   if(id==='hei'&&i===3)assert.match(await p.locator('.note').last().getAttribute('aria-label'),/continua/)
   await tap('#stop');count++
  }
  await tap('#back')
 }
 console.log('Frasi e attacchi verificati',count)
 await open('fra');await tap('#edit')
 await tap('[data-pitch="64"]');await tap('#advanced');await tap('#split')
 assert.equal(await p.locator('.note').count(),9)
 await tap('#merge');await tap('#undo')
 assert.equal(await p.locator('.note').count(),9)
 await tap('#save');await p.reload();await open('fra');await tap('#edit')
 assert.equal(await p.locator('.note').count(),9)
 assert.match(await p.innerText('#selected'),/Mi/)
 await tap('#original')
 assert.equal(await p.locator('.note').count(),8)
 assert.match(await p.locator('.note').first().innerText(),/Do/)
 await tap('#mine');await tap('#stop')
 assert.equal(await p.locator('.note').count(),9)
 await p.screenshot({path:'docs/ritmolab-evolution/schermate/laboratorio-proposta.jpg',fullPage:true})
 for(const [w,h] of [[320,568],[375,667],[768,1024],[1280,800],[1920,1080]]){
  await p.setViewportSize({width:w,height:h})
  await width();await tap('#back');await width()
  await open('wish');await p.selectOption('#phrase','2');await tap('#edit');await tap('#advanced');await width()
 }
 await tap('#back');await open('fra');await tap('#edit')
 await tap('[data-pitch="null"]')
 await p.evaluate(()=>Storage.prototype.setItem=()=>{throw Error()})
 await tap('#save');assert.match(await p.innerText('#status'),/non riuscito/)
 assert.deepEqual(errors,[])
 console.log('OK: copie, annulla, ripresa, quote e dimensioni')
}finally{await b.close()}
