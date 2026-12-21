import {chromium} from 'playwright'
const {games}=await import(process.cwd()+'/src/gym/music.js')
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:800}})
p.setDefaultTimeout(3500)
const click=(s,i=0)=>p.locator(s).nth(i).click()
const log=[], base='docs/ritmolab-evolution/'
async function shot(name){
 const stats=await p.evaluate(()=>{let a=[...document.querySelectorAll('button,select,input,summary')].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.top<innerHeight&&r.bottom>0);return [a.length,a.filter(r=>Math.min(r.width,r.height)<44).length,document.documentElement.scrollWidth-innerWidth]})
 log.push([name,...stats])
 await p.screenshot({path:base+'schermate/'+name+'.jpg',quality:78})
}
async function home(){await p.goto('http://localhost:5255/');await p.locator('.home-menu').waitFor()}
try{
for(const [id,s,i] of [['menu'],['impara','.studio-nav button',1],['brani','.studio-nav button',2],['laboratorio','.studio-nav button',3],['frase','.home-menu .pieces-play'],...['Impostazioni','Area strumentario','Elenco livelli','Distintivi','Studio audio','Mixer'].map(k=>[k.split(' ')[0],`button[aria-label^="${k}"]`])]){
 await home()
 if(s)try{await click(s,i)}catch{console.error(id);continue}
 await shot(id)
 if(['brani','impara','frase','menu'].includes(id))console.error(id,(await p.locator('body').innerText()).slice(0,440))
}
for(const [i,g] of games.entries()){
 await home();await click('.studio-nav button',1);await click('.gym-map button',g.world);await click('.gym-road button',i%6)
 const n=await p.locator('.gym-levels button').count()
 await click('.gym-levels button',4)
 if(!i)await shot('config')
 const t=await p.evaluate(()=>{let t=performance.now();document.querySelector('.gym-primary').click();return t})
 await p.locator('.gym-play').waitFor()
 const [ms,p95]=await p.evaluate(async t=>{const frame=()=>new Promise(requestAnimationFrame);const a=[await frame()];while(a.length<=32)a.push(await frame());return [Math.round(a[0]-t),Math.round(a.slice(1).map((v,j)=>v-a[j]).sort((a,b)=>a-b)[30])]},t)
 await shot(g.id);log.at(-1).push(n,ms,p95)
}
}finally{console.log(log.map(x=>x.join(';')).join('\n'));await b.close()}
