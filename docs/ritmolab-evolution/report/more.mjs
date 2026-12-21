import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:800}})
p.setDefaultTimeout(4000)
const click=(s,i=0)=>p.locator(s).nth(i).click()
const shot=name=>p.screenshot({path:'docs/ritmolab-evolution/schermate/'+name+'.jpg',quality:81})
const home=()=>p.goto('http://localhost:5255/')
try{
await home();await click('.mix-head button');await shot('mixer')
await home();await click('.home-menu .pieces-play');await p.getByText('Apri concerto originale').click();await shot('concerto')
for(let i=0;i<2;i++){
 await home();await click('.studio-nav button',1);await click('.gym-trails button',i)
 const sel=p.locator('label:has-text("Viaggio") select')
 const chapters=await sel.locator('option').allTextContents()
 for(let c=0;c<chapters.length;c++){
 await sel.selectOption({index:c})
 for(const btn of await p.locator('.gym-stops button').all()){
 await btn.click();const id=(await btn.getAttribute('aria-label')).split(' ')[0]
 console.log(id,await p.locator('.gym h2').innerText())
 if(['M1','R1','R43','R45','M40'].includes(id))await shot(id)
 }}
}
await home();await click('.studio-nav button',1);await click('.gym-map button',2);await click('.gym-road button',1)
for(const [q,n] of [['Insegnante','docente'],['Accessibilità','accesso']]){
 const s=p.locator('summary').filter({hasText:q});await s.click();await s.evaluate(e=>e.scrollIntoView());await shot(n);await s.click()
}
for(const [w,h] of [[375,667],[768,1024],[1920,1080]]){
 await p.setViewportSize({width:w,height:h});await home();await p.locator('.home-menu').waitFor();await shot('menu'+w)
 await click('.studio-nav button',1);await click('.gym-map button',2);await click('.gym-road button',1);await click('.gym-primary');await p.locator('.gym-play').waitFor();await p.waitForTimeout(4100);await shot('salto'+w)
}
}finally{await b.close()}
