import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage(),issues=[];
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>issues.push(e.message));
  const click=(selector,index=0)=>p.locator(selector).nth(index).click();
  const ids=[
    'hunt high echo detect bridge twins','fly sing answer lift slide choir',
    'drum jump body crazy train duel','drop staff post rock build run',
    'conduct band quest compose master final',
  ];
  for(const [world,row] of ids.entries()){
    for(const [game,id] of row.split(' ').entries()){
      if(['echo','fly','jump','post','conduct'].includes(id))continue;
      await p.setViewportSize({width:320,height:568});
      await p.goto('http://localhost:5255/');
      await click('.studio-nav button',1);
      await click('.gym-map button',world);
      await p.waitForSelector('.gym-road button svg');
      assert.equal(await p.locator('.gym-road button svg').count(),6);
      assert.equal(await p.locator('.gym-road button').evaluateAll(nodes=>nodes.some(n=>n.scrollWidth>n.clientWidth+2)),false,id);
      await click('.gym-road button',game);
      await click('.gym-levels button',14);
      await click('.gym-primary');
      await p.waitForSelector(`.gym-land[data-game="${id}"]`);
      await p.locator('.gym-call').filter({hasText:/Conta/}).waitFor();
      for(const [width,height] of [[320,568],[768,1024],[1152,720]]){
        await p.setViewportSize({width,height});
        const overflow=await p.evaluate(()=>[...document.querySelectorAll('.gym-play,.gym-play header,.gym-pads,.gym-pads button,.gym-call')].filter(el=>el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2).map(el=>el.tagName));
        if(overflow.length)issues.push([id,width,overflow]);
      }
      if(['hunt','bridge','build','compose'].includes(id)){
        assert.ok(Math.abs(await p.locator('.gym-avatar').evaluate(el=>parseFloat(el.style.top))-155/3)<.01||await p.locator('.gym-avatar').evaluate(el=>el.style.top==='85%'),id);
      }
      if(['twins','slide','train','rock','quest'].includes(id)){
        await p.locator('.gym-call').filter({hasText:/Conta/}).waitFor({state:'hidden'});
        await p.screenshot({path:`scene-${id}.jpg`});
      }
      await click('.gym-play header button');
    }
  }
  assert.deepEqual(issues,[]);
  console.log('OK: 25 avvii al livello 15, tre formati, icone dei 30 giochi');
}finally{await browser.close();}
