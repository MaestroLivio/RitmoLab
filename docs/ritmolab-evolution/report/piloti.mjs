import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.setDefaultTimeout(8500)
 await p.goto('http://localhost:5255/docs/ritmolab-evolution/mondi.html')
 const tap=(q,i=0)=>p.locator(q).nth(i).click(),mode=i=>tap('nav button',i),pad=i=>tap('#pads button',i)
 const wait=async s=>{await p.locator('output').filter({hasText:s}).waitFor();console.log(await p.locator('output').innerText())}
 for(const [width,height] of [[320,568],[375,667],[768,1024],[1280,800],[1920,1080]]){
  await p.setViewportSize({width,height})
  for(let i=0;i<4;i++){await mode(i);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)}
 }
 await mode(0);await tap('#play');await wait('Ora ripeti')
 for(const i of [0,1,2,0])await pad(i)
 await wait('Eco riuscita')
 await mode(1);await pad(1);await wait('Nota trovata')
 await p.evaluate(()=>{
  navigator.mediaDevices.getUserMedia=async()=>{
   const ctx=new AudioContext(),osc=ctx.createOscillator(),dest=ctx.createMediaStreamDestination()
   osc.frequency.value=329.63;osc.connect(dest);osc.start()
   window.testTrack=dest.stream.getAudioTracks()[0]
   return dest.stream
  }
 })
 await tap('#mic');await wait('Nota raggiunta')
 assert.equal(await p.evaluate(()=>testTrack.readyState),'ended')
 await tap('#mic');await wait('Microfono attivo');await mode(2)
 assert.equal(await p.evaluate(()=>testTrack.readyState),'ended')
 for(const i of [3,1,2,4,0]){
  assert.equal(await p.locator('ellipse').evaluate(e=>e.parentNode.transform.baseVal[0].matrix.f),128-i*10)
  await pad(i);await wait('Lettera consegnata');await tap('#change')
 }
 await mode(3);await tap('#play')
 for(let i=0;i<4;i++){
  await p.locator('.tile').nth(i).evaluate(e=>new Promise(resolve=>{function tick(){if(e.classList.contains('on'))resolve();else requestAnimationFrame(tick)}tick()}))
  await pad(i)
 }
 await wait('Gruppi giusti: 4/4. A tempo: 4/4')
 await tap('#play');await tap('#stop');await wait('interrotta')
 assert.deepEqual(errors,[])
}finally{await b.close()}
