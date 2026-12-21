import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:800}})
 await p.goto('http://localhost:5255/')
 await p.locator('[aria-label="Studio audio"]').click()
 await p.getByText('Apro lo studio audio…').waitFor({state:'hidden',timeout:5000})
 await p.waitForTimeout(500)
 await p.screenshot({path:'docs/ritmolab-evolution/schermate/studio-pronto.jpg'})
 await p.goto('http://localhost:5255/')
 await p.locator('.studio-nav button').nth(1).click()
 await p.locator('.gym-map button').first().waitFor()
 const data=await p.evaluate(async()=>{
  const rows=[]
  const press=async el=>{el.click();await new Promise(r=>requestAnimationFrame(r))}
  const sel=(s,i=0)=>document.querySelectorAll(s)[i]
  for(let w=0;w<5;w++){
   await press(sel('.gym-map button',w))
   for(let g=0;g<6;g++){
    await press(sel('.gym-road button',g))
    for(let i=0;i<20;i++){
     const btn=sel('.gym-levels button',i)
     await press(btn)
     const css=getComputedStyle(btn)
     rows.push([sel('.gym h2').innerText,i+1,btn.getAttribute('aria-pressed'),css.color,css.backgroundColor,sel('.gym-options summary').innerText])
    }
    await press(sel('.gym > .gym-tools button'))
   }
   await press(sel('.gym > .gym-tools button'))
  }
  return rows
 })
 console.log(data.map(r=>r.join(';')).join('\n'))
}finally{await b.close()}
