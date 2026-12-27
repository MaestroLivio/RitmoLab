import {arrangeBridge} from './bridgeBand.js';
import {gameStyles,lessonStyle} from './soundtrack.js';

const rhythm=['drum','jump','body','crazy'];
const reading=['drop','staff','rock','run','post'];

export function accompanimentStyle(game,level){
  const {lesson,id}=game;
  if(lesson)return lesson.section==='rhythm'&&lesson.type==='tap'&&lesson.guide?.length&&
    !lesson.targetNotesTrack2?.length?lessonStyle(lesson.id):null;
  if(id==='jump'&&level===3)return null; // dedicated Studio score
  return rhythm.includes(id)||reading.includes(id)?gameStyles[id]:null;
}

// No fixed audio under moving targets. Use the same audio clock as the score;
// never quantize the exercise, infer a child's answer or fill a written rest.
export function accompaniment(x,o,mic=false){
  const style=accompanimentStyle(x.game,x.level);
  if(!style||!o.ensemble||o.quiet||o.orchestra||o.demo||mic||o.single||
    ['Zen','Solo visuale','Passo dopo passo','Solo ascolto'].includes(o.mode)||
    x.listenTurns?.length||x.events.some(e=>e.vocal)||(!x.game.lesson&&x.cues.length))return null;
  const {id,lesson}=x.game;
  const tier=Math.floor((x.level-1)/5);
  const rests=x.events.filter(e=>e.rest);
  const notes=[];
  function add(part,at,len,pitch,level){
    if(at>=x.end||rests.some(e=>at>=e.at&&at<e.at+e.duration))return;
    const duration=Math.min(len,x.end-at,(rests.find(e=>e.at>at)?.at??x.end)-at);
    if(duration>0)notes.push({part,at,duration,pitch,level});
  }
  if(lesson){
    // Keep the written guide. R39 starts every bar with a written rest:
    // support its third pulse instead. Never carry
    // a bass note beyond the shortest concurrent guide note or into a rest.
    for(let t=lesson.id==='R39'?2:0;t<x.end;t+=x.beats){
      const voices=x.cues.filter(c=>c.at<=t&&c.at+c.duration>t&&Number.isFinite(c.key));
      if(!voices.length)continue;
      const low=Math.min(...voices.map(c=>c.key));
      const bass=36+low%12;
      if(voices.every(c=>[0,3,4,5,7,8,9].includes((c.key-bass+120)%12)))
        add('bass',t,Math.min(style==='Funk' ? .35 : .82,...voices.map(c=>c.at+c.duration-t)),bass,.016);
    }
  }else if(reading.includes(id)){
    // Keep the register clear and use only harmony vetted by the generator.
    for(let t=0;t<x.end;t++){
      const down=t%x.beats===0;
      if(id==='post'||x.bass){
        if(down||tier>=2)add('rim',t,.11,37,down ? .016 : .009);
        continue;
      }
      const [root,fifth]=x.backing[t]??[];
      if(root!=null&&(down||tier>=2&&t%x.beats===2))add('bass',t,.76,root-24,.021);
      if(tier&&id!=='staff'&&!down)add('hat',t,.09,42,.008);
      if(tier>=3&&id==='rock'&&fifth!=null)add('pluck',t+.5,.2,fifth-12,.01);
    }
  }else if(x.beats===4){
    for(const n of arrangeBridge(x,style)){
      if(n.part==='bass'||id!=='crazy'&&(
        tier>=1&&n.part==='keys'||tier>=2&&n.part==='pluck'||tier===3&&['fm','horn'].includes(n.part)
      ))add(n.part,n.at,n.duration,n.pitch,n.level);
    }
  }else{
    // 6/8 uses two dotted-quarter pulses. No binary offbeats in compound time.
    const roots=style==='Rock'?[38,36,31,38]:style==='Rap'?[33,33,31,29]:[36,33,29,31];
    for(let bar=0;bar<x.end;bar+=x.beats){
      const low=roots[(bar/x.beats)%4];
      add('bass',bar,style==='Funk' ? .4 : .85,low,.022);
      if(tier&&id!=='crazy'){
        const t=bar+x.beats-1;
        add('keys',t,.42,low+24,.006);
        add('keys',t,.42,low+31,.005);
        if(tier>=2)add('bass',t,.55,low+7,.016);
        if(tier===3)add('pluck',bar+(x.meter==='6/8'?2/3:.5),.22,low+36,.009);
      }
    }
  }
  return notes.length?notes.sort((a,b)=>a.at-b.at):null;
}
